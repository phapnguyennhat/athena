'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { ErrorText, Field, PageTitle } from '@/components/common';
import { Owl } from '@/components/owl';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api';
import { checkEmail, resendVerification, signIn, signUp, verifyEmail } from '@/lib/auth-api';
import {
  signInFormSchema,
  signUpSchema,
  verificationSchema,
  type SignUpForm,
  type VerificationForm,
} from '@/lib/auth-schemas';
import { describeError } from '@/lib/errors';

// Server messages are English: a 4xx gets this form's Vietnamese copy; 429, 5xx and network get the shared copy.
function humanError(e: unknown, fallback: string) {
  if (e instanceof ApiError ? e.status === 429 || e.status >= 500 : e instanceof TypeError) return describeError(e);
  return fallback;
}

// A full load, so nothing from a signed-out render (router cache included) survives.
// eslint-disable-next-line @next/next/no-location-assign-relative-destination
const enter = () => window.location.assign('/');

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const signingUp = mode === 'sign-up';
  const [step, setStep] = useState<'form' | 'verify'>('form');
  const [resendIn, setResendIn] = useState(0);

  // One form for both modes; the sign-in schema ignores the sign-up-only fields.
  const form = useForm<SignUpForm>({
    resolver: zodResolver(signingUp ? signUpSchema : signInFormSchema),
    defaultValues: { email: '', password: '', fullName: '', dateOfBirth: '' },
  });
  const code = useForm<VerificationForm>({ resolver: zodResolver(verificationSchema), defaultValues: { code: '' } });
  const email = useWatch({ control: form.control, name: 'email' });

  // Sign-up only: look the address up once it is a valid email and typing has paused.
  const [checked, setChecked] = useState<{ email: string; taken: boolean } | null>(null);
  const parsed = signUpSchema.shape.email.safeParse(email);
  const toCheck = signingUp && step === 'form' && parsed.success ? parsed.data : null;
  const checking = !!toCheck && checked?.email !== toCheck;
  const taken = !!toCheck && checked?.email === toCheck && checked.taken;

  useEffect(() => {
    if (!toCheck || checked?.email === toCheck) return;
    const abort = new AbortController();
    let stale = false;
    const debounce = setTimeout(async () => {
      let found = false;
      try {
        ({ taken: found } = await checkEmail(toCheck, AbortSignal.any([abort.signal, AbortSignal.timeout(5000)])));
      } catch {
        // A failed check must not block sign-up: the server still answers 409 for a taken email.
      }
      if (!stale) setChecked({ email: toCheck, taken: found });
    }, 500);
    return () => {
      stale = true;
      clearTimeout(debounce);
      abort.abort();
    };
  }, [toCheck, checked]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [resendIn]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('expired')) {
      toast.info('Phiên đăng nhập đã hết hạn. Đăng nhập lại nhé.', { id: 'expired' });
    }
  }, []);

  const toVerify = () => {
    code.reset();
    setStep('verify');
    setResendIn(60);
  };

  const submit = form.handleSubmit(async (values) => {
    if (!signingUp) {
      try {
        await signIn({ email: values.email, password: values.password });
        enter();
      } catch (e) {
        if (e instanceof ApiError && e.code === 'email_unverified') {
          toVerify();
          toast.info('Email chưa xác minh. Chúng tôi vừa gửi mã mới.');
        } else toast.error(humanError(e, 'Email hoặc mật khẩu chưa đúng.'));
      }
      return;
    }
    try {
      await signUp({ ...values, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Ho_Chi_Minh' });
      // Verification and resend read the address from the form, so keep it trimmed and lowercased.
      form.setValue('email', values.email);
      toVerify();
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) toast.error('Email đã có người sử dụng');
      else toast.error(humanError(e, 'Không tạo được tài khoản. Thử lại.'));
    }
  });

  const address = () => form.getValues('email').trim().toLowerCase();

  const verify = code.handleSubmit(async (values) => {
    try {
      await verifyEmail({ email: address(), code: values.code });
      await signIn({ email: address(), password: form.getValues('password') });
      enter();
    } catch (e) {
      toast.error(humanError(e, 'Mã không đúng hoặc đã hết hạn. Thử lại hoặc gửi mã mới.'));
    }
  });

  const resend = async () => {
    setResendIn(60);
    try {
      await resendVerification({ email: address() });
    } catch (e) {
      setResendIn(0);
      toast.error(humanError(e, 'Chưa gửi được mã. Thử lại sau.'));
    }
  };

  const verifying = step === 'verify';
  const busy = form.formState.isSubmitting || code.formState.isSubmitting;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-5 px-5 py-4">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="icon">
          <Link href="/welcome" aria-label="Quay lại">
            <ArrowLeft />
          </Link>
        </Button>
        <ThemeToggle />
      </div>
      <div className="flex flex-col items-center gap-1 text-center">
        <Owl mood={verifying ? 'encourage' : 'idle'} size={140} />
        <PageTitle>{verifying ? 'Nhập mã xác minh' : signingUp ? 'Tạo tài khoản' : 'Đăng nhập'}</PageTitle>
        <p className="text-muted-foreground">
          {verifying
            ? `Chúng tôi đã gửi mã 6 số tới ${email}.`
            : signingUp
              ? 'Làm quen một chút, rồi mình học cùng nhau.'
              : 'Tiếp tục lộ trình bạn đã bắt đầu.'}
        </p>
      </div>

      {verifying ? (
        <form onSubmit={verify} noValidate className="space-y-4">
          <Field
            label="Mã 6 số"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            autoFocus
            error={code.formState.errors.code?.message}
            {...code.register('code')}
          />
          <Button type="submit" size="xl" className="w-full" disabled={busy}>
            {busy ? 'Đang xử lý…' : 'Xác minh'}
          </Button>
          <Button type="button" variant="ghost" className="w-full" disabled={resendIn > 0 || busy} onClick={resend}>
            {resendIn > 0 ? `Gửi lại mã sau ${resendIn}s` : 'Gửi lại mã'}
          </Button>
        </form>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <Field
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="Nhập email của bạn"
              error={form.formState.errors.email?.message}
              {...form.register('email')}
            />
            {taken ? (
              <ErrorText>Email đã có người sử dụng</ErrorText>
            ) : checking ? (
              <p className="text-muted-foreground text-sm">Đang kiểm tra email…</p>
            ) : null}
          </div>
          <Field
            label="Mật khẩu"
            type="password"
            autoComplete={signingUp ? 'new-password' : 'current-password'}
            placeholder={signingUp ? 'Tối thiểu 8 ký tự' : 'Nhập mật khẩu'}
            error={form.formState.errors.password?.message}
            {...form.register('password')}
          />
          {signingUp ? (
            <>
              <Field
                label="Họ và tên"
                autoComplete="name"
                placeholder="Nguyễn Minh Anh"
                error={form.formState.errors.fullName?.message}
                {...form.register('fullName')}
              />
              <Field
                label="Ngày sinh"
                type="date"
                min="1900-01-01"
                autoComplete="bday"
                error={form.formState.errors.dateOfBirth?.message}
                {...form.register('dateOfBirth')}
              />
            </>
          ) : null}
          <Button type="submit" size="xl" className="w-full" disabled={busy || checking || taken}>
            {busy ? 'Đang xử lý…' : signingUp ? 'Tạo tài khoản' : 'Đăng nhập'}
          </Button>
          <p className="text-muted-foreground text-center">
            {signingUp ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? '}
            <Link href={signingUp ? '/sign-in' : '/sign-up'} className="text-tint-ink font-semibold">
              {signingUp ? 'Đăng nhập' : 'Tạo tài khoản'}
            </Link>
          </p>
        </form>
      )}
    </main>
  );
}
