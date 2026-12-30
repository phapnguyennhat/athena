'use client';

import { Loading } from '@/components/loading';
import { PageTitle } from '@/components/page-title';
import { Retry } from '@/components/retry';

import { ChangePasswordForm } from './_components/change-password-form';
import { DeleteAccountSection } from './_components/delete-account-section';
import { EditProfileForm } from './_components/edit-profile-form';
import { JourneyStats } from './_components/journey-stats';
import { ProfileHeader } from './_components/profile-header';
import { SignOutButton } from './_components/sign-out-button';
import { ThemeRow } from './_components/theme-row';
import { useProfile } from './_hooks/use-profile';

export default function ProfilePage() {
  const { me, dashboard, error, reload, setMe } = useProfile();

  return (
    <>
      <PageTitle>Hồ sơ</PageTitle>
      {me && dashboard ? (
        <>
          <ProfileHeader me={me} onChange={setMe} />
          <JourneyStats dashboard={dashboard} />
          <EditProfileForm me={me} onSaved={setMe} />
          <ChangePasswordForm />
          <DeleteAccountSection />
        </>
      ) : error ? (
        <Retry onClick={reload} />
      ) : (
        <Loading />
      )}
      <ThemeRow />
      <SignOutButton />
    </>
  );
}
