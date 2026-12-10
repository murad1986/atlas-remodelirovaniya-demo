import React, { useMemo, useState } from 'react';
import atlasClinicalRaw from '../data/extracted/atlasClinical.json';
import comparisonRulesRaw from '../data/extracted/comparisonRules.json';
import otherFracturesRaw from '../data/extracted/otherFractures.json';
import { AppRoute } from '../components/Header';
import { AlertTriangle } from 'lucide-react';

interface FractureDetailPageProps {
  sectionKey: string;
  onNavigate: (route: AppRoute, param?: string) => void;
}

const SECTION_META: Record<
  string,
  {
    title: string;
    area: string;
    boneLabel: string;
    typeBadge: string;
    growthPct?: string;
    growthNote?: string;
    urgent: string;
    familyNote: string;
  }
> = {
  'radius-distal': {
    title: 'Дистальный метафиз лучевой кости',
    area: 'Предплечье',
    boneLabel: 'Лучевая кость',
    typeBadge: 'Полный внесуставной перелом',
    growthPct: '≈80%',
    growthNote:
      'роста лучевой кости в длину даёт дистальная зона роста. Рядом с открытой зоной роста угол может уменьшаться. Степень коррекции зависит от плоскости деформации и срока до завершения роста.',
    urgent:
      'Открытая рана, нарушение кровоснабжения кисти, новые нарушения чувствительности или движений, нарастающая боль или потребность в обезболивании требуют срочного осмотра.',
    familyNote:
      'У детей с открытой дистальной зоной роста умеренное угловое смещение к тылу постепенно выравнивается по мере роста кости в течение 6–24 месяцев.',
  },
  'forearm-shaft': {
    title: 'Диафизы костей предплечья',
    area: 'Предплечье',
    boneLabel: 'Лучевая и локтевая',
    typeBadge: 'Перелом средней трети диафиза',
    growthPct: '≈80–85%',
    growthNote:
      'продольного роста предплечья идёт из дистальных зон роста, но в средней трети диафиза коррекция углов ниже, чем у метафиза.',
    urgent:
      'Открытый перелом, нарастающая распирающая боль при пассивном разгибании пальцев (компартмент-синдром), нарушение кровоснабжения кисти.',
    familyNote:
      'Контрольные снимки в гипсовой повязке в первые 2 недели обязательны для раннего выявления вторичного смещения.',
  },
  'humerus-prox': {
    title: 'Проксимальный отдел плечевой кости',
    area: 'Плечо',
    boneLabel: 'Плечевая кость',
    typeBadge: 'Проксимальный метафиз / физис',
    growthPct: '≈80%',
    growthNote:
      'роста плечевой кости даёт проксимальная зона роста. В сочетании с подвижностью плечевого сустава это обеспечивает высокий потенциал ремоделирования.',
    urgent:
      'Повреждение подмышечного нерва, сосудистые нарушения конечности, открытый перелом или угроза перфорации кожи отломком.',
    familyNote:
      'Значительные угловые смещения у детей до 12 лет обычно успешно исправляются при консервативном лечении без операции.',
  },
  'humerus-distal': {
    title: 'Чрезмыщелковый перелом плечевой кости',
    area: 'Плечо',
    boneLabel: 'Плечевая кость',
    typeBadge: 'Дистальный отдел · зона локтя',
    growthPct: '≈20%',
    growthNote:
      'всего около 20% длины плечевой кости приходится на дистальную зону роста — фронтальные деформации (варус) практически не ремоделируются.',
    urgent:
      'Отсутствие пульса на лучевой артерии, бледная/холодная кисть, выпадение функции срединного, лучевого или локтевого нервов.',
    familyNote:
      'Точное восстановление оси в локтевом суставе критично для предотвращения стойкого косметического и функционального отклонения.',
  },
  'clavicle-shaft': {
    title: 'Средняя треть ключицы',
    area: 'Плечевой пояс',
    boneLabel: 'Ключица',
    typeBadge: 'Диафизарный перелом',
    growthPct: '≈80%',
    growthNote:
      'переломов ключицы приходятся на среднюю треть. Плотный периостальный футляр ребёнка полностью восстанавливает контур кости.',
    urgent:
      'Побеление и натяжение кожи («тентинг») над острым краем отломка, сосудисто-нервные нарушения верхней конечности, открытый перелом.',
    familyNote:
      'Видимая «шишка» (костная мозоль) через 3–4 недели — нормальный этап сращения, который постепенно сглаживается за 6–12 месяцев.',
  },
  'femur-shaft': {
    title: 'Диафиз бедренной кости',
    area: 'Бедро',
    boneLabel: 'Бедренная кость',
    typeBadge: 'Диафиз · опорная кость',
    growthPct: '≈70%',
    growthNote:
      'длины бедра обеспечивает дистальная зона роста (≈9 мм/год). После перелома диафиза у детей 2–10 лет часто возникает стимулирующий прирост длины на 10–15 мм.',
    urgent:
      'Признаки кровопотери, открытый перелом, сосудисто-нервные нарушения, компартмент-синдром бедра.',
    familyNote:
      'Небольшое укорочение отломков при сращении у детей младшего возраста обычно компенсируется ускоренным ростом сломанной кости.',
  },
  'tibia-shaft': {
    title: 'Диафиз большеберцовой кости',
    area: 'Голень',
    boneLabel: 'Большеберцовая кость',
    typeBadge: 'Диафиз голени',
    growthPct: '≈57%',
    growthNote:
      'роста большеберцовой кости обеспечивает проксимальный физис (≈6 мм/год). Варусная и ротационная деформации ремоделируются ограниченно.',
    urgent:
      'Нарастающая боль в голени, напряжение переднего футляра (компартмент-синдром), нарушение чувствительности стопы.',
    familyNote:
      'Регулярный рентген-контроль в первые 2–3 недели позволяет вовремя скорректировать ось в гипсовой повязке.',
  },
};

export const FractureDetailPage: React.FC<FractureDetailPageProps> = ({
  sectionKey,
  onNavigate,
}) => {
  const [age, setAge] = useState(7);
  const [sagDir, setSagDir] = useState<'dorsal' | 'volar'>('dorsal');
  const [frontDir, setFrontDir] = useState<'radial' | 'ulnar'>('radial');
  const [phase, setPhase] = useState<'pre' | 'post'>('post');

  const clinicalSegments = (atlasClinicalRaw as { segments: Record<string, any> }).segments;
  const rulesMap = comparisonRulesRaw as Record<string, { rules: any[]; noThreshold?: string }>;
  const otherMap = otherFracturesRaw as Record<
    string,
    { title: string; paragraphs: string[]; items: string[] }
  >;

  const seg = clinicalSegments[sectionKey];
  const otherSec = otherMap[sectionKey];
  const ruleSet = rulesMap[sectionKey] || rulesMap['radius-distal'];

  const meta = SECTION_META[sectionKey] || {
    title: otherSec?.title || seg?.title || sectionKey,
    area: seg?.area || 'Клинический раздел',
    boneLabel: seg?.bone || otherSec?.title || 'Кость',
    typeBadge: seg?.scope || 'Перелом у ребёнка с открытыми зонами роста',
    growthPct: '75%',
    growthNote:
      otherSec?.paragraphs?.[0] ||
      'Ориентировочно до 75% угловой коррекции в длинной кости происходит за счёт переориентации открытой зоны роста (Wilkins, ист. 19).',
    urgent:
      seg?.flag?.text ||
      'Открытая рана, нарушение кровоснабжения, новые неврологические нарушения или нарастающая боль требуют неотложного осмотра.',
    familyNote:
      otherSec?.paragraphs?.[1] ||
      'Конкретная тактика и сроки наблюдения определяются лечащим врачом по клинической картине и динамическим снимкам.',
  };

  // Extract real matching limits from comparisonRules.json for selected age & phase
  const matchingLimits = useMemo(() => {
    const list = ruleSet?.rules || [];
    const byAge = list.filter(
      (r: any) =>
        age >= (r.age?.min ?? 0) &&
        age <= (r.age?.max ?? 18) &&
        (r.phase === phase || r.phase === 'all')
    );
    const sag = byAge.find((r: any) => /sag|dorsal|volar|apex/i.test(r.key));
    const front = byAge.find((r: any) => /front|radial|ulnar|varus|valgus/i.test(r.key));
    return {
      sagLimit: sag ? `${sag.comparison === '<' ? '< ' : 'до '}${sag.limit}°` : 'По клинике',
      frontLimit: front ? `${front.comparison === '<' ? '< ' : 'до '}${front.limit}°` : 'По клинике',
      allMatched: byAge.slice(0, 6),
    };
  }, [ruleSet, age, phase, sagDir, frontDir]);

  return (
    <main className="page-shell">
      <nav className="breadcrumbs" aria-label="Навигационная цепочка">
        <button type="button" onClick={() => onNavigate('skeleton')}>Скелет</button>
        <span>/</span>
        <button type="button" onClick={() => onNavigate('fractures')}>Переломы</button>
        <span>/</span>
        <span>{meta.area}</span>
        <span>/</span>
        <span className="current">{meta.boneLabel}</span>
      </nav>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '190px minmax(0, 1.3fr) minmax(280px, 0.75fr)',
          gap: '1.8rem',
          alignItems: 'start',
        }}
      >
        {/* Left Side TOC */}
        <aside aria-label="На странице" style={{ position: 'sticky', top: '86px' }}>
          <p className="kicker kicker-muted" style={{ marginBottom: '0.8rem' }}>
            На странице
          </p>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, borderLeft: '1px solid var(--border-subtle)' }}>
            {[
              ['#ang', 'Угловое смещение'],
              ['#urgent', 'Неотложный осмотр'],
              ['#growth', 'Рост и деформация'],
              ['#family', 'Что объяснить семье'],
            ].map(([href, label], idx) => (
              <li key={href}>
                <a
                  href={href}
                  style={{
                    display: 'block',
                    padding: '0.45rem 0 0.45rem 0.9rem',
                    fontSize: '0.82rem',
                    color: idx === 0 ? 'var(--bone-ivory)' : 'var(--text-secondary)',
                    borderLeft: idx === 0 ? '2px solid var(--accent-physis)' : '2px solid transparent',
                    marginLeft: '-1px',
                  }}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        {/* Main Clinical Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <h1 className="display-title" style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.8rem)', marginBottom: '0.8rem' }}>
              {meta.title}
            </h1>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="chip" style={{ borderColor: 'rgba(242,165,65,0.5)', color: 'var(--accent-physis)' }}>
                {meta.typeBadge}
              </span>
              <span className="chip">{meta.area}</span>
            </div>
          </div>

          {/* Interactive Age + Plane Thresholds Card */}
          <section id="ang" className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
              <h2 className="display-title" style={{ fontSize: '1.2rem' }}>
                Угловое смещение {phase === 'pre' ? 'на первичном снимке' : 'после репозиции'}
              </h2>
              <label className="field-label" style={{ width: '150px' }}>
                <span>Возраст ребёнка</span>
                <select
                  className="field-select"
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                >
                  {[2, 4, 5, 7, 9, 11, 13, 15].map((a) => (
                    <option key={a} value={a}>
                      {a} лет
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.25rem' }}>
              {/* Sagittal Row */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '140px 1fr 110px',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Сагиттальная</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Боковая проекция</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', border: '1px solid var(--border-strong)', borderRadius: '10px', overflow: 'hidden' }}>
                  <button
                    type="button"
                    onClick={() => setSagDir('dorsal')}
                    style={{
                      padding: '0.55rem',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      background: sagDir === 'dorsal' ? 'rgba(242,165,65,0.18)' : 'transparent',
                      color: sagDir === 'dorsal' ? 'var(--bone-ivory)' : 'var(--text-secondary)',
                    }}
                  >
                    К тылу
                  </button>
                  <button
                    type="button"
                    onClick={() => setSagDir('volar')}
                    style={{
                      padding: '0.55rem',
                      border: 'none',
                      borderLeft: '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      background: sagDir === 'volar' ? 'rgba(242,165,65,0.18)' : 'transparent',
                      color: sagDir === 'volar' ? 'var(--bone-ivory)' : 'var(--text-secondary)',
                    }}
                  >
                    В ладонную сторону
                  </button>
                </div>
                <div className="mono" style={{ textAlign: 'right', fontSize: '1.35rem', color: 'var(--accent-physis)', fontWeight: 600 }}>
                  {matchingLimits.sagLimit}
                </div>
              </div>

              {/* Frontal Row */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '140px 1fr 110px',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Фронтальная</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Прямая проекция</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', border: '1px solid var(--border-strong)', borderRadius: '10px', overflow: 'hidden' }}>
                  <button
                    type="button"
                    onClick={() => setFrontDir('radial')}
                    style={{
                      padding: '0.55rem',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      background: frontDir === 'radial' ? 'rgba(242,165,65,0.18)' : 'transparent',
                      color: frontDir === 'radial' ? 'var(--bone-ivory)' : 'var(--text-secondary)',
                    }}
                  >
                    В лучевую / варус
                  </button>
                  <button
                    type="button"
                    onClick={() => setFrontDir('ulnar')}
                    style={{
                      padding: '0.55rem',
                      border: 'none',
                      borderLeft: '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      background: frontDir === 'ulnar' ? 'rgba(242,165,65,0.18)' : 'transparent',
                      color: frontDir === 'ulnar' ? 'var(--bone-ivory)' : 'var(--text-secondary)',
                    }}
                  >
                    В локтевую / вальгус
                  </button>
                </div>
                <div className="mono" style={{ textAlign: 'right', fontSize: '1.35rem', color: 'var(--accent-physis)', fontWeight: 600 }}>
                  {matchingLimits.frontLimit}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('goniometer')}
              >
                Измерить угол на своём снимке
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setPhase((p) => (p === 'post' ? 'pre' : 'post'))}
              >
                {phase === 'post' ? 'Переключить: до репозиции' : 'После репозиции · остаточный угол'}
              </button>
            </div>
          </section>

          {/* Red Urgent Care Card */}
          <section id="urgent" className="card-urgent">
            <h3>
              <AlertTriangle size={18} />
              Когда нужен неотложный осмотр
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--bone-ivory)' }}>{meta.urgent}</p>
          </section>

          {/* What to explain to family + full extracted clinical notes if available */}
          <section id="family" className="card">
            <p className="kicker kicker-muted" style={{ marginBottom: '0.45rem' }}>
              Что объяснить семье и клинические ориентиры
            </p>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--bone-ivory)' }}>{meta.familyNote}</p>
            {otherSec && otherSec.paragraphs.length > 2 && (
              <div style={{ marginTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {otherSec.paragraphs.slice(2, 6).map((p, idx) => (
                  <p key={idx} style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {p}
                  </p>
                ))}
              </div>
            )}
            {otherSec && otherSec.items.length > 0 && (
              <ul style={{ margin: '0.75rem 0 0', paddingLeft: '1.15rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {otherSec.items.slice(0, 8).map((it, idx) => (
                  <li key={idx} style={{ marginBottom: '0.3rem' }}>{it}</li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right Column: Dynamic X-rays + Growth Impact */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.4rem' }}>
              <span className="kicker kicker-muted" style={{ margin: 0 }}>
                Снимки в динамике
              </span>
              <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--accent-physis)' }}>
                30 МЕС
              </span>
            </div>
            <p style={{ margin: '0 0 0.9rem', fontSize: '0.86rem' }}>
              Девочка, 7 лет · 30 месяцев наблюдения
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
              {[
                { label: 'При травме', box: [0, 0, 136, 359] },
                { label: 'После репозиции', box: [457, 0, 189, 359] },
                { label: 'После гипса', box: [139, 365, 154, 357] },
                { label: '30 месяцев', box: [298, 365, 350, 357] },
              ].map((st) => {
                const [x, y, w, h] = st.box;
                return (
                  <div key={st.label} style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        aspectRatio: '3 / 4',
                        borderRadius: '8px',
                        border: '1px solid var(--border-strong)',
                        background: '#05070A',
                        overflow: 'hidden',
                        marginBottom: '0.35rem',
                      }}
                    >
                      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: '100%', display: 'block' }} role="img" aria-label={st.label}>
                        <image href="./Снимки/pub-418136acb07f.jpg" x={-x} y={-y} width="960" height="722.88" />
                      </svg>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{st.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div id="growth" className="card">
            <p className="kicker kicker-muted" style={{ marginBottom: '0.5rem' }}>
              Как рост влияет на деформацию
            </p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <span className="mono" style={{ fontSize: '2.4rem', color: 'var(--accent-physis)', fontWeight: 500 }}>
                {meta.growthPct}
              </span>
            </div>
            <p style={{ margin: '0 0 0.85rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {meta.growthNote}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('growth')}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: 'var(--accent-physis)',
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              Данные о росте →
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
};
