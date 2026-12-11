import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Platform, ScrollView as RNScrollView } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot, type Mood } from '@/components/mascot';
import { Retry } from '@/components/retry';
import { IconButton, ScreenHeader } from '@/components/screen-header';
import { Segments } from '@/components/segments';
import { QuizSkeleton } from '@/components/skeleton';
import { toast } from '@/components/toast';
import { useLoad } from '@/hooks/use-load';
import { ApiError } from '@/lib/api';
import { describeError } from '@/lib/errors';
import { syncStreakReminder } from '@/lib/streak-reminder';
import {
  checkAnswer,
  completeLesson,
  generateQuiz,
  getLesson,
  getQuiz,
  submitAttempt,
  type AttemptResult,
  type CheckResult,
  type Quiz,
} from '@/lib/learning-api';
import type { JobView } from '@/lib/learning-paths-api';
import { watchJob } from '@/lib/socket';
import { Pressable, SafeAreaView, ScrollView, Text, View } from '@/tw';

const LETTERS = ['A', 'B', 'C', 'D'];

/** A lesson without a quiz gets one generated on first visit: the screen then waits for that job. */
async function loadQuiz(lessonId: string): Promise<{ quiz: Quiz | null; job: JobView | null }> {
  try {
    return { quiz: await getQuiz(lessonId), job: null };
  } catch (e) {
    if (!(e instanceof ApiError && e.code === 'QUIZ_NOT_FOUND')) throw e;
    // A failed generation waits for "Thử lại" instead of re-running (and costing) on every visit.
    const { quizJob } = await getLesson(lessonId);
    if (quizJob?.status === 'failed' || quizJob?.status === 'queued' || quizJob?.status === 'running') return { quiz: null, job: quizJob };
    return { quiz: null, job: await generateQuiz(lessonId) };
  }
}

/** Four lines of the question's `leading-6`. */
const QUESTION_HEIGHT = 96;

/** A longer question keeps that height and creeps upwards; touching it hands the scrolling to the learner. */
function QuestionText({ children }: { children: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<ComponentRef<typeof RNScrollView>>(null);
  const [height, setHeight] = useState(0);
  const [touched, setTouched] = useState(false);
  const overflow = height - QUESTION_HEIGHT;

  useEffect(() => {
    if (reduced || touched || overflow <= 0) return;
    let y = 0;
    let tick: ReturnType<typeof setInterval>;
    // Time to read the first lines, then about one line every two seconds.
    const start = setTimeout(() => {
      tick = setInterval(() => {
        y += 0.5;
        ref.current?.scrollTo({ y, animated: false });
        if (y >= overflow) clearInterval(tick);
      }, 40);
    }, 3000);
    return () => {
      clearTimeout(start);
      clearInterval(tick);
    };
  }, [reduced, touched, overflow]);

  return (
    <RNScrollView
      ref={ref}
      style={{ maxHeight: QUESTION_HEIGHT, flexGrow: 0 }}
      // Keeps the persistent scrollbar off the text.
      contentContainerStyle={{ paddingRight: 8 }}
      nestedScrollEnabled
      persistentScrollbar
      onTouchStart={() => setTouched(true)}
      onContentSizeChange={(_, h) => setHeight(h)}>
      <Text accessibilityRole="header" className="text-[17px] leading-6 font-bold text-ink">
        {children}
      </Text>
    </RNScrollView>
  );
}

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, setData, error, reload } = useLoad(() => loadQuiz(id));
  const quiz = data?.quiz ?? null;
  // One question at a time. A checked answer is locked: the first pick is what gets submitted.
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [checked, setChecked] = useState<CheckResult | null>(null);
  const [result, setResult] = useState<AttemptResult | null>(null);
  /** Set once a perfect score has completed the lesson. */
  const [completed, setCompleted] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const insets = useSafeAreaInsets();
  const scroller = useRef<ComponentRef<typeof RNScrollView>>(null);
  // A new question or the score starts at the top.
  useEffect(() => {
    scroller.current?.scrollTo({ y: 0, animated: false });
  }, [index, result]);

  const job = data?.job ?? null;
  const pending = job && (job.status === 'queued' || job.status === 'running') ? job.id : null;
  const failed = job?.status === 'failed' ? describeError(job.errorCode) : null;

  useEffect(() => {
    if (!pending) return;
    return watchJob(pending, async (j) => {
      if (j.status === 'failed') {
        setData((d) => (d?.job ? { ...d, job: { ...d.job, status: 'failed', errorCode: j.errorCode } } : d));
        toast.fromError(j.errorCode);
        return;
      }
      try {
        setData({ quiz: await getQuiz(id), job: null });
      } catch (e) {
        toast.fromError(e);
      }
    });
  }, [pending, id, setData]);

  const generate = async () => {
    try {
      setData({ quiz: null, job: await generateQuiz(id) });
    } catch (e) {
      toast.fromError(e);
    }
  };

  // The live regions are Android-only; this keeps the spoken feedback on iOS too.
  const announce = (text: string) => {
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(text);
  };

  const question = quiz?.questions[index];
  const picked = answers[index];
  const last = !!quiz && index === quiz.questions.length - 1;
  const passed = !!result && result.correct === result.total;

  const check = async () => {
    setBusy(true);
    try {
      const r = await checkAnswer(quiz!.id, index, picked);
      setChecked(r);
      announce(`${r.correct ? 'Đúng.' : 'Chưa đúng.'} ${r.explanation}`);
    } catch (e) {
      toast.fromError(e);
    } finally {
      setBusy(false);
    }
  };

  const finish = async () => {
    setBusy(true);
    try {
      const r = await submitAttempt(quiz!.id, answers);
      let streak = r.streak;
      if (r.correct === r.total) {
        // shortcut: the app completes the lesson, the API doesn't enforce the pass; move into submit if it must.
        try {
          const done = await completeLesson(id);
          streak = done.streak;
          const summary = `${done.pathProgress.done}/${done.pathProgress.total} bài`;
          setCompleted(summary);
          announce(`Đã hoàn thành bài. ${summary}`);
        } catch (e) {
          // A draft path has no progress to record.
          if (!(e instanceof ApiError && e.code === 'PATH_NOT_STARTED')) toast.fromError(e);
        }
      }
      setResult({ ...r, streak });
      syncStreakReminder(streak);
    } catch (e) {
      toast.fromError(e);
    } finally {
      setBusy(false);
    }
  };

  const next = () => {
    setChecked(null);
    setIndex(index + 1);
  };

  const retry = () => {
    setIndex(0);
    setAnswers([]);
    setChecked(null);
    setResult(null);
    setCompleted(null);
    reload();
  };

  const mood: Mood = result ? (passed ? 'cheer' : 'encourage') : checked ? (checked.correct ? 'cheer' : 'oops') : 'teach';
  const action = !checked
    ? { label: 'Trả lời', onPress: check, disabled: picked === undefined }
    : last
      ? { label: 'Xem kết quả', onPress: finish, disabled: false }
      : { label: 'Câu tiếp theo', onPress: next, disabled: false };
  const off = action.disabled || busy;
  const asking = !!question && !result;
  const right = !!checked?.correct;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={asking ? ['top'] : ['top', 'bottom']}>
      {asking ? (
        <View className="h-14 flex-row items-center gap-3 pr-5 pl-3">
          <IconButton name={{ ios: 'xmark', android: 'close', web: 'close' }} label="Đóng bài kiểm tra" onPress={close} />
          <Segments total={quiz.questions.length} filled={index + 1} label={`Câu ${index + 1} trên ${quiz.questions.length}`} />
        </View>
      ) : (
        <ScreenHeader title="Bài kiểm tra" />
      )}
      {!quiz ? (
        failed ? (
          <View className="items-center gap-4 px-5 py-16">
            <Text className="text-center text-[17px] font-semibold text-ink">Chưa tạo được bài kiểm tra.</Text>
            <Text className="text-center text-[14px] text-ink-muted">{failed}</Text>
            <Pressable accessibilityRole="button" onPress={generate} className="min-h-14 w-full items-center justify-center rounded-[28px] bg-tint">
              <Text className="text-base font-bold text-on-tint">Thử lại</Text>
            </Pressable>
          </View>
        ) : error ? (
          <Retry onPress={reload} />
        ) : (
          <QuizSkeleton />
        )
      ) : (
        <>
          <RNScrollView
            ref={scroller}
            // The feedback sheet shrinks this area: keep the last options in view.
            onLayout={() => checked && !result && scroller.current?.scrollToEnd({ animated: true })}
            contentContainerStyle={{ gap: 16, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 }}>
            {result ? (
              <>
                <View className="-mb-4 items-center">
                  <Mascot mood={mood} size={180} />
                </View>
                <View accessibilityLiveRegion="polite" className="items-center gap-1 rounded-3xl bg-tint p-6">
                  <Text className="text-[44px] leading-[52px] font-black text-on-tint">
                    {result.correct}/{result.total}
                  </Text>
                  <Text className="text-center text-[15px] font-semibold text-on-tint">
                    {passed ? 'Xuất sắc! Đúng tất cả.' : 'Cần đúng tất cả để hoàn thành bài. Làm lại nhé!'}
                  </Text>
                  {completed ? <Text className="text-center text-[15px] font-bold text-on-tint">Đã hoàn thành bài! {completed}</Text> : null}
                  <Text className="text-[13px] text-on-tint opacity-70">Chuỗi học: {result.streak.current} ngày</Text>
                </View>
              </>
            ) : question ? (
              <>
                <View className="flex-row items-end gap-1">
                  {/* Mirrored while asking, so the ruler points at the question. */}
                  <Mascot key={index} mood={mood} size={112} flip={mood === 'teach'} />
                  <View className="mb-4 flex-1 rounded-[20px] rounded-bl-md border-2 border-line bg-surface p-3.5">
                    <QuestionText key={index}>{question.prompt}</QuestionText>
                  </View>
                </View>
                <View accessibilityRole="radiogroup" className="gap-2.5">
                  {question.options.map((o, oi) => {
                    const mine = picked === oi;
                    const isAnswer = checked?.answer === oi;
                    const wrongPick = !!checked && mine && !checked.correct;
                    const look = isAnswer
                      ? 'border-good bg-good-soft'
                      : wrongPick
                        ? 'border-tint-ink bg-bad-soft'
                        : mine && !checked
                          ? 'border-tint bg-surface'
                          : 'border-line bg-surface';
                    return (
                      <Pressable
                        key={oi}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: mine, disabled: !!checked || busy }}
                        accessibilityLabel={`${LETTERS[oi]}. ${o}${isAnswer ? ', đáp án đúng' : ''}${wrongPick ? ', bạn chọn sai' : ''}`}
                        disabled={!!checked || busy}
                        onPress={() => setAnswers((a) => Object.assign([...a], { [index]: oi }))}
                        className={`min-h-14 flex-row items-center gap-3 rounded-[18px] border-2 border-b-4 px-3.5 py-2.5 active:opacity-70 ${look}`}>
                        <View className={`h-7 w-7 items-center justify-center rounded-[9px] ${mine && !checked ? 'bg-tint' : 'bg-well'}`}>
                          <Text className={`text-[15px] font-extrabold ${mine && !checked ? 'text-on-tint' : 'text-ink'}`}>{LETTERS[oi]}</Text>
                        </View>
                        <Text className="flex-1 text-[15px] leading-5 text-ink">{o}</Text>
                        {isAnswer ? (
                          <Text className="text-[14px] font-extrabold text-good">Đúng</Text>
                        ) : wrongPick ? (
                          <Text className="text-[14px] font-extrabold text-tint-ink">Sai</Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}
          </RNScrollView>
          {result ? (
            <View className="flex-row gap-2 border-t border-line px-5 pt-3 pb-2">
              <Pressable accessibilityRole="button" onPress={retry} className="min-h-14 flex-1 items-center justify-center rounded-[28px] border border-line bg-surface active:opacity-70">
                <Text className="text-base font-bold text-ink">Làm lại</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => router.back()} className="min-h-14 flex-1 items-center justify-center rounded-[28px] bg-tint ios:active:opacity-80">
                <Text className="text-base font-bold text-on-tint">Về bài học</Text>
              </Pressable>
            </View>
          ) : (
            <View
              // The sheet paints through the bottom inset instead of stopping above it.
              style={{ paddingBottom: 12 + insets.bottom }}
              className={`gap-3 rounded-t-[28px] px-5 pt-4 ${!checked ? '' : right ? 'bg-good-soft' : 'bg-bad-soft'}`}>
              {checked ? (
                // Scrolls so a long explanation can't push the question off screen.
                <ScrollView className="max-h-32 grow-0">
                  <View accessibilityLiveRegion="polite" className="gap-0.5">
                    <Text className={`text-[20px] leading-7 font-black ${right ? 'text-good' : 'text-tint-ink'}`}>{right ? 'Chính xác!' : 'Chưa đúng rồi'}</Text>
                    <Text className="text-[14px] leading-5 text-ink">{checked.explanation}</Text>
                  </View>
                </ScrollView>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: off }}
                disabled={off}
                onPress={action.onPress}
                className={`min-h-14 items-center justify-center rounded-[28px] ${off ? 'border border-line bg-well' : right ? 'bg-good' : 'bg-tint'}`}>
                <Text className={`text-base font-extrabold ${off ? 'text-ink-muted' : right ? 'text-on-good' : 'text-on-tint'}`}>{action.label}</Text>
              </Pressable>
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}
