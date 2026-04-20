import { z } from 'zod';

/**
 * Context passed to every skill execution
 */
export interface SkillContext {
  page: import('playwright').Page;
  browser: import('playwright').Browser;
  context: import('playwright').BrowserContext;
  log: (msg: string) => void;
}

/**
 * Metadata about a skill
 */
export interface SkillMeta {
  name: string;
  description: string;
}

/**
 * Input schema for a skill (Zod type)
 */
export type SkillInputSchema = z.ZodType<unknown>;

/**
 * A runnable skill with metadata and execution logic
 */
export interface Skill<T = unknown, R = unknown> {
  meta: SkillMeta;
  inputSchema: SkillInputSchema;
  execute: (ctx: SkillContext, params: T) => Promise<R>;
}

/**
 * Skill result from list_skills
 */
export interface SkillSummary {
  name: string;
  description: string;
  file: string;
}