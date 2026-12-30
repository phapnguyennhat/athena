'use client';

import { useParams } from 'next/navigation';

import { BackLink } from '@/components/back-link';
import { ChatInput } from '@/components/chat-input';
import { PageTitle } from '@/components/page-title';

import { Conversation } from './_components/conversation';
import { useTutorChat } from './_hooks/use-tutor-chat';

export default function AskPage() {
  const { id } = useParams<{ id: string }>();
  const { messages, error, reload, text, setText, sending, send, end } = useTutorChat(id);

  return (
    <>
      <BackLink href={`/lessons/${id}`}>Về bài học</BackLink>
      <PageTitle>Cú Athena</PageTitle>
      <Conversation messages={messages} failed={!!error} sending={sending} onReload={reload} onAsk={send} endRef={end} />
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
