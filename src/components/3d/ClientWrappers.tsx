"use client";

import dynamic from 'next/dynamic';
import React from 'react';

export const HeroSceneClient = dynamic(
  () => import('./HeroScene').then((mod) => mod.HeroScene),
  {
    ssr: false,
    loading: () => <div className="absolute inset-0 z-0 bg-transparent" />
  }
);

export const StreakVisualizerClient = dynamic(
  () => import('./StreakVisualizer').then((mod) => mod.StreakVisualizer),
  {
    ssr: false,
    loading: () => <div className="w-full h-full bg-neutral-100/10 dark:bg-neutral-800/20 rounded-full animate-pulse" />
  }
);
