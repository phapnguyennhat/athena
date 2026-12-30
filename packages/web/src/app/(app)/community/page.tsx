import { Suspense } from 'react';

import { Loading } from '@/components/loading';

import { CommunityBrowser } from './_components/community-browser';

export default function CommunityPage() {
  return (
    <Suspense fallback={<Loading />}>
      <CommunityBrowser />
    </Suspense>
  );
}
