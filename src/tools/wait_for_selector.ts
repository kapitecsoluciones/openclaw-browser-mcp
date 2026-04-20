import { z } from 'zod';
import { getOrCreateContext } from '../browser';

export const waitForSelectorSchema = z.object({
  profile_id: z.string(),
  selector: z.string(),
  timeout: z.number().optional(),
});

export async function wait_for_selector(params: {
  profile_id: string;
  selector: string;
  timeout?: number;
}): Promise<{ success: boolean }> {
  const { profile_id, selector, timeout } = params;
  const { page } = await getOrCreateContext(profile_id);
  await page.waitForSelector(selector, { timeout: timeout ?? 30000 });
  return { success: true };
}