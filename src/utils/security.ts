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

let currentSpeechToken = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;

function pickBestVoice(lang: 'id-ID' | 'en-US'): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const target = lang.toLowerCase();
  const prefix = target.split('-')[0];

  return (
    voices.find((v) => v.lang.toLowerCase() === target) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
    (prefix === 'id' ? voices.find((v) => v.lang.toLowerCase().startsWith('ms')) : undefined) ||
    voices.find((v) => v.default) ||
    voices[0] ||
    null
  );
}

function splitSpeechChunks(text: string, maxLen = 180): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (sentence.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      const words = sentence.split(' ');
      let part = '';
      for (const word of words) {
        if ((part + ' ' + word).trim().length > maxLen) {
          if (part) chunks.push(part);
          part = word;
        } else {
          part = (part + ' ' + word).trim();
        }
      }
      if (part) chunks.push(part);
    } else if ((current + ' ' + sentence).trim().length > maxLen) {
      if (current) chunks.push(current);
      current = sentence;
    } else {
      current = (current + ' ' + sentence).trim();
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/**
 * Speak Indonesian or English text cleanly using Web Speech API (FR accessibility).
 */
export function speakText(text: string, lang: 'id-ID' | 'en-US' = 'id-ID'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const chunks = splitSpeechChunks(text);
  if (chunks.length === 0) return;

  const synth = window.speechSynthesis;
  const token = ++currentSpeechToken;
  const wasActive = synth.speaking || synth.pending;

  if (wasActive) {
    synth.cancel();
  }

  const speakChunk = (index: number) => {
    if (token !== currentSpeechToken || index >= chunks.length) {
      activeUtterance = null;
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    activeUtterance = utterance;
    utterance.lang = lang;
    utterance.rate = 0.95;

    const voice = pickBestVoice(lang);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => {
      if (activeUtterance === utterance) activeUtterance = null;
      speakChunk(index + 1);
    };
    utterance.onerror = () => {
      if (activeUtterance === utterance) activeUtterance = null;
    };

    if (synth.paused) {
      synth.resume();
    }
    synth.speak(utterance);
  };

  if (wasActive) {
    window.setTimeout(() => speakChunk(0), 60);
  } else {
    speakChunk(0);
  }
}

export function stopSpeaking(): void {
  currentSpeechToken++;
  activeUtterance = null;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
}
