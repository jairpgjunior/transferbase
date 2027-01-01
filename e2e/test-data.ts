/**
 * QA test user + test data (Jair, 1 Jan 2027).
 * - Test user may be KEPT between runs; test DATA created by a run must be
 *   deleted at the end of that run (cleanup hook per spec).
 * - No real email is ever sent in E2E: Supabase Auth is route-mocked.
 * - Creating the real Supabase test user needs the service/secret key and is
 *   NOT done from tests: Jair/Muse creates it once in Supabase Dashboard
 *   (Authentication > Users > Add user, email below, auto-confirm) or via
 *   Management API with SUPABASE_SECRET_KEY from the provider env panel —
 *   never a key in chat/repo. Until then, session flows use contract mocks.
 */
export const QA_TEST_USER = {
  email: "qa+transferbase@example.com",
  displayName: "QA Transferbase",
  id: "00000000-0000-4000-8000-0000000000qa".replace("qa", "01"),
} as const;

/** Records a spec created; cleanup deletes them in reverse order. */
export class TestDataCleanup {
  private tasks: Array<() => Promise<void>> = [];
  register(task: () => Promise<void>) { this.tasks.push(task); }
  async run() { for (const t of this.tasks.reverse()) await t(); this.tasks = []; }
}
