import React, { useEffect, useMemo, useState } from 'react';
import comparisonRulesRaw from '../data/extracted/comparisonRules.json';
import { AppRoute } from '../components/Header';
import { AlertTriangle } from 'lucide-react';

interface CalculatorPageProps {
  prefillAngle?: number | null;
  onNavigate: (route: AppRoute) => void;
}

const SEGMENTS = [
  { key: 'radius-distal', label: 'Дистальный метафиз лучевой кости' },
  { key: 'forearm-shaft', label: 'Диафизы костей предплечья' },
  { key: 'humerus-prox', label: 'Проксимальный отдел плечевой кости' },
  { key: 'humerus-shaft', label: 'Диафиз плечевой кости' },
  { key: 'humerus-distal', label: 'Чрезмыщелковый перелом плечевой кости' },
  { key: 'clavicle-shaft', label: 'Средняя треть ключицы' },
  { key: 'femur-shaft', label: 'Диафиз бедренной кости' },
  { key: 'tibia-shaft', label: 'Диафиз большеберцовой кости' },
];

const URGENT_FLAGS = [
  'Открытый перелом',
  'Нарушение кровоснабжения дистальнее перелома',
  'Подозрение на острый компартмент-синдром',
  'Новые или нарастающие неврологические нарушения',
  'Пульс на лучевой / периферической артерии не определяется',
  'Натяжение кожи над отломком или угроза её повреждения',
];

export const CalculatorPage: React.FC<CalculatorPageProps> = ({
  prefillAngle,
  onNavigate,
}) => {
  const [segment, setSegment] = useState('radius-distal');
  const [phase, setPhase] = useState<'post' | 'pre'>('post');
  const [urgentChecks, setUrgentChecks] = useState<string[]>([]);
  const [age, setAge] = useState(7);
  const [sex, setSex] = useState('unspecified');
  const [boneAge, setBoneAge] = useState('');
  const [days, setDays] = useState('');
  const [sagAngle, setSagAngle] = useState<string>(prefillAngle ? String(prefillAngle) : '');
  const [sagDir, setSagDir] = useState('К тылу');
  const [frontAngle, setFrontAngle] = useState<string>('');
  const [frontDir, setFrontDir] = useState('В лучевую сторону');
  const [dispSag, setDispSag] = useState('');
  const [dispFront, setDispFront] = useState('');
  const [rotation, setRotation] = useState('');
  const [shortening, setShortening] = useState('');

  useEffect(() => {
    if (prefillAngle != null) {
      setSagAngle(String(prefillAngle));
    }
  }, [prefillAngle]);

  const rulesMap = comparisonRulesRaw as Record<string, { rules: any[]; noThreshold?: string }>;

  const evaluation = useMemo(() => {
    const segRules = rulesMap[segment]?.rules || [];
    const effAge = boneAge ? Number(boneAge) : age;
    const matched = segRules.filter(
      (r: any) =>
        effAge >= (r.age?.min ?? 0) &&
        effAge <= (r.age?.max ?? 18) &&
        (r.phase === phase || r.phase === 'all')
    );
    const sagRule = matched.find((r: any) => /sag|dorsal|volar|apex/i.test(r.key));
    const maxLimit = sagRule?.limit ?? 25;
    const val = sagAngle.trim() === '' ? null : Number(sagAngle);

    let status: 'empty' | 'within' | 'borderline' | 'exceeds' = 'empty';
    if (val != null && Number.isFinite(val)) {
      if (val <= maxLimit * 0.85) status = 'within';
      else if (val <= maxLimit) status = 'borderline';
      else status = 'exceeds';
    }

    return {
      maxLimit,
      val,
      status,
      hasUrgent: urgentChecks.length > 0,
      scaleMax: Math.max(45, maxLimit + 15),
    };
  }, [segment, phase, age, boneAge, sagAngle, urgentChecks, rulesMap]);

  const toggleFlag = (f: string) => {
    setUrgentChecks((prev) =>
      prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]
    );
  };

  const resetAll = () => {
    setUrgentChecks([]);
    setSagAngle('');
    setFrontAngle('');
    setDispSag('');
    setDispFront('');
    setRotation('');
    setShortening('');
    setBoneAge('');
    setDays('');
  };

  return (
    <main className="page-shell">
      <p className="kicker">Инструменты</p>
      <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', marginBottom: '0.5rem' }}>
        Положение отломков
      </h1>
      <p style={{ margin: '0 0 1.8rem', color: 'var(--text-secondary)' }}>
        Выберите перелом, возраст и этап лечения, чтобы сопоставить измерения с данными публикаций.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 1.45fr) minmax(300px, 0.85fr)',
          gap: '1.35rem',
          alignItems: 'start',
        }}
      >
        {/* Left: 2-Step Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Step 01 */}
          <section className="card">
            <h2 className="display-title" style={{ fontSize: '1.15rem', marginBottom: '1.1rem', display: 'flex', gap: '0.6rem' }}>
              <span className="mono" style={{ color: 'var(--accent-physis)' }}>01</span>
              <span>Осмотр и снимки</span>
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
              <label className="field-label">
                <span>Локализация и тип перелома</span>
                <select className="field-select" value={segment} onChange={(e) => setSegment(e.target.value)}>
                  {SEGMENTS.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field-label">
                <span>Когда сделан снимок</span>
                <select className="field-select" value={phase} onChange={(e) => setPhase(e.target.value as 'post' | 'pre')}>
                  <option value="post">После репозиции</option>
                  <option value="pre">Первичный снимок (до репозиции)</option>
                </select>
              </label>
            </div>

            <div className="card-urgent">
              <p className="kicker" style={{ color: 'var(--danger-urgent)', marginBottom: '0.7rem' }}>
                Признаки, требующие неотложного осмотра
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.55rem' }}>
                {URGENT_FLAGS.map((flag) => (
                  <label
                    key={flag}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.82rem', cursor: 'pointer' }}
                  >
                    <input
                      type="checkbox"
                      checked={urgentChecks.includes(flag)}
                      onChange={() => toggleFlag(flag)}
                      style={{ marginTop: '0.2rem', accentColor: '#FF7A6B' }}
                    />
                    <span>{flag}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Step 02 */}
          <section className="card">
            <h2 className="display-title" style={{ fontSize: '1.15rem', marginBottom: '1.1rem', display: 'flex', gap: '0.6rem' }}>
              <span className="mono" style={{ color: 'var(--accent-physis)' }}>02</span>
              <span>Оценка положения отломков</span>
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.85rem', marginBottom: '0.95rem' }}>
              <label className="field-label">
                <span>Возраст, полных лет</span>
                <select className="field-select" value={age} onChange={(e) => setAge(Number(e.target.value))}>
                  {Array.from({ length: 17 }, (_, i) => i + 1).map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </label>
              <label className="field-label">
                <span>Пол</span>
                <select className="field-select" value={sex} onChange={(e) => setSex(e.target.value)}>
                  <option value="unspecified">Не указан</option>
                  <option value="f">Девочка</option>
                  <option value="m">Мальчик</option>
                </select>
              </label>
              <label className="field-label">
                <span>Костный возраст, лет</span>
                <input type="number" className="field-input" value={boneAge} onChange={(e) => setBoneAge(e.target.value)} placeholder="Опционально" />
              </label>
              <label className="field-label">
                <span>Дней после травмы</span>
                <input type="number" className="field-input" value={days} onChange={(e) => setDays(e.target.value)} placeholder="0" />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.85rem', marginBottom: '0.95rem' }}>
              <label className="field-label">
                <span>Угол, боковая проекция, °</span>
                <input type="number" className="field-input" value={sagAngle} onChange={(e) => setSagAngle(e.target.value)} placeholder="0" />
              </label>
              <label className="field-label">
                <span>Направление</span>
                <select className="field-select" value={sagDir} onChange={(e) => setSagDir(e.target.value)}>
                  <option>К тылу</option>
                  <option>В ладонную сторону</option>
                </select>
              </label>
              <label className="field-label">
                <span>Угол, прямая проекция, °</span>
                <input type="number" className="field-input" value={frontAngle} onChange={(e) => setFrontAngle(e.target.value)} placeholder="0" />
              </label>
              <label className="field-label">
                <span>Направление</span>
                <select className="field-select" value={frontDir} onChange={(e) => setFrontDir(e.target.value)}>
                  <option>В лучевую сторону</option>
                  <option>В локтевую сторону</option>
                </select>
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.85rem' }}>
              <label className="field-label">
                <span>Смещение боковое, %</span>
                <input type="number" className="field-input" value={dispSag} onChange={(e) => setDispSag(e.target.value)} />
              </label>
              <label className="field-label">
                <span>Смещение прямое, %</span>
                <input type="number" className="field-input" value={dispFront} onChange={(e) => setDispFront(e.target.value)} />
              </label>
              <label className="field-label">
                <span>Ротация, °</span>
                <input type="number" className="field-input" value={rotation} onChange={(e) => setRotation(e.target.value)} />
              </label>
              <label className="field-label">
                <span>Укорочение, мм</span>
                <input type="number" className="field-input" value={shortening} onChange={(e) => setShortening(e.target.value)} />
              </label>
            </div>
          </section>
        </div>

        {/* Right: Live Result Panel */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'sticky', top: '86px' }}>
          <section className="card">
            <p className="kicker kicker-muted" style={{ marginBottom: '0.75rem' }}>
              Сравнение с публикациями
            </p>

            {evaluation.hasUrgent && (
              <div className="card-urgent" style={{ marginBottom: '1rem', padding: '0.85rem 1rem' }}>
                <div className="urgent-title" style={{ fontSize: '0.88rem' }}>
                  <AlertTriangle size={16} /> Требуется неотложный осмотр
                </div>
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--bone-ivory)' }}>
                  Отмечены признаки срочной оценки ({urgentChecks.length}). Табличные ориентиры по углам не применяются до исключения осложнений.
                </p>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.85rem', marginBottom: '1rem' }}>
              <span
                className="mono"
                style={{
                  fontSize: '3.1rem',
                  fontWeight: 500,
                  lineHeight: 1,
                  color:
                    evaluation.status === 'exceeds'
                      ? 'var(--danger-urgent)'
                      : evaluation.status === 'within'
                      ? 'var(--accent-remodel)'
                      : 'var(--accent-physis)',
                }}
              >
                {evaluation.val != null ? `${evaluation.val}°` : '—°'}
              </span>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                угол в боковой проекции
              </span>
            </div>

            {/* Visual Scale */}
            <div style={{ marginBottom: '0.9rem' }}>
              <div style={{ position: 'relative', height: '8px', borderRadius: '4px', background: 'rgba(237,230,214,0.1)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.min(100, (evaluation.maxLimit / evaluation.scaleMax) * 100)}%`,
                    height: '100%',
                    background: 'rgba(111,211,232,0.55)',
                  }}
                />
                {evaluation.val != null && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${Math.min(98, (evaluation.val / evaluation.scaleMax) * 100)}%`,
                      width: '4px',
                      background: evaluation.status === 'exceeds' ? 'var(--danger-urgent)' : 'var(--accent-physis)',
                    }}
                  />
                )}
              </div>
              <div className="mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.4rem' }}>
                <span>0°</span>
                <span style={{ color: 'var(--accent-remodel)' }}>ориентир для {age} лет: до {evaluation.maxLimit}°</span>
                <span>{evaluation.scaleMax}°</span>
              </div>
            </div>

            <p style={{ margin: '0 0 1.2rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {evaluation.status === 'empty' &&
                'Заполните угловую деформацию, чтобы увидеть положение измерения относительно ориентиров публикаций для этого возраста.'}
              {evaluation.status === 'within' &&
                `Измерение (${evaluation.val}°) находится в пределах ориентиров публикаций (до ${evaluation.maxLimit}°) для возраста ${age} лет.`}
              {evaluation.status === 'borderline' &&
                `Измерение (${evaluation.val}°) близко к верхней границе ориентиров (${evaluation.maxLimit}°) — требуется внимательный контроль динамики.`}
              {evaluation.status === 'exceeds' &&
                `Измерение (${evaluation.val}°) превышает ориентир публикаций (${evaluation.maxLimit}°) для возраста ${age} лет — повод обсудить репозицию.`}
            </p>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSagAngle((v) => v || '18')}
              >
                Указать измерения
              </button>
              <button type="button" className="btn" onClick={resetAll}>
                Очистить поля
              </button>
            </div>
          </section>

          <button
            type="button"
            className="card"
            onClick={() => onNavigate('goniometer')}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', textAlign: 'left' }}
          >
            <span style={{ fontSize: '0.88rem' }}>Измерить угол по снимку в угломере</span>
            <span style={{ color: 'var(--accent-physis)' }}>→</span>
          </button>

          <button
            type="button"
            className="card"
            onClick={() => onNavigate('methodology')}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', textAlign: 'left' }}
          >
            <span style={{ fontSize: '0.88rem' }}>Как читать результат калькулятора</span>
            <span style={{ color: 'var(--accent-physis)' }}>→</span>
          </button>
        </aside>
      </div>
    </main>
  );
};
