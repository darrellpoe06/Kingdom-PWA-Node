// Pastor Stephen Darby: his opening lesson upgraded from his own sermons, and
// fourteen message lessons, one per 2016 Next Chapter Radio broadcast
// (transcripts kept in docs/99-session-notes/sources/darby-sermons).
//
// Every recording a lesson quotes him from opens AT the first quoted line
// (DR-1724): each source already names its moments ("quoted lines at 5:25,
// 7:15"), and openedAtItsMoment turns the archive.org link into one that
// starts there, so a reader taps and hears him say it.
import { PV_DARBY_OPENER as OPENER, PV_DARBY_MSGS_1 } from './darby-1.js';
import { PV_DARBY_MSGS_2 } from './darby-2.js';
import { PV_DARBY_MSGS_3 } from './darby-3.js';
import { openedAtItsMoment } from '../recorded-moments.js';

const atTheirMoments = (lesson) => (lesson && Array.isArray(lesson.sources) ? { ...lesson, sources: lesson.sources.map(openedAtItsMoment) } : lesson);

export const PV_DARBY_OPENER = atTheirMoments(OPENER);
export const PV_DARBY_MESSAGES = [...PV_DARBY_MSGS_1, ...PV_DARBY_MSGS_2, ...PV_DARBY_MSGS_3].map(atTheirMoments);
