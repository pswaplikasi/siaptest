import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createWorker } from 'tesseract.js';
import { extractTextFromDocx } from './docxExtractor';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pageLines: string[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const items = content.items as { str: string; transform: number[] }[];

    // Group items by Y coordinate (rounded to 4px) to preserve table rows
    const rowBuckets = new Map<number, { x: number; text: string }[]>();
    for (const item of items) {
      const txt = (item.str ?? '').trim();
      if (!txt) continue;
      const y = Math.round((item.transform?.[5] ?? 0) / 5) * 5;
      const x = item.transform?.[4] ?? 0;
      const bucket = rowBuckets.get(y) ?? [];
      bucket.push({ x, text: txt });
      rowBuckets.set(y, bucket);
    }

    // Sort top-to-bottom (descending Y in PDF coordinate space)
    const sortedYs = Array.from(rowBuckets.keys()).sort((a, b) => b - a);
    for (const y of sortedYs) {
      const rowItems = (rowBuckets.get(y) ?? []).sort((a, b) => a.x - b.x);
      // Group adjacent X items within 18px into one cell, larger gaps into columns
      const cells: string[] = [];
      let currentCell = '';
      let lastX = -999;
      for (const ri of rowItems) {
        if (lastX === -999 || ri.x - lastX < 40) {
          currentCell = currentCell ? `${currentCell} ${ri.text}` : ri.text;
        } else {
          if (currentCell) cells.push(currentCell.trim());
          currentCell = ri.text;
        }
        lastX = ri.x + ri.text.length * 4;
      }
      if (currentCell) cells.push(currentCell.trim());

      if (cells.length >= 4) {
        pageLines.push(`| ${cells.join(' | ')} |`);
      } else if (cells.length > 0) {
        pageLines.push(cells.join(' '));
      }
    }
  }

  return pageLines.join('\n');
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function extractTextFromImage(file: File, aiKey?: string): Promise<string> {
  // Prefer Gemini Vision OCR if user configured an API key (much higher table accuracy)
  if (aiKey && aiKey.trim()) {
    try {
      const base64Data = await fileToBase64(file);
      const resp = await fetch('/api/vision-ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64Data,
          mimeType: file.type || 'image/jpeg',
          apiKey: aiKey.trim(),
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.text && data.text.trim().length > 10) {
          return data.text;
        }
      }
    } catch {
      // Fall through to local Tesseract OCR
    }
  }

  // Browser-local Tesseract OCR (Indonesian + English)
  const worker = await createWorker('ind+eng');
  try {
    const { data } = await worker.recognize(file);
    return data.text ?? '';
  } finally {
    await worker.terminate();
  }
}

export async function extractTextFromAnyFile(
  file: File,
  aiKey?: string,
  onProgress?: (status: string) => void
): Promise<string> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.txt') || lower.endsWith('.md') || lower.endsWith('.csv')) {
    onProgress?.(`Membaca teks dari ${file.name}...`);
    return await file.text();
  }
  if (lower.endsWith('.docx')) {
    onProgress?.(`Membaca tabel & isi dokumen Word ${file.name}...`);
    return await extractTextFromDocx(file);
  }
  if (lower.endsWith('.pdf')) {
    onProgress?.(`Membaca halaman PDF ${file.name}...`);
    return await extractTextFromPdf(file);
  }
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.png')) {
    onProgress?.(
      aiKey?.trim()
        ? `Membaca foto kisi-kisi ${file.name} dengan AI Vision...`
        : `Membaca tulisan di foto ${file.name} dengan OCR (mohon tunggu sebentar)...`
    );
    return await extractTextFromImage(file, aiKey);
  }

  return '';
}
