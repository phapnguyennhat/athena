'use client';

import { useAuthFlow } from '../_hooks/use-auth-flow';
import { AuthHeader } from './auth-header';
import { CredentialsForm } from './credentials-form';
import { VerifyForm } from './verify-form';

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const flow = useAuthFlow(mode);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-5 px-5 py-4">
      <AuthHeader mode={mode} verifying={flow.verifying} email={flow.email} />
      {flow.verifying ? (
        <VerifyForm
          code={flow.code}
          error={flow.code.formState.errors.code?.message}
          busy={flow.busy}
          resendIn={flow.resendIn}
          onSubmit={flow.verify}
          onResend={flow.resend}
        />
      ) : (
        <CredentialsForm
          mode={mode}
          form={flow.form}
          errors={flow.form.formState.errors}
          busy={flow.busy}
          checking={flow.checking}
          taken={flow.taken}
          onSubmit={flow.submit}
        />
      )}
    </main>
  );
}
