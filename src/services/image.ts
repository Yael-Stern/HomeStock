import { imageExtensions } from '@/domain/product';
import { AppError, toAppError } from '@/lib/errors';
import { getSupabase } from '@/lib/supabase';

const URL_LIFETIME_SECONDS = 60 * 60;

const bucket = () => getSupabase().storage.from('product-images');

/** Keeps each signed URL stable while valid, so the browser does not download images again. */
const signedUrls = new Map<string, { url: string; expiresAt: number }>();

export async function uploadImage(householdId: string, file: File): Promise<string> {
  const extension = imageExtensions[file.type];
  if (!extension) throw new AppError('invalid');
  const path = `${householdId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await bucket().upload(path, file, { contentType: file.type });
  if (error) throw toAppError(error);
  return path;
}

/** Best effort: a leftover file is private and harmless, so it does not fail the main action. */
export async function deleteImage(path: string): Promise<void> {
  signedUrls.delete(path);
  await bucket().remove([path]);
}

export async function deleteAllImages(householdId: string): Promise<void> {
  for (;;) {
    const { data, error } = await bucket().list(householdId, { limit: 100 });
    if (error) throw toAppError(error);
    if (data.length === 0) return;
    const removed = await bucket().remove(data.map(({ name }) => `${householdId}/${name}`));
    if (removed.error) throw toAppError(removed.error);
    // Nothing was removed, so another round would never end.
    if (removed.data.length === 0) throw new AppError('unknown');
  }
}

/** URLs by path. Images that cannot be signed are left out, and shown as missing. */
export async function getImageUrls(paths: string[]): Promise<Map<string, string>> {
  const now = Date.now();
  const missing = paths.filter((path) => (signedUrls.get(path)?.expiresAt ?? 0) <= now);
  if (missing.length > 0) {
    const { data } = await bucket().createSignedUrls(missing, URL_LIFETIME_SECONDS);
    // Renewed at half of the lifetime, so a URL on screen does not expire.
    const expiresAt = now + (URL_LIFETIME_SECONDS * 1000) / 2;
    for (const { path, signedUrl } of data ?? []) {
      if (path && signedUrl) signedUrls.set(path, { url: signedUrl, expiresAt });
    }
  }
  return new Map(
    paths.flatMap((path) => {
      const entry = signedUrls.get(path);
      return entry ? [[path, entry.url] as const] : [];
    }),
  );
}
