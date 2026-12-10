import React, { useMemo, useState } from 'react';
import aoCodesRaw from '../data/extracted/aoCodes.json';
import { AppRoute } from '../components/Header';

interface AoClassifierPageProps {
  onNavigate: (route: AppRoute) => void;
}

const BONE_OPTS = [
  { code: '1', suffix: '', label: 'Плечевая кость' },
  { code: '2', suffix: 'r', label: 'Лучевая кость' },
  { code: '2', suffix: 'u', label: 'Локтевая кость' },
  { code: '2', suffix: '', label: 'Обе кости предплечья' },
  { code: '3', suffix: '', label: 'Бедренная кость' },
  { code: '4', suffix: 't', label: 'Большеберцовая кость' },
  { code: '4', suffix: 'f', label: 'Малоберцовая кость' },
  { code: '4', suffix: '', label: 'Обе кости голени' },
];

const SEG_OPTS = [
  { code: '1', label: 'Проксимальный' },
  { code: '2', label: 'Диафиз' },
  { code: '3', label: 'Дистальный' },
];

export const AoClassifierPage: React.FC<AoClassifierPageProps> = ({ onNavigate }) => {
  const [boneIdx, setBoneIdx] = useState(0);
  const [seg, setSeg] = useState('1');
  const [loc, setLoc] = useState<string>('');
  const [morph, setMorph] = useState<string>('');
  const [severity, setSeverity] = useState<string>('');

  const aoMap = aoCodesRaw as Record<string, number>;
  const allCodes = useMemo(() => Object.keys(aoMap), [aoMap]);

  const bone = BONE_OPTS[boneIdx];
  const prefix = `${bone.code}${seg}${bone.suffix}-`;

  const availableCodes = useMemo(
    () => allCodes.filter((c) => c.startsWith(prefix)),
    [allCodes, prefix]
  );

  const effectiveLoc = seg === '2' ? 'D' : loc;
  const assembledCode =
    effectiveLoc && morph
      ? `${prefix}${effectiveLoc}/${morph}${severity ? '.' + severity : ''}`
      : null;

  const matchedExact = assembledCode
    ? availableCodes.find((c) => c === assembledCode) ||
      availableCodes.find((c) => c.startsWith(`${prefix}${effectiveLoc}/${morph}`))
    : null;

  const activeCell = !effectiveLoc ? 2 : !morph ? 3 : !severity ? 4 : -1;

  return (
    <main className="page-shell">
      <p className="kicker">Справка к таблицам</p>
      <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', marginBottom: '0.5rem' }}>
        Классификация AO PCCF
      </h1>
      <p style={{ margin: '0 0 1.8rem', color: 'var(--text-secondary)' }}>
        Выберите кость, отдел и вид перелома по рентгенограмме. В базе {allCodes.length} детских кодов AO.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 1.45fr) minmax(260px, 0.75fr)',
          gap: '1.35rem',
          alignItems: 'start',
        }}
      >
        {/* Left: 5-Cell Interactive Code Builder */}
        <section className="card" style={{ padding: '1.6rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap',
              marginBottom: '1.8rem',
            }}
          >
            {[
              { val: bone.code, sub: `Кость · ${bone.label.split(' ')[0].toLowerCase()}` },
              { val: `${seg}${bone.suffix}`, sub: `Отдел · ${SEG_OPTS.find((s) => s.code === seg)?.label.toLowerCase()}` },
              { val: effectiveLoc || '?', sub: 'Локализация: E / M / D', highlight: activeCell === 2 },
              { val: morph || '—', sub: 'Вид перелома', highlight: activeCell === 3 },
              { val: severity || '—', sub: 'Уточнение', highlight: activeCell === 4 },
            ].map((cell, idx) => (
              <React.Fragment key={idx}>
                {idx === 2 && (
                  <span className="mono" style={{ fontSize: '2rem', color: 'var(--text-secondary)' }}>
                    –
                  </span>
                )}
                <div style={{ textAlign: 'center', width: '102px' }}>
                  <div
                    className="mono"
                    style={{
                      height: '108px',
                      borderRadius: '14px',
                      border: cell.highlight
                        ? '2px solid var(--accent-physis)'
                        : '1px solid var(--border-strong)',
                      background: cell.highlight
                        ? 'rgba(242,165,65,0.1)'
                        : 'rgba(11,15,20,0.65)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '2.7rem',
                      color: cell.highlight ? 'var(--accent-physis)' : 'var(--bone-ivory)',
                    }}
                  >
                    {cell.val}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.45rem' }}>
                    {cell.sub}
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '0.85rem',
              marginBottom: '1.25rem',
            }}
          >
            <label className="field-label">
              <span>Кость</span>
              <select
                className="field-select"
                value={boneIdx}
                onChange={(e) => {
                  setBoneIdx(Number(e.target.value));
                  setLoc('');
                  setMorph('');
                  setSeverity('');
                }}
              >
                {BONE_OPTS.map((b, i) => (
                  <option key={b.label} value={i}>{b.label}</option>
                ))}
              </select>
            </label>

            <label className="field-label">
              <span>Отдел</span>
              <select
                className="field-select"
                value={seg}
                onChange={(e) => {
                  setSeg(e.target.value);
                  setLoc('');
                  setMorph('');
                  setSeverity('');
                }}
              >
                {SEG_OPTS.map((s) => (
                  <option key={s.code} value={s.code}>{s.label}</option>
                ))}
              </select>
            </label>

            <label className="field-label">
              <span style={{ color: activeCell === 2 ? 'var(--accent-physis)' : undefined }}>
                Локализация
              </span>
              <select
                className="field-select"
                value={effectiveLoc}
                disabled={seg === '2'}
                onChange={(e) => {
                  setLoc(e.target.value);
                  setMorph('');
                }}
              >
                <option value="">Уточните по снимку</option>
                <option value="E">E · Эпифиз и зона роста</option>
                <option value="M">M · Метафиз</option>
                {seg === '2' && <option value="D">D · Диафиз</option>}
              </select>
            </label>

            <label className="field-label">
              <span>Характер фрагментации</span>
              <select className="field-select" value={morph} onChange={(e) => setMorph(e.target.value)}>
                <option value="">Выберите тип</option>
                {effectiveLoc === 'E' && (
                  <>
                    <option value="1">1 · Salter–Harris I</option>
                    <option value="2">2 · Salter–Harris II</option>
                    <option value="3">3 · Salter–Harris III</option>
                    <option value="4">4 · Salter–Harris IV</option>
                    <option value="7">7 · Отрывной</option>
                  </>
                )}
                {effectiveLoc === 'M' && (
                  <>
                    <option value="2">2 · Неполный (торус / зелёная ветка)</option>
                    <option value="3">3 · Полный</option>
                    <option value="7">7 · Отрывной</option>
                  </>
                )}
                {effectiveLoc === 'D' && (
                  <>
                    <option value="1">1 · Изгиб (bowing)</option>
                    <option value="2">2 · Зелёная ветка</option>
                    <option value="4">4 · Полный поперечный (&lt; 30°)</option>
                    <option value="5">5 · Полный косой / спиральный</option>
                  </>
                )}
              </select>
            </label>

            <label className="field-label">
              <span>Уточнение</span>
              <select className="field-select" value={severity} onChange={(e) => setSeverity(e.target.value)}>
                <option value="">Степень не уточнена</option>
                <option value="1">1 · Простой</option>
                <option value="2">2 · Многооскольчатый / клиновидный</option>
              </select>
            </label>
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.8rem' }}>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {matchedExact ? (
                <>
                  Подтверждённый код AO PCCF:{' '}
                  <strong className="mono" style={{ color: 'var(--accent-physis)', fontSize: '1.05rem' }}>
                    {matchedExact}
                  </strong>{' '}
                  (стр. {aoMap[matchedExact]} компендиума AO/OTA)
                </>
              ) : (
                `Доступно кодов для выбранной кости и отдела (${prefix}*): ${availableCodes.length}`
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {availableCodes.slice(0, 6).map((c) => (
                <span key={c} className="mono" style={{ fontSize: '0.74rem', padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(237,230,214,0.06)', color: 'var(--text-secondary)' }}>
                  {c}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Right: E/M/D Schematic + Reference Links */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <section className="card">
            <p className="kicker kicker-muted" style={{ marginBottom: '0.8rem' }}>
              Анатомическая локализация
            </p>
            <svg viewBox="0 0 240 165" style={{ width: '100%', height: 'auto' }} aria-label="Схема эпифиз, метафиз, диафиз">
              <path
                d="M42 20 C42 8 108 8 108 20 L108 42 L42 42 Z"
                fill={effectiveLoc === 'E' ? 'rgba(242,165,65,0.35)' : 'rgba(242,165,65,0.14)'}
                stroke="#F2A541"
                strokeWidth="1.5"
              />
              <line x1="40" y1="45" x2="110" y2="45" stroke="#F2A541" strokeWidth="3" />
              <path
                d="M44 50 L106 50 L96 102 L54 102 Z"
                fill={effectiveLoc === 'M' ? 'rgba(111,211,232,0.32)' : 'rgba(111,211,232,0.12)'}
                stroke="#6FD3E8"
                strokeWidth="1.5"
              />
              <path
                d="M55 106 L95 106 L90 156 L60 156 Z"
                fill={effectiveLoc === 'D' ? 'rgba(237,230,214,0.22)' : 'rgba(237,230,214,0.05)'}
                stroke="rgba(237,230,214,0.35)"
                strokeWidth="1.2"
              />
              <text x="122" y="34" fill="#EDE6D6" fontSize="11" fontFamily="Inter, sans-serif">E · эпифиз и зона роста</text>
              <text x="122" y="78" fill="#EDE6D6" fontSize="11" fontFamily="Inter, sans-serif">M · метафиз</text>
              <text x="122" y="134" fill="#9AA7B4" fontSize="11" fontFamily="Inter, sans-serif">D · диафиз</text>
            </svg>
          </section>

          <section className="card">
            <p className="kicker kicker-muted" style={{ marginBottom: '0.6rem' }}>
              Источники классификации
            </p>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {[
                'Как определить локализацию',
                'Как трактовать код',
                'Компендиум AO/OTA 2018',
                'Принципы AO PCCF',
              ].map((link) => (
                <li key={link} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <button
                    type="button"
                    onClick={() => onNavigate('sources')}
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '0.65rem 0',
                      background: 'none',
                      border: 'none',
                      color: 'var(--bone-ivory)',
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{link}</span>
                    <span style={{ color: 'var(--accent-physis)' }}>→</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
};
