import React, { useState } from 'react';
import { Lock, Shield, UserPlus, Trash2, Calendar, TrendingUp, KeyRound } from 'lucide-react';
import { ChildProfile, Jenjang, Kurikulum, ParentSettings, PracticeSession, QuestionReport } from '../types';
import { TOPICS } from '../data/curriculum';
import { hashPin } from '../utils/security';

interface Props {
  childrenList: ChildProfile[];
  activeChild: ChildProfile;
  sessions: PracticeSession[];
  settings: ParentSettings;
  reports: QuestionReport[];
  onAddChild: (child: Omit<ChildProfile, 'id' | 'stars' | 'streak' | 'lastActiveDate' | 'badges'>) => void;
  onUpdateSettings: (patch: Partial<ParentSettings>) => void;
  onResetAllData: () => void;
}

export const ParentDashboard: React.FC<Props> = ({
  childrenList,
  activeChild,
  sessions,
  settings,
  reports,
  onAddChild,
  onUpdateSettings,
  onResetAllData,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Add child form
  const [nickname, setNickname] = useState('');
  const [jenjang, setJenjang] = useState<Jenjang>('SD');
  const [kelas, setKelas] = useState<number>(6);
  const [kurikulum, setKurikulum] = useState<Kurikulum>('Kurikulum Merdeka');

  // Change PIN
  const [newPin, setNewPin] = useState('');
  const [pinChangedMsg, setPinChangedMsg] = useState('');

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const hashed = await hashPin(pinInput);
    if (hashed === settings.pinHash) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('PIN salah. (PIN bawaan demo: 1234)');
    }
  };

  if (!unlocked) {
    return (
      <div className="card" style={{ maxWidth: 440, margin: '24px auto', textAlign: 'center' }}>
        <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--primary-soft)', color: 'var(--primary)', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
          <Lock size={26} />
        </div>
        <h2 style={{ margin: '0 0 6px' }}>Mode Orang Tua Terlindungi PIN</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Masukkan PIN orang tua untuk melihat laporan belajar anak, mengatur target harian, dan mengelola profil.
        </p>
        <form onSubmit={handleUnlock} style={{ marginTop: 14 }}>
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            className="input"
            style={{ textAlign: 'center', fontSize: '1.2rem', letterSpacing: 6 }}
            placeholder="••••"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
          />
          {pinError && <div style={{ color: 'var(--danger)', fontSize: '0.86rem', marginTop: 8 }}>{pinError}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 12 }}>
            Buka Dashboard Orang Tua
          </button>
        </form>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 10 }}>
          PIN bawaan demo: <strong>1234</strong> (disimpan sebagai hash SHA-256)
        </div>
      </div>
    );
  }

  // Compute Weekly Report in Plain Language (FR-23, FR-25)
  const childSessions = sessions.filter((s) => s.childId === activeChild.id);
  const totalQ = childSessions.reduce((acc, s) => acc + s.totalQuestions, 0);
  const totalCorrect = childSessions.reduce((acc, s) => acc + s.correctCount, 0);
  const totalMin = Math.round(childSessions.reduce((acc, s) => acc + s.durationSec, 0) / 60);
  const avgScore = totalQ > 0 ? Math.round((totalCorrect / totalQ) * 100) : 0;

  const topicAgg: Record<string, { c: number; t: number }> = {};
  childSessions.forEach((s) =>
    s.answers.forEach((a) => {
      if (!topicAgg[a.topicId]) topicAgg[a.topicId] = { c: 0, t: 0 };
      topicAgg[a.topicId].t += 1;
      if (a.isCorrect) topicAgg[a.topicId].c += 1;
    })
  );

  const sortedTopics = Object.entries(topicAgg).sort((a, b) => b[1].c / b[1].t - a[1].c / a[1].t);
  const strongTopic = sortedTopics[0]
    ? TOPICS.find((t) => t.id === sortedTopics[0][0])?.title
    : null;
  const weakTopic =
    sortedTopics.length > 0 && sortedTopics[sortedTopics.length - 1][1].c / sortedTopics[sortedTopics.length - 1][1].t < 0.75
      ? TOPICS.find((t) => t.id === sortedTopics[sortedTopics.length - 1][0])?.title
      : null;

  const maxProfiles = settings.plan === 'Gratis' ? 3 : 5;

  const handleCreateChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || childrenList.length >= maxProfiles) return;
    onAddChild({
      nickname: nickname.trim(),
      jenjang,
      kelas,
      kurikulum,
    });
    setNickname('');
  };

  const handleChangePin = async () => {
    if (!/^\d{4,6}$/.test(newPin)) {
      setPinChangedMsg('PIN harus 4–6 digit angka.');
      return;
    }
    const h = await hashPin(newPin);
    onUpdateSettings({ pinHash: h });
    setNewPin('');
    setPinChangedMsg('PIN berhasil diperbarui!');
  };

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="badge badge-blue">Dashboard Orang Tua • Paket {settings.plan}</span>
            <h2 style={{ margin: '6px 0 0' }}>Laporan Perkembangan – {activeChild.nickname}</h2>
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => setUnlocked(false)}>
            <Lock size={15} /> Kunci Kembali
          </button>
        </div>

        {/* Plain language summary (FR-25) */}
        <div className="alert alert-info" style={{ marginTop: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
          <TrendingUp size={20} />
          <div>
            {childSessions.length === 0 ? (
              <>Belum ada sesi latihan minggu ini untuk <strong>{activeChild.nickname}</strong>. Ajak anak mencoba 1 sesi latihan santai 5 soal!</>
            ) : (
              <>
                Minggu ini <strong>{activeChild.nickname}</strong> sudah mengerjakan <strong>{totalQ} soal</strong> dengan rata-rata skor <strong>{avgScore}%</strong>.
                {strongTopic && <> Sudah kuat di <strong>{strongTopic}</strong></>}
                {weakTopic ? <>, tetapi masih perlu dibantu di <strong>{weakTopic}</strong>.</> : '.'}
              </>
            )}
          </div>
        </div>

        <div className="grid-4" style={{ marginTop: 14 }}>
          <div style={{ background: 'var(--surface-alt)', padding: 14, borderRadius: 12, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Waktu Belajar</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{totalMin} menit</div>
          </div>
          <div style={{ background: 'var(--surface-alt)', padding: 14, borderRadius: 12, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Total Soal Dikerjakan</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{totalQ} soal</div>
          </div>
          <div style={{ background: 'var(--surface-alt)', padding: 14, borderRadius: 12, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Rata-rata Skor</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{avgScore}%</div>
          </div>
          <div style={{ background: 'var(--surface-alt)', padding: 14, borderRadius: 12, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Laporan Soal Masuk</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{reports.length}</div>
          </div>
        </div>
      </div>

      {/* Target Belajar & Hitung Mundur Tes (FR-24, FR-26) */}
      <div className="grid-2" style={{ marginTop: 16 }}>
        <div className="card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={18} color="#2563eb" /> Target Harian & Jadwal Ujian
          </h3>
          <div style={{ marginBottom: 10 }}>
            <label style={{ fontWeight: 700, fontSize: '0.85rem' }}>Target Belajar Harian (menit/hari)</label>
            <input
              type="number"
              min={5}
              max={120}
              className="input"
              value={settings.dailyTargetMinutes}
              onChange={(e) => onUpdateSettings({ dailyTargetMinutes: Number(e.target.value) || 15 })}
            />
          </div>
          <div style={{ marginBottom: 10 }}>
            <label style={{ fontWeight: 700, fontSize: '0.85rem' }}>Nama Tes / Ujian Mendatang</label>
            <input
              className="input"
              placeholder="Contoh: Ujian Akhir Semester (UAS)"
              value={settings.examCountdownTitle ?? ''}
              onChange={(e) => onUpdateSettings({ examCountdownTitle: e.target.value })}
            />
          </div>
          <div>
            <label style={{ fontWeight: 700, fontSize: '0.85rem' }}>Tanggal Ujian</label>
            <input
              type="date"
              className="input"
              value={settings.examDateIso ?? ''}
              onChange={(e) => onUpdateSettings({ examDateIso: e.target.value })}
            />
          </div>
        </div>

        {/* Tambah Profil Anak (FR-1, FR-2) */}
        <div className="card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserPlus size={18} color="#059669" /> Profil Anak ({childrenList.length}/{maxProfiles})
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 0 }}>
            Sesuai UU PDP & perlindungan anak, cukup isi nama panggilan, jenjang, dan kelas (tanpa alamat/nama sekolah).
          </p>
          <form onSubmit={handleCreateChild} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input
              className="input"
              placeholder="Nama panggilan anak (cth: Dimas)"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <select
                className="select"
                value={jenjang}
                onChange={(e) => {
                  const j = e.target.value as Jenjang;
                  setJenjang(j);
                  setKelas(j === 'SD' ? 6 : j === 'SMP' ? 8 : 11);
                }}
              >
                <option value="SD">SD</option>
                <option value="SMP">SMP</option>
                <option value="SMA">SMA</option>
              </select>
              <select className="select" value={kelas} onChange={(e) => setKelas(Number(e.target.value))}>
                {(jenjang === 'SD' ? [1, 2, 3, 4, 5, 6] : jenjang === 'SMP' ? [7, 8, 9] : [10, 11, 12]).map((k) => (
                  <option key={k} value={k}>Kelas {k}</option>
                ))}
              </select>
            </div>
            <select className="select" value={kurikulum} onChange={(e) => setKurikulum(e.target.value as Kurikulum)}>
              <option value="Kurikulum Merdeka">Kurikulum Merdeka</option>
              <option value="Kurikulum 2013">Kurikulum 2013</option>
              <option value="Tes Masuk">Persiapan Tes Masuk</option>
            </select>
            <button
              type="submit"
              className="btn btn-success btn-sm"
              disabled={childrenList.length >= maxProfiles || !nickname.trim()}
            >
              Tambah Profil Anak
            </button>
          </form>
        </div>
      </div>

      {/* Keamanan PIN & Privasi UU PDP */}
      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shield size={18} color="#2563eb" /> Keamanan PIN & Kontrol Data (UU PDP)
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <KeyRound size={16} />
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              className="input"
              style={{ width: 150 }}
              placeholder="PIN baru (4-6 digit)"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
            />
            <button className="btn btn-outline btn-sm" onClick={handleChangePin}>Ubah PIN</button>
            {pinChangedMsg && <span style={{ fontSize: '0.84rem', color: 'var(--primary)' }}>{pinChangedMsg}</span>}
          </div>

          <button
            className="btn btn-danger btn-sm"
            onClick={() => {
              if (window.confirm('Hapus seluruh data profil, riwayat belajar, dan kisi-kisi dari perangkat ini?')) {
                onResetAllData();
              }
            }}
          >
            <Trash2 size={15} /> Hapus Semua Data Anak (UU PDP)
          </button>
        </div>
      </div>
    </div>
  );
};
