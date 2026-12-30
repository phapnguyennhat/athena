import { Confirm } from '@/components/confirm';
import { PageTitle } from '@/components/page-title';

import { NewChatButton } from './new-chat-button';

/** Starting over closes the conversation (and deletes its draft), so confirm once the user has said something. */
export function ChatHeader({ started, sending, onRestart }: { started: boolean; sending: boolean; onRestart: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <PageTitle>Tạo lộ trình với AI</PageTitle>
      {started ? (
        <Confirm
          trigger={<NewChatButton disabled={sending} />}
          title="Bắt đầu cuộc trò chuyện mới?"
          description="Cuộc trò chuyện hiện tại sẽ được đóng lại."
          action="Bắt đầu mới"
          onConfirm={onRestart}
        />
      ) : (
        <NewChatButton disabled={sending} onClick={onRestart} />
      )}
    </div>
  );
}
