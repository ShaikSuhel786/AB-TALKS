"use client";

import React from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      <Navbar />
      <div className="flex-1 w-full flex relative max-w-[1920px] mx-auto">
        <Sidebar />
        <main className="flex-1 w-full flex flex-col relative overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
