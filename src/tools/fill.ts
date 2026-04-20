import { z } from 'zod';
import { getOrCreateContext } from '../browser';

export const fillSchema = z.object({
  profile_id: z.string(),
  selector: z.string(),
  value: z.string(),
  options: z
    .object({
      timeout: z.number().optional(),
      force: z.boolean().optional(),
    })
    .optional(),
});

export async function fill(params: {
  profile_id: string;
  selector: string;
  value: string;
  options?: { timeout?: number; force?: boolean };
}): Promise<{ success: boolean }> {
  const { profile_id, selector, value, options } = params;
  const { page } = await getOrCreateContext(profile_id);
  await page.fill(selector, value, {
    timeout: options?.timeout,
    force: options?.force,
  } as { timeout?: number; force?: boolean });
  return { success: true };
}