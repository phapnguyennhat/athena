'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { PageTitle } from '@/components/page-title';

import { CourseResults } from './course-results';
import { CourseSearch } from './course-search';
import { RecommendedCourses } from './recommended-courses';

export function CommunityBrowser() {
  const tag = useSearchParams().get('tag') ?? undefined;
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState<string>();

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 300);
    return () => clearTimeout(t);
  }, [text]);

  return (
    <>
      <PageTitle>Cộng đồng</PageTitle>
      <CourseSearch text={text} onText={setText} category={category} onCategory={setCategory} tag={tag} />
      <RecommendedCourses hidden={Boolean(q || category || tag)} />
      <CourseResults q={q} category={category} tag={tag} />
    </>
  );
}
