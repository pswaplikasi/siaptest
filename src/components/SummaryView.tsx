import React, { useState } from 'react';
import { BookOpen, Bookmark, CheckCircle2, Printer, Volume2, AlertTriangle, PlayCircle, ArrowLeft } from 'lucide-react';
import { Topic } from '../types';
import { TopicDiagram } from './TopicDiagram';
import { speakText } from '../utils/security';

interface Props {
  topic: Topic;
  isBookmarked: boolean;
  onToggleBookmark: (topicId: string) => void;
  onStartPractice: (topicId: string) => void;
  onBack: () => void;
}

export const SummaryView: React.FC<Props> = ({
  topic,
  isBookmarked,
  onToggleBookmark,
  onStartPractice,
  onBack,
}) => {
  const [highlightedIdx, setHighlightedIdx] = useState<number[]>([]);
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const { summary } = topic;

  const toggleHighlight = (idx: number) => {
    setHighlightedIdx((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleReadAloud = () => {
    const text = `${topic.title}. Inti materi: ${summary.intiMateri.join(' ')} Tips mengingat: ${summary.tipsMengingat.join(' ')}`;
    speakText(text, topic.subjectId === 'bing' ? 'en-US' : 'id-ID');
  };

  return (
    <div>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
        <button className="btn btn-outline btn-sm" onClick={onBack}>
          <ArrowLeft size={16} /> Kembali
        </button>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-outline btn-sm" onClick={handleReadAloud}>
            <Volume2 size={16} /> Bacakan
          </button>
          <button
            className={`btn btn-sm ${isBookmarked ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => onToggleBookmark(topic.id)}
          >
            <Bookmark size={16} /> {isBookmarked ? 'Ditandai Penting' : 'Tandai Penting'}
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
            <Printer size={16} /> Simpan PDF
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => onStartPractice(topic.id)}>
            <PlayCircle size={16} /> Latihan Soal Topik Ini
          </button>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <span className="badge badge-blue">{topic.jenjang} • {topic.cpCode}</span>
            <h2 style={{ margin: '8px 0 4px' }}>{topic.title}</h2>
          </div>
        </div>

        <div className="alert alert-info" style={{ marginTop: 10, marginBottom: 16 }}>
          <strong>Sumber Rujukan:</strong> {summary.sumberRujukan}.<br />
          <span style={{ fontSize: '0.84rem' }}>
            Catatan: Rangkuman disusun dengan bantuan AI berdasarkan Capaian Pembelajaran resmi. Klik poin inti materi untuk menstabilo bagian penting.
          </span>
        </div>

        {/* 1. Inti Materi */}
        <section style={{ marginBottom: 18 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <BookOpen size={18} color="#2563eb" /> 1. Inti Materi
          </h3>
          <ul style={{ paddingLeft: 20, margin: 0 }}>
            {summary.intiMateri.map((point, idx) => (
              <li
                key={idx}
                onClick={() => toggleHighlight(idx)}
                title="Klik untuk menandai/stabilo"
                style={{ cursor: 'pointer', marginBottom: 8 }}
              >
                <span className={highlightedIdx.includes(idx) ? 'highlight-mark' : ''}>
                  {point}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Visual Diagram */}
        {summary.diagramType && summary.diagramType !== 'none' && (
          <div style={{ marginBottom: 18 }}>
            <TopicDiagram type={summary.diagramType} />
          </div>
        )}

        {/* 2. Rumus / Konsep Kunci + Kartu Pintar Bolak-Balik */}
        <section style={{ marginBottom: 18 }}>
          <h3 style={{ marginBottom: 4 }}>2. Rumus & Kartu Hafalan Cepat (Klik Kartu untuk Membalik)</h3>
          <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Klik kartu di bawah untuk mengetes hafalan konsep kuncimu!
          </p>
          <div className="grid-2">
            {summary.rumusKunci.map((r, idx) => {
              const isFlipped = flippedCards[idx] ?? false;
              return (
                <div
                  key={idx}
                  onClick={() => setFlippedCards((p) => ({ ...p, [idx]: !isFlipped }))}
                  style={{
                    background: isFlipped ? '#f0fdf4' : '#eff6ff',
                    border: isFlipped ? '2px solid #34d399' : '2px solid #bfdbfe',
                    borderRadius: 12,
                    padding: 14,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: isFlipped ? '#065f46' : '#1e40af' }}>
                      {r.label}
                    </span>
                    <span className="badge badge-blue" style={{ fontSize: '0.7rem' }}>
                      {isFlipped ? 'Jawaban / Rumus' : 'Klik untuk Balik'}
                    </span>
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, margin: '6px 0 4px', color: '#0f172a' }}>
                    {r.formula}
                  </div>
                  {r.note && <div style={{ fontSize: '0.82rem', color: '#475569' }}>{r.note}</div>}
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Contoh Singkat */}
        <section style={{ marginBottom: 18 }}>
          <h3 style={{ marginBottom: 8 }}>3. Contoh Soal & Langkah Singkat</h3>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
            <p style={{ fontWeight: 700, marginTop: 0 }}>{summary.contohSingkat.soal}</p>
            <ol style={{ paddingLeft: 20, marginBottom: 8 }}>
              {summary.contohSingkat.langkah.map((step, idx) => (
                <li key={idx} style={{ marginBottom: 4 }}>{step}</li>
              ))}
            </ol>
            <div style={{ fontWeight: 800, color: '#059669' }}>
              Jawaban: {summary.contohSingkat.hasil}
            </div>
          </div>
        </section>

        {/* 4. Kesalahan yang Sering Terjadi & 5. Tips Mengingat */}
        <div className="grid-2">
          <div className="alert alert-warning">
            <h4 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={17} /> 4. Kesalahan yang Sering Terjadi
            </h4>
            <ul style={{ paddingLeft: 18, margin: 0 }}>
              {summary.kesalahanUmum.map((err, i) => (
                <li key={i} style={{ marginBottom: 4 }}>{err}</li>
              ))}
            </ul>
          </div>

          <div className="alert alert-success">
            <h4 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={17} /> 5. Tips Mengingat Cepat
            </h4>
            <ul style={{ paddingLeft: 18, margin: 0 }}>
              {summary.tipsMengingat.map((tip, i) => (
                <li key={i} style={{ marginBottom: 4 }}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
