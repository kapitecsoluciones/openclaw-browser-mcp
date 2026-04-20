import { z } from 'zod';
import { getOrCreateContext } from '../browser';

export const runJsSchema = z.object({
  profile_id: z.string(),
  code: z.string(),
});

export async function run_js(params: {
  profile_id: string;
  code: string;
}): Promise<{ result: unknown }> {
  const { profile_id, code } = params;
  const { page } = await getOrCreateContext(profile_id);
  const result = await page.evaluate(code);
  return { result };
}