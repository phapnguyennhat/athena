import { BackLink } from '@/components/back-link';
import { Loading } from '@/components/loading';
import { Retry } from '@/components/retry';

import { useLesson } from '../_hooks/use-lesson';
import { LessonActions } from './lesson-actions';
import { LessonContent } from './lesson-content';
import { LessonFailed } from './lesson-failed';
import { LessonGenerating } from './lesson-generating';
import { LessonHeader } from './lesson-header';

export function LessonView({ id }: { id: string }) {
  const { lesson, error, reload, retry, generating, errorCode } = useLesson(id);

  if (!lesson) return error ? <Retry onClick={reload} /> : <Loading />;

  return (
    <>
      <BackLink href={`/paths/${lesson.path.id}`}>{lesson.path.title}</BackLink>
      <LessonHeader lesson={lesson} />
      {lesson.content ? (
        <>
          <LessonContent lesson={lesson} />
          <LessonActions lesson={lesson} />
        </>
      ) : generating ? (
        <LessonGenerating />
      ) : (
        <LessonFailed errorCode={errorCode} onRetry={retry} />
      )}
    </>
  );
}
