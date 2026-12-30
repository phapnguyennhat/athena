import type { Ref } from 'react';

import type { LessonMessage } from '@/api/learning';
import { Loading } from '@/components/loading';
import { Retry } from '@/components/retry';

import { MessageList } from './message-list';
import { Starters } from './starters';

export function Conversation({
  messages,
  failed,
  sending,
  onReload,
  onAsk,
  endRef,
}: {
  messages: LessonMessage[] | null;
  failed: boolean;
  sending: boolean;
  onReload: () => void;
  onAsk: (question: string) => void;
  endRef: Ref<HTMLDivElement>;
}) {
  return (
    <>
      {!messages ? (
        failed ? <Retry onClick={onReload} /> : <Loading />
      ) : messages.length === 0 ? (
        <Starters onAsk={onAsk} />
      ) : (
        <MessageList messages={messages} />
      )}
      {sending ? (
        <p role="status" className="text-muted-foreground">
          Cú đang trả lời…
        </p>
      ) : null}
      <div ref={endRef} />
    </>
  );
}
