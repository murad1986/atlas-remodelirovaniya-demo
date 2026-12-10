import React from 'react';
import { BONES, BoneId, RegionId } from '../data/bonesData';

const CALLOUT_ANCHORS: Record<BoneId, { x: number; y: number }> = {
  clavicle: { x: 120, y: 196 },
  humerus: { x: 102, y: 254 },
  radius: { x: 70, y: 342 },
  ulna: { x: 84, y: 344 },
  pelvis: { x: 130, y: 364 },
  hand: { x: 46, y: 416 },
  femur: { x: 138, y: 456 },
  tibia: { x: 146, y: 590 },
  fibula: { x: 132, y: 590 },
  foot: { x: 136, y: 682 },
};

interface SkeletonArtworkProps {
  hoveredBone: BoneId | null;
  selectedBone: BoneId | null;
  hoveredRegion: RegionId | null;
  transitionPhase: 'overview' | 'isolating' | 'isolated' | 'returning';
  onHoverBone: (bone: BoneId | null) => void;
  onSelectBone: (bone: BoneId) => void;
}

/**
 * Interactive pediatric skeleton overview (86% viewport height).
 * Matches `1 · Скелет — обзор.png`:
 * - Hovering a bone brings it to 100% ivory + amber physis glow while dimming all others to 35%.
 * - Every bone is keyboard-focusable with Tab in anatomical top-to-bottom order and aria-label.
 */
export const SkeletonArtwork: React.FC<SkeletonArtworkProps> = ({
  hoveredBone,
  selectedBone,
  hoveredRegion,
  transitionPhase,
  onHoverBone,
  onSelectBone,
}) => {
  const [rasterFailed, setRasterFailed] = React.useState(false);
  const activeBone = hoveredBone;
  const isDimmed = (bone: BoneId, region: RegionId) => {
    if (transitionPhase === 'isolating' && selectedBone && selectedBone !== bone) return true;
    if (activeBone) return activeBone !== bone;
    if (hoveredRegion) return hoveredRegion !== region;
    return false;
  };
  const isHighlighted = (bone: BoneId, region: RegionId) =>
    activeBone === bone || (!activeBone && hoveredRegion === region);

  const boneStyle = (bone: BoneId, region: RegionId): React.CSSProperties => {
    const hi = isHighlighted(bone, region);
    const dim = isDimmed(bone, region);
    const receding = transitionPhase === 'isolating' && selectedBone !== bone;
    return {
      cursor: 'pointer',
      opacity: receding ? 0 : rasterFailed ? (dim ? 0.35 : hi ? 1 : 0.72) : hi ? 0.95 : 0.08,
      filter: receding
        ? 'blur(6px)'
        : hi
        ? 'drop-shadow(0 0 12px rgba(242,165,65,0.85)) drop-shadow(0 0 4px rgba(237,230,214,0.9))'
        : 'none',
      transform: receding ? 'scale(0.96)' : 'scale(1)',
      transformOrigin: 'center',
      transition:
        'opacity 220ms cubic-bezier(0.22, 1, 0.36, 1), filter 220ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
    };
  };

  const strokeFor = (bone: BoneId, region: RegionId) =>
    isHighlighted(bone, region) ? '#F2A541' : '#858E97';

  const handleKeyDown = (e: React.KeyboardEvent, bone: BoneId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectBone(bone);
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        height: '86vh',
        maxHeight: '760px',
        aspectRatio: '360 / 760',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {!rasterFailed && (
        <img
          src="./layers/skeleton_overview.webp"
          alt=""
          aria-hidden="true"
          onError={() => setRasterFailed(true)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            opacity:
              transitionPhase === 'isolating'
                ? 0
                : activeBone || hoveredRegion
                ? 0.55
                : 0.96,
            filter: transitionPhase === 'isolating' ? 'blur(6px)' : 'none',
            transition: 'opacity 240ms ease, filter 240ms ease',
          }}
        />
      )}
      <svg
        viewBox="0 0 360 760"
        role="group"
        aria-label="Интерактивный скелет ребёнка"
        style={{
          position: 'relative',
          height: '100%',
          width: '100%',
          overflow: 'visible',
          userSelect: 'none',
        }}
      >
      <defs>
        <radialGradient id="skel-physis-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F2A541" stopOpacity="1" />
          <stop offset="60%" stopColor="#F2A541" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#F2A541" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Non-interactive axial anatomy: Skull, Spine, Ribcage (hidden when photorealistic raster is loaded) */}
      {rasterFailed && (
        <g
          style={{
            opacity:
              transitionPhase === 'isolating'
                ? 0
                : activeBone || hoveredRegion
                ? 0.32
                : 0.56,
            filter: transitionPhase === 'isolating' ? 'blur(6px)' : 'none',
            transition: 'opacity 220ms ease, filter 220ms ease',
            pointerEvents: 'none',
          }}
        >
        {/* Skull */}
        <ellipse cx="180" cy="68" rx="34" ry="44" fill="none" stroke="#8A939C" strokeWidth="2.4" />
        <circle cx="168" cy="64" r="7" fill="none" stroke="#8A939C" strokeWidth="1.8" />
        <circle cx="192" cy="64" r="7" fill="none" stroke="#8A939C" strokeWidth="1.8" />
        <path d="M162 84 Q180 96 198 84" fill="none" stroke="#8A939C" strokeWidth="1.8" />

        {/* Spine */}
        <line x1="180" y1="112" x2="180" y2="352" stroke="#8A939C" strokeWidth="5.5" strokeLinecap="round" />

        {/* Ribcage */}
        {[154, 174, 194, 214, 234, 254, 272].map((y, idx) => {
          const rx = 44 + (idx < 4 ? idx * 6 : (6 - idx) * 5);
          return (
            <path
              key={y}
              d={`M ${180 - rx} ${y + 12} Q 180 ${y - 12} ${180 + rx} ${y + 12}`}
              fill="none"
              stroke="#8A939C"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          );
        })}
      </g>
      )}

      {/* 1. CLAVICLE (Ключица) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Ключица, clavicula"
        style={boneStyle('clavicle', 'clavicle')}
        onMouseEnter={() => onHoverBone('clavicle')}
        onMouseLeave={() => onHoverBone(null)}
        onFocus={() => onHoverBone('clavicle')}
        onClick={() => onSelectBone('clavicle')}
        onKeyDown={(e) => handleKeyDown(e, 'clavicle')}
      >
        <path
          d="M118 196 Q146 188 172 194 M188 194 Q214 188 242 196"
          fill="none"
          stroke={strokeFor('clavicle', 'clavicle')}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <rect x="112" y="180" width="136" height="30" fill="transparent" />
      </g>

      {/* 2. HUMERUS (Плечевая кость) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Плечевая кость, humerus"
        style={boneStyle('humerus', 'humerus')}
        onMouseEnter={() => onHoverBone('humerus')}
        onMouseLeave={() => onHoverBone(null)}
        onFocus={() => onHoverBone('humerus')}
        onClick={() => onSelectBone('humerus')}
        onKeyDown={(e) => handleKeyDown(e, 'humerus')}
      >
        <line x1="116" y1="208" x2="90" y2="298" stroke={strokeFor('humerus', 'humerus')} strokeWidth="11" strokeLinecap="round" />
        <line x1="244" y1="208" x2="270" y2="298" stroke={strokeFor('humerus', 'humerus')} strokeWidth="11" strokeLinecap="round" />
        <rect x="78" y="200" width="48" height="106" fill="transparent" />
        <rect x="234" y="200" width="48" height="106" fill="transparent" />
      </g>

      {/* 3. RADIUS (Лучевая кость — латеральная кость предплечья) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Лучевая кость, radius"
        style={boneStyle('radius', 'forearm')}
        onMouseEnter={() => onHoverBone('radius')}
        onMouseLeave={() => onHoverBone(null)}
        onFocus={() => onHoverBone('radius')}
        onClick={() => onSelectBone('radius')}
        onKeyDown={(e) => handleKeyDown(e, 'radius')}
      >
        <line x1="84" y1="306" x2="58" y2="378" stroke={strokeFor('radius', 'forearm')} strokeWidth="6.5" strokeLinecap="round" />
        <line x1="276" y1="306" x2="302" y2="378" stroke={strokeFor('radius', 'forearm')} strokeWidth="6.5" strokeLinecap="round" />
        <rect x="48" y="300" width="42" height="86" fill="transparent" />
        <rect x="270" y="300" width="42" height="86" fill="transparent" />
      </g>

      {/* 4. ULNA (Локтевая кость — медиальная кость предплечья) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Локтевая кость, ulna"
        style={boneStyle('ulna', 'forearm')}
        onMouseEnter={() => onHoverBone('ulna')}
        onMouseLeave={() => onHoverBone(null)}
        onFocus={() => onHoverBone('ulna')}
        onClick={() => onSelectBone('ulna')}
        onKeyDown={(e) => handleKeyDown(e, 'ulna')}
      >
        <line x1="96" y1="308" x2="72" y2="380" stroke={strokeFor('ulna', 'forearm')} strokeWidth="5.5" strokeLinecap="round" />
        <line x1="264" y1="308" x2="288" y2="380" stroke={strokeFor('ulna', 'forearm')} strokeWidth="5.5" strokeLinecap="round" />
        <rect x="66" y="302" width="34" height="84" fill="transparent" />
        <rect x="260" y="302" width="34" height="84" fill="transparent" />
      </g>

      {/* 5. PELVIS (Таз) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Таз, pelvis"
        style={boneStyle('pelvis', 'pelvis')}
        onMouseEnter={() => onHoverBone('pelvis')}
        onMouseLeave={() => onHoverBone(null)}
        onFocus={() => onHoverBone('pelvis')}
        onClick={() => onSelectBone('pelvis')}
        onKeyDown={(e) => handleKeyDown(e, 'pelvis')}
      >
        <path
          d="M128 344 C126 322 152 324 170 344 L180 388 L190 344 C208 324 234 322 232 344 C228 386 208 408 180 402 C152 408 132 386 128 344 Z"
          fill="none"
          stroke={strokeFor('pelvis', 'pelvis')}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <rect x="122" y="320" width="116" height="88" fill="transparent" />
      </g>

      {/* 6. HAND (Кисть) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Кисть, manus"
        style={boneStyle('hand', 'hand')}
        onMouseEnter={() => onHoverBone('hand')}
        onMouseLeave={() => onHoverBone(null)}
        onFocus={() => onHoverBone('hand')}
        onClick={() => onSelectBone('hand')}
        onKeyDown={(e) => handleKeyDown(e, 'hand')}
      >
        <ellipse cx="54" cy="416" rx="22" ry="34" fill="none" stroke={strokeFor('hand', 'hand')} strokeWidth="4.5" />
        <ellipse cx="306" cy="416" rx="22" ry="34" fill="none" stroke={strokeFor('hand', 'hand')} strokeWidth="4.5" />
        <rect x="28" y="380" width="52" height="72" fill="transparent" />
        <rect x="280" y="380" width="52" height="72" fill="transparent" />
      </g>

      {/* 7. FEMUR (Бедренная кость) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Бедренная кость, femur"
        style={boneStyle('femur', 'femur')}
        onMouseEnter={() => onHoverBone('femur')}
        onMouseLeave={() => onHoverBone(null)}
        onFocus={() => onHoverBone('femur')}
        onClick={() => onSelectBone('femur')}
        onKeyDown={(e) => handleKeyDown(e, 'femur')}
      >
        <line x1="132" y1="398" x2="146" y2="512" stroke={strokeFor('femur', 'femur')} strokeWidth="14" strokeLinecap="round" />
        <line x1="228" y1="398" x2="214" y2="512" stroke={strokeFor('femur', 'femur')} strokeWidth="14" strokeLinecap="round" />
        <rect x="120" y="390" width="38" height="130" fill="transparent" />
        <rect x="202" y="390" width="38" height="130" fill="transparent" />
      </g>

      {/* 8. TIBIA (Большеберцовая кость) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Большеберцовая кость, tibia"
        style={boneStyle('tibia', 'shin')}
        onMouseEnter={() => onHoverBone('tibia')}
        onMouseLeave={() => onHoverBone(null)}
        onFocus={() => onHoverBone('tibia')}
        onClick={() => onSelectBone('tibia')}
        onKeyDown={(e) => handleKeyDown(e, 'tibia')}
      >
        <line x1="146" y1="534" x2="148" y2="646" stroke={strokeFor('tibia', 'shin')} strokeWidth="11" strokeLinecap="round" />
        <line x1="214" y1="534" x2="212" y2="646" stroke={strokeFor('tibia', 'shin')} strokeWidth="11" strokeLinecap="round" />
        <rect x="138" y="528" width="18" height="124" fill="transparent" />
        <rect x="204" y="528" width="18" height="124" fill="transparent" />
      </g>

      {/* 9. FIBULA (Малоберцовая кость — Demo Hero Bone!) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Малоберцовая кость, fibula"
        style={boneStyle('fibula', 'shin')}
        onMouseEnter={() => onHoverBone('fibula')}
        onMouseLeave={() => onHoverBone(null)}
        onFocus={() => onHoverBone('fibula')}
        onClick={() => onSelectBone('fibula')}
        onKeyDown={(e) => handleKeyDown(e, 'fibula')}
      >
        <line
          x1="130"
          y1="540"
          x2="136"
          y2="642"
          stroke={isHighlighted('fibula', 'shin') ? '#F2A541' : '#9AA7B4'}
          strokeWidth={isHighlighted('fibula', 'shin') ? '7' : '5'}
          strokeLinecap="round"
        />
        <line
          x1="230"
          y1="540"
          x2="224"
          y2="642"
          stroke={isHighlighted('fibula', 'shin') ? '#F2A541' : '#9AA7B4'}
          strokeWidth={isHighlighted('fibula', 'shin') ? '7' : '5'}
          strokeLinecap="round"
        />
        {isHighlighted('fibula', 'shin') && (
          <>
            <circle cx="131" cy="544" r="14" fill="url(#skel-physis-glow)" />
            <circle cx="136" cy="640" r="11" fill="url(#skel-physis-glow)" />
          </>
        )}
        <rect x="118" y="534" width="22" height="114" fill="transparent" />
        <rect x="220" y="534" width="22" height="114" fill="transparent" />
      </g>

      {/* 10. FOOT (Стопа) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Стопа, pes"
        style={boneStyle('foot', 'foot')}
        onMouseEnter={() => onHoverBone('foot')}
        onMouseLeave={() => onHoverBone(null)}
        onFocus={() => onHoverBone('foot')}
        onClick={() => onSelectBone('foot')}
        onKeyDown={(e) => handleKeyDown(e, 'foot')}
      >
        <ellipse cx="142" cy="680" rx="18" ry="28" fill="none" stroke={strokeFor('foot', 'foot')} strokeWidth="4.5" />
        <ellipse cx="218" cy="680" rx="18" ry="28" fill="none" stroke={strokeFor('foot', 'foot')} strokeWidth="4.5" />
        <rect x="120" y="650" width="44" height="60" fill="transparent" />
        <rect x="196" y="650" width="44" height="60" fill="transparent" />
      </g>

      {/* Dynamic Callout Leader Line anchored directly to the hovered bone */}
      {transitionPhase === 'overview' && (() => {
        const targetId: BoneId = hoveredBone || 'fibula';
        const anchor = CALLOUT_ANCHORS[targetId];
        const info = BONES[targetId];
        const lineEndX = -26;
        return (
          <g style={{ pointerEvents: 'none' }} aria-hidden="true">
            <line
              x1={lineEndX}
              y1={anchor.y}
              x2={anchor.x}
              y2={anchor.y}
              stroke="#F2A541"
              strokeWidth="1.5"
              opacity="0.9"
            />
            <circle
              cx={anchor.x}
              cy={anchor.y}
              r="5"
              fill="#F2A541"
              style={{ filter: 'drop-shadow(0 0 8px rgba(242,165,65,0.95))' }}
            />
            <foreignObject x={-310} y={anchor.y - 38} width="276" height="82" style={{ overflow: 'visible' }}>
              <div
                style={{
                  textAlign: 'right',
                  padding: '6px 10px',
                  borderRadius: '10px',
                  background: 'rgba(11, 15, 20, 0.84)',
                  border: '1px solid rgba(242, 165, 65, 0.28)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    letterSpacing: '0.16em',
                    color: '#F2A541',
                    textTransform: 'uppercase',
                  }}
                >
                  {info.latin}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '16px',
                    fontWeight: 700,
                    color: '#EDE6D6',
                    margin: '2px 0',
                  }}
                >
                  {info.ruName}
                </div>
                <div style={{ fontSize: '11.5px', color: '#9AA7B4' }}>
                  Нажмите, чтобы изолировать
                </div>
              </div>
            </foreignObject>
          </g>
        );
      })()}
    </svg>
    </div>
  );
};
