import { z } from 'zod';
import { getOrCreateContext } from '../browser';

export const clickSchema = z.object({
  profile_id: z.string(),
  selector: z.string(),
  options: z
    .object({
      timeout: z.number().optional(),
      force: z.boolean().optional(),
    })
    .optional(),
});

export async function click(params: {
  profile_id: string;
  selector: string;
  options?: { timeout?: number; force?: boolean };
}): Promise<{ success: boolean }> {
  const { profile_id, selector, options } = params;
  const { page } = await getOrCreateContext(profile_id);
  await page.click(selector, {
    timeout: options?.timeout,
    force: options?.force,
  } as { timeout?: number; force?: boolean });
  return { success: true };
}