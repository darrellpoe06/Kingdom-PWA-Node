// =============================================================================
// subject-records-unread: a house subject is answered from its records
// =============================================================================
// Darrell, 2026-12-14, after this agent answered "make the towers work" from a
// tool's generic setup text while two records on the towers sat unopened:
// "Our Ways and documentation!!!!!?" and then "DRs... Ways and Documentation
// should be in our processes!!!!!"
//
// CLAUDE.md already says to read the records before reporting. A sentence in a
// file was not enough: the reply went out. So the reading is checked. When a
// reply speaks about a house subject and the session opened none of the
// decision records filed under that subject, the stop hook holds the reply and
// names the records. (DR-1879)
//
// Pure: the caller passes the reply, the index text and what the session
// opened. A subject with no record in the index is never held.
// =============================================================================

// A subject is listed here once it has cost a correction. `say` is how a reply
// names it; `title` is how the index files it.
export const SUBJECTS = Object.freeze([
  { id: 'the towers', say: /\btowers?\b/gi, title: /\btowers?\b/i },
  { id: 'the house runners', say: /\b(house|tower|self-hosted)[- ]runners?\b|\bCI_RUNS_ON\b/gi, title: /\brunners?\b/i },
  { id: 'the Funnel', say: /\bfunnel\b/gi, title: /\bfunnel\b/i },
  { id: 'the NAS', say: /\bNAS\b/g, title: /\bNAS\b/ },
  { id: 'the lesson builder', say: /\blesson builder\b/gi, title: /\b(lesson )?builder\b/i },
  { id: 'the census', say: /\bcensus\b/gi, title: /\bcensus\b/i },
  { id: 'the lesson writers', say: /\b(lesson |house )?writers?\b/gi, title: /\bwriters?\b/i },
  { id: 'the tailnet', say: /\b(tailscale|tailnet)\b/gi, title: /\b(tailscale|tailnet)\b/i },
  { id: 'the merge lane', say: /\bauto-merge\b|\bmerge lane\b|\bkeep-prs-current\b/gi, title: /\bauto-merge\b|\blane\b/i },
  { id: 'the deploy', say: /\bdeploy(s|ed|ment)?\b/gi, title: /\bdeploy(s|ed|ment)?\b/i },
  { id: 'the scheduled tasks', say: /\bscheduled tasks?\b/gi, title: /\bscheduled\b|\btimer\b|\bclock\b/i },
]);

// Passing mention is not an answer. Two or more is a reply about the subject.
export const SAID_OFTEN = 2;
const ROW = /^\| \[DR-(\d{4})\]\([^)]*\) \| \*\*([^*]+)\*\*/;

/** The record ids the index files under a subject, newest first. */
export function recordsFor(indexText, subject) {
  const ids = [];
  for (const line of String(indexText || '').split('\n')) {
    const m = line.match(ROW);
    if (m && subject.title.test(m[2])) ids.push(m[1]);
  }
  return [...new Set(ids)].sort((a, b) => Number(b) - Number(a));
}

/**
 * @param {{ claimText: string, indexText: string, readPaths?: string[], shellText?: string[] }} input
 * @returns {{ ok: boolean, unread: { subject: string, records: string[] }[] }}
 */
export function checkSubjectRecordsUnread({ claimText, indexText, readPaths = [], shellText = [] }) {
  const text = String(claimText || '');
  const opened = [...readPaths, ...shellText].join('\n');
  const unread = [];
  for (const subject of SUBJECTS) {
    const said = text.match(subject.say) || [];
    if (said.length < SAID_OFTEN) continue;
    const records = recordsFor(indexText, subject);
    if (!records.length) continue;
    if (records.some((id) => opened.includes(`DR-${id}`))) continue;
    unread.push({ subject: subject.id, records });
  }
  return { ok: unread.length === 0, unread };
}

/** The message the hook shows: which records, and what to do. */
export function subjectRecordsUnreadReason(unread) {
  return [
    'subject-records-unread (DR-1879): your reply speaks about a house subject and this',
    'session opened none of the decision records filed under it:',
    ...unread.map(
      (u) =>
        `  - ${u.subject}: ${u.records
          .slice(0, 6)
          .map((id) => `DR-${id}`)
          .join(', ')}`
    ),
    '',
    'Open the records in docs/decisions/, then answer from what they decided and measured.',
    'Our Ways come before a tool description or general knowledge.',
  ].join('\n');
}
