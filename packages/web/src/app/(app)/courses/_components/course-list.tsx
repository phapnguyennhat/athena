'use client';

import { Loading } from '@/components/loading';
import { Retry } from '@/components/retry';

import { useCourses } from '../_hooks/use-courses';
import { CourseListItem } from './course-list-item';
import { EmptyCourses } from './empty-courses';

export function CourseList() {
  const { courses, error, reload, remove } = useCourses();
  if (!courses) return error ? <Retry onClick={reload} /> : <Loading />;
  if (courses.length === 0) return <EmptyCourses />;
  return (
    <ul className="space-y-3">
      {courses.map((p) => (
        <CourseListItem key={p.id} path={p} onRemove={() => remove(p)} />
      ))}
    </ul>
  );
}
