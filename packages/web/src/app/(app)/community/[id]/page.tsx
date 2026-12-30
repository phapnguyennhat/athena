'use client';

import { useParams } from 'next/navigation';

import { getCommunityPath } from '@/api/community';
import { BackLink } from '@/components/back-link';
import { Loading } from '@/components/loading';
import { Retry } from '@/components/retry';
import { useLoad } from '@/hooks/use-load';

import { CourseOutline } from './_components/course-outline';
import { CourseSummary } from './_components/course-summary';
import { LearnButton } from './_components/learn-button';

export default function CoursePreviewPage() {
  const { id } = useParams<{ id: string }>();
  const { data: course, error, reload } = useLoad(() => getCommunityPath(id), id);

  if (!course) return error ? <Retry onClick={reload} /> : <Loading />;

  return (
    <>
      <BackLink href="/community">Cộng đồng</BackLink>
      <CourseSummary course={course} />
      <LearnButton courseId={course.id} copiedPathId={course.copiedPathId} />
      <CourseOutline modules={course.modules} />
    </>
  );
}
