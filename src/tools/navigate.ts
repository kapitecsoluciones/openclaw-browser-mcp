import { z } from 'zod';
import { getOrCreateContext } from '../browser';

export const navigateSchema = z.object({
  profile_id: z.string(),
  url: z.string().describe('URL to navigate to'),
  wait_until: z
    .enum(['load', 'networkidle', 'domcontentloaded'])
    .optional()
    .default('load'),
});

export async function navigate(params: {
  profile_id: string;
  url: string;
  wait_until?: 'load' | 'networkidle' | 'domcontentloaded';
}): Promise<{ success: boolean; url: string }> {
  const { profile_id, url, wait_until = 'load' } = params;
  const { page } = await getOrCreateContext(profile_id);
  await page.goto(url, { waitUntil: wait_until as 'load' | 'networkidle' | 'domcontentloaded' });
  return { success: true, url: page.url() };
}