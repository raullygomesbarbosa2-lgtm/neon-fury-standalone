import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as ReactDOMClient from 'react-dom/client';
import * as ReactQuery from '@tanstack/react-query';
import * as JSXRuntime from 'react/jsx-runtime';
import * as R3F from '@react-three/fiber';
import * as THREE from 'three';
import assetIndex from './asset-index.json';

const RuntimeContext = createContext(null);
let assetStore = { image: {}, music: {}, sound_effect: {}, tts: {} };
let preloadPromise = null;

function createAudioAsset(url) {
  const audio = new Audio(url);
  audio.preload = 'auto';
  audio.playsInline = true;
  return {
    src: url,
    get duration() { return audio.duration; },
    get currentTime() { return audio.currentTime; },
    set currentTime(value) { audio.currentTime = value; },
    play() {
      try {
        audio.currentTime = 0;
        const result = audio.play();
        if (result && typeof result.catch === 'function') result.catch(() => {});
        return result;
      } catch (_) { return Promise.resolve(); }
    },
    pause() { try { audio.pause(); } catch (_) {} },
    stop() { try { audio.pause(); audio.currentTime = 0; } catch (_) {} },
  };
}

function loadGameAssets(onProgress) {
  if (preloadPromise) return preloadPromise;
  preloadPromise = (async () => {
    const base = import.meta.env.BASE_URL || './';
    const records = assetIndex.map(item => ({ ...item, url: base + item.file.replace(/^\.\//, '') }));
    for (const item of records) {
      if (item.type === 'image') {
        const image = new Image();
        image.decoding = 'async';
        image.src = item.url;
        assetStore.image[item.id] = image;
      } else {
        assetStore[item.type][item.id] = createAudioAsset(item.url);
      }
    }
    const images = records.filter(x => x.type === 'image');
    let finished = 0;
    if (images.length) {
      await Promise.all(images.map(item => new Promise(resolve => {
        const image = assetStore.image[item.id];
        const done = () => { finished++; onProgress?.(finished / images.length); resolve(); };
        if (image.complete) return done();
        image.onload = done;
        image.onerror = done;
      })));
    }
    onProgress?.(1);
    return assetStore;
  })();
  return preloadPromise;
}

function RuntimeRoot({ children }) {
  const [started, setStarted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [gameReady, setGameReady] = useState(false);
  const [size, setSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  useEffect(() => {
    const resize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    loadGameAssets(setProgress).then(() => setLoaded(true)).catch(() => { setError(true); });
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
    };
  }, []);
  const value = useMemo(() => ({ started, setStarted, loaded, error, progress, size, gameReady, setGameReady }), [started, loaded, error, progress, size, gameReady]);
  return React.createElement(RuntimeContext.Provider, { value }, children);
}

// In the published game, these are components nested under RuntimeRoot.
// AppContainer is intentionally just a fragment: game hooks execute above it.
function AppContainer({ children }) { return React.createElement(React.Fragment, null, children); }
function GameView({ children }) {
  const ctx = useContext(RuntimeContext);
  return ctx?.started ? React.createElement('div', { className: 'neon-game-view' }, children) : null;
}
function SplashScreen({ children }) { return React.createElement('div', { className: 'neon-splash-layer' }, children); }
function BasicLoading({ children }) {
  const ctx = useContext(RuntimeContext);
  return ctx?.loaded ? null : React.createElement(React.Fragment, null, children);
}
function BasicStartScreen({ children }) {
  const ctx = useContext(RuntimeContext);
  return ctx?.loaded && !ctx?.started ? React.createElement(React.Fragment, null, children) : null;
}
function BasicTimeoutDialog({ children }) {
  const ctx = useContext(RuntimeContext);
  return ctx?.error ? React.createElement(React.Fragment, null, children) : null;
}
function useGameInit() {
  const ctx = useContext(RuntimeContext);
  return { startGame: () => ctx?.setStarted(true) };
}
function useGameRuntime() {
  const ctx = useContext(RuntimeContext);
  return { width: ctx?.size.width || window.innerWidth, height: ctx?.size.height || window.innerHeight, paused: false, maxPixelRatio: 1.5 };
}
function useGameReady({ ready }) {
  const ctx = useContext(RuntimeContext);
  useEffect(() => { if (ready) ctx?.setGameReady(true); }, [ready, ctx]);
}
function useAssets() {
  const ctx = useContext(RuntimeContext);
  return { assets: assetStore, isReady: !!ctx?.loaded };
}
function useAssetLoader(_manifest, _options) {
  const ctx = useContext(RuntimeContext);
  return { progress: ctx?.progress || 0, isReady: !!ctx?.loaded, error: ctx?.error || null };
}
function buildAssetManifest({ declaration, refs, autoPlay } = {}) {
  return { declaration, refs, autoPlay, items: assetIndex };
}

const exportsForGame = {
  RuntimeRoot, AppContainer, GameView, SplashScreen, BasicLoading, BasicStartScreen, BasicTimeoutDialog,
  useGameInit, useGameRuntime, useGameReady, useAssets, useAssetLoader, buildAssetManifest,
};

export function installLoopitCompatibility() {
  globalThis.__vendor_jsx = JSXRuntime;
  globalThis.__vendor_ReactDOMClient = ReactDOMClient;
  globalThis.__vendor_ReactQuery = ReactQuery;
  globalThis.__vendor_React = React;
  globalThis.__LoopitRuntime__ = { exports: exportsForGame };
  globalThis.__vendor_R3F = R3F;
  globalThis.__vendor_THREE = THREE;
}
