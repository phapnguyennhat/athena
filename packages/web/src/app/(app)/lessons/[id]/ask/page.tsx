'use client';

import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { ChatInput } from '@/components/chat-input';
import { BackLink, Loading, PageTitle, Retry } from '@/components/common';
import { describeError } from '@/lib/errors';
import { askQuestion, getQuestions } from '@/lib/learning-api';
import { useLoad } from '@/lib/use-load';

const STARTERS = ['Giải thích dễ hiểu hơn', 'Cho thêm ví dụ', 'Chỗ nào hay bị nhầm?'];

export default function AskPage() {
  const { id } = useParams<{ id: string }>();
  const { data: messages, setData, error, reload } = useLoad(() => getQuestions(id), id);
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
      const { reply } = await askQuestion(id, value);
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

  return (
    <>
      <BackLink href={`/lessons/${id}`}>Về bài học</BackLink>
      <PageTitle>Cú Athena</PageTitle>
      {!messages ? (
        error ? <Retry onClick={reload} /> : <Loading />
      ) : messages.length === 0 ? (
        <div className="flex flex-col gap-2.5">
          <p className="text-muted-foreground">Mình là Cú Athena. Bài này chưa rõ chỗ nào, cứ hỏi mình nhé.</p>
          {STARTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              className="bg-card hover:border-tint cursor-pointer rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-bold">
              {s}
            </button>
          ))}
        </div>
      ) : (
        <ol aria-live="polite" className="flex flex-col gap-3">
          {messages.map((m, i) => (
            <li
              key={i}
              className={`max-w-[85%] rounded-3xl px-4 py-2.5 whitespace-pre-line ${m.role === 'user' ? 'bg-tint text-on-tint self-end rounded-br-md' : 'bg-card self-start rounded-bl-md border'}`}>
              {m.content}
            </li>
          ))}
        </ol>
      )}
      {sending ? (
        <p role="status" className="text-muted-foreground">
          Cú đang trả lời…
        </p>
      ) : null}
      <div ref={end} />
      <ChatInput
        value={text}
        onChange={setText}
        onSend={() => send(text)}
        disabled={!text.trim() || sending || !messages}
        maxLength={500}
        placeholder="Nhập câu hỏi…"
        label="Câu hỏi"
      />
    </>
  );
}
