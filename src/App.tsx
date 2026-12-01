import { useEffect, useState } from 'react';
import {
  Upload,
  PenTool,
  BookMarked,
  Shield,
  Star,
  Flame,
  Eye,
  Type,
  BookOpen,
  Play,
  Layers,
} from 'lucide-react';
import {
  AccessibilitySettings,
  ChildProfile,
  Jenjang,
  KisiKisiRecord,
  MistakeEntry,
  ParentSettings,
  PracticeMode,
  PracticeSession,
  Question,
  QuestionReport,
  SubjectId,
  Topic,
} from './types';
import { SUBJECTS, TOPICS } from './data/curriculum';
import { hashPin } from './utils/security';
import { buildQuestionsFromKisiKisi } from './utils/questionGenerator';
import { SummaryView } from './components/SummaryView';
import { KisiKisiView } from './components/KisiKisiView';
import { PracticeView } from './components/PracticeView';
import { MistakeBookView } from './components/MistakeBookView';
import { ParentDashboard } from './components/ParentDashboard';

type Tab = 'kisikisi' | 'subjects' | 'practice' | 'mistakes' | 'parent' | 'summary';

const STORAGE_KEY = 'siaptes_state_v2';
const AI_KEY_STORAGE = 'siaptes_ai_key_v1';

const DEFAULT_CHILDREN: ChildProfile[] = [
  {
    id: 'child-1',
    nickname: 'Raka',
    jenjang: 'SD',
    kelas: 4,
    kurikulum: 'Kurikulum Merdeka',
    stars: 25,
    streak: 3,
    lastActiveDate: new Date().toISOString().slice(0, 10),
    badges: ['Rajin Berlatih'],
  },
  {
    id: 'child-2',
    nickname: 'Dimas',
    jenjang: 'SMP',
    kelas: 8,
    kurikulum: 'Kurikulum Merdeka',
    stars: 40,
    streak: 5,
    lastActiveDate: new Date().toISOString().slice(0, 10),
    badges: ['Siap Ujian'],
  },
  {
    id: 'child-3',
    nickname: 'Salsa',
    jenjang: 'SMA',
    kelas: 11,
    kurikulum: 'Kurikulum Merdeka',
    stars: 30,
    streak: 2,
    lastActiveDate: new Date().toISOString().slice(0, 10),
    badges: ['Fokus Ujian'],
  },
];

export function App() {
  // Default landing tab is Kisi-Kisi Teacher Assistant
  const [tab, setTab] = useState<Tab>('kisikisi');
  const [childrenList, setChildrenList] = useState<ChildProfile[]>(DEFAULT_CHILDREN);
  const [activeChildId, setActiveChildId] = useState<string>('child-1');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('matematika');
  const [summaryTopic, setSummaryTopic] = useState<Topic | null>(null);
  const [bookmarkedTopics, setBookmarkedTopics] = useState<string[]>([]);
  const [kisiKisiList, setKisiKisiList] = useState<KisiKisiRecord[]>([]);
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [reports, setReports] = useState<QuestionReport[]>([]);
  const [aiKey, setAiKey] = useState<string>(() => localStorage.getItem(AI_KEY_STORAGE) ?? '');
  const [parentSettings, setParentSettings] = useState<ParentSettings>({
    pinHash: '',
    plan: 'Gratis',
    dailyTargetMinutes: 15,
    examCountdownTitle: 'Ujian Akhir Semester',
    examDateIso: '2026-12-15',
    reminderEnabled: true,
  });
  const [a11y, setA11y] = useState<AccessibilitySettings>({
    fontSize: 'normal',
    highContrast: false,
    ttsEnabled: true,
  });

  const [practiceConfig, setPracticeConfig] = useState<{
    subjectId: SubjectId;
    topicIds: string[];
    preloadedQuestions?: Question[];
    mode?: PracticeMode;
    kisiKisiId?: string;
    key: number;
  }>({ subjectId: 'matematika', topicIds: [], key: 0 });

  useEffect(() => {
    const init = async () => {
      const defaultPinHash = await hashPin('1234');
      try {
        const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('siaptes_state_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.childrenList) && parsed.childrenList.length > 0) {
            setChildrenList(parsed.childrenList);
            setActiveChildId(parsed.activeChildId ?? parsed.childrenList[0].id);
          }
          if (Array.isArray(parsed.bookmarkedTopics)) setBookmarkedTopics(parsed.bookmarkedTopics);
          if (Array.isArray(parsed.kisiKisiList)) {
            const now = Date.now();
            const validList = (parsed.kisiKisiList as KisiKisiRecord[]).filter(
              (k) =>
                (k.isPinned || new Date(k.expiresAtIso).getTime() > now) &&
                !(k.subjectId === 'matematika' && k.title.toLowerCase().includes('bahasa jawa')) &&
                k.items.every((it) => Boolean(it.synthesizedMaterial && it.synthesizedQuestion))
            );
            setKisiKisiList(validList);
          }
          if (Array.isArray(parsed.sessions)) setSessions(parsed.sessions);
          if (Array.isArray(parsed.mistakes)) setMistakes(parsed.mistakes);
          if (Array.isArray(parsed.reports)) setReports(parsed.reports);
          if (parsed.parentSettings) {
            setParentSettings({
              ...parsed.parentSettings,
              pinHash: parsed.parentSettings.pinHash || defaultPinHash,
            });
          } else {
            setParentSettings((p) => ({ ...p, pinHash: defaultPinHash }));
          }
          if (parsed.a11y) setA11y(parsed.a11y);
        } else {
          setParentSettings((p) => ({ ...p, pinHash: defaultPinHash }));
        }
      } catch {
        setParentSettings((p) => ({ ...p, pinHash: defaultPinHash }));
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!parentSettings.pinHash) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        childrenList,
        activeChildId,
        bookmarkedTopics,
        kisiKisiList,
        sessions,
        mistakes,
        reports,
        parentSettings,
        a11y,
      })
    );
  }, [
    childrenList,
    activeChildId,
    bookmarkedTopics,
    kisiKisiList,
    sessions,
    mistakes,
    reports,
    parentSettings,
    a11y,
  ]);

  const activeChild = childrenList.find((c) => c.id === activeChildId) ?? childrenList[0];
  const childMistakes = mistakes.filter((m) => m.childId === activeChild.id);
  const childKisiKisi = kisiKisiList.filter((k) => k.childId === activeChild.id);

  const strictChildTopics = TOPICS.filter(
    (t) => t.subjectId === selectedSubject && t.jenjang === activeChild.jenjang
  );
  const childTopics =
    strictChildTopics.length > 0
      ? strictChildTopics
      : TOPICS.filter((t) => t.subjectId === selectedSubject);

  const handleQuickChangeKelas = (newKelas: number) => {
    const newJenjang: Jenjang = newKelas <= 6 ? 'SD' : newKelas <= 9 ? 'SMP' : 'SMA';
    setChildrenList((prev) =>
      prev.map((c) =>
        c.id === activeChild.id ? { ...c, kelas: newKelas, jenjang: newJenjang } : c
      )
    );
  };

  const handleOpenSummary = (topic: Topic) => {
    setSummaryTopic(topic);
    setTab('summary');
  };

  const handleStartPractice = (topicIds: string[], subjectId: SubjectId = selectedSubject) => {
    setPracticeConfig((prev) => ({
      subjectId,
      topicIds,
      preloadedQuestions: undefined,
      mode: 'santai',
      kisiKisiId: undefined,
      key: prev.key + 1,
    }));
    setTab('practice');
  };

  const handleStartKisiKisiPractice = (record: KisiKisiRecord, mode: PracticeMode = 'santai') => {
    const allQs = buildQuestionsFromKisiKisi(record, activeChild.jenjang);
    setPracticeConfig((prev) => ({
      subjectId: record.subjectId,
      topicIds: [],
      preloadedQuestions: allQs,
      mode,
      kisiKisiId: record.id,
      key: prev.key + 1,
    }));
    setTab('practice');
  };

  const handleCompleteSession = (
    session: PracticeSession,
    wrongQuestions: { question: Question; answer: string }[]
  ) => {
    setSessions((prev) => [session, ...prev]);

    const earnedStars = Math.max(2, session.correctCount * 2);
    const today = new Date().toISOString().slice(0, 10);
    setChildrenList((prev) =>
      prev.map((c) =>
        c.id === activeChild.id
          ? {
              ...c,
              stars: c.stars + earnedStars,
              streak: c.lastActiveDate === today ? c.streak : c.streak + 1,
              lastActiveDate: today,
            }
          : c
      )
    );

    if (wrongQuestions.length > 0) {
      setMistakes((prev) => {
        const next = [...prev];
        for (const w of wrongQuestions) {
          const existingIdx = next.findIndex(
            (m) => m.childId === activeChild.id && m.question.prompt === w.question.prompt
          );
          if (existingIdx >= 0) {
            next[existingIdx] = {
              ...next[existingIdx],
              wrongCount: next[existingIdx].wrongCount + 1,
              lastWrongAnswer: w.answer,
            };
          } else {
            next.unshift({
              id: `mis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              childId: activeChild.id,
              question: w.question,
              lastWrongAnswer: w.answer,
              wrongCount: 1,
              createdAtIso: new Date().toISOString(),
            });
          }
        }
        return next;
      });
    }

    if (session.kisiKisiId) {
      const scorePct = session.totalQuestions > 0 ? session.correctCount / session.totalQuestions : 0;
      setKisiKisiList((prev) =>
        prev.map((k) =>
          k.id === session.kisiKisiId
            ? {
                ...k,
                items: k.items.map((it) => ({
                  ...it,
                  status: scorePct >= 0.75 ? 'sudah_dikuasai' : 'perlu_latihan',
                })),
              }
            : k
        )
      );
    }
  };

  const handleSaveAiKey = (key: string) => {
    setAiKey(key);
    if (key) localStorage.setItem(AI_KEY_STORAGE, key);
    else localStorage.removeItem(AI_KEY_STORAGE);
  };

  return (
    <div className={`app-shell font-${a11y.fontSize} ${a11y.highContrast ? 'hc-mode' : ''}`}>
      {/* Topbar */}
      <header className="topbar no-print">
        <div className="brand" onClick={() => setTab('kisikisi')}>
          <div className="brand-badge">ST</div>
          <div>
            <div className="brand-title">SiapTes</div>
            <div className="brand-sub">Asisten Belajar Kisi-Kisi • Semua Kelas & Pelajaran</div>
          </div>
        </div>

        <nav className="nav-pills">
          <button
            className={`nav-btn ${tab === 'kisikisi' ? 'active' : ''}`}
            onClick={() => setTab('kisikisi')}
          >
            <Upload size={16} /> Belajar dari Kisi-Kisi
          </button>
          <button
            className={`nav-btn ${tab === 'subjects' ? 'active' : ''}`}
            onClick={() => setTab('subjects')}
          >
            <Layers size={16} /> Semua Pelajaran
          </button>
          <button
            className={`nav-btn ${tab === 'practice' ? 'active' : ''}`}
            onClick={() => handleStartPractice([])}
          >
            <PenTool size={16} /> Latihan Bebas
          </button>
          <button
            className={`nav-btn ${tab === 'mistakes' ? 'active' : ''}`}
            onClick={() => setTab('mistakes')}
          >
            <BookMarked size={16} /> Ulangi Soal Sulit
            {childMistakes.length > 0 && (
              <span className="badge badge-amber">{childMistakes.length}</span>
            )}
          </button>
          <button
            className={`nav-btn ${tab === 'parent' ? 'active' : ''}`}
            onClick={() => setTab('parent')}
          >
            <Shield size={16} /> Orang Tua
          </button>
        </nav>

        {/* Child + Quick Kelas 1-12 Switcher + A11y */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <select
            className="select"
            style={{ width: 'auto', padding: '6px 10px', fontWeight: 700 }}
            value={activeChild.id}
            onChange={(e) => setActiveChildId(e.target.value)}
            aria-label="Pilih Profil Anak"
          >
            {childrenList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nickname}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 'auto', padding: '6px 10px', fontWeight: 700 }}
            value={activeChild.kelas}
            onChange={(e) => handleQuickChangeKelas(Number(e.target.value))}
            aria-label="Pilih Kelas 1-12"
          >
            {[1, 2, 3, 4, 5, 6].map((k) => (
              <option key={k} value={k}>
                SD Kelas {k}
              </option>
            ))}
            {[7, 8, 9].map((k) => (
              <option key={k} value={k}>
                SMP Kelas {k}
              </option>
            ))}
            {[10, 11, 12].map((k) => (
              <option key={k} value={k}>
                SMA Kelas {k}
              </option>
            ))}
          </select>

          <span className="badge badge-amber" title="Bintang Belajar">
            <Star size={13} fill="#d97706" /> {activeChild.stars}
          </span>
          <span className="badge badge-green" title="Rangkaian Hari Belajar">
            <Flame size={13} /> {activeChild.streak}h
          </span>

          <button
            className="btn btn-outline btn-sm"
            title="Ubah Ukuran Huruf"
            onClick={() =>
              setA11y((p) => ({
                ...p,
                fontSize:
                  p.fontSize === 'normal'
                    ? 'large'
                    : p.fontSize === 'large'
                    ? 'xlarge'
                    : 'normal',
              }))
            }
          >
            <Type size={15} />
          </button>
          <button
            className={`btn btn-sm ${a11y.highContrast ? 'btn-primary' : 'btn-outline'}`}
            title="Mode Kontras Tinggi"
            onClick={() => setA11y((p) => ({ ...p, highContrast: !p.highContrast }))}
          >
            <Eye size={15} />
          </button>
        </div>
      </header>

      <main className="main-container">
        {tab === 'kisikisi' && (
          <KisiKisiView
            activeChild={activeChild}
            kisiKisiList={childKisiKisi}
            aiKey={aiKey}
            onSaveAiKey={handleSaveAiKey}
            onSaveKisiKisi={(rec) => setKisiKisiList((p) => [rec, ...p])}
            onUpdateKisiKisi={(rec) =>
              setKisiKisiList((p) => p.map((k) => (k.id === rec.id ? rec : k)))
            }
            onDeleteKisiKisi={(id) => setKisiKisiList((p) => p.filter((k) => k.id !== id))}
            onStartKisiKisiPractice={handleStartKisiKisiPractice}
          />
        )}

        {tab === 'subjects' && (
          <div>
            <div className="card">
              <h2 style={{ marginTop: 0 }}>
                Jelajah Semua Pelajaran ({activeChild.jenjang} Kelas {activeChild.kelas})
              </h2>
              <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>
                Pilih mata pelajaran untuk membaca rangkuman guru dan berlatih soal. Jika sudah punya kisi-kisi dari guru, gunakan menu <strong>Belajar dari Kisi-Kisi</strong> agar materi 100% mengikuti jadwal ujian.
              </p>

              <div className="grid-4">
                {SUBJECTS.map((sub) => {
                  const active = selectedSubject === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedSubject(sub.id)}
                      className="card"
                      style={{
                        textAlign: 'left',
                        cursor: 'pointer',
                        marginTop: 0,
                        border: active ? `2px solid ${sub.color}` : '1px solid var(--border)',
                        background: active ? sub.bgLight : 'var(--surface)',
                      }}
                    >
                      <div style={{ fontWeight: 800, fontSize: '1.05rem', color: sub.color }}>
                        {sub.name}
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        {sub.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="card" style={{ marginTop: 18 }}>
              <h3 style={{ marginTop: 0 }}>
                Materi & Latihan {SUBJECTS.find((s) => s.id === selectedSubject)?.name}
              </h3>
              <div className="grid-2">
                {childTopics.map((topic) => (
                  <div
                    key={topic.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      padding: 14,
                      background: 'var(--surface-alt)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div>
                      <span className="badge badge-blue">
                        {topic.jenjang} • {topic.cpCode}
                      </span>
                      <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: 6 }}>
                        {topic.title}
                      </div>
                      <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
                        {topic.summary.intiMateri[0]}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button className="btn btn-outline btn-sm" onClick={() => handleOpenSummary(topic)}>
                        <BookOpen size={15} /> Baca Rangkuman
                      </button>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleStartPractice([topic.id], topic.subjectId)}
                      >
                        <Play size={15} /> Latihan Soal
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'summary' && summaryTopic && (
          <SummaryView
            topic={summaryTopic}
            isBookmarked={bookmarkedTopics.includes(summaryTopic.id)}
            onToggleBookmark={(id) =>
              setBookmarkedTopics((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
            }
            onStartPractice={(id) => handleStartPractice([id], summaryTopic.subjectId)}
            onBack={() => setTab('subjects')}
          />
        )}

        {tab === 'practice' && (
          <PracticeView
            key={practiceConfig.key}
            activeChild={activeChild}
            initialSubjectId={practiceConfig.subjectId}
            initialTopicIds={practiceConfig.topicIds}
            preloadedQuestions={practiceConfig.preloadedQuestions}
            preloadedMode={practiceConfig.mode}
            kisiKisiId={practiceConfig.kisiKisiId}
            onCompleteSession={handleCompleteSession}
            onReportQuestion={(qId, reason) =>
              setReports((p) => [
                {
                  id: `rep-${Date.now()}`,
                  questionId: qId,
                  reason,
                  createdAtIso: new Date().toISOString(),
                },
                ...p,
              ])
            }
            onExit={() => setTab('kisikisi')}
          />
        )}

        {tab === 'mistakes' && (
          <MistakeBookView
            mistakes={childMistakes}
            childName={activeChild.nickname}
            onResolveMistake={(id) => setMistakes((p) => p.filter((m) => m.id !== id))}
            onPracticeAllMistakes={(qs) => {
              setPracticeConfig((prev) => ({
                subjectId: qs[0]?.subjectId ?? selectedSubject,
                topicIds: [],
                preloadedQuestions: qs,
                mode: 'santai',
                kisiKisiId: undefined,
                key: prev.key + 1,
              }));
              setTab('practice');
            }}
          />
        )}

        {tab === 'parent' && (
          <ParentDashboard
            childrenList={childrenList}
            activeChild={activeChild}
            sessions={sessions}
            settings={parentSettings}
            reports={reports}
            onAddChild={(data) => {
              const newChild: ChildProfile = {
                ...data,
                id: `child-${Date.now()}`,
                stars: 0,
                streak: 0,
                lastActiveDate: new Date().toISOString().slice(0, 10),
                badges: [],
              };
              setChildrenList((p) => [...p, newChild]);
              setActiveChildId(newChild.id);
            }}
            onUpdateSettings={(patch) => setParentSettings((p) => ({ ...p, ...patch }))}
            onResetAllData={() => {
              localStorage.removeItem(STORAGE_KEY);
              window.location.reload();
            }}
          />
        )}
      </main>
    </div>
  );
}

export default App;
