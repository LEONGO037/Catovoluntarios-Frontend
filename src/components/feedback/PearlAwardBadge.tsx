import React, { useId } from 'react';
import './pearl-award-badge.css';

export interface AwardBadgeData {
  id?: number;
  nombrePremio: string;
  categoria?: string;
  descripcion?: string;
  semestre: string;
  puesto?: number | null;
  insigniaCodigo?: string;
  insigniaVersion?: number;
  createdAt?: string;
}

type Palette = {
  label: string;
  metal: string;
  edge: string;
  light: string;
  accent: string;
};

const PALETTE_BY_POSITION: Record<number, Palette> = {
  1: { label: 'Primer puesto', metal: '#f4c95d', edge: '#bd791b', light: '#fff5bd', accent: '#8b4d16' },
  2: { label: 'Segundo puesto', metal: '#d5e1f4', edge: '#7186ad', light: '#ffffff', accent: '#405776' },
  3: { label: 'Tercer puesto', metal: '#e8a57e', edge: '#9d5845', light: '#ffe5ce', accent: '#713c35' },
};

const DISTINCTION: Palette = {
  label: 'Distinción especial', metal: '#9de8db', edge: '#4a8fa0', light: '#f8e6ff', accent: '#285d78',
};

function positionLabel(puesto?: number | null) {
  return puesto ? PALETTE_BY_POSITION[puesto]?.label ?? 'Reconocimiento' : 'Distinción especial';
}

export const PearlAwardBadge: React.FC<{
  award: AwardBadgeData;
  size?: 'compact' | 'large';
  showDescription?: boolean;
}> = ({ award, size = 'compact', showDescription = false }) => {
  const rawId = useId();
  const id = rawId.replace(/:/g, '');
  const palette = award.puesto ? PALETTE_BY_POSITION[award.puesto] ?? DISTINCTION : DISTINCTION;
  const numeral = award.puesto ? String(award.puesto) : '✦';
  const isLarge = size === 'large';

  return (
    <article className={`pearl-award ${isLarge ? 'pearl-award--large' : ''}`} aria-label={`${award.nombrePremio}, ${positionLabel(award.puesto)}, gestión ${award.semestre}`}>
      <div className="pearl-award__art" aria-hidden="true">
        <svg className="pearl-award__svg" viewBox="0 0 160 172" role="img">
          <defs>
            <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={palette.light} />
              <stop offset=".22" stopColor={palette.metal} />
              <stop offset=".42" stopColor="#f8ffff" />
              <stop offset=".58" stopColor="#d8b8ee" />
              <stop offset=".76" stopColor="#7edce6" />
              <stop offset="1" stopColor={palette.edge} />
            </linearGradient>
            <linearGradient id={`${id}-ribbon`} x1="0" y1="0" x2="1" y2="1">
              <stop stopColor={palette.edge} />
              <stop offset=".48" stopColor={palette.metal} />
              <stop offset="1" stopColor={palette.accent} />
            </linearGradient>
            <radialGradient id={`${id}-sheen`} cx=".3" cy=".16" r=".9">
              <stop stopColor="#fff" stopOpacity=".95" />
              <stop offset=".26" stopColor="#fff" stopOpacity=".28" />
              <stop offset=".58" stopColor="#6ce8f4" stopOpacity=".25" />
              <stop offset=".8" stopColor="#e88fd7" stopOpacity=".3" />
              <stop offset="1" stopColor="#fff" stopOpacity=".05" />
            </radialGradient>
            <filter id={`${id}-shadow`} x="-35%" y="-30%" width="170%" height="180%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
              <feOffset dy="3" />
              <feComponentTransfer><feFuncA type="linear" slope=".3" /></feComponentTransfer>
              <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter={`url(#${id}-shadow)`}>
            <path d="M48 117 43 166 68 151 80 171 91 151 117 166 112 117Z" fill={`url(#${id}-ribbon)`} stroke={palette.edge} strokeWidth="2" />
            <path d="M48 117 51 146 66 135 80 158 94 135 109 146 112 117Z" fill={`url(#${id}-metal)`} opacity=".88" />
            <path d="M80 8 94 15 110 14 118 27 132 35 131 51 140 64 134 79 137 95 124 106 118 122 102 125 91 137 76 132 60 138 49 125 33 122 28 106 15 95 19 79 12 64 21 51 21 35 36 28 44 14 61 15Z" fill={palette.edge} opacity=".5" transform="translate(1 2)" />
            <path d="M80 8 94 15 110 14 118 27 132 35 131 51 140 64 134 79 137 95 124 106 118 122 102 125 91 137 76 132 60 138 49 125 33 122 28 106 15 95 19 79 12 64 21 51 21 35 36 28 44 14 61 15Z" fill={`url(#${id}-metal)`} stroke={palette.edge} strokeWidth="2.2" />
            <path d="M80 17 92 23 106 21 113 33 125 39 124 52 132 65 126 78 129 91 117 101 112 114 98 116 89 127 77 123 63 128 54 117 40 114 36 101 25 92 28 78 21 65 29 53 29 40 42 33 49 21 63 23Z" fill={`url(#${id}-sheen)`} stroke="#fff" strokeOpacity=".72" strokeWidth="1.5" />
            <path d="M80 33 88 48 105 49 92 60 97 77 80 68 63 77 68 60 55 49 72 48Z" fill="#fff8d8" fillOpacity=".72" stroke={palette.accent} strokeOpacity=".55" strokeWidth="1.4" />
            <text x="80" y="91" textAnchor="middle" fill={palette.accent} fontSize={award.puesto ? '24' : '19'} fontWeight="900" fontFamily="system-ui, sans-serif">{numeral}</text>
            <path d="M51 103 Q80 113 109 103" fill="none" stroke="#fff" strokeOpacity=".78" strokeWidth="2" />
            <circle cx="44" cy="58" r="2" fill="#fff" />
            <circle cx="116" cy="67" r="1.7" fill="#fff" />
            <circle cx="60" cy="34" r="1.4" fill="#fff" />
          </g>
        </svg>
        <span className="pearl-award__glint" />
      </div>
      <div className="pearl-award__copy">
        <span className="pearl-award__rank" style={{ color: palette.accent }}>{positionLabel(award.puesto)}</span>
        <h3 className="pearl-award__title">{award.nombrePremio}</h3>
        {award.categoria && <p className="pearl-award__category">{award.categoria}</p>}
        <span className="pearl-award__term">Gestión {award.semestre}</span>
        {showDescription && award.descripcion && <p className="pearl-award__description">{award.descripcion}</p>}
      </div>
    </article>
  );
};
