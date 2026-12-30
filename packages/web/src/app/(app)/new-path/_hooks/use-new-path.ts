import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { copyCommunityPath, type CommunityPath } from '@/api/community';
import {
  generatePath,
  getMatches,
  getPath,
  sendMessage,
  startConversation,
  startPath,
  type ChatMessage,
  type ConversationView,
  type LearningPath,
  type Preferences,
} from '@/api/learning-paths';
import { watchJob } from '@/lib/watch-job';

import { currentConversation, describe, toFailure, type Failure, type Step } from './conversation';

export function useNewPath() {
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

  return {
    step,
    messages,
    prefs,
    ready,
    text,
    setText,
    sending,
    error,
    retryLoad,
    path,
    matches,
    checking,
    modules,
    lessonCount,
    edited,
    resume,
    restart,
    generate,
    offer,
    take,
    backToChat,
    send,
    removeLesson,
    restoreModules: () => path && setModules(path.modules),
    start,
  };
}
