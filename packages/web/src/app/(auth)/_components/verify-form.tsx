import type { UseFormReturn } from 'react-hook-form';

import { Field } from '@/components/form/field';
import { Button } from '@/components/ui/button';
import type { VerificationForm } from '@/schemas/auth';

export function VerifyForm({
  code,
  error,
  busy,
  resendIn,
  onSubmit,
  onResend,
}: {
  code: UseFormReturn<VerificationForm>;
  error?: string;
  busy: boolean;
  resendIn: number;
  onSubmit: React.FormEventHandler;
  onResend: () => void;
}) {
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field
        label="Mã 6 số"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        autoFocus
        error={error}
        {...code.register('code')}
      />
      <Button type="submit" size="xl" className="w-full" disabled={busy}>
        {busy ? 'Đang xử lý…' : 'Xác minh'}
      </Button>
      <Button type="button" variant="ghost" className="w-full" disabled={resendIn > 0 || busy} onClick={onResend}>
        {resendIn > 0 ? `Gửi lại mã sau ${resendIn}s` : 'Gửi lại mã'}
      </Button>
    </form>
  );
}
