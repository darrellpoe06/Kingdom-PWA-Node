-- =============================================================================
-- 0353 -- the receipt says WHY a house writer is silent, and which one (DR-1823)
-- =============================================================================
-- THREE THINGS added to 0350, nothing else. Diff it against 0350 to see that.
--
-- WHY. Measured 2026-12-08, 3:12 PM Central: the census read "set up and NOT
-- answering: ollama x3" -- both towers and the NAS's own model -- and that was
-- all this road could say. The reason sat in status.json on the NAS, in the
-- probe's own sentence, which never rides (it carries an address). So the next
-- step was a person signing in to the NAS to read it. Darrell asked that the
-- census carry the reason so nothing has to be pasted.
--
--   k_causes  one word for why a writer did or did not answer
--             (lesson_writer.py PROBE_CAUSES).
--   k_seats   which house machine the writer is (lesson_writer.py SEATS):
--             a tower by its fixed name, or the NAS's own model.
--   k_holds   the builder's hold at a vendor's limit (DR-1819), which the
--             status has written since that record and no receipt published.
--
-- All three ride by IDENTITY against these arrays, exactly as `kind` does:
-- `k[array_position(k, x)]` publishes THIS FILE'S OWN string. The probe's
-- sentence (`why`) and the writer's name are still never read here.
--
-- Idempotent: CREATE OR REPLACE of one STABLE SECURITY DEFINER function, with
-- the same signature, the same grant, and no data touched.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.lesson_queue_receipt()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  r         record;
  b         jsonb;
  v_at      timestamptz;
  v_oldest  timestamptz;
  v_roads   jsonb;
  v_shapes  jsonb;
  v_stalls  jsonb;
  v_waiting jsonb;
  v_excl    jsonb;
  v_builder jsonb;
  -- The public lists, from infra/nas-loops/lesson-queue-census.py. A key that
  -- is not one of these is dropped: the census may only speak in the words the
  -- repository already publishes.
  k_roads   text[] := ARRAY['thinking-space','lesson-voice-transcribe','research-inbox','chat-split','other'];
  k_shapes  text[] := ARRAY['voice-failed','voice-transcript','voice-waiting-for-words','build-failed','newsletter-item','canary','plain'];
  -- The failure CLASSES. The first two are lesson_builder.reason_tag()'s own
  -- prefixes (_RATE_LIMITED, _TRANSIENT) and HEAL THEMSELVES -- eligibility()
  -- reads them back off the front of the tag and waits the row out. The next
  -- seven name WHICH SITE of the builder refused it, from
  -- lesson-queue-census.py's FAILURE_SITES; 'other' is the catch-all the
  -- census assigns when a reason matches no site it knows. Identity against
  -- this array, never a shape: a shape would admit a sentence.
  k_stalls  text[] := ARRAY['rate-limited','transient',
                            'no-writer','gates','tests','no-push-token',
                            'catalog','budget','crashed','other'];
  -- systemd's own vocabulary, plus the census's 'unknown'. A word outside this
  -- set reads as 'unknown' and NEVER as stopped: an unreadable builder is not
  -- an idle one (DR-0076 section 8).
  k_service text[] := ARRAY['active','inactive','failed','activating','deactivating','reloading','unknown'];
  -- The only keys of the builder's status.json that may ever be published, and
  -- only when the value is a boolean, a small number, or (for `at`) an
  -- ISO-shaped stamp. Free text is refused by shape, because a builder's error
  -- string can quote the teaching it failed on -- a person's own words -- and
  -- this function is granted to anon.
  k_status  text[] := ARRAY['at','ok','attempts','built','failed','skipped','cycle_seconds','state','vendor_limit','house_runner','house_runner_step'];
  -- `state` rides by an ALLOWLIST, not a shape, and that is the whole reason
  -- it may ride at all (DR-1522). A shape such as ^[a-z ]+$ is SATISFIED by
  -- 'waiting on a writer for Mary Smith'; an identity match is not. These are
  -- every value readiness() and consider() can produce.
  k_states  text[] := ARRAY['ready','waiting on a writer','waiting on a push credential','stopped'];
  -- WHICH writer, same discipline (DR-1524). readiness()'s entry also carries
  -- `why` (a probe's own words) and `writer` (a NAME out of lesson-writers.json),
  -- so the entry is REBUILT from three fields and never filtered: a filter keeps
  -- whatever it did not think to remove.
  k_kinds   text[] := ARRAY['api','base','cli-local','cli-ssh','codex-cli','command','gemini-api','gemini-cli','ollama','openai','openai-api'];
  -- WHY it answered or did not, and WHICH house machine it is (DR-1823). One
  -- word each from lesson-queue-census.py's WRITER_CAUSES and WRITER_SEATS.
  k_causes  text[] := ARRAY['answering','not-set-up','stream-hold','busy','no-model','refused',
                            'timed-out','unreachable','name-not-found','no-answer','probe-crashed','other'];
  k_seats   text[] := ARRAY['tower-left','tower-right','house-model'];
  -- The builder's hold at a vendor's limit (DR-1819): one of two words.
  k_holds   text[] := ARRAY['hold','probe'];
  -- Where the house runner stands (DR-1831): its move, and the step refused.
  k_runner  text[] := ARRAY['register','prove','arm','wait','done','proof-failed','refused','no-credential'];
  k_rsteps  text[] := ARRAY['register','arm','read-the-proof','ask-for-the-proof'];
  -- WHY a row still waits (0328). The census's own closed set; a verdict
  -- outside it is dropped rather than relayed, the same refusal every other
  -- list here performs.
  k_whys    text[] := ARRAY['declined','waits-for-governor','no-words','deferred','rate-limited','failed','ready'];
  -- WHICH GATE refused, from lesson-queue-census.py's GATE_NAMES. A gate's name
  -- is a fixed word; its faults quote the draft and the verse and never ride.
  k_gates   text[] := ARRAY['band','bands','curriculum','depth','placement','quotation',
                             'scripture','shape','structure','title','verse','voice'];
  -- WHICH PROBLEM, not only which gate (0336). `quotation` refused four of the
  -- seven waiting teachings and naming the gate still did not decide the fix:
  -- that gate refuses five different things and they call for opposite work.
  -- The verse gate answers in its own fixed vocabulary; for the others the
  -- census matches the builder's authored prose and publishes ITS OWN kind
  -- word, because lesson_gates.py:279 and :282 interpolate a NAME into two of
  -- those strings. So a name cannot ride even when it is the adversary's.
  -- 2026-11-26 (DR-1670): three SHAPE words added. `generic-God-not-Yahweh`
  -- refused 25 of the 33 waiting rows and could not say which use, so nothing
  -- could tell a writer plainly wrong ("God is love") from a gate stricter than
  -- the rule it enforces ("the God of Abraham"). The standalone word keeps its
  -- meaning; the three constructs get their own. Still vocabulary, never prose.
  k_faults  text[] := ARRAY['God-of-a-name','God-possessive','God-the-a-title',
                             'capitalises-the-adversary','church-of-the-Living-God-name',
                             'curly-quotes','ellipsis',
                             'generic-God-not-Yahweh','lowercases-His-Name','not-the-verse',
                             'percentage','record-id','shouted',
                             'span-without-reference','unresolvable'];
  -- WHICH EXCEPTION crashed it, for lesson_builder.py:1029's `<Type>: <message>`
  -- -- the one site 0334 publishes as `other`. The census matches the token
  -- against the INTERPRETER's own BaseException subclasses plus a short stdlib
  -- list; this array is the independent second refusal. `Mary` is not an
  -- exception class and is in neither.
  k_excs    text[] := ARRAY['ArithmeticError','AssertionError','AttributeError','BadStatusLine',
                             'BaseException','BaseExceptionGroup','BlockingIOError','BrokenPipeError',
                             'BufferError','BytesWarning','CalledProcessError','ChildProcessError',
                             'ConnectionAbortedError','ConnectionError','ConnectionRefusedError','ConnectionResetError',
                             'DeprecationWarning','EOFError','EncodingWarning','EnvironmentError',
                             'Exception','ExceptionGroup','FileExistsError','FileNotFoundError',
                             'FloatingPointError','FutureWarning','GeneratorExit','HTTPError',
                             'IOError','ImportError','ImportWarning','IncompleteRead',
                             'IndentationError','IndexError','InterruptedError','IsADirectoryError',
                             'JSONDecodeError','KeyError','KeyboardInterrupt','LookupError',
                             'MemoryError','ModuleNotFoundError','NameError','NotADirectoryError',
                             'NotImplementedError','OSError','OverflowError','PendingDeprecationWarning',
                             'PermissionError','ProcessLookupError','RecursionError','ReferenceError',
                             'RemoteDisconnected','ResourceWarning','RuntimeError','RuntimeWarning',
                             'SSLCertVerificationError','SSLError','StopAsyncIteration','StopIteration',
                             'SyntaxError','SyntaxWarning','SystemError','SystemExit',
                             'TabError','TimeoutError','TimeoutExpired','TypeError',
                             'URLError','UnboundLocalError','UnicodeDecodeError','UnicodeEncodeError',
                             'UnicodeError','UnicodeTranslateError','UnicodeWarning','UserWarning',
                             'ValueError','Warning','ZeroDivisionError'];
BEGIN
  SELECT body, created_at INTO r
    FROM public.agent_inbox
   WHERE tags @> '["lesson-queue-census"]'::jsonb
     AND source = 'nas-loops'
   ORDER BY created_at DESC
   LIMIT 1;
  IF NOT FOUND THEN
    -- No census row has ever been written: the queue is UNREAD, which is not an
    -- empty queue (DR-1186). The caller is told "seen false" and says so.
    RETURN jsonb_build_object('seen', false);
  END IF;

  BEGIN
    b := r.body::jsonb;
  EXCEPTION WHEN others THEN
    b := NULL;
  END;
  IF b IS NULL OR jsonb_typeof(b) <> 'object' THEN
    -- The row exists but says nothing parseable: its own timestamp is all that
    -- is honest, and no count is invented to sit beside it.
    RETURN jsonb_build_object('seen', true, 'at', r.created_at);
  END IF;

  BEGIN
    v_at := (b ->> 'at')::timestamptz;
  EXCEPTION WHEN others THEN
    v_at := NULL;
  END;

  BEGIN
    v_oldest := (b ->> 'oldest_waiting')::timestamptz;
  EXCEPTION WHEN others THEN
    v_oldest := NULL;
  END;

  -- A COUNT OUT OF RANGE IS DROPPED, NEVER CLAMPED (DR-1186, measured on this
  -- migration's own proof run). The first shape of this function clamped into
  -- [0, 100000], and a corrupt body carrying total -5 then read back as
  -- total 0 -- a manufactured "nothing is waiting" from a row that said
  -- nothing of the kind, which is the one lie this whole lane exists to
  -- prevent. An impossible number now goes missing instead, so the reader
  -- says UNKNOWN rather than zero.
  SELECT COALESCE(jsonb_object_agg(k, v::int), '{}'::jsonb)
    INTO v_roads
    FROM jsonb_each_text(CASE WHEN jsonb_typeof(b -> 'by_road') = 'object'
                              THEN b -> 'by_road' ELSE '{}'::jsonb END) AS t(k, v)
   WHERE k = ANY(k_roads) AND v ~ '^[0-9]{1,6}$' AND v::numeric <= 100000;

  SELECT COALESCE(jsonb_object_agg(k, v::int), '{}'::jsonb)
    INTO v_shapes
    FROM jsonb_each_text(CASE WHEN jsonb_typeof(b -> 'by_shape') = 'object'
                              THEN b -> 'by_shape' ELSE '{}'::jsonb END) AS t(k, v)
   WHERE k = ANY(k_shapes) AND v ~ '^[0-9]{1,6}$' AND v::numeric <= 100000;

  -- Only the build-failed rows are counted here by the census, so this sums to
  -- by_shape's build-failed count and is {} when nothing has failed.
  SELECT COALESCE(jsonb_object_agg(k, v::int), '{}'::jsonb)
    INTO v_stalls
    FROM jsonb_each_text(CASE WHEN jsonb_typeof(b -> 'by_stall') = 'object'
                              THEN b -> 'by_stall' ELSE '{}'::jsonb END) AS t(k, v)
   WHERE k = ANY(k_stalls) AND v ~ '^[0-9]{1,6}$' AND v::numeric <= 100000;

  -- The definition travels WITH the count (the census writes it for exactly this
  -- reason), so a reader never has to assume which question was asked.
  SELECT COALESCE(jsonb_agg(x ORDER BY x), '[]'::jsonb) INTO v_excl
    FROM (SELECT x FROM jsonb_array_elements_text(
            CASE WHEN jsonb_typeof(b -> 'excludes') = 'array' THEN b -> 'excludes' ELSE '[]'::jsonb END) AS t(x)
           WHERE x ~ '^[a-z0-9][a-z0-9-]{0,59}$' LIMIT 50) s;

  -- WHICH ROWS WAIT. Rebuilt key by key (see the header): the whitelist here is
  -- the enforcement, not a convenience. A row whose id is not uuid-shaped is
  -- dropped entirely rather than published half-known, and the cap keeps one
  -- corrupt row from turning the receipt into a payload.
  SELECT COALESCE(jsonb_agg(e ORDER BY e ->> 'created_at', e ->> 'id'), '[]'::jsonb)
    INTO v_waiting
    FROM (
      SELECT jsonb_strip_nulls(jsonb_build_object(
               'id',         CASE WHEN (w ->> 'id') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN w ->> 'id' END,
               'created_at', CASE WHEN (w ->> 'created_at') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9:.+Z-]{5,30}$' THEN w ->> 'created_at' END,
               'source',     CASE WHEN (w ->> 'source') = ANY(k_roads)  THEN w ->> 'source' END,
               'shape',      CASE WHEN (w ->> 'shape')  = ANY(k_shapes) THEN w ->> 'shape'  END,
               'stall',      CASE WHEN (w ->> 'shape')  = 'build-failed'
                                   AND (w ->> 'stall')  = ANY(k_stalls) THEN w ->> 'stall' END,
               -- The VERDICT and the TRY COUNT (0328). `ready` means the builder
               -- should take it; `deferred`, and a `failed` whose tries have run
               -- out, mean it was handed to the hourly Routine on purpose. The
               -- THRESHOLD is deliberately absent: it belongs to the builder's
               -- own environment, so the count travels and the comparison is
               -- the reader's.
               'why',        CASE WHEN (w ->> 'why') = ANY(k_whys) THEN w ->> 'why' END,
               -- THE CAUSE ITSELF (0335). `stall` says which SITE refused and
               -- read `other` for six rows for six days; these two say WHAT
               -- refused, and the box writes them with no key and no hand.
               -- Both are vocabulary and neither is prose: a gate's NAME out of
               -- k_gates, and an exception CLASS NAME out of k_excs, each
               -- returned as THIS ARRAY'S OWN element via array_position so the
               -- row's own bytes never ride. A fault's text is not read on
               -- either side -- it quotes the draft and the verse.
               --
               -- ABSENT IS UNREAD, NEVER "NO CAUSE" (DR-0076 section 8): the
               -- census omits these when it could not read the builder's
               -- records, so a missing key means nobody looked, and the reader
               -- says so rather than reporting a clean build.
               'gates',      (SELECT CASE WHEN count(*) = 0 THEN NULL
                                          ELSE jsonb_agg(g ORDER BY g) END
                                FROM (SELECT k_gates[array_position(k_gates, x)] AS g
                                        FROM jsonb_array_elements_text(
                                               CASE WHEN jsonb_typeof(w -> 'gates') = 'array'
                                                    THEN w -> 'gates' ELSE '[]'::jsonb END) AS t(x)
                                       WHERE x = ANY(k_gates)
                                       LIMIT 20) q),
               'exception',  CASE WHEN (w ->> 'exception') = ANY(k_excs)
                                  THEN k_excs[array_position(k_excs, w ->> 'exception')] END,
               -- The KINDS behind those gates (0336), each returned as this
               -- array's own element. Capped, ordered, and absent when the
               -- census read no record -- never an empty list standing in for
               -- "nothing wrong" (DR-0076 section 8).
               'kinds',      (SELECT CASE WHEN count(*) = 0 THEN NULL
                                          ELSE jsonb_agg(f ORDER BY f) END
                                FROM (SELECT k_faults[array_position(k_faults, x)] AS f
                                        FROM jsonb_array_elements_text(
                                               CASE WHEN jsonb_typeof(w -> 'kinds') = 'array'
                                                    THEN w -> 'kinds' ELSE '[]'::jsonb END) AS t(x)
                                       WHERE x = ANY(k_faults)
                                       LIMIT 20) q),
               'attempts',   CASE WHEN jsonb_typeof(w -> 'attempts') = 'number'
                                   AND (w ->> 'attempts') ~ '^[0-9]{1,4}$'
                                  THEN (w ->> 'attempts')::int END
             )) AS e
        FROM jsonb_array_elements(
               CASE WHEN jsonb_typeof(b -> 'waiting') = 'array'
                    THEN b -> 'waiting' ELSE '[]'::jsonb END
             ) AS t(w)
       WHERE jsonb_typeof(w) = 'object'
       LIMIT 2000
    ) s
   WHERE e ? 'id';

  -- THE BUILDER'S OWN STATE (0327, DR-1514). Three of the six rows waiting on
  -- 2026-11-17 had failed ON the builder, and its state was reachable only over
  -- ssh behind a key refused since 2026-11-04 -- so a reader could see THAT
  -- builds failed and never whether the builder was running. The census reads
  -- it locally with no key; this publishes it.
  --
  -- REBUILT KEY BY KEY, never passed through. The Python already whitelists;
  -- this is a SECOND and independent refusal, for the same reason 0326 rebuilds
  -- each waiting row: the two sides must agree without trusting each other.
  WITH src AS (
    SELECT CASE WHEN jsonb_typeof(b -> 'builder') = 'object'
                THEN b -> 'builder' ELSE '{}'::jsonb END AS x
  ), st AS (
    SELECT x,
           CASE WHEN jsonb_typeof(x -> 'status') = 'object'
                THEN x -> 'status' ELSE '{}'::jsonb END AS s,
           CASE WHEN jsonb_typeof(x -> 'read') = 'object'
                THEN x -> 'read' ELSE '{}'::jsonb END AS rd
      FROM src
  )
  SELECT CASE WHEN x = '{}'::jsonb THEN NULL ELSE jsonb_build_object(
           'service', CASE WHEN (x ->> 'service') = ANY(k_service)
                           THEN x ->> 'service' ELSE 'unknown' END,
           'code_sha', CASE WHEN (x ->> 'code_sha') ~ '^[0-9a-f]{7,40}$'
                            THEN x ->> 'code_sha' END,
           'building', CASE WHEN jsonb_typeof(x -> 'building') = 'number'
                             AND (x ->> 'building') ~ '^[0-9]{1,5}$'
                            THEN (x ->> 'building')::int END,
           'status_withheld', CASE WHEN jsonb_typeof(x -> 'status_withheld') = 'number'
                                    AND (x ->> 'status_withheld') ~ '^[0-9]{1,5}$'
                                   THEN (x ->> 'status_withheld')::int END,
           -- Which sources the census could READ, so a missing number reads as
           -- unread rather than as zero.
           'read', (SELECT jsonb_object_agg(k, (rd -> k) = 'true'::jsonb)
                      FROM unnest(ARRAY['code_sha','building','status']) AS u(k)
                     WHERE rd ? k AND jsonb_typeof(rd -> k) = 'boolean'),
           -- The scalar fields, then the writers array rebuilt separately. The
           -- generic agg below CANNOT carry `writers`: its type tests admit
           -- only boolean, number and two named strings, and an array is none
           -- of those -- so the array has exactly one way through, the rebuild.
           --
           -- HOISTED ON PURPOSE, and the asymmetry is stated rather than left
           -- to be discovered: the census writes this inside `status` (it comes
           -- from status.json like every other field there), and the receipt
           -- publishes it one level UP, beside `service` and `building`, where a
           -- list of writers belongs next to the other facts about the builder
           -- rather than among its scalar counters. Both depths are pinned by
           -- tests, so neither can drift quietly. Same reasoning as 0330's
           -- `code_sha`, which sits at a different depth from the builder's.
           'writers', (SELECT CASE WHEN count(*) = 0 THEN NULL ELSE jsonb_agg(e) END
                         FROM (SELECT jsonb_strip_nulls(jsonb_build_object(
                                 'kind', k_kinds[array_position(k_kinds, w ->> 'kind')],
                                 'ok', CASE WHEN jsonb_typeof(w -> 'ok') = 'boolean'
                                            THEN w -> 'ok' END,
                                 'configured', CASE WHEN jsonb_typeof(w -> 'configured') = 'boolean'
                                                    THEN w -> 'configured' END,
                                 'cause', k_causes[array_position(k_causes, w ->> 'cause')],
                                 'seat', k_seats[array_position(k_seats, w ->> 'seat')])) AS e
                                 FROM jsonb_array_elements(
                                        CASE WHEN jsonb_typeof(s -> 'writers') = 'array'
                                             THEN s -> 'writers' ELSE '[]'::jsonb END) AS w
                                WHERE jsonb_typeof(w) = 'object'
                                  AND (w ->> 'kind') = ANY(k_kinds)) AS q),
           'status', (SELECT jsonb_object_agg(k, s -> k)
                        FROM unnest(k_status) AS u(k)
                       WHERE s ? k
                         AND (jsonb_typeof(s -> k) = 'boolean'
                           OR (jsonb_typeof(s -> k) = 'number'
                               AND (s ->> k) ~ '^-?[0-9]{1,6}$')
                           OR (k = 'at' AND jsonb_typeof(s -> k) = 'string'
                               AND (s ->> k) ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}:[0-9]{2}')
                           OR (k = 'vendor_limit' AND jsonb_typeof(s -> k) = 'string'
                               AND (s ->> k) = ANY(k_holds))
                           OR (k = 'house_runner' AND jsonb_typeof(s -> k) = 'string'
                               AND (s ->> k) = ANY(k_runner))
                           OR (k = 'house_runner_step' AND jsonb_typeof(s -> k) = 'string'
                               AND (s ->> k) = ANY(k_rsteps))
                           OR (k = 'state' AND jsonb_typeof(s -> k) = 'string'
                               AND (s ->> k) = ANY(k_states))))
         ) END
    INTO v_builder
    FROM st;

  RETURN jsonb_strip_nulls(jsonb_build_object(
    'seen', true,
    'at', COALESCE(v_at, r.created_at),
    'total', CASE WHEN jsonb_typeof(b -> 'total') = 'number'
                   AND (b ->> 'total') ~ '^[0-9]{1,6}$'
                   AND (b ->> 'total')::numeric <= 100000
                  THEN (b ->> 'total')::int END,
    'oldest_waiting', v_oldest,
    'by_road', v_roads,
    'by_shape', v_shapes,
    'by_stall', v_stalls,
    'waiting', v_waiting,
    'builder', v_builder,
    -- WHICH CODE WROTE THIS CENSUS (0330). A verdict cannot be read without it:
    -- `ready` means one thing before DR-1516's owner check and another after,
    -- and nothing else in the payload distinguishes them. A sha is STRUCTURE
    -- and cannot carry a sentence, so the shape test is the whole guard.
    'code_sha', CASE WHEN (b ->> 'code_sha') ~ '^[0-9a-f]{7,40}$'
                     THEN b ->> 'code_sha' END,
    'excludes', v_excl
  ));
END
$fn$;

REVOKE ALL ON FUNCTION public.lesson_queue_receipt() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lesson_queue_receipt() TO anon, authenticated;

-- Receipt for this migration itself: the function answers with its shape.
DO $chk$
DECLARE r jsonb;
BEGIN
  r := public.lesson_queue_receipt();
  IF r IS NULL OR NOT (r ? 'seen') THEN
    RAISE EXCEPTION '0353: the lesson-queue receipt did not answer';
  END IF;
END
$chk$;

NOTIFY pgrst, 'reload schema';
