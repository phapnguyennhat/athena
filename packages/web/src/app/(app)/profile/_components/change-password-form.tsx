'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { changePassword } from '@/api/auth';
import { Field } from '@/components/form/field';
import { SectionTitle } from '@/components/section-title';
import { Button } from '@/components/ui/button';
import { describeError } from '@/lib/errors';
import { changePasswordSchema, type ChangePasswordForm as Values } from '@/schemas/auth';

export function ChangePasswordForm() {
  const form = useForm<Values>({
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
