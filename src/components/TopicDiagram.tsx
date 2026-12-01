import React from 'react';
import { TopicSummary } from '../types';

interface Props {
  type?: TopicSummary['diagramType'];
}

export const TopicDiagram: React.FC<Props> = ({ type }) => {
  if (!type || type === 'none') return null;

  if (type === 'pecahan') {
    return (
      <div style={{ background: '#f8fafc', borderRadius: 12, padding: 14, border: '1px solid #e2e8f0' }}>
        <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 8, color: '#334155' }}>
          Ilustrasi Visual: 1/2 + 1/4 = 3/4
        </div>
        <svg viewBox="0 0 360 90" width="100%" height="90" aria-label="Diagram Pecahan">
          <rect x="10" y="12" width="100" height="32" rx="6" fill="#e2e8f0" stroke="#475569" />
          <rect x="10" y="12" width="50" height="32" rx="6" fill="#3b82f6" />
          <text x="60" y="64" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">1/2</text>

          <text x="128" y="34" textAnchor="middle" fontSize="18" fontWeight="800" fill="#334155">+</text>

          <rect x="146" y="12" width="100" height="32" rx="6" fill="#e2e8f0" stroke="#475569" />
          <rect x="146" y="12" width="25" height="32" rx="4" fill="#10b981" />
          <line x1="171" y1="12" x2="171" y2="44" stroke="#475569" strokeDasharray="3 2" />
          <line x1="196" y1="12" x2="196" y2="44" stroke="#475569" strokeDasharray="3 2" />
          <line x1="221" y1="12" x2="221" y2="44" stroke="#475569" strokeDasharray="3 2" />
          <text x="196" y="64" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">1/4</text>

          <text x="260" y="34" textAnchor="middle" fontSize="18" fontWeight="800" fill="#334155">=</text>

          <rect x="275" y="12" width="76" height="32" rx="6" fill="#e2e8f0" stroke="#475569" />
          <rect x="275" y="12" width="57" height="32" rx="4" fill="#2563eb" />
          <text x="313" y="64" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">3/4 (75%)</text>
        </svg>
      </div>
    );
  }

  if (type === 'bangun_ruang') {
    return (
      <div style={{ background: '#f8fafc', borderRadius: 12, padding: 14, border: '1px solid #e2e8f0' }}>
        <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 8, color: '#334155' }}>
          Ilustrasi Bangun Ruang: Balok (p × l × t)
        </div>
        <svg viewBox="0 0 260 110" width="100%" height="110" aria-label="Diagram Balok">
          <polygon points="50,35 160,35 190,15 80,15" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2" />
          <rect x="50" y="35" width="110" height="55" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2" />
          <polygon points="160,35 190,15 190,70 160,90" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2" />
          <text x="105" y="105" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e293b">p (panjang)</text>
          <text x="184" y="92" fontSize="12" fontWeight="700" fill="#1e293b">l (lebar)</text>
          <text x="24" y="66" fontSize="12" fontWeight="700" fill="#1e293b">t</text>
        </svg>
      </div>
    );
  }

  if (type === 'siklus_air') {
    return (
      <div style={{ background: '#f0f9ff', borderRadius: 12, padding: 14, border: '1px solid #bae6fd' }}>
        <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 8, color: '#0369a1' }}>
          Ilustrasi Siklus Air
        </div>
        <svg viewBox="0 0 360 110" width="100%" height="110" aria-label="Diagram Siklus Air">
          <circle cx="45" cy="28" r="16" fill="#facc15" />
          <rect x="10" y="78" width="140" height="24" rx="6" fill="#0284c7" />
          <text x="80" y="94" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">Laut / Sungai</text>
          <path d="M80 74 Q85 52 95 40" stroke="#0ea5e9" strokeWidth="2.5" fill="none" strokeDasharray="4 2" />
          <text x="58" y="60" fontSize="10" fontWeight="700" fill="#0369a1">1. Evaporasi</text>
          <ellipse cx="185" cy="28" rx="45" ry="16" fill="#e2e8f0" stroke="#64748b" />
          <text x="185" y="32" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">2. Kondensasi</text>
          <line x1="255" y1="38" x2="250" y2="70" stroke="#2563eb" strokeWidth="2" strokeDasharray="3 3" />
          <line x1="270" y1="38" x2="265" y2="70" stroke="#2563eb" strokeWidth="2" strokeDasharray="3 3" />
          <text x="275" y="56" fontSize="10" fontWeight="700" fill="#1d4ed8">3. Presipitasi</text>
          <rect x="210" y="78" width="140" height="24" rx="6" fill="#16a34a" />
          <text x="280" y="94" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">4. Infiltrasi (Tanah)</text>
        </svg>
      </div>
    );
  }

  return (
    <div style={{ background: '#f8fafc', borderRadius: 12, padding: 14, border: '1px solid #e2e8f0' }}>
      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#334155' }}>
        Konsep Timbangan Aljabar: Ruas Kiri = Ruas Kanan (Seimbang)
      </div>
    </div>
  );
};
