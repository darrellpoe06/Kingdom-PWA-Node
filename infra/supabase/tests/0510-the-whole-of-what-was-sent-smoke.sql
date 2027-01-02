-- 0510 SMOKE: a cut request is given the rest of its words, once, and the phone's list stays light. Made-up. Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
DO $$
DECLARE whole text := 'Title line. ' || (SELECT string_agg('[' || n || ':00] word ' || n, ' ') FROM generate_series(1, 400) n) || ' THE END';
  cut text := E'Lesson. From research: made up.\n\n' || left(whole, 3000) || E'\n\n(The research ran longer than one request carries; the whole of it stays on research item 00000000-0000-4000-a000-000000000510.)';
  got text := the_rest_of_it(cut, whole);
BEGIN
  IF got IS DISTINCT FROM E'Lesson. From research: made up.\n\n' || whole THEN RAISE EXCEPTION 'WHOLE SMOKE FAIL: the rest is not joined where it was cut'; END IF;
  IF the_rest_of_it(got, whole) IS DISTINCT FROM got THEN RAISE EXCEPTION 'WHOLE SMOKE FAIL: joined twice'; END IF;
  IF the_rest_of_it(cut, NULL) IS DISTINCT FROM cut THEN RAISE EXCEPTION 'WHOLE SMOKE FAIL: changed with nothing kept'; END IF;
  IF the_rest_of_it(cut, 'Other words altogether') NOT LIKE '%THE WHOLE OF IT:%Other words altogether' THEN RAISE EXCEPTION 'WHOLE SMOKE FAIL: an answer that reads another way was dropped'; END IF;
  IF has_function_privilege('authenticated', 'public.the_rest_of_it(text, text)', 'execute') THEN RAISE EXCEPTION 'WHOLE SMOKE FAIL: anybody may call it'; END IF;
  IF pg_get_functiondef('public.my_lesson_rows(integer)'::regprocedure) NOT LIKE '%left(a.body, 60000)%' THEN RAISE EXCEPTION 'WHOLE SMOKE FAIL: the list on a phone is heavy'; END IF;
END $$;
\echo THE WHOLE OF IT SMOKE: PASS
ROLLBACK;
