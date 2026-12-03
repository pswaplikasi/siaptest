import React, { useState } from 'react';
import {
  Upload,
  FileText,
  ShieldCheck,
  Check,
  Trash2,
  Plus,
  Play,
  Calendar,
  BookOpen,
  Printer,
  Volume2,
  Sparkles,
  ListChecks,
  Globe,
  ExternalLink,
  KeyRound,
} from 'lucide-react';
import {
  ChildProfile,
  KisiKisiItem,
  KisiKisiRecord,
  PracticeMode,
  QuestionType,
  SubjectId,
} from '../types';
import { speakText, validateKisiKisiFiles } from '../utils/security';
import { extractTextFromAnyFile } from '../utils/documentExtractor';
import {
  extractKelasNumber,
  parseKisiKisiText,
  SAMPLE_KISI_BJAWA,
  SAMPLE_KISI_MTK,
  SAMPLE_KISI_PPKN,
} from '../utils/kisiKisiParser';
import { synthesizeItemContent } from '../utils/kisiKisiSynthesizer';
import { enrichKisiKisiFromAllSources } from '../utils/multiSourceResearch';
import { SUBJECTS, TOPICS } from '../data/curriculum';

interface Props {
  activeChild: ChildProfile;
  kisiKisiList: KisiKisiRecord[];
  aiKey: string;
  onSaveAiKey: (key: string) => void;
  onSaveKisiKisi: (record: KisiKisiRecord) => void;
  onUpdateKisiKisi: (record: KisiKisiRecord) => void;
  onDeleteKisiKisi: (id: string) => void;
  onStartKisiKisiPractice: (record: KisiKisiRecord, mode: PracticeMode) => void;
}

export const KisiKisiView: React.FC<Props> = ({
  activeChild,
  kisiKisiList,
  aiKey,
  onSaveAiKey,
  onSaveKisiKisi,
  onUpdateKisiKisi,
  onDeleteKisiKisi,
  onStartKisiKisiPractice,
}) => {
  const [rawText, setRawText] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [fileErrors, setFileErrors] = useState<string[]>([]);
  const [extractStatus, setExtractStatus] = useState<string>('');
  const [isResearching, setIsResearching] = useState(false);
  const [researchNotice, setResearchNotice] = useState<string>('');
  const [showAiKeyBox, setShowAiKeyBox] = useState(false);
  const [tempKey, setTempKey] = useState(aiKey);
  const [preferredSubject, setPreferredSubject] = useState<SubjectId | 'auto'>('auto');
  const [preferredKelas, setPreferredKelas] = useState<number | 'auto'>('auto');

  const [activeRecordId, setActiveRecordId] = useState<string | null>(
    kisiKisiList[0]?.id ?? null
  );
  const [workspaceTab, setWorkspaceTab] = useState<'materi' | 'soal' | 'checklist'>('materi');
  const [studyMode, setStudyMode] = useState<'list' | 'flashcard'>('flashcard');
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [miniQuizOpenMap, setMiniQuizOpenMap] = useState<Record<string, boolean>>({});
  const [miniQuizAnswerMap, setMiniQuizAnswerMap] = useState<Record<string, string>>({});

  const [draft, setDraft] = useState<{
    title: string;
    subjectId: SubjectId;
    kelas: number;
    kelasLabel?: string;
    examDateIso: string;
    redactedPiiCount: number;
    items: KisiKisiItem[];
    fileNames: string[];
  } | null>(null);

  const resolveJenjangByKelas = (kelasNum: number): 'SD' | 'SMP' | 'SMA' =>
    kelasNum >= 10 ? 'SMA' : kelasNum >= 7 ? 'SMP' : 'SD';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const { valid, errors } = validateKisiKisiFiles(files);
    setFileErrors(errors);
    setSelectedFiles(valid);
    if (valid.length === 0) return;

    setExtractStatus('Mempersiapkan pembacaan dokumen...');
    const textParts: string[] = [];
    const extractErrors: string[] = [];

    for (const f of valid) {
      try {
        const content = await extractTextFromAnyFile(f, aiKey, (msg) =>
          setExtractStatus(msg)
        );
        if (content.trim()) textParts.push(content);
      } catch {
        extractErrors.push(
          `Sebagian isi "${f.name}" tidak terbaca otomatis. Anda dapat menempelkan teksnya secara manual.`
        );
      }
    }

    if (extractErrors.length > 0) {
      setFileErrors((prev) => [...prev, ...extractErrors]);
    }

    if (textParts.length > 0) {
      const joined = textParts.join('\n\n');
      setRawText(joined);
      const fileNames = valid.map((f) => f.name);
      const effectiveKelasForParse =
        preferredKelas !== 'auto' ? preferredKelas : activeChild.kelas;
      const parsed = parseKisiKisiText(
        joined,
        fileNames,
        resolveJenjangByKelas(effectiveKelasForParse)
      );
      const resolvedSubject =
        preferredSubject !== 'auto' ? preferredSubject : parsed.subjectId;
      const resolvedKelas =
        preferredKelas !== 'auto'
          ? preferredKelas
          : extractKelasNumber(parsed.kelasLabel, activeChild.kelas);
      setDraft({
        title: parsed.title,
        subjectId: resolvedSubject,
        kelas: resolvedKelas,
        kelasLabel: `Kelas ${resolvedKelas}`,
        examDateIso: parsed.examDateIso ?? '',
        redactedPiiCount: parsed.redactedPiiCount,
        items: parsed.items,
        fileNames,
      });
    }
    setExtractStatus('');
  };

  const handleProcess = (overrideText?: string, overrideFileNames?: string[]) => {
    const fileNames =
      overrideFileNames ??
      (selectedFiles.length > 0 ? selectedFiles.map((f) => f.name) : ['kisi-kisi-teks.txt']);
    const effectiveKelasForParse =
      preferredKelas !== 'auto' ? preferredKelas : activeChild.kelas;
    const sourceText =
      (overrideText ?? rawText).trim() ||
      `Kisi-Kisi ${resolveJenjangByKelas(effectiveKelasForParse)} Kelas ${effectiveKelasForParse}`;
    const parsed = parseKisiKisiText(
      sourceText,
      fileNames,
      resolveJenjangByKelas(effectiveKelasForParse)
    );
    const resolvedSubject =
      overrideText
        ? parsed.subjectId
        : preferredSubject !== 'auto'
        ? preferredSubject
        : parsed.subjectId;
    const resolvedKelas =
      overrideText
        ? extractKelasNumber(parsed.kelasLabel, activeChild.kelas)
        : preferredKelas !== 'auto'
        ? preferredKelas
        : extractKelasNumber(parsed.kelasLabel, activeChild.kelas);
    setDraft({
      title: parsed.title,
      subjectId: resolvedSubject,
      kelas: resolvedKelas,
      kelasLabel: `Kelas ${resolvedKelas}`,
      examDateIso: parsed.examDateIso ?? '',
      redactedPiiCount: parsed.redactedPiiCount,
      items: parsed.items,
      fileNames,
    });
  };

  const handleLoadSample = (sample: string, sampleName: string) => {
    setRawText(sample);
    setFileErrors([]);
    handleProcess(sample, [sampleName]);
  };

  const updateDraftItem = (idx: number, patch: Partial<KisiKisiItem>) => {
    if (!draft) return;
    const next = [...draft.items];
    next[idx] = { ...next[idx], ...patch };
    setDraft({ ...draft, items: next });
  };

  const addDraftItem = () => {
    if (!draft) return;
    const defaultTopic = TOPICS.find(
      (t) => t.subjectId === draft.subjectId && t.jenjang === activeChild.jenjang
    );
    const nomor = draft.items.length + 1;
    setDraft({
      ...draft,
      items: [
        ...draft.items,
        {
          id: `kisi-manual-${Date.now()}`,
          nomor,
          topicTitle: defaultTopic?.title ?? 'Materi Tambahan',
          matchedTopicId: defaultTopic?.id,
          indikator: 'Peserta didik mampu memahami konsep dan menyelesaikan soal sesuai materi',
          questionType: 'pg',
          bentukSoalRaw: 'PG',
          questionCount: 1,
          status: 'belum_dilatih',
        },
      ],
    });
  };

  const removeDraftItem = (idx: number) => {
    if (!draft) return;
    const filtered = draft.items
      .filter((_, i) => i !== idx)
      .map((it, i) => ({ ...it, nomor: i + 1 }));
    setDraft({ ...draft, items: filtered });
  };

  const handleConfirmSave = async () => {
    if (!draft || draft.items.length === 0) return;
    setIsResearching(true);
    setResearchNotice(
      'Sedang mencari materi dari berbagai sumber (Wikipedia, Wikibooks, DuckDuckGo) & menyusun soal untuk anak...'
    );

    const effectiveJenjang = resolveJenjangByKelas(draft.kelas);
    const baseItems: KisiKisiItem[] = draft.items.map((it, idx) => {
      const normalizedItem: KisiKisiItem = { ...it, nomor: idx + 1 };
      const { material, question } = synthesizeItemContent(
        normalizedItem,
        draft.subjectId,
        effectiveJenjang
      );
      return {
        ...normalizedItem,
        synthesizedMaterial: material,
        synthesizedQuestion: question,
      };
    });

    const { enrichedItems, totalSourcesFound, usedAi, aiError } =
      await enrichKisiKisiFromAllSources({
        items: baseItems,
        subjectId: draft.subjectId,
        kelas: draft.kelas,
        jenjang: effectiveJenjang,
        aiKey,
      });

    const now = new Date();
    const expires = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    const record: KisiKisiRecord = {
      id: `kisi-${Date.now()}`,
      childId: activeChild.id,
      title: draft.title.trim() || 'Kisi-Kisi Ujian',
      subjectId: draft.subjectId,
      kelasLabel: `Kelas ${draft.kelas}`,
      examDateIso: draft.examDateIso || undefined,
      fileNames: draft.fileNames,
      redactedPiiCount: draft.redactedPiiCount,
      items: enrichedItems,
      createdAtIso: now.toISOString(),
      expiresAtIso: expires.toISOString(),
      isPinned: true,
    };

    onSaveKisiKisi(record);
    setActiveRecordId(record.id);
    setWorkspaceTab('materi');
    setFlashcardIndex(0);
    setDraft(null);
    setRawText('');
    setSelectedFiles([]);
    setIsResearching(false);

    const parts = [
      `Berhasil menyusun ${enrichedItems.length} materi & soal.`,
      totalSourcesFound > 0
        ? `Menemukan ${totalSourcesFound} referensi sumber belajar.`
        : '',
      usedAi ? 'Disempurnakan dengan AI Guru.' : '',
      aiError ? `(Catatan AI: ${aiError})` : '',
    ].filter(Boolean);
    setResearchNotice(parts.join(' '));
  };

  const handleReEnrichRecord = async (rec: KisiKisiRecord) => {
    setIsResearching(true);
    setResearchNotice('Memperbarui materi & soal dari semua sumber online...');
    const { enrichedItems, totalSourcesFound, usedAi, aiError } =
      await enrichKisiKisiFromAllSources({
        items: rec.items,
        subjectId: rec.subjectId,
        kelas: activeChild.kelas,
        jenjang: activeChild.jenjang,
        aiKey,
      });
    onUpdateKisiKisi({ ...rec, items: enrichedItems });
    setIsResearching(false);
    setResearchNotice(
      `Selesai memperbarui! ${totalSourcesFound} referensi sumber ditemukan${
        usedAi ? ' + disusun ulang oleh AI Guru' : ''
      }.${aiError ? ` (${aiError})` : ''}`
    );
  };

  const activeRecord =
    kisiKisiList.find((k) => k.id === activeRecordId) ?? kisiKisiList[0] ?? null;

  const formatTypeLabel = (qType: QuestionType, raw?: string) => {
    if (raw) return raw;
    switch (qType) {
      case 'pg':
        return 'Pilihan Ganda';
      case 'pg_kompleks':
        return 'PG Kompleks';
      case 'benar_salah':
        return 'Benar / Salah';
      case 'menjodohkan':
        return 'Menjodohkan';
      case 'isian':
        return 'Isian Singkat';
      case 'uraian':
        return 'Uraian';
    }
  };

  const daysUntil = (iso?: string) => {
    if (!iso) return null;
    return Math.ceil((new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div>
      {/* 1. LANGKAH 1: UNGGAH KISI-KISI DARI GURU */}
      <div className="card no-print">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div>
            <span className="badge badge-blue">
              Langkah 1 • Semua Pelajaran & Semua Kelas ({activeChild.jenjang} Kelas {activeChild.kelas})
            </span>
            <h2 style={{ margin: '6px 0 4px' }}>Unggah Kisi-Kisi dari Guru</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              Upload file <strong>PDF, Word (.DOCX), Foto (.JPG/.PNG)</strong>, atau tempel daftar kisi-kisi. Aplikasi otomatis mencari materi dari berbagai sumber dan membuatkan ringkasan guru + soal latihan anak.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => setShowAiKeyBox((s) => !s)}
            >
              <KeyRound size={14} /> {aiKey ? 'AI Guru Aktif ✓' : 'Tambah AI Key (Opsional)'}
            </button>
          </div>
        </div>

        {/* Optional AI Guru API Key Box */}
        {showAiKeyBox && (
          <div className="alert alert-info" style={{ marginTop: 12 }}>
            <strong>Opsional — Sambungkan Gemini API Key untuk Mode AI Guru Penuh:</strong>
            <p style={{ margin: '4px 0 8px', fontSize: '0.86rem' }}>
              Tanpa API key pun aplikasi sudah mencari dari Wikipedia, Wikibooks, DuckDuckGo, & Bank Kurikulum. Jika punya Gemini API Key gratis, materi & soal untuk topik apa pun (SD 1–SMA 12) akan ditulis khusus oleh AI Guru!
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="password"
                className="input"
                style={{ maxWidth: 360 }}
                placeholder="Tempel Gemini API Key (AIza...)"
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
              />
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onSaveAiKey(tempKey.trim());
                  setShowAiKeyBox(false);
                }}
              >
                Simpan Key
              </button>
              {aiKey && (
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setTempKey('');
                    onSaveAiKey('');
                  }}
                >
                  Hapus Key
                </button>
              )}
            </div>
          </div>
        )}

        {/* Quick Sample Presets */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)', alignSelf: 'center' }}>
            Coba cepat contoh kisi-kisi:
          </span>
          <button
            className="btn btn-outline btn-sm"
            onClick={() =>
              handleLoadSample(SAMPLE_KISI_BJAWA, 'KISI-KISI BAHASA JAWA KELAS 4.docx')
            }
          >
            <FileText size={14} /> Bahasa Jawa (23 Butir)
          </button>
          <button
            className="btn btn-outline btn-sm"
            onClick={() =>
              handleLoadSample(SAMPLE_KISI_MTK, 'KISI-KISI MATEMATIKA KELAS 4.docx')
            }
          >
            <FileText size={14} /> Matematika (18 Butir)
          </button>
          <button
            className="btn btn-outline btn-sm"
            onClick={() =>
              handleLoadSample(SAMPLE_KISI_PPKN, 'KISI-KISI PANCASILA KELAS 4.docx')
            }
          >
            <FileText size={14} /> Pendidikan Pancasila (19 Butir)
          </button>
        </div>

        {researchNotice && (
          <div className="alert alert-success" style={{ marginTop: 12 }}>
            <Globe size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            {researchNotice}
          </div>
        )}

        {!draft ? (
          <div style={{ marginTop: 14 }}>
            <div className="grid-2" style={{ marginBottom: 12, gap: 10 }}>
              <div>
                <label style={{ fontWeight: 700, fontSize: '0.85rem', display: 'block', marginBottom: 4 }}>
                  Pilih Mata Pelajaran
                </label>
                <select
                  className="select"
                  value={preferredSubject}
                  onChange={(e) =>
                    setPreferredSubject(e.target.value as SubjectId | 'auto')
                  }
                >
                  <option value="auto">Otomatis (Deteksi dari File)</option>
                  {SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontWeight: 700, fontSize: '0.85rem', display: 'block', marginBottom: 4 }}>
                  Pilih Kelas
                </label>
                <select
                  className="select"
                  value={preferredKelas}
                  onChange={(e) =>
                    setPreferredKelas(
                      e.target.value === 'auto' ? 'auto' : Number(e.target.value)
                    )
                  }
                >
                  <option value="auto">
                    Otomatis / Profil ({activeChild.jenjang} Kelas {activeChild.kelas})
                  </option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((k) => (
                    <option key={k} value={k}>
                      {resolveJenjangByKelas(k)} Kelas {k}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontWeight: 700, display: 'block', marginBottom: 6 }}>
                Upload File Kisi-Kisi (PDF, DOCX, Foto JPG/PNG, atau TXT)
              </label>
              <input
                type="file"
                multiple
                accept=".docx,.pdf,.jpg,.jpeg,.png,.txt"
                onChange={handleFileChange}
                className="input"
              />
              {extractStatus && (
                <div className="alert alert-info" style={{ marginTop: 8 }}>
                  ⏳ {extractStatus}
                </div>
              )}
              {fileErrors.length > 0 && (
                <div className="alert alert-danger" style={{ marginTop: 8 }}>
                  {fileErrors.map((err, i) => (
                    <div key={i}>• {err}</div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontWeight: 700, display: 'block', marginBottom: 6 }}>
                Atau Tempel Teks / Daftar Materi Kisi-Kisi dari Guru
              </label>
              <textarea
                rows={4}
                className="textarea"
                placeholder="Contoh:&#10;Mata Pelajaran: IPA Kelas 5&#10;1. Organ pernapasan manusia dan fungsinya - PG&#10;2. Siklus air dan pengaruhnya terhadap kehidupan - Uraian"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
              />
            </div>

            <button
              className="btn btn-primary"
              onClick={() => handleProcess()}
              disabled={
                Boolean(extractStatus) ||
                isResearching ||
                (!rawText.trim() && selectedFiles.length === 0)
              }
            >
              <Upload size={18} />{' '}
              {extractStatus
                ? 'Sedang Membaca File...'
                : 'Baca Kisi-Kisi & Lanjut ke Rangkuman Guru'}
            </button>
          </div>
        ) : (
          /* LAYAR KONFIRMASI */
          <div style={{ marginTop: 18, borderTop: '2px dashed var(--border)', paddingTop: 16 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <div>
                <span className="badge badge-green">
                  <ShieldCheck size={14} /> {draft.items.length} Butir Indikator Kisi-Kisi Terbaca
                </span>
                <h3 style={{ margin: '6px 0 0' }}>
                  Periksa Hasil Bacaan Sebelum Mencari Materi & Membuat Soal
                </h3>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-success"
                  disabled={isResearching}
                  onClick={handleConfirmSave}
                >
                  <Sparkles size={18} />{' '}
                  {isResearching
                    ? 'Mencari Semua Sumber...'
                    : `Buat Materi Guru & ${draft.items.length} Soal`}
                </button>
                <button
                  className="btn btn-outline"
                  disabled={isResearching}
                  onClick={() => setDraft(null)}
                >
                  Batal
                </button>
              </div>
            </div>

            <div className="grid-2" style={{ marginTop: 12 }}>
              <div>
                <label style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                  Judul Paket Belajar
                </label>
                <input
                  className="input"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                />
              </div>
              <div className="grid-2" style={{ gap: 8 }}>
                <div>
                  <label style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Mata Pelajaran
                  </label>
                  <select
                    className="select"
                    value={draft.subjectId}
                    onChange={(e) =>
                      setDraft({ ...draft, subjectId: e.target.value as SubjectId })
                    }
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Kelas
                  </label>
                  <select
                    className="select"
                    value={draft.kelas}
                    onChange={(e) => {
                      const k = Number(e.target.value);
                      setDraft({ ...draft, kelas: k, kelasLabel: `Kelas ${k}` });
                    }}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((k) => (
                      <option key={k} value={k}>
                        {resolveJenjangByKelas(k)} Kelas {k}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 14 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <strong>Daftar Butir Kisi-Kisi ({draft.items.length} Butir)</strong>
                <button className="btn btn-outline btn-sm" onClick={addDraftItem}>
                  <Plus size={15} /> Tambah Butir
                </button>
              </div>

              <div style={{ maxHeight: 360, overflowY: 'auto', paddingRight: 4 }}>
                {draft.items.map((item, idx) => (
                  <div
                    key={item.id}
                    style={{
                      background: 'var(--surface-alt)',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      padding: 12,
                      marginBottom: 8,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 6,
                      }}
                    >
                      <span className="badge badge-blue">
                        No. {item.nomor} {item.elemen ? `• ${item.elemen}` : ''}{' '}
                        {item.cognitiveLevel ? `• ${item.cognitiveLevel}` : ''}
                      </span>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => removeDraftItem(idx)}
                      >
                        <Trash2 size={14} color="#dc2626" />
                      </button>
                    </div>
                    <div className="grid-2" style={{ gap: 8 }}>
                      <div>
                        <label style={{ fontSize: '0.76rem', fontWeight: 700 }}>
                          Topik / Tujuan Pembelajaran
                        </label>
                        <input
                          className="input"
                          value={item.topicTitle}
                          onChange={(e) =>
                            updateDraftItem(idx, { topicTitle: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.76rem', fontWeight: 700 }}>
                          Indikator Soal
                        </label>
                        <input
                          className="input"
                          value={item.indikator}
                          onChange={(e) =>
                            updateDraftItem(idx, { indikator: e.target.value })
                          }
                        />
                      </div>
                    </div>
                    <div style={{ marginTop: 8, maxWidth: 230 }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                        Bentuk Soal
                      </label>
                      <select
                        className="select"
                        value={item.questionType}
                        onChange={(e) =>
                          updateDraftItem(idx, {
                            questionType: e.target.value as QuestionType,
                            bentukSoalRaw: e.target.value.toUpperCase(),
                          })
                        }
                      >
                        <option value="pg">Pilihan Ganda (PG)</option>
                        <option value="pg_kompleks">PG Kompleks (Multi-Pilih)</option>
                        <option value="benar_salah">Benar / Salah</option>
                        <option value="menjodohkan">Menjodohkan</option>
                        <option value="isian">Isian Singkat</option>
                        <option value="uraian">Uraian</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button
                className="btn btn-success"
                disabled={isResearching}
                onClick={handleConfirmSave}
              >
                <Check size={18} />{' '}
                {isResearching
                  ? 'Sedang Mencari Sumber & Menyusun Materi...'
                  : 'Konfirmasi & Susun Materi Guru + Soal'}
              </button>
              <button
                className="btn btn-outline"
                disabled={isResearching}
                onClick={() => setDraft(null)}
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. LANGKAH 2 & 3: WORKSPACE MATERI GURU + SOAL LATIHAN */}
      {kisiKisiList.length > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="no-print" style={{ marginBottom: 14 }}>
            <h3 style={{ margin: '0 0 8px' }}>
              Paket Belajar {activeChild.nickname} ({activeChild.jenjang} Kelas {activeChild.kelas})
            </h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {kisiKisiList.map((rec) => {
                const isSelected = activeRecord?.id === rec.id;
                const subj = SUBJECTS.find((s) => s.id === rec.subjectId);
                return (
                  <div
                    key={rec.id}
                    onClick={() => {
                      setActiveRecordId(rec.id);
                      setFlashcardIndex(0);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 12px',
                      borderRadius: 12,
                      border: isSelected
                        ? '2px solid var(--primary)'
                        : '1px solid var(--border)',
                      background: isSelected ? 'var(--primary-soft)' : 'var(--surface-alt)',
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      className="badge"
                      style={{ background: subj?.color ?? '#2563eb', color: '#fff' }}
                    >
                      {subj?.shortName ?? rec.subjectId.toUpperCase()}
                    </span>
                    <strong style={{ fontSize: '0.9rem' }}>{rec.title}</strong>
                    <span className="badge badge-blue">{rec.items.length} butir</span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ padding: '2px 6px' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteKisiKisi(rec.id);
                      }}
                    >
                      <Trash2 size={13} color="#dc2626" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {activeRecord && (
            <div style={{ borderTop: '2px solid var(--border)', paddingTop: 16 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: 12,
                  background: 'linear-gradient(135deg, #eff6ff, #f0fdf4)',
                  padding: 16,
                  borderRadius: 14,
                  border: '1px solid #bfdbfe',
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                    <span className="badge badge-blue">
                      {SUBJECTS.find((s) => s.id === activeRecord.subjectId)?.name}
                    </span>
                    <span className="badge badge-green">
                      {activeRecord.items.length} Materi & Soal Sesuai Kisi-Kisi
                    </span>
                    {daysUntil(activeRecord.examDateIso) !== null && (
                      <span className="badge badge-amber">
                        <Calendar size={12} /> H-{daysUntil(activeRecord.examDateIso)} Ujian
                      </span>
                    )}
                  </div>
                  <h2 style={{ margin: '0 0 4px' }}>{activeRecord.title}</h2>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Pelajari ringkasan guru per butir di bawah ini, lalu klik tombol <strong>Mulai Latihan Soal</strong> untuk berlatih dengan penjelasan mudah di setiap soal!
                  </p>
                </div>

                <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-primary"
                    onClick={() => onStartKisiKisiPractice(activeRecord, 'santai')}
                  >
                    <Play size={16} /> Mulai Latihan Soal ({activeRecord.items.length} Soal)
                  </button>
                  <button
                    className="btn btn-success"
                    onClick={() => onStartKisiKisiPractice(activeRecord, 'simulasi')}
                  >
                    <Sparkles size={16} /> Simulasi Tes Berwaktu
                  </button>
                  <button
                    className="btn btn-outline btn-sm"
                    disabled={isResearching}
                    onClick={() => handleReEnrichRecord(activeRecord)}
                  >
                    <Globe size={15} /> {isResearching ? 'Mencari...' : 'Cari Lagi dari Semua Sumber'}
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
                    <Printer size={15} /> Cetak / PDF
                  </button>
                </div>
              </div>

              {/* Workspace Tabs */}
              <div
                className="no-print"
                style={{ display: 'flex', gap: 8, margin: '16px 0', flexWrap: 'wrap' }}
              >
                <button
                  className={`btn btn-sm ${
                    workspaceTab === 'materi' ? 'btn-primary' : 'btn-outline'
                  }`}
                  onClick={() => setWorkspaceTab('materi')}
                >
                  <BookOpen size={16} /> Langkah 2: Ringkasan Materi Guru ({activeRecord.items.length})
                </button>
                <button
                  className={`btn btn-sm ${
                    workspaceTab === 'soal' ? 'btn-primary' : 'btn-outline'
                  }`}
                  onClick={() => setWorkspaceTab('soal')}
                >
                  <FileText size={16} /> Langkah 3: Daftar Soal & Penjelasan Mudah
                </button>
                <button
                  className={`btn btn-sm ${
                    workspaceTab === 'checklist' ? 'btn-primary' : 'btn-outline'
                  }`}
                  onClick={() => setWorkspaceTab('checklist')}
                >
                  <ListChecks size={16} /> Cek Penguasaan Anak
                </button>
              </div>

              {/* TAB MATERI */}
              {workspaceTab === 'materi' && (
                <div>
                  <div
                    className="no-print"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 10,
                      background: '#f8fafc',
                      padding: '10px 14px',
                      borderRadius: 12,
                      border: '1px solid var(--border)',
                      marginBottom: 14,
                    }}
                  >
                    <strong style={{ fontSize: '0.9rem' }}>Tampilan Belajar Anak:</strong>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className={`btn btn-sm ${
                          studyMode === 'flashcard' ? 'btn-primary' : 'btn-outline'
                        }`}
                        onClick={() => {
                          setStudyMode('flashcard');
                          setFlashcardIndex(0);
                        }}
                      >
                        <Sparkles size={14} /> Satu Kartu per Layar (Fokus)
                      </button>
                      <button
                        className={`btn btn-sm ${
                          studyMode === 'list' ? 'btn-primary' : 'btn-outline'
                        }`}
                        onClick={() => setStudyMode('list')}
                      >
                        <BookOpen size={14} /> Semua Materi Sekaligus
                      </button>
                    </div>
                  </div>

                  {studyMode === 'flashcard' && (
                    <div
                      className="no-print"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 12,
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <button
                        className="btn btn-outline btn-sm"
                        disabled={flashcardIndex === 0}
                        onClick={() => setFlashcardIndex((i) => Math.max(0, i - 1))}
                      >
                        ← Materi Sebelumnya
                      </button>
                      <span
                        className="badge badge-blue"
                        style={{ fontSize: '0.9rem', padding: '6px 14px' }}
                      >
                        Materi {flashcardIndex + 1} dari {activeRecord.items.length}
                      </span>
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={flashcardIndex >= activeRecord.items.length - 1}
                        onClick={() =>
                          setFlashcardIndex((i) =>
                            Math.min(activeRecord.items.length - 1, i + 1)
                          )
                        }
                      >
                        Materi Berikutnya →
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {(studyMode === 'flashcard'
                      ? [activeRecord.items[flashcardIndex]].filter(Boolean)
                      : activeRecord.items
                    ).map((it) => {
                      const synth =
                        it.synthesizedMaterial ??
                        synthesizeItemContent(
                          it,
                          activeRecord.subjectId,
                          activeChild.jenjang
                        ).material;
                      const q =
                        it.synthesizedQuestion ??
                        synthesizeItemContent(
                          it,
                          activeRecord.subjectId,
                          activeChild.jenjang
                        ).question;
                      const isMiniOpen = miniQuizOpenMap[it.id] ?? false;
                      const pickedMini = miniQuizAnswerMap[it.id] ?? '';

                      return (
                        <div
                          key={it.id}
                          style={{
                            border: '2px solid #dbeafe',
                            borderRadius: 16,
                            padding: 18,
                            background: 'var(--surface)',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: 8,
                              marginBottom: 10,
                            }}
                          >
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              <span className="badge badge-blue">Butir No. {it.nomor}</span>
                              {it.elemen && (
                                <span className="badge badge-green">{it.elemen}</span>
                              )}
                              {it.cognitiveLevel && (
                                <span className="badge badge-amber">{it.cognitiveLevel}</span>
                              )}
                              <span className="badge badge-blue">
                                {formatTypeLabel(it.questionType, it.bentukSoalRaw)}
                              </span>
                              {synth.generatedByAi && (
                                <span className="badge badge-green">AI Guru</span>
                              )}
                            </div>
                            <button
                              className="btn btn-outline btn-sm no-print"
                              onClick={() =>
                                speakText(
                                  `Nomor ${it.nomor}. ${it.topicTitle}. ${synth.bahasaAnak}. ${synth.ringkasan}`,
                                  activeRecord.subjectId === 'bing' ? 'en-US' : 'id-ID'
                                )
                              }
                            >
                              <Volume2 size={14} /> Bacakan Materi
                            </button>
                          </div>

                          <h3 style={{ margin: '4px 0 6px', fontSize: '1.14rem' }}>
                            {it.topicTitle}
                          </h3>
                          <div
                            style={{
                              fontSize: '0.84rem',
                              color: '#475569',
                              background: '#f8fafc',
                              padding: '6px 10px',
                              borderRadius: 8,
                              marginBottom: 12,
                              borderLeft: '3px solid #2563eb',
                            }}
                          >
                            <strong>Kisi-Kisi Guru:</strong> {it.indikator}
                          </div>

                          {/* Penjelasan Guru Ramah Anak */}
                          <div
                            style={{
                              background: 'linear-gradient(135deg, #eff6ff, #f0f9ff)',
                              border: '1px solid #93c5fd',
                              borderRadius: 12,
                              padding: 12,
                              marginBottom: 10,
                            }}
                          >
                            <div
                              style={{
                                fontWeight: 800,
                                color: '#1d4ed8',
                                fontSize: '0.9rem',
                                marginBottom: 4,
                              }}
                            >
                              🧑‍🏫 Penjelasan Guru (Bahasa Mudah Anak):
                            </div>
                            <div style={{ fontSize: '0.98rem' }}>{synth.bahasaAnak}</div>
                            <div style={{ fontSize: '0.9rem', color: '#334155', marginTop: 6 }}>
                              {synth.ringkasan}
                            </div>
                          </div>

                          {/* Trik Hafal */}
                          <div
                            style={{
                              background: '#fefce8',
                              border: '1px solid #fde047',
                              borderRadius: 12,
                              padding: '10px 14px',
                              marginBottom: 10,
                              fontSize: '0.92rem',
                            }}
                          >
                            <strong style={{ color: '#854d0e' }}>⚡ Trik Hafal Cepat:</strong>{' '}
                            <span style={{ fontWeight: 700, color: '#713f12' }}>
                              {synth.trikHafal}
                            </span>
                          </div>

                          {/* Poin Kunci */}
                          <div
                            style={{
                              background: '#f8fafc',
                              borderRadius: 10,
                              padding: '10px 14px',
                              marginBottom: 10,
                              border: '1px solid #e2e8f0',
                            }}
                          >
                            <div
                              style={{
                                fontWeight: 700,
                                fontSize: '0.86rem',
                                color: '#1e40af',
                                marginBottom: 4,
                              }}
                            >
                              📌 Poin Penting:
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.92rem' }}>
                              {synth.poinKunci.map((pk, i) => (
                                <li key={i} style={{ marginBottom: 3 }}>
                                  {pk}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="grid-2" style={{ gap: 10 }}>
                            <div
                              style={{
                                background: '#f0fdf4',
                                border: '1px solid #bbf7d0',
                                borderRadius: 10,
                                padding: 10,
                                fontSize: '0.88rem',
                              }}
                            >
                              <strong style={{ color: '#065f46' }}>✏️ Contoh Soal:</strong>
                              <div style={{ marginTop: 3 }}>{synth.contohPenerapan}</div>
                            </div>
                            <div
                              style={{
                                background: '#fffbeb',
                                border: '1px solid #fde68a',
                                borderRadius: 10,
                                padding: 10,
                                fontSize: '0.88rem',
                              }}
                            >
                              <strong style={{ color: '#92400e' }}>🎯 Tips Menjawab:</strong>
                              <div style={{ marginTop: 3 }}>{synth.tipsMenjawab}</div>
                            </div>
                          </div>

                          {/* Referensi Multi-Sumber Nyata */}
                          {synth.sources && synth.sources.length > 0 && (
                            <div
                              style={{
                                marginTop: 10,
                                background: '#f1f5f9',
                                borderRadius: 10,
                                padding: '8px 12px',
                                fontSize: '0.82rem',
                              }}
                            >
                              <strong style={{ color: '#334155' }}>
                                🌐 Sumber Materi Ditemukan:
                              </strong>
                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: 8,
                                  marginTop: 4,
                                }}
                              >
                                {synth.sources.map((src, sIdx) => (
                                  <a
                                    key={sIdx}
                                    href={src.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 4,
                                      color: '#1d4ed8',
                                      textDecoration: 'none',
                                      background: '#fff',
                                      padding: '3px 8px',
                                      borderRadius: 6,
                                      border: '1px solid #cbd5e1',
                                    }}
                                  >
                                    {src.sourceName}: {src.title} <ExternalLink size={12} />
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Uji Paham Instan */}
                          <div className="no-print" style={{ marginTop: 12 }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() =>
                                setMiniQuizOpenMap((p) => ({
                                  ...p,
                                  [it.id]: !isMiniOpen,
                                }))
                              }
                            >
                              <Play size={14} />{' '}
                              {isMiniOpen
                                ? 'Tutup Latihan Butir Ini'
                                : `Latihan Cepat Butir No. ${it.nomor}`}
                            </button>

                            {isMiniOpen && (
                              <div
                                style={{
                                  marginTop: 10,
                                  padding: 12,
                                  borderRadius: 12,
                                  background: 'var(--surface-alt)',
                                  border: '1px solid var(--border)',
                                }}
                              >
                                {q.stimulus && (
                                  <div
                                    style={{
                                      background: '#fff',
                                      padding: 10,
                                      borderRadius: 8,
                                      border: '1px solid #cbd5e1',
                                      marginBottom: 8,
                                      whiteSpace: 'pre-line',
                                      fontSize: '0.88rem',
                                    }}
                                  >
                                    {q.stimulus}
                                  </div>
                                )}
                                <div style={{ fontWeight: 700, marginBottom: 8 }}>
                                  {q.prompt}
                                </div>
                                {q.options &&
                                q.options.length > 0 &&
                                q.type !== 'pg_kompleks' ? (
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                    {q.options.map((opt, oIdx) => (
                                      <button
                                        key={oIdx}
                                        type="button"
                                        className={`btn btn-sm ${
                                          pickedMini === opt
                                            ? opt === q.correctAnswer
                                              ? 'btn-success'
                                              : 'btn-danger'
                                            : 'btn-outline'
                                        }`}
                                        onClick={() =>
                                          setMiniQuizAnswerMap((p) => ({
                                            ...p,
                                            [it.id]: opt,
                                          }))
                                        }
                                      >
                                        {opt}
                                      </button>
                                    ))}
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={() =>
                                      setMiniQuizAnswerMap((p) => ({
                                        ...p,
                                        [it.id]: q.correctAnswer,
                                      }))
                                    }
                                  >
                                    Lihat Jawaban & Penjelasan Mudah
                                  </button>
                                )}

                                {pickedMini && (
                                  <div
                                    className={`alert ${
                                      pickedMini === q.correctAnswer
                                        ? 'alert-success'
                                        : 'alert-warning'
                                    }`}
                                    style={{ marginTop: 10 }}
                                  >
                                    <div>
                                      <strong>Kunci Jawaban:</strong> {q.correctAnswer}
                                    </div>
                                    <div style={{ marginTop: 4, fontSize: '0.88rem' }}>
                                      <strong>Penjelasan Mudah Anak:</strong>{' '}
                                      {q.explanation.mudah.analogi}
                                    </div>
                                    <ol style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: '0.86rem' }}>
                                      {q.explanation.singkat.langkah.map((st, idx) => (
                                        <li key={idx}>{st}</li>
                                      ))}
                                    </ol>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB SOAL & PENJELASAN */}
              {workspaceTab === 'soal' && (
                <div>
                  <div
                    className="alert alert-info no-print"
                    style={{
                      marginBottom: 14,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 10,
                    }}
                  >
                    <span>
                      Semua <strong>{activeRecord.items.length} soal</strong> di bawah ini dilengkapi <strong>Penjelasan Mudah Anak</strong> agar anak paham cara mengerjakannya.
                    </span>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => onStartKisiKisiPractice(activeRecord, 'santai')}
                    >
                      <Play size={14} /> Kerjakan Interaktif Sekarang
                    </button>
                  </div>

                  {activeRecord.items.map((it) => {
                    const q =
                      it.synthesizedQuestion ??
                      synthesizeItemContent(
                        it,
                        activeRecord.subjectId,
                        activeChild.jenjang
                      ).question;

                    return (
                      <div
                        key={it.id}
                        style={{
                          border: '1px solid var(--border)',
                          borderRadius: 12,
                          padding: 14,
                          marginBottom: 10,
                          background: 'var(--surface)',
                        }}
                      >
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                          <span className="badge badge-blue">Soal No. {it.nomor}</span>
                          <span className="badge badge-amber">
                            {formatTypeLabel(it.questionType, it.bentukSoalRaw)}
                          </span>
                          {it.cognitiveLevel && (
                            <span className="badge badge-green">{it.cognitiveLevel}</span>
                          )}
                        </div>
                        {q.stimulus && (
                          <div
                            style={{
                              background: '#f8fafc',
                              border: '1px solid #cbd5e1',
                              borderRadius: 8,
                              padding: 10,
                              marginBottom: 8,
                              whiteSpace: 'pre-line',
                              fontSize: '0.9rem',
                            }}
                          >
                            {q.stimulus}
                          </div>
                        )}
                        <p style={{ fontWeight: 700, margin: '4px 0 8px' }}>{q.prompt}</p>
                        {q.options && (
                          <ul style={{ margin: '0 0 8px', paddingLeft: 20, fontSize: '0.9rem' }}>
                            {q.options.map((opt, idx) => (
                              <li key={idx}>{opt}</li>
                            ))}
                          </ul>
                        )}
                        <div
                          style={{
                            background: '#f0fdf4',
                            border: '1px solid #bbf7d0',
                            borderRadius: 8,
                            padding: 10,
                            fontSize: '0.88rem',
                          }}
                        >
                          <div style={{ color: '#065f46', fontWeight: 700 }}>
                            Kunci Jawaban: {q.correctAnswer}
                          </div>
                          <div style={{ marginTop: 4 }}>
                            <strong>Penjelasan Mudah:</strong> {q.explanation.mudah.analogi}
                          </div>
                          <ol style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                            {q.explanation.singkat.langkah.map((st, sIdx) => (
                              <li key={sIdx}>{st}</li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB CHECKLIST */}
              {workspaceTab === 'checklist' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {activeRecord.items.map((it) => (
                    <div
                      key={it.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 14px',
                        borderRadius: 10,
                        background: 'var(--surface-alt)',
                        border: '1px solid var(--border)',
                        gap: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <strong>
                          No. {it.nomor} • {it.topicTitle}
                        </strong>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                          {it.indikator}
                        </div>
                      </div>
                      <span
                        className={`badge ${
                          it.status === 'sudah_dikuasai'
                            ? 'badge-green'
                            : it.status === 'perlu_latihan'
                            ? 'badge-amber'
                            : 'badge-blue'
                        }`}
                      >
                        {it.status === 'sudah_dikuasai'
                          ? 'Sudah Dikuasai'
                          : it.status === 'perlu_latihan'
                          ? 'Perlu Latihan'
                          : 'Belum Dilatih'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
