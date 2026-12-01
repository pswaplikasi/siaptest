// Security & Privacy Utilities (UU PDP & PP Tunas compliance helpers)

/**
 * Hash a 4-6 digit parent PIN using Web Crypto SHA-256 with a static app salt.
 */
export async function hashPin(pin: string): Promise<string> {
  const normalized = pin.trim();
  const data = new TextEncoder().encode(`siaptes-v1-salt:${normalized}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback if crypto.subtle unavailable in non-secure context
  let h = 0x811c9dc5;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 0x01000193);
  }
  return `fallback-${(h >>> 0).toString(16)}`;
}

/**
 * Redact potential PII (teacher names, student names, NIP, NISN, phone numbers, emails)
 * from uploaded Kisi-Kisi text before parsing or storing (FR-36 / Section 7.9).
 */
export function redactPiiFromText(rawText: string): { sanitized: string; redactedCount: number } {
  let redactedCount = 0;
  let text = rawText;

  const patterns: [RegExp, string][] = [
    [/(Nama\s*(?:Guru|Siswa|Peserta|Penyusun|Kepala\s*Sekolah)\s*[:=]\s*)([^\r\n]+)/gi, '$1[DIHAPUS_DEMI_PRIVASI]'],
    [/(NIP|NISN|NIS|NIK)\s*[:=]?\s*\d{6,20}/gi, '$1: [DIHAPUS_DEMI_PRIVASI]'],
    [/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[EMAIL_DIHAPUS]'],
    [/(\+62|08)\d{8,12}/g, '[NO_HP_DIHAPUS]'],
  ];

  for (const [regex, replacement] of patterns) {
    text = text.replace(regex, (...args) => {
      redactedCount += 1;
      if (replacement.includes('$1')) {
        return replacement.replace('$1', args[1] ?? '');
      }
      return replacement;
    });
  }

  return { sanitized: text, redactedCount };
}

/**
 * Validate uploaded Kisi-Kisi files (FR-27):
 * Max 5 files, max 10 MB per file, allowed extensions: jpg, jpeg, png, pdf, docx, txt.
 */
export function validateKisiKisiFiles(files: File[]): { valid: File[]; errors: string[] } {
  const MAX_FILES = 5;
  const MAX_BYTES = 10 * 1024 * 1024;
  const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'pdf', 'docx', 'txt'];

  const errors: string[] = [];
  const valid: File[] = [];

  if (files.length > MAX_FILES) {
    errors.push(`Maksimal ${MAX_FILES} file per unggahan (kamu memilih ${files.length} file).`);
  }

  for (const file of files.slice(0, MAX_FILES)) {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ALLOWED_EXT.includes(ext)) {
      errors.push(`"${file.name}" ditolak: format tidak didukung (gunakan JPG, PNG, PDF, DOCX, atau TXT).`);
      continue;
    }
    if (file.size > MAX_BYTES) {
      errors.push(`"${file.name}" ditolak: ukuran melebihi 10 MB.`);
      continue;
    }
    if (file.size === 0) {
      errors.push(`"${file.name}" ditolak: file kosong.`);
      continue;
    }
    valid.push(file);
  }

  return { valid, errors };
}

/**
 * Speak Indonesian or English text cleanly using Web Speech API (FR accessibility).
 */
export function speakText(text: string, lang: 'id-ID' | 'en-US' = 'id-ID'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
}
