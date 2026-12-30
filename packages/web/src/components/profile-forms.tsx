'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Confirm, Field, SectionTitle } from '@/components/common';
import { Button } from '@/components/ui/button';
import { changePassword, deleteAccount } from '@/lib/auth-api';
import {
  changePasswordSchema,
  deleteAccountSchema,
  profileSchema,
  type ChangePasswordForm,
  type DeleteAccountForm,
  type ProfileForm,
} from '@/lib/auth-schemas';
import { describeError } from '@/lib/errors';
import { updateProfile, type Me } from '@/lib/learning-api';

export function EditProfileForm({ me, onSaved }: { me: Me; onSaved: (me: Me) => void }) {
  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: me.fullName, dateOfBirth: me.dateOfBirth },
  });
  const { errors, isSubmitting } = form.formState;
  const submit = form.handleSubmit(async (values) => {
    try {
      onSaved(await updateProfile(values));
      toast.success('Đã lưu hồ sơ.');
    } catch (e) {
      toast.error(describeError(e));
    }
  });
  return (
    <form onSubmit={submit} noValidate className="bg-card space-y-4 rounded-3xl border p-5">
      <SectionTitle>Sửa hồ sơ</SectionTitle>
      <Field label="Họ và tên" autoComplete="name" error={errors.fullName?.message} {...form.register('fullName')} />
      <Field label="Ngày sinh" type="date" min="1900-01-01" error={errors.dateOfBirth?.message} {...form.register('dateOfBirth')} />
      <Button type="submit" disabled={isSubmitting}>
        Lưu
      </Button>
    </form>
  );
}

export function ChangePasswordSection() {
  const form = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const { errors, isSubmitting } = form.formState;
  const submit = form.handleSubmit(async ({ currentPassword, newPassword }) => {
    try {
      await changePassword({ currentPassword, newPassword });
      form.reset();
      toast.success('Đã đổi mật khẩu. Các thiết bị khác đã được đăng xuất.');
    } catch (e) {
      toast.error(describeError(e));
    }
  });
  return (
    <form onSubmit={submit} noValidate className="bg-card space-y-4 rounded-3xl border p-5">
      <SectionTitle>Đổi mật khẩu</SectionTitle>
      <Field label="Mật khẩu hiện tại" type="password" autoComplete="current-password" error={errors.currentPassword?.message} {...form.register('currentPassword')} />
      <Field label="Mật khẩu mới" type="password" autoComplete="new-password" placeholder="Tối thiểu 8 ký tự" error={errors.newPassword?.message} {...form.register('newPassword')} />
      <Field label="Nhập lại mật khẩu mới" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...form.register('confirmPassword')} />
      <Button type="submit" disabled={isSubmitting}>
        Đổi mật khẩu
      </Button>
    </form>
  );
}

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
