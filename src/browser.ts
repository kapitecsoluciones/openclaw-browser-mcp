import { Browser, BrowserContext, Page, launchPersistentContext } from 'playwright';
import * as path from 'path';
import * as fs from 'fs';

export interface ProfileEntry {
  context: BrowserContext;
  page: Page;
  mutex: Promise<void>;
}

const profiles = new Map<string, ProfileEntry>();

async function getMutex(profileId: string): Promise<Promise<void>> {
  const existing = profiles.get(profileId);
  if (!existing) {
    // No mutex needed for new profiles
    return Promise.resolve();
  }
  // Serialize access to this profile
  return existing.mutex;
}

function profilesDir(): string {
  const dir = process.env.PROFILES_DIR || '/data/profiles';
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function userDataDir(profileId: string): string {
  return path.join(profilesDir(), profileId);
}

export async function getOrCreateContext(
  profileId: string,
  options: { args?: string[]; userAgent?: string } = {}
): Promise<{ context: BrowserContext; page: Page }> {
  if (profiles.has(profileId)) {
    const entry = profiles.get(profileId)!;
    return { context: entry.context, page: entry.page };
  }

  const dataDir = userDataDir(profileId);

  const context = await launchPersistentContext(dataDir, {
    headless: true,
    args: options.args ?? ['--no-sandbox', '--disable-dev-shm-usage'],
    userAgent: options.userAgent,
  });

  const [page] = context.pages().length > 0 ? context.pages() : [await context.newPage()];

  let releaseMutex: () => void = () => {};
  const mutexPromise = new Promise<void>((resolve) => {
    releaseMutex = resolve;
  });

  profiles.set(profileId, { context, page, mutex: mutexPromise });

  return { context, page };
}

export async function releaseProfile(profileId: string): Promise<void> {
  const entry = profiles.get(profileId);
  if (entry) {
    const release = entry.mutex as unknown as { resolve?: () => void };
    if (release?.resolve) release.resolve();
    profiles.delete(profileId);
  }
}