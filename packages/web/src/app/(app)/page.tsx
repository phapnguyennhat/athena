import { PageTitle } from '@/components/page-title';

import { HomeDashboard } from './_components/home-dashboard';
import { Suggestions } from './_components/suggestions';

export default function HomePage() {
  return (
    <>
      <PageTitle>Chào bạn, học tiếp nào.</PageTitle>
      <HomeDashboard />
      <Suggestions />
    </>
  );
}
