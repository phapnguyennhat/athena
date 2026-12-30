'use client';

import { useParams } from 'next/navigation';

import { LessonView } from './_components/lesson-view';

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  // Keyed: "Bài tiếp theo" must not show the previous lesson's state while loading.
  return <LessonView key={id} id={id} />;
}
