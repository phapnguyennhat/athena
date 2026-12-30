import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { askQuestion, getQuestions } from '@/api/learning';
import { useLoad } from '@/hooks/use-load';
import { describeError } from '@/lib/errors';

export function useTutorChat(lessonId: string) {
  const { data: messages, setData, error, reload } = useLoad(() => getQuestions(lessonId), lessonId);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages?.length) end.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  const send = async (content: string) => {
    const value = content.trim();
    if (!value || sending || !messages) return;
    const before = messages;
    setData([...before, { role: 'user', content: value }]);
    setText('');
    setSending(true);
    try {
      const { reply } = await askQuestion(lessonId, value);
      setData((ms) => [...(ms ?? []), { role: 'assistant', content: reply }]);
    } catch (e) {
      toast.error(describeError(e));
      setData(before);
      // Give the text back unless the user already started typing something new.
      setText((t) => t || value);
    } finally {
      setSending(false);
    }
  };

  return { messages, error, reload, text, setText, sending, send, end };
}
