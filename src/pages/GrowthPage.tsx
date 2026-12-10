import React, { useState } from 'react';
import { AppRoute } from '../components/Header';

interface GrowthPageProps {
  onNavigate: (route: AppRoute, param?: string) => void;
}

const GROWTH_ZONES = [
  { bone: 'Локтевая', zone: 'дистальная зона', pct: 85, source: 21 },
  { bone: 'Плечевая', zone: 'проксимальная зона', pct: 80, source: 21 },
  { bone: 'Лучевая', zone: 'дистальная зона', pct: 80, source: 21 },
  { bone: 'Бедренная', zone: 'дистальная зона', pct: 70, source: 23 },
  { bone: 'Малоберцовая', zone: 'проксимальная зона', pct: 61, source: 24, highlight: true },
  { bone: 'Большеберцовая', zone: 'проксимальная зона', pct: 57, source: 23 },
];

const PHYSIS_RATES_MM = [
  { id: 'femur-distal', label: 'Бедро, дистальная', mmPerYear: 9 },
  { id: 'tibia-prox', label: 'Голень, проксимальная большеберцовая', mmPerYear: 6 },
  { id: 'humerus-prox', label: 'Плечо, проксимальная (ориентир)', mmPerYear: 10 },
  { id: 'radius-distal', label: 'Лучевая, дистальная (ориентир)', mmPerYear: 7 },
];

const TABS = [
  { id: 'zones', label: 'Зоны роста' },
  { id: 'angle', label: 'Изменение угла' },
  { id: 'length', label: 'Оставшийся рост в длину' },
  { id: 'shoulder', label: 'Плечо: возраст и угол' },
  { id: 'arrest', label: 'Нарушение роста' },
];

export const GrowthPage: React.FC<GrowthPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState('zones');
  const [selectedPhysis, setSelectedPhysis] = useState('femur-distal');
  const [yearsLeft, setYearsLeft] = useState(4);

  const physisRate = PHYSIS_RATES_MM.find((p) => p.id === selectedPhysis) || PHYSIS_RATES_MM[0];
  const expectedCm = ((physisRate.mmPerYear * Math.max(0, yearsLeft)) / 10).toFixed(1);

  return (
    <main className="page-shell">
      <p className="kicker">Справка к таблицам</p>
      <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', marginBottom: '1.25rem' }}>
        Рост и ремоделирование
      </h1>

      {/* 5 Tabs */}
      <div role="tablist" aria-label="Разделы роста и ремоделирования" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.8rem' }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`chip ${activeTab === tab.id ? 'chip-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 1.35fr) minmax(300px, 0.9fr)',
          gap: '1.35rem',
          alignItems: 'start',
        }}
      >
        {/* Left: Growth Plate Contribution Bar Chart */}
        <section className="card" style={{ padding: '1.6rem' }}>
          <h2 className="display-title" style={{ fontSize: '1.35rem', marginBottom: '0.45rem' }}>
            Вклад зоны роста в удлинение кости
          </h2>
          <p style={{ margin: '0 0 1.6rem', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Средняя доля прироста кости в длину. Для оценки коррекции угла нужны наблюдения за
            переломами той же локализации.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {GROWTH_ZONES.map((z) => (
              <div
                key={z.bone}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '150px 1fr 94px',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{z.bone}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{z.zone}</div>
                </div>
                <div
                  style={{
                    height: '12px',
                    borderRadius: '999px',
                    background: 'rgba(237,230,214,0.08)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${z.pct}%`,
                      height: '100%',
                      borderRadius: '999px',
                      background: z.highlight ? 'var(--accent-physis)' : 'rgba(237,230,214,0.52)',
                    }}
                  />
                </div>
                <div className="mono" style={{ textAlign: 'right', fontSize: '1.2rem', color: z.highlight ? 'var(--accent-physis)' : 'var(--bone-ivory)' }}>
                  ≈{z.pct}%{' '}
                  <sup style={{ fontSize: '0.66rem', color: 'var(--text-secondary)' }}>{z.source}</sup>
                </div>
              </div>
            ))}
          </div>

          <p style={{ margin: '1.4rem 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Цифры над значениями — номера источников в разделе{' '}
            <button
              type="button"
              onClick={() => onNavigate('sources')}
              style={{ background: 'none', border: 'none', padding: 0, color: 'var(--accent-physis)', cursor: 'pointer' }}
            >
              Источники →
            </button>
          </p>
        </section>

        {/* Right: Wilkins 75/25 + Growth Length Forecast Calculator */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <section className="card">
            <p className="kicker kicker-muted" style={{ marginBottom: '0.85rem' }}>
              Как меняется угол после сращения
            </p>
            <div
              style={{
                display: 'flex',
                height: '44px',
                borderRadius: '10px',
                overflow: 'hidden',
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
                fontSize: '0.96rem',
                marginBottom: '0.6rem',
              }}
            >
              <div style={{ width: '75%', background: 'var(--accent-physis)', color: '#0B0F14', display: 'flex', alignItems: 'center', paddingLeft: '0.85rem' }}>
                75%
              </div>
              <div style={{ width: '25%', background: 'var(--accent-remodel)', color: '#0B0F14', display: 'flex', alignItems: 'center', paddingLeft: '0.65rem' }}>
                25%
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.7rem' }}>
              <span>Переориентация зоны роста</span>
              <span>Местная перестройка</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              Ориентировочно для типичной длинной кости, обзор Wilkins (источник 19). Доли зависят
              от локализации, плоскости деформации и оставшегося роста.
            </p>
          </section>

          <section className="card">
            <p className="kicker kicker-muted" style={{ marginBottom: '0.85rem' }}>
              Прогноз прироста длины кости
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '0.8rem', marginBottom: '1.1rem' }}>
              <label className="field-label">
                <span>Зона роста</span>
                <select
                  className="field-select"
                  value={selectedPhysis}
                  onChange={(e) => setSelectedPhysis(e.target.value)}
                >
                  {PHYSIS_RATES_MM.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field-label">
                <span>Осталось лет</span>
                <input
                  type="number"
                  min={0}
                  max={14}
                  step={0.5}
                  className="field-input"
                  value={yearsLeft}
                  onChange={(e) => setYearsLeft(Number(e.target.value))}
                />
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.9rem' }}>
              <div>
                <div style={{ fontSize: '0.86rem' }}>Ожидаемый прирост</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                  Темп: ≈{physisRate.mmPerYear} мм/год
                </div>
              </div>
              <div className="mono" style={{ fontSize: '1.9rem', color: 'var(--accent-physis)', fontWeight: 500 }}>
                {expectedCm} см
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
