'use client';

import { getDashboard } from '@/api/learning';
import { Loading } from '@/components/loading';
import { Retry } from '@/components/retry';
import { useLoad } from '@/hooks/use-load';

import { ContinueSection } from './continue-section';
import { FirstPathCard } from './first-path-card';
import { StreakCard } from './streak-card';

export function HomeDashboard() {
  const { data, error, reload } = useLoad(getDashboard);
  if (!data) return error ? <Retry onClick={reload} /> : <Loading />;
  return (
    <>
      <StreakCard streak={data.streak} />
      {data.paths.length === 0 ? <FirstPathCard /> : <ContinueSection target={data.continue} paths={data.paths} />}
    </>
  );
}
