'use client';

import { SquarePen, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { ChatInput } from '@/components/chat-input';
import { Confirm, Loading, PageTitle, SectionTitle } from '@/components/common';
import { Owl } from '@/components/owl';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api';
import { copyCommunityPath, type CommunityPath } from '@/lib/community-api';
import { describeError } from '@/lib/errors';
import {
  generatePath,
  getCurrentConversation,
  getMatches,
  getPath,
  LEVEL_LABEL,
  sendMessage,
  startConversation,
  startPath,
  type ChatMessage,
  type ConversationView,
  type LearningPath,
  type Preferences,
} from '@/lib/learning-paths-api';
import { watchJob } from '@/lib/watch-job';

type Step = 'loading' | 'chat' | 'matches' | 'generating' | 'review';
/** An API error or a failed job's code; anything else (e.g. network) falls back to the generic copy. */
type Failure = { status?: number; code?: string | null };

const currentConversation = async () => (await getCurrentConversation()) ?? (await startConversation());
const toFailure = (e: unknown): Failure => (e instanceof ApiError ? e : {});
const describe = (f: Failure) => describeError(f instanceof ApiError ? f : f.code ? { code: f.code } : new TypeError());
/** These errors are only fixed by a fresh conversation. */
const needsRestart = (e: Failure | null) => e?.code === 'CONVERSATION_LIMIT' || e?.code === 'CONVERSATION_CLOSED';

/** What the owl has noted so far, so the learner can check it while answering. */
function Notes({ p }: { p: Preferences }) {
  const items = [
    ['Chủ đề', p.topic],
    ...(p.level ? [['Trình độ', LEVEL_LABEL[p.level]]] : []),
    ...(p.goal ? [['Mục tiêu', p.goal]] : []),
    ...(p.details ? [['Ghi chú', p.details]] : []),
  ];
  return (
    <section className="bg-card rounded-3xl border px-4 pt-3 pb-1">
      <h2 className="text-tint-ink text-sm font-extrabold">Cú đã ghi</h2>
      <dl className="divide-y">
        {items.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-2.5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className={value ? 'text-right font-extrabold' : 'text-muted-foreground'}>{value || 'Chưa có'}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function NewPathPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('loading');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [prefs, setPrefs] = useState<Preferences>({});
  // The chatbot decides when it has enough to build the path; the generate button waits for it.
  const [ready, setReady] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  // Kept for the recovery buttons; the message itself goes to the toast.
  const [error, setErrorState] = useState<Failure | null>(null);
  const setError = useCallback((f: Failure | null) => {
    setErrorState(f);
    if (f && f.status !== 401) toast.error(describe(f)); // 401: the API client navigates away
  }, []);
  // On the generating step, "Thử lại" reloads the conversation instead of starting another (costly) job.
  const [retryLoad, setRetryLoad] = useState(false);
  const [path, setPath] = useState<LearningPath | null>(null);
  // Public courses close to the brief: copying one costs no AI calls, so they are offered before generating.
  const [matches, setMatches] = useState<CommunityPath[]>([]);
  const [checking, setChecking] = useState(false);
  // State lags a render behind, so a quick double click would pass a `checking` test.
  const busy = useRef(false);
  // The user's edited copy of the draft's modules; compared by reference to know if anything changed.
  const [modules, setModules] = useState<LearningPath['modules']>([]);

  const showDraft = useCallback((draft: LearningPath) => {
    setPath(draft);
    setModules(draft.modules);
    setStep('review');
  }, []);

  /** Resumes a conversation wherever it left off: generating, reviewing a draft, or chatting. */
  const open = useCallback(
    async (c: ConversationView) => {
      setConversationId(c.id);
      setMessages(c.messages);
      setPrefs(c.preferences);
      setReady(c.ready);
      setPath(null);
      if (c.activeJob) {
        setJobId(c.activeJob.id);
        setStep('generating');
      } else if (c.draftPathId) {
        showDraft(await getPath(c.draftPathId));
      } else {
        setStep('chat');
      }
    },
    [showDraft],
  );

  useEffect(() => {
    currentConversation()
      .then(open)
      .catch((e: unknown) => setError(toFailure(e)));
  }, [open, setError]);

  const reload = (fetch: () => Promise<ConversationView>) => {
    setStep('loading');
    setError(null);
    fetch()
      .then(open)
      .catch((e: unknown) => setError(toFailure(e)));
  };
  const resume = () => reload(currentConversation);
  const restart = () => reload(startConversation);

  // Wait for the job; only its terminal status changes the screen.
  useEffect(() => {
    if (step !== 'generating' || !jobId || error) return;
    let active = true;
    const stop = watchJob(jobId, async (job) => {
      if (job.status === 'failed') {
        setRetryLoad(false);
        return setError({ code: job.errorCode });
      }
      try {
        const draft = await getPath(job.resultId!);
        if (active) showDraft(draft);
      } catch (e) {
        if (!active) return;
        setRetryLoad(true);
        setError(toFailure(e));
      }
    });
    return () => {
      active = false;
      stop();
    };
  }, [step, jobId, error, showDraft, setError]);

  const generate = async () => {
    if (!conversationId) return;
    setJobId(null);
    setRetryLoad(false);
    setError(null);
    setStep('generating');
    try {
      setJobId((await generatePath(conversationId)).id);
    } catch (e) {
      setError(toFailure(e));
    }
  };

  /** Offers matching courses first; none, or any search error, goes straight to generating. */
  const offer = async () => {
    if (!conversationId || busy.current) return;
    busy.current = true;
    setChecking(true);
    try {
      const found = await getMatches(conversationId).catch(() => []);
      if (!found.length) return await generate();
      setMatches(found);
      setStep('matches');
    } finally {
      busy.current = false;
      setChecking(false);
    }
  };

  const take = async (course: CommunityPath) => {
    if (busy.current) return;
    busy.current = true;
    setChecking(true);
    setError(null);
    try {
      const pathId = course.copiedPathId ?? (await copyCommunityPath(course.id)).id;
      // Closes this chat so "Tạo lộ trình" starts fresh next time; a failure here only leaves it open.
      await startConversation().catch(() => {});
      router.push(`/paths/${pathId}`);
    } catch (e) {
      setError(toFailure(e));
    } finally {
      busy.current = false;
      setChecking(false);
    }
  };

  const backToChat = () => {
    setError(null);
    setStep('chat');
  };

  const send = async (content: string) => {
    const value = content.trim();
    if (!value || sending || !conversationId) return;
    const before = messages;
    setMessages([...before, { role: 'user', content: value, quickReplies: null }]);
    setText('');
    setSending(true);
    setError(null);
    try {
      const r = await sendMessage(conversationId, value);
      setMessages((ms) => [...ms, { role: 'assistant', content: r.reply, quickReplies: r.quickReplies }]);
      setPrefs(r.preferences);
      setReady(r.ready);
    } catch (e) {
      setError(toFailure(e));
      setMessages(before);
      // Give the text back unless the user already started typing something new.
      setText((t) => t || value);
    } finally {
      setSending(false);
    }
  };

  const lessonCount = modules.reduce((n, m) => n + m.lessons.length, 0);
  const edited = path !== null && modules !== path.modules;

  const removeLesson = (mi: number, li: number) =>
    setModules((ms) =>
      ms
        .map((m, i) => (i === mi ? { ...m, lessons: m.lessons.filter((_, j) => j !== li) } : m))
        .filter((m) => m.lessons.length > 0),
    );

  const start = async () => {
    if (!path || busy.current) return;
    busy.current = true;
    setError(null);
    try {
      await startPath(path.id, edited ? modules : undefined);
      router.push(`/paths/${path.id}`);
    } catch (e) {
      setError(toFailure(e));
    } finally {
      busy.current = false;
    }
  };

  if (step === 'loading') {
    return error ? (
      <div className="flex flex-col items-center gap-3 py-16">
        <p className="text-muted-foreground">Chưa tải được cuộc trò chuyện.</p>
        <Button onClick={resume}>Thử lại</Button>
      </div>
    ) : (
      <Loading />
    );
  }

  if (step === 'matches') {
    return (
      <>
        <PageTitle>Đã có khoá học tương tự</PageTitle>
        <p className="text-muted-foreground">
          Những khoá này gần với chủ đề của bạn. Học ngay một khoá, hoặc để AI soạn lộ trình mới.
        </p>
        {matches.map((c) => (
          <div key={c.id} className="bg-card flex flex-wrap items-center gap-3 rounded-2xl border p-4">
            <Link href={`/community/${c.id}`} className="min-w-0 flex-1 font-semibold hover:underline">
              {c.title}
            </Link>
            <Button variant="outline" disabled={checking} onClick={() => take(c)}>
              {c.copiedPathId ? 'Mở khoá học' : 'Học khoá này'}
            </Button>
          </div>
        ))}
        <Button size="xl" className="w-full" disabled={checking} onClick={generate}>
          Vẫn tạo khoá mới
        </Button>
        <Button variant="ghost" className="w-full" onClick={backToChat}>
          Quay lại trò chuyện
        </Button>
      </>
    );
  }

  if (step === 'generating') {
    return error ? (
      <div className="flex flex-col items-center gap-3 py-16">
        <p className="text-lg font-semibold">Chưa tạo được lộ trình.</p>
        {/* A rejected topic fails again on retry: the only way on is to change it in the chat. */}
        {error.code === 'TOPIC_REJECTED' ? null : needsRestart(error) ? (
          <Button size="xl" onClick={restart}>
            Soạn lại từ đầu
          </Button>
        ) : (
          <Button size="xl" onClick={retryLoad ? resume : generate}>
            Thử lại
          </Button>
        )}
        <Button variant="ghost" onClick={backToChat}>
          Quay lại trò chuyện
        </Button>
      </div>
    ) : (
      <>
        <p role="status" className="text-muted-foreground text-center">
          Đang soạn lộ trình cho {prefs.topic ?? 'bạn'}… việc này có thể mất vài chục giây.
        </p>
        <div className="flex justify-center">
          <Owl mood="note" size={160} />
        </div>
        <Loading />
      </>
    );
  }

  if (step === 'review' && path) {
    return (
      <>
        <PageTitle>{path.title}</PageTitle>
        <p className="text-muted-foreground text-sm font-semibold">
          {modules.length} chương · {lessonCount} bài
        </p>
        <p className="text-muted-foreground">{path.summary}</p>
        {modules.map((m) => (
          <section key={m.title} className="bg-card rounded-3xl border py-3 pr-2 pl-4">
            <SectionTitle>{m.title}</SectionTitle>
            <ul>
              {m.lessons.map((l) => (
                <li key={l.title} className="flex items-center gap-3">
                  <span className="flex-1 py-2">{l.title}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Bỏ bài ${l.title}`}
                    disabled={lessonCount <= 1}
                    // Indexes come from `modules` itself, so they stay right after earlier removals.
                    onClick={() => removeLesson(modules.indexOf(m), m.lessons.indexOf(l))}>
                    <X />
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {edited ? (
          <Button variant="ghost" className="w-full" onClick={() => setModules(path.modules)}>
            Khôi phục bản gốc
          </Button>
        ) : null}
        <Button size="xl" className="w-full" onClick={start}>
          Bắt đầu học
        </Button>
        <Button variant="ghost" className="w-full" onClick={backToChat}>
          Quay lại trò chuyện
        </Button>
        <Button variant="ghost" className="w-full" onClick={restart}>
          Soạn lại từ đầu
        </Button>
      </>
    );
  }

  const question = messages.findLast((m) => m.role === 'assistant');
  // Once ready the generate button is the only suggested action.
  const options = sending || ready ? [] : (question?.quickReplies ?? []);
  const hint = ready ? 'Muốn đổi gì? Nhắn cho Cú…' : !options.length ? 'Trả lời Cú…' : prefs.topic ? 'Hoặc tự mô tả…' : 'Hoặc gõ chủ đề khác…';
  const freshButton = (onClick?: () => void) => (
    <Button variant="ghost" size="icon" aria-label="Cuộc trò chuyện mới" disabled={sending} onClick={onClick}>
      <SquarePen />
    </Button>
  );

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <PageTitle>Tạo lộ trình với AI</PageTitle>
        {/* Starting over closes this conversation (and deletes its draft), so confirm once the user has said something. */}
        {messages.some((m) => m.role === 'user') ? (
          <Confirm
            trigger={freshButton()}
            title="Bắt đầu cuộc trò chuyện mới?"
            description="Cuộc trò chuyện hiện tại sẽ được đóng lại."
            action="Bắt đầu mới"
            onConfirm={restart}
          />
        ) : (
          freshButton(restart)
        )}
      </div>
      <Notes p={prefs} />
      <div className="flex items-end gap-1">
        {/* Mirrored while asking, so the ruler points at the question. */}
        <Owl mood={sending ? 'note' : 'teach'} size={116} flip={!sending} />
        <p aria-live="polite" className="bg-card mb-4 flex-1 rounded-2xl rounded-bl-md border-2 p-3.5 text-lg font-bold">
          {sending ? 'Cú đang nghĩ…' : question?.content}
        </p>
      </div>
      {sending ? (
        <p className="bg-tint text-on-tint ml-auto w-fit max-w-[82%] rounded-3xl rounded-br-md px-4 py-2.5">
          {messages.at(-1)?.content}
        </p>
      ) : null}
      <div className="flex flex-col gap-2.5">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => send(o)}
            className="bg-card hover:border-tint cursor-pointer rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-bold">
            {o}
          </button>
        ))}
      </div>
      {needsRestart(error) ? (
        <Button variant="ghost" onClick={restart}>
          Bắt đầu lại
        </Button>
      ) : null}
      {ready ? (
        <Button size="xl" className="w-full" disabled={sending || checking} onClick={offer}>
          Tạo lộ trình
        </Button>
      ) : null}
      <ChatInput
        value={text}
        onChange={setText}
        onSend={() => send(text)}
        disabled={!text.trim() || sending}
        placeholder={hint}
        label="Tin nhắn"
      />
    </>
  );
}
