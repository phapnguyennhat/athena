'use client';

import { Loading } from '@/components/loading';

import { ChatStep } from './_components/chat-step';
import { GeneratingStep } from './_components/generating-step';
import { LoadFailed } from './_components/load-failed';
import { MatchesStep } from './_components/matches-step';
import { ReviewStep } from './_components/review-step';
import { useNewPath } from './_hooks/use-new-path';

export default function NewPathPage() {
  const flow = useNewPath();

  if (flow.step === 'loading') return flow.error ? <LoadFailed onRetry={flow.resume} /> : <Loading />;
  if (flow.step === 'matches') return <MatchesStep flow={flow} />;
  if (flow.step === 'generating') return <GeneratingStep flow={flow} />;
  if (flow.step === 'review' && flow.path) return <ReviewStep flow={flow} path={flow.path} />;
  return <ChatStep flow={flow} />;
}
