import { z } from 'zod';
import { getOrCreateContext } from '../browser';
import { listSkillFiles, loadSkill } from '../skills/loader';

const listSkillsSchema = z.object({
  profile_id: z.string().optional(),
});

export async function list_skills(params: {
  profile_id?: string;
}): Promise<{ skills: Array<{ name: string; description: string }> }> {
  const { profile_id } = params;

  if (!profile_id) {
    // List all profiles
    return { skills: [] };
  }

  // Verify profile has a browser context (context was created)
  await getOrCreateContext(profile_id);

  const files = listSkillFiles(profile_id);
  const skills: Array<{ name: string; description: string }> = [];

  for (const file of files) {
    const skillName = file.replace(/\.ts$/, '');
    const skill = await loadSkill(profile_id, skillName);
    if (skill) {
      skills.push({ name: skill.meta.name, description: skill.meta.description });
    } else {
      skills.push({ name: skillName, description: '(no meta — check skill file)' });
    }
  }

  return { skills };
}
