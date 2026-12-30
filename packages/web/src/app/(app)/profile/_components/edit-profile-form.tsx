'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { updateProfile, type Me } from '@/api/me';
import { Field } from '@/components/form/field';
import { SectionTitle } from '@/components/section-title';
import { Button } from '@/components/ui/button';
import { describeError } from '@/lib/errors';
import { profileSchema, type ProfileForm } from '@/schemas/auth';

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
