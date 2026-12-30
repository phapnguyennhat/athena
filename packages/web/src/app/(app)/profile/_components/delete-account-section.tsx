'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { deleteAccount } from '@/api/auth';
import { Confirm } from '@/components/confirm';
import { Field } from '@/components/form/field';
import { SectionTitle } from '@/components/section-title';
import { Button } from '@/components/ui/button';
import { describeError } from '@/lib/errors';
import { deleteAccountSchema, type DeleteAccountForm } from '@/schemas/auth';

export function DeleteAccountSection() {
  const form = useForm<DeleteAccountForm>({ resolver: zodResolver(deleteAccountSchema), defaultValues: { password: '' } });
  const [busy, setBusy] = useState(false);
  const submit = form.handleSubmit(async ({ password }) => {
    setBusy(true);
    try {
      await deleteAccount({ password });
      // The server revoked every token and the proxy dropped the cookies.
      window.location.assign(new URL('/welcome', window.location.origin));
    } catch (e) {
      toast.error(describeError(e));
      setBusy(false);
    }
  });
  return (
    <div className="bg-card space-y-4 rounded-3xl border p-5">
      <SectionTitle>Xoá tài khoản</SectionTitle>
      <p className="text-muted-foreground">
        Lộ trình, bài học và chuỗi ngày học của bạn sẽ không còn truy cập được. Nhập mật khẩu để xác nhận.
      </p>
      <Field label="Mật khẩu" type="password" autoComplete="current-password" error={form.formState.errors.password?.message} {...form.register('password')} />
      <Confirm
        trigger={
          <Button variant="destructive" disabled={busy}>
            Xoá tài khoản
          </Button>
        }
        title="Xoá tài khoản?"
        description="Bạn sẽ bị đăng xuất trên mọi thiết bị và không thể khôi phục tài khoản này."
        action="Xoá"
        onConfirm={() => submit()}
      />
    </div>
  );
}
