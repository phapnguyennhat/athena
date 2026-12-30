'use client';

import { useParams } from 'next/navigation';

import { Loading } from '@/components/loading';
import { Retry } from '@/components/retry';

import { ExtensionNote } from './_components/extension-note';
import { ModuleCard } from './_components/module-card';
import { PathOverview } from './_components/path-overview';
import { PathToolbar } from './_components/path-toolbar';
import { useLearningPath } from './_hooks/use-learning-path';

export default function PathPage() {
  const { id } = useParams<{ id: string }>();
  const { path, error, reload, hides, remove } = useLearningPath(id);

  if (!path) return error ? <Retry onClick={reload} /> : <Loading />;

  return (
    <>
      <PathToolbar hides={hides} onRemove={remove} />
      <PathOverview path={path} />
      {path.modules.map((m, i) => (
        <ModuleCard key={m.id} module={m} number={i + 1} />
      ))}
      {path.status === 'active' ? <ExtensionNote extension={path.extension} /> : null}
    </>
  );
}
