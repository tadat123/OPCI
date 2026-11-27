import { get, set, del, keys } from 'idb-keyval';

export interface StoredAudioEntry {
  blob: Blob;
  mimeType: string;
  durationSec: number;
  savedAt: string;
}

export async function saveAudioBlob(
  key: string,
  blob: Blob,
  mimeType: string,
  durationSec: number
): Promise<void> {
  const entry: StoredAudioEntry = {
    blob,
    mimeType: normalizeAudioMimeType(mimeType || blob.type),
    durationSec,
    savedAt: new Date().toISOString(),
  };
  await set(key, entry);
}

export async function getAudioBlob(key: string): Promise<StoredAudioEntry | undefined> {
  return get<StoredAudioEntry>(key);
}

export async function deleteAudioBlob(key: string): Promise<void> {
  await del(key);
}

export async function listAudioKeys(): Promise<string[]> {
  const all = await keys();
  return all.filter((k): k is string => typeof k === 'string');
}

export function normalizeAudioMimeType(rawMime?: string): string {
  const base = (rawMime || 'audio/webm').split(';')[0].trim().toLowerCase();
  if (!base || base === 'application/octet-stream') {
    return 'audio/webm';
  }
  return base;
}

export function blobToBase64(
  blob: Blob,
  explicitMimeType?: string
): Promise<{ base64: string; cleanMimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('Không thể chuyển đổi file ghi âm sang Base64.'));
        return;
      }
      const base64 = result.slice(commaIdx + 1);
      const cleanMimeType = normalizeAudioMimeType(explicitMimeType || blob.type);
      resolve({ base64, cleanMimeType });
    };
    reader.onerror = () => reject(new Error('Lỗi đọc dữ liệu âm thanh từ trình duyệt.'));
    reader.readAsDataURL(blob);
  });
}
