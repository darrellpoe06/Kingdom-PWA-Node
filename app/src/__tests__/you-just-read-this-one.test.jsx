// The foot of a lesson names the lesson that was just read, in both looks (Darrell 2026-12-27; DR-2423).
import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup as html } from 'react-dom/server';
import LessonNav from '../components/learn-studio/LessonNav.jsx';
import LessonNeighbors from '../components/LessonNeighbors.jsx';

const NEXT = { courseKey: 'c', lessonId: 'b', id: 'b', label: 'L2', title: 'Ask for the double portion' };
const go = () => {};

describe('you just read', () => {
  it('stands under the doors on, in the new look', () => {
    const page = html(<LessonNav title="The blueprint" next={NEXT} onOpen={go} courseTitle="Handed Forward" onCourseList={go} onAllLessons={go} />);
    expect(page).toContain('You just read');
    expect(page.indexOf('The blueprint')).toBeGreaterThan(page.indexOf(NEXT.title));
    expect(html(<LessonNav next={NEXT} onOpen={go} />)).not.toContain('You just read');
  });
  it('and in the full lesson page', () => {
    const page = html(<LessonNeighbors here="The blueprint" next={NEXT} onGo={go} onAll={go} />);
    expect(page.indexOf('The blueprint')).toBeGreaterThan(page.indexOf(NEXT.title));
  });
});
