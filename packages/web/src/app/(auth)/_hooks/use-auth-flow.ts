import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { resendVerification, signIn, signUp, verifyEmail } from '@/api/auth';
import { ApiError } from '@/api/client';
import { describeError } from '@/lib/errors';
import {
  signInFormSchema,
  signUpSchema,
  verificationSchema,
  type SignUpForm,
  type VerificationForm,
} from '@/schemas/auth';

import { useEmailCheck } from './use-email-check';

// Server messages are English: a 4xx gets this form's Vietnamese copy; 429, 5xx and network get the shared copy.
function humanError(e: unknown, fallback: string) {
  if (e instanceof ApiError ? e.status === 429 || e.status >= 500 : e instanceof TypeError) return describeError(e);
  return fallback;
}

// A full load, so nothing from a signed-out render (router cache included) survives.
// eslint-disable-next-line @next/next/no-location-assign-relative-destination
const enter = () => window.location.assign('/');

/** Credentials, then (sign-up, or an unverified sign-in) the emailed code. */
export function useAuthFlow(mode: 'sign-in' | 'sign-up') {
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
  const emailCheck = useEmailCheck(email, signingUp && step === 'form');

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

  return {
    verifying: step === 'verify',
    email,
    form,
    code,
    submit,
    verify,
    resend,
    resendIn,
    busy: form.formState.isSubmitting || code.formState.isSubmitting,
    ...emailCheck,
  };
}
