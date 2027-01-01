// Reads services' words and says what each one gave (DR-2650). Words come in on stdin, what was found goes out on stdout. It knows no key and
// opens no road: harvest.py beside it does the asking and the keeping.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

// The app's own files import .json plainly, the way its builder allows; Node needs to be told.
registerHooks({
  load: (url, context, next) =>
    url.endsWith('.json') ? { format: 'module', shortCircuit: true, source: `export default ${readFileSync(fileURLToPath(url), 'utf8')}` } : next(url, context),
});
const { RULES, harvestService, ledgerOf } = await import('../../app/src/lib/service-harvest.js');
if (process.argv[2] === '--rules') console.log(RULES);
else {
  const out = JSON.parse(readFileSync(0, 'utf8')).map((s) => {
    const found = harvestService(s);
    return {
      instance_id: s.instance_id,
      video_id: s.video_id,
      rules: RULES,
      timed: found.timed,
      words_at: s.words_at,
      title: s.title,
      service_date: s.service_date,
      service_type: s.service_type,
      moments: found.moments,
      harvests: ledgerOf(found, { songs: s.songs }),
    };
  });
  process.stdout.write(JSON.stringify(out));
}
