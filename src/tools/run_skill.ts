import { z } from 'zod';
import { getOrCreateContext } from '../browser';
import { loadSkill } from '../skills/loader';
import type { SkillContext } from '../skills/types';

const runSkillSchema = z.object({
  profile_id: z.string(),
  skill_name: z.string(),
  params: z.record(z.unknown()).optional().default({}),
});

export async function run_skill(params: {
  profile_id: string;
  skill_name: string;
  params?: Record<string, unknown>;
}): Promise<{ success: boolean; result?: unknown; error?: string }> {
  const { profile_id, skill_name, params: skillParams = {} } = params;

  const skill = await loadSkill(profile_id, skill_name);
  if (!skill) return { success: false, error: `Skill '${skill_name}' not found for profile '${profile_id}'` };

  const { page, context } = await getOrCreateContext(profile_id);
  const browser = (await import('playwright')).chromium;

  const ctx: SkillContext = {
    page,
    browser: browser as any,
    context,
    log: (msg: string) => console.log(`[skill:${skill_name}] ${msg}`),
  };

  try {
    const result = await skill.execute(ctx, skillParams);
    return { success: true, result };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
