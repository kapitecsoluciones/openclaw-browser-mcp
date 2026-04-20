import * as path from 'path';
import * as fs from 'fs';
import { getOrCreateContext } from '../browser';

export async function screenshot(params: {
  profile_id: string;
  path?: string;
  options?: { fullPage?: boolean };
}): Promise<{ path: string }> {
  const { profile_id, path: customPath, options } = params;
  const { page } = await getOrCreateContext(profile_id);

  const screenshotDir = process.env.SCREENSHOTS_DIR || '/tmp/screenshots';
  if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

  const timestamp = Date.now();
  const filePath =
    customPath || path.join(screenshotDir, `${profile_id}-${timestamp}.png`);

  await page.screenshot({ path: filePath, fullPage: options?.fullPage ?? false });
  return { path: filePath };
}