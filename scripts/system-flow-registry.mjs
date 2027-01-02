// =============================================================================
// system-flow-registry — the declared whole-system flow graph (DR-0622)
// =============================================================================
// Every workflow, NAS rider and app surface that moves data declares:
//   reads  — the resources it reads, each with the file + token that PROVE the
//            read is in the code (the gate greps for it; default token = the
//            table name, default file = the node's own file);
//   writes — the resources it writes, proven the same way;
//   seeds  — the node(s) its output feeds next (each must share a resource).
//            Required (DR-2303): a step with no next one says `ends: '<why>'`.
//
// Resources:
//   db:<table>[#facet]   a table on the live database (facet = a slice of it,
//                        measured with its own WHERE);
//   gh:<thing>           GitHub state (a PR, a check, main, an incident issue,
//                        a release) — the lane and the witnesses;
//   gh:run:<file>        a workflow's run result — added for EVERY workflow
//                        node automatically; read by the flow proof, which
//                        turns each run into a live row the app and the
//                        decision board read (the monitors join the loop);
//   site:, http:, nas:, file:, code:, event:, mail:, yt:, hosted:  the other
//                        carriers the system really uses, named plainly.
//
// A resource written and read by no one else is a DEAD END; read and written
// by no one is an ORPHAN. Either fails the build unless it is declared a
// `sink` / `source` with the reason (a person reads it; the outside world
// writes it). A gap being fixed carries `open: { blocker, reReview }`.
// Built from the real code (grep of .from('<table>'), remoteTable, rpc, the
// NAS jobs' /rest/v1 paths, and each workflow's own steps), 2026-09-24.
// =============================================================================

// A workflow node: its own file is the anchor; its run result is added below.
const wf = (file, o) => ({ kind: 'workflow', workflow: file, file: `.github/workflows/${file}`, ...o });
const rider = (ref, file, o) => ({ kind: 'nas', rider: ref, file, ...o });
const app = (file, o) => ({ kind: 'surface', file, ...o });

const NODES = [
  // ===========================================================================
  // 1. FEEDBACK AND TRIAGE — the loop the sender sees close
  // ===========================================================================
  app('app/src/lib/feedback-sync.js', {
    id: 'feedback-door', name: 'Feedback door (any screen)',
    purpose: 'A person says what is wrong or wanted, from any screen.',
    writes: [{ res: 'db:feedback', token: "from('feedback').insert" }],
    reads: [
      { res: 'event:use-prompt', file: 'app/src/components/OneVoiceInput.jsx', token: 'USE_PROMPT_EVENT' },
      // The sender's own notes come back with the steward's answer on them.
      { res: 'db:feedback#triaged', token: "'triage_status'" },
    ],
    seeds: ['feedback-queue', 'concerns-board', 'decision-board'],
  }),
  app('app/src/components/FeedbackCenter.jsx', {
    id: 'feedback-queue', name: 'Feedback queue (steward triage)',
    purpose: 'A steward works each note: promote it to work, mark it being worked on or fixed, or answer it with the reason.',
    reads: [{ res: 'db:feedback', file: 'app/src/lib/feedback-sync.js', token: 'FEEDBACK_LIST_COLUMNS' }],
    writes: [
      { res: 'db:feedback#triaged', file: 'app/src/lib/feedback-loop.js', token: "from('feedback').update" },
      { res: 'db:projects', token: 'addProject' },
      { res: 'db:incidents', token: 'addIncident' },
    ],
    seeds: ['feedback-receipt', 'projects', 'itsm-incidents'],
  }),
  wf('feedback-fixed.yml', {
    id: 'feedback-fixed', name: 'The shipped fix marks its note Fixed',
    purpose: 'Once a change that names a note (its board reference or its id) is on the deployed build, the note reads Fixed and says which change fixed it.',
    reads: [
      { res: 'db:feedback', token: 'FROM public.feedback' },
      { res: 'gh:run:deploy-cloudflare-pages.yml', token: 'deploy-cloudflare-pages.yml/runs' },
    ],
    writes: [{ res: 'db:feedback#triaged', file: 'scripts/feedback-fixed.mjs', token: "SET triage_status = 'fixed'" }],
    seeds: ['feedback-receipt', 'feedback-door'],
  }),
  app('app/src/lib/feedback-receipt.js', {
    id: 'feedback-receipt', name: "Sender's receipt",
    purpose: 'The sender reads where their note stands — received, being worked on, fixed, or declined with the reason.',
    // DR-0625: the sender's own notes, each with its outcome, read by IntakeOutcomeList.
    reads: [{ res: 'db:feedback#triaged', file: 'app/src/components/IntakeOutcomeList.jsx', token: 'receiptStatus(n, board)' }],
    seeds: [],
  }),
  app('app/src/components/ConcernsBoard.jsx', {
    id: 'concerns-board', name: 'Concerns & Solutions board',
    purpose: 'Every concern with its solution, owner and date — feedback lands here on its own.',
    reads: [
      { res: 'db:feedback', file: 'app/src/lib/concerns.js', token: 'feedbackToConcernCards' },
      { res: 'db:concerns', file: 'app/src/lib/concerns-sync.js' },
      { res: 'file:audit-findings', file: 'app/src/lib/concerns.js', token: 'audit-findings' },
    ],
    writes: [{ res: 'db:concerns', file: 'app/src/lib/concerns-sync.js' }],
    seeds: ['decision-board'],
  }),
  app('app/src/lib/projects-sync.js', {
    id: 'projects', name: 'Projects',
    purpose: 'The work a note or a decision became.',
    reads: [{ res: 'db:projects' }],
    writes: [{ res: 'db:projects' }],
    seeds: ['decision-board'],
  }),
  app('app/src/lib/incidents-sync.js', {
    id: 'itsm-incidents', name: 'Incidents (service desk)',
    purpose: 'A reported fault with its due date and dispatch.',
    reads: [{ res: 'db:incidents' }],
    writes: [{ res: 'db:incidents' }],
    seeds: ['decision-board'],
  }),
  app('app/src/lib/use-board-tasks.js', {
    id: 'board-tasks', name: 'Project boards (tasks)',
    purpose: 'Each item of work on a board; closing one moves the board.',
    reads: [{ res: 'db:board_tasks', file: 'app/src/lib/board-tasks-sync.js' }],
    writes: [{ res: 'db:board_tasks', file: 'app/src/lib/board-tasks-sync.js' }],
    seeds: ['decision-board'],
  }),
  app('app/src/lib/discussions-sync.js', {
    id: 'discussions', name: 'Discussions and hand-offs',
    purpose: 'Who handed what to whom.',
    reads: [{ res: 'db:discussions' }],
    writes: [{ res: 'db:discussions' }],
    seeds: ['decision-board'],
  }),

  // ===========================================================================
  // 2. THE DECISION BOARD — reads everything above AND the flow proof
  // ===========================================================================
  app('app/src/components/DecisionIntelligence.jsx', {
    id: 'decision-board', name: 'Decision intelligence board',
    purpose: 'Risks, stalls, owners and decisions, derived from the live rows — and every broken or stale connection in this graph as an escalation.',
    reads: [
      { res: 'db:concerns', file: 'app/src/components/Projects.jsx', token: 'concerns={concerns}' },
      { res: 'db:projects', file: 'app/src/components/Projects.jsx', token: 'projects={projects}' },
      { res: 'db:discussions', file: 'app/src/components/Projects.jsx', token: 'discussions={discussions}' },
      { res: 'db:board_tasks', file: 'app/src/components/Projects.jsx', token: 'boardTasks={boardTasks}' },
      { res: 'db:feedback', file: 'app/src/components/Projects.jsx', token: 'feedback={feedback}' },
      { res: 'db:incidents', file: 'app/src/components/Projects.jsx', token: 'incidents={incidents}' },
      { res: 'db:decision_readouts', file: 'app/src/lib/decision-readouts.js' },
    ],
    writes: [{ res: 'db:decision_readouts', file: 'app/src/lib/decision-readouts.js' }],
    seeds: ['flow-proof'],
  }),
  app('app/src/components/OperationsIntelligence.jsx', {
    id: 'ops-board', name: 'PoeTech operations board',
    purpose: 'The platform’s own escalations: open incidents, due re-reviews, stale loops — and every broken, quiet or open connection of this graph.',
    reads: [
      { res: 'gh:incident', token: 'fetchSiteHealth' },
      { res: 'db:system_flow_proof', token: 'fetchFlowProof' },
    ],
    seeds: [],
  }),

  // ===========================================================================
  // 3. THE FLOW PROOF — every connection measured on the live database
  // ===========================================================================
  wf('system-flow-proof.yml', {
    id: 'flow-proof', name: 'System flow proof (every 6 hours)',
    purpose: 'Reads every connection’s live numbers and every workflow’s latest run, and writes them where the app and the decision board read them.',
    reads: [
      { res: 'db:decision_readouts', file: 'scripts/system-flow-registry.mjs', token: "'db:decision_readouts'" },
      { res: 'db:feedback', file: 'scripts/system-flow-registry.mjs', token: "'db:feedback'" },
    ],
    writes: [{ res: 'db:system_flow_proof', file: 'scripts/system-flow-graph.mjs' }],
    seeds: ['ops-board', 'flow-surface'],
  }),
  app('app/src/components/QualityProof.jsx', {
    id: 'flow-surface', name: 'Interconnect — the whole flow, with its live numbers',
    purpose: 'Every chain, every connection, its numbers and its age, said plainly.',
    reads: [{ res: 'db:system_flow_proof', file: 'app/src/lib/system-flow.js' }],
    seeds: [],
  }),

  // ===========================================================================
  // 4. OPERATIONS QUEUE — app → NAS ops-runner → app
  // ===========================================================================
  app('app/src/lib/ops-commands.js', {
    id: 'ops-queue', name: 'Operations queue (in the app)',
    purpose: 'A steward asks the NAS to do a whitelisted job and watches it finish.',
    writes: [{ res: 'db:ops_commands', token: "from('ops_commands').insert" }],
    reads: [{ res: 'db:ops_commands#finished', token: "from('ops_commands')" }],
    seeds: ['ops-runner'],
  }),
  rider('service:ops-runner', 'infra/nas-sme-pipeline/ops-runner.py', {
    id: 'ops-runner', name: 'NAS ops-runner',
    purpose: 'Drains the queue, runs the job, writes the outcome back to the row.',
    reads: [{ res: 'db:ops_commands', token: 'status=eq.queued' }],
    writes: [
      { res: 'db:ops_commands#finished', token: '"finished_at"' },
      { res: 'db:video_transcripts', token: 'load-transcripts.py' },
    ],
    seeds: ['ops-queue', 'sermon-reader'],
  }),
  wf('intake-autofix.yml', {
    id: 'intake-autofix', name: 'Intake autofix (sort, queue, hand out one fix)',
    purpose: 'Sorts every live note into its category, queues the low-hanging ones, matches each fix to its pull request and hands out one at a time (DR-0625).',
    reads: [
      { res: 'db:feedback', file: 'scripts/intake-autofix-over-tailnet.sh', token: 'FROM public.feedback' },
      { res: 'db:intake_fix_queue', file: 'scripts/intake-autofix-over-tailnet.sh', token: 'FROM public.intake_fix_queue' },
    ],
    writes: [
      { res: 'db:feedback#triaged', file: 'scripts/intake-autofix.mjs', token: 'UPDATE public.feedback' },
      { res: 'db:intake_fix_queue', file: 'scripts/intake-autofix.mjs', token: 'INSERT INTO public.intake_fix_queue' },
    ],
    seeds: ['feedback-receipt'],
  }),
  wf('ops-queue-health.yml', {
    id: 'ops-queue-health', name: 'Ops-queue health witness',
    purpose: 'Proves from outside the NAS that the queue still drains.',
    reads: [{ res: 'db:ops_commands', token: 'ops_commands' }],
    writes: [{ res: 'gh:incident', token: 'label incident' }],
    seeds: ['ops-surface'],
  }),

  // ===========================================================================
  // 5. LESSON INTAKE — the Gmail door, the in-app door, voice → Whisper
  // ===========================================================================
  wf('lesson-mail-watch.yml', {
    id: 'lesson-mail-watch', name: 'Gmail lesson door (watch)',
    purpose: 'A forwarded "Lesson." mail wakes the capture session.',
    reads: [{ res: 'mail:lesson', token: 'imaplib' }],
    writes: [{ res: 'gh:signal-pr', token: 'SIGNAL_PR' }],
    seeds: ['lesson-capture'],
  }),
  // DR-1354: the OTHER end of the Gmail door. The watcher peeks and wakes; this
  // one sets the capture lock the Way has always specified, over the same IMAP
  // credential, because the connector road stops for a human approval on every
  // call and an unattended lane cannot take it. It closes the loop: the intake
  // query excludes `-label:Lesson-Captured`, so writing the label is what stops
  // the next firing rebuilding a lesson already shipped.
  wf('lesson-mail-label.yml', {
    id: 'lesson-mail-label', name: 'Gmail lesson door (set the capture lock)',
    purpose: 'After a lesson ships, its thread is labelled so the next intake firing skips it.',
    reads: [{ res: 'mail:lesson', token: 'imaplib' }],
    writes: [{ res: 'mail:lesson-captured', token: '+X-GM-LABELS' }],
    seeds: ['lesson-capture'],
  }),
  {
    kind: 'session', id: 'lesson-capture', name: 'Lesson capture (the lesson reader + the Gmail Way)',
    file: 'docs/decisions/DR-0610-both-lesson-doors-run-in-parallel-until-the-governor-is-confident-the-in-app-reader-is-armed-for-the-parallel-run.md',
    purpose: 'The armed reader (every 4 hours) and the Gmail Way read each lesson, verify every verse, and write it into the class.',
    reads: [
      { res: 'gh:signal-pr', file: '.github/workflows/lesson-mail-watch.yml', token: 'wakes the subscribed capture session' },
      // DR-0725: the in-app lane wakes on the bell PR's comment, not an hourly clock.
      { res: 'gh:lesson-bell', file: 'docs/decisions/DR-0725-a-saved-lesson-rings-the-bell-and-the-builders-progress-is-seen-without-a-timer.md', token: 'subscribed to the bell PR' },
      { res: 'hosted:lesson-mirror', file: 'docs/decisions/DR-0614-the-nas-jobs-follow-the-database-the-app-reads-and-lesson-rows-are-mirrored-to-where-the-reader-can-see-them.md', token: 'the lesson reader picks it up' },
      { res: 'file:source-transcripts', file: '.github/workflows/source-transcript.yml', token: 'docs/99-session-notes/sources/' },
      // DR-1354: the capture lock is READ by excluding it from the intake query,
      // which is how a label stops the next firing rebuilding a shipped lesson.
      // Named here because interconnect-guard was right to call the label a
      // dead end until the consumer was declared: a lock nobody reads is not a
      // lock. The token is the exclusion itself.
      { res: 'mail:lesson-captured', file: '.github/workflows/lesson-mail-watch.yml', token: '-label:Lesson-Captured' },
    ],
    writes: [
      { res: 'code:lessons', file: 'app/src/lib/sovereign-ai-class.js', token: 'Gmail-lesson-intake Way' },
      // DR-0639: a member's lesson, once published, is tagged on the hosted copy.
      { res: 'hosted:lesson-published', file: 'app/src/lib/lesson-review-messages.js', token: "PUBLISHED_TAG = 'lesson-published'" },
      // DR-0672: the builder's progress (captured, its PR, the lesson id) on the hosted copy.
      { res: 'hosted:lesson-progress', file: 'app/src/lib/lesson-pipeline.js', token: "PR_TAG = 'lesson-pr:'" },
    ],
    seeds: ['learn', 'lesson-voice'],
  },
  app('app/src/lib/sovereign-ai-class.js', {
    id: 'learn', name: 'Learn (the classes)',
    purpose: 'The lessons a person reads, week by week.',
    reads: [{ res: 'code:lessons', token: 'buildSovereignAiSchedule' }],
    seeds: [],
  }),
  // THE NAS COPY OF THE CURRICULUM (DR-0677): the code stays the master; after
  // every deploy the copy is synced to the database the app reads and proven
  // lesson by lesson; the reader overlays it (previews for Darrell and the
  // Governor, the whole copy in the 'nas' mode) with the bundle as the floor.
  wf('lessons-sync.yml', {
    id: 'lessons-sync', name: 'Lessons sync (the code -> the NAS copy, then parity)',
    purpose: 'After each deploy, gates the lessons in the code, writes them to the NAS copy, reads the copy back and proves it matches lesson by lesson (DR-0677).',
    reads: [
      { res: 'code:lessons', file: 'scripts/curriculum-snapshot.mjs', token: 'LEARN_CATALOG' },
      { res: 'gh:run:deploy-cloudflare-pages.yml', file: '.github/workflows/deploy-cloudflare-pages.yml', token: 'lessons-sync.yml/dispatches' },
    ],
    writes: [
      { res: 'db:curriculum_courses', file: 'scripts/curriculum-snapshot.mjs', token: 'INSERT INTO curriculum_courses' },
      { res: 'db:curriculum_lessons', file: 'scripts/curriculum-snapshot.mjs', token: 'INSERT INTO curriculum_lessons' },
      { res: 'db:curriculum_lesson_bands', file: 'scripts/curriculum-snapshot.mjs', token: 'INSERT INTO curriculum_lesson_bands' },
      { res: 'db:curriculum_lesson_quiz', file: 'scripts/curriculum-snapshot.mjs', token: 'INSERT INTO curriculum_lesson_quiz' },
      { res: 'db:curriculum_lesson_movements', file: 'scripts/curriculum-snapshot.mjs', token: 'INSERT INTO curriculum_lesson_movements' },
      { res: 'db:curriculum_lesson_provenance', file: 'scripts/curriculum-snapshot.mjs', token: 'INSERT INTO curriculum_lesson_provenance' },
      { res: 'db:curriculum_lesson_verse_spans', file: 'scripts/curriculum-snapshot.mjs', token: 'INSERT INTO curriculum_lesson_verse_spans' },
      { res: 'db:curriculum_sync_runs', file: 'scripts/lessons-sync-over-tailnet.sh', token: 'insert into curriculum_sync_runs' },
    ],
    seeds: ['lesson-store'],
  }),
  app('app/src/lib/lesson-store.js', {
    id: 'lesson-store', name: 'Learn reads the NAS copy (bundle first, previews for the Governor)',
    purpose: 'Overlays the NAS copy on the bundled lessons without ever blanking them: a gated preview for Darrell and the Governor, the whole copy in the nas mode (DR-0677).',
    reads: [
      { res: 'db:curriculum_lessons', token: "from('curriculum_lessons')" },
      { res: 'db:curriculum_lesson_bands', token: 'curriculum_lesson_bands(*)' },
      { res: 'db:curriculum_lesson_quiz', token: 'curriculum_lesson_quiz(*)' },
      { res: 'db:curriculum_lesson_movements', token: 'curriculum_lesson_movements(*)' },
      { res: 'db:curriculum_lesson_provenance', token: 'curriculum_lesson_provenance(*)' },
    ],
    seeds: [],
  }),
  app('app/src/lib/agent-inbox-sync.js', {
    id: 'lesson-door', name: 'In-app lesson door (One Voice)',
    purpose: 'A lesson typed or spoken into the app is filed for capture, and the lessons already written from the Word for those words are shown on the spot (DR-0630).',
    writes: [
      { res: 'db:agent_inbox#lesson', token: "from('agent_inbox')" },
      { res: 'db:agent_inbox#voice', file: 'app/src/lib/lesson-voice.js', token: 'voiceLessonTags' },
    ],
    reads: [
      { res: 'event:use-prompt', file: 'app/src/components/OneVoiceInput.jsx', token: 'USE_PROMPT_EVENT' },
      // DR-0630: the published lessons, ranked for the person's own words.
      { res: 'code:lessons', file: 'app/src/lib/lessons-for-situation.js', token: 'buildSelfPacedDescriptors' },
    ],
    seeds: ['lesson-voice', 'lesson-inbox', 'member-lesson-queue'],
  }),
  // DR-0698: a shared lesson is a note with a link; each share and each open
  // of its link is recorded, so we know which links work and which do not.
  app('app/src/lib/lesson-share-record.js', {
    id: 'lesson-share', name: 'Lesson share + open record',
    purpose: 'A lesson shared from the app goes out as a note (title, summary, link, how-to) with a token on its link; the share is recorded, and each open of that link records whether the lesson showed, with nothing about the person who opened it.',
    reads: [
      { res: 'code:lessons', file: 'app/src/lib/lesson-share.js', token: 'lessonSummary' },
    ],
    writes: [
      { res: 'db:lesson_shares', token: "'lesson_share_record'" },
      { res: 'db:lesson_share_opens', token: "'lesson_share_open'" },
    ],
    seeds: ['lesson-share-ledger'],
  }),
  app('app/src/components/LessonShareLedger.jsx', {
    id: 'lesson-share-ledger', name: 'Lesson shares ledger (Learn → My shares, Admin → Lesson shares)',
    purpose: 'Shows each share with how many times its link was opened, how many opens showed the lesson and how many failed, with the last reason; the sharer sees their own, the Governor sees all (DR-0698).',
    reads: [
      { res: 'db:lesson_shares', file: 'app/src/lib/lesson-share-record.js', token: "'lesson_share_ledger'" },
      { res: 'db:lesson_share_opens', file: 'app/src/lib/lesson-share-record.js', token: "'lesson_share_ledger'" },
    ],
    writes: [],
    seeds: [],
  }),
  // DR-0754: the class record. A learner marks a lesson read or answers its
  // exam; the same two facts become a real row, and the Governor reads every
  // learner's (the read wall decides the scope, never the screen).
  app('app/src/lib/learner-records-sync.js', {
    id: 'learner-record', name: 'A learner\u2019s record leaves the device (Church \u2192 Learn)',
    purpose: 'Keeps one row per learner per lesson as he marks it read and answers its exam, so his completion and his scores cross devices instead of living on one phone.',
    reads: [
      { res: 'db:learner_lesson_records', token: 'from(TABLE)' },
    ],
    writes: [
      { res: 'db:learner_lesson_records', token: "onConflict: 'user_id,lesson_id'" },
    ],
    seeds: ['class-record'],
  }),
  // DR-2654: how long a lesson was really read, from every screen a lesson opens on, to a person's page.
  app('app/src/lib/reading-clock.js', {
    id: 'reading-clock', name: 'How long a lesson was really read',
    purpose: 'Adds the seconds a lesson was open and being used, one row a person, a lesson, a day, so a person\u2019s page can say which lessons were read and which were only answered.',
    reads: [{ res: 'db:lesson_reading_days', token: "from('lesson_reading_days')" }],
    writes: [{ res: 'db:lesson_reading_days', token: "rpc('lesson_reading_add'" }],
    seeds: [],
    ends: 'a person reads it on that person\u2019s page and talks with them; no other work waits on it',
  }),
  app('app/src/components/LearnersPanel.jsx', {
    id: 'class-record', name: 'Class record (Learn \u2192 Class record)',
    purpose: 'Shows completion against the course and the competency band from the real exam scores; a learner sees his own, the Governor sees every learner\u2019s, and an untested learner reads \u201cNot yet tested\u201d rather than a painted zero.',
    reads: [
      { res: 'db:learner_lesson_records', file: 'app/src/lib/learner-records.js', token: 'aggregateLearnerRecords' },
    ],
    writes: [],
    seeds: [],
  }),
  // DR-1460: the Institute's roll. The office confirms the paperwork and opens
  // enrollment; a member applies (the policy refuses it otherwise); the office
  // marks attendance and issues a certificate only through the RPC that
  // re-runs the completion standard over the learner's own lesson records.
  app('app/src/lib/church-institute-sync.js', {
    id: 'institute-roll', name: 'The Institute\u2019s roll (Church \u2192 Institute)',
    purpose: 'Keeps the office\u2019s regulatory state, each member\u2019s own application, the sessions attended and the certificate issued; every wall stands in the database (0325).',
    reads: [
      { res: 'db:institute_settings', token: "from('institute_settings')" },
      { res: 'db:institute_enrollments', token: "from('institute_enrollments')" },
      { res: 'db:institute_attendance', token: "from('institute_attendance')" },
      { res: 'db:institute_cores', token: "from('institute_cores')" },
      { res: 'db:institute_credentials', token: "from('institute_credentials')" },
      { res: 'db:learner_lesson_records', file: 'infra/supabase/migrations-auto/0325-the-institute-keeps-its-roll-its-attendance-and-its-credentials.sql', token: 'public.learner_lesson_records r' },
    ],
    writes: [
      { res: 'db:institute_settings', token: "onConflict: 'instance_id'" },
      { res: 'db:institute_enrollments', token: "from('institute_enrollments')" },
      { res: 'db:institute_attendance', token: "onConflict: 'enrollment_id,session_date'" },
      { res: 'db:institute_cores', token: "onConflict: 'instance_id,program_key'" },
      { res: 'db:institute_credentials', token: "rpc('institute_issue_credential'" },
    ],
    seeds: ['institute-landing'],
  }),
  app('app/src/components/ChurchInstitute.jsx', {
    id: 'institute-landing', name: 'The Institute landing (Church \u2192 Institute)',
    purpose: 'Applies only while the office\u2019s row reads open, shows a student their own standing and certificate, lets anyone verify a code, and mounts the Office desk for owner/admin only.',
    reads: [
      { res: 'db:institute_settings', file: 'app/src/lib/church-institute-sync.js', token: 'readInstituteSettings' },
      { res: 'db:institute_enrollments', file: 'app/src/lib/church-institute-sync.js', token: 'readMyEnrollments' },
      { res: 'db:institute_credentials', file: 'app/src/lib/church-institute-sync.js', token: 'readMyCredentials' },
      { res: 'db:institute_cores', file: 'app/src/lib/church-institute-sync.js', token: 'readCores' },
    ],
    writes: [],
    seeds: [],
  }),
  // DR-0720: Add my voice. A person agrees, reads Psalm 23, and the NAS makes
  // one voiceprint (kept only on the NAS) and writes back added or why not;
  // removal deletes the consent, and the print on the next pass.
  app('app/src/lib/voice-enroll.js', {
    id: 'add-my-voice', name: 'Add my voice (My profile; linked from the recorder and Your lessons)',
    purpose: 'A signed-in person agrees in plain words, reads Psalm 23 aloud, and sees whether their voice was added or why not; Remove my voice takes it back.',
    reads: [
      { res: 'db:voice_enrollments#result', token: "from('voice_enrollments')" },
    ],
    writes: [
      { res: 'db:voice_enrollments', token: "'give_voice_consent'" },
      { res: 'db:voice_enrollments#sample', token: "'send_voice_sample'" },
    ],
    seeds: ['voice-enroll'],
  }),
  // DR-1360: the house's own witness. The NAS writes one heartbeat row on its
  // own clock; the OpsBoard reads it. No runner, key or GitHub in between.
  rider('service:nas-heartbeat', 'infra/nas-loops/heartbeat.py', {
    id: 'nas-heartbeat', name: 'NAS heartbeat (the house writes its own witness)',
    purpose: 'One row per services-sync cycle, patched in place, with the stamp, the host and the count of services on the clock, so a dead key, clock or NAS shows in the app within two cycles.',
    reads: [
      { res: 'nas:clock', token: 'services-sync' },
    ],
    writes: [
      { res: 'db:agent_inbox#heartbeat', token: 'def beat' },
    ],
    seeds: ['nas-heartbeat-read'],
  }),
  rider('service:bg-message-lessons', 'infra/nas-loops/bg-message-lessons.py', {
    id: 'bg-message-lessons', name: "Bishop Gwin's messages become lessons (DR-1433)",
    purpose: "Each services-sync cycle the NAS finds Bishop Gwin's messages that have their words and no lesson yet, Wednesdays first, and files each as a lesson row that rings the lesson builder on the same machine, with no runner reaching in.",
    reads: [
      { res: 'nas:clock', token: 'services-sync' },
      { res: 'db:video_transcripts', token: 'video_transcripts?select' },
    ],
    writes: [{ res: 'db:agent_inbox#lesson', token: 'row_for' }],
    seeds: ['lesson-builder'],
  }),
  // DR-1653 (decided in DR-1622): the NAS's SECOND road out, a Cloudflare
  // Tunnel it dials, so a lapsed Tailscale login is no longer a lockout. Off
  // until the token Darrell's Cloudflare account mints is on the box.
  rider('service:cf-tunnel', 'infra/nas-loops/loops/cf_tunnel.py', {
    id: 'cf-tunnel', name: 'The second road out (Cloudflare Tunnel)',
    purpose: 'Each services-sync cycle the NAS keeps one pinned cloudflared container running from its own token file, reaching the sovereign gateway on the host, and writes last-run.json; with no token it does nothing and says so. The app fails over to this road when the Funnel cannot be reached.',
    reads: [
      { res: 'nas:clock', token: 'services-sync' },
      { res: 'nas:secret:cloudflared-token', token: 'cloudflared-token.txt' },
    ],
    writes: [{ res: 'nas:cf-tunnel', token: 'def start' }],
    seeds: [],
  }),
  // DR-1863: the Funnel's second door. One loopback router on 8806 carries the
  // same 13 prefixes the Funnel serves, so the Pages proxy can ask it when the
  // Funnel is dark. It reads the NAS's own loopback services; it asks Tailscale nothing.
  rider('service:roads', 'infra/nas-roads/roads_router.py', {
    id: 'roads', name: 'The Funnel\'s second door (roads router)',
    purpose: 'A loopback door on 8806 that forwards each of the Funnel\'s 13 prefixes to the same NAS service, signed x-poetech-road-second, so poetech.us reaches the house by the Cloudflare road when the Funnel is dark; every refusal says why.',
    reads: [{ res: 'nas:clock', file: 'infra/nas-roads/install.sh', token: 'roads_router.py' }],
    writes: [{ res: 'nas:roads', token: 'x-poetech-road-second' }],
    seeds: [],
  }),
  // DR-1360: the NAS pulls each learn-presentation review artifact before it
  // expires and keeps the paid pictures; no runner pushes into the house.
  rider('service:learn-thumbs-pull', 'infra/nas-loops/learn-thumbs-pull.py', {
    id: 'learn-thumbs-pull', name: 'The NAS keeps the paid Learn pictures',
    purpose: 'Once an hour on the services-sync clock the NAS lists the learn-presentation-review artifacts, downloads each new one with its own token (never sent to the blob host), checks the digest, refuses an unsafe zip, and keeps the pictures as masters and the run ledger beside them, never over a different picture.',
    reads: [
      { res: 'nas:clock', token: 'services-sync' },
      { res: 'gh:artifact:learn-presentation-review', token: 'learn-presentation-review-' },
    ],
    writes: [{ res: 'nas:learn-thumbs', token: 'def place' }],
    seeds: [],
  }),
  // DR-1882: the house says which of its machines it can still reach, and rings once.
  rider('service:house-devices', 'infra/nas-loops/house-devices.py', {
    id: 'house-devices', name: 'The house says which machines it can still reach',
    purpose: 'Each services-sync cycle the NAS asks its own tailscaled which machines it sees, keeps when each went dark, and rings the family bell once when a machine it expects has been dark past its limit and once when it returns. It also checks that the NAS itself can look up a name and reach the tower.',
    reads: [{ res: 'nas:clock', token: 'services-sync' }],
    writes: [{ res: 'nas:house-devices', token: 'def one_pass' }],
    seeds: [],
  }),
  // DR-2083: the Monday scan that feeds the Research Day.
  rider('service:research-day-scan', 'infra/nas-loops/research-day-scan.py', {
    id: 'research-day-scan', name: 'The Monday scan that feeds the Research Day',
    purpose: 'Once a week, on the services-sync clock, the NAS asks GitHub\'s public search for recently made repos on a few topics, drops what a plain rule can drop, asks our own model one word about each one left, and patches one row the app reads in Ari\'s record. Every candidate is a watch item; it never writes to the repo, files an issue or runs what it finds.',
    reads: [{ res: 'nas:clock', token: 'services-sync' }],
    writes: [{ res: 'db:agent_inbox#research-day-scan', token: 'def write_row' }],
    seeds: [],
  }),
  app('app/src/lib/research-intake.js', {
    id: 'research-day-scan-read', name: 'What the Monday scan left for the Research Day',
    purpose: 'Reads the newest scan row and says fresh, late, never or unreadable against the clock; Ari\'s record shows the candidates as watch items. An absent row reads as no scan on file, never as nothing found (DR-2083).',
    reads: [
      { res: 'db:agent_inbox#research-day-scan', token: ".from('agent_inbox')" },
    ],
    writes: [],
    seeds: [],
  }),
  // DR-1810: the NAS registers its own CI runners and arms the lane after a green proof.
  rider('service:house-runner-pull', 'infra/house-runner/house_runner_pull.py', {
    id: 'house-runner-pull', name: 'The NAS registers its own CI runners',
    purpose: 'On the services-sync clock the NAS counts its runners; with too few it mints a registration token with its own GitHub token and starts them, then asks for the proof that runs on the house machine, and sets CI_RUNS_ON=house only after that proof is green. Every refusal is named in its last-run.json.',
    reads: [{ res: 'nas:clock', token: 'services-sync' }],
    writes: [{ res: 'nas:house-runner', token: 'def register' }],
    seeds: [],
  }),
  rider('service:service-hold', 'infra/gpu-scheduler/service_hold.py', {
    id: 'service-hold', name: 'The church’s computers are left alone for every service',
    purpose: 'Every 15 minutes the house reads the church’s calendar and keeps our own work off the church’s computers from before a service until after it (DR-2633), and looks whether a stream is going out, which every road also asks for itself all the time it works (DR-2653).',
    reads: [
      { res: 'nas:clock', file: 'infra/gpu-scheduler/service-hold-install.sh', token: 'services-sync' },
      { res: 'db:ministry_ops', token: 'community_calendar' },
    ],
    writes: [{ res: 'nas:streaming-hold', token: 'STREAMING_HOLD' }],
    seeds: ['lesson-builder'],
  }),
  rider('service:lesson-queue-census', 'infra/nas-loops/lesson-queue-census.py', {
    id: 'lesson-queue-census', name: 'Lesson queue census (the house counts its own queue)',
    purpose: 'One row per services-sync cycle, patched in place: how many lesson rows wait, by road and by shape, the oldest wait, and the exclusion list used — so the queue is readable with no runner reaching into the NAS and no tailnet key alive (DR-1360). Counts and tag shapes only, never a body.',
    reads: [
      { res: 'nas:clock', token: 'services-sync' },
      { res: 'db:agent_inbox#lesson', token: 'def waiting_query' },
    ],
    writes: [
      { res: 'db:workflow_gaps', token: 'rpc/find_workflow_gaps' },
      { res: 'db:agent_inbox#lesson-queue-census', token: 'def publish' },
    ],
    seeds: ['lesson-queue-census-read'],
  }),
  app('app/src/lib/lesson-queue-census.js', {
    id: 'lesson-queue-census-read', name: 'What waits in the lesson queue',
    purpose: 'Reads the newest census row and says fresh, late, stale, never or unreadable against the clock, and names a count taken under a different definition. An absent row reads as never counted, never as an empty queue (DR-1186).',
    reads: [
      { res: 'db:agent_inbox#lesson-queue-census', token: "from('agent_inbox')" },
    ],
    writes: [],
    seeds: [],
  }),
  app('app/src/lib/nas-heartbeat.js', {
    id: 'nas-heartbeat-read', name: 'NAS last seen (OpsBoard)',
    purpose: 'Reads the newest heartbeat row and says alive, late, silent, never or unreadable against the clock; the OpsBoard shows it beside the site witness.',
    reads: [
      { res: 'db:agent_inbox#heartbeat', token: "from('agent_inbox')" },
    ],
    writes: [],
    seeds: [],
  }),
  rider('service:lesson-voice', 'infra/nas-lesson-voice/voice_enroll.py', {
    id: 'voice-enroll', name: 'Voice enrollment by consent (NAS)',
    purpose: 'Deletes every voiceprint whose owner removed consent, then turns each consented sample into one voiceprint on the NAS, or a plain reason why not.',
    reads: [
      { res: 'db:voice_enrollments', token: 'def list_rows' },
      { res: 'db:voice_enrollments#sample', token: 'sample-sent' },
    ],
    writes: [
      { res: 'db:voice_enrollments#result', token: 'def update_row' },
    ],
    seeds: ['add-my-voice', 'lesson-voice'],
  }),
  rider('service:lesson-voice', 'infra/nas-lesson-voice/lesson_voice_transcribe.py', {
    id: 'lesson-voice', name: 'Whisper + the lesson mirror',
    purpose: 'Transcribes each spoken lesson on our own machines, and carries every lesson row to where the cloud reader can see it.',
    reads: [
      { res: 'db:agent_inbox#voice', token: '/rest/v1/agent_inbox' },
      { res: 'db:agent_inbox#lesson', token: 'list_lesson_rows' },
      { res: 'db:agent_inbox#voice-transcript', token: 'rows_to_mirror' },
      // DR-0635: the Governor's decision on a member's lesson reaches the reader.
      { res: 'db:agent_inbox#lesson-review', token: 'list_reviewed_rows' },
      { res: 'hosted:lesson-published', token: 'list_published_rows' },
      // DR-0672: the build's progress, carried back once each.
      { res: 'hosted:lesson-progress', token: 'list_progress_rows' },
      // DR-0720: a self-added voice is named only while its consent stands.
      { res: 'db:voice_enrollments#result', token: 'consented_voiceprints' },
    ],
    writes: [
      { res: 'db:agent_inbox#voice-transcript', token: '"voice-transcript"' },
      { res: 'hosted:lesson-mirror', token: 'insert_hosted' },
      { res: 'db:agent_inbox#lesson-published', token: 'return_published_once' },
      { res: 'db:agent_inbox#lesson-progress', token: 'return_progress_once' },
    ],
    seeds: ['lesson-capture', 'lesson-inbox'],
  }),
  rider('service:lesson-builder', 'infra/nas-lesson-builder/lesson_builder.py', {
    id: 'lesson-builder', name: 'The NAS lesson builder (the words land, the lesson starts)',
    purpose: 'Starts a lesson the moment a lesson row, a Whisper transcript or an approval is written (pg_notify, no polling): one teaching one lesson, the identical prompt to every configured writer, every version gated against the KJV corpus and kept, one version shipped through the lane or all of them held for Darrell\u2019s decision (DR-0669).',
    reads: [
      { res: 'nas:streaming-hold', file: 'infra/nas-lesson-builder/lesson_writer.py', token: 'def hold_says' },
      { res: 'nas:claude-signin', token: 'signed-in Claude Code CLI' },
      { res: 'db:agent_inbox#lesson', token: 'def pending' },
      { res: 'db:agent_inbox#voice-transcript', token: '"voice-transcript"' },
      { res: 'db:agent_inbox#lesson-review', token: '"lesson-approved"' },
      { res: 'db:lesson_decisions', token: 'FROM public.lesson_decisions' },
      { res: 'db:lesson_versions', token: 'FROM public.lesson_versions' },
      { res: 'db:lesson_builder_settings', token: 'FROM public.lesson_builder_settings' },
      { res: 'db:lesson_parity_promotion', token: 'FROM public.lesson_parity_promotion' },
      // DR-2341: the words behind each lesson, and what he asked to have redone.
      { res: 'db:lesson_sources', file: 'infra/nas-lesson-builder/lesson_redo.py', token: 'FROM public.lesson_sources' },
      { res: 'db:lesson_redo_orders', file: 'infra/nas-lesson-builder/lesson_redo.py', token: 'FROM public.lesson_redo_orders' },
      { res: 'db:lesson_redo_items', file: 'infra/nas-lesson-builder/lesson_redo.py', token: 'FROM public.lesson_redo_items' },
    ],
    writes: [
      { res: 'nas:lesson-builder', token: 'write_status' },
      { res: 'db:lesson_redo_items', file: 'infra/nas-lesson-builder/lesson_redo.py', token: 'UPDATE public.lesson_redo_items' },
      { res: 'db:lesson_redo_orders', file: 'infra/nas-lesson-builder/lesson_redo.py', token: 'INSERT INTO public.lesson_redo_orders' },
      { res: 'db:lesson_sources', file: 'infra/supabase/migrations-auto/0389-every-source-kept-and-lessons-redone-from-one-word.sql', token: 'INSERT INTO lesson_sources' },
      { res: 'db:lesson_older_versions', file: 'infra/supabase/migrations-auto/0389-every-source-kept-and-lessons-redone-from-one-word.sql', token: 'INSERT INTO lesson_older_versions' },
      { res: 'db:lesson_versions', token: 'INSERT INTO public.lesson_versions' },
      { res: 'db:curriculum_lessons', token: 'INSERT INTO public.curriculum_lessons' },
      { res: 'db:lesson_decisions', token: 'UPDATE public.lesson_decisions' },
      { res: 'db:lesson_builder_settings', token: 'INSERT INTO public.lesson_builder_settings' },
      { res: 'code:lessons', token: 'insert_module' },
      { res: 'db:agent_inbox#lesson-published', token: '"lesson-published"' },
      // DR-0725: the same notification, and each build milestone, rings the lesson inbox bell.
      { res: 'event:lesson-waiting', token: 'BELL_EVENT = "lesson-waiting"' },
      // DR-0771: a row waiting past the window is alarmed through 0252's sweep: the row
      // gains stale-alarm@<time> (the bell's new milestone) and its person gets one push.
      { res: 'db:agent_inbox#stale-alarm', token: 'lesson_inbox_stale_sweep' },
      { res: 'db:push_outbox', file: 'infra/supabase/migrations-auto/0252-a-lesson-that-waits-too-long-rings-again-and-pushes-its-person.sql', token: 'INSERT INTO public.push_outbox' },
    ],
    seeds: ['learn', 'lesson-inbox', 'lesson-inbox-bell'],
  }),
  // DR-1266: the fill lane writes a lesson's MISSING age versions on the NAS,
  // newest lesson first, two per run, through the same writers and gates as
  // the builder, and lands them as claude/fill-* branches the lane opens. It
  // ships inactive (services.json enabled:false, with its why and date); the
  // graph places it so the day it is armed its road is already drawn.
  rider('service:fill-versions', 'infra/nas-lesson-builder/fill_versions.py', {
    id: 'fill-versions', name: 'The NAS fill lane (a lesson gains the versions it still waits for)',
    purpose: 'Reads the library census queue (newest lesson first, what each still waits for), asks the primary writer for ONE band whole with the lesson’s verses verbatim, gates it, splices it into the lesson’s own file by its parse tree, runs the local gates, and pushes a claude/fill-* branch the lane opens; budget, lock and the kill state are deterministic brakes.',
    reads: [
      { res: 'nas:claude-signin', token: 'probe' },
      { res: 'code:lessons', token: 'library-gaps' },
    ],
    writes: [
      { res: 'nas:lesson-builder', token: 'fill-versions-status' },
      { res: 'code:lessons', token: 'splice-lesson-level' },
    ],
    seeds: ['learn'],
  }),
  wf('voice-intake-health.yml', {
    id: 'voice-intake-health', name: 'Voice intake witness',
    purpose: 'Proves on the live database that a spoken recording becomes words: voice rows in, transcripts out, and which Whisper rung wrote each.',
    reads: [{ res: 'db:agent_inbox#voice', token: 'agent_inbox' }, { res: 'db:agent_inbox#voice-transcript', token: 'voice-transcript' }],
    writes: [], seeds: [],
  }),
  wf('lesson-sources-witness.yml', {
    id: 'lesson-sources-witness', name: 'Lesson sources witness',
    purpose: "Reads every researched figure in a lesson back from its publisher's own page on a GitHub runner (the NAS writer has no web; the cloud sandbox cannot reach epi.org or bls.gov), so a real-world claim in a lesson stands on the record, never on memory (DR-0750, DR-0100). A publisher that refuses a machine is said; a readable page that does not say the figure fails, and the lesson is corrected.",
    reads: [{ res: 'file:app/src/lib/lesson-sources.json', token: 'lesson-sources.json' }],
    writes: [], seeds: [],
  }),
  wf('inbox-lesson-body.yml', {
    id: 'inbox-lesson-body', name: "The words of Darrell's own lesson row",
    purpose: "Reads the words of one lesson row created by Darrell's own accounts from the live database the app reads, so a lesson he sends is built without a chat connector; any member's row is refused and never read.",
    reads: [{ res: 'db:agent_inbox#lesson', token: 'FROM public.agent_inbox' }],
    writes: [], seeds: [],
  }),
  wf('church-video-witness.yml', {
    id: 'church-video-witness', name: 'The church video as a second witness',
    purpose: "Reads, from the live database the app reads, whether a church class of a given date has reached the channel sync (choir_sermons) and the NAS transcript trickle (video_transcripts), with the sync's freshness, and on request prints that video's transcript encoded with an md5 round-trip, so a lesson built from an in-app recording is checked against the church's own video (DR-0712, DR-0333). Read-only; never fetches from YouTube.",
    reads: [{ res: 'db:choir_sermons', token: 'FROM public.choir_sermons' }, { res: 'db:video_transcripts', token: 'public.video_transcripts' }],
    writes: [], seeds: [],
  }),
  wf('inbox-lessons-waiting.yml', {
    id: 'inbox-lessons-waiting', name: 'Which lesson rows wait',
    purpose: "Lists the lesson rows not yet captured, building or awaiting review, from the live database the app reads (ids, tags and body length, never a body), so the intake sees what waits without a chat connector; and prints the NAS lesson builder's progress: its service status and, for every row in flight, stage tags, start, elapsed time, attempt, writers, gate results and PR (DR-0725).",
    reads: [
      { res: 'db:agent_inbox#lesson', file: 'scripts/lesson-inbox-waiting.sql', token: 'FROM public.agent_inbox' },
      { res: 'db:lesson_versions', file: 'scripts/lesson-builder-versions.sql', token: 'FROM public.lesson_versions' },
      { res: 'db:lesson_builder_settings', file: 'scripts/lesson-builder-status.sh', token: 'FROM public.lesson_builder_settings' },
    ],
    writes: [], seeds: [],
  }),
  wf('lesson-inbox-bell.yml', {
    id: 'lesson-inbox-bell', name: 'The lesson inbox bell (a lesson waits, the intake wakes)',
    purpose: "Rung by the lesson-waiting dispatch the NAS sends the moment a lesson row lands or a build reaches a milestone (no schedule): reads the lesson rows in flight and comments on the standing bell PR only when a row reached a new milestone (ids, who, when, building with start, elapsed and attempt, gates passed or failed, awaiting review, shipped with its PR; never a body), so the intake session wakes when a lesson waits instead of every hour (DR-0725).",
    reads: [
      { res: 'event:lesson-waiting', token: 'types: [lesson-waiting]' },
      { res: 'db:agent_inbox#lesson', file: 'scripts/lesson-inbox-progress.sql', token: 'FROM public.agent_inbox' },
      { res: 'db:agent_inbox#stale-alarm', file: 'scripts/lesson-inbox-bell.mjs', token: 'staleAlarms' },
      { res: 'db:lesson_versions', file: 'scripts/lesson-builder-versions.sql', token: 'FROM public.lesson_versions' },
    ],
    writes: [{ res: 'gh:lesson-bell', token: 'BELL_PR' }],
    seeds: ['lesson-capture'],
  }),
  wf('family-books-probe.yml', {
    id: 'family-books-probe', name: 'Family Books probe (ledger parity + tax road)',
    purpose: 'Measures from a runner on the tailnet why two members of one household saw different ledgers (counts and ids per member, instance and account; never a row amount or description), and how far a tax PDF of each size gets on the /taxes road; an opt-in test upload removes itself.',
    reads: [
      { res: 'db:transactions', token: 'FROM transactions' },
      { res: 'http:taxes-upload', token: '/taxes/upload' },
    ],
    writes: [], seeds: [],
  }),
  wf('apt2-photos-probe.yml', {
    id: 'apt2-photos-probe', name: 'Apartment 2 photographs probe',
    purpose: 'Measures from a runner on the tailnet whether a door\u2019s photographs are actually in the live database, and when they arrived \u2014 because from a browser "there are none" and "the read was refused" are the same answer (DR-0876), and the sandbox has no route to the NAS (DR-0125). Counts, kinds and timestamps only: never storage_path, thumb_path or caption, since the first two ARE the photographs and the third is a person\u2019s words about the inside of somebody\u2019s home.',
    reads: [
      { res: 'db:property_photos', token: 'FROM property_photos' },
      { res: 'db:rentals', token: 'FROM rentals' },
    ],
    writes: [], seeds: [],
  }),
  wf('inbox-lesson-tag.yml', {
    id: 'inbox-lesson-tag', name: 'A shipped lesson marks its row',
    purpose: 'Tags the agent_inbox row a lesson was built from (captured, lesson id, PR) on the live database, and published only once the deployed build contains the merge — the road that needs no chat connector.',
    reads: [
      { res: 'db:agent_inbox#lesson', token: 'FROM public.agent_inbox' },
      { res: 'gh:run:deploy-cloudflare-pages.yml', token: 'deploy-cloudflare-pages.yml/runs' },
    ],
    writes: [{ res: 'db:agent_inbox#lesson-published', token: 'lesson-published' }],
    seeds: ['lesson-inbox'],
  }),
  app('app/src/components/LessonInbox.jsx', {
    id: 'lesson-inbox', name: 'Your lessons (sent, heard, written down)',
    purpose: 'The speaker sees each lesson they sent: received, transcribed, and the words Whisper wrote — shown under the Lesson recorder and on the Notes tab; "Put these words in the box" hands them back to send again (DR-0636).',
    reads: [
      { res: 'db:agent_inbox#lesson', file: 'app/src/lib/lesson-inbox.js', token: "from('agent_inbox')" },
      { res: 'db:agent_inbox#voice-transcript', file: 'app/src/lib/lesson-inbox.js', token: 'voice-transcript' },
      // DR-0635: approved (being written, name not used) or declined with the reason.
      { res: 'db:agent_inbox#lesson-review', file: 'app/src/lib/lesson-inbox.js', token: 'review_reason' },
      { res: 'db:agent_inbox#lesson-published', file: 'app/src/lib/lesson-inbox.js', token: 'publishedLessonOf' },
      // DR-0672: each lesson's road, arrival to live — the Governor's two doors
      // through my_lesson_rows() (0241), the build's progress, the PR read live
      // through the OpsBoard's reads. (lesson_versions and lesson_decisions,
      // defined by DR-0669's migration 0240, join this list once that migration
      // is on main: the graph refuses a db: read of a table no migration creates.)
      { res: 'db:agent_inbox#lesson', file: 'app/src/lib/lesson-inbox.js', token: "rpc('my_lesson_rows'" },
      { res: 'db:agent_inbox#lesson-progress', file: 'app/src/lib/lesson-inbox.js', token: 'progressTags' },
      { res: 'gh:pr', file: 'app/src/lib/lesson-pipeline.js', token: 'fetchLessonPrs' },
    ],
    writes: [
      { res: 'event:use-prompt', file: 'app/src/components/LessonInbox.jsx', token: 'sendPromptToBox' },
      // DR-0728: a lesson row gaining awaiting-review or lesson-published
      // enqueues a push to its one person; the drain delivers it (0246).
      { res: 'db:push_outbox', file: 'infra/supabase/migrations-auto/0246-every-arrival-is-counted-a-lesson-ready-or-published-enqueues-a-push.sql', token: 'INSERT INTO public.push_outbox' },
    ],
    seeds: ['lesson-door', 'push-outbox-drain'],
  }),
  app('app/src/components/MemberLessonQueue.jsx', {
    id: 'member-lesson-queue', name: 'Members\u2019 lessons to review (the Governor)',
    purpose: 'A member\u2019s lesson is reviewed by the Governor \u2192 a lesson (approved; the reader writes it, name never used) or a reason (declined; the member reads it beside the lessons they were shown). DR-0635.',
    reads: [
      { res: 'db:agent_inbox#lesson', file: 'app/src/lib/member-lesson-review.js', token: "rpc('member_lesson_queue')" },
      // DR-0639: what is still owed a Message (published, or a decision not yet sent).
      { res: 'db:agent_inbox#lesson-published', file: 'app/src/lib/member-lesson-review.js', token: "rpc('member_lesson_outbox')" },
    ],
    writes: [
      { res: 'db:agent_inbox#lesson-review', file: 'app/src/lib/member-lesson-review.js', token: "rpc('review_member_lesson'" },
      // DR-0639: the outcome, sent to the member as an encrypted Message from his client.
      { res: 'db:direct_messages', file: 'app/src/lib/lesson-review-messages.js', token: 'deps.sendDirectMessage' },
    ],
    seeds: ['lesson-voice', 'lesson-inbox'],
  }),

  // DR-0671: the tower parity loop. Every tower version of a lesson is measured
  // against the Claude reference, by code; recurring gaps become algorithmic
  // fixes Claude writes as PRs; a tower that holds parity becomes primary.
  rider('service:lesson-parity', 'infra/nas-lesson-parity/parity_loop.py', {
    id: 'lesson-parity', name: 'Tower parity loop (measure, gap, fix, promote)',
    purpose: 'Measures each tower lesson against the Claude reference with deterministic code, cross-references every version, asks Claude for an algorithmic fix to each recurring gap, and promotes a tower that holds parity (DR-0671).',
    reads: [
      { res: 'db:lesson_versions', token: 'lesson_versions' },
      { res: 'db:lesson_parity_promotion#hold', token: 'list_promotions' },
      { res: 'nas:services', file: 'infra/nas-lesson-parity/install.sh', token: 'services-sync' },
    ],
    writes: [
      { res: 'db:lesson_parity', token: 'upsert_parity' },
      { res: 'db:lesson_crossref', token: 'upsert_crossref' },
      { res: 'db:lesson_parity_fixes', token: 'insert_fix' },
      { res: 'db:lesson_parity_promotion', token: 'upsert_promotion' },
    ],
    // The fix step pushes a branch the lane opens as a PR (gh:branch is the
    // lane's declared outside source, so it is not re-declared here).
    seeds: ['tower-parity'],
  }),
  app('app/src/components/TowerParity.jsx', {
    id: 'tower-parity', name: 'Tower parity (the Governor)',
    purpose: 'Per tower writer: parity over time, open gap classes, fixes written, promotion status; per lesson: every version against every other and the consensus. His Hold is the brake on a promotion (DR-0671).',
    reads: [
      { res: 'db:lesson_parity', file: 'app/src/lib/tower-parity.js', token: "from('lesson_parity')" },
      { res: 'db:lesson_crossref', file: 'app/src/lib/tower-parity.js', token: "from('lesson_crossref')" },
      { res: 'db:lesson_parity_fixes', file: 'app/src/lib/tower-parity.js', token: "from('lesson_parity_fixes')" },
      { res: 'db:lesson_parity_promotion', file: 'app/src/lib/tower-parity.js', token: "from('lesson_parity_promotion')" },
    ],
    writes: [{ res: 'db:lesson_parity_promotion#hold', file: 'app/src/lib/tower-parity.js', token: "rpc('set_lesson_parity_hold'" }],
    seeds: ['lesson-parity'],
  }),

  // ===========================================================================
  // 6. PROMPT HISTORY — what you sent comes back to be sent again
  // ===========================================================================
  app('app/src/components/OneVoiceInput.jsx', {
    id: 'one-voice', name: 'One Voice box',
    purpose: 'The one box every lesson and request is sent from; each one is kept.',
    writes: [
      { res: 'db:saved_prompts', file: 'app/src/lib/saved-prompts.js', token: "rpc('remember_prompt'" },
      // The PoeTech and Conference chips reach the steward's feedback queue (DR-0622).
      { res: 'db:feedback', file: 'app/src/lib/poetech-request.js', token: 'uploadFeedback' },
      { res: 'db:feedback', token: "currentView: 'Conference · One Voice'" },
      { res: 'db:agent_inbox#poetech', file: 'app/src/lib/poetech-request.js', token: "'tell-poetech'" },
    ],
    reads: [{ res: 'event:use-prompt', token: 'USE_PROMPT_EVENT' }],
    seeds: ['prompt-history', 'feedback-queue'],
  }),
  app('app/src/components/PromptHistory.jsx', {
    id: 'prompt-history', name: 'Your prompts',
    purpose: 'Every prompt, dated and reusable — "Put it in the box" sends it again.',
    reads: [{ res: 'db:saved_prompts', file: 'app/src/lib/saved-prompts.js', token: "from('saved_prompts')" }],
    writes: [{ res: 'event:use-prompt', file: 'app/src/lib/saved-prompts.js', token: 'USE_PROMPT_EVENT' }],
    seeds: ['one-voice', 'lesson-door', 'feedback-door'],
  }),

  // ===========================================================================
  // 7. ASK THE MODELS — app → NAS agent → app
  // ===========================================================================
  app('app/src/components/ChatPane.jsx', {
    id: 'chat-pane', name: 'Ask the models',
    purpose: 'A question goes to the box; the answer comes back into the pane.',
    writes: [{ res: 'db:agent_tasks', token: "from('agent_tasks').insert" }],
    reads: [{ res: 'db:agent_tasks#answered', token: "from('agent_tasks')" }],
    seeds: ['agent-consumer'],
  }),
  rider('service:agent-consumer', 'infra/nas-agent/agent_consumer.py', {
    id: 'agent-consumer', name: 'NAS agent (answers the pane)',
    purpose: 'Answers each question on our own models and writes the answer to the row.',
    reads: [{ res: 'db:agent_tasks', token: 'agent_tasks' }, { res: 'nas:agent-credential', token: 'AGENT_DB_URL' }],
    writes: [{ res: 'db:agent_tasks#answered', token: 'result' }],
    seeds: ['chat-pane'],
  }),

  // ===========================================================================
  // 8. THE FAMILY KEY — NAS publishes, every device provisions itself
  // ===========================================================================
  rider('service:family-key', 'infra/nas-bridge-publish/publish_family_key.py', {
    id: 'family-key', name: 'NAS publishes the family key',
    purpose: 'The key the family NAS doors need, published by the NAS itself.',
    writes: [{ res: 'db:family_secure_config', token: 'box_publish_family_bridge_token' }],
    seeds: ['bridge-provision'],
  }),
  app('app/src/lib/bridge-provision.js', {
    id: 'bridge-provision', name: 'Device provisions the family key',
    purpose: 'Each family device picks up the key on its own.',
    reads: [{ res: 'db:family_secure_config', token: 'get_family_bridge_token' }],
    writes: [
      { res: 'device:family-key', token: 'localStorage' },
      { res: 'db:family_secure_config', file: 'app/src/lib/bridge-provision.js', token: 'set_family_bridge_token' },
    ],
    seeds: ['nas-photos', 'voice-studio', 'books-taxes'],
  }),
  app('app/src/lib/nas-photos.js', {
    id: 'nas-photos', name: 'Photos from the family NAS',
    purpose: 'Property, family and album photos served from our own box.',
    reads: [{ res: 'device:family-key', token: 'bridgeToken' }, { res: 'http:nas-photos', token: '/nas-photos' }],
    seeds: [],
  }),
  app('app/src/lib/vault-store.js', {
    id: 'vault', name: 'Vault (passwords locked on the device, kept on our server)',
    purpose: 'A person’s passwords, encrypted in the browser under their own passphrase; the server holds ciphertext only (0251, DR-0762).',
    reads: [{ res: 'db:vault_header', token: "from('vault_header')" }, { res: 'db:vault_items', token: "from('vault_items')" }],
    writes: [{ res: 'db:vault_header', token: "from('vault_header').upsert" }, { res: 'db:vault_items', token: "from('vault_items').upsert" }],
    seeds: [],
  }),
  app('app/src/lib/cameras.js', {
    id: 'cameras', name: 'Cameras (the family’s cameras in the app)',
    purpose: 'Frames and live video from the family’s own cameras — Wyze, Ring, ONVIF, RTSP — through the NAS, behind the family key and short playback tickets (DR-0756).',
    reads: [{ res: 'device:family-key', file: 'app/src/components/Cameras.jsx', token: 'bridgeToken' }, { res: 'http:cams', token: '/cams' }],
    seeds: [],
  }),
  app('app/src/lib/research.js', {
    id: 'research', name: 'Research (an answer with its sources)',
    purpose: 'Asks one question of the research road on the NAS: the libraries and records themselves first (DR-2344), then Vane through our own SearxNG, answered on our own model with the sources, marked unverified (DR-1101).',
    reads: [{ res: 'device:family-key', file: 'app/src/components/ResearchTry.jsx', token: 'bridgeToken' }, { res: 'http:research', token: '/research' }],
    // Not `seeds: ['research-section']`: this module produces no row the section
    // reads back — the section imports it as a library for the road's /health
    // and the ask box. The real edge into the section is the ANSWER ROW
    // research-inbox writes, which is declared there (DR-1172).
    seeds: [],
  }),
  app('app/src/lib/research-items.js', {
    id: 'research-section', name: 'Research section (what he sent, and what came back)',
    purpose: 'The Research tab (DR-1172): a link or a question he sends is written to agent_inbox tagged research by the same writer the lessons use, and every item he has sent is read back with its state from the row’s own tags — waiting until something has actually looked into it, never a queue that reads as finished. Every item carries verified:false and says so in words, as a constant this module re-asserts rather than a field a row could claim. A read that failed says so and is never drawn as an empty list.',
    reads: [
      { res: 'db:agent_inbox#research', token: "from('agent_inbox')" },
      { res: 'db:agent_inbox#research-answer', token: 'ANSWER_TAG' },
      { res: 'http:research', file: 'app/src/components/ResearchSection.jsx', token: 'researchHealth' },
      { res: 'db:newsletter_issues', file: 'app/src/components/Newsletters.jsx', token: "from('newsletter_issues')" },
    ],
    // DR-1202: the row carries what it is for (create:lesson / create:build).
    writes: [{ res: 'db:agent_inbox#research', file: 'app/src/components/ResearchSection.jsx', token: "tags: ['research', ...chosen" }, { res: 'db:newsletter_senders', file: 'app/src/components/Newsletters.jsx', token: "'newsletter_say'" }],
    seeds: ['research-inbox', 'lesson-mail'],
  }),
  app('app/src/lib/photo-backup.js', {
    id: 'photo-backup', name: 'Photo backup (Immich: the phones’ photos, backed up at home)',
    purpose: 'Shows the photo-backup road’s own /health and the steps a phone takes once; the phones then back up every new photo and video in the background to Immich on the NAS pool, behind the family key (DR-1120; the pilot DR-1119 named).',
    reads: [{ res: 'device:family-key', file: 'app/src/components/PhotoBackupStatus.jsx', token: 'bridgeToken' }, { res: 'http:photo-backup', token: '/photo-backup' }],
    seeds: [],
  }),
  app('app/src/lib/home-accounts.js', {
    id: 'home-accounts', name: 'Home accounts (your logins on the home servers, ready)',
    purpose: 'Shows the signed-in person their own ready logins on Immich, Jellyfin and Audiobookshelf, made for them by the NAS from the household roster, with each road’s live health; "I have it" clears the first password (DR-1121).',
    reads: [{ res: 'db:home_accounts', token: "from('home_accounts')" }, { res: 'http:photo-backup', token: '/photo-backup' }, { res: 'http:libraries', token: '/libraries' }, { res: 'device:family-key', file: 'app/src/components/HomeAccounts.jsx', token: 'bridgeToken' }],
    writes: [{ res: 'db:home_accounts', token: "rpc('home_account_seen'" }],
    seeds: [],
  }),
  app('app/src/lib/clip-queue.js', {
    id: 'reader-audio-voice', name: 'Reader audio voice (keeps playing when you switch apps)',
    purpose: 'The reading as real audio clips from the NAS voice, so a phone keeps playing it in the background (DR-0627).',
    reads: [{ res: 'device:family-key', file: 'app/src/lib/voice-service.js', token: 'bridgeToken' }, { res: 'http:voice-lite', file: 'app/src/lib/voice-service.js', token: '/voice-lite' }],
    seeds: [],
  }),
  app('app/src/components/VoiceStudio.jsx', {
    id: 'voice-studio', name: 'Voice studio',
    purpose: 'The reading voice, spoken by our own studio.',
    reads: [{ res: 'device:family-key', token: 'provisionBridgeToken' }, { res: 'http:voice', file: 'app/src/lib/voice-service.js', token: '/voice' }],
    seeds: [],
  }),
  app('app/src/components/BooksTaxes.jsx', {
    id: 'books-taxes', name: 'Books → Taxes',
    purpose: 'Tax documents uploaded to and read back from our own box.',
    reads: [{ res: 'device:family-key', token: 'provisionBridgeToken' }, { res: 'http:taxes', token: '/taxes' }],
    writes: [{ res: 'http:taxes-upload', token: '/taxes' }],
    seeds: ['tax-upload'],
  }),

  // ===========================================================================
  // 9. TRANSCRIPTS → SERMONS → THE WORD / LEARN
  // ===========================================================================
  rider('service:choir-dates', 'infra/church-media-golive/choir_dates_sync.py', {
    id: 'choir-dates', name: 'NAS dates every service video',
    purpose: 'Gives each undated service its real date from the video itself.',
    reads: [{ res: 'db:choir_sermons', token: 'choir_sermons' }, { res: 'yt:channel', token: 'yt-dlp' }],
    writes: [{ res: 'db:choir_sermons', token: 'service_date' }],
    seeds: ['sermon-reader', 'transcript-trickle'],
  }),
  rider('service:stream-length', 'infra/church-media-golive/stream_length_sync.py', {
    id: 'stream-length', name: 'NAS reads how long each service ran',
    purpose: 'Gives each service video its length, so the order can be read against the 75\u201390 window.',
    reads: [{ res: 'db:choir_sermons', token: 'choir_sermons' }, { res: 'yt:channel', token: 'yt-dlp' }],
    writes: [{ res: 'db:choir_sermons', token: 'stream_seconds' }],
    seeds: ['songbook'],
  }),
  rider('service:service-views', 'infra/church-media-golive/service_views_sync.py', {
    id: 'service-views', name: 'NAS reads how many people watched each service',
    purpose: 'Every service video’s public views and likes, read from the house, new ones twice a day and old ones monthly.',
    reads: [{ res: 'db:choir_sermons', token: 'choir_sermons' }, { res: 'yt:channel', token: 'yt-dlp' }],
    writes: [{ res: 'db:sermon_video_stats', token: 'sermon_video_stats' }],
    seeds: ['sermon-reader'],
  }),
  // DR-1065: the historical song sweep. It had no place here because it had no
  // clock — the producer was written months ago and never ran on its own. It
  // sits downstream of the trickle (it reads the words that loader fetches) and
  // upstream of the Songbook, which is where a steward confirms each draft.
  rider('service:worship-song-harvest', 'infra/nas-sme-pipeline/worship-song-harvest.py', {
    id: 'worship-song-harvest', name: 'NAS harvests the songs the choir sang',
    purpose: 'Turns each service’s own words into grounded song drafts, so the historical repertoire is corrected rather than typed from nothing.',
    reads: [
      { res: 'db:video_transcripts', token: 'video_transcripts' },
      { res: 'db:choir_sermons', token: 'choir_sermons' },
    ],
    writes: [{ res: 'db:choir_songs', token: 'choir_songs' }],
    seeds: ['songbook'],
  }),
  rider('service:service-harvest', 'infra/nas-harvest/harvest.py', {
    id: 'service-harvest', name: 'The house harvests its own services (DR-2650)',
    purpose: 'Reads each service once from its own words, by plain rules, and keeps its points, scriptures, stories, questions and music with the second each was said.',
    reads: [{ res: 'db:video_transcripts', token: 'service_harvest_owed' }, { res: 'db:choir_sermons', token: 'service_harvest_owed' }],
    writes: [{ res: 'db:service_moments', token: 'service_harvest_keep' }, { res: 'db:video_harvests', token: 'service_harvest_keep' }],
    seeds: ['harvest-ledger', 'sermon-reader'],
  }),
  // DR-1132: email stops being the one lesson lane that bypasses the app's own
  // inbox. A sibling of church-mail below, deliberately — same brakes, same
  // shape, a different mailbox and a different table.
  rider('service:lesson-mail', 'infra/nas-lesson-mail/lesson_mail.py', {
    id: 'lesson-mail', name: 'An emailed lesson becomes an app row (DR-1132)',
    purpose: 'Reads Darrell’s two addresses on the NAS and inserts the lesson as an agent_inbox row, so the app’s own machinery carries it instead of a Claude session.',
    reads: [
      { res: 'mail:lesson', token: 'imaplib' },
      // The idempotence read: the `mail:` tags already on the rows, so a lost
      // state file cannot make a filed lesson look new. TAGS ONLY, never a body.
      { res: 'db:agent_inbox#lesson', token: 'def filed_tags' },
      { res: 'db:newsletter_senders', token: 'def newsletters_on' },
    ],
    writes: [{ res: 'db:agent_inbox#lesson', token: 'INSERT INTO public.agent_inbox' }, { res: 'db:newsletter_issues', token: 'def keep_issue' }],
    // THE REAL CONSUMER, named by the guard rather than by me. I first wrote
    // seeds: ['lesson-capture'] — plausible, because that is what the Gmail
    // WATCHER seeds — and the interconnect guard refused it: "lesson-mail says
    // it seeds lesson-capture, but lesson-capture reads nothing lesson-mail
    // writes." It reads gh:signal-pr, the PR poke. This reader writes a ROW, so
    // its consumer is the NAS lesson builder, which reads db:agent_inbox#lesson
    // through `def pending` — and that is the whole point of the change: an
    // emailed lesson now reaches the same builder every other lesson reaches.
    seeds: ['lesson-builder'],
  }),
  // DR-1091: the church office's emails become the app's documents on the
  // NAS, by themselves — filed when new, refilled where a row's file was left
  // on the old server, read on Choir → Team Docs and the Pulpit.
  rider('service:church-mail', 'infra/nas-church-mail/church_mail.py', {
    id: 'church-mail', name: 'The church office’s emails, filed',
    purpose: 'Files each emailed team document and puts back any file a row names but the server lacks.',
    reads: [
      { res: 'mail:church-office', token: 'imaplib' },
      { res: 'db:choir_team_documents', token: 'choir_team_documents' },
      { res: 'db:choir_sermon_documents', token: 'choir_sermon_documents' },
    ],
    writes: [{ res: 'db:choir_team_documents', token: 'insert_team' }],
    seeds: ['team-docs'],
  }),
  app('app/src/lib/choir-sync.js', {
    id: 'team-docs', name: 'Team Docs and sermon documents',
    purpose: 'The choir opens the week’s documents; a steward starts the order of service from one.',
    reads: [
      { res: 'db:choir_team_documents', token: 'subscribeTeamDocuments' },
      { res: 'db:choir_sermon_documents', token: 'subscribeSermonDocuments' },
    ],
    writes: [{ res: 'db:choir_sermon_documents', token: "from('choir_sermon_documents').insert" }],
    seeds: ['church-mail'],
  }),
  rider('service:transcript-trickle', 'infra/nas-sme-pipeline/load-transcripts.py', {
    id: 'transcript-trickle', name: 'NAS transcript trickle',
    purpose: 'Fetches each service video’s words from the NAS’s own address.',
    reads: [{ res: 'db:choir_sermons', token: 'choir_sermons' }, { res: 'yt:channel', token: 'youtube' }],
    writes: [{ res: 'db:video_transcripts', token: 'video_transcripts' }],
    seeds: ['sermon-reader', 'harvest-ledger', 'harvest-health'],
  }),
  // DR-1656: the downloads switch. The Governor flips it in Learn > Downloads;
  // every download door reads it; closed until the database answers true.
  app('app/src/lib/lesson-download-access.js', {
    id: 'downloads-switch', name: 'The downloads switch (Governor only)',
    purpose: 'The Governor opens or closes every download door in the app; everyone reads where it stands, and anything but the database\u2019s own true is closed.',
    writes: [{ res: 'db:platform_switches', token: "rpc('set_downloads_open'" }],
    reads: [{ res: 'db:platform_switches', token: "rpc('downloads_open')" }],
    seeds: [],
  }),
  app('app/src/lib/choir-sync.js', {
    id: 'sermon-store', name: 'Service record (sermons + songs)',
    purpose: 'Stewards add and correct services and songs by hand.',
    writes: [
      { res: 'db:choir_sermons', token: "from('choir_sermons').insert" },
      { res: 'db:choir_songs', token: "from('choir_songs').insert" },
      // DR-1609: a delete leaves a tombstone (0340's trigger), so the NAS
      // content sync never carries the deleted row back.
      { res: 'db:content_tombstones', token: "from('choir_sermons').delete" },
    ],
    reads: [{ res: 'db:choir_sermons', token: 'choir_sermons' }, { res: 'db:choir_songs', token: 'choir_songs' }],
    seeds: ['sermon-reader', 'songbook', 'scripture-web', 'library', 'content-sync-nas'],
  }),
  // DR-1052: the church names 23 ministries and exactly ONE of them (the choir)
  // could seat a person. 0296 gave every team the roster, and this is the room
  // for it — the surface a director adds Media, ushers or the bus team on, and
  // the one a member reads their own team from. Without a node here the table
  // would be a seat in no room, which is the built-correct-never-connected
  // class the graph exists to refuse.
  app('app/src/components/MinistryRoster.jsx', {
    id: 'ministry-roster', name: 'Who is on this team (every ministry)',
    purpose: 'A director seats people on any of the 23 named ministries; the team reads itself.',
    writes: [
      { res: 'db:ministry_members', file: 'app/src/lib/ministry-roster.js', token: "from('ministry_members').insert" },
      { res: 'db:ministry_guides', file: 'app/src/lib/ministry-roster.js', token: ".from('ministry_guides')" },
    ],
    reads: [
      { res: 'db:ministry_members', file: 'app/src/lib/ministry-roster.js', token: "from('ministry_members')" },
      { res: 'db:ministry_guides', file: 'app/src/lib/ministry-roster.js', token: "from('ministry_guides').select" },
    ],
    seeds: [],
  }),
  // DR-2447: a child asks; the Word and the lessons answer; what they do not answer goes to the teachers with no name.
  app('app/src/components/kids/KidsAdventure.jsx', {
    id: 'ask-ari', name: 'Ask Ari',
    purpose: 'Answers a child from the Word and the lessons, on the phone, and leaves the teachers what no lesson answers.',
    writes: [{ res: 'db:lesson_questions', file: 'app/src/lib/ask-ari.js', token: "publicRpc('leave_a_question'" }],
    reads: [], seeds: ['church-classes'],
  }),
  // DR-2457: a title, a first name and a last name, kept once on the person.
  app('app/src/components/PersonNameForm.jsx', {
    id: 'a-persons-name', name: 'A title, a first and a last name',
    purpose: 'The office gives a title and the person keeps their name, and every ministry says the same.',
    writes: [
      { res: 'db:profiles', file: 'app/src/lib/person-name.js', token: "rpc('set_my_name'" },
      { res: 'db:instance_members', file: 'app/src/lib/person-name.js', token: "rpc('church_set_person_name'" },
    ],
    reads: [
      { res: 'db:instance_members', file: 'app/src/lib/person-name.js', token: "rpc('church_names'" },
      { res: 'db:profiles', file: 'app/src/lib/profiles-sync.js', token: "from('profiles')" },
    ],
    seeds: [], ends: 'Every list of the church calls a person by the same name.',
  }),
  // DR-2517: a roommate's own cell and email, every one kept with its day. The people who run the home read them.
  app('app/src/modules/properties/HowToReachMe.jsx', {
    id: 'roommate-how-to-reach-me', name: 'A roommate keeps their own cell and email',
    purpose: 'Somebody who lives with the tenant tells the people who run the home how to reach them, and changes it themselves.',
    writes: [{ res: 'db:household_told_us', file: 'app/src/modules/properties/household-cloud.js', token: "rpc('tell_us_how_to_reach_me'" }],
    reads: [{ res: 'db:household_told_us', file: 'app/src/modules/properties/household-cloud.js', token: "from('household_told_us')" }],
    seeds: [], ends: 'The owner or manager reads the latest and the first under Who lives here, and calls or writes to them.',
  }),
  // DR-2518: every name, cell and email somebody has had. The tables write it themselves; owners and admins read it.
  app('app/src/modules/properties/PersonHistory.jsx', {
    id: 'who-they-were', name: 'Everybody is kept from first to latest',
    purpose: 'An owner sees each name, cell and email a worker, a manager, a member or somebody on the bus ministry has had, with who changed it and when.',
    writes: [{ res: 'db:who_they_were', file: 'infra/supabase/migrations-auto/0447-everybody-is-kept-from-first-to-latest.sql', token: 'INSERT INTO who_they_were' }],
    reads: [{ res: 'db:who_they_were', file: 'app/src/modules/properties/PersonHistory.jsx', token: "rpc('first_to_latest'" }],
    seeds: [], ends: 'The owner reads the first and the latest, and calls or writes to the right one.',
  }),
  // DR-2508: who signed in at the church app and is not in the church. The office says member or visitor.
  app('app/src/components/WhoCame.jsx', {
    id: 'church-who-came', name: 'The church office is told who came',
    purpose: 'Somebody signs in at the church app; the office sees the name they gave and brings them in, or keeps them as a visitor.',
    writes: [
      { res: 'db:church_visitors', file: 'app/src/lib/church-newcomers.js', token: "rpc('answer_newcomer'" },
      { res: 'db:instance_members', file: 'app/src/lib/church-newcomers.js', token: "rpc('answer_newcomer'" },
    ],
    reads: [
      { res: 'db:usage_events', file: 'app/src/lib/church-newcomers.js', token: "rpc('church_newcomers'" },
      { res: 'db:church_visitors', file: 'app/src/lib/church-newcomers.js', token: "rpc('church_newcomers'" },
      { res: 'db:parishioners', file: 'infra/supabase/migrations-auto/0442-the-church-office-is-told-who-came.sql', token: 'FROM parishioners r' },
    ],
    seeds: [], ends: 'The person is in the church, or is kept as a visitor who can be brought in later.',
  }),
  // DR-2451: the bus ministry. The office seats a coordinator, who keeps the drivers and the runs; a rider asks for a ride.
  app('app/src/components/BusMinistry.jsx', {
    id: 'bus-ministry', name: 'The bus ministry',
    purpose: 'Riders ask for a ride, and the coordinator answers with a driver, a van and a time.',
    writes: [
      { res: 'db:bus_drivers', file: 'app/src/lib/bus-ministry-sync.js', token: "from('bus_drivers').insert" },
      { res: 'db:bus_schedule', file: 'app/src/lib/bus-ministry-sync.js', token: "from('bus_schedule')" },
      { res: 'db:bus_ride_requests', file: 'app/src/lib/bus-ministry-sync.js', token: "from('bus_ride_requests').insert" },
    ],
    reads: [
      { res: 'db:bus_drivers', file: 'app/src/lib/bus-ministry-sync.js', token: "bus_drivers" },
      { res: 'db:bus_ride_requests', file: 'app/src/lib/bus-ministry-sync.js', token: "bus_ride_requests" },
    ],
    seeds: [], ends: 'A rider is at church. The coordinator closes the request.',
  }),
  // DR-2424: the church's classes. The office seats a teacher, the teacher keeps the class, a parent reads their own child.
  app('app/src/components/ChurchClasses.jsx', {
    id: 'church-classes', name: 'Classes and the flock',
    purpose: 'Teachers mark who came and what was read; each child is measured against their own work; the office sees who needs a call.',
    writes: [
      { res: 'db:church_classes', file: 'app/src/lib/church-class-sync.js', token: "from('church_classes').insert" },
      { res: 'db:church_class_teachers', file: 'app/src/lib/church-class-sync.js', token: "from('church_class_teachers').upsert" },
      { res: 'db:church_class_students', file: 'app/src/lib/church-class-sync.js', token: "from('church_class_students').insert" },
      { res: 'db:church_class_marks', file: 'app/src/lib/church-class-sync.js', token: "from('church_class_marks').upsert" },
      { res: 'db:church_class_reads', file: 'app/src/lib/church-class-sync.js', token: "from('church_class_reads')" },
      { res: 'db:church_class_honors', file: 'app/src/lib/church-class-sync.js', token: "from('church_class_honors').insert" },
      { res: 'db:church_class_lessons', file: 'app/src/lib/church-class-sync.js', token: "from('church_class_lessons').insert" },
    ],
    reads: [
      { res: 'db:church_classes', file: 'app/src/lib/church-class-sync.js', token: "church_classes" },
      { res: 'db:church_class_teachers', file: 'app/src/lib/church-class-sync.js', token: "church_class_teachers" },
      { res: 'db:church_class_students', file: 'app/src/lib/church-class-sync.js', token: "church_class_students" },
      { res: 'db:church_class_marks', file: 'app/src/lib/church-class-sync.js', token: "church_class_marks" },
      { res: 'db:church_class_lessons', file: 'app/src/lib/church-class-sync.js', token: "church_class_lessons" },
      { res: 'db:church_class_reads', file: 'app/src/lib/church-class-sync.js', token: "church_class_reads" },
      { res: 'db:church_class_honors', file: 'app/src/lib/church-class-sync.js', token: "church_class_honors" },
      { res: 'db:lesson_questions', file: 'app/src/lib/church-class-sync.js', token: "from('lesson_questions')" },
    ],
    seeds: [], ends: 'A teacher, a parent or the office acts on it: a lesson taught again, a call made, an honor given.',
  }),
  // DR-1066: a church is added by a form, not a migration. 0297 made the three
  // hardcoded COLG facts rows — who leads a church (church_leaders), what the
  // church says about itself and where it receives gifts (church_profiles) —
  // and these are the rooms those rows live in. The steward's card and the
  // office's editor WRITE them; the ordinary church join READS the leader rows
  // to seat a leader with no invite; the Give panel READS the profile to show
  // the church's OWN channels and never another church's. Without these nodes
  // the tables would be rows in no room — the built-never-connected class.
  app('app/src/components/ChurchDoorProfile.jsx', {
    id: 'church-door-profile', name: 'This church’s door, and Add a church',
    purpose: 'The office publishes its church’s face and giving channels; a platform steward adds a church in one call.',
    writes: [
      { res: 'db:church_profiles', file: 'app/src/lib/church-profile-sync.js', token: "rpc('set_church_profile'" },
      { res: 'db:church_leaders', file: 'app/src/lib/church-profile-sync.js', token: "rpc('provision_church_instance'" },
    ],
    reads: [
      { res: 'db:church_profiles', file: 'app/src/lib/church-profile-sync.js', token: "from('church_profiles')" },
    ],
    seeds: ['church-give', 'church-door-join'],
  }),
  app('app/src/lib/church-instance.js', {
    id: 'church-door-join', name: 'The church join (every church surface’s way in)',
    purpose: 'Seats a person at their church from their own seat, a linked door, a leader row, or a live invite.',
    reads: [
      { res: 'db:church_leaders', token: "rpc('join_church_instance'" },
    ],
    seeds: [],
  }),
  app('app/src/components/ChurchGiving.jsx', {
    id: 'church-give', name: 'Give to the church (whose channels)',
    purpose: 'Opens the church’s OWN published channels — the office’s rows, or COLG’s slide constants only for COLG.',
    reads: [
      { res: 'db:church_profiles', file: 'app/src/lib/church-profile-sync.js', token: "from('church_profiles')" },
    ],
    seeds: [],
  }),
  // DR-1076 / DR-1077: the legal shelf (0180) and the household share (0299).
  // A person's legal papers are rows in legal_documents, private to whoever
  // filed them; the filer may share ONE document with their household, which
  // the other members read through a definer function, never the table. The
  // make-it-official steps on the same screen read both to decide what is done.
  app('app/src/components/Legal.jsx', {
    id: 'books-legal-shelf', name: 'Books → Legal: the shelves, the household share, and the make-it-official steps',
    purpose: 'Each person files their legal papers privately; they may share one with the household; a step is done only when its paper is on the shelf.',
    writes: [
      { res: 'db:legal_documents', file: 'app/src/lib/legal-documents-sync.js', token: "from('legal_documents')" },
    ],
    reads: [
      { res: 'db:legal_documents', file: 'app/src/lib/legal-documents-sync.js', token: "rpc('household_shared_legal_documents'" },
    ],
    seeds: [],
  }),
  app('app/src/components/Pulpit.jsx', {
    id: 'sermon-reader', name: 'The Word (Pulpit) — sermons with their words',
    purpose: 'Each service with its transcript, harvest and reach.',
    reads: [
      { res: 'db:choir_sermons', token: 'subscribeSermons' },
      { res: 'db:video_transcripts', file: 'app/src/lib/sermon-library-sync.js' },
      { res: 'db:video_harvests', file: 'app/src/lib/sermon-library-sync.js' },
      { res: 'db:sermon_video_stats', file: 'app/src/lib/sermon-library-sync.js' },
    ],
    seeds: [],
  }),
  app('app/src/components/HarvestLedger.jsx', {
    id: 'harvest-ledger', name: 'Harvest ledger',
    purpose: 'What each service gave, heard where it was said, and finding what was said in any of them.',
    reads: [{ res: 'db:video_transcripts', file: 'app/src/lib/service-finds.js', token: "'service_words_find'" }, { res: 'db:service_moments', file: 'app/src/lib/service-finds.js' }, { res: 'db:video_harvests', file: 'app/src/lib/harvest-ledger.js' }],
    writes: [{ res: 'db:video_harvests', file: 'app/src/lib/harvest-ledger.js', token: "from('video_harvests').insert" }],
    seeds: ['sermon-reader'],
  }),
  app('app/src/components/ScriptureLibrary.jsx', {
    id: 'scripture-web', name: 'Scripture connections',
    purpose: 'A verse shows where the church preached and sang it.',
    reads: [{ res: 'db:choir_sermons', token: 'subscribeSermons' }, { res: 'db:choir_songs', file: 'app/src/components/ScriptureConnections.jsx', token: 'connectionsFor' }],
    seeds: [],
  }),
  app('app/src/components/Library.jsx', {
    id: 'library', name: 'Library (sermon-based books)',
    purpose: 'Book recipes built from the real sermons.',
    reads: [{ res: 'db:choir_sermons', token: 'subscribeSermons' }],
    seeds: [],
  }),
  app('app/src/components/lovecorner/ChurchArchive.jsx', {
    id: 'church-archive', name: 'Church archive (Times)',
    purpose: 'Every calendar, Letter from BG and flyer the office posted, by year and month, each opening full size; and the calendar events the office archived instead of deleting (DR-1596).',
    reads: [
      { res: 'db:church_site_archive', file: 'app/src/lib/church-archive-sync.js', token: "from('church_site_archive')" },
      { res: 'db:ministry_ops', file: 'app/src/lib/church-calendar-sync.js', token: "from('ministry_ops')" },
    ],
    writes: [{ res: 'db:ministry_ops', file: 'app/src/lib/church-calendar-sync.js', token: "rpc('church_calendar_remove'" }],
    seeds: [],
  }),
  app('app/src/components/calendar/LiveCalendar.jsx', {
    id: 'live-calendar', name: 'The live calendar (every app)',
    purpose: 'Month, week, list and timeline of everything with a day that a person may read, filled from the lists that keep it; each ministry adds its own, the office puts any of it right (DR-2618).',
    reads: [
      { res: 'db:ministry_ops', file: 'app/src/lib/live-calendar-sync.js', token: "'calendar_things'" },
      { res: 'db:events', file: 'app/src/lib/live-calendar-sync.js', token: "'calendar_things'" },
      { res: 'db:calendar_log', file: 'app/src/lib/live-calendar-sync.js', token: "'calendar_record'" },
    ],
    writes: [
      { res: 'db:calendar_book', file: 'app/src/lib/live-calendar-sync.js', token: "'calendar_off'" },
      { res: 'db:calendar_log', file: 'app/src/lib/live-calendar-sync.js', token: "'calendar_off'" },
      { res: 'db:ministry_ops', file: 'app/src/lib/live-calendar-sync.js', token: "'calendar_save'" },
      { res: 'db:events', file: 'app/src/lib/live-calendar-sync.js', token: "'calendar_save'" },
      { res: 'db:calendar_sends', file: 'app/src/lib/live-calendar-sync.js', token: "'calendar_save'" },
      { res: 'db:calendar_refused', file: 'app/src/lib/live-calendar-sync.js', token: "'calendar_delete'" },
    ],
    seeds: [],
    ends: 'A person reads what is on a day, and goes; each thing on it is worked in the list it came from, which hands on from there.',
  }),
  app('app/src/components/lovecorner/StudySheet.jsx', {
    id: 'study-sheet', name: 'The Bible Study sheet, filled in on the phone (From the Office)',
    purpose: 'The week’s points as a sheet to write on, saved as it is typed; every week is kept, and only the writer reads what they wrote (DR-2631).',
    reads: [
      { res: 'db:study_sheets', file: 'app/src/lib/study-sheet.js', token: "from('study_sheets')" },
      { res: 'db:study_notes', file: 'app/src/lib/study-sheet.js', token: "from('study_notes')" },
    ],
    writes: [{ res: 'db:study_notes', file: 'app/src/lib/study-sheet.js', token: "from('study_notes').upsert" }],
    seeds: [],
    ends: 'A person writes on the week’s sheet and keeps it, and may send it themselves.',
  }),
  app('app/src/components/lovecorner/ChurchCalendarOffice.jsx', {
    id: 'church-calendar-office', name: 'Church calendar: who adds, and pictures from before (Times)',
    purpose: 'The office names the unit leaders who may send in events for their unit, and uploads a flyer, calendar or letter the website no longer shows; a leader or the office adds one event, or uses a past one again (DR-1644).',
    reads: [
      { res: 'db:church_calendar_leads', file: 'app/src/lib/church-calendar-office.js', token: "from('church_calendar_leads')" },
    ],
    writes: [
      { res: 'db:church_calendar_leads', file: 'app/src/lib/church-calendar-office.js', token: "from('church_calendar_leads')" },
      { res: 'db:church_site_archive', file: 'app/src/lib/church-calendar-office.js', token: "rpc('church_site_archive_upload'" },
      { res: 'db:ministry_ops', file: 'app/src/lib/church-calendar-sync.js', token: "rpc('church_calendar_post'" },
      { res: 'db:church_calendar_sends', file: 'app/src/lib/church-calendar-sync.js', token: "'church_calendar_post_once'" },
    ],
    seeds: [],
  }),
  app('app/src/components/ChoirSongbook.jsx', {
    id: 'songbook', name: 'Choir songbook + order of service',
    purpose: 'The repertoire, and the songs placed in each service.',
    reads: [
      { res: 'db:choir_songs', file: 'app/src/components/Choir.jsx', token: 'subscribeSongs' },
      { res: 'db:church_service_segments', file: 'app/src/lib/service-program.js' },
      // DR-1045: Track record reads each service video's stream length.
      { res: 'db:choir_sermons', file: 'app/src/components/ServiceActuals.jsx', token: 'streamRecord' },
    ],
    writes: [
      { res: 'db:choir_songs', file: 'app/src/lib/choir-songbook-sync.js', token: "from('choir_songs').insert" },
      { res: 'db:church_service_segments', file: 'app/src/lib/service-program.js' },
    ],
    seeds: ['scripture-web'],
  }),
  wf('harvest-health.yml', {
    id: 'harvest-health', name: 'Harvest health witness',
    purpose: 'Proves from outside the NAS that transcripts keep arriving; heals a silent rider.',
    reads: [{ res: 'db:video_transcripts' }, { res: 'db:choir_sermons' }, { res: 'hosted:db', token: 'SUPABASE_DB_URL' }],
    writes: [{ res: 'gh:incident', token: '--label incident' }, { res: 'gh:heal-nas', token: 'gh workflow run nas-bootstrap.yml' }],
    seeds: ['ops-surface', 'nas-bootstrap'],
  }),
  wf('video-stats.yml', {
    id: 'video-stats', name: 'Video reach from the channel’s own feed',
    purpose: 'Each recent service video’s public views and likes, onto the service record the Pulpit ranks by.',
    reads: [
      { res: 'yt:channel', file: 'scripts/video-stats-feed.mjs', token: 'FEED_URL' },
      { res: 'db:choir_sermons', file: 'scripts/video-stats-feed.mjs', token: 'choir_sermons' },
    ],
    writes: [{ res: 'db:sermon_video_stats', file: 'scripts/video-stats-feed.mjs', token: 'INSERT INTO public.sermon_video_stats' }],
    seeds: ['sermon-reader'],
  }),
  wf('corpus-reconcile.yml', {
    id: 'corpus-reconcile', name: 'Corpus reconcile (the channel vs our record)',
    purpose: 'Compares the channel’s videos with the service record so none is missing.',
    reads: [{ res: 'db:choir_sermons', token: 'choir_sermons' }, { res: 'yt:channel', token: 'youtube' }],
    writes: [],
    seeds: [],
  }),
  wf('transcript-backfill.yml', {
    id: 'transcript-backfill', name: 'Transcript backfill (runs the NAS trickle on demand)',
    purpose: 'A hand dispatch runs the transcript-trickle rider on the NAS, under the trickle’s own stamp and budget (DR-0622: combined with its working twin); the runner lane runs only with residential proxy secrets.',
    reads: [{ res: 'yt:channel', file: 'infra/nas-sme-pipeline/transcript-backfill-ci.py', token: 'youtube' }],
    writes: [{ res: 'db:video_transcripts', token: 'transcript_trickle_install.sh' }, { res: 'hosted:db', token: 'SUPABASE_DB_URL' }],
    seeds: ['content-sync', 'sermon-reader'],
  }),
  wf('sovereign-content-sync.yml', {
    id: 'content-sync', name: 'Sovereign content sync (retired → live)',
    purpose: 'Carries rows the NAS pipelines filed on the retired backend to the database the app reads.',
    reads: [
      { res: 'hosted:db', file: 'infra/nas-supabase/content_sync.py', token: 'source' },
      // DR-1609: a row deleted on this database is never carried back.
      { res: 'db:content_tombstones', file: 'infra/nas-supabase/content_sync.py', token: 'content_tombstones' },
    ],
    writes: [
      { res: 'db:choir_sermons', file: 'infra/nas-supabase/content_sync.py', token: 'choir_sermons' },
      { res: 'db:video_transcripts', file: 'infra/nas-supabase/content_sync.py', token: 'video_transcripts' },
    ],
    seeds: ['sermon-reader'],
  }),
  // DR-1427: the NAS carries the same rows itself, every 6 hours, on the armed
  // services-sync clock; the runner lane above failed daily on an expired key.
  rider('service:church-archive', 'infra/nas-church-archive/install.sh', {
    id: 'church-archive-nas', name: 'Church archive and calendar days (the house keeps and reads)',
    purpose: 'Every 6 hours on the services-sync clock the NAS reads the church website, keeps each new calendar, letter and flyer, and Ari reads the month, the flyers and the week’s study sheet with free eyes of the house’s own (Tesseract) and puts each in its place, with no runner reaching in and no outside service (DR-1650, DR-2630, DR-1360).',
    reads: [
      { res: 'nas:clock', token: 'services-sync' },
      { res: 'site:thechurchofthelivinggod.com', token: 'church-site-archive-collect.mjs' },
      { res: 'db:calendar_book', file: 'infra/nas-church-archive/church_days_file.py', token: 'calendar_gather' },
    ],
    writes: [
      { res: 'db:church_site_archive', file: 'infra/nas-church-archive/church_archive_keep.py', token: 'church_site_archive_keep' },
      { res: 'db:ministry_ops', file: 'infra/nas-church-archive/church_days_file.py', token: 'calendar_gather' },
      { res: 'db:calendar_book', file: 'infra/nas-church-archive/church_days_file.py', token: 'calendar_gather' },
      { res: 'db:study_sheets', file: 'infra/nas-church-archive/church_days_file.py', token: 'study_sheet_put' },
    ],
    seeds: [],
  }),
  rider('service:content-sync', 'infra/nas-supabase/content_sync.py', {
    id: 'content-sync-nas', name: 'NAS carries new services to the archive',
    purpose: 'Carries rows filed on the hosted copy to the database the app reads, from the NAS itself, so a new month fills without a runner key.',
    reads: [{ res: 'hosted:db', token: 'source' }, { res: 'db:content_tombstones', token: 'content_tombstones' }],
    writes: [{ res: 'db:choir_sermons', token: 'choir_sermons' }, { res: 'db:video_transcripts', token: 'video_transcripts' }],
    seeds: ['sermon-reader'],
  }),

  // ===========================================================================
  // 10. SITE HEALTH → INCIDENTS → THE OPERATIONS READOUT
  // ===========================================================================
  wf('site-health.yml', {
    id: 'site-health', name: 'Site health witness',
    purpose: 'Proves poetech.us is up, whole and fresh, from outside; heals a stale build.',
    reads: [{ res: 'site:poetech.us', token: 'poetech.us' },
      { res: 'gh:secret', token: 'VITE_N8N_BEARER' }, // the bell's bearer (DR-1159)
    ],
    writes: [{ res: 'gh:incident', token: '--label incident' }, { res: 'gh:deploy-heal', token: 'gh workflow run deploy-cloudflare-pages.yml' }],
    seeds: ['ops-surface', 'deploy'],
  }),
  // THE FIRST THING THAT ASKS CLOUDFLARE (#2057). site-health above proves the
  // site is up and fresh and has correctly said, 35 times, that no Pages
  // Function runs -- but it can only re-measure the symptom. Nothing in this
  // repository had ever asked Cloudflare what it believes is deployed, so a
  // five-day outage carried five days of identical notes and no diagnosis. This
  // is dispatch-only and read-only: it GETs the live roads and the Pages API and
  // writes ONE comment with the whole reading, because a finding nobody reads is
  // the P53 failure, and 35 notes that say the same nothing is how it looks.
  wf('cf-pages-diagnose.yml', {
    id: 'cf-pages-diagnose', name: 'Pages Functions diagnosis (#2057)',
    purpose: 'Asks the live site and the Cloudflare Pages API why no Function is invoked, and records the answer.',
    reads: [
      { res: 'site:poetech.us', token: 'poetech.us' },
      { res: 'cf:pages-api', token: 'api.cloudflare.com' },
    ],
    writes: [{ res: 'gh:incident', token: 'gh issue comment 2057' }],
    seeds: ['ops-surface'],
  }),
  // PREVIEW ISOLATION (DR-1280 item 10). Measured 2026-10-28: a family member on
  // the Vercel branch preview was in production. The code closes it; this
  // dispatch-only, read-only probe proves the LIVE preview from a runner (the
  // sandbox has no route to vercel.app): a real Chromium arrives with planted
  // sign-in leftovers and every request is watched. It deploys nothing, writes
  // no row; its artifact is the screenshots and the report.
  wf('preview-isolation-probe.yml', {
    id: 'preview-isolation-probe', name: 'Preview isolation probe (read-only)',
    purpose: 'Opens a branch preview in Chromium with a planted production session, bridge token and real-looking snapshot, and proves no request reaches production and no planted token survives.',
    reads: [{ res: 'site:preview', token: 'vercel.app' }],
    writes: [], seeds: [], // read-only by design: its whole output is the run's own log and artifact, read by the person who pressed the button
  }),
  // THE SECOND DOOR (DR-1068). #2057 has held every Pages Function dark since
  // 2026-10-09 and nothing in this repository reaches that fault; what the
  // repository CAN do is answer the same paths one layer above Pages. This
  // workflow is dispatch-only: by default a read-only probe of what the token
  // may do and how the Funnel answers the app's own request shape; on request
  // it deploys infra/cf-roads-worker and reads poetech.us back before it says
  // anything worked.
  wf('cf-roads-worker.yml', {
    id: 'cf-roads-worker', name: 'The same-origin roads as a zone Worker (#2057)',
    purpose: 'Probes the Cloudflare token and the Funnel, and on request deploys the zone Worker that carries /sb and the other roads without Pages Functions.',
    reads: [
      { res: 'site:poetech.us', token: 'poetech.us' },
      { res: 'cf:pages-api', token: 'api.cloudflare.com' },
    ],
    writes: [{ res: 'site:poetech.us', token: 'wrangler' }],
    seeds: ['site-health'],
  }),
  // THE STRANGER'S SCREEN, BESIDE THE PIPELINE'S (DR-0973). site-health above
  // proves the site is UP and FRESH; it has never had an opinion about whether
  // a listing card tells the truth. This one reads the card, and the door's
  // own labels from the database, and fails when they disagree.
  wf('public-shelf-witness.yml', {
    id: 'public-shelf-witness', name: 'Public shelf witness',
    purpose: 'Proves every advertised card says what the door actually IS — a whole unit, a private room, or a bed in a shared home.',
    reads: [
      { res: 'site:poetech.us', token: 'poetech.us/properties/app/' },
      { res: 'db:rentals', token: 'public.public_vacancies()' },
    ],
    writes: [{ res: 'gh:incident', token: '--label incident' }],
    seeds: ['ops-surface'],
  }),
  // THE STRANGER'S READ, MEASURED THE WAY A SIGNED-OUT BROWSER ASKS (DR-1236).
  // The witness above judges the cards it can read; when the shelf said "could
  // not be loaded" nothing could say WHY — the sandbox has no route, the
  // deploy's share-page step reads with no Origin, site-health GETs the auth
  // road. Dispatch-only (and a push to a probe/** branch), read-only: the
  // cross-origin anon RPCs with every header supabase-js sends, the database's
  // own clock under the anon role over the tailnet, and both signed-out doors
  // in Chromium. It prints statuses, counts and ms, and appends one line to the
  // witness's rolling run log so a missing line is itself the finding.
  wf('public-shelf-anon-probe.yml', {
    id: 'public-shelf-anon-probe', name: 'Public shelf anon probe',
    purpose: 'Measures what a signed-out browser gets from the public shelf and its pictures: the RPC statuses, the database clock under anon, and the rendered doors.',
    reads: [
      { res: 'site:poetech.us', token: 'poetech.us/' },
      { res: 'db:rentals', token: 'public.public_vacancies()' },
      { res: 'http:funnel', token: 'poetech.tail5a2f35.ts.net/sb' },
    ],
    writes: [{ res: 'gh:incident', token: 'gh issue comment' }],
    seeds: ['ops-surface'],
  }),
  app('app/src/lib/site-health.js', {
    id: 'ops-surface', name: 'OpsBoard uptime + incident ledger',
    purpose: 'Every outage and stall the witnesses recorded, with its duration.',
    reads: [{ res: 'gh:incident', token: 'labels=incident' }],
    seeds: [],
  }),
  wf('openclaw-tower.yml', {
    id: 'openclaw-tower', name: 'OpenClaw on the 4070 tower (DR-0670)',
    purpose: 'Ships OpenClaw to the GPU tower behind its brakes, fires the report-only pilot on the lane facts, and records what it measured.',
    reads: [{ res: 'gh:pr', token: 'pulls?state=open' }, { res: 'file:openclaw-registry', token: 'infra/openclaw-tower/registry.json' }],
    writes: [{ res: 'tower:openclaw', token: 'docker compose up -d openclaw-gateway' }, { res: 'gh:openclaw-tower', token: '--label openclaw-tower' }],
    seeds: ['openclaw-tower-surface'],
  }),
  app('app/src/lib/openclaw-tower.js', {
    id: 'openclaw-tower-surface', name: 'OpsBoard OpenClaw tower strip',
    purpose: 'Up, model, last run and brakes of OpenClaw on the tower, read live; unknown when unknown.',
    reads: [{ res: 'gh:openclaw-tower', token: 'labels=openclaw-tower' }],
    seeds: [],
  }),
  wf('workflows-parse.yml', {
    id: 'workflows-parse', name: 'Every workflow file parses (DR-1409)',
    purpose: 'On any change to the workflows: parses every file under .github/workflows and fails, naming the file, line and column, when one cannot be read, because a workflow that does not parse runs no job at all and its checks never report.',
    reads: [{ res: 'gh:pr', token: 'pull_request' }],
    writes: [{ res: 'gh:check', token: 'scripts/workflows-parse.py' }],
    seeds: ['auto-merge'],
  }),
  wf('exposure-report.yml', {
    id: 'exposure-report', name: 'Exposure ranked before any fix (DR-1408)',
    purpose: 'Weekly and on dispatch: ranks every known vulnerability in what ships by the four elements (exploited now, reaches people, reachable, held by a dated decision) and publishes the conditions before any fix. Report only: no fix, no PR, nothing running touched.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'file:dependency-audit-allowlist', token: 'scripts/exposure-report.mjs --fetch' }],
    writes: [{ res: 'gh:exposure-report', token: '--label exposure-report' }],
    seeds: ['exposure-surface'],
  }),
  app('app/src/lib/exposure-report.js', {
    id: 'exposure-surface', name: 'OpsBoard Exposure strip',
    purpose: 'What an attacker would use, ranked before any fix, read live; an unreadable feed or a stale report is said, never shown as safe.',
    reads: [{ res: 'gh:exposure-report', token: 'labels=exposure-report' }],
    seeds: [],
  }),

  wf('workflow-gaps.yml', {
    id: 'workflow-gaps-read', name: 'Where work has waited too long, on one issue (DR-2326)',
    purpose: 'Every day and on dispatch, in the house: asks the database to look, and keeps the names, counts and dates on one rolling issue a building session reads.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'db:workflow_gaps', file: 'scripts/workflow-gaps.sh', token: 'workflow_gaps_receipt' }],
    writes: [{ res: 'gh:workflow-gap', file: 'scripts/workflow-gaps.sh', token: 'labels: ["workflow-gap"]' }],
    seeds: [],
    ends: 'A building session reads the issue first and works it (DR-2326); it closes itself when nothing waits.',
  }),
  app('app/src/lib/with-grace.js', {
    id: 'with-grace', name: 'With Grace: reaching each other with no phone number (DR-2328)', purpose: 'Cut anybody off, agree to how we speak, hand chosen messages to the church office and be answered.',
    reads: [{ res: 'db:dm_cut_offs', token: "read('dm_cut_offs'" }, { res: 'db:with_grace', token: "read('with_grace'" }, { res: 'db:dm_help', token: "read('dm_help'" }],
    writes: [{ res: 'db:dm_cut_offs', token: "call('cut_off'" }, { res: 'db:with_grace', token: "call('with_grace_say'" }, { res: 'db:dm_help', token: "'ask_for_help'" }],
    seeds: [], ends: 'The office answers in Messages and the person who asked reads it there; the bell rings both.',
  }),
  app('app/src/lib/church-wall.js', {
    id: 'church-wall', name: 'The church\u2019s LED wall, run from the app (DR-2529)', purpose: 'IT, AI, media and the office put a picture, a video, the Word, words or a countdown on the wall from anywhere; the wall computer asks for it with its own key.',
    reads: [{ res: 'db:church_walls', token: "'wall_now'" }, { res: 'db:church_wall_screens', token: "'wall_asks'" }, { res: 'db:church_wall_pieces', token: "from('church_wall_pieces')" }],
    writes: [{ res: 'db:church_walls', token: "'wall_put'" }, { res: 'db:church_wall_screens', token: "'wall_connect'" }, { res: 'db:church_wall_pieces', token: '.insert({ instance_id' }],
    seeds: [], ends: 'The congregation sees it on the wall.',
  }),
  app('app/src/lib/church-wall-plan.js', {
    id: 'church-wall-plan', name: 'A service planned ahead for the wall (DR-2530)', purpose: 'The media team plans what the wall shows for each part of a service, watches it before the day, and it goes up on time.',
    reads: [{ res: 'db:church_wall_plans', token: "from('church_wall_plans')" }],
    writes: [{ res: 'db:church_wall_plans', token: '.insert({ ...row' }],
    seeds: [], ends: 'The service runs on the wall, one button at a time or by itself.',
  }),
  app('app/src/lib/wall-films.js', {
    id: 'wall-films', name: 'The church’s own videos on the wall (DR-2636)', purpose: 'A video file goes up a piece at a time from any device; the wall computer keeps its own copy before the service and plays it inside the part it belongs to.',
    reads: [
      { res: 'db:church_wall_films', token: "'wall_film'" },
      { res: 'db:church_wall_film_parts', token: 'p_n: n' },
    ],
    writes: [
      { res: 'db:church_wall_films', token: "'wall_film_begins'" },
      { res: 'db:church_wall_film_parts', token: "'wall_film_part'" },
    ],
    seeds: [], ends: 'The video plays on the wall inside its part of the service.',
  }),
  app('app/src/lib/speaker-films.js', {
    id: 'speaker-films', name: 'A speaker’s own videos and sound (DR-2660)', purpose: 'A speaker’s video goes up a piece at a time from any phone, and plays on their slide or behind their words.',
    reads: [{ res: 'db:speaker_plan_films', token: "'speaker_film'" }, { res: 'db:speaker_plan_film_parts', token: 'p_n: n' }],
    writes: [{ res: 'db:speaker_plan_films', token: "'speaker_film_begins'" }, { res: 'db:speaker_plan_film_parts', token: "'speaker_film_part'" }],
    seeds: [], ends: 'It plays when the speaker’s lesson is presented.',
  }),
  app('app/src/lib/service-clock.js', {
    id: 'service-clock', name: 'A clock for every service (DR-2570)', purpose: 'The wall counts down to each service, the speaker sees the time left, and what each one took is kept beside what was given.',
    reads: [{ res: 'db:church_clocks', token: "from('church_clocks')" }],
    writes: [{ res: 'db:church_clocks', token: "'church_clock_start'" }],
    seeds: [], ends: 'The speaker, the booth and the office read the same time left, and the last twelve are listed.',
  }),
  app('app/src/lib/clothes-giving.js', {
    id: 'clothes-giving', name: 'Giving clothes from the app (DR-2608)', purpose: 'Anybody signed in sends a picture of what they are giving; whoever runs the clothes ministry says it came, and it goes on the shelf with who gave it.',
    reads: [{ res: 'db:church_clothes_gifts', token: "'clothes_i_gave'" }],
    writes: [{ res: 'db:church_clothes_gifts', token: "'clothes_offer'" }, { res: 'db:church_clothes_in', token: "'clothes_gift_answer'" }],
    seeds: [], ends: 'The clothes are on the shelf, and the giver knows they came.',
  }),
  app('app/src/lib/clothes-choices.js', {
    id: 'clothes-list', name: 'The list of clothes and sizes to tap (DR-2639)', purpose: 'Whoever gives or writes down clothes taps what it is and its size; the clothes ministry changes the list.',
    reads: [{ res: 'db:church_clothes_choices', token: "'clothes_choices'" }],
    writes: [{ res: 'db:church_clothes_choices', token: "'clothes_choices_put'" }],
    seeds: [], ends: 'Nobody types the same coat twice.',
  }),
  app('app/src/lib/church-word.js', {
    id: 'church-word', name: 'A word from the church to everybody, with each flyer (DR-2640)', purpose: 'The office, or Bishop Gwin, sends each new flyer with a short word to everybody in the church’s app.',
    reads: [{ res: 'db:church_words', token: "'church_words_now'" }, { res: 'db:church_word_rules', token: "'church_words_office'" }],
    writes: [{ res: 'db:church_words', token: "'church_word_send'" }, { res: 'db:church_word_rules', token: "'church_word_rule'" }],
    seeds: [], ends: 'Everybody sees the flyer and its word, and the phones that said yes ring.',
  }),
  app('app/src/lib/clothes-store.js', {
    id: 'clothes-store', name: 'The clothing store with no prices (DR-2610)', purpose: 'People of the church choose first from what others gave, then the community does; whoever runs the clothes ministry hands it over and says so.',
    reads: [{ res: 'db:church_clothes_gifts', token: "'clothes_store'" }, { res: 'db:church_clothes_takes', token: "'clothes_i_chose'" }],
    writes: [{ res: 'db:church_clothes_takes', token: "'clothes_want'" }],
    seeds: [], ends: 'Somebody has what they needed, and what is left goes to the community.',
  }),
  app('app/src/lib/clothes-ministry.js', {
    id: 'clothes-ministry', name: 'The clothes ministry (DR-2586)', purpose: 'Whoever runs the clothes ministry writes down what came in and who it went to, and sees how it is spread.',
    reads: [{ res: 'db:church_clothes_notes', token: "every('church_clothes_notes'" }, { res: 'db:church_clothes_off', token: "'clothes_taken_off'" }, { res: 'db:church_clothes_in', token: "every('church_clothes_in'" }, { res: 'db:church_neighbors', token: "every('church_neighbors'" }, { res: 'db:church_clothes_out', token: "every('church_clothes_out'" }],
    writes: [{ res: 'db:church_clothes_notes', token: "keepWith('church_clothes_notes'" }, { res: 'db:church_clothes_off', token: "'clothes_put_back'" }, { res: 'db:church_clothes_in', token: "keepWith('church_clothes_in'" }, { res: 'db:church_neighbors', token: '.insert({ ...p' }, { res: 'db:church_clothes_out', token: "'clothes_give'" }],
    seeds: [], ends: 'People have clothes, and the office sees how it is spread.',
  }),
  app('app/src/lib/serving.js', {
    id: 'who-serves-when', name: 'Who serves when, across every ministry (DR-2606)', purpose: 'Whoever leads a team plans when it needs people; each person sees their own day across every ministry, the bus included, and takes the open places that fit.',
    reads: [{ res: 'db:church_shifts', token: "'serving_board'" }, { res: 'db:church_shift_people', token: "'serving_board'" }, { res: 'db:bus_schedule', token: "'serving_board'" }],
    writes: [{ res: 'db:church_shifts', token: "'shift_make'" }, { res: 'db:church_shift_people', token: "'shift_put'" }],
    seeds: [], ends: 'Every place is covered, and nobody is asked to be in two places at once.',
  }),
  app('app/src/lib/ministry-join.js', {
    id: 'ministry-join', name: 'Who is on each team, and asking to join one (DR-2593)', purpose: 'People of the church see each team by name and picture under whoever leads it, and anybody with an account asks to join; the team, its leaders and the office write back.',
    reads: [{ res: 'db:ministry_members', token: "'ministry_teams'" }, { res: 'db:choir_members', token: "'ministry_teams'" }, { res: 'db:ministry_notes', token: "'team_space'" }, { res: 'db:church_join_asks', token: "'join_asks'" }, { res: 'db:church_join_words', token: "'join_asks'" }],
    writes: [{ res: 'db:church_join_asks', token: "'join_ask'" }, { res: 'db:church_join_words', token: "'join_say'" }, { res: 'db:ministry_members', token: "'join_answer'" }, { res: 'db:choir_members', token: "'ministry_arrange'" }, { res: 'db:bus_drivers', token: "'ministry_arrange'" }, { res: 'db:ministry_notes', token: "'team_say'" }],
    seeds: [], ends: 'Whoever leads the team puts the person on it, or says not right now, and the person is told.',
  }),
  app('app/src/lib/movie-vote.js', {
    id: 'movie-vote', name: 'The people pick the movie (DR-2589)', purpose: 'Anybody votes for the next movie or asks for one; whoever runs movie night looks at each title first.',
    reads: [{ res: 'db:church_movie_picks', token: "'movie_picks_list'" }, { res: 'db:church_movie_votes', token: "'movie_picks_list'" }],
    writes: [{ res: 'db:church_movie_picks', token: "'movie_ask_for'" }, { res: 'db:church_movie_votes', token: "'movie_vote'" }],
    seeds: [], ends: 'Whoever runs movie night sees what people want most, and plans the night.',
  }),
  app('app/src/lib/movie-night.js', {
    id: 'movie-night', name: 'Movie night, and the exact seat (DR-2583)', purpose: 'Anybody picks a seat for a movie night with a gift toward a cause, or says they are coming without one; whoever runs it sees who is coming.',
    reads: [{ res: 'db:church_movie_nights', token: "from('church_movie_nights')" }, { res: 'db:church_movie_causes', token: "from('church_movie_causes')" }, { res: 'db:church_movie_holds', token: "'movie_night_list'" }, { res: 'db:church_movie_seats', token: "'movie_nights_open'" }],
    writes: [{ res: 'db:church_movie_nights', token: 'nights().update(n)' }, { res: 'db:church_movie_causes', token: '.insert({ ...c' }, { res: 'db:church_movie_holds', token: "'movie_hold_mark'" }, { res: 'db:church_movie_seats', token: "'movie_seats_ask'" }],
    seeds: [], ends: 'People sit where they chose, and the cause shows what came.',
  }),
  app('app/src/lib/marketing-tries.js', {
    id: 'marketing-tries', name: 'What we tried, and what came of it (DR-2687)', purpose: 'For each business the family writes down what it tried to bring people in; who came is counted from the one client list.',
    reads: [{ res: 'db:marketing_tries', token: "remoteTable: 'marketing_tries'" }],
    writes: [{ res: 'db:marketing_tries', token: "remoteTable: 'marketing_tries'" }],
    seeds: [], ends: 'Read on the client list, so the next try starts from what worked.',
  }),
  app('app/src/lib/use-church-projects.js', {
    id: 'church-projects', name: 'The church\u2019s one project board (DR-2327)', purpose: 'Everybody in the church reads one board; the office changes it; what a steward\u2019s phone held before comes in once.',
    reads: [{ res: 'db:church_projects', token: "rpc('church_board'" }],
    writes: [{ res: 'db:church_projects', token: "from('church_projects')" }],
    seeds: [], ends: 'Read by the whole church on the Projects tab.',
  }),
  app('app/src/components/AriGaps.jsx', {
    id: 'ari-gaps', name: 'What Ari found waiting (DR-2326)', purpose: 'The owners see each line where work has waited too long, and what settled this week, on Research and the ops board.',
    reads: [{ res: 'db:workflow_gaps', token: "from('workflow_gaps')" }, { res: 'db:priority_people', token: "'who_goes_first'" }, { res: 'db:person_names', token: "'who_goes_first'" }], writes: [{ res: 'db:priority_people', token: "'put_first'" }, { res: 'db:person_names', token: "'name_person'" }], seeds: [],
    ends: 'The owners read what waits and why, and answer it there; what an owner asked for goes back through by itself (DR-2339).',
  }),
  app('app/src/components/SpeakerPlans.jsx', {
    id: 'speaker-plans', name: 'A speaker brings their lesson (DR-2549)', purpose: 'Anyone who speaks writes or uploads a lesson, sees it as the room will, and sends it; the church opens it at the stage with its scriptures lined up.',
    reads: [{ res: 'db:speaker_plans', token: "'speaker_plans_here'" }, { res: 'db:speaker_plan_pictures', token: "'speaker_plan_pictures_of'" }], writes: [{ res: 'db:speaker_plans', token: "'speaker_plan_keep'" }, { res: 'db:speaker_plan_pictures', token: "'speaker_plan_look'" }, { res: 'db:speaker_plan_films', token: "'speaker_film_away'" }],
    ends: 'The one who sent it, or those who run the wall, present it from the same page.',
  }),
  app('app/src/components/RequestTalk.jsx', {
    id: 'request-talk', name: 'A request talked through, then built (DR-2548)', purpose: 'On one request the owners say do it right away, plan it, research it again, ask, and agree. Our own machine answers, marked not checked.',
    reads: [{ res: 'db:request_talk', token: "'request_talk_of'" }], writes: [{ res: 'db:request_talk', token: "'request_talk_add'" }],
    ends: 'What gets the word stands first on the build list, and the builder reads the whole talk by the locked read before starting (sovereign-read, asked).',
  }),
  wf('law-watch.yml', {
    id: 'law-watch', name: 'The laws behind our papers, read weekly (DR-2277)',
    purpose: 'Every week and on dispatch: opens each law page the rental papers rest on and says same, changed or unread. It edits no paper; a person reads the change.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }],
    writes: [{ res: 'gh:law-watch', token: '--label law-watch' }],
    seeds: ['law-watch-surface'],
  }),
  app('app/src/lib/law-watch.js', {
    id: 'law-watch-surface', name: 'Documents page, the law line',
    purpose: 'Says on the Documents page whether a law behind a paper has changed; an unread or old reading is said, never shown as unchanged.',
    reads: [{ res: 'gh:law-watch', token: 'labels=law-watch' }],
    seeds: [],
  }),

  // ===========================================================================
  // 11. THE DELIVERY LANE — branch → PR → gates → merge → deploy → witness
  // ===========================================================================
  wf('auto-open-pr.yml', {
    id: 'auto-open-pr', name: 'Auto-open PR', runRule: 'any-success', purpose: 'A pushed branch becomes a PR.',
    reads: [{ res: 'gh:branch', token: 'push:' }], writes: [{ res: 'gh:pr', token: 'gh pr create' }], seeds: ['ci', 'auto-merge', 'pr-janitor'],
  }),
  wf('ci.yml', {
    id: 'ci', name: 'CI — every gate', runRule: 'any-success', purpose: 'Lint, the full test suite, every guard (this graph’s included) and a real build.',
    reads: [{ res: 'gh:pr', token: 'pull_request' }], writes: [{ res: 'gh:check', token: 'npx vitest run' }], seeds: ['auto-merge'],
  }),
  wf('auto-merge.yml', {
    id: 'auto-merge', name: 'Auto-merge on green', runRule: 'product:deploy-cloudflare-pages.yml', purpose: 'Merges the PR the moment its gates pass; dispatches the deploy.',
    reads: [{ res: 'gh:pr', token: 'gh pr list' }, { res: 'gh:check', token: 'workflow_run' }, { res: 'gh:automerge-dispatch', token: 'workflow_dispatch' }],
    writes: [{ res: 'gh:main', token: 'gh pr merge' }, { res: 'gh:deploy-heal', token: 'gh workflow run deploy-cloudflare-pages.yml' }],
    seeds: ['deploy', 'db-migrate', 'deploy-freshness'],
  }),
  wf('deploy-cloudflare-pages.yml', {
    id: 'deploy', name: 'Deploy to Cloudflare Pages', purpose: 'Main becomes the live site.',
    reads: [{ res: 'gh:main', token: 'branches' }, { res: 'gh:deploy-heal', token: 'workflow_dispatch' }],
    writes: [{ res: 'site:poetech.us', token: 'wrangler' }, { res: 'gh:incident', token: '--label incident' }],
    seeds: ['site-health', 'install-health', 'live-link-probe', 'level-witness', 'money-live-probe'],
  }),
  wf('deploy-freshness.yml', {
    id: 'deploy-freshness', name: 'Deploy freshness heal', purpose: 'A merge that never deployed is deployed.',
    reads: [{ res: 'gh:main', token: 'main' }], writes: [{ res: 'gh:deploy-heal', token: 'gh workflow run deploy-cloudflare-pages.yml' }], seeds: ['deploy'],
  }),
  wf('db-migrate.yml', {
    id: 'db-migrate', name: 'Migration lane', purpose: 'A merged migration is applied to the live database and recorded in its ledger.',
    reads: [{ res: 'gh:main', token: 'migrations-auto' }, { res: 'gh:migrate-heal', token: 'workflow_dispatch' }],
    writes: [
      { res: 'db:_sovereign_replay', file: 'infra/nas-supabase/replay_migrations.sh', token: 'INSERT INTO public._sovereign_replay' },
      { res: 'hosted:db', file: 'scripts/db-migrate-apply.sh', token: '_schema_migrations' },
      { res: 'gh:rls-dispatch', token: 'rls-isolation' },
    ],
    seeds: ['rls-isolation', 'schema-health'],
  }),
  wf('migrate-freshness.yml', {
    id: 'migrate-freshness', name: 'Migration freshness heal', purpose: 'A merged migration that never applied is applied.',
    reads: [{ res: 'gh:main', token: 'main' }], writes: [{ res: 'gh:migrate-heal', token: 'gh workflow run db-migrate.yml' }], seeds: ['db-migrate'],
  }),
  wf('rls-isolation.yml', {
    id: 'rls-isolation', name: 'RLS isolation matrix (DR-1241: daily, and it writes its ledger)',
    purpose: 'Proves on the real database that no tenant reads another’s rows: 27 legs, each a migration chain and its smoke, after every migration merge and once a day; a red leg is filed on the rolling incident issue (counts and leg names only) and the next green run closes it.',
    reads: [{ res: 'gh:rls-dispatch', token: 'workflow_run' }, { res: 'gh:dispatch', token: 'workflow_dispatch' }],
    writes: [{ res: 'gh:incident', token: 'rls-isolation-incident' }], seeds: ['ops-surface'],
  }),
  app('app/src/lib/db-health.js', {
    id: 'schema-health', name: 'Schema health (migration ledger in the app)',
    purpose: 'Which migrations reached the live database, read in the app.',
    reads: [{ res: 'db:_sovereign_replay', file: 'infra/supabase/migrations-auto/0235-the-migration-ledger-the-app-shows-is-the-live-ones.sql', token: 'FROM public._sovereign_replay' }], seeds: [],
  }),
  wf('one-account-e2e.yml', {
    id: 'one-account-e2e', name: 'Two accounts become one, with real sign-ins',
    purpose: 'Signs in for real by phone, email and link, joins two made-up accounts both ways, and takes them apart, before a change to that road can reach a person (DR-2377).',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [], ends: 'A check. A red run stops the change that broke it.',
  }),
  wf('pr-janitor.yml', {
    id: 'pr-janitor', name: 'PR janitor', purpose: 'Closes PRs that carry nothing beyond main.',
    reads: [{ res: 'gh:pr', token: 'gh pr list' }], writes: [], seeds: [],
  }),
  wf('keep-prs-current.yml', {
    id: 'keep-prs-current', name: 'Keep PRs current (DR-0644)',
    purpose: 'Main is merged into every live agent PR; the two ledger files resolve themselves, anything else is named to its owner.',
    reads: [{ res: 'gh:main', token: 'origin/main' }, { res: 'gh:pr', token: 'gh pr list' }],
    writes: [
      { res: 'gh:automerge-dispatch', token: 'gh workflow run auto-merge.yml' },
      { res: 'gh:pr-advice', token: 'owner, merge main' },
    ],
    seeds: ['auto-merge'],
  }),
  wf('install-health.yml', {
    id: 'install-health', name: 'Install health witness', purpose: 'Proves the site installs as an app, through the shared browser-probe harness (DR-1342).',
    reads: [{ res: 'site:poetech.us', token: 'poetech.us' }],
    writes: [{ res: 'gh:call:browser-probe', token: 'uses: ./.github/workflows/_browser-probe.yml' }], seeds: ['browser-probe'],
    runToken: 'uses: ./.github/workflows/_browser-probe.yml', // the run is the harness's job, not a runs-on of its own
  }),
  wf('live-homepage-still.yml', {
    id: 'live-homepage-still', name: 'Live homepage still (the production door, from a runner)', purpose: 'A still of the live Love Corner door at a phone and a desktop width, with the door\u2019s header measured, left as an artifact for the live review (DR-1483; DR-0104).',
    reads: [{ res: 'site:poetech.us', token: 'poetech.us' }],
    writes: [{ res: 'gh:call:browser-probe', token: 'uses: ./.github/workflows/_browser-probe.yml' }], seeds: ['browser-probe'],
    runToken: 'uses: ./.github/workflows/_browser-probe.yml',
  }),
  wf('live-kids-zone-walk.yml', {
    id: 'live-kids-zone-walk', name: 'Live Kids Zone walk (the production door, from a runner)', purpose: 'The live Kids Zone v1 walked at a phone width the way a child does (home, Theater, games, a storybook page, badges and map, the Teens door, the church\u2019s Home tab), every stop asserted and stilled, the served build matched to the merged commit (DR-1520; DR-0104).',
    reads: [{ res: 'site:poetech.us', token: 'poetech.us' }],
    writes: [{ res: 'gh:call:browser-probe', token: 'uses: ./.github/workflows/_browser-probe.yml' }], seeds: ['browser-probe'],
    runToken: 'uses: ./.github/workflows/_browser-probe.yml',
  }),
  wf('_browser-probe.yml', {
    id: 'browser-probe', name: 'Browser probe harness (called)', purpose: 'The one job that builds the app, installs Chrome and Playwright, runs a named probe script and uploads its artifact; every browser witness calls it instead of carrying the same forty lines (DR-1342).',
    reads: [{ res: 'gh:call:browser-probe', token: 'workflow_call' }], writes: [], seeds: [],
  }),
  wf('kids-episode-narration.yml', {
    id: 'kids-episode-narration', name: 'Kids episode narration (Kokoro voice render)',
    purpose: 'Speaks a Bible Adventures episode script (the KJV lines copied from the in-repo corpus) with the open Kokoro voice model on a runner, where its weights can be downloaded, one WAV per line plus timings, so the movie and its captions are timed to the voice (Jonah episode, 2026-11-19).',
    reads: [{ res: 'file:kids-episode-script', token: 'scripts/kids-episode/jonah.episode.json' }],
    writes: [{ res: 'gh:branch:kids-episode-media', token: 'kids-episode-media' }], seeds: [],
  }),
  wf('church-site-probe.yml', {
    id: 'church-site-probe', name: 'Church site probe (read-only)',
    purpose: 'Reads the church\u2019s public website from a runner (the sandbox has no route to it) and prints its pages, headings and any feed, so the announcements-and-events sync (Darrell 2026-11-18) can be built on what the site actually publishes; nothing is written.',
    reads: [{ res: 'site:thechurchofthelivinggod.com', token: 'thechurchofthelivinggod.com' }], writes: [], seeds: [],
  }),
  wf('llm-road-probe.yml', {
    id: 'llm-road-probe', name: 'llm road probe (read-only)',
    purpose: 'On dispatch: asks /llm/health from outside, then over the tailnet reads which Funnel mounts exist, which ports listen and which one answers /llm/health, so Ari\u2019s road is added to the watchdog with the port it really has; nothing is restarted, written or mounted.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:llm', token: '/llm/health' }], writes: [], seeds: [],
  }),
  wf('learn-imagegen-tower.yml', {
    id: 'learn-imagegen-tower', name: 'Learn image service (tower)',
    purpose: 'Reads the church 4070 tower (GPU, free VRAM, what else uses the GPU, disk, Docker, any ComfyUI and its models) before the Learn pictures move off the paid service onto our own hardware; read-only, nothing is downloaded, started or changed (DR-1640).',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [], seeds: [],
  }),
  wf('church-site-archive.yml', {
    id: 'church-site-archive', name: 'Church site archive (witness + walls)',
    purpose: 'Reads the church website from outside with the app\u2019s own parser and prints what the office has posted; proves 0342 and 0343 on a bare PostgreSQL for a pull request. The keeping and reading run on the NAS (DR-1650).',
    reads: [{ res: 'site:thechurchofthelivinggod.com', file: 'scripts/church-site-archive-collect.mjs', token: 'SITE_HOST' }, { res: 'db:church_calendar_reads', file: 'infra/supabase/tests/0343-every-event-lives-on-its-day-smoke.sql', token: 'church_calendar_keep_read' }],
    writes: [],
    seeds: [],
  }),
  wf('learn-presentation-prepare.yml', {
    id: 'learn-presentation-prepare', name: 'Learn presentation — prepare new lessons',
    purpose: 'Every newly published lesson gets a promotional display title, headline and a unique cinematic thumbnail PREPARED FOR APPROVAL; the lesson itself is never edited (integrity baseline before and after), one spend cap per run, OFF until vars.LEARN_PRESENTATION_AUTOPREP is on.',
    reads: [
      { res: 'code:lessons', file: 'app/src/lib/learn-presentation/integrity.js', token: 'LEARN_CATALOG' },
      { res: 'http:api.bfl.ai', file: 'app/scripts/learn-presentation/providers/image.mjs', token: 'BFL_API_KEY' },
      { res: 'http:api.anthropic.com', file: 'app/scripts/learn-presentation/providers/text.mjs', token: 'ANTHROPIC_API_KEY' },
    ],
    writes: [
      { res: 'gh:artifact:learn-presentation-review', token: 'learn-presentation-review-' },
      // Paid originals kept permanently, verified on a fresh clone; the storage gate reads its verdict back (owner 2026-11-25).
      { res: 'gh:repo:poetech-learn-originals', file: 'app/scripts/learn-presentation/lib/originals-backup.mjs', token: 'poetech-learn-originals' },
      { res: 'gh:pr', token: 'gh pr create' },
    ],
    seeds: [],
  }),
  wf('learn-baseline-catch-up.yml', {
    id: 'learn-baseline-catch-up', name: 'Learn baseline catch-up',
    purpose: 'The one writer that takes new lessons on main into the Learn integrity baseline, daily, so no lesson branch re-measures the file (DR-1889). Refuses while any baselined lesson differs.',
    reads: [{ res: 'code:lessons', file: 'app/src/lib/learn-presentation/integrity.js', token: 'LEARN_CATALOG' }],
    writes: [{ res: 'gh:pr', token: 'gh pr create' }],
    seeds: [],
  }),
  wf('live-link-probe.yml', {
    id: 'live-link-probe', name: 'Live link probe', purpose: 'A real browser opens a shared lesson link.',
    reads: [{ res: 'site:poetech.us', token: 'poetech.us' }], writes: [], seeds: [],
  }),
  wf('money-live-probe.yml', {
    id: 'money-live-probe', name: 'Money live probe (Fold 7)', purpose: 'A real browser opens the live Money Overview and Bills Review at both Fold 7 sizes.',
    reads: [{ res: 'site:poetech.us', token: 'poetech.us' }], writes: [], seeds: [],
  }),
  wf('level-witness.yml', {
    id: 'level-witness', name: 'Reader level witness', purpose: 'Proves the reader’s level switch on the live site.',
    reads: [{ res: 'site:poetech.us', token: 'poetech.us' }], writes: [{ res: 'gh:incident', token: 'incident' }], seeds: ['ops-surface'],
  }),
  wf('daily-review.yml', {
    id: 'daily-review', name: 'Daily system review', purpose: 'The daily deterministic health and leverage scan.',
    reads: [{ res: 'gh:main', token: 'checkout' }], writes: [], seeds: [],
  }),
  wf('review-watcher.yml', {
    id: 'review-watcher', name: 'Review watcher', purpose: 'Every dated re-review becomes a tracked item when it falls due.',
    reads: [{ res: 'file:decision-ledger', file: 'scripts/review-watcher.mjs', token: 'decisions' }], writes: [{ res: 'gh:review-issue', token: 'gh issue create' }], seeds: [],
  }),
  wf('ari-comprehensive-review.yml', {
    id: 'ari-review', name: 'Ari comprehensive review', purpose: 'The event-activated comprehensive review, report only.',
    reads: [{ res: 'gh:main', token: 'checkout' }], writes: [], seeds: [],
  }),
  wf('pm-synth.yml', {
    id: 'pm-synth', name: 'PM synthesizer', purpose: 'A read-only portfolio brief of the open PRs.',
    reads: [{ res: 'gh:pr', token: 'gh pr list' }], writes: [], seeds: [],
  }),

  // ===========================================================================
  // 12. RELEASES — the installable app
  // ===========================================================================
  wf('android-package.yml', {
    id: 'android-package', name: 'Android package', purpose: 'Builds the installable Android app.',
    reads: [{ res: 'gh:main', token: 'checkout' }], writes: [{ res: 'gh:release', token: 'gh release' }], seeds: ['app-store'],
  }),
  wf('native-shell.yml', {
    id: 'native-shell', name: 'Native shell', purpose: 'Builds the family’s local Android app.',
    reads: [{ res: 'gh:main', token: 'checkout' }], writes: [{ res: 'gh:release', token: 'gh release' }], seeds: ['app-store'],
  }),
  app('app/src/lib/app-store.js', {
    id: 'app-store', name: 'Get the app (download)', purpose: 'The download button reads the latest release.',
    reads: [{ res: 'gh:release', token: 'releases/download' }], seeds: [],
  }),

  // ===========================================================================
  // 13. NAS REMOTE HANDS — the runner reaches the box
  // ===========================================================================
  wf('nas-bootstrap.yml', {
    id: 'nas-bootstrap', name: 'NAS bootstrap (remote hands)', purpose: 'Pulls the repo mirror and runs every installer.',
    reads: [{ res: 'gh:heal-nas', token: 'workflow_dispatch' }], writes: [{ res: 'nas:mirror', token: 'services-sync' }], seeds: ['services-sync'],
  }),
  rider('loop:services-sync', 'infra/nas-loops/loops/services-sync.sh', {
    id: 'services-sync', name: 'NAS self-deploy (services-sync)', purpose: 'Merging a service to main IS its NAS deploy.',
    reads: [{ res: 'nas:mirror', token: 'services.json' }, { res: 'nas:clock', file: 'infra/nas-loops/install-clock.sh', token: 'run.mjs' }],
    writes: [{ res: 'nas:services', token: 'install' }],
    seeds: ['ops-runner', 'lesson-voice', 'family-key', 'transcript-trickle', 'choir-dates', 'agent-consumer', 'lesson-parity'],
  }),
  wf('nas-clock.yml', {
    id: 'nas-clock', name: 'NAS clock', purpose: 'Gives the NAS loop fleet its clock.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'nas:clock', token: 'install-clock.sh' }], seeds: ['services-sync'],
  }),
  // The hand that puts the sign-in road back (2026-10-09). The witness says
  // sign-in is down; this is the only thing in the repo that can DO something
  // about it without a person at a keyboard.
  wf('nas-signin-heal.yml', {
    id: 'nas-signin-heal', name: 'Heal the sovereign sign-in road', purpose: 'Restarts supabase-kong/auth/rest on the NAS over the tailnet, then MEASURES a POST on the loopback and through poetech.us/sb, so a heal that did not heal fails the run.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'nas:services', token: 'docker restart' }],
    writes: [], seeds: [],
  }),
  wf('cams-diag.yml', {
    id: 'cams-diag', name: 'Camera road diagnostics (look, never touch)', purpose: 'What go2rtc itself says about every camera — streams (kind, host, state), its log, the container log, the forwarder’s health and one timed probe with /why — from the NAS over the tailnet, scrubbed (DR-0774).',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:cams', token: '127.0.0.1:8773' }, { res: 'nas:services', token: 'poetech-cams' }],
    writes: [], seeds: [],
  }),
  // The real "What's nearby" for a real address (DR-0998): looks, never saves.
  wf('nearby-witness.yml', {
    id: 'nearby-witness', name: 'Nearby witness (look, never save)', purpose: 'Looks a real address up from a runner the way the family\u2019s app places a door — the Census/OpenStreetMap lookup, the check that the match is THIS house, and what OpenStreetMap\u2019s Overpass knows around its own point — and prints the rounded area and the nearby list (DR-0998).',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }],
    writes: [{ res: 'gh:call:browser-probe', token: 'uses: ./.github/workflows/_browser-probe.yml' }], seeds: ['browser-probe'],
    runToken: 'uses: ./.github/workflows/_browser-probe.yml', // the run is the harness's job (DR-1342)
  }),
  wf('bus-witness.yml', {
    id: 'bus-witness', name: 'Bus witness (the agency\u2019s own feed)', purpose: 'Looks a real address up from a runner and reads the Champaign-Urbana MTD GTFS feed (the sandbox has no route to mtd.org): every stop within a half-mile walk, in feet, with its routes, days and buses a day, and the feed\u2019s own date window (DR-1019). Read-only, dispatch only.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }],
    writes: [], seeds: [],
  }),
  wf('complete-addresses.yml', {
    id: 'complete-addresses', name: 'The lane completes each door’s address from evidence (DR-1211)', purpose: 'After every successful deploy and on dispatch: reads every door from the sovereign database over the tailnet, asks the app’s own /geocode road (Census, then OpenStreetMap) in the town the door’s own record or edit trail vouches for, and when the map cannot find the house asks the research road and reads its source pages itself from public addresses only; writes one guarded UPDATE per door it can prove (house number, street and town all this door’s), with the app’s edit trace, then dispatches place-doors so the map places doors from whole addresses.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'db:rentals', file: '.github/workflows/complete-addresses.yml', token: 'FROM public.rentals' }, { res: 'http:research', file: 'scripts/complete-addresses.mjs', token: '127.0.0.1:8797' }],
    writes: [{ res: 'db:rentals', file: 'scripts/complete-addresses.mjs', token: 'UPDATE public.rentals' }], seeds: ['place-doors'],
  }),
  wf('place-doors.yml', {
    id: 'place-doors', name: 'The lane places the doors (DR-1015)', purpose: 'After every successful deploy and on dispatch: reads every door with an address and no area from the sovereign database over the tailnet, looks each building up once on the runner with the app’s own placement (the house matched by number and town, the area rounded, what is nearby incl. the city bus, no line naming the building’s street), and writes one guarded UPDATE per door so a held door’s public card advertises its area and amenities; the family’s own area always wins.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'db:rentals', file: 'scripts/place-doors-over-tailnet.sh', token: 'from public.rentals' }],
    writes: [{ res: 'db:rentals', file: 'scripts/place-doors.mjs', token: 'UPDATE public.rentals' }], seeds: ['public-shelf-witness'],
  }),
  wf('camera-health.yml', {
    id: 'camera-health', name: 'Camera road witness (DR-0806)', purpose: 'After every deploy and twice an hour: reads the forwarder’s /health, the stream health log and go2rtc’s streams over the tailnet, probes a frame from every recording or watched camera, compares with the last witness kept in the rolling camera-incident issue, and labels a regression priority:cameras so it is fixed first.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:cams', token: '127.0.0.1:8773' }],
    writes: [{ res: 'gh:incident', token: 'camera-incident' }], seeds: ['ops-surface'],
  }),
  wf('research-health.yml', {
    id: 'research-health', name: 'Research road witness (DR-1101)', purpose: 'Once a day and on dispatch: over the tailnet, reads the research forwarder’s /health and asks ONE question through /ask with the family key; passes only when an answer and an http(s) source come back, still marked unverified.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:research', token: '127.0.0.1:8797' }],
    writes: [{ res: 'gh:incident', token: 'research-incident' }], seeds: ['ops-surface'],
  }),
  wf('research-ask.yml', {
    id: 'research-ask', name: 'The research road as a build tool (DR-1127)', purpose: 'On dispatch only: asks the research road ONE question supplied by the caller (the witness’s question stays nailed down so its green keeps meaning), over the tailnet with the family key read on the NAS; prints the answer and its http(s) sources labelled a LEAD, never a finding, since the road marks every answer unverified.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:research', token: '127.0.0.1:8797' }],
    writes: [{ res: 'gh:research-lead', token: 'LEAD, not a finding' }], seeds: [],
  }),
  wf('research-inbox.yml', {
    id: 'research-inbox', name: 'A research item is looked into, read, and becomes what it was sent for (DR-1172, DR-1202)',
    purpose: 'On the NAS bell, every 15 minutes and on dispatch: CLAIMS every waiting agent_inbox research row in one statement (FOR UPDATE SKIP LOCKED, up to six) and works each on its own runner, four at once, in its own NAS folder. A link gets its words on our own machines: YouTube captions first, else its audio through the same Whisper ladder the spoken lessons ride (link_words.py on the NAS, a runner fetch as the second road); a question goes through /ask. The answer is written with the unverified sentence first, read into opportunities and constraints in the same pass, and then FILED as what it was sent for: a lesson row for the NAS lesson builder (Word first, every verse checked against the KJV) and/or a PoeTech build request, in one statement that cannot happen twice. No body and nothing key-shaped reaches the log.',
    reads: [
      { res: 'gh:dispatch', token: 'workflow_dispatch' },
      { res: 'gh:research-waiting', token: 'research-waiting' },
      { res: 'db:agent_inbox#research', file: 'scripts/research-inbox-waiting.sql', token: 'FROM public.agent_inbox' },
      { res: 'yt:channel', token: 'youtube-captions.py' },
      { res: 'http:research', token: '127.0.0.1:8797' },
    ],
    writes: [
      { res: 'db:agent_inbox#research-answer', token: 'research-answer' },
      { res: 'db:agent_inbox#lesson', file: 'scripts/research-create.sh', token: '\\"lesson\\",\\"from-research\\"' },
      { res: 'db:agent_inbox#poetech', file: 'scripts/research-create.sh', token: 'tell-poetech' },
    ],
    seeds: ['research-section', 'lesson-builder'],
  }),
  wf('immich-health.yml', {
    id: 'immich-health', name: 'Photo-backup road witness (DR-1120)', purpose: 'Once a day and on dispatch: over the tailnet, reads the photo-backup forwarder’s /health and asks Immich its version through the door with the family key; on a failure says where the install stands first.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:photo-backup', token: '127.0.0.1:8803' }],
    writes: [{ res: 'gh:incident', token: 'photo-backup-incident' }], seeds: ['ops-surface'],
  }),
  wf('voice-lite-health.yml', {
    id: 'voice-lite-health', name: 'Voice-lite road witness (DR-0627, on the Way 2026-10-20)', purpose: 'Once a day and on dispatch: over the tailnet, reads the NAS reading voice’s /health and asks one sentence through the door with the family key, passing only on real audio; on a failure says where the install stands first.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:voice-lite', token: '127.0.0.1:8772' }],
    writes: [{ res: 'gh:incident', token: 'voice-lite-incident' }], seeds: ['ops-surface'],
  }),
  wf('scribe-health.yml', {
    id: 'scribe-health', name: 'Scribe road witness (DR-0622, on the Way 2026-10-20)', purpose: 'Once a day and on dispatch: over the tailnet, reads the Scribe ingest’s /health and asks for the sessions list through the door with the family key; on a failure says where the install stands first.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:scribe-results', token: '127.0.0.1:8791' }],
    writes: [{ res: 'gh:incident', token: 'scribe-incident' }], seeds: ['ops-surface'],
  }),
  wf('tax-upload-health.yml', {
    id: 'tax-upload-health', name: 'Tax-upload road witness (DR-0330, on the Way 2026-10-20)', purpose: 'Once a day and on dispatch: over the tailnet, reads the tax archive server’s /health and asks for the archive through the door with the family key, counting entries only; on a failure says where the install stands first.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:taxes', token: '127.0.0.1:8790' }],
    writes: [{ res: 'gh:incident', token: 'tax-upload-incident' }], seeds: ['ops-surface'],
  }),
  wf('lesson-builder-health.yml', {
    id: 'lesson-builder-health', name: 'Lesson-builder loop witness (DR-0669, on the Way 2026-10-20)', purpose: 'Once a day and on dispatch: over the tailnet, asks the lesson builder for its own status (the unit, the kill state, each writer and its why, the push credential); on a failure says where the install stands first.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'nas:lesson-builder', token: '--status' }],
    writes: [{ res: 'gh:incident', token: 'lesson-builder-incident' }], seeds: ['ops-surface'],
  }),
  wf('property-photos-health.yml', {
    id: 'property-photos-health', name: 'Property-photos road witness (DR-0268, on the Way 2026-10-20)', purpose: 'Once a day and on dispatch: over the tailnet, reads the photo server’s /healthz and asks which archives exist through the door with the family key, counting only; on a failure says where the install stands first.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:nas-photos', token: '127.0.0.1:8099' }],
    writes: [{ res: 'gh:incident', token: 'property-photos-incident' }], seeds: ['ops-surface'],
  }),
  wf('announce-health.yml', {
    id: 'announce-health', name: 'Announce road witness (DR-1040, on the Way 2026-10-20)', purpose: 'Once a day and on dispatch: over the tailnet, reads the phone bell relay’s /healthz (which probes ntfy and says why) and ntfy’s own health from the box, never ringing a phone; on a failure says where the install stands first.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:announce', token: '127.0.0.1:8796' }],
    writes: [{ res: 'gh:incident', token: 'announce-incident' }], seeds: ['ops-surface'],
  }),
  wf('voice-health.yml', {
    id: 'voice-health', name: 'Voice road witness (DR-0394, on the Way 2026-10-20)', purpose: 'Once a day and on dispatch: over the tailnet, reads the voice forwarder’s /health (the studio’s own answer passed through, or why it is dark) and asks one sentence through the door with the family key, passing only on real audio; on a failure says where the install stands first, each studio candidate from the NAS.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:voice', token: '127.0.0.1:8771' }],
    writes: [{ res: 'gh:incident', token: 'voice-incident' }], seeds: ['ops-surface'],
  }),
  wf('loops-health.yml', {
    id: 'loops-health', name: 'Loops witness (the services-sync clock, on the Way 2026-10-20)', purpose: 'Once a day and on dispatch: over the tailnet, reads what services-sync said of each loop’s last run and what each loop’s own ledger says (lesson-voice, lesson-parity, church-mail, family-key, agent-consumer, db-backup, choir-dates, stream-length, worship-song-harvest); judges only on what is written; on a failure says where the install stands per loop.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'nas:services', token: 'cron-services-sync.log' }, { res: 'nas:sovereign-replay', file: '.github/workflows/loops-health.yml', token: 'sovereign-replay/status.json' }],
    writes: [{ res: 'gh:incident', token: 'loops-incident' }], seeds: ['ops-surface'],
  }),
  // DR-1140: the census of our own jobs. Reads the Actions API for every
  // workflow's state and whether it has ever run, reads the enabled flags out
  // of services.json, and files ONLY the genuinely broken class -- a clock set
  // with nothing behind it -- on the rolling ledger the OpsBoard already reads.
  // DR-1147: the collision no branch-local gate can see. Reads the base ref's
  // records and every OTHER open PR's ADDED records -- the union -- and fails
  // only when a number this branch introduces is already held by a different
  // MERGED record. A race between two open PRs is reported, never failed.
  wf('dr-number-claim.yml', {
    id: 'dr-number-claim', name: 'A number claimed twice, caught before the merge (DR-1147)',
    purpose: 'On any pull request touching docs/decisions: reads the base branch\u2019s decision numbers and every other open PR\u2019s added records, then fails the check only for a number a different merged record already holds, naming both records and the renumber command. A number two open PRs both want is reported as a race, because merge order has not decided it.',
    reads: [
      { res: 'gh:pr', token: 'pulls?state=open' },
      { res: 'gh:main', token: 'ls-tree' },
    ],
    writes: [
      // The check RESULT is the real output: auto-merge reads gh:check, so a
      // failing claim check is what keeps the lane from landing the PR. The
      // comment is advice beside it, on the same sink keep-prs-current uses.
      { res: 'gh:check', token: 'exit 1' },
      { res: 'gh:pr-advice', token: 'dr-number-claim' },
    ],
    seeds: ['auto-merge'],
  }),
  wf('fleet-census.yml', {
    id: 'fleet-census', name: 'Census of our own jobs (DR-1140)',
    purpose: 'Weekly and on dispatch: counts every job in all three fleets, asks GitHub for each workflow’s state and exact run count, and keeps “never ran” apart from “nobody asked”. Files an incident only for a job nothing can fire, or a scheduled job with no run in retained history.',
    reads: [
      { res: 'gh:dispatch', token: 'workflow_dispatch' },
      { res: 'gh:actions-fleet', token: 'actions/workflows' },
    ],
    writes: [{ res: 'gh:incident', token: 'fleet-census' }],
    seeds: ['ops-surface'],
  }),
  wf('funnel-health.yml', {
    id: 'funnel-health', name: 'Public Funnel witness (on the Way 2026-10-20)', purpose: 'Once a day and on dispatch: asks each sovereign mount’s health path through the Funnel from outside and judges only on what comes back (JSON from our door, the Funnel’s own 404, or nothing); on a failure reads where the install stands over the tailnet: the box’s funnel status, the watchdog’s last lines, each door on loopback.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:funnel', token: 'poetech.tail5a2f35.ts.net' }],
    writes: [{ res: 'gh:incident', token: 'funnel-incident' }], seeds: ['ops-surface'],
  }),
  wf('nas-funnel-report.yml', {
    id: 'nas-funnel-report', name: 'The NAS reports its own Funnel (DR-1619)', purpose: 'Rung by the nas-funnel-report dispatch the NAS sends when its public road is dark (at most every 30 minutes) and when it heals: puts the box’s own Tailscale state, public probe codes, actions and funnel status on the funnel-incident ledger, so the box can be read when the tailnet key is dead and the Funnel is dark.',
    reads: [{ res: 'event:nas-funnel-report', token: 'types: [nas-funnel-report]' }],
    writes: [{ res: 'gh:incident', token: 'funnel-incident' }], seeds: ['ops-surface'],
  }),
  wf('libraries-health.yml', {
    id: 'libraries-health', name: 'Libraries road witness (DR-1121)', purpose: 'Once a day and on dispatch: over the tailnet, reads the libraries health door (Jellyfin, Audiobookshelf, the shelves) and the home-accounts loop’s last ledger; on a failure says where the install stands first.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'http:libraries', token: '127.0.0.1:8802' }, { res: 'nas:home-accounts', token: 'last-pass.json' }],
    writes: [{ res: 'gh:incident', token: 'libraries-incident' }], seeds: ['ops-surface'],
  }),
  wf('nas-health.yml', {
    id: 'nas-health', name: 'NAS health (look, never touch)', purpose: 'What the NAS is doing right now — GPU, containers, services, and the live tables’ row counts.',
    reads: [{ res: 'nas:services', token: 'systemctl' }, { res: 'db:feedback', token: 'FROM feedback' }, { res: 'db:board_tasks', token: 'FROM board_tasks' }, { res: 'nas:db-backup', token: 'backups/db/status.json' }],
    writes: [], seeds: [],
  }),
  wf('nas-agent-arm.yml', {
    id: 'nas-agent-arm', name: 'Arm the NAS agent', purpose: 'Runs the agent consumer once from this checkout and proves it serves the database the app reads (DR-0622: it no longer carries a credential).',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'nas:agent-credential', token: 'agent' }], seeds: ['agent-consumer'],
  }),
  wf('nas-email-door.yml', {
    id: 'nas-email-door', name: 'Email door (sign-in mail from our own stack)', purpose: 'Wires the sovereign stack’s mail sender from the one secret only Darrell mints.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'nas:smtp', token: 'SMTP' }], seeds: ['supabase'],
  }),
  wf('nas-claude-login.yml', {
    id: 'nas-claude-login', name: 'Sign the Claude CLI in on the NAS (remote hands)',
    purpose: 'Drives the CLI sign-in on the NAS under a pseudo-terminal from the runner, so the lesson builder’s primary writer is ready; only the sign-in URL and the one-time code pass through (DR-0669 writer; Darrell 2026-10-01 "You do it... cli... ssh").',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'nas:claude-signin', token: 'claude_login.py' }], seeds: ['lesson-builder'],
  }),
  wf('nas-user-rescue.yml', {
    id: 'nas-user-rescue', name: 'Get a locked-out family member back in', purpose: 'Clears a PIN or resets a password on the live stack, by dispatch.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'auth:users', token: 'reset_password.sh' }], seeds: ['supabase'],
  }),
  wf('nas-storage-sync.yml', {
    id: 'nas-storage-sync', name: 'Storage copy (retired → live)', purpose: 'Copies the files the repoint left behind to the live storage.',
    reads: [{ res: 'hosted:db', token: 'hosted' }], writes: [{ res: 'nas:storage', token: 'storage_sync.py' }], seeds: ['supabase'],
  }),
  wf('arm-voice-studio.yml', {
    id: 'arm-voice-studio', name: 'Arm the voice studio (the 4070 tower)', purpose: 'Starts the sovereign reading-voice studio on the GPU tower.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'tower:voice-studio', token: 'voice' }], seeds: ['voice-transport'],
  }),
  wf('enable-auth-hook.yml', {
    id: 'enable-auth-hook', name: 'Enable the renter-portal auth hook', purpose: 'Turns on the access-token hook the renter portal signs in with.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'auth:hook', token: 'hook' }], seeds: [],
  }),
  wf('push-vapid-keys.yml', {
    id: 'push-vapid-keys', name: 'Push keys (VAPID)', purpose: 'Mints and installs the push signing keys with no hand on the private key.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'cf:push-env', token: 'VAPID' }], seeds: ['push-send'],
  }),
  wf('academy-square-connect.yml', {
    id: 'academy-square-connect', name: 'Academy Square connection', purpose: "Turns the owner's one Square token into the checkout settings and webhook: sandbox proves test mode; live-closed readies real payments and leaves the checkout shut.",
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'cf:academy-square-env', token: 'wrangler' }], seeds: ['academy-checkout'],
  }),
  wf('academy-journey.yml', {
    id: 'academy-journey', name: 'Academy customer journey proof', purpose: "Buys in Square's sandbox and walks a practice student to a certificate and a refund on a throwaway server, and reads the live Academy from outside.",
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'gh:step-summary', token: 'GITHUB_STEP_SUMMARY' }], seeds: [],
    ends: 'A red run stops the launch until it is fixed; a green run is the evidence the launch decision reads.',
  }),
  wf('tlc-square-sandbox.yml', {
    id: 'tlc-square-sandbox', name: 'TLC Square sandbox test payments', purpose: "Proves TLC's test payments in Square's sandbox and turns test mode on for the office.",
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'cf:tlc-square-env', token: 'wrangler' }], seeds: ['tlc-pay'],
  }),
  wf('push-sender-credentials.yml', {
    id: 'push-sender-credentials', name: 'Push sender credentials', purpose: 'Installs the database credentials the push sender needs.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'cf:push-env', token: 'SUPABASE_SERVICE_KEY' }], seeds: ['push-send'],
  }),
  // THE BELL'S BEARER (DR-1159). The witness rings through ops-announce with
  // the repository secret; the relay reads the same bearer from its own file
  // on the NAS. When they drift, this runner walks the tailnet, reads the
  // file, installs the secret with the NAS's own GitHub token, reads it back
  // by date and rings once: the Way a NAS-held value comes to the lane.
  wf('announce-bearer-sync.yml', {
    id: 'announce-bearer-sync', name: "The bell's bearer comes to the lane by the runner (DR-1159)",
    purpose: "Reads the announce bearer and the NAS's own GitHub token from the NAS over the tailnet, installs the bearer as the repository secret the witness rings with, reads it back by date, and rings once as proof.",
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'nas:storage', token: 'announce-token.txt' }],
    writes: [{ res: 'gh:secret', token: 'VITE_N8N_BEARER' }, { res: 'http:announce', token: 'ops-announce' }],
    seeds: ['site-health'],
  }),
  app('app/functions/api/church-site.js', {
    id: 'church-site-relay', name: 'The church’s website, read for the app (church-site)',
    purpose: 'Reads the church’s own pages for the home page and its flyers, and leaves out every flyer the church deleted from its calendar (DR-2641).',
    reads: [{ res: 'db:calendar_refused', file: 'app/functions/api/church-site.js', token: 'calendar_refused_pictures' }],
    writes: [],
    seeds: [],
    ends: 'A person sees the church’s flyers on the home page; nothing is kept.',
  }),
  app('app/functions/api/rental-alert.js', {
    id: 'rental-alert', name: 'Someone applied: the owners\u2019 and managers\u2019 phones ring (DR-2278)', purpose: 'Asks the database who may read one new application, or a message at a home or to the team (DR-2400), and rings their phones once; the words never carry the message or a person.',
    reads: [{ res: 'cf:push-env', token: 'VAPID_PUBLIC_KEY' }, { res: 'db:push_subscriptions', token: 'push_subscriptions' }, { res: 'db:rental_applications', token: 'landlord_alert_for' }, { res: 'db:tenant_messages', token: 'phones_to_ring' }, { res: 'db:application_messages', token: 'application_talk_to_ring' }, { res: 'db:home_question_messages', token: 'question_to_ring' }],
    writes: [{ res: 'push:phone', token: 'fanOut' }],
    seeds: [],
  }),
  app('app/src/modules/properties/application-review-cloud.js', {
    id: 'application-calls', name: 'Calls about an applicant (DR-2283)', purpose: 'Every call to a landlord, reference or employer, and every tax record looked up, kept as its own row beside what the applicant wrote.',
    reads: [{ res: 'db:application_calls', token: "from('application_calls')" }],
    writes: [{ res: 'db:application_calls', token: "rpc('record_application_call'" }],
    seeds: [],
  }),
  app('app/src/modules/properties/application-record.js', {
    id: 'application-record', name: 'What is kept about an application, and deleting one (DR-2392)', purpose: 'Every decision with who and why, and the owner\u2019s way to delete an application for good.',
    reads: [{ res: 'db:application_marks', token: "from('application_marks')" }, { res: 'db:application_deletions', file: 'infra/supabase/migrations-auto/0402-an-application-can-be-deleted-for-good.sql', token: 'FROM application_deletions' }],
    writes: [{ res: 'db:application_marks', file: 'infra/supabase/migrations-auto/0402-an-application-can-be-deleted-for-good.sql', token: 'INSERT INTO application_marks' }, { res: 'db:application_deletions', token: "rpc('delete_application'" }, { res: 'db:rental_applications', token: "rpc('delete_application'" }],
    ends: 'The landlord reads it on the application, or the application is gone.',
  }),
  app('app/src/modules/properties/application-papers.js', {
    id: 'application-papers', name: 'Pay stubs and papers with an application (DR-2281)', purpose: 'An applicant sends pay stubs and letters by their application\u2019s own id; whoever may read the application opens them.',
    reads: [{ res: 'db:application_documents', token: "from('application_documents')" }],
    writes: [{ res: 'db:application_documents', token: "rpc('send_application_document'" }],
    seeds: [],
  }),
  app('app/src/modules/properties/respect.js', {
    id: 'how-we-talk', name: 'How everyone talks to each other (DR-2295)', purpose: 'Either side marks a message that was not respectful; the owner reads it, with what came before it, by person.',
    reads: [{ res: 'db:message_marks', token: "from('message_marks')" }, { res: 'db:tenant_messages', token: "from('tenant_messages')" }],
    writes: [
      { res: 'db:message_marks', token: "rpc('write_message_mark'" },
      { res: 'db:tenant_messages', file: 'app/src/modules/properties/cloud.js', token: "from('tenant_messages')" }, // the thread itself (postMessage)
    ],
    seeds: [],
  }),
  app('app/src/modules/properties/every-property-cloud.js', {
    id: 'every-property', name: 'Every property at once (DR-2310)', purpose: 'One message as a private copy in each home, talk among the people who run the properties, and the reminders the app sends by itself.',
    reads: [
      { res: 'db:property_team_messages', token: "from('property_team_messages')" },
      { res: 'db:property_reminder_rules', token: "from('property_reminder_rules')" },
      { res: 'db:property_reminder_log', token: "from('property_reminder_log')" },
    ],
    writes: [
      { res: 'db:tenant_messages', token: "'tell_everyone'" },
      { res: 'db:property_team_messages', token: "'tell_the_team'" },
      { res: 'db:property_reminder_rules', token: "'save_reminder'" },
      { res: 'db:property_reminder_log', token: "'run_property_reminders'" },
    ],
    seeds: ['how-we-talk'],
  }),
  app('app/src/modules/properties/inbox-cloud.js', {
    id: 'one-shared-inbox', name: 'Inbox and sent, and who texted whom (DR-2487)', purpose: 'What came in and went out for the rentals in one place, a list of texts that says who sent each one and when, and an owner\u2019s choice of who sees it and since when.',
    reads: [
      { res: 'db:tenant_messages', token: "from('tenant_messages')" },
      { res: 'db:property_texts', token: "'texts_and_who_sent_them'" },
      { res: 'db:property_inbox_access', token: "'who_sees_the_inbox'" },
    ],
    writes: [
      { res: 'db:property_texts', token: "'start_texting'" },
      { res: 'db:property_inbox_access', token: "'let_them_see'" },
    ],
    seeds: [], ends: 'The owners see who was texted and by whom, and each person sees what was chosen for them.',
  }),
  app('app/src/components/TenantsWaiting.jsx', {
    id: 'a-tenant-waits', name: 'A tenant is waiting for an answer (DR-2705)', purpose: 'Each home where the tenant had the last word, at the top of every page and in the bell, until somebody answers or says it needs none.',
    reads: [
      { res: 'db:tenant_messages', file: 'app/src/lib/arrivals-watch.js', token: "'tenants_waiting'" },
      { res: 'db:tenant_message_settled', file: 'app/src/lib/arrivals-watch.js', token: "'tenants_waiting'" },
    ],
    writes: [{ res: 'db:tenant_message_settled', token: "'tenant_needs_no_answer'" }],
    seeds: [], ends: 'Whoever hears that home answers, and it clears for everybody.',
  }),
  app('app/src/modules/properties/worker-info.js', {
    id: 'worker-info', name: 'What we need from a 1099 worker (DR-2491)', purpose: 'A worker, or an owner for them, writes what work they do, when they can come, who to call and how they are paid; the owner sees what is still to get.',
    reads: [{ res: 'db:worker_details', token: "'worker_info'" }],
    writes: [{ res: 'db:worker_details', token: "'save_worker_info'" }],
    seeds: [], ends: 'The owner reads what is ready beside each person.',
  }),
  app('app/src/modules/properties/owner-deletes.js', {
    id: 'owner-deletes', name: 'Only an owner deletes or puts out (DR-2396)', purpose: 'An owner deletes a tenant for good, and reads who was put out or deleted, by whom and when.',
    reads: [{ res: 'db:put_out_log', token: "from('put_out_log')" }],
    writes: [{ res: 'db:rental_tenancies', token: "rpc('delete_tenant'" }, { res: 'db:put_out_log', file: 'infra/supabase/migrations-auto/0405-only-an-owner-deletes-or-puts-out.sql', token: 'INSERT INTO put_out_log' }],
    seeds: [],
    ends: 'the log is where it ends: the owners read it, and nothing acts on it',
  }),
  app('app/src/modules/properties/bring-records-cloud.js', {
    id: 'bring-records', name: 'A landlord brings in their records (DR-2316)', purpose: 'A spreadsheet the landlord already keeps becomes homes, tenants, payments and repairs, all in one step, and can be taken back out.',
    reads: [
      { res: 'db:record_imports', token: "from('record_imports')" },
      { res: 'db:record_import_rows', token: "'undo_landlord_import'" }, // what a file made, read to take it back out
    ],
    writes: [
      { res: 'db:record_imports', token: "'import_landlord_records'" },
      { res: 'db:record_import_rows', token: "'import_landlord_records'" },
      { res: 'db:rentals', token: "'import_landlord_records'" },
      { res: 'db:rental_tenancies', token: "'import_landlord_records'" },
      { res: 'db:rent_records', token: "'import_landlord_records'" },
      { res: 'db:tenant_maintenance_requests', token: "'import_landlord_records'" },
    ],
    seeds: [],
    ends: 'Read by every page of the home it lands on; the list of files, and taking one back out, are on the page itself.',
  }),
  app('app/src/modules/properties/sign-form.js', {
    id: 'form-signatures', name: 'A yes on a form is a signature (DR-2318)', purpose: 'Each form a person sends is kept as they signed it: the words, an exact copy, the name and the clock.',
    reads: [{ res: 'db:form_signatures', token: "from('form_signatures')" }],
    writes: [{ res: 'db:form_signatures', token: '_signed`' }],
    seeds: [],
    ends: "Read on the application, the tenant's home and the job it belongs to; saved or printed from there. Nobody edits or deletes one.",
  }),
  app('app/src/modules/properties/application-news.js', {
    id: 'application-news', name: 'An applicant is told, and we see what they know (DR-2319)', purpose: "The applicant's phone is told when the application moves, and the landlord sees when their page was last opened and what it said.",
    reads: [
      { res: 'db:application_looks', token: "'what_they_know'" },
      { res: 'db:application_phones', token: "'what_they_know'" },
    ],
    writes: [
      { res: 'db:application_looks', token: "'i_looked_at_my_application'" },
      { res: 'db:application_phones', token: "'tell_this_phone'" },
    ],
    seeds: [],
    ends: 'One line on the application, and one alert to the phone that asked, sent by /api/rental-alert.',
  }),
  app('app/src/modules/properties/application-talk-cloud.js', {
    id: 'application-talk', name: 'An applicant and us talk before anybody moves in (DR-2578)', purpose: 'What an applicant and the family or their manager say about one application. No account: the number they applied with opens it.',
    reads: [{ res: 'db:application_messages', token: "'my_application_talk'" }, { res: 'db:application_tries', file: 'infra/supabase/migrations-auto/0463-an-applicant-and-us-can-talk.sql', token: 'FROM application_tries' }],
    writes: [{ res: 'db:application_messages', token: "'say_on_my_application'" }, { res: 'db:application_tries', file: 'infra/supabase/migrations-auto/0463-an-applicant-and-us-can-talk.sql', token: 'INSERT INTO application_tries' }],
    seeds: ['rental-alert'],
  }),
  app('app/src/modules/properties/home-question-cloud.js', {
    id: 'home-question', name: 'Somebody asks about a home before they apply (DR-2582)', purpose: 'A question about a listed home and our answer. No account: a name and a cell number, and a daily limit.',
    reads: [{ res: 'db:home_question_messages', token: "'my_question'" }, { res: 'db:home_questions', token: "'home_questions'" }, { res: 'db:home_question_tries', file: 'infra/supabase/migrations-auto/0464-a-question-before-they-apply.sql', token: 'FROM home_question_tries' }, { res: 'db:home_question_phones', file: 'infra/supabase/migrations-auto/0464-a-question-before-they-apply.sql', token: 'JOIN home_question_phones' }],
    writes: [{ res: 'db:home_question_messages', token: "'say_on_my_question'" }, { res: 'db:home_questions', token: "'ask_about_a_home'" }, { res: 'db:home_question_tries', file: 'infra/supabase/migrations-auto/0464-a-question-before-they-apply.sql', token: 'INSERT INTO home_question_tries' }, { res: 'db:home_question_phones', token: "'tell_this_phone_of_an_answer'" }],
    seeds: ['rental-alert'],
  }),
  app('app/src/modules/properties/online-rent.js', {
    id: 'online-rent', name: 'Rent paid in the app, every step kept (DR-2321)', purpose: "A tenant pays on the processor's page; each step comes back signed and is kept, and a payment that really landed becomes the rent record.",
    reads: [
      { res: 'db:online_rent', token: "from('online_rent')" },
      { res: 'db:online_rent_steps', token: 'online_rent_steps(*)' },
      { res: 'db:rent_payee', token: "'rent_pay_here'" },
    ],
    writes: [
      { res: 'db:online_rent', file: 'app/functions/api/rent-checkout.js', token: "'open_online_rent'" },
      { res: 'db:online_rent_steps', file: 'app/functions/api/stripe-webhook.js', token: "'online_rent_step'" },
      { res: 'db:rent_records', file: 'app/functions/api/stripe-webhook.js', token: "'online_rent_step'" },
      { res: 'db:rent_payee', token: "'set_pay_here'" },
    ],
    seeds: ['rent-pay'],
    ends: 'Read by the tenant and the family on the Rent tab, saved as a file from there; the rent itself goes on to the books as every confirmed payment does.',
  }),
  app('app/src/modules/properties/worker-year.js', {
    id: 'worker-year', name: 'What each worker was paid this year, for their taxes and ours (DR-2317)', purpose: "Pay for jobs and other pay become one total a worker and the owner both read, with what the tax rule asks of each.",
    reads: [
      { res: 'db:work_order_crew', token: "'worker_year'" },
      { res: 'db:worker_payments', token: "'worker_year'" },
      { res: 'db:worker_tax', token: "'worker_year'" },
    ],
    writes: [
      { res: 'db:worker_payments', token: "'write_worker_payment'" },
      { res: 'db:work_order_crew', token: "'correct_worker_payment'" },
      { res: 'db:worker_tax', token: "'set_worker_tax'" },
    ],
    seeds: [],
    ends: "The worker's own card, the owner's list and its file for the tax preparer; the pay itself goes on to the books by unposted_job_pay.",
  }),
  app('app/src/modules/properties/manager-homes-cloud.js', {
    id: 'manager-homes', name: "A manager's homes, and who opened what (DR-2315)", purpose: 'The owner chooses which homes a manager has and when; opening one writes who, when and why.',
    reads: [
      { res: 'db:manager_homes', token: "from('manager_homes')" },
      { res: 'db:home_openings', file: 'app/src/modules/properties/team-activity-cloud.js', token: "from('home_openings')" },
    ],
    writes: [
      { res: 'db:manager_homes', token: "'set_manager_homes'" },
      { res: 'db:home_openings', token: "'open_home'" },
    ],
    seeds: [],
    ends: 'Read by the owners in What your team did, under People.',
  }),
  app('app/src/modules/properties/past-application-cloud.js', {
    id: 'past-applications', name: 'A past application is the landlord\u2019s to open (DR-2324)', purpose: 'A manager reads the history; one opens while that person\u2019s new application is being decided, or when the landlord gives them all; each opening is written down.',
    reads: [
      { res: 'db:past_application_access', token: "from('past_application_access')" },
      { res: 'db:past_application_openings', token: "from('past_application_openings')" },
    ],
    writes: [
      { res: 'db:past_application_access', token: "'give_past_applications'" },
      { res: 'db:past_application_openings', token: "'open_past_application'" },
    ],
    seeds: [],
    ends: 'The landlord reads who opened one, when and why, on the application itself.',
  }),
  app('app/src/modules/properties/job-crew.js', {
    id: 'job-crew', name: 'A job and its crew (DR-2293, DR-2294)', purpose: 'Whoever runs a job puts people on it, chooses what each sees, reads their answers, takes them off, and tells the tenant one update with a day.',
    reads: [{ res: 'db:work_order_crew', token: "from('work_order_crew')" }, { res: 'db:job_facts', token: "'read_job_facts'" }],
    writes: [{ res: 'db:work_order_crew', token: "'add_to_job'" }, { res: 'db:job_facts', token: "'save_job_facts'" }],
    seeds: [],
    ends: 'What was paid goes to the family ledger through the books\' own writer (job-pay-reaches-the-books.test.jsx); the rest is read on the Work board by whoever runs the job.',
  }),
  app('app/src/lib/work-given.js', {
    id: 'work-given', name: 'A job, the people on it, and the days (DR-2656)', purpose: 'Whoever runs a job gives it to as many people as they want with a word and a day; each worker reads it on their list, gives the day they expect or asks for more time, and says when their part is done.',
    reads: [{ res: 'db:work_given', token: "from('work_given')" }, { res: 'db:work_given', token: "'my_work'" }],
    writes: [{ res: 'db:work_given', token: "'give_work'" }, { res: 'db:work_given', token: "'answer_work'" }],
    seeds: [],
    ends: 'The days are on the one calendar for the office and the worker (calendar_things), and the answer is read on the work order itself by whoever runs the job.',
  }),
  app('app/src/lib/lesson-days.js', {
    id: 'lesson-days', name: 'A lesson every day (DR-2655)', purpose: 'The family sees each day a child did or did not do a lesson, what is owed, and what was paid or given as grace or mercy.',
    reads: [{ res: 'db:lesson_day_people', token: "'family_lesson_days'" }, { res: 'db:lesson_day_settled', token: "'family_lesson_days'" }, { res: 'db:lesson_day_seen', token: "'family_lesson_days'" }],
    writes: [{ res: 'db:lesson_day_people', token: "'family_lesson_days_set'" }, { res: 'db:lesson_day_settled', token: "'family_lesson_days_settle'" }, { res: 'db:lesson_day_seen', token: "'family_lesson_days_say'" }],
    seeds: [],
    ends: 'The family reads the balance on the PoeTech home and at the top of Learn; money changes hands in person, never in the app.',
  }),
  app('app/src/modules/properties/doc-reading.js', {
    id: 'document-reading', name: 'Every opening of a paper (DR-2275)', purpose: 'Keeps a row each time a tenant or the family opens a paper, and how far they read; a tenant\u2019s signature rests on one.',
    reads: [{ res: 'db:property_document_reads', token: "from('property_document_reads')" }],
    writes: [{ res: 'db:property_document_reads', token: "rpc('property_document_opened'" }],
    seeds: [],
  }),
  app('app/functions/api/push-send.js', {
    id: 'push-send', name: 'Push sender (buzzes a phone)', purpose: 'Sends a notification to the devices that asked for it.',
    reads: [{ res: 'cf:push-env', token: 'VAPID_PUBLIC_KEY' }, { res: 'db:push_subscriptions', token: 'push_subscriptions' }, { res: 'http:push-send', token: 'fault' }],
    writes: [{ res: 'push:phone', token: 'endpoint' }],
    seeds: [],
  }),
  app('app/src/lib/push-subscribe.js', {
    id: 'push-subscribe', name: 'Notifications on (this device)', purpose: 'A device asks to be told.',
    writes: [{ res: 'db:push_subscriptions', token: 'push_subscriptions' }],
    seeds: ['push-send'],
  }),
  wf('poetech-plus-keys.yml', {
    id: 'poetech-plus-keys', name: "PoeTech+ keys: one value of his becomes the checkout (DR-1432)",
    purpose: "From Darrell's Stripe secret key alone, makes the $39/month Price, the webhook and the cancel portal, installs the Pages secrets, redeploys and proves the live site offers PoeTech+.",
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }, { res: 'gh:secret', token: 'STRIPE_SECRET_KEY' }],
    writes: [{ res: 'cf:stripe-env', token: 'STRIPE_TIER_PRICES' }],
    seeds: ['poetech-plus-webhook'],
  }),
  app('app/functions/api/stripe-webhook.js', {
    id: 'poetech-plus-webhook', name: 'A PoeTech+ purchase lands on the buyer (DR-1432)', purpose: "Stripe's verified events write the money once to the books and the paid tier, renewal or cancellation to the buyer's own row; a paid book is handed to its buyer and a paid workshop seat is held in their name (DR-1448).",
    reads: [{ res: 'http:stripe-webhook', token: 'stripe-signature' }, { res: 'cf:stripe-env', token: 'STRIPE_WEBHOOK_SECRET' }],
    writes: [
      { res: 'db:member_subscriptions', token: 'member_subscriptions' },
      { res: 'db:book_entitlements', token: 'grant_book_entitlement' },
      { res: 'db:workshop_registrations', token: 'workshop_registrations' },
    ],
    seeds: ['poetech-plus-tier', 'workshop-seats', 'book-owned-everywhere'],
  }),
  // One teaching, three ways to hold it (DR-1448): the store's workshop shelf
  // reads the seats the house opened and the seat a person holds; the
  // checkout function reads the event row's own price before Stripe is asked.
  app('app/src/lib/book-entitlements-cloud.js', {
    id: 'book-owned-everywhere', name: 'A bought book is owned on every device (DR-1448)', purpose: "The store reads the buyer's own entitlement rows, so a book the webhook handed them on one device is theirs on the next.",
    reads: [{ res: 'db:book_entitlements', token: 'book_entitlements' }],
    writes: [],
    seeds: [],
  }),
  // The sovereign storefront (DR-1449): what the server says can be bought,
  // and the book handed over the moment Stripe sends the buyer back.
  app('app/functions/api/deliver.js', {
    id: 'instant-delivery', name: 'The book is delivered on return from Stripe (DR-1449)', purpose: 'Asks Stripe what a paid checkout session bought (our seam only) and tells the app the product ids granted; the app builds the EPUB itself.',
    reads: [{ res: 'http:checkout', token: 'checkout/sessions' }, { res: 'cf:stripe-env', token: 'STRIPE_SECRET_KEY' }],
    writes: [{ res: 'http:deliver', token: 'json({ ok: true' }],
    seeds: [],
  }),
  app('app/src/lib/instant-delivery.js', {
    id: 'store-delivery', name: 'The store hands over the book on arrival (DR-1449)', purpose: "Reads Stripe's return, asks /api/deliver, grants the device entitlement and offers the downloads.",
    reads: [{ res: 'http:deliver', token: '/api/deliver' }],
    writes: [{ res: 'local:book-entitlements', token: 'grantBookEntitlement' }],
    seeds: [],
  }),
  app('app/src/lib/store-catalog.js', {
    id: 'storefront', name: 'The public storefront reads what can really be bought (DR-1449)', purpose: "One list of books, bundles, courses, open workshops and the membership; what is buyable is GET /api/checkout's answer, never a build flag.",
    reads: [{ res: 'http:checkout', token: '/api/checkout' }, { res: 'db:workshop_events', file: 'app/src/components/Storefront.jsx', token: 'listOpenWorkshops' }],
    writes: [],
    seeds: [],
  }),
  // Square joins the seam (DR-1451): the same request becomes a Square
  // payment link; Square's verified webhook writes the same rows.
  app('app/functions/api/square-webhook.js', {
    id: 'square-webhook', name: "A Square payment lands on the buyer (DR-1451)", purpose: "Square's signed payment event is looked up by its order; only an order our checkout made writes the money once to the books, the book to its buyer or the seat in their name.",
    reads: [{ res: 'http:square-webhook', token: 'x-square-hmacsha256-signature' }, { res: 'cf:square-env', token: 'SQUARE_WEBHOOK_SIGNATURE_KEY' }],
    writes: [
      { res: 'db:book_entitlements', token: 'grant_book_entitlement' },
      { res: 'db:workshop_registrations', token: 'workshop_registrations' },
    ],
    seeds: ['workshop-seats', 'book-owned-everywhere'],
  }),
  app('app/functions/api/tlc-pay.js', {
    id: 'tlc-pay', name: 'The TLC office takes a test payment (DR-2485)', purpose: 'An office owner or admin opens a $1.00 sandbox checkout, reads the results and refunds. No live mode.',
    reads: [{ res: 'cf:tlc-square-env', token: 'TLC_SQUARE_ACCESS_TOKEN' }, { res: 'db:instance_members', token: 'my_office_instance_role' }],
    writes: [{ res: 'http:square-sandbox', token: 'createLink' }],
    ends: 'A test payment is practice money: it stops at the office\u2019s Revenue view and is never posted anywhere (DR-2485).',
  }),
  app('app/functions/api/academy-checkout.js', {
    id: 'academy-checkout', name: 'An Academy course is bought (DR-2469)', purpose: 'A signed-in student names a course; the server takes the price from the database, records the order and returns a Square payment address. Closed unless switched on.',
    reads: [{ res: 'cf:academy-square-env', token: 'ACADEMY_SQUARE_ACCESS_TOKEN' }, { res: 'db:academy_products', token: 'academy_products' }, { res: 'db:academy_entitlements', token: 'academy_entitlements' }, { res: 'db:academy_customers', token: 'verified_email' }],
    writes: [{ res: 'db:academy_orders', token: 'academy_orders' }],
    seeds: ['academy-square-webhook'],
  }),
  app('app/functions/api/academy-square-webhook.js', {
    id: 'academy-square-webhook', name: 'A paid Academy order opens the course (DR-2469)', purpose: "Square's signed word marks the order paid and grants the course once; a full refund takes it back.",
    reads: [{ res: 'cf:academy-square-env', token: 'ACADEMY_SQUARE_WEBHOOK_SIGNATURE_KEY' }, { res: 'db:academy_orders', token: 'academy_fulfil_order' }],
    writes: [{ res: 'db:academy_orders', token: 'academy_fulfil_order' }, { res: 'db:academy_entitlements', token: 'academy_refund_order' }],
    seeds: ['academy-sales'],
  }),
  app('app/src/modules/academy/admin.js', {
    id: 'academy-sales', name: 'An administrator sees what was sold', purpose: 'The administration page counts paid, unrefunded Academy orders and their total.',
    reads: [{ res: 'db:academy_orders', token: 'academy_orders' }, { res: 'db:academy_downloads', token: 'academy_downloads' }],
    writes: [],
    seeds: [],
    ends: 'The steward sees the sales figures and what the refund terms give; nothing further follows.',
  }),
  app('app/functions/api/academy-verify-email.js', {
    id: 'academy-verify-email', name: 'A student proves their email address (DR-2511)', purpose: 'Mails a signed link and records the proved address; checkout asks for it before a first purchase.',
    reads: [{ res: 'db:academy_customers', token: 'academy_customers' }],
    writes: [{ res: 'db:academy_customers', token: 'verified_email' }],
    seeds: ['academy-checkout'],
  }),
  app('app/src/modules/academy/AdminStore.jsx', {
    id: 'academy-store', name: 'The steward adds download files and ships orders', purpose: 'Puts products on sale, uploads the files buyers receive and marks printed books shipped.',
    reads: [{ res: 'db:academy_orders', token: 'loadStore' }], writes: [], seeds: [],
    ends: 'A buyer downloads what was uploaded; a shipped book is marked.',
  }),
  app('infra/supabase/migrations-auto/0426-academy-product-files.sql', {
    id: 'academy-product-files', name: 'Only a holder reads a product file', purpose: 'Download files are listed and opened only by someone who holds the product.',
    reads: [{ res: 'db:academy_product_files', token: 'public.academy_product_files' }],
    writes: [{ res: 'db:academy_product_files', token: 'ALTER TABLE public.academy_product_files' }],
    seeds: [], ends: 'The storage rules answer each download.',
  }),
  app('infra/supabase/migrations-auto/0444-academy-launch-rules.sql', {
    id: 'academy-launch-rules', name: 'A download is recorded before the file opens (DR-2511)', purpose: 'Holds each taken file against its buyer, for the refund terms, and holds the proved email address.',
    reads: [{ res: 'db:academy_product_files', token: 'academy_product_files' }],
    writes: [{ res: 'db:academy_downloads', token: 'public.academy_downloads' }],
    seeds: ['academy-sales'],
  }),
  app('app/functions/_lib/square.js', {
    id: 'square-link', name: 'The checkout becomes a Square payment link (DR-1451)', purpose: "Turns the seam's request into a Square order with the same metadata the Stripe session carries, at the catalog's price; sets the return to carry the order id.",
    reads: [{ res: 'cf:square-env', token: 'SQUARE_ACCESS_TOKEN' }],
    writes: [{ res: 'http:square-link', token: 'online-checkout/payment-links' }],
    seeds: [],
  }),
  app('app/src/lib/book-reviews.js', {
    id: 'book-reviews', name: 'A book is reviewed by those who hold it (DR-1449)', purpose: 'A holder leaves one rating and a line; the shelf shows the count and average to anyone through a numbers-only function.',
    reads: [{ res: 'db:book_conversations', token: 'book_review_summary' }],
    writes: [{ res: 'local:book-reviews', token: 'saveReviews' }],
    seeds: [],
  }),
  app('app/src/lib/workshops.js', {
    id: 'workshop-seats', name: 'A workshop seat is bought in the store (DR-1448)', purpose: 'The Governor opens a workshop from the store panel (owner-scoped RLS); the store shows the open ones with date, place, price and seats left; a signed-in person takes a seat through the checkout; their held seat shows on their own row.',
    reads: [{ res: 'db:workshop_events', token: 'workshop_events' }, { res: 'db:workshop_registrations', token: 'workshop_registrations' }],
    writes: [{ res: 'db:workshop_events', token: "from('workshop_events').insert" }, { res: 'http:checkout', token: '/api/checkout' }],
    seeds: ['workshop-seat-price'],
  }),
  app('app/functions/api/checkout.js', {
    id: 'workshop-seat-price', name: "The seat's price is the event row's (DR-1448)", purpose: 'Before a seat reaches Stripe the server reads the open event and its seats left itself; the client never names a price.',
    reads: [{ res: 'db:workshop_events', token: 'workshop_events' }],
    writes: [{ res: 'http:checkout', token: 'checkout/sessions' }],
    seeds: [],
  }),
  app('app/src/lib/poetech-plus.js', {
    id: 'poetech-plus-tier', name: 'PoeTech+ is yours (the app reads your row)', purpose: "On sign-in the app's tier follows the person's own paid row; the buy and manage buttons start Stripe's own pages.",
    reads: [{ res: 'db:member_subscriptions', token: 'member_subscriptions' }],
    writes: [{ res: 'http:checkout', token: '/api/checkout' }],
    seeds: [],
  }),
  app('app/src/lib/door-feedback-sync.js', {
    id: 'door-feedback', name: 'A door’s own feedback + fault reports', purpose: 'A customer says a door is broken; a door that breaks reports itself; the office works each one.',
    writes: [
      { res: 'db:door_feedback', token: 'door_feedback_submit' },
      { res: 'db:push_outbox', file: 'infra/supabase/migrations-auto/0220-a-new-door-fault-enqueues-an-office-push-the-outbox.sql', token: 'INSERT INTO public.push_outbox' },
    ],
    reads: [{ res: 'db:door_feedback', token: "from('door_feedback')" }],
    seeds: ['push-outbox-drain'],
  }),
  // Work on a door (DR-0897): filed on the door itself when no tenancy holds it
  // (a vacant unit, a short stay, the family's own home), read back as the
  // door's open work, documented by the worker, noted on dispatch.
  app('app/src/modules/properties/cloud.js', {
    id: 'door-work-orders', name: 'Work on a door (Poe Properties Work board)', purpose: 'The landlord, a manager or the 1099 worker walking a door files what is wrong; the worker documents it fixed or not; every dispatch leaves a note on the door.',
    writes: [
      { res: 'db:tenant_maintenance_requests', token: "from('tenant_maintenance_requests')\n      .insert" },
      { res: 'db:request_documentation', token: "from('request_documentation').insert" },
      { res: 'db:tenancy_notes', token: "from('tenancy_notes').insert" },
    ],
    reads: [
      { res: 'db:tenant_maintenance_requests', token: "scoped(client.from('tenant_maintenance_requests')" },
      { res: 'db:request_documentation', token: "from('request_documentation').select" },
      { res: 'db:tenancy_notes', token: "scoped(client.from('tenancy_notes')" },
    ],
  }),
  // The guest card (DR-0898): the family opens a door's card; a guest with no
  // account reports through it onto that door's Work board; the office is told.
  app('app/src/modules/properties/GuestReport.jsx', {
    id: 'door-guest-card', name: 'Guest card (report a problem, no account)', purpose: 'A guest in a short stay scans the card inside the door and says what is wrong; it lands on that door\u2019s Work board and the office is told.',
    writes: [
      { res: 'db:door_guest_links', file: 'app/src/modules/properties/cloud.js', token: "rpc('door_guest_link_open'" },
      { res: 'db:tenant_maintenance_requests', file: 'infra/supabase/migrations-auto/0261-a-guest-reports-a-problem-from-inside-the-door.sql', token: 'INSERT INTO tenant_maintenance_requests' },
      { res: 'db:push_outbox', file: 'infra/supabase/migrations-auto/0261-a-guest-reports-a-problem-from-inside-the-door.sql', token: 'INSERT INTO public.push_outbox' },
    ],
    reads: [
      { res: 'db:door_guest_links', file: 'app/src/modules/properties/cloud.js', token: "from('door_guest_links')" },
    ],
    seeds: ['door-work-orders', 'push-outbox-drain'],
  }),
  // "I'm paying" (DR-0899): the family writes how it is paid; the tenant reads
  // it for their door and records the payment (full or part, with the promise)
  // before being handed off; every change to rent and work keeps its instant.
  app('app/src/modules/properties/RentPay.jsx', {
    id: 'rent-pay', name: "I'm paying (rent hand-off and part payments)", purpose: 'The tenant records a payment, full or part with the promised date, then is handed to Cash App, Venmo, Zelle, cash, a bank deposit or a check; the family confirms when it lands.',
    writes: [
      { res: 'db:rent_payee', file: 'app/src/modules/properties/cloud.js', token: "from('rent_payee').upsert" },
      { res: 'db:rent_records', file: 'app/src/modules/properties/cloud.js', token: "from('rent_records').insert" },
    ],
    reads: [
      { res: 'db:rent_payee', file: 'app/src/modules/properties/cloud.js', token: "rpc('rent_payee_for_tenancy'" },
    ],
    seeds: ['record-clock'],
  }),
  app('app/src/modules/properties/RentBill.jsx', {
    id: 'rent-bill', name: 'One month of rent, line by line, with its late fee',
    purpose: 'Rent, the late fee after the 5th, what was paid and what is owed, worked out in one place for us and the tenant; the owner sets or forgives the fee (DR-2662).',
    reads: [
      { res: 'db:rental_tenancies', file: 'app/src/modules/properties/rent-bill.js', token: "'rent_bill'" },
      { res: 'db:rent_records', file: 'app/src/modules/properties/rent-bill.js', token: "'rent_bill'" },
      { res: 'db:rent_late_fees_forgiven', file: 'app/src/modules/properties/rent-bill.js', token: "'rent_bill'" },
    ],
    writes: [
      { res: 'db:rental_tenancies', file: 'app/src/modules/properties/rent-bill.js', token: "'set_late_fee'" },
      { res: 'db:rent_late_fees_forgiven', file: 'app/src/modules/properties/rent-bill.js', token: "'forgive_late_fee'" },
    ],
    seeds: [],
    ends: 'A tenant reads what is owed and pays it; the owner reads it and may forgive the fee.',
  }),
  // The door keeps its money (DR-0903): the family records money received on
  // the door, tenant or none, on the day it came; door_money_months sums each
  // asset under the reader's RLS for the Rent tab, door header and board.
  app('app/src/modules/properties/DoorMoney.jsx', {
    id: 'door-money', name: 'What each door has brought in', purpose: 'Money received is recorded on the door with or without a tenant, on the day it came; each asset shows its lifetime, yearly and monthly total, and the board the whole portfolio.',
    writes: [
      { res: 'db:rent_records', file: 'app/src/modules/properties/cloud.js', token: "from('rent_records').insert" },
    ],
    reads: [
      { res: 'db:rent_records', file: 'app/src/modules/properties/cloud.js', token: "from('door_money_months')" },
    ],
    seeds: ['record-clock'],
  }),
  // A door's meter (DR-1098): the owner files the utility's own Green Button
  // file on a door; the readings are upserted on their identity so a newer
  // download replaces an hour and never doubles it; the Energy tab reads them
  // folded to the hour and counts every figure it shows.
  app('app/src/modules/properties/EnergyTab.jsx', {
    id: 'door-meter', name: 'What a door\u2019s meter recorded (Energy tab)', purpose: 'The owner files the utility\u2019s Green Button file on a door, home or rental; the tab counts what it used, when, the always-on draw, the busiest hour and the rate, and keeps which file said each hour.',
    writes: [
      { res: 'db:property_energy_imports', file: 'app/src/modules/properties/cloud.js', token: "from('property_energy_imports')\n      .insert" },
      { res: 'db:property_energy_readings', file: 'app/src/modules/properties/cloud.js', token: "from('property_energy_readings')\n        .upsert" },
    ],
    reads: [
      { res: 'db:property_energy_imports', file: 'app/src/modules/properties/cloud.js', token: "from('property_energy_imports').select" },
      { res: 'db:property_energy_readings', file: 'app/src/modules/properties/cloud.js', token: "rpc('property_energy_hourly'" },
    ],
  }),
  // Building from the ground up (DR-1166): a development project, its budget
  // lines, change orders, commercial bays, phase checks and capital, in the
  // landlord instance; the Development tab counts them with development.js,
  // and project_ref names the PoeTech project that holds the work and hours.
  // And its TEAM (DR-1175, 0308): the sixteen roles from his "Your Team" slide
  // and who fills each — the people, beside the five that count the building.
  app('app/src/modules/properties/DevelopmentTab.jsx', {
    id: 'development', name: 'Building from the ground up (Development tab)', purpose: 'The owner keeps a building project: the sixteen people a ground-up build needs and which of them is found, the budget by category with the TI allowance and contingency, change orders and where their money comes from, the phases with dated and signed checks, what it is worth, and the deal for investors.',
    writes: [
      { res: 'db:dev_projects', file: 'app/src/modules/properties/development-cloud.js', token: "client.from('dev_projects')\n      .insert" },
      { res: 'db:dev_team', file: 'app/src/modules/properties/development-cloud.js', token: "from('dev_team').upsert" },
      { res: 'db:dev_budget_lines', file: 'app/src/modules/properties/development-cloud.js', token: "'dev_budget_lines'" },
      { res: 'db:dev_change_orders', file: 'app/src/modules/properties/development-cloud.js', token: "'dev_change_orders'" },
      { res: 'db:dev_bays', file: 'app/src/modules/properties/development-cloud.js', token: "'dev_bays'" },
      { res: 'db:dev_capital', file: 'app/src/modules/properties/development-cloud.js', token: "'dev_capital'" },
      { res: 'db:dev_checks', file: 'app/src/modules/properties/development-cloud.js', token: "from('dev_checks').upsert" },
    ],
    reads: [
      { res: 'db:dev_projects', file: 'app/src/modules/properties/development-cloud.js', token: "from('dev_projects').select" },
      { res: 'db:dev_budget_lines', file: 'app/src/modules/properties/development-cloud.js', token: 'CHILD_TABLES.map((t) => withTimeout(client.from(t).select' },
      { res: 'db:dev_change_orders', file: 'app/src/modules/properties/development-cloud.js', token: 'CHILD_TABLES.map((t) => withTimeout(client.from(t).select' },
      { res: 'db:dev_bays', file: 'app/src/modules/properties/development-cloud.js', token: 'CHILD_TABLES.map((t) => withTimeout(client.from(t).select' },
      { res: 'db:dev_checks', file: 'app/src/modules/properties/development-cloud.js', token: 'CHILD_TABLES.map((t) => withTimeout(client.from(t).select' },
      { res: 'db:dev_capital', file: 'app/src/modules/properties/development-cloud.js', token: 'CHILD_TABLES.map((t) => withTimeout(client.from(t).select' },
      { res: 'db:dev_team', file: 'app/src/modules/properties/development-cloud.js', token: 'CHILD_TABLES.map((t) => withTimeout(client.from(t).select' },
    ],
  }),
  // A door's cameras, asked for and given (DR-0938): the family offers names
  // on a door; anyone on it asks; the family gives (the NAS mints the grant),
  // gives a guest a link, and takes back; each move is on the clock.
  app('app/src/modules/properties/CameraAccess.jsx', {
    id: 'door-camera-access', name: 'Door cameras, asked for and given', purpose: 'A tenant, household member or 1099 worker asks for the cameras the family offers on a door; the family gives them for the days it chooses, gives a short-stay guest a link, and takes any of it back.',
    writes: [
      { res: 'db:door_camera_menu', file: 'app/src/modules/properties/cloud.js', token: "from('door_camera_menu').upsert" },
      { res: 'db:door_camera_access', file: 'app/src/modules/properties/cloud.js', token: "from('door_camera_access').insert" },
      { res: 'db:door_events', file: 'infra/supabase/migrations-auto/0266-a-door-camera-is-asked-for-and-given-to-whoever-the-family-chooses.sql', token: 'INSERT INTO door_events' },
    ],
    reads: [
      { res: 'db:door_camera_menu', file: 'app/src/modules/properties/cloud.js', token: "from('door_camera_menu').select" },
      { res: 'db:door_camera_access', file: 'app/src/modules/properties/cloud.js', token: "from('door_camera_access').select" },
    ],
    seeds: ['record-clock'],
  }),
  // A door's pictures (0153/0185) and the pictures of its systems (DR-0932,
  // 0267): one store, property_photos; the door's gallery and each system's
  // pictures read what the other files.
  app('app/src/modules/properties/DoorTabs.jsx', {
    id: 'door-pictures', name: "A door's pictures", purpose: 'Listing, condition, turn and damage pictures of a door, with thumbnails, captions and the arranged order; sharp tiles and the branded viewer.',
    writes: [
      { res: 'db:property_photos', file: 'app/src/modules/properties/cloud.js', token: "from('property_photos')" },
    ],
    reads: [
      { res: 'db:property_photos', file: 'app/src/modules/properties/cloud.js', token: "from('property_photos')" },
    ],
    seeds: ['system-pictures'],
  }),
  app('app/src/modules/properties/SystemPictures.jsx', {
    id: 'system-pictures', name: 'A system keeps its pictures', purpose: 'The data plate, the flue, the new unit, the before and after of a service visit: filed on the system and the visit, shown on the system in the Systems tab.',
    writes: [
      { res: 'db:property_photos', file: 'app/src/modules/properties/SystemPictures.jsx', token: "system_id: system.id" },
    ],
    reads: [
      { res: 'db:property_photos', file: 'app/src/modules/properties/SystemPictures.jsx', token: 'p.system_id === systemId' },
    ],
    seeds: ['door-pictures'],
  }),
  // A work order keeps its pictures (DR-1235, 0310): the triage files a
  // picture on the work order, and on the note it rides, into the same store
  // the door's wall reads; the name given joins the instance's names, so a
  // name typed once is offered after.
  app('app/src/components/WorkOrderPictures.jsx', {
    id: 'work-order-pictures', name: "A work order's pictures", purpose: 'The owner or the assigned worker takes pictures on a work order from the triage; they ride the note they were taken with, show under it and on the door\u2019s wall; a new picture name becomes one of the options from then on.',
    writes: [
      { res: 'db:property_photos', file: 'app/src/lib/work-order-pictures.js', token: 'request_id: isRequest' },
      { res: 'db:tenancy_notes', file: 'app/src/components/WorkOrderTriage.jsx', token: "requestOps.note(r, a.note.body, { id: a.note.id })" },
      { res: 'db:picture_names', file: 'app/src/modules/properties/picture-names.js', token: "rpc('remember_picture_name'" },
    ],
    reads: [
      { res: 'db:property_photos', file: 'app/src/modules/properties/cloud.js', token: 'select(WORK_ORDER_PHOTO_COLUMNS)' },
      { res: 'db:picture_names', file: 'app/src/modules/properties/picture-names.js', token: "from('picture_names')" },
    ],
    seeds: ['door-pictures', 'door-work-orders'],
  }),
  // A short-stay door's calendar (DR-0930, 0269): a guest asks (no account),
  // the family confirms, declines, blacks out and books; every move on the clock.
  app('app/src/modules/properties/Booking.jsx', {
    id: 'stay-calendar', name: "A short-stay door's calendar", purpose: 'Guests ask for open nights through a short form (21+, house rules, wishes, an email offers yes); the family confirms, declines, blacks out dates and books stays; taken nights show dark to the public.',
    writes: [
      { res: 'db:door_stays', file: 'app/src/modules/properties/cloud.js', token: "rpc('request_a_stay'" },
      { res: 'db:door_stays', file: 'app/src/modules/properties/cloud.js', token: "from('door_stays').insert" },
      { res: 'db:door_events', file: 'infra/supabase/migrations-auto/0269-a-short-stay-door-has-a-booking-calendar.sql', token: 'INSERT INTO door_events' },
    ],
    reads: [
      { res: 'db:door_stays', file: 'app/src/modules/properties/cloud.js', token: "rpc('door_booked_nights'" },
      { res: 'db:door_stays', file: 'app/src/modules/properties/cloud.js', token: "from('door_stays').select" },
    ],
    seeds: ['record-clock'],
  }),
  // Life at 805 (DR-1010, 0289): a tenant, a household member or a guest hands
  // the family a picture of life at the property, signed over (the wording's
  // version + fingerprint, three attestations, both clocks); the family
  // approves, declines, removes; the poster's ask is honored at once; a picked
  // picture becomes a listing picture; the public wall hangs under the shelf.
  app('app/src/modules/properties/StayWall.jsx', {
    id: 'life-wall', name: 'Life at 805 (stay pictures, signed over, approved)', purpose: 'A tenant, household member or guest shares a picture of life here, signed over to the family by the wording’s version and fingerprint; the family approves it for the building’s public wall, picks it for the listing under the counsel rule, or removes it; the poster can ask for it to come down.',
    writes: [
      { res: 'db:stay_pictures', file: 'infra/supabase/migrations-auto/0289-a-stay-picture-joins-the-wall-with-the-familys-yes.sql', token: 'INSERT INTO stay_pictures' },
      { res: 'db:stay_pictures', file: 'app/src/modules/properties/cloud.js', token: "rpc('stay_wall_submit'" },
      { res: 'db:stay_pictures', file: 'app/src/modules/properties/cloud.js', token: "rpc('stay_wall_decide'" },
      { res: 'db:stay_wall_wordings', file: 'infra/supabase/migrations-auto/0289-a-stay-picture-joins-the-wall-with-the-familys-yes.sql', token: 'INSERT INTO public.stay_wall_wordings' },
      { res: 'db:stay_wall_wording_attestations', file: 'infra/supabase/migrations-auto/0289-a-stay-picture-joins-the-wall-with-the-familys-yes.sql', token: 'INSERT INTO stay_wall_wording_attestations' },
      { res: 'db:property_photos', file: 'infra/supabase/migrations-auto/0289-a-stay-picture-joins-the-wall-with-the-familys-yes.sql', token: 'INSERT INTO property_photos' },
      { res: 'db:door_events', file: 'infra/supabase/migrations-auto/0289-a-stay-picture-joins-the-wall-with-the-familys-yes.sql', token: 'INSERT INTO door_events' },
      { res: 'db:push_outbox', file: 'infra/supabase/migrations-auto/0289-a-stay-picture-joins-the-wall-with-the-familys-yes.sql', token: 'INSERT INTO public.push_outbox' },
    ],
    reads: [
      { res: 'db:stay_wall_wordings', file: 'app/src/modules/properties/cloud.js', token: "rpc('stay_wall_wording'" },
      { res: 'db:stay_wall_wording_attestations', file: 'infra/supabase/migrations-auto/0289-a-stay-picture-joins-the-wall-with-the-familys-yes.sql', token: 'FROM stay_wall_wording_attestations a' },
      { res: 'db:stay_pictures', file: 'app/src/modules/properties/cloud.js', token: "from('stay_pictures')" },
      { res: 'db:stay_pictures', file: 'app/src/modules/properties/cloud.js', token: "rpc('public_stay_walls')" },
      { res: 'db:door_guest_links', file: 'infra/supabase/migrations-auto/0289-a-stay-picture-joins-the-wall-with-the-familys-yes.sql', token: 'FROM door_guest_links g' },
    ],
    seeds: ['door-pictures', 'record-clock', 'push-outbox-drain'],
  }),
  // A tenant waits for the landlord's yes (DR-0957, 0275). THE DATABASE HALF
  // LANDS FIRST ON PURPOSE: Darrell's own instruction on this spec was that the
  // restrictions "must be enforced through backend authorization and database
  // security, not simply by hiding pages or buttons" — so the wall ships before
  // the screen that stands behind it, and the screen is the next increment, not
  // a someday. Declared here citing the migration's own statements because that
  // is where the flow genuinely runs today; when the portal surface lands it
  // takes over these reads and writes with its own file:token pairs.
  app('infra/supabase/migrations-auto/0275-a-tenant-waits-for-the-landlords-yes.sql', {
    id: 'portal-approval',
    name: "A tenant waits for the landlord's yes",
    purpose: 'A person asks for access to a door they already live behind; the ask is matched against the tenancies on that door by normalized phone and email without ever showing the asker who else lives there; the landlord or manager decides, and only a yes opens the private record. An invitation does not skip the yes.',
    writes: [
      { res: 'db:tenant_portal_requests', file: 'infra/supabase/migrations-auto/0275-a-tenant-waits-for-the-landlords-yes.sql', token: 'UPDATE tenant_portal_requests' },
      { res: 'db:door_events', file: 'infra/supabase/migrations-auto/0275-a-tenant-waits-for-the-landlords-yes.sql', token: 'INSERT INTO door_events' },
    ],
    reads: [
      { res: 'db:tenant_portal_requests', file: 'infra/supabase/migrations-auto/0275-a-tenant-waits-for-the-landlords-yes.sql', token: 'SELECT * INTO req FROM tenant_portal_requests' },
      { res: 'db:rental_tenancies', file: 'infra/supabase/migrations-auto/0275-a-tenant-waits-for-the-landlords-yes.sql', token: 'FROM rental_tenancies t' },
    ],
    seeds: ['record-clock'],
  }),
  // One link, one page (DR-2246, 0358), and the history that fills it (DR-2248, 0359).
  app('app/src/modules/properties/tenant-form-cloud.js', {
    id: 'tenant-form', name: 'A current tenant fills in one form and is in',
    purpose: 'The landlord texts a home its link; the tenant answers on one page and their login is made by sending it; the answers sit on the tenancy. The landlord may fill it in for them, or take it from an application they already sent.',
    writes: [
      { res: 'db:tenancy_details', token: "'save_tenancy_details'" },
      { res: 'db:tenant_portal_requests', token: "'submit_tenant_form'" },
      { res: 'db:tenancy_details_changes', token: "'save_tenancy_details'" }, // 0366 writes the change with the record
    ],
    reads: [
      { res: 'db:tenancy_details', token: "from('tenancy_details').select" },
      { res: 'db:tenancy_details_changes', token: "from('tenancy_details_changes')" },
      { res: 'db:tenant_portal_requests', token: "from('tenant_portal_requests')" },
      { res: 'db:rental_applications', file: 'app/src/modules/properties/applications-cloud.js', token: "from('rental_applications')" },
    ],
    seeds: ['portal-approval'],
  }),
  app('app/src/modules/properties/applications-cloud.js', {
    id: 'rental-applications', name: 'An application is read, decided, and its sender can see where it stands',
    purpose: 'Applications from the public form and the history kept in the old one (0359) sit in one list; the landlord marks and decides them; the sender reads the mark on a page of their own; a current tenant\u2019s own application fills in their tenant form.',
    writes: [
      { res: 'db:rental_applications', token: "from('rental_applications').update" },
      { res: 'db:rental_applications', token: "rpc('import_past_applications'" },
    ],
    reads: [
      { res: 'db:rental_applications', token: "from('rental_applications')" },
      { res: 'db:rental_applications', token: "rpc('my_application_status'" },
    ],
    seeds: ['tenant-form'],
  }),
  // The map, asked for (DR-0935, 0270, then DR-0977, 0280): the family finds a
  // door from its own address; the open shelf draws the area only on request.
  app('app/src/modules/properties/AreaMap.jsx', {
    id: 'area-map', name: 'The area on a map, when asked for', purpose: 'The family finds the door from its own address (or pins it by hand); the device rounds the point and works out straight-line miles to cited places; the database keeps only the rounded area and the lines, and the public shelf draws a circle with what is nearby only when a visitor asks for the map.',
    writes: [
      { res: 'db:rentals', file: 'app/src/modules/properties/AreaMap.jsx', token: 'area_lat: area.lat' },
    ],
    reads: [
      { res: 'db:rentals', file: 'app/src/modules/properties/cloud.js', token: "select('area_lat, area_lng, nearby')" },
      { res: 'db:rentals', file: 'app/src/modules/properties/Storefront.jsx', token: 'area={unit.area}' },
    ],
  }),
  // Each door its own order of the apartment it borrows (DR-0984, 0282): Bed B
  // leads with the bedroom while Bed A leads with the kitchen; the public card,
  // the board and the gallery all read the same rows.
  app('app/src/modules/properties/DoorTabs.jsx', {
    id: 'door-photo-order', name: 'Each listing its own cover of the apartment', purpose: 'A door with no pictures of its own arranges the apartment pictures it borrows for its own listing; the family saves the order here and the public card, the board and the gallery lead with that door\u2019s choice.',
    writes: [
      { res: 'db:door_photo_order', file: 'app/src/modules/properties/cloud.js', token: "from('door_photo_order').upsert" },
    ],
    reads: [
      { res: 'db:door_photo_order', file: 'app/src/modules/properties/cloud.js', token: "select('photo_id, position')" },
      { res: 'db:door_photo_order', file: 'app/src/modules/properties/cloud.js', token: "select('rental_id, photo_id, position')" },
    ],
  }),
  app('app/src/modules/properties/model.js', {
    id: 'record-clock', name: 'Every change, to the instant (record events)', purpose: 'Each report, confirmation, status move and assignment on rent and work leaves an append-only event with its own clock, read back on the door\u2019s history so a situation can be recreated.',
    reads: [
      { res: 'db:rent_records', file: 'app/src/modules/properties/cloud.js', token: "from('rent_records')" },
      { res: 'db:door_events', file: 'app/src/modules/properties/cloud.js', token: "from('door_events')" },
    ],
    writes: [
      { res: 'db:door_events', file: 'infra/supabase/migrations-auto/0262-rent-is-reported-the-way-it-is-paid-and-every-change-keeps-its-time.sql', token: 'INSERT INTO door_events' },
    ],
  }),
  // Papers signed in the app (DR-0936): the family files and sends; the
  // tenant files their own papers and receipts and signs; every signature is
  // a row with the fingerprint signed, and every step is on door_events.
  app('app/src/modules/properties/DocSigning.jsx', {
    id: 'doc-signing', name: 'Papers and signatures (Poe Properties)', purpose: 'A lease or any paper is sent for signature, signed by the tenant and the landlord against the exact bytes shown, and stays filed in its tenancy; tenants file receipts and pictures of their own.',
    writes: [
      { res: 'db:property_documents', file: 'app/src/modules/properties/cloud.js', token: "from('property_documents')\n      .insert" },
      { res: 'db:property_document_signatures', file: 'infra/supabase/migrations-auto/0263-a-document-is-signed-in-the-app-and-filed-where-it-belongs.sql', token: 'INSERT INTO property_document_signatures' },
      { res: 'db:door_events', file: 'infra/supabase/migrations-auto/0263-a-document-is-signed-in-the-app-and-filed-where-it-belongs.sql', token: "'document', d.id, 'signed'" },
    ],
    reads: [
      { res: 'db:property_documents', file: 'app/src/modules/properties/cloud.js', token: "client.from('property_documents').select('*').is('archived_at', null)" },
      { res: 'db:property_document_signatures', file: 'app/src/modules/properties/cloud.js', token: "from('property_document_signatures')" },
    ],
    seeds: ['record-clock'],
  }),
  wf('push-outbox-drain.yml', {
    id: 'push-outbox-drain', name: 'Office push drain', purpose: 'Delivers each new door fault to the office’s phones.',
    reads: [{ res: 'db:push_outbox', file: 'scripts/push-outbox-drain-over-tailnet.sh', token: 'push_outbox' }],
    writes: [{ res: 'http:push-send', file: 'scripts/push-outbox-drain-over-tailnet.sh', token: 'push-send' }, { res: 'db:push_outbox#sent', file: 'scripts/push-outbox-drain-over-tailnet.sh', token: 'sent_at' }],
    seeds: ['push-send'],
  }),
  wf('towers-stay-up.yml', {
    id: 'towers-stay-up', name: 'Both towers stay up (DR-1903)',
    purpose: 'From a runner inside the house, with no tailnet key, reads what each 4070 tower is actually set to -- sleep, Fast Startup, update hours, the Tailscale service, and whether its PoeTech-StayUp task was ever installed -- and measures the writer port, because a tower that is up while 11434 is shut cannot take a lesson build. It reports; the applying is the box\'s own SYSTEM task, since an SSH session into Windows is never elevated.',
    reads: [{ res: 'tower:stay-up', token: 'stay-up.ps1 -Report' }, { res: 'tower:writer', token: '/11434' }],
    writes: [{ res: 'gh:step-summary', token: 'GITHUB_STEP_SUMMARY' }],
    seeds: [],
  }),
  wf('node-availability.yml', {
    id: 'node-availability', name: 'Pipeline device availability', purpose: 'Is every always-on node actually up?',
    reads: [{ res: 'tailnet:nodes', token: 'tailscale' }], writes: [{ res: 'gh:incident', token: 'incident' }], seeds: ['ops-surface'],
  }),
  wf('mcp-health.yml', {
    id: 'mcp-health', name: 'MCP road witness (DR-0244, on the Way 2026-10-20)', purpose: 'Once a day and on dispatch: the outside-in Funnel probe, then over the tailnet the open /health on loopback and one discover with the token read on the box; on a failure says where the install stands first, and keeps a rolling mcp-incident issue.',
    reads: [{ res: 'http:mcp', token: '/mcp' }], writes: [{ res: 'gh:incident', token: 'mcp-incident' }], seeds: ['ops-surface'],
  }),
  wf('history-voices-witness.yml', {
    id: 'history-voices-witness', name: 'History voices witness', purpose: 'Fetches each quoted historical record and proves the quoted words are in it.',
    reads: [{ res: 'web:primary-records', token: 'history-voices-witness.mjs' }], writes: [], seeds: [],
  }),
  wf('source-transcript.yml', {
    id: 'source-transcript', name: 'Source transcript (runner, then the NAS)', purpose: 'Turns a video Darrell sends into text the capture session can read; when YouTube challenges the runner, the same run hands the link to the NAS route (DR-0622).',
    reads: [{ res: 'yt:channel', token: 'youtube' }], writes: [{ res: 'file:source-transcripts', token: 'docs/99-session-notes/sources/' }, { res: 'gh:call:source-transcript-nas', token: 'uses: ./.github/workflows/source-transcript-nas.yml' }], seeds: ['lesson-capture', 'source-transcript-nas'],
  }),
  wf('source-transcript-nas.yml', {
    id: 'source-transcript-nas', name: 'Source transcript (NAS address)', purpose: 'The same, fetched from the NAS’s residential address YouTube does not block.',
    reads: [{ res: 'yt:channel', token: 'youtube' }, { res: 'gh:call:source-transcript-nas', token: 'workflow_call' }], writes: [{ res: 'file:source-transcripts', token: 'transcripts' }], seeds: ['lesson-capture'],
  }),
  wf('sovereign-read.yml', {
    id: 'sovereign-read', name: 'Ask the live database', purpose: 'A session reads the database the app reads — feedback, tables, and the lessons waiting.',
    reads: [{ res: 'db:feedback', file: 'scripts/sovereign-read-over-tailnet.sh', token: 'feedback' }],
    writes: [], seeds: [],
  }),
  wf('sovereign-drift.yml', {
    id: 'sovereign-drift', name: 'Migration drift witness', purpose: 'Which migrations the live database is missing.',
    reads: [{ res: 'db:_sovereign_replay', token: '_sovereign_replay' }], writes: [], seeds: [],
  }),
  wf('sovereign-replay.yml', {
    id: 'sovereign-replay', name: 'Migration replay (by hand)', purpose: 'Replays the migrations the live database is missing.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [{ res: 'db:_sovereign_replay', file: 'infra/nas-supabase/replay_migrations.sh', token: 'INSERT INTO public._sovereign_replay' }], seeds: ['schema-health'],
  }),

  // ===========================================================================
  // 14. THE NAS SERVICES AND LOOPS
  // ===========================================================================
  rider('service:supabase', 'infra/nas-supabase/docker-compose.yml', {
    id: 'supabase', name: 'The live database (our own Supabase)', purpose: 'Every table above lives here; the app and every rider reach it.',
    reads: [{ res: 'nas:smtp', file: 'infra/nas-supabase/enable_email_smtp.sh', token: 'SMTP' }, { res: 'nas:storage', token: 'storage' }, { res: 'auth:users', file: 'infra/nas-supabase/reset_password.sh', token: 'auth.users' }],
    writes: [{ res: 'http:supabase', token: 'kong' }],
    seeds: ['app-client'],
  }),
  rider('service:db-backup', 'infra/nas-db-backup/db_backup.sh', {
    id: 'db-backup', name: 'The database\u2019s own backup', purpose: 'One verified pg_dump of the whole sovereign database (sign-in accounts included) per night, a checksum beside it, retention only after a verified new copy, and a weekly restore drill; the README said from the start it is not optional for the family\u2019s data (DR-1113).',
    reads: [{ res: 'http:supabase', token: 'pg_dump' }, { res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'db-backup' }],
    writes: [{ res: 'nas:db-backup', token: 'status.json' }],
    seeds: ['nas-health'],
  }),
  rider('service:sovereign-replay', 'infra/nas-supabase/replay-on-clock.sh', {
    id: 'sovereign-replay-clock', name: 'The database replays its own mirror', purpose: 'Every services-sync cycle the NAS applies the migrations its mirror already holds, on its own clock, without the runner, the tailnet or a hand; the second road to the sovereign database beside db-migrate (DR-1269).',
    reads: [{ res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'sovereign-replay' }, { res: 'nas:mirror', token: 'POETECH_REPO' }],
    writes: [{ res: 'db:_sovereign_replay', file: 'infra/nas-supabase/replay_migrations.sh', token: 'INSERT INTO public._sovereign_replay' }, { res: 'nas:sovereign-replay', token: 'status.json' }],
    seeds: ['loops-health'],
  }),
  app('app/src/lib/supabase.js', {
    id: 'app-client', name: 'The app’s database client', purpose: 'Every screen reads and writes through it.',
    reads: [{ res: 'http:supabase', token: 'createClient' }], seeds: [],
  }),
  rider('service:mcp', 'infra/nas-mcp/mcp_server.py', {
    id: 'mcp', name: 'Sovereign MCP server', purpose: 'Read-only tools over the dispatch reel and the task snapshot, for the sessions.',
    reads: [{ res: 'nas:reel', token: '_reel.jsonl' }], writes: [{ res: 'http:mcp', token: 'dispatch_reel' }], seeds: ['mcp-health'],
  }),
  rider('service:scribe', 'infra/nas-scribe/scribe_ingest_server.py', {
    id: 'scribe', name: 'Scribe ingest (recordings in)', purpose: 'Takes each Scribe recording in and queues it for transcription.',
    reads: [{ res: 'http:scribe-upload', token: 'complete' }, { res: 'nas:scribe-minutes', file: 'infra/nas-scribe/scribe_results.py', token: 'minutes.md' }],
    writes: [{ res: 'nas:scribe-queue', token: 'whisper-queue.jsonl' }, { res: 'http:scribe-results', token: '/scribe/sessions' }],
    seeds: ['scribe-transcribe', 'scribe-surface'],
  }),
  app('app/src/components/WorkflowScribe.jsx', {
    id: 'scribe-surface', name: 'Scribe (record a workflow or a meeting)', purpose: 'Records, uploads, and hands the recording to our own box.',
    writes: [{ res: 'http:scribe-upload', token: '/scribe/complete' }],
    reads: [{ res: 'http:scribe-results', file: 'app/src/components/ScribeRecordings.jsx', token: 'fetchScribeSessions' }],
    seeds: ['scribe'],
  }),
  rider('loop:scribe-transcribe', 'infra/nas-scribe/scribe_queue_consumer.py', {
    id: 'scribe-transcribe', name: 'Scribe transcription (queue → words → minutes)', purpose: 'Turns each recording into a transcript and minutes.',
    reads: [{ res: 'nas:scribe-queue', token: 'whisper-queue.jsonl' }], writes: [{ res: 'nas:scribe-minutes', token: 'minutes.md' }], seeds: ['scribe'],
  }),
  rider('service:property-photos', 'infra/nas-property-photos/photo_server.py', {
    id: 'property-photos', name: 'Photo server', purpose: 'Serves property, family and album photos from our own box, takes new ones in, and takes one off an address without deleting it (DR-0758).',
    writes: [{ res: 'http:nas-photos', token: 'photo' }], seeds: ['nas-photos'],
  }),
  rider('service:tax-upload', 'infra/nas-tax-ingest/tax_upload_server.py', {
    id: 'tax-upload', name: 'Tax archive server', purpose: 'Takes tax documents in and serves the archive back.',
    reads: [{ res: 'http:taxes-upload', token: 'upload' }], writes: [{ res: 'http:taxes', token: 'archive.json' }], seeds: ['books-taxes'],
  }),
  rider('service:llm', 'infra/nas-llm/llm_server.py', {
    id: 'llm', name: 'Ari\u2019s road (the house\u2019s own model)', purpose: 'Relays one chat from the app to the house\u2019s own Ollama behind the family key, and says in words why when it cannot (DR-1649).',
    reads: [{ res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'infra/nas-llm/install.sh' }], writes: [{ res: 'http:llm', token: '/llm/health' }], seeds: ['llm-road-probe'],
  }),
  rider('service:voice-transport', 'infra/voice-studio/install.sh', {
    id: 'voice-transport', name: 'Voice transport (the road to the studio)', purpose: 'Carries the app’s /voice requests to the studio on the tower.',
    reads: [{ res: 'tower:voice-studio', token: 'tlcmediadpt' }, { res: 'nas:voice-clone', file: 'infra/voice-studio/voice_forwarder.py', token: '127.0.0.1:8774' }], writes: [{ res: 'http:voice', token: '/voice' }], seeds: ['voice-studio'],
  }),
  rider('service:voice-clone', 'infra/nas-voice-clone/nas_clone_server.py', {
    id: 'voice-clone', name: 'My voice on the NAS (Piper + OpenVoice converter)', purpose: 'Makes the reading in the listener’s own recorded voice on the NAS CPU when the tower’s studio is dark, behind the same /voice door (DR-1538).',
    reads: [{ res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'voice-clone' }], writes: [{ res: 'nas:voice-clone', token: '8774' }], seeds: ['voice-transport'],
  }),
  rider('service:voice-lite', 'infra/nas-voice-lite/get_voices.py', {
    id: 'house-picks-up-our-voices', name: 'The house picks up the family’s voices (DR-2624)',
    purpose: 'Each cycle the house reads its own private shelf and keeps any of the twelve voices it does not have yet, each checked by its fingerprint.',
    reads: [{ res: 'db:house_files', token: 'house_files' }],
    writes: [{ res: 'nas:family-voices', token: '.npy' }], seeds: ['voice-lite'],
  }),
  rider('service:voice-lite', 'infra/nas-voice-lite/voice_lite_server.py', {
    id: 'voice-lite', name: 'NAS audio voice (Piper)', purpose: 'Speaks a paragraph as a real audio clip on the NAS CPU, so the stand-in voice keeps playing in the background (DR-0627).',
    reads: [{ res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'voice-lite' }, { res: 'nas:family-voices', token: '.npy' }], writes: [{ res: 'http:voice-lite', token: '/voice-lite' }], seeds: ['reader-audio-voice'],
  }),
  wf('voice-lite-probe.yml', {
    id: 'voice-lite-probe', name: 'Voice-lite probe (a real clip, end to end)', purpose: 'Asks /voice-lite for a paragraph the way the app does and keeps the clip.',
    reads: [{ res: 'http:voice-lite', token: 'voice-lite' }], writes: [], seeds: [],
  }),
  // THE VOICE IS LISTENED TO (DR-1131). Real lesson pieces, cut by the reader's
  // own pipeline, spoken through /voice-lite at each pace and transcribed back
  // on the runner: word error per piece is the measure of "it mumbles".
  wf('voice-clarity-witness.yml', {
    id: 'voice-clarity-witness', name: 'Voice clarity witness (speak, transcribe, score)',
    purpose: 'Speaks the pinned corpus of lesson pieces through /voice-lite, transcribes each clip back, and fails on a piece whose words do not come back.',
    reads: [{ res: 'http:voice-lite', token: 'voice-lite' }], writes: [], seeds: [],
  }),
  // The house runners (DR-1805): registered over the tailnet, proven ON the
  // house machine, and only then is the lane switched to them.
  wf('house-runner-arm.yml', {
    id: 'house-runner-arm', name: 'House runners: register, prove, switch the lane',
    purpose: 'Mints a registration token, starts the runners on the NAS over the tailnet, proves a container step and a service container on the house machine, then sets CI_RUNS_ON.',
    reads: [{ res: 'gh:dispatch', token: 'workflow_dispatch' }], writes: [], seeds: [],
  }),
  // A QUOTE FROM A RECORDING IS HEARD TWICE (DR-1765). One public archive.org
  // recording per run, transcribed on the runner; a lesson quotes only where the
  // captions and this second hearing agree (DR-1712).
  wf('recording-witness.yml', {
    id: 'recording-witness', name: 'Recording witness (a second hearing of a public recording)',
    purpose: 'Downloads one public archive.org recording, transcribes it with faster-whisper, and keeps the timed transcript as an artifact so quoted lines are checked against the audio.',
    reads: [], writes: [], seeds: [],
  }),
  // THE BELL, SOVEREIGN (DR-1040). It reads only its manifest entry and writes
  // only the push, and it deliberately declares NO http: resource: the caller
  // (scripts/ops-announce.mjs) still posts to the retired n8n relay and is NOT
  // cut over in this change, so declaring a route would paint a connection that
  // is not live (P15). The cut-over adds it, once a runner has proved /healthz.
  rider('service:announce', 'infra/nas-announce/announce_server.py', {
    id: 'announce-bell', name: 'The bell (sovereign ops-announce)',
    purpose: 'Pushes an incident to the family\u2019s phones through our own ntfy, with the topic pinned server-side so a leaked bearer can only ring the family\u2019s own bell; replaces the retired n8n wf-ops-announce (DR-0218).',
    reads: [{ res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'announce' }],
    writes: [{ res: 'push:phone', token: 'TOPIC' }, { res: 'http:announce', token: 'healthz' }],
    seeds: [],
  }),
  rider('service:cameras', 'infra/nas-cameras/cams_forwarder.py', {
    id: 'cameras-road', name: 'Camera road (go2rtc behind the locked door)', purpose: 'Restreams the family’s cameras from the NAS to the app as frames and live video; the forwarder is the lock on the public Funnel (DR-0756).',
    reads: [{ res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'cameras' }], writes: [{ res: 'http:cams', token: '/cams' }], seeds: ['cameras'],
  }),
  rider('service:research', 'infra/nas-research/research_forwarder.py', {
    id: 'research-road', name: 'Research road (Vane behind the locked door, and the research bell)', purpose: 'Answers a question from the web with its sources, on our own SearxNG and our own model; the forwarder is the only door, because Vane has no login (DR-1101). Its installer starts the NAS research lane each cycle (DR-1443); the GitHub bell (DR-1202) is off by default.',
    reads: [{ res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'research' }, { res: 'db:agent_inbox#research', file: 'infra/nas-research/research_bell.py', token: '/rest/v1/agent_inbox' }],
    // THE BELL (DR-1202) rides this service's installer each cycle, before any
    // step that can stop it: when a research item waits it sends ONE
    // repository_dispatch research-waiting, because GitHub ran the lane's own
    // schedule three times in six hours.
    writes: [{ res: 'http:research', token: '/research' }, { res: 'gh:research-waiting', file: 'infra/nas-research/research_bell.py', token: 'research-waiting' }], seeds: ['research', 'research-inbox'],
  }),
  rider('service:research', 'infra/nas-research/research-inbox-nas.sh', {
    id: 'research-inbox-nas', name: 'The NAS answers its own research items (DR-1443)',
    purpose: 'Started by the research installer each services-sync cycle, detached under its own lock: claims one waiting research row at a time with the same SQL research-inbox.yml used, gets its words on this box (captions, the link road, or /ask), writes the answer with the unverified sentence first, reads it, and files what it was sent for -- no runner and no tailnet key, because that key expired 2026-11-04 and nothing was answered (DR-1360).',
    reads: [
      { res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'research' },
      { res: 'nas:clock', file: 'infra/nas-research/install.sh', token: 'research-inbox-nas.sh' },
      { res: 'db:agent_inbox#research', token: 'research-inbox-waiting.sql' },
      { res: 'yt:channel', token: 'youtube-captions.py' },
      { res: 'http:research', token: '127.0.0.1:8797' },
    ],
    writes: [
      { res: 'db:agent_inbox#research-answer', token: 'research-answer' },
      { res: 'db:agent_inbox#lesson', token: 'research-create.sh' },
    ],
    seeds: ['research-section', 'lesson-builder'],
  }),
  rider('service:immich', 'infra/nas-immich/immich_forwarder.py', {
    id: 'photo-backup-road', name: 'Photo-backup road (Immich behind the locked door)', purpose: 'Takes the phones’ photos and videos onto the pool through Immich; the forwarder is the only door, passing Immich’s API under the family key and never its pages (DR-1120).',
    reads: [{ res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'immich' }], writes: [{ res: 'http:photo-backup', token: '/photo-backup' }], seeds: ['photo-backup'],
  }),
  rider('service:libraries', 'infra/nas-libraries/libraries_forwarder.py', {
    id: 'libraries-road', name: 'Libraries road (Jellyfin and Audiobookshelf on the tailnet; a health door on the Funnel)', purpose: 'Serves the household’s own video and audio to its screens and phones over the tailnet, behind each server’s own login; the Funnel sees only /health (DR-1121).',
    reads: [{ res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'libraries' }], writes: [{ res: 'http:libraries', token: '/libraries' }], seeds: ['home-accounts'],
  }),
  rider('service:home-accounts', 'infra/nas-home-accounts/home_accounts_sync.py', {
    id: 'home-accounts-loop', name: 'Home accounts loop (this household’s logins, made for them)', purpose: 'Each cycle reads this household’s roster (by this NAS’s own family key), makes a missing account on each home server that is up, and writes one home_accounts row per person and service for the app to show (DR-1121).',
    reads: [{ res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'home-accounts' }, { res: 'db:home_accounts', token: '/rest/v1/home_accounts' }, { res: 'http:photo-backup', token: '127.0.0.1:2283' }, { res: 'http:libraries', token: '127.0.0.1:8096' }],
    writes: [{ res: 'db:home_accounts', token: '/rest/v1/home_accounts' }, { res: 'nas:home-accounts', token: 'last-pass.json' }], seeds: ['home-accounts'],
  }),
  rider('service:funnel', 'infra/nas-loops/loops/funnel_watchdog.py', {
    id: 'funnel', name: 'Public Funnel (the NAS’s front door)', purpose: 'Keeps the recorded sovereign routes served to the app’s proxy.',
    reads: [{ res: 'nas:services', file: 'infra/nas-loops/services.json', token: 'funnel' }], writes: [{ res: 'http:funnel', token: 'funnel' }, { res: 'event:nas-funnel-report', token: 'REPORT_EVENT = "nas-funnel-report"' }], seeds: ['transport'],
  }),
  rider('loop:funnel-watchdog', 'infra/nas-loops/loops/funnel-watchdog.sh', {
    id: 'funnel-watchdog', name: 'Funnel watchdog (loop)', purpose: 'The same restore on its own clock.',
    reads: [{ res: 'nas:clock', file: 'infra/nas-loops/registry.json', token: 'funnel-watchdog' }], writes: [{ res: 'http:funnel', token: 'funnel_watchdog.py' }], seeds: ['transport'],
  }),
  app('app/functions/_lib/funnel-proxy.js', {
    id: 'transport', name: 'Same-origin transport to the NAS', purpose: 'Every NAS-backed route the app calls rides this proxy.',
    reads: [{ res: 'http:funnel', token: 'Funnel' }], seeds: [],
  }),
  // THE HOUSE OPENERS (Darrell 2026-10-08; DR-0823). The header presses, the
  // NAS drives the relay, and the ledger keeps what came back. Three nodes
  // because the flow really has three: who asks, who acts, and who records.
  app('app/src/components/OpenerButton.jsx', {
    id: 'opener-press', name: 'Opener button (the header)',
    purpose: 'A hold on the header button presses the garage door, or any other registered opener, while a lesson is playing in the car.',
    reads: [{ res: 'db:household_openers', file: 'app/src/lib/openers-sync.js', token: "from('household_openers')" }],
    writes: [
      { res: 'http:openers', file: 'app/src/lib/openers.js', token: 'PRESS_PATH' },
      { res: 'db:opener_presses', file: 'app/src/lib/openers-sync.js', token: "from('opener_presses').insert" },
    ],
    seeds: ['openers-service', 'openers-registry'],
  }),
  app('app/src/components/OpenersPanel.jsx', {
    id: 'openers-registry', name: 'House openers (Dev/Ops)',
    purpose: 'Register an opener, arm or disarm it, and read the record of every press. An opener that is not armed here puts no button in the header.',
    reads: [{ res: 'db:opener_presses', token: "from('opener_presses')" }],
    writes: [{ res: 'db:household_openers', token: "from('household_openers').insert" }],
    seeds: ['opener-press'],
  }),
  rider('service:openers', 'infra/nas-openers/openers.py', {
    id: 'openers-service', name: 'House openers (the only code that drives a relay)',
    purpose: 'Resolves an opener id to the real device from a NAS-local devices.json and pulses it, with a per-opener hourly budget, a single-flight lock, and armed-by-record. Ships disabled.',
    reads: [{ res: 'http:openers', file: 'app/functions/openers/[[path]].js', token: 'openers' }],
    writes: [{ res: 'relay:opener', file: 'infra/nas-openers/openers.py', token: 'press_device' }],
    seeds: [],
  }),
  rider('service:ytzero', 'infra/nas-ytzero/docker-compose.yml', {
    id: 'ytzero', name: 'YT Zero (chosen channels only)', purpose: 'A YouTube inbox of only the channels chosen, on our own box.',
    reads: [{ res: 'yt:channel', file: 'infra/nas-ytzero/README.md', token: 'RSS' }], writes: [{ res: 'nas:ytzero-inbox', file: 'infra/nas-ytzero/README.md', token: 'SQLite' }], seeds: [],
  }),
  rider('loop:health-check', 'infra/nas-loops/loops/health-check.sh', {
    id: 'health-check', name: 'Is-the-system-up probe (loop)', purpose: 'Probes each health target every 10 minutes; a failure rings the phone.',
    reads: [{ res: 'nas:clock', file: 'infra/nas-loops/registry.json', token: 'health-check' }], writes: [{ res: 'nas:reel', file: 'infra/nas-loops/run.mjs', token: '_reel.jsonl' }], seeds: ['mcp'],
  }),
  rider('loop:surface-audit', 'infra/nas-loops/loops/surface-audit.sh', {
    id: 'surface-audit', name: 'Surface audit (loop)', purpose: 'Runs the human-needs rubric against every surface.',
    reads: [{ res: 'nas:clock', file: 'infra/nas-loops/registry.json', token: 'surface-audit' }], writes: [{ res: 'nas:reel', file: 'infra/nas-loops/run.mjs', token: '_reel.jsonl' }], seeds: ['mcp'],
  }),
  rider('loop:transcript-backfill', 'infra/nas-loops/loops/transcript-backfill.sh', {
    id: 'transcript-backfill-loop', name: 'Transcript backfill (dedicated clock, off by record)', purpose: 'The same loader as the trickle on its own clock; combined into the trickle, off by record.',
    reads: [{ res: 'nas:clock', file: 'infra/nas-loops/registry.json', token: 'transcript-backfill' }], writes: [{ res: 'db:video_transcripts', token: 'load-transcripts.py' }], seeds: ['sermon-reader'],
  }),

  // ===========================================================================
  // 15. THE TV SIGNS IN FROM THE PHONE IN YOUR HAND (DR-0658)
  // ===========================================================================
  app('app/src/components/PhoneSignInPanel.jsx', {
    id: 'tv-signin', name: 'Sign in with your phone (the TV)',
    purpose: 'The TV shows a QR and a short code, waits for the phone, and becomes signed in.',
    writes: [{ res: 'db:device_link', file: 'app/src/lib/device-link-client.js', token: "rpc('device_link_start'" }],
    reads: [
      { res: 'db:device_link#approved', file: 'app/src/lib/device-link-client.js', token: "rpc('device_link_poll'" },
      { res: 'auth:session#tv', file: 'app/src/lib/device-link-client.js', token: 'auth.setSession' },
    ],
    seeds: ['tv-signin-approve'],
  }),
  app('app/src/components/DeviceLinkApprove.jsx', {
    id: 'tv-signin-approve', name: 'Sign in the TV? (the phone, /link)',
    purpose: 'A signed-in person sees which screen is asking and approves or denies it.',
    reads: [{ res: 'db:device_link', file: 'app/src/lib/device-link-client.js', token: "rpc('device_link_describe'" }],
    writes: [
      { res: 'db:device_link#approved', file: 'app/src/lib/device-link-client.js', token: "rpc('device_link_decide'" },
      // Every look-up and decision is metered per person (20 per 10 minutes).
      { res: 'db:device_link_rate', file: 'infra/supabase/migrations-auto/0239-the-television-signs-in-from-the-phone-in-your-hand.sql', token: 'device_link_meter' },
    ],
    seeds: ['tv-signin-mint'],
  }),
  app('app/src/lib/arrivals-watch.js', {
    id: 'arrivals-looked-at', name: 'What you looked at (the bell, every device, DR-2378)',
    purpose: 'A tapped or listed arrival is marked for the person, and every device of theirs stops counting it',
    reads: [{ res: 'db:arrivals_looked_at', token: "rpc('arrivals_look'" }, { res: 'db:arrival_choices', token: "rpc('my_rings'" }],
    writes: [{ res: 'db:arrivals_looked_at', token: "rpc('arrivals_look'" }, { res: 'db:arrival_choices', token: "rpc('my_rings'" }],
    ends: 'The bell and the icon show what is left; the person has looked.',
  }),
  app('app/functions/api/my-account.js', {
    id: 'one-account', name: '/api/my-account (an email and a cell phone open one account, DR-2377)',
    purpose: 'Checks a number and PIN, adds the other way in, and moves a device to the account that was kept',
    reads: [
      { res: 'db:account_emails', file: 'infra/supabase/migrations-auto/0427-an-account-holds-more-than-one-email.sql', token: 'FROM account_emails' },
      { res: 'db:account_phones', file: 'infra/supabase/migrations-auto/0393-one-account-holds-an-email-and-a-phone.sql', token: 'FROM account_phones' },
      { res: 'db:account_places', file: 'infra/supabase/migrations-auto/0400-phone-or-email-with-the-pin-or-the-password.sql', token: 'FROM account_places' },
      { res: 'db:account_joins', token: 'account_joins?retired=' },
      { res: 'db:account_join_moves', file: 'infra/supabase/migrations-auto/0393-one-account-holds-an-email-and-a-phone.sql', token: 'FROM account_join_moves WHERE join_id' }, // account_unjoin puts them back
      { res: 'db:phone_sign_in_misses', file: 'infra/supabase/migrations-auto/0393-one-account-holds-an-email-and-a-phone.sql', token: 'FROM phone_sign_in_misses' }, // slows guessing
    ],
    writes: [
      { res: 'db:account_emails', file: 'infra/supabase/migrations-auto/0427-an-account-holds-more-than-one-email.sql', token: 'INSERT INTO account_emails' },
      { res: 'db:account_phones', file: 'infra/supabase/migrations-auto/0393-one-account-holds-an-email-and-a-phone.sql', token: 'INSERT INTO account_phones' },
      { res: 'db:account_places', file: 'infra/supabase/migrations-auto/0400-phone-or-email-with-the-pin-or-the-password.sql', token: 'INSERT INTO account_places' },
      { res: 'db:phone_sign_in_misses', file: 'infra/supabase/migrations-auto/0393-one-account-holds-an-email-and-a-phone.sql', token: 'INSERT INTO phone_sign_in_misses' },
      { res: 'db:account_joins', file: 'infra/supabase/migrations-auto/0393-one-account-holds-an-email-and-a-phone.sql', token: 'INSERT INTO account_joins' },
      { res: 'db:account_join_moves', file: 'infra/supabase/migrations-auto/0393-one-account-holds-an-email-and-a-phone.sql', token: 'INSERT INTO account_join_moves' },
    ],
    ends: 'The person is signed in to their one account; every surface reads that account by itself.',
  }),
  app('app/src/lib/this-phone.js', {
    id: 'one-person-two-accounts', name: 'One person with two accounts is found (DR-2473)',
    purpose: 'Notices two accounts opened on one phone, kept as a scramble for 90 days, and asks the person or the owner',
    reads: [{ res: 'db:account_devices', file: 'infra/supabase/migrations-auto/0425-one-person-who-has-two-accounts-is-found.sql', token: 'FROM account_devices' }],
    writes: [{ res: 'db:account_devices', file: 'infra/supabase/migrations-auto/0425-one-person-who-has-two-accounts-is-found.sql', token: 'INSERT INTO account_devices' }],
    ends: 'The person types the PIN, or the owner says yes, and the two are one account (account_join).',
  }),
  app('app/src/components/BeenHere.jsx', {
    id: 'been-here-before', name: 'Somebody who was here before is asked, once (DR-2669)',
    purpose: 'A new way in, or a name another account carries: the person proves it with their own PIN or password, and it is one account',
    reads: [{ res: 'db:account_asked', file: 'infra/supabase/migrations-auto/0506-somebody-already-here-is-known.sql', token: 'FROM account_asked' }],
    writes: [{ res: 'db:account_asked', file: 'infra/supabase/migrations-auto/0506-somebody-already-here-is-known.sql', token: 'INSERT INTO account_asked' }],
    ends: 'They are one person with one account, and every email and number they have is on it.',
  }),
  app('app/src/components/AlreadyHere.jsx', {
    id: 'already-in-the-church', name: 'The office is told who is already here, before bringing anybody in (DR-2669)',
    purpose: 'The same name waiting and in the church, with what they already do: the same person, or two different people',
    reads: [{ res: 'db:church_two_people', file: 'infra/supabase/migrations-auto/0506-somebody-already-here-is-known.sql', token: 'FROM church_two_people' }],
    writes: [{ res: 'db:church_two_people', file: 'infra/supabase/migrations-auto/0506-somebody-already-here-is-known.sql', token: 'INSERT INTO church_two_people' }],
    ends: 'The two are made one, or the church is not asked about that pair again.',
  }),
  app('app/src/components/HeartedBy.jsx', {
    id: 'who-hearted-it', name: 'Who hearted a lesson, by name (DR-2670)',
    purpose: 'Somebody of the same church or family sees whose heart is on a lesson, and reads it too; anybody can turn their own name off',
    reads: [{ res: 'db:content_reactions', file: 'infra/supabase/migrations-auto/0507-who-hearted-it.sql', token: 'FROM content_reactions' }, { res: 'db:heart_names_off', file: 'infra/supabase/migrations-auto/0507-who-hearted-it.sql', token: 'FROM heart_names_off' }],
    writes: [{ res: 'db:content_reactions', file: 'app/src/lib/likes-store.js', token: "rpc('react_to'" }, { res: 'db:heart_names_off', file: 'infra/supabase/migrations-auto/0507-who-hearted-it.sql', token: 'INSERT INTO heart_names_off' }],
    ends: 'The reader opens a lesson because somebody they know hearted it.',
  }),
  app('app/src/modules/properties/people-cloud.js', {
    id: 'a-place-on-the-rentals', name: 'Someone is given a place on the rentals, by name (Poe Properties, DR-2473)',
    purpose: 'One invitation holds the name, the number and the email; whichever they sign in with opens it',
    reads: [{ res: 'db:property_access_invites', file: 'app/src/modules/properties/cloud.js', token: "from('property_access_invites')" }],
    writes: [{ res: 'db:property_access_invites', token: "from('property_access_invites')" }],
    ends: 'claim_property_access gives them what was checked, lets in a tenant whose address is on a home (0433), and the People tab shows them by name.',
  }),
  app('app/src/lib/who-is-who.js', {
    id: 'who-is-who', name: 'Who each person is, from every record kept of them, and whether it is connected (DR-2501)',
    purpose: 'An owner sees at a glance who signed in and what they already are in the spaces they run',
    reads: [{ res: 'db:rental_tenancies', token: "'who_is_who'" }],
    writes: [],
    ends: 'Signups and Tenants in the app show each record and the count of people not connected.',
  }),
  app('app/src/modules/properties/connect-cloud.js', {
    id: 'a-tenant-is-connected', name: 'A tenant says which home is theirs, and an owner lets them in (Poe Properties, DR-2497)',
    purpose: 'Somebody whose sign-in matched no home writes to the owners at once, and each home tells what happened with its tenant',
    reads: [{ res: 'db:home_asks', token: "'people_who_wrote'" }, { res: 'db:home_ask_words', token: "'my_home_ask'" }],
    writes: [{ res: 'db:home_asks', token: "'write_about_my_home'" }, { res: 'db:home_ask_words', token: "'answer_somebody'" }],
    ends: 'An owner connects them (connect_to_home) and what was said is the first page of their thread.',
  }),
  app('app/functions/api/device-link.js', {
    id: 'tv-signin-mint', name: '/api/device-link (turns an approval into a session)',
    purpose: 'Claims an approved link once with the service role and hands the TV a one-time session.',
    reads: [{ res: 'db:device_link#approved', token: 'device_link_claim' }],
    writes: [{ res: 'auth:session#tv', token: '/auth/v1/verify' }],
    seeds: ['tv-signin'],
  }),
  // DR-0736: a person's contacts come from the phone in their hand (the Contact
  // Picker where the phone has it, a .vcf file everywhere) and are kept on their
  // own server, read by them alone; the device list is the cache. Nothing is
  // merged with anyone's account; a match is a hint with its reason.
  app('app/src/lib/contacts-store.js', {
    id: 'contacts-from-the-phone', name: 'Contacts from the phone (Messages \u2192 Add a contact)',
    purpose: 'A person brings their phone\u2019s contacts into the app, sees the plan first (new, already saved, already on PoeTech), and keeps them on their own server, theirs alone.',
    reads: [
      { res: 'db:contacts', token: "from('contacts')" },
      { res: 'file:vcf', file: 'app/src/lib/vcard-parse.js', token: 'parseVCardFile' },
    ],
    writes: [{ res: 'db:contacts', token: "from('contacts').upsert" }],
    seeds: [],
  }),
  // A SEALED MESSAGE OPENS ON EVERY DEVICE (DR-0737). Each device publishes its
  // own public key; a message is sealed once and wrapped for every device of
  // both people. The private half never leaves the device that made it.
  app('app/src/lib/direct-messages-sync.js', {
    id: 'sealed-messages-for-every-device', name: 'Sealed messages, every device (Messages)',
    purpose: 'A direct message is sealed end to end for every device of both people, so it opens on each phone and desktop they hold; the server stores only ciphertext.',
    reads: [
      { res: 'db:dm_device_keys', token: "from('dm_device_keys').select" },
      { res: 'db:direct_messages', token: "from('direct_messages').select" },
    ],
    writes: [
      { res: 'db:dm_device_keys', token: "from('dm_device_keys')" },
      { res: 'db:direct_messages', token: "from('direct_messages').insert" },
    ],
    seeds: [],
  }),
  // A LAN DEVICE BELONGS TO A PERSON (DR-0830). The church device register
  // (0056) holds the MACs a real scan read; 0256 adds whose device each is,
  // set only by an editor's hand. The person's record reads it back.
  app('app/src/lib/church-devices-sync.js', {
    id: 'device-register', name: 'Device register (Devices, church infrastructure)',
    purpose: 'The church’s devices as identified assets with specs, status, steward and, since 0256, the person each one belongs to, assigned from the roster by an editor.',
    reads: [{ res: 'db:church_devices', token: "remoteTable: 'church_devices'" }],
    writes: [{ res: 'db:church_devices', token: "remoteTable: 'church_devices'" }],
    seeds: ['person-record'],
  }),
  // EVERYTHING ON RECORD FOR A PERSON (DR-0828): the Known fold on the Admin
  // roster reads the rows a steward may already read and says what the cloud
  // never holds.
  app('app/src/lib/person-record-sync.js', {
    id: 'person-record', name: 'Everything on record for a person (Admin → Known)',
    purpose: 'One read per roster row: sign-in doors, the ways to reach them, the devices seen (message devices, presence) and the LAN devices assigned to them with the MAC the scan recorded; absences stated, nothing painted.',
    reads: [
      { res: 'db:dm_device_keys', token: "from('dm_device_keys')" },
      { res: 'db:church_devices', token: "from('church_devices')" },
    ],
    writes: [],
    seeds: [],
  }),
  // A DOOR SHARES ITS CAMERAS WITH ITS HOUSEHOLD (DR-0841): the landlord
  // mints a camera grant on the NAS (DR-0778) for a door and the tenancy row
  // carries it (0258); the tenant's Cameras tab reads it from their own row.
  app('app/src/modules/properties/door-cameras.js', {
    id: 'door-cameras', name: 'A door shares its cameras with its household (Properties → Cameras)',
    purpose: 'The landlord picks the cameras at a door, the NAS mints a grant for that door, the tenancy row carries the token and a plain note; the household reads it as their Cameras tab; taking it back clears the row and revokes the grant on the NAS.',
    reads: [{ res: 'db:rental_tenancies', token: "from('rental_tenancies')" }],
    writes: [{ res: 'db:rental_tenancies', token: "from('rental_tenancies')" }],
    seeds: [],
  }),
  // EVERY TAB OPEN AND FUNCTION EXERCISED (0073, DR-0819): the shell records a
  // view per tab and a use per function into usage_events; each person owns
  // and can delete their own trail.
  app('app/src/lib/usage-events.js', {
    id: 'usage-record', name: 'Usage recorded (every tab open, every function exercised)',
    purpose: 'recordView on each tab open and recordUse on each function exercised write one usage_events row per event for the signed-in person; the aggregate, the per-person read (0145) and the calendar (0259) all read from here.',
    reads: [],
    writes: [{ res: 'db:usage_events', token: "from('usage_events')" }],
    seeds: ['usage-calendar'],
  }),
  // WHEN, AND BY WHOM (DR-0843): the governor's calendar of opens and uses per
  // person per day (0259 over usage_events), on Admin → Users & usage.
  app('app/src/lib/usage-calendar-sync.js', {
    id: 'usage-calendar', name: 'When, and by whom, the apps are used (Admin → Users & usage)',
    purpose: 'Per person, per day, per kind, a count from usage_events: who has done the evaluating and their share, the weekdays the apps are used most, and each person\'s calendar; counts only, never a view name.',
    reads: [{ res: 'db:usage_events', token: "usage_calendar_metrics" }],
    writes: [],
    seeds: [],
  }),
  // DR-2456: the Academy's tables and walls, declared before the pages that use them exist.
  app('infra/supabase/migrations-auto/0419-academy-accounts-and-walls.sql', {
    id: 'academy-walls', name: 'The Academy\u2019s records and walls',
    purpose: 'Keeps students, products, purchases and study records apart from the household, and decides in the database who opens a paid lesson.',
    reads: [
      { res: 'db:academy_customers', token: 'public.academy_customers' },
      { res: 'db:academy_products', token: 'public.academy_products' },
      { res: 'db:academy_entitlements', token: 'public.academy_entitlements' },
      { res: 'db:academy_lessons', token: 'public.academy_lessons' },
      { res: 'db:academy_media', token: 'public.academy_media' },
      { res: 'db:academy_progress', token: 'public.academy_progress' },
      { res: 'db:academy_notes', token: 'public.academy_notes' },
      { res: 'db:academy_worksheet_answers', token: 'public.academy_worksheet_answers' },
    ],
    writes: [
      { res: 'db:academy_customers', token: 'ALTER TABLE public.academy_customers' },
      { res: 'db:academy_products', token: 'ALTER TABLE public.academy_products' },
      { res: 'db:academy_entitlements', token: 'ALTER TABLE public.academy_entitlements' },
      { res: 'db:academy_lessons', token: 'ALTER TABLE public.academy_lessons' },
      { res: 'db:academy_media', token: 'ALTER TABLE public.academy_media' },
      { res: 'db:academy_progress', token: 'ALTER TABLE public.academy_progress' },
      { res: 'db:academy_notes', token: 'ALTER TABLE public.academy_notes' },
      { res: 'db:academy_worksheet_answers', token: 'ALTER TABLE public.academy_worksheet_answers' },
    ],
    seeds: [],
    ends: 'A student opens what they own and nothing else.',
  }),
  app('infra/supabase/migrations-auto/0420-academy-quizzes-and-certificates.sql', {
    id: 'academy-quizzes', name: 'Academy quizzes and certificates',
    purpose: 'Grades quizzes in the database, issues a completion certificate only when the course is finished, and lets anyone with the code check it.',
    reads: [
      { res: 'db:academy_admins', token: 'public.academy_admins' },
      { res: 'db:academy_quizzes', token: 'public.academy_quizzes' },
      { res: 'db:academy_quiz_questions', token: 'public.academy_quiz_questions' },
      { res: 'db:academy_quiz_keys', token: 'public.academy_quiz_keys' },
      { res: 'db:academy_quiz_attempts', token: 'public.academy_quiz_attempts' },
      { res: 'db:academy_certificates', token: 'public.academy_certificates' },
    ],
    writes: [
      { res: 'db:academy_admins', token: 'ALTER TABLE public.academy_admins' },
      { res: 'db:academy_quizzes', token: 'ALTER TABLE public.academy_quizzes' },
      { res: 'db:academy_quiz_questions', token: 'ALTER TABLE public.academy_quiz_questions' },
      { res: 'db:academy_quiz_keys', token: 'ALTER TABLE public.academy_quiz_keys' },
      { res: 'db:academy_quiz_attempts', token: 'ALTER TABLE public.academy_quiz_attempts' },
      { res: 'db:academy_certificates', token: 'ALTER TABLE public.academy_certificates' },
    ],
    seeds: [],
    ends: 'A certificate exists only for a finished course, and anyone with its code can check it.',
  }),
];

// Every service rider and loop reads nas:services (the install services-sync
// did) — declared once here instead of on each node.
for (const n of NODES) {
  if (n.kind === 'nas' && n.id !== 'services-sync' && String(n.rider).startsWith('service:')) {
    n.reads = [...(n.reads || []), { res: 'nas:services', file: 'infra/nas-loops/services.json', token: n.rider ? n.rider.split(':')[1] : n.id }];
  }
}

// Every workflow's run result is a written resource; the flow proof reads it.
for (const n of NODES) {
  if (n.kind === 'workflow') {
    n.writes = [...(n.writes || []), { res: `gh:run:${n.workflow}`, token: n.runToken || 'runs-on:' }]; // a caller's run is its `uses:` line
  }
}
const proof = NODES.find((n) => n.id === 'flow-proof');
proof.reads = [
  ...proof.reads,
  ...NODES.filter((n) => n.kind === 'workflow').map((n) => ({ res: `gh:run:${n.workflow}`, file: 'scripts/system-flow-proof.mjs', token: 'actions/workflows/' })),
];

// ---------------------------------------------------------------------------
// RESOURCES — what each carrier is, how it is measured live, sinks + sources.
// proof: { ts, fresh (days), consumed (SQL predicate), where (facet) }.
// ---------------------------------------------------------------------------
const RESOURCES = {
  'db:academy_customers': { label: 'Academy customers' },
  'db:academy_products': { label: 'Academy products' },
  'db:academy_entitlements': { label: 'Academy entitlements' },
  'db:academy_lessons': { label: 'Academy lessons' },
  'db:academy_media': { label: 'Academy media' },
  'db:academy_progress': { label: 'Academy progress' },
  'db:academy_notes': { label: 'Academy notes' },
  'db:academy_worksheet_answers': { label: 'Academy worksheet answers' },
  'db:feedback': { label: 'feedback notes', proof: { ts: 'submitted_at', fresh: 14, consumed: "triage_status <> 'new'", where: "feedback_text !~* '^\\s*\\[learn engagement\\]'" } },
  'db:feedback#triaged': { label: 'feedback notes a steward has answered', proof: { ts: 'submitted_at', fresh: 30, where: "triage_status <> 'new' AND feedback_text !~* '^\\s*\\[learn engagement\\]'", consumed: "triage_status IN ('fixed','declined')" } },
  'db:concerns': { label: 'concerns', proof: { ts: 'updated_at', fresh: 21 } },
  'db:projects': { label: 'projects', proof: { ts: 'updated_at', fresh: 30 } },
  'db:incidents': { label: 'service-desk incidents', proof: { ts: 'updated_at', fresh: 60, consumed: "status IN ('resolved','closed','done','declined','duplicate')" } },
  'db:board_tasks': { label: 'board tasks', proof: { ts: 'updated_at', fresh: 14, consumed: "status = 'done'" } },
  'db:discussions': { label: 'discussions and hand-offs', proof: { ts: 'updated_at', fresh: 30 } },
  'db:decision_readouts': { label: 'the decision board’s daily record', proof: { ts: 'created_at', fresh: 3 } },
  'db:system_flow_proof': { label: 'the flow proof’s own readings', proof: { ts: 'measured_at', fresh: 1 } },
  'db:ops_commands': { label: 'operations queue', proof: { ts: 'created_at', fresh: 30, consumed: "status <> 'queued'" } },
  'db:ops_commands#finished': { label: 'operations finished by the NAS', proof: { ts: 'finished_at', fresh: 30, where: 'finished_at IS NOT NULL' } },
  'db:agent_inbox#lesson': { label: 'lessons sent from the app', proof: { ts: 'created_at', fresh: 30, where: "tags ? 'lesson' AND NOT tags ? 'voice' AND NOT tags ? 'voice-transcript' AND NOT tags ? 'voice-failed'", consumed: "tags ? 'mirrored'" } },
  'db:agent_inbox#voice': { label: 'spoken lessons waiting for Whisper', proof: { ts: 'created_at', fresh: 30, where: "tags ? 'voice'", consumed: "tags ? 'voice-transcribed' OR tags ? 'voice-failed'" } },
  // DR-1172. `consumed` is research-answered, written on the item only once its
  // answer row exists — so an item that nothing has looked into reads as still
  // waiting here exactly as it does on the screen, and a claimed-but-unanswered
  // row is NOT counted as done.
  'db:agent_inbox#research': { label: 'links and questions he sent to look into', proof: { ts: 'created_at', fresh: 30, where: "tags ? 'research' AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements_text(tags) t WHERE t LIKE 'of:%')", consumed: "tags ? 'research-answered'" } },
  'db:agent_inbox#research-answer': { label: 'what came back about a link or a question he sent, marked unverified', proof: { ts: 'created_at', fresh: 30, where: "tags ? 'research-answer' OR tags ? 'research-failed'", consumed: "tags ? 'research-answered'" } },
  'db:agent_inbox#lesson-review': { label: 'members\u2019 lessons the Governor decided', proof: { ts: 'reviewed_at', fresh: 30, where: "tags ? 'lesson-approved' OR tags ? 'lesson-declined'", consumed: "tags ? 'review-mirrored'" } },
  'db:agent_inbox#voice-transcript': { label: 'spoken lessons written down', proof: { ts: 'created_at', fresh: 30, where: "tags ? 'voice-transcript'", consumed: "tags ? 'mirrored'" } },
  'hosted:lesson-published': { label: 'a member\u2019s lesson marked published by the reader (DR-0639)' },
  'db:agent_inbox#lesson-published': { label: 'members\u2019 lessons published', proof: { ts: 'created_at', fresh: 30, where: "tags ? 'lesson-published'", consumed: "tags ? 'messaged:published'" } },
  'gh:repo:poetech-learn-originals': { label: 'the private repository of paid Learn picture originals', sink: 'Permanent storage the owner approved 2026-11-25; the storage gate in the same workflow reads its verdict.json back before any paid picture, and a person restores from it.' },
  'gh:branch:kids-episode-media': { label: 'Episode narration lines (media branch)', sink: 'A session fetches the branch to mix the episode (the sandbox cannot reach Actions artifacts); nothing else reads it, and each run replaces it.' },
  'gh:step-summary': { label: 'the run summary a person reads on the Actions page', sink: 'A person reads it: each tower\'s line says reached-and-set, dark-and-declared-so, or off-and-correct (DR-0012). It is deliberately not a rolling issue -- a lane that reports drift on two boxes every 6 hours would file an issue per run, and a witness nobody reads is worse than none (DR-0975).' },
  'tower:stay-up': { label: 'what a 4070 tower is actually set to (sleep, Fast Startup, update hours, the Tailscale service, the PoeTech-StayUp task)', source: 'Written by the tower itself, never by us: infra/device-availability/stay-up.ps1 runs there as a SYSTEM scheduled task at every boot and every 6 hours. It cannot be written from CI because an SSH session into Windows is never elevated (measured 2026-12-15: "This command requires administrator privileges"), which is exactly why the box keeps itself and the lane only reads.' },
  'tower:writer': { label: 'whether a tower\'s Ollama is listening on 11434', source: 'Written by Ollama on the tower when a person or its own service starts it. Measured 2026-12-15 on run 49636137474: the LEFT tower answered and the RIGHT tower did not, which is why no house writer answered and 164 lesson rows waited. The lane reads the port; starting it is a DR-0012 role question for the Governor, since the RIGHT tower feeds the wall.' },
  'file:kids-episode-script': { label: 'Bible Adventures episode script', source: 'Written by hand into the repo (scripts/kids-episode/<id>.episode.json); every KJV line in it is copied from app/public/bible/kjv by the episode builder, never typed.' },
  'db:church_site_archive': { label: 'the church office\u2019s calendars, letters and flyers, kept', sink: 'Members of the church read it in the archive under Times, by year and month (DR-1596).' },
  'db:church_calendar_leads': { label: 'the unit leaders the church office names', sink: 'A named leader may add events for their unit; the office reads and changes the list under Times (DR-1644).' },
  'db:church_calendar_reads': { label: 'the first reader’s memory (DR-1644)', source: 'Written only by church_calendar_keep_read() (0343), the paid reader’s door. Nothing writes it on the house any more: calendar_book took its place (DR-2630). Kept, and its walls still proven.' },
  'db:calendar_book': { label: 'what Ari found for the calendar, and what became of it', sink: 'calendar_gather reads it each day, so what a person changed or took off is never put back (DR-2630).' },
  'db:calendar_log': { label: 'what was put on, changed, taken off and left off the church calendar', sink: 'Whoever oversees the calendar reads it under What changed on the calendar (DR-2630).' },
  'db:study_sheets': { label: 'each week’s Bible Study points', sink: 'Anybody opens the newest, or an earlier week, under From the Office (DR-2631).' },
  'db:calendar_sends': { label: 'each send to the live calendar, by its own name', sink: 'calendar_save reads it, so a thing sent twice by a weak signal is added once (DR-2618).' },
  'db:events': { label: 'a family\u2019s and a business\u2019s own events', sink: 'The live calendar shows them to the people of that space (DR-2618).' },
  'db:church_calendar_sends': { label: 'each send of a calendar event, by its own name', sink: 'church_calendar_post_once reads it, so an event sent twice by a weak signal is added once.' },
  'db:ministry_ops': { label: 'the church office\u2019s calendar events and ministry operations', sink: 'Members read the calendar and the office reads its operations in the app; an archived event is read in the archive (DR-1596).' },
  'db:direct_messages': { label: 'Messages', sink: 'The member reads the Message in their own Messages thread and may reply; a reply is an ordinary Message to Darrell (DR-0639).' },
  'gh:workflow-gap': { label: 'work that has waited too long, on one rolling issue', sink: 'Read first by a building session, by its label; closed by the same run when nothing waits (DR-2326).' },
  'db:agent_inbox#poetech': { label: 'PoeTech requests relayed to the inbox', proof: { ts: 'created_at', fresh: 60, where: "tags ? 'tell-poetech'" },
    sink: 'The database puts each one on the feedback list as it lands (0384 build_request_filed), and find_workflow_gaps() puts back any it missed (DR-2326).' },
  'hosted:lesson-mirror': { label: 'lessons carried to the cloud reader (DR-0614)' },
  'hosted:lesson-progress': { label: 'the lesson builder\u2019s progress on the hosted copy: captured, its PR, the lesson id (DR-0672)' },
  'db:agent_inbox#lesson-progress': { label: 'lessons the builder has captured', proof: { ts: 'created_at', fresh: 30, where: "tags ? 'lesson-captured'" } },
  'db:saved_prompts': { label: 'kept prompts', proof: { ts: 'last_used_at', fresh: 30, consumed: 'use_count > 1' } },
  'db:agent_tasks': { label: 'questions to the models', proof: { ts: 'created_at', fresh: 30, consumed: "status <> 'queued'" } },
  'db:agent_tasks#answered': { label: 'answers from the NAS agent', proof: { ts: 'updated_at', fresh: 30, where: "status IN ('done','failed','error')" } },
  'db:family_secure_config': { label: 'family key published', proof: { ts: 'updated_at', fresh: 365 } },
  'db:choir_sermons': { label: 'service record', proof: { ts: 'updated_at', fresh: 14, consumed: 'service_date IS NOT NULL' } },
  'db:choir_songs': { label: 'songs', proof: { ts: 'created_at', fresh: 60 } },
  'db:video_transcripts': { label: 'service transcripts', proof: { ts: 'created_at', fresh: 7, consumed: "length(coalesce(text,'')) > 0" } },
  'db:video_harvests': { label: 'harvests recorded', proof: { ts: 'updated_at', fresh: 60 } },
  'db:sermon_video_stats': { label: 'video reach', proof: { ts: 'fetched_at', fresh: 2 } },
  'db:church_service_segments': { label: 'order of service', proof: { ts: 'updated_at', fresh: 30 } },
  'db:_sovereign_replay': { label: 'the live database’s migration ledger', proof: { ts: 'applied_at', fresh: 30 } },
  // TV sign-in rows live at most ten minutes plus the hour-late sweep, so a
  // freshness reading would read "stale" on any quiet day; they are carriers,
  // not records (DR-0658).
  'db:device_link': { label: 'TV sign-in requests (ten minutes each)' },
  'db:device_link#approved': { label: 'TV sign-in requests a phone approved' },
  'db:device_link_rate': { label: 'TV sign-in look-ups, metered per person', sink: 'Read only by device_link_meter inside the database to refuse the 21st look-up in ten minutes; swept after an hour.' },
  'auth:session#tv': { label: 'a TV’s signed-in session', sink: 'The television keeps it and uses the app as that person; nothing else reads it.' },

  'event:use-prompt': { label: '“Put it in the box” (reuse a prompt)' },
  'event:nas-funnel-report': { label: 'the nas-funnel-report dispatch (the NAS says its public road is dark, or healed) (DR-1619)' },
  'event:lesson-waiting': { label: 'the lesson-waiting dispatch (a lesson row landed, or a build reached a milestone)' },
  'device:family-key': { label: 'the family key on this device' },
  'code:lessons': { label: 'lessons written into the classes' },
  'db:lesson_versions': { label: 'every writer\u2019s version of a teaching, gated and kept (DR-0669)' },
  'db:speaker_plan_film_parts': { label: 'the pieces a speaker’s video is sent and read in (DR-2660)' },
  'db:speaker_plan_films': { label: 'the videos and sound in a speaker’s lesson, and their pieces (DR-2660)' },
  'db:speaker_plan_pictures': { label: 'the pictures in a speaker’s lesson, seen by whoever may read that lesson (DR-2660)' },
  'db:speaker_plans': { label: 'lessons speakers wrote or uploaded, theirs until they send them (DR-2549)' },
  'db:request_talk': { label: 'what was said about one request before it is built (DR-2548)' },
  'db:priority_people': { label: 'whose asking is the yes, chosen by the owners (DR-2343)' },
  'db:lesson_sources': { label: 'the words behind each lesson, kept as they came (DR-2341)' },
  'db:lesson_older_versions': { label: 'every earlier version of a redone lesson (DR-2341)', sink: 'Kept for going back and for reading how a lesson was; written by the database when a redo replaces a version.' },
  'db:lesson_redo_orders': { label: 'what Darrell asked to have redone, and for which lessons (DR-2341)' },
  'db:lesson_redo_items': { label: 'each lesson in a redo, where it stands and how to go back (DR-2341)' },
  'db:lesson_decisions': { label: 'Darrell\u2019s choice or merge of the versions, and its outcome (DR-0669)' },
  'db:lesson_builder_settings': { label: 'the writer mode, the backfill request, and what the builder sees (DR-0669)' },
  'db:curriculum_courses': { label: 'the NAS copy: courses', sink: 'Carried with each lesson so the copy is whole; the reader takes course facts from the bundle today (DR-0677 Phase 2 reads them).' },
  'db:curriculum_lesson_verse_spans': { label: 'the NAS copy: every quotation and the verse it names', sink: 'Derived from the lessons for the verse gate and for looking a verse up across the school; rewritten whole on every sync (DR-0677).' },
  'db:curriculum_sync_runs': { label: 'the receipt of every lessons sync and its parity verdict', sink: 'A steward reads the verdict and the drifted lesson ids; the workflow summary carries the same (DR-0677).' },
  'gh:actions-fleet': { label: 'every workflow GitHub knows, with its state and exact run count', source: 'Written by GitHub itself, never by us: the Actions API is the only place a workflow’s disabled_manually / disabled_inactivity state and its retained run count exist. A checkout cannot say whether a workflow has ever run, which is exactly why the census must ask (DR-1140).' },
  'file:audit-findings': { label: 'surface audit findings', source: 'Written by scripts/surface-audit.mjs, run on the NAS every 30 minutes and by an agent before a commit; the committed file is what the app reads.' },
  'db:transactions': { label: 'the family ledger', source: 'Written by every family device through lib/transactions-sync.js (imports, edits, deletes); the family-books-probe counts it.' },
  'file:decision-ledger': { label: 'the decision ledger', source: 'The decision records in docs/decisions, written by the sessions that decide.' },
  'file:app/src/lib/lesson-sources.json': { label: 'the sources behind a lesson’s researched figures', source: 'Written by the research pass that follows a NAS lesson build (the session that reads the public record and names each publisher, url and the strings its page must say; DR-0750); the witness reads it back from the publishers on a GitHub runner.' },

  'mail:church-office': { label: 'the church office’s emails', source: 'The church office (bg@thechurchofthelivinggod.com) emails the order of service, announcements, the calendar and PROCLAIM to the church mailbox.' },
  'mail:lesson': { label: 'forwarded “Lesson.” mail', source: 'Darrell forwards a lesson from his own mailbox.' },
  'yt:channel': { label: 'the church’s YouTube channel', source: 'The church publishes each service on its channel.' },
  'gh:branch': { label: 'a pushed branch', source: 'An agent session or a person pushes a branch.' },
  'gh:pr-advice': { label: 'the "owner, merge main" comment on a PR', sink: 'The owner of the PR reads it and merges main (DR-0644); nothing else reads it.' },
  'gh:automerge-dispatch': { label: 'the auto-merge sweep dispatched after PRs were refreshed' },
  'gh:dispatch': { label: 'a hand dispatch', source: 'A person or a session dispatches a remote-hands workflow on purpose.' },
  // Written by announce-bearer-sync (DR-1159): a value installed on the repository for its workflows to read, masked on the way in and never printed; it arrives by the runner over the tailnet, never by a hand.
  'gh:secret': { label: 'a repository secret' },
  'gh:signal-pr': { label: 'the lesson signal PR (#1346)' },
  'gh:lesson-bell': { label: 'the lesson inbox bell PR (#1879)' },
  'gh:pr': { label: 'pull requests' },
  'gh:check': { label: 'the gates’ verdict' },
  'gh:main': { label: 'main (merged)' },
  'gh:deploy-heal': { label: 'a deploy dispatch' },
  'gh:migrate-heal': { label: 'a migration dispatch' },
  'gh:rls-dispatch': { label: 'the isolation matrix dispatch' },
  'gh:heal-nas': { label: 'a NAS heal dispatch' },
  'gh:incident': { label: 'incident issues (the downtime ledger)' },
  'gh:research-lead': { label: 'an unverified research lead in a run’s summary (DR-1127)', sink: 'A session or a steward reads the lead and proves it in this repo before anything is written down; the road marks every answer verified:false, so nothing machine-readable may consume it — a consumer here would be a claim nobody checked.' },
  'gh:release': { label: 'the app release' },
  'gh:review-issue': { label: 'due re-review items', sink: 'A due re-review opens an issue a steward works; the ledger itself is the record.' },
  'site:poetech.us': { label: 'the live site' },
  'http:llm': { label: 'Ari\u2019s road, /llm, on the NAS', route: '/llm' },
  'site:thechurchofthelivinggod.com': { label: 'the church\u2019s public website', source: 'The church office publishes announcements, events and service times on its own website; the app reads, never writes, there.' },
  'site:preview': { label: 'a branch preview of the app (Vercel), never the live site', source: 'Built by the Vercel GitHub integration from every branch push; nothing in this repository writes it, and it serves no family data (lib/preview-isolation.js).' },
  // Cloudflare's own record of what it believes is deployed. Nothing here can
  // write it, which is exactly why #2057 ran five days on inference: the
  // ledger re-measured the symptom 35 times and never asked the authority.
  'cf:pages-api': { label: "Cloudflare's Pages API", source: 'Cloudflare holds the deployment and routing state; this repository can only ask it, and until #2057 nothing ever did.' },
  'hosted:db': { label: 'the retired hosted database' },
  'http:nas-photos': { label: 'photo server on the NAS', route: '/nas-photos' },
  'db:house_files': { label: 'The house’s private shelf', source: 'The family’s twelve voices are put on it directly, never from the repository and never by a screen; only the house’s key reads it (DR-2624).' },
  'db:parishioners': { label: 'The church roll', source: 'The church office keeps it by hand; no screen of ours fills it yet, and it is empty live. A screen for it is a DR-2509 gap, re-review 2027-01-04.' },
  'http:api.bfl.ai': { label: 'Black Forest Labs image API (FLUX), prepaid credits', source: 'An outside paid provider: generates the text-free thumbnail masters for the Learn presentation pipeline; the workflow spends at most its per-run cap (DR-0076 budget brake).' },
  'nas:house-devices': { label: 'which machines the house can still reach (last-run.json and state.json on the NAS)', sink: 'A ledger and a bell: the family is rung once on the ntfy topic and loops-health.yml reads last-run.json over SSH, which this graph does not model as a read (DR-1882).' },
  'nas:learn-thumbs': { label: 'the paid Learn pictures kept on the NAS (masters + each run\u2019s ledger)', sink: 'The durable copy of pictures already paid for, kept because the GitHub artifact expires and the runner cache evicts in 7 days; a person reads it at /volume1/PoeTech/learn-thumbs, and a later publish or re-compose step reads the masters from here rather than paying again.' },
  'gh:artifact:learn-presentation-review': { label: 'the Learn thumbnail review package (records + composed images)', sink: 'The owner reviews it before approval; approved records are published to the Learn presentation store in a separate, approved step (migration 0343), never automatically.' },
  'http:api.anthropic.com': { label: 'Anthropic Messages API (lesson display titles)', source: 'An outside provider: writes the promotional title, headline and image prompt from the lesson text; every result is machine-validated and stays in review until a person approves.' },
  'nas:secret:cloudflared-token': { label: 'the Cloudflare Tunnel token on the NAS (DR-1653)', source: 'Minted only in Darrell’s own Cloudflare account (Zero Trust, Tunnels) and placed on the box by his hand; nothing in this repository can mint or write it, and its absence is the tunnel’s off switch.' },
  'nas:house-runner': { label: 'the house CI runners and the pass\u2019s ledger (DR-1810)', sink: 'The running runners ARE the product: every CI job that reads CI_RUNS_ON=house runs on them; loops-health reads /volume1/PoeTech/house-runner/last-run.json so a refusal is seen by name.' },
  'nas:cf-tunnel': { label: 'the second road out: the cloudflared container and its ledger (DR-1653)', sink: 'The running tunnel IS the product: the app fails over to it (lib/sb-failover.js); loops-health reads /volume1/PoeTech/cf-tunnel/last-run.json so a down road is seen.' },
  'http:voice': { label: 'the reading voice studio', route: '/voice' },
  'http:voice-lite': { label: 'the NAS audio voice (Piper)', route: '/voice-lite' },
  'http:cams': { label: 'the family camera road on the NAS (go2rtc)', route: '/cams' },
  'http:research': { label: 'the research road on the NAS (Vane + our own SearxNG)', route: '/research' },
  'http:photo-backup': { label: 'the photo-backup road on the NAS (Immich behind the family key)', route: '/photo-backup' },
  'http:announce': { label: 'the phone bell relay’s door on the NAS (its /healthz probes ntfy)', route: '/announce' },
  'http:libraries': { label: 'the libraries road’s health door on the NAS (Jellyfin and Audiobookshelf live on the tailnet)', route: '/libraries' },
  'db:home_accounts': { label: 'a person’s own logins on the home servers, written by the NAS after the account exists (0303, DR-1121; owner reads only)' },
  'nas:home-accounts': { label: 'the home-accounts loop’s last-pass ledger on the NAS' },
  'nas:lesson-builder': { label: 'the lesson builder’s own status on the NAS (status.json; --status)' },
  'db:vault_header': { label: 'a person’s vault header: KDF parameters, salt and a verifier, never a key (0251, DR-0762; owner only)' },
  'db:vault_items': { label: 'a person’s vault records as ciphertext made in their browser (0251, DR-0762; owner only)' },
  'http:taxes': { label: 'the tax archive on the NAS', route: '/taxes' },
  'http:taxes-upload': { label: 'a tax document uploaded', route: '/taxes' },
  'nas:mirror': { label: 'the NAS repo mirror' },
  'nas:roads': { label: 'the Funnel\'s second door on 8806 (DR-1863)', sink: 'The running door IS the product: poetech.us asks it through the Cloudflare road when the Funnel is dark (functions/_lib/funnel-proxy.js); funnel-health probes 8806 so a down door is seen.' },
  'nas:clock': { label: 'the NAS loop clock' },
  'nas:services': { label: 'installed NAS services' },
  'nas:reel': { label: 'the NAS event reel' },
  'nas:smtp': { label: 'the sign-in mail sender' },
  'nas:storage': { label: 'the live file storage' },
  'nas:agent-credential': { label: 'the NAS agent’s credential' },
  'nas:claude-signin': { label: 'the Claude CLI’s sign-in on the NAS (dpoe)' },
  'nas:scribe-queue': { label: 'Scribe recordings waiting' },
  'nas:scribe-minutes': { label: 'Scribe transcripts + minutes' },
  'http:scribe-results': { label: 'what each recording became, read back', route: '/scribe' },
  'nas:ytzero-inbox': { label: 'the chosen-channels inbox', sink: 'Darrell reads it himself at its LAN page (port 3701); it is a personal inbox by design, not data another workflow uses.' },
  'auth:users': { label: 'sign-in accounts' },
  'db:platform_switches': { label: 'platform-wide switches the Governor flips (downloads, DR-1656)', sink: 'Read back by every download door in the app (downloads_open); the row is the switch, so its consumer is the app itself.' },
  'db:member_subscriptions': { label: "each PoeTech+ member's own paid tier (written only by the Stripe webhook)" },
  'db:book_conversations': { label: "each book's purchaser-gated conversation and reviews (0051, 0324)", source: 'Written by holders of the book through RLS (user_owns_book); the app reads the review summary through book_review_summary(), numbers only.' },
  'local:book-reviews': { label: "the device's own copy of the reviews it left (book-reviews.js)", sink: 'Read back by the Bookstore and the storefront on this device until the cloud row answers.' },
  'http:deliver': { label: 'what a paid checkout bought, said to the app (never a key, an amount or a card)', sink: 'The app reads it once on return from Stripe and builds the book itself; nothing else consumes it.' },
  'local:book-entitlements': { label: "the device's own record of the books it holds (entitlements.js)", sink: 'Read back by the Bookstore and the storefront on this device; the cloud copy is the webhook\'s (book_entitlements).' },
  'db:workshop_events': { label: 'the in-person workshops the house opened, with the price that is charged (DR-1448)' },
  'db:workshop_registrations': { label: "each person's paid workshop seat (written only by the Stripe webhook)" },
  'cf:square-env': { label: 'the Square token, location and webhook key on the Pages project', source: 'The account owner pastes them in the Cloudflare dashboard (DR-1451: a value only they mint); no workflow writes them, and Cloudflare never returns them.' },
  'cf:academy-square-env': { label: 'the Academy\u2019s own Square settings on the Pages project (sandbox written by academy-square-connect)' },
  'cf:tlc-square-env': { label: 'TLC\u2019s sandbox-only Square settings on the Pages project (written by tlc-square-sandbox)' },
  'http:square-sandbox': { label: 'test payments in Square\u2019s sandbox', sink: 'The TLC office reads them back on the Revenue view; they are never written to the books (DR-2485).' },
  'http:square-webhook': { label: "Square's signed event about a payment", source: "Square sends it after a person pays on Square's own page; the signature over the notification URL + body is verified before a byte is trusted (DR-1451)." },
  'http:square-link': { label: 'a Square payment link made for one order of ours', sink: "Square's own checkout page takes the payment; what comes back is the signed webhook event and the return with the order id (DR-1451)." },
  'cf:stripe-env': { label: 'the PoeTech+ Stripe secrets on the Pages project (Cloudflare never returns the values)' },
  'http:stripe-webhook': { label: "Stripe's signed event about a PoeTech+ purchase", source: "Stripe sends it after a person pays, renews, fails a card or cancels on Stripe's own pages; the signature is verified before a byte is trusted (DR-1432)." },
  'http:checkout': { label: 'a PoeTech+ checkout started', sink: "Stripe's own checkout page takes the payment; what comes back is the signed webhook event, not this request (DR-1432)." },
  'db:push_subscriptions': { label: 'devices that asked for notifications', proof: { ts: 'last_seen_at', fresh: 30 } },
  'db:door_feedback': { label: 'door feedback + fault reports', proof: { ts: 'created_at', fresh: 30, consumed: "status <> 'new'" } },
  'db:push_outbox': { label: 'office pushes waiting', proof: { ts: 'created_at', fresh: 30, consumed: 'sent_at IS NOT NULL' } },
  'db:push_outbox#sent': { label: 'office pushes delivered', proof: { ts: 'sent_at', fresh: 30, where: 'sent_at IS NOT NULL' },
    open: { blocker: 'The drain ships OFF until a real phone is proven to receive a push (DR-0400 / DR-0334) — a phone in a person’s hand is the proof, which this session cannot hold. Until then the outbox fills and the board shows every fault.', reReview: '2026-10-01' } },
  'http:push-send': { label: 'a push sent' },
  'push:phone': { label: 'a notification on a phone', sink: 'A person reads it on their phone.' },
  'cf:push-env': { label: 'the push sender’s settings' },
  'tower:voice-studio': { label: 'the reading-voice studio on the tower' },
  'tower:openclaw': { label: 'the OpenClaw gateway on the tower', sink: 'Runs on the tower loopback behind the poetech-gate plugin; a person on the tower talks to it (role a, no channel paired), and the lane measures it into the openclaw-tower record (DR-0670).' },
  'file:dependency-audit-allowlist': { label: 'the dated decisions that hold known vulnerabilities, plus npm audit and the public threat feeds', source: 'Committed in scripts/dependency-audit-allowlist.json by the PRs that defer a finding with a why and a date (DR-1330 D3); npm audit, CISA KEV, GitHub\'s advisory database and FIRST EPSS are read on the runner (DR-1408).' },
  'file:openclaw-registry': { label: 'the OpenClaw role registry + ARMED-BY-RECORD', source: 'Committed in infra/openclaw-tower by the PRs that arm, stop or resume a role (DR-0670).' },
  'auth:hook': { label: 'the renter-portal sign-in hook', sink: 'GoTrue calls it on every renter sign-in; its effect is the renter portal’s own access, proven by the renter-portal isolation smokes.' },
  'tailnet:nodes': { label: 'the always-on devices', source: 'The tailnet itself reports which devices answer.' },
  'http:mcp': { label: 'the MCP server' },
  'web:primary-records': { label: 'the historical primary records', source: 'Yale Avalon, Cornell LII, the National Archives, Gutenberg and the other named record holders.' },
  'file:source-transcripts': { label: 'a sent video’s transcript text' },
  'http:scribe-upload': { label: 'a Scribe recording uploaded', route: '/scribe' },
  'http:supabase': { label: 'the live database’s API', route: '/sb' },
  'http:funnel': { label: 'the NAS’s public routes' },
  'db:contacts': { label: 'a person\u2019s own address book (0247, DR-0736; read by its owner alone)' },
  'db:dm_device_keys': { label: 'the public key of each device a person holds (0249, DR-0737; read by anyone signed in, written by its owner alone)' },
  'db:usage_events': { label: 'every tab open and function exercised, per person with the time (0073, DR-0819); each person owns and can delete their own trail' },
  'db:rental_tenancies': { label: 'the tenancies (0055): who lives behind which door, the lease, the rent and, since 0258, the camera grant the door shares with its household (DR-0841)' },
  'db:church_devices': { label: 'the church device register (0056): identified assets with the MACs a scan read and, since 0256, the person each belongs to (DR-0830)' },
  'file:vcf': { label: 'a phone\u2019s exported contacts file', source: 'The phone\u2019s Contacts app or Google Contacts shares it; the person uploads it in Messages.' },
  'db:household_openers': { label: 'the openers this household owns, and which are armed (0254, DR-0823)' },
  'db:opener_presses': { label: 'every press of an opener and what came back', sink: 'A steward reads it in Dev/Ops; it is append-only, with no update or delete policy, so the record of who opened the house and when cannot be tidied away.' },
  'http:openers': { label: 'a press on its way to the house', route: '/openers',
    open: { blocker: 'The Funnel mounts nothing at /openers yet, and that is on purpose: this is the only service in the fleet that drives a physical actuator on the family\u2019s house, so it ships disabled in services.json and is armed by hand rather than by a merge (DR-0823). It is recorded in the UNACTUATED section of infra/nas-transport/RECORDED-STATE.md, which is the honest state until Darrell names the opener hardware and fills in devices.json on the NAS.', reReview: '2026-11-08' } },
  'relay:opener': { label: 'the garage door, or another opener, actually moving', sink: 'The door itself is the end of this flow. Only a device that reports its own position sends anything back, and a press nobody confirmed is recorded as unanswered rather than as opened (DR-0076).' },
};

// ---------------------------------------------------------------------------
// LOOPS — the chains that must close into continuous loops.
// ---------------------------------------------------------------------------
const LOOPS = [
  { id: 'feedback-loop', name: 'Feedback → triage → the sender’s receipt → new feedback', path: ['feedback-door', 'feedback-queue'] },
  { id: 'fix-loop', name: 'Feedback → the fix ships naming it → the note reads Fixed → the sender', path: ['feedback-door', 'feedback-fixed'] },
  { id: 'ops-loop', name: 'Ops command → NAS runner → outcome back in the app', path: ['ops-queue', 'ops-runner'] },
  { id: 'models-loop', name: 'Question → NAS agent → answer in the pane', path: ['chat-pane', 'agent-consumer'] },
  { id: 'prompt-loop', name: 'Prompt sent → kept → put back in the box → sent again', path: ['one-voice', 'prompt-history'] },
  { id: 'monitor-loop', name: 'Every workflow’s run → the flow proof → the operations board', path: ['site-health', 'flow-proof', 'ops-board'],
    open: { blocker: 'The board’s escalations reach a steward, who fixes and ships; the next proof run shows the connection flowing again. That return passes through a person by design (the Governor decides), so this loop closes through the delivery lane, not a table.', reReview: '2026-10-24' } },
  { id: 'spoken-lesson-loop', name: 'A spoken lesson → our own Whisper → its words back to the speaker → the box', path: ['lesson-door', 'lesson-voice', 'lesson-inbox'] },
  { id: 'scribe-loop', name: 'A recording → our own Whisper → its words back on the Scribe screen', path: ['scribe-surface', 'scribe'] },
  { id: 'lane-loop', name: 'Merge → deploy → site witness → heal → deploy', path: ['deploy', 'site-health'] },
];

// Chains shown on the surface, in reading order (phone-first list).
const CHAINS = [
  { id: 'feedback', name: 'Feedback and triage', nodes: ['feedback-door', 'feedback-queue', 'feedback-fixed', 'feedback-receipt', 'concerns-board', 'projects', 'itsm-incidents', 'board-tasks', 'decision-board'] },
  { id: 'lessons', name: 'Lesson intake', nodes: ['lesson-mail-watch', 'lesson-door', 'lesson-voice', 'voice-intake-health', 'lesson-inbox', 'lesson-capture', 'learn'] },
  { id: 'prompts', name: 'Prompt history', nodes: ['one-voice', 'prompt-history'] },
  { id: 'ops', name: 'Operations queue', nodes: ['ops-queue', 'ops-runner', 'ops-queue-health', 'ops-surface'] },
  { id: 'models', name: 'Ask the models', nodes: ['chat-pane', 'agent-consumer'] },
  { id: 'sermons', name: 'Transcripts → sermons → The Word', nodes: ['choir-dates', 'transcript-trickle', 'transcript-backfill', 'video-stats', 'service-views', 'content-sync', 'sermon-store', 'sermon-reader', 'service-harvest', 'harvest-ledger', 'scripture-web', 'library', 'songbook', 'harvest-health', 'corpus-reconcile'] },
  { id: 'family-key', name: 'The family key', nodes: ['family-key', 'bridge-provision', 'nas-photos', 'voice-studio', 'books-taxes'] },
  { id: 'health', name: 'Site health → incidents → operations readout', nodes: ['site-health', 'level-witness', 'node-availability', 'harvest-health', 'ops-queue-health', 'ops-surface', 'ops-board', 'openclaw-tower', 'openclaw-tower-surface'] },
  { id: 'decisions', name: 'Decision readouts, the flow proof and the operations board', nodes: ['decision-board', 'flow-proof', 'ops-board', 'flow-surface'] },
  { id: 'scribe', name: 'Scribe: recording → words → back to the person', nodes: ['scribe-surface', 'scribe', 'scribe-transcribe'] },
  { id: 'lane', name: 'Delivery lane', nodes: ['auto-open-pr', 'ci', 'auto-merge', 'deploy', 'deploy-freshness', 'db-migrate', 'migrate-freshness', 'rls-isolation', 'schema-health', 'pr-janitor', 'keep-prs-current'] },
];

export const SYSTEM_FLOW = { nodes: NODES, resources: RESOURCES, loops: LOOPS, chains: CHAINS };
