import Link from 'next/link';
import type { FieldErrors, UseFormReturn } from 'react-hook-form';

import { ErrorText } from '@/components/form/error-text';
import { Field } from '@/components/form/field';
import { Button } from '@/components/ui/button';
import type { SignUpForm } from '@/schemas/auth';

export function CredentialsForm({
  mode,
  form,
  errors,
  busy,
  checking,
  taken,
  onSubmit,
}: {
  mode: 'sign-in' | 'sign-up';
  form: UseFormReturn<SignUpForm>;
  errors: FieldErrors<SignUpForm>;
  busy: boolean;
  checking: boolean;
  taken: boolean;
  onSubmit: React.FormEventHandler;
}) {
  const signingUp = mode === 'sign-up';
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div>
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="Nhập email của bạn"
          error={errors.email?.message}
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
        error={errors.password?.message}
        {...form.register('password')}
      />
      {signingUp ? (
        <>
          <Field
            label="Họ và tên"
            autoComplete="name"
            placeholder="Nguyễn Minh Anh"
            error={errors.fullName?.message}
            {...form.register('fullName')}
          />
          <Field
            label="Ngày sinh"
            type="date"
            min="1900-01-01"
            autoComplete="bday"
            error={errors.dateOfBirth?.message}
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
  );
}
