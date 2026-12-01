import React, { useState } from 'react';
import { BookMarked, CheckCircle2, RotateCcw, Lightbulb, Volume2, Play } from 'lucide-react';
import { MistakeEntry, Question } from '../types';
import { speakText } from '../utils/security';

interface Props {
  mistakes: MistakeEntry[];
  childName: string;
  onResolveMistake: (mistakeId: string) => void;
  onPracticeAllMistakes?: (questions: Question[]) => void;
}

export const MistakeBookView: React.FC<Props> = ({
  mistakes,
  childName,
  onResolveMistake,
  onPracticeAllMistakes,
}) => {
  const [selectedAns, setSelectedAns] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, 'ok' | 'wrong'>>({});
  const [showExplain, setShowExplain] = useState<Record<string, boolean>>({});

  const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

  const checkRetry = (entry: MistakeEntry) => {
    const q = entry.question;
    const ua = selectedAns[entry.id] ?? '';

    let isOk = false;
    if (q.type === 'pg_kompleks' && q.correctAnswers && q.correctAnswers.length > 0) {
      const picked = ua
        .split('||')
        .map((x) => normalize(x))
        .filter(Boolean)
        .sort();
      const expected = q.correctAnswers.map((x) => normalize(x)).sort();
      isOk =
        picked.length === expected.length &&
        picked.every((v, idx) => v === expected[idx]);
    } else if (q.type === 'uraian' && q.keywords && q.keywords.length > 0) {
      const matched = q.keywords.filter((kw) =>
        normalize(ua).includes(normalize(kw))
      ).length;
      isOk = matched >= Math.max(1, Math.ceil(q.keywords.length * 0.4));
    } else {
      isOk = normalize(ua) === normalize(q.correctAnswer);
    }

    setFeedback((p) => ({ ...p, [entry.id]: isOk ? 'ok' : 'wrong' }));
  };

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BookMarked size={22} color="#d97706" />
          <h2 style={{ margin: 0 }}>Buku Kesalahan – {childName}</h2>
        </div>
        {mistakes.length > 0 && onPracticeAllMistakes && (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onPracticeAllMistakes(mistakes.map((m) => m.question))}
          >
            <Play size={15} /> Latih Ulang Semua ({mistakes.length} Soal)
          </button>
        )}
      </div>

      <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>
        Kumpulan soal yang pernah dijawab salah. Pelajari penjelasan mudahnya dan coba kerjakan ulang sampai benar!
      </p>

      {mistakes.length === 0 ? (
        <div className="alert alert-success">
          Belum ada soal di Buku Kesalahan! Semua latihan {childName} berjalan lancar.
        </div>
      ) : (
        mistakes.map((m) => {
          const fb = feedback[m.id];
          const q = m.question;
          const ua = selectedAns[m.id] ?? '';
          const explainOpen = showExplain[m.id] ?? false;

          return (
            <div
              key={m.id}
              style={{
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: 16,
                marginBottom: 14,
                background: 'var(--surface)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginBottom: 8,
                }}
              >
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="badge badge-amber">Perlu Diulang ({m.wrongCount}×)</span>
                  {q.bentukSoalLabel && (
                    <span className="badge badge-blue">{q.bentukSoalLabel}</span>
                  )}
                  <span className="badge badge-blue">
                    Diagnosis: {q.explanation.kemungkinanError}
                  </span>
                </div>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    speakText(
                      `${q.stimulus ?? ''} ${q.prompt}. ${q.explanation.mudah.analogi}`,
                      q.subjectId === 'bing' ? 'en-US' : 'id-ID'
                    )
                  }
                >
                  <Volume2 size={14} /> Bacakan
                </button>
              </div>

              {q.indicatorText && (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                  Indikator: {q.indicatorText}
                </div>
              )}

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

              <p style={{ fontWeight: 700, margin: '6px 0 10px' }}>{q.prompt}</p>

              {/* Input / Options based on QuestionType */}
              {q.type === 'pg_kompleks' && q.options ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 700 }}>
                    Pilih semua jawaban yang benar:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {q.options.map((opt) => {
                      const list = ua ? ua.split('||').filter(Boolean) : [];
                      const active = list.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline'}`}
                          onClick={() => {
                            const next = active
                              ? list.filter((x) => x !== opt)
                              : [...list, opt];
                            setSelectedAns((p) => ({ ...p, [m.id]: next.join('||') }));
                          }}
                        >
                          {active ? '✓ ' : ''}
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : q.type === 'menjodohkan' && q.matchingPairs ? (
                <div
                  style={{
                    background: 'var(--surface-alt)',
                    padding: 10,
                    borderRadius: 8,
                    fontSize: '0.88rem',
                  }}
                >
                  <div>Pasangan yang harus diingat:</div>
                  <ul style={{ margin: '4px 0', paddingLeft: 18 }}>
                    {q.matchingPairs.map((mp, idx) => (
                      <li key={idx}>
                        <strong>{mp.left}</strong> → {mp.right}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setSelectedAns((p) => ({ ...p, [m.id]: q.correctAnswer }));
                      setFeedback((p) => ({ ...p, [m.id]: 'ok' }));
                    }}
                  >
                    Saya Sudah Hafal Pasangan Ini
                  </button>
                </div>
              ) : q.options && q.options.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                  {q.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`btn btn-sm ${
                        selectedAns[m.id] === opt ? 'btn-primary' : 'btn-outline'
                      }`}
                      onClick={() => setSelectedAns((p) => ({ ...p, [m.id]: opt }))}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  className="input"
                  style={{ maxWidth: 360, marginTop: 6 }}
                  placeholder="Ketik jawaban ulang di sini..."
                  value={selectedAns[m.id] ?? ''}
                  onChange={(e) =>
                    setSelectedAns((p) => ({ ...p, [m.id]: e.target.value }))
                  }
                />
              )}

              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  marginTop: 12,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <button className="btn btn-primary btn-sm" onClick={() => checkRetry(m)}>
                  <RotateCcw size={14} /> Cek Jawaban Ulang
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    setShowExplain((p) => ({ ...p, [m.id]: !explainOpen }))
                  }
                >
                  <Lightbulb size={14} />{' '}
                  {explainOpen ? 'Tutup Cara Mudah' : 'Lihat Cara Mudah'}
                </button>
                {fb === 'ok' && (
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => onResolveMistake(m.id)}
                  >
                    <CheckCircle2 size={14} /> Sudah Paham! Hapus dari Buku
                  </button>
                )}
              </div>

              {fb === 'wrong' && (
                <div className="alert alert-warning" style={{ marginTop: 10 }}>
                  Hampir benar! Tips: {q.explanation.singkat.tips}
                </div>
              )}
              {fb === 'ok' && (
                <div className="alert alert-success" style={{ marginTop: 10 }}>
                  Tepat sekali! Kunci Jawaban: <strong>{q.correctAnswer}</strong>
                </div>
              )}

              {explainOpen && (
                <div
                  style={{
                    marginTop: 10,
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: 10,
                    padding: 12,
                    fontSize: '0.9rem',
                  }}
                >
                  <div style={{ fontWeight: 700, color: '#1e40af', marginBottom: 4 }}>
                    💡 Penjelasan Mudah:
                  </div>
                  <div style={{ marginBottom: 6 }}>{q.explanation.mudah.analogi}</div>
                  <ol style={{ margin: '0 0 6px', paddingLeft: 18 }}>
                    {q.explanation.singkat.langkah.map((step, sIdx) => (
                      <li key={sIdx}>{step}</li>
                    ))}
                  </ol>
                  <div>
                    <strong>Kunci Jawaban:</strong> {q.correctAnswer}
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};
