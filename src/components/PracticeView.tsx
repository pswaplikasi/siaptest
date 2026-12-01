import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Volume2,
  Flag,
  ArrowRight,
  RotateCcw,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import {
  ChildProfile,
  Difficulty,
  PracticeAnswerRecord,
  PracticeMode,
  PracticeSession,
  Question,
  QuestionType,
  SubjectId,
} from '../types';
import { SUBJECTS, TOPICS } from '../data/curriculum';
import { buildQuestionSet } from '../utils/questionGenerator';
import { speakText } from '../utils/security';

interface Props {
  activeChild: ChildProfile;
  initialSubjectId?: SubjectId;
  initialTopicIds?: string[];
  preloadedQuestions?: Question[];
  preloadedMode?: PracticeMode;
  kisiKisiId?: string;
  onCompleteSession: (
    session: PracticeSession,
    wrongQuestions: { question: Question; answer: string }[]
  ) => void;
  onReportQuestion: (questionId: string, reason: string) => void;
  onExit: () => void;
}

export const PracticeView: React.FC<Props> = ({
  activeChild,
  initialSubjectId = 'matematika',
  initialTopicIds = [],
  preloadedQuestions,
  preloadedMode,
  kisiKisiId,
  onCompleteSession,
  onReportQuestion,
  onExit,
}) => {
  const [subjectId, setSubjectId] = useState<SubjectId>(initialSubjectId);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(initialTopicIds);
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [difficulty, setDifficulty] = useState<Difficulty>('campuran');
  const [qType, setQType] = useState<QuestionType>('pg');
  const [mode, setMode] = useState<PracticeMode>(preloadedMode ?? 'santai');
  const [durationMin, setDurationMin] = useState<number>(
    Math.max(10, (preloadedQuestions?.length ?? 10) * 2)
  );

  const [phase, setPhase] = useState<'config' | 'quiz' | 'result'>(
    preloadedQuestions && preloadedQuestions.length > 0 ? 'quiz' : 'config'
  );
  const [questions, setQuestions] = useState<Question[]>(preloadedQuestions ?? []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});
  const [submittedCurrent, setSubmittedCurrent] = useState(false);
  const [easyModeMap, setEasyModeMap] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(
    Math.max(10, (preloadedQuestions?.length ?? 10) * 2) * 60
  );
  const [elapsedSec, setElapsedSec] = useState(0);
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');

  const availableTopics = TOPICS.filter(
    (t) => t.subjectId === subjectId && t.jenjang === activeChild.jenjang
  );

  useEffect(() => {
    if (phase !== 'quiz') return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      if (mode === 'simulasi') {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            finishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, mode]);

  const startQuiz = (overrideTopics?: string[]) => {
    const tIds = overrideTopics ?? selectedTopics;
    const qs = buildQuestionSet({
      subjectId,
      topicIds: tIds,
      jenjang: activeChild.jenjang,
      count: Math.min(50, Math.max(1, questionCount)),
      difficulty,
      preferredTypes: [qType],
    });
    if (qs.length === 0) return;
    setQuestions(qs);
    setCurrentIndex(0);
    setAnswersMap({});
    setSubmittedCurrent(false);
    setEasyModeMap({});
    setElapsedSec(0);
    setSecondsLeft(durationMin * 60);
    setPhase('quiz');
  };

  const normalizeAns = (val: string) =>
    val.trim().toLowerCase().replace(/\s+/g, ' ');

  const isAnswerCorrect = (q: Question, userAns: string | undefined): boolean => {
    if (!userAns || !userAns.trim()) return false;

    if (q.type === 'pg_kompleks' && q.correctAnswers && q.correctAnswers.length > 0) {
      const picked = userAns
        .split('||')
        .map((s) => normalizeAns(s))
        .filter(Boolean)
        .sort();
      const expected = q.correctAnswers.map((s) => normalizeAns(s)).sort();
      return (
        picked.length === expected.length &&
        picked.every((v, i) => v === expected[i])
      );
    }

    if (q.type === 'menjodohkan' && q.matchingPairs && q.matchingPairs.length > 0) {
      try {
        const parsedMap = JSON.parse(userAns) as Record<string, string>;
        return q.matchingPairs.every(
          (pair) =>
            normalizeAns(parsedMap[pair.left] ?? '') === normalizeAns(pair.right)
        );
      } catch {
        return false;
      }
    }

    if (q.type === 'uraian') {
      const normUser = normalizeAns(userAns);
      if (q.keywords && q.keywords.length > 0) {
        const matchedCount = q.keywords.filter((kw) =>
          normUser.includes(normalizeAns(kw))
        ).length;
        return matchedCount >= Math.max(1, Math.ceil(q.keywords.length * 0.4));
      }
      return normUser.length >= 8;
    }

    return normalizeAns(userAns) === normalizeAns(q.correctAnswer);
  };

  const formatUserAnswerForDisplay = (q: Question, rawAns: string | undefined): string => {
    if (!rawAns || !rawAns.trim()) return '(Tidak dijawab)';
    if (q.type === 'pg_kompleks') {
      return rawAns.split('||').filter(Boolean).join(', ');
    }
    if (q.type === 'menjodohkan') {
      try {
        const map = JSON.parse(rawAns) as Record<string, string>;
        return Object.entries(map)
          .map(([k, v]) => `${k} → ${v}`)
          .join('; ');
      } catch {
        return rawAns;
      }
    }
    return rawAns;
  };

  const finishQuiz = () => {
    const records: PracticeAnswerRecord[] = questions.map((q) => {
      const ua = answersMap[q.id] ?? '';
      const ok = isAnswerCorrect(q, ua);
      return {
        questionId: q.id,
        topicId: q.topicId,
        userAnswer: formatUserAnswerForDisplay(q, ua),
        isCorrect: ok,
        timeSpentSec: Math.round(elapsedSec / Math.max(1, questions.length)),
        diagnosis: ok ? undefined : q.explanation.kemungkinanError,
      };
    });

    const correctCount = records.filter((r) => r.isCorrect).length;
    const session: PracticeSession = {
      id: `ses-${Date.now()}`,
      childId: activeChild.id,
      dateIso: new Date().toISOString(),
      subjectId,
      topicIds: Array.from(new Set(questions.map((q) => q.topicId))),
      mode,
      difficulty,
      totalQuestions: questions.length,
      correctCount,
      durationSec: elapsedSec,
      answers: records,
      kisiKisiId,
    };

    const wrongQuestions = questions
      .filter((q) => !isAnswerCorrect(q, answersMap[q.id]))
      .map((q) => ({
        question: q,
        answer: formatUserAnswerForDisplay(q, answersMap[q.id]),
      }));

    onCompleteSession(session, wrongQuestions);
    setPhase('result');
  };

  const currentQ = questions[currentIndex];
  const currentUserAns = currentQ ? answersMap[currentQ.id] ?? '' : '';
  const currentCorrect = currentQ ? isAnswerCorrect(currentQ, currentUserAns) : false;

  // Deterministic shuffled right-hand options for Menjodohkan
  const matchingRightOptions = useMemo(() => {
    if (!currentQ?.matchingPairs) return [];
    const rights = currentQ.matchingPairs.map((p) => p.right);
    return [...rights].sort((a, b) => a.localeCompare(b));
  }, [currentQ]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // ======================== CONFIG VIEW ========================
  if (phase === 'config') {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0 }}>
          Atur Latihan Soal ({activeChild.jenjang} Kelas {activeChild.kelas})
        </h2>
        <div className="grid-2">
          <div>
            <label style={{ fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Mata Pelajaran
            </label>
            <select
              className="select"
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value as SubjectId);
                setSelectedTopics([]);
              }}
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Tingkat Kesulitan
            </label>
            <select
              className="select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            >
              <option value="campuran">Campuran (Disarankan)</option>
              <option value="mudah">Mudah</option>
              <option value="sedang">Sedang</option>
              <option value="sulit">Sulit</option>
            </select>
          </div>

          <div>
            <label style={{ fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Jumlah Soal (Maks 50)
            </label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[5, 10, 20, 30].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`btn btn-sm ${
                    questionCount === n ? 'btn-primary' : 'btn-outline'
                  }`}
                  onClick={() => setQuestionCount(n)}
                >
                  {n}
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={50}
                className="input"
                style={{ width: 80 }}
                value={questionCount}
                onChange={(e) =>
                  setQuestionCount(Math.min(50, Math.max(1, Number(e.target.value) || 5)))
                }
              />
            </div>
          </div>

          <div>
            <label style={{ fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Mode Latihan
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${mode === 'santai' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setMode('santai')}
              >
                Latihan Santai (Pembahasan Langsung)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  mode === 'simulasi' ? 'btn-primary' : 'btn-outline'
                }`}
                onClick={() => setMode('simulasi')}
              >
                Simulasi Tes (Berwaktu)
              </button>
            </div>
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: 12 }}>
          <div>
            <label style={{ fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Bentuk Soal Utama
            </label>
            <select
              className="select"
              value={qType}
              onChange={(e) => setQType(e.target.value as QuestionType)}
            >
              <option value="pg">Pilihan Ganda</option>
              <option value="pg_kompleks">PG Kompleks (Multi-Pilih)</option>
              <option value="benar_salah">Benar / Salah</option>
              <option value="isian">Isian Singkat</option>
            </select>
          </div>
          {mode === 'simulasi' && (
            <div>
              <label style={{ fontWeight: 700, display: 'block', marginBottom: 6 }}>
                Durasi Simulasi (Menit)
              </label>
              <input
                type="number"
                min={1}
                max={120}
                className="input"
                value={durationMin}
                onChange={(e) => setDurationMin(Math.max(1, Number(e.target.value) || 10))}
              />
            </div>
          )}
        </div>

        {availableTopics.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <label style={{ fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Pilih Topik (kosongkan untuk semua topik):
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {availableTopics.map((t) => {
                const checked = selectedTopics.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`btn btn-sm ${checked ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() =>
                      setSelectedTopics((prev) =>
                        prev.includes(t.id)
                          ? prev.filter((id) => id !== t.id)
                          : [...prev, t.id]
                      )
                    }
                  >
                    {t.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button className="btn btn-primary" onClick={() => startQuiz()}>
            Mulai Latihan Sekarang <ArrowRight size={18} />
          </button>
          <button className="btn btn-outline" onClick={onExit}>
            Batal
          </button>
        </div>
      </div>
    );
  }

  // ======================== RESULT VIEW ========================
  if (phase === 'result') {
    const correctCount = questions.filter((q) =>
      isAnswerCorrect(q, answersMap[q.id])
    ).length;
    const score = Math.round((correctCount / Math.max(1, questions.length)) * 100);

    return (
      <div>
        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <span className="badge badge-green">Sesi Selesai!</span>
              <h2 style={{ margin: '6px 0' }}>
                {score >= 80
                  ? 'Hebat Sekali!'
                  : score >= 60
                  ? 'Bagus, Terus Berlatih!'
                  : 'Hampir Berhasil! Yuk Pelajari Pembahasannya'}
              </h2>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                Skor: <strong>{score}/100</strong> ({correctCount} dari {questions.length}{' '}
                benar) • Waktu: {formatTime(elapsedSec)}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setCurrentIndex(0);
                  setAnswersMap({});
                  setSubmittedCurrent(false);
                  setElapsedSec(0);
                  setPhase('quiz');
                }}
              >
                <RotateCcw size={16} /> Ulangi Paket Soal Ini
              </button>
              <button className="btn btn-outline" onClick={onExit}>
                <ArrowLeft size={16} /> Kembali
              </button>
            </div>
          </div>
        </div>

        {/* Full Review of All Questions */}
        {questions.map((q, idx) => {
          const ua = formatUserAnswerForDisplay(q, answersMap[q.id]);
          const ok = isAnswerCorrect(q, answersMap[q.id]);
          const isEasy = easyModeMap[q.id] ?? false;

          return (
            <div className="card" key={q.id}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                  flexWrap: 'wrap',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className={`badge ${ok ? 'badge-green' : 'badge-red'}`}>
                    {ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />} Soal #
                    {q.kisiItemNumber ?? idx + 1} • {ok ? 'Benar' : 'Perlu Diperbaiki'}
                  </span>
                  {q.bentukSoalLabel && (
                    <span className="badge badge-blue">{q.bentukSoalLabel}</span>
                  )}
                  {q.cognitiveLevel && (
                    <span className="badge badge-amber">{q.cognitiveLevel}</span>
                  )}
                </div>
                {!ok && (
                  <span className="badge badge-amber">
                    Perkiraan penyebab: {q.explanation.kemungkinanError}
                  </span>
                )}
              </div>

              {q.indicatorText && (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                  Indikator Kisi-Kisi: {q.indicatorText}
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

              <p style={{ fontWeight: 700 }}>{q.prompt}</p>
              <p style={{ fontSize: '0.9rem', margin: '4px 0' }}>
                Jawabanmu: <strong>{ua}</strong> • Kunci Jawaban:{' '}
                <strong style={{ color: 'var(--success)' }}>{q.correctAnswer}</strong>
              </p>

              <div
                style={{
                  background: 'var(--surface-alt)',
                  borderRadius: 12,
                  padding: 12,
                  marginTop: 10,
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
                  <strong>Pembahasan Langkah demi Langkah</strong>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setEasyModeMap((p) => ({ ...p, [q.id]: !isEasy }))}
                  >
                    <Lightbulb size={14} />{' '}
                    {isEasy ? 'Tampilkan Singkat' : 'Jelaskan Lebih Mudah'}
                  </button>
                </div>

                {!isEasy ? (
                  <>
                    <ol style={{ paddingLeft: 18, margin: '6px 0' }}>
                      {q.explanation.singkat.langkah.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                    <div style={{ fontSize: '0.88rem', color: 'var(--primary)', marginTop: 4 }}>
                      <strong>Tips:</strong> {q.explanation.singkat.tips}
                    </div>
                  </>
                ) : (
                  <>
                    <p style={{ margin: '4px 0', fontStyle: 'italic' }}>
                      {q.explanation.mudah.analogi}
                    </p>
                    <ol style={{ paddingLeft: 18, margin: '6px 0' }}>
                      {q.explanation.mudah.langkahRinci.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // ======================== ACTIVE QUIZ VIEW ========================
  if (!currentQ) return null;
  const isEasyCurrent = easyModeMap[currentQ.id] ?? false;

  // Check if current question has non-empty answer
  const hasAnsweredCurrent = (() => {
    if (currentQ.type === 'menjodohkan' && currentQ.matchingPairs) {
      try {
        const parsed = JSON.parse(currentUserAns || '{}') as Record<string, string>;
        return currentQ.matchingPairs.every((p) => Boolean(parsed[p.left]));
      } catch {
        return false;
      }
    }
    return currentUserAns.trim().length > 0;
  })();

  return (
    <div className="card">
      {/* Header Progress */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button className="btn btn-outline btn-sm" onClick={onExit}>
            <ArrowLeft size={14} /> Keluar
          </button>
          <span className="badge badge-blue">
            Soal {currentIndex + 1} / {questions.length}
          </span>
          {currentQ.bentukSoalLabel && (
            <span className="badge badge-amber">{currentQ.bentukSoalLabel}</span>
          )}
          {currentQ.cognitiveLevel && (
            <span className="badge badge-blue">Level {currentQ.cognitiveLevel}</span>
          )}
          {currentQ.fromKisiKisi && (
            <span className="badge badge-green">
              Sesuai Kisi-Kisi #{currentQ.kisiItemNumber ?? currentIndex + 1}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => setMode((m) => (m === 'santai' ? 'simulasi' : 'santai'))}
            title="Ganti Mode Latihan"
          >
            <Sparkles size={14} /> Mode: {mode === 'santai' ? 'Santai' : 'Simulasi'}
          </button>
          {mode === 'simulasi' && (
            <span className={`badge ${secondsLeft < 60 ? 'badge-red' : 'badge-blue'}`}>
              <Clock size={14} /> {formatTime(secondsLeft)}
            </span>
          )}
          <button
            className="btn btn-outline btn-sm"
            onClick={() =>
              speakText(
                `${currentQ.stimulus ?? ''} ${currentQ.prompt}`,
                currentQ.subjectId === 'bing' ? 'en-US' : 'id-ID'
              )
            }
          >
            <Volume2 size={15} /> Bacakan
          </button>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => setReportingId(currentQ.id)}
            title="Laporkan soal keliru"
          >
            <Flag size={15} />
          </button>
        </div>
      </div>

      {/* Kisi-Kisi Indicator Banner */}
      {currentQ.indicatorText && (
        <div
          style={{
            background: '#eff6ff',
            borderLeft: '4px solid #2563eb',
            padding: '8px 12px',
            borderRadius: 8,
            fontSize: '0.85rem',
            color: '#1e3a8a',
            marginBottom: 12,
          }}
        >
          <strong>Indikator Kisi-Kisi No. {currentQ.kisiItemNumber ?? currentIndex + 1}:</strong>{' '}
          {currentQ.indicatorText}
        </div>
      )}

      {/* Stimulus / Reading Passage Box */}
      {currentQ.stimulus && (
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #cbd5e1',
            borderRadius: 12,
            padding: 14,
            marginBottom: 14,
            whiteSpace: 'pre-line',
            fontSize: '0.96rem',
            lineHeight: 1.6,
          }}
        >
          {currentQ.stimulus}
        </div>
      )}

      <p style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: 16 }}>
        {currentQ.prompt}
      </p>

      {/* QUESTION TYPE RENDERERS */}
      {currentQ.type === 'uraian' ? (
        <div>
          <textarea
            rows={4}
            className="textarea"
            placeholder="Tuliskan jawaban uraian lengkapmu di sini..."
            value={currentUserAns}
            disabled={mode === 'santai' && submittedCurrent}
            onChange={(e) =>
              setAnswersMap((p) => ({ ...p, [currentQ.id]: e.target.value }))
            }
          />
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
            Tips: Jelaskan jawabanmu secara runtut sesuai pertanyaan di atas.
          </div>
        </div>
      ) : currentQ.type === 'isian' ? (
        <input
          className="input"
          placeholder="Ketik jawaban singkatmu di sini..."
          value={currentUserAns}
          disabled={mode === 'santai' && submittedCurrent}
          onChange={(e) =>
            setAnswersMap((p) => ({ ...p, [currentQ.id]: e.target.value }))
          }
        />
      ) : currentQ.type === 'menjodohkan' && currentQ.matchingPairs ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: '0.86rem', color: 'var(--primary)', fontWeight: 700 }}>
            Pasangkan setiap pernyataan di sebelah kiri dengan pasangan yang tepat di sebelah kanan:
          </div>
          {currentQ.matchingPairs.map((pair, idx) => {
            let currentMap: Record<string, string> = {};
            try {
              currentMap = JSON.parse(currentUserAns || '{}');
            } catch {
              currentMap = {};
            }
            const chosenRight = currentMap[pair.left] ?? '';

            return (
              <div
                key={idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 10,
                  alignItems: 'center',
                  background: 'var(--surface-alt)',
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ fontWeight: 700 }}>{pair.left}</div>
                <select
                  className="select"
                  disabled={mode === 'santai' && submittedCurrent}
                  value={chosenRight}
                  onChange={(e) => {
                    const nextMap = { ...currentMap, [pair.left]: e.target.value };
                    setAnswersMap((p) => ({
                      ...p,
                      [currentQ.id]: JSON.stringify(nextMap),
                    }));
                  }}
                >
                  <option value="">-- Pilih Pasangan --</option>
                  {matchingRightOptions.map((ro, rIdx) => (
                    <option key={rIdx} value={ro}>
                      {ro}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      ) : currentQ.type === 'pg_kompleks' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 700 }}>
            Pilihan Ganda Kompleks — Centang SEMUA jawaban yang benar (lebih dari satu):
          </div>
          {(currentQ.options ?? []).map((opt, idx) => {
            const pickedList = currentUserAns
              ? currentUserAns.split('||').filter(Boolean)
              : [];
            const selected = pickedList.includes(opt);
            const isExpected = (currentQ.correctAnswers ?? []).includes(opt);
            let cls = 'option-card';
            if (mode === 'santai' && submittedCurrent) {
              if (isExpected) cls += ' correct';
              else if (selected) cls += ' wrong';
            } else if (selected) {
              cls += ' selected';
            }

            return (
              <button
                key={idx}
                type="button"
                className={cls}
                disabled={mode === 'santai' && submittedCurrent}
                onClick={() => {
                  const nextList = selected
                    ? pickedList.filter((item) => item !== opt)
                    : [...pickedList, opt];
                  setAnswersMap((p) => ({
                    ...p,
                    [currentQ.id]: nextList.join('||'),
                  }));
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    border: '2px solid var(--border)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '0.85rem',
                    background: selected ? 'var(--primary)' : 'transparent',
                    color: selected ? '#fff' : 'inherit',
                  }}
                >
                  {selected ? '✓' : ''}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(currentQ.options ?? []).map((opt, idx) => {
            const selected = currentUserAns === opt;
            let cls = 'option-card';
            if (mode === 'santai' && submittedCurrent) {
              if (opt === currentQ.correctAnswer) cls += ' correct';
              else if (selected) cls += ' wrong';
            } else if (selected) {
              cls += ' selected';
            }

            return (
              <button
                key={idx}
                type="button"
                className={cls}
                disabled={mode === 'santai' && submittedCurrent}
                onClick={() => setAnswersMap((p) => ({ ...p, [currentQ.id]: opt }))}
              >
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 999,
                    border: '1px solid var(--border)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '0.85rem',
                  }}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Instant Explanation in Santai Mode */}
      {mode === 'santai' && submittedCurrent && (
        <div
          className={`alert ${currentCorrect ? 'alert-success' : 'alert-warning'}`}
          style={{ marginTop: 16 }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <strong>
              {currentCorrect
                ? 'Benar! Kerja bagus!'
                : `Hampir tepat! Yuk pelajari kunci pembahasannya`}
            </strong>
            <button
              className="btn btn-outline btn-sm"
              onClick={() =>
                setEasyModeMap((p) => ({ ...p, [currentQ.id]: !isEasyCurrent }))
              }
            >
              <Lightbulb size={15} />{' '}
              {isEasyCurrent ? 'Lihat Singkat' : 'Jelaskan Lebih Mudah'}
            </button>
          </div>

          {!isEasyCurrent ? (
            <div style={{ marginTop: 8 }}>
              <div>
                <strong>Kunci Jawaban:</strong> {currentQ.correctAnswer}
              </div>
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #bfdbfe',
                  borderRadius: 8,
                  padding: '8px 10px',
                  marginTop: 6,
                }}
              >
                <strong>💡 Penjelasan Mudah:</strong> {currentQ.explanation.mudah.analogi}
              </div>
              <ol style={{ paddingLeft: 18, margin: '6px 0' }}>
                {currentQ.explanation.singkat.langkah.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              <div style={{ fontSize: '0.88rem' }}>
                <strong>Tips:</strong> {currentQ.explanation.singkat.tips}
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 8 }}>
              <p style={{ margin: '4px 0', fontStyle: 'italic' }}>
                {currentQ.explanation.mudah.analogi}
              </p>
              <ol style={{ paddingLeft: 18, margin: '6px 0' }}>
                {currentQ.explanation.mudah.langkahRinci.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}

      {/* Report Modal Inline */}
      {reportingId === currentQ.id && (
        <div className="alert alert-info" style={{ marginTop: 14 }}>
          <strong>Laporkan Soal Keliru / Tidak Jelas</strong>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <input
              className="input"
              placeholder="Contoh: Kunci jawaban kurang tepat..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
            />
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (reportReason.trim()) {
                  onReportQuestion(currentQ.id, reportReason.trim());
                  setReportReason('');
                  setReportingId(null);
                }
              }}
            >
              Kirim
            </button>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => setReportingId(null)}
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 18,
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
            alignSelf: 'center',
          }}
        >
          {currentQ.sourceLabel}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {currentIndex > 0 && (
            <button
              className="btn btn-outline"
              onClick={() => {
                setCurrentIndex((i) => i - 1);
                setSubmittedCurrent(false);
              }}
            >
              Sebelumnya
            </button>
          )}
          {mode === 'santai' && !submittedCurrent ? (
            <button
              className="btn btn-primary"
              disabled={!hasAnsweredCurrent}
              onClick={() => setSubmittedCurrent(true)}
            >
              Periksa Jawaban
            </button>
          ) : currentIndex < questions.length - 1 ? (
            <button
              className="btn btn-primary"
              onClick={() => {
                setCurrentIndex((i) => i + 1);
                setSubmittedCurrent(false);
              }}
            >
              Soal Berikutnya <ArrowRight size={16} />
            </button>
          ) : (
            <button className="btn btn-success" onClick={finishQuiz}>
              Selesai & Lihat Skor
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
