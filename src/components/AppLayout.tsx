"use client";

import React from 'react';
import { Navbar } from './Navbar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      <Navbar />
      <div className="flex-1 w-full max-w-screen-xl mx-auto flex flex-col relative">
        {children}
      </div>
    </div>
  );
}
