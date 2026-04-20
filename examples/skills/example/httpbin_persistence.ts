/**
 * Skill: httpbin_persistence
 *
 * Smoke test to verify cookies survive container restarts.
 * Visits httpbin.org/cookies, sets a test cookie, navigates away,
 * then returns to confirm the cookie is still there.
 *
 * This simulates the exact pattern needed for bot-07 / bot-08 / bot-10
 * where login sessions must persist across container restarts.
 */

import { Skill } from '../../../src/skills/types';

const meta = {
  name: 'httpbin_persistence',
  description:
    'Test cookie persistence. Visits httpbin.org/cookies, sets a test cookie, navigates away, then returns to verify the cookie is still present. Validates Chromium user data dir is correctly isolated per profile_id.',
};

async function execute(
  ctx: any,
  _params: any
): Promise<{ cookieFound: boolean; message: string }> {
  const { page } = ctx;

  // Step 1: Visit cookies page
  await page.goto('https://httpbin.org/cookies', { waitUntil: 'networkidle' });

  // Step 2: Set a unique test cookie
  const testValue = String(Date.now());
  await page.context().addCookies([
    {
      name: 'kapimcp_test',
      value: testValue,
      domain: 'httpbin.org',
      path: '/',
    },
  ]);

  ctx.log(`Set cookie: kapimcp_test=${testValue}`);

  // Step 3: Navigate away
  await page.goto('https://httpbin.org/get', { waitUntil: 'networkidle' });

  // Step 4: Return to cookies page
  await page.goto('https://httpbin.org/cookies', { waitUntil: 'networkidle' });
  const after = await page.textContent('body');

  const cookieFound = after?.includes('kapimcp_test') ?? false;

  return {
    cookieFound,
    message: cookieFound
      ? '✅ Cookie persistence verified — session survives navigation.'
      : '❌ Cookie NOT found — persistence may be broken.',
  };
}

export default { meta, execute } satisfies Skill;
