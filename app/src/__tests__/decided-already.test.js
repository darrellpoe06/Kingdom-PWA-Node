// A changed rule names the decision that made it (DR-2506).
import { describe, expect, it } from 'vitest';
import { rulesIn, unread } from '../../../scripts/decided-already.mjs';

const OLD = {
  name: '0100-first.sql',
  sql: "-- made by DR-0100\nCREATE POLICY notes_read ON public.notes FOR SELECT USING (true);\nCREATE FUNCTION public.f() RETURNS int LANGUAGE sql AS 'SELECT 1';",
};
const NEW = {
  name: '0500-second.sql',
  sql: '-- (DR-0500)\nDROP POLICY notes_read ON notes;\nCREATE POLICY notes_read ON public.notes FOR SELECT USING (false);',
};

describe('decided already', () => {
  it('stops a change whose record never names the decision before it', () => {
    expect(unread([OLD, NEW], () => 'a record that forgot')).toMatchObject([{ rule: 'policy notes.notes_read', owes: 'DR-0100' }]);
  });
  it('passes when the record names it, and when nothing decided is touched', () => {
    expect(unread([OLD, NEW], () => 'This amends DR-0100: reading is kept to the owner.')).toEqual([]);
    expect(unread([OLD, { ...NEW, sql: '-- (DR-0500)\nCREATE POLICY other ON public.notes FOR SELECT USING (false);' }], () => '')).toEqual([]);
  });
  it('sees a policy written in a loop', () => {
    const loop = "FOREACH t IN ARRAY ARRAY['notes', 'pages'] LOOP\nEXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT', t || '_read', t);\nEND LOOP";
    expect([...rulesIn(loop)]).toEqual(['policy notes.notes_read', 'policy pages.pages_read']);
  });
});
