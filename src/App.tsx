import React, { useCallback, useEffect, useState } from 'react';
import { AppRoute, Header } from './components/Header';
import { BONES, BoneId } from './data/bonesData';
import { CoverPage } from './pages/CoverPage';
import { SkeletonPage } from './pages/SkeletonPage';
import { PresentationMode } from './pages/PresentationMode';
import { FracturesCatalogPage } from './pages/FracturesCatalogPage';
import { FractureDetailPage } from './pages/FractureDetailPage';
import { GrowthPage } from './pages/GrowthPage';
import { ClinicalCardPage } from './pages/ClinicalCardPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { GoniometerPage } from './pages/GoniometerPage';
import { AoClassifierPage } from './pages/AoClassifierPage';
import { CasesPage } from './pages/CasesPage';
import { SourcesPage } from './pages/SourcesPage';

function parseInitialState(): {
  route: AppRoute;
  bone: BoneId | null;
  present: boolean;
  stage: boolean;
} {
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash;
  const viewMatch = hash.match(/view=([a-zA-Z0-9_-]+)/);
  const rawBone = viewMatch ? viewMatch[1] : null;
  const validBone =
    rawBone && rawBone in BONES ? (rawBone as BoneId) : null;

  const present = params.get('present') === '1';
  const stage = params.get('stage') === '1';

  return {
    route: validBone ? 'skeleton' : 'cover',
    bone: validBone,
    present,
    stage,
  };
}

export default function App() {
  const initial = parseInitialState();
  const [route, setRoute] = useState<AppRoute>(initial.route);
  const [activeBone, setActiveBone] = useState<BoneId | null>(initial.bone);
  const [activeFractureKey, setActiveFractureKey] = useState<string>('radius-distal');
  const [presentMode, setPresentMode] = useState<boolean>(initial.present);
  const [stageMode] = useState<boolean>(initial.stage);
  const [calcAngle, setCalcAngle] = useState<number | null>(null);

  // Sync Stage / Presentation HTML classes (1.25x typography scaling)
  useEffect(() => {
    document.documentElement.classList.toggle('stage-mode', stageMode);
    document.documentElement.classList.toggle('present-mode', presentMode);
  }, [stageMode, presentMode]);

  // Listen to browser hashchange (#view=fibula etc.)
  useEffect(() => {
    const onHash = () => {
      const m = window.location.hash.match(/view=([a-zA-Z0-9_-]+)/);
      if (m && m[1] in BONES) {
        setActiveBone(m[1] as BoneId);
        setRoute('skeleton');
      } else if (!window.location.hash) {
        setActiveBone(null);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Global hotkey: F toggles Presentation mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if ((e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setPresentMode((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleBoneChange = useCallback((bone: BoneId | null) => {
    setActiveBone(bone);
    if (bone) {
      window.history.replaceState(null, '', `#view=${bone}`);
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const handleNavigate = useCallback(
    (nextRoute: AppRoute, param?: string) => {
      setPresentMode(false);
      setRoute(nextRoute);
      if (nextRoute === 'skeleton') {
        const boneParam = param && param in BONES ? (param as BoneId) : null;
        handleBoneChange(boneParam);
      } else {
        if (nextRoute === 'fracture-detail' && param) {
          setActiveFractureKey(param);
        }
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [handleBoneChange]
  );

  const handleSendAngleToCalculator = useCallback((angle: number) => {
    setCalcAngle(angle);
    setRoute('calculator');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <>
      {presentMode && (
        <PresentationMode
          onExit={() => setPresentMode(false)}
          onJumpToRoute={handleNavigate}
        />
      )}

      <Header
        activeRoute={route}
        onNavigate={handleNavigate}
        onEnterPresentation={() => setPresentMode(true)}
      />

      {route === 'cover' && (
        <CoverPage
          onNavigate={handleNavigate}
          onEnterPresentation={() => setPresentMode(true)}
        />
      )}

      {route === 'skeleton' && (
        <SkeletonPage
          initialBone={activeBone}
          onBoneChange={handleBoneChange}
          onNavigate={handleNavigate}
        />
      )}

      {route === 'fractures' && <FracturesCatalogPage onNavigate={handleNavigate} />}

      {route === 'fracture-detail' && (
        <FractureDetailPage sectionKey={activeFractureKey} onNavigate={handleNavigate} />
      )}

      {route === 'growth' && <GrowthPage onNavigate={handleNavigate} />}

      {route === 'pelvis' && <ClinicalCardPage mode="pelvis" onNavigate={handleNavigate} />}

      {route === 'methodology' && (
        <ClinicalCardPage mode="methodology" onNavigate={handleNavigate} />
      )}

      {route === 'calculator' && (
        <CalculatorPage prefillAngle={calcAngle} onNavigate={handleNavigate} />
      )}

      {route === 'goniometer' && (
        <GoniometerPage
          onSendAngleToCalculator={handleSendAngleToCalculator}
          onNavigate={handleNavigate}
        />
      )}

      {route === 'ao' && <AoClassifierPage onNavigate={handleNavigate} />}

      {route === 'cases' && <CasesPage />}

      {route === 'sources' && <SourcesPage />}
    </>
  );
}
