// DR-2341: the people a lesson came from are heard, the Word is read around each one, and any
// group of lessons is redone from one word.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

const REC = {
  lesson: 'll900-freight',
  sources: [{ title: 'How a load pays', maker: 'Road Talk', link: 'https://www.youtube.com/watch?v=abc' }],
  people: [
    { name: 'Rosa Delgado', who: 'a driver for 31 years', said: [
      { point: 'She is never told what the shipper paid', detail: 'On one load it was 3,000 dollars and she got 1,900', words: 'Ask to see the paper', word: 'A hidden weight is a false one. "A false balance is abomination to the LORD: but a just weight is his delight." (Proverbs 11:1)' },
      { point: 'The law lets her ask.', word: 'She may ask. "Masters, give unto your servants that which is just and equal" (Colossians 4:1)' },
    ] },
    { name: 'Marcus Bell', who: 'a broker', said: [{ point: 'The margin pays for carrying the credit.', word: 'He may be paid. "A just weight and balance are the LORD’s" (Proverbs 16:11)' }] },
  ],
  works: { subject: 'Freight brokering', how: 'A shipper calls a broker and the broker calls a driver.', crooked: 'Some hide the price.', straight: 'Show the paper.', word: 'One measure. "Just balances, just weights" (Leviticus 19:36)' },
  meets: [{ lesson: 'll500-old', name: 'Ed Hall', how: 'goes against', why: 'Ed Hall said a broker keeps little; the paper would settle it.' }],
};
import * as people from '../lib/lesson-people.js';
import LessonPeople from '../components/LessonPeople.jsx';
import LessonRedo, { numbersOf, countsLine } from '../components/LessonRedo.jsx';
import { sectionLeadOf } from '../components/learn-studio/lesson-sections.js';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';

const VERSED = (t) => /"[^"]+" \([^)]+\d+:\d+[^)]*\)/.test(t || '');

describe('every record kept beside a lesson', () => {
  it('hears a named person or says the speaker is not named, with a verse around every point, for a lesson we have', () => {
    const ids = new Set(LIVING_LESSONS_MODULES.map((m) => m.id));
    const faults = people.allPeople().flatMap((r) => [
      ...(r.lesson.startsWith('ll') && !ids.has(r.lesson) ? [`${r.lesson}: no such lesson`] : []),
      ...(r.people?.length ? [] : [`${r.lesson}: no one is heard`]),
      ...(r.people || []).flatMap((p) => p.said.filter((s) => !VERSED(s.word) || /["“”]/.test(s.point + (s.detail || ''))).map((s) => `${r.lesson}: ${p.name}: ${s.point.slice(0, 40)}`)),
    ]);
    expect(faults).toEqual([]);
  });
});

describe('the reading', () => {
  const kept = people.allPeople()[0];
  it('puts the Word first, then the people, then the rest, and changes no word of the lesson', () => {
    const lesson = LIVING_LESSONS_MODULES.find((m) => m.id === kept.lesson);
    const text = people.withPeople(lesson.lesson, lesson, 'adult');
    const part = people.peopleReading(lesson, 'adult');
    expect(text.replace(`${part}\n\n`, '')).toBe(lesson.lesson.split(/\n\n+/).join('\n\n'));
    expect(VERSED(text.slice(0, text.indexOf('WHAT THE PEOPLE SAID')))).toBe(true);
    const leads = part.split('\n\n').map((p) => sectionLeadOf(p).lead).filter(Boolean);
    expect(leads[0]).toBe('WHAT THE PEOPLE SAID.');
    expect(leads.length).toBeGreaterThan(1);
  });
  it('leaves the child’s reading alone, and a lesson with no record alone', () => {
    const lesson = LIVING_LESSONS_MODULES.find((m) => m.id === kept.lesson);
    expect(people.withPeople('x', lesson, 'child')).toBe('x');
    expect(people.withPeople('x', { id: 'll1-none' }, 'adult')).toBe('x');
  });
});

describe('the page', () => {
  it('shows each person, their detail, the Word, how it works, who it goes against, and where to hear them', () => {
    render(<LessonPeople lesson={{ id: REC.lesson }} record={REC} />);
    const [rosa, marcus] = screen.getAllByTestId('lesson-person');
    expect(rosa).toHaveTextContent('On one load it was 3,000 dollars and she got 1,900. In their own words: ‘Ask to see the paper’.');
    expect(rosa).toHaveTextContent('Proverbs 11:1');
    expect(marcus).toHaveTextContent('The margin pays for carrying the credit.');
    expect(screen.getByTestId('lesson-works')).toHaveTextContent('Where it goes crooked. Some hide the price.');
    expect(screen.getByTestId('lesson-meets')).toHaveTextContent('This goes against what Ed Hall said in Lesson 500.');
    expect(screen.getByRole('link', { name: /Go hear it yourself/ })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=abc');
  });
  it('is folded for a child, and is nothing at all where there is no record', () => {
    const { container, rerender } = render(<LessonPeople lesson={{ id: 'x' }} record={REC} withGrownUp />);
    expect(container.querySelector('details')).not.toHaveAttribute('open');
    rerender(<LessonPeople lesson={{ id: 'll1-none' }} />);
    expect(container).toBeEmptyDOMElement();
  });
});

const order = (x = {}) => ({ id: 'o1', asked: 'Keep what they say', what: 'people', scope: { kind: 'all' }, status: 'going', counts: { live: 3, waiting: 9, 'not-passed': 1 },
  items: [{ id: 'i1', lesson: 'll612-x', title: 'Of One Blood', status: 'live', back: true }, { id: 'i2', lesson: 'll611-y', title: 'Blessed', status: 'no-source', why: 'we do not hold the words this lesson came from' }], ...x });
const cloud = (o = [order()]) => ({ report: vi.fn(async () => ({ ok: true, data: { sources: 171, orders: o } })), redo: vi.fn(async () => ({ ok: true })), say: vi.fn(async () => ({ ok: true })), back: vi.fn(async () => ({ ok: true })) });

describe('one word redoes many', () => {
  it('sends what to change, what part, and which lessons', async () => {
    const io = cloud();
    render(<LessonRedo io={io} />);
    const go = await screen.findByRole('button', { name: 'Redo them' });
    expect(go).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/What should change/), { target: { value: 'Say how freight pays' } });
    expect(go).toBeEnabled();
    fireEvent.click(screen.getByLabelText('Lessons about something'));
    expect(go).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/About what/), { target: { value: 'freight, trucking' } });
    fireEvent.click(screen.getByLabelText('The whole lesson, written again'));
    fireEvent.click(go);
    await waitFor(() => expect(io.redo).toHaveBeenCalledWith('Say how freight pays', 'whole', { kind: 'about', words: 'freight, trucking' }));
    expect(await screen.findByText(/Got it/)).toBeInTheDocument();
  });
  it('reads lesson numbers however he writes them', () => {
    expect(numbersOf('612, L614 and sov 12')).toEqual(['L612', 'L614', 'S12']);
    expect(countsLine({ waiting: 9, live: 3 })).toBe('3 live · 9 waiting its turn');
  });
  it('shows where each one stands, and pauses, stops, tries again and puts one back', async () => {
    const io = cloud();
    render(<LessonRedo io={io} />);
    const o = await screen.findByTestId('redo-order');
    expect(o).toHaveTextContent('3 live · 9 waiting its turn · 1 did not pass, so it stayed as it was');
    fireEvent.click(within(o).getByRole('button', { name: 'Pause' }));
    await waitFor(() => expect(io.say).toHaveBeenCalledWith('o1', 'pause'));
    fireEvent.click(within(o).getByRole('button', { name: 'Try the 1 again' }));
    await waitFor(() => expect(io.say).toHaveBeenCalledWith('o1', 'again'));
    fireEvent.click(within(o).getByRole('button', { name: 'See each lesson' }));
    const [one, two] = screen.getAllByTestId('redo-item');
    expect(two).toHaveTextContent('we do not hold the words');
    expect(within(two).queryByRole('button')).toBeNull();
    fireEvent.click(within(one).getByRole('button', { name: /Put it back/ }));
    await waitFor(() => expect(io.back).toHaveBeenCalledWith('i1'));
  });
  it('is not there for anybody but the lesson steward', async () => {
    const io = { ...cloud(), report: vi.fn(async () => ({ ok: false, reason: 'no' })) };
    const { container } = render(<LessonRedo io={io} />);
    await waitFor(() => expect(io.report).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });
  it('says when it did not go through', async () => {
    const io = { ...cloud([order({ status: 'paused', counts: {} })]), say: vi.fn(async () => ({ ok: false, reason: 'nothing was changed' })) };
    render(<LessonRedo io={io} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Go on' }));
    expect(await screen.findByText('That did not go through: nothing was changed')).toBeInTheDocument();
  });
});
