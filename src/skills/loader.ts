import * as path from 'path';
import * as fs from 'fs';
import { Skill } from './types';

const SKILLS_DIR = process.env.SKILLS_DIR || '/data/skills';

export async function loadSkill(profileId: string, skillName: string): Promise<Skill | null> {
  const skillPath = path.join(SKILLS_DIR, profileId, `${skillName}.ts`);
  if (!fs.existsSync(skillPath)) return null;
  const mod = await import(skillPath);
  return (mod.default as Skill) || null;
}

export function listSkillFiles(profileId?: string): string[] {
  const targetDir = profileId ? path.join(SKILLS_DIR, profileId) : SKILLS_DIR;
  if (!fs.existsSync(targetDir)) return [];
  return fs.readdirSync(targetDir).filter((f) => f.endsWith('.ts') && f !== 'types.ts' && f !== 'loader.ts');
}
