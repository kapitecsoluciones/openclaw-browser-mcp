import { z } from 'zod';
import { getOrCreateContext } from '../browser';

export const queryDomSchema = z.object({
  profile_id: z.string(),
  selector: z.string(),
  attr: z.string().optional(),
});

export async function query_dom(params: {
  profile_id: string;
  selector: string;
  attr?: string;
}): Promise<{ text: string | null; attr: string | null }> {
  const { profile_id, selector, attr } = params;
  const { page } = await getOrCreateContext(profile_id);
  const el = page.locator(selector).first();
  const text = await el.textContent();
  const attrValue = attr ? await el.getAttribute(attr) : null;
  return { text, attr: attrValue };
}