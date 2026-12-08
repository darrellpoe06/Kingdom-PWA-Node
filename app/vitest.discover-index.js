// The Learn search index is built, never committed (DR-1813): a test run
// builds it first when it is missing or older than the lessons.
import { ensureIndex } from '../scripts/ensure-learn-discover-index.mjs';

export default function setup() {
  ensureIndex();
}
