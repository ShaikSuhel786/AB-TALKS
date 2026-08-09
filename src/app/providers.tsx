"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserState, defaultMockState, Track, tracksRecord } from '@/lib/mockData';

interface MockDataContextType {
  state: UserState;
  setState: React.Dispatch<React.SetStateAction<UserState>>;
  simulatedDate: Date;
  setSimulatedDate: React.Dispatch<React.SetStateAction<Date>>;
  track: Track | null;
}

const MockDataContext = createContext<MockDataContextType | null>(null);

export function MockDataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UserState>(defaultMockState);
  // Default simulated date is today
  const [simulatedDate, setSimulatedDate] = useState<Date>(new Date());
  
  // Quick hydration to avoid Next.js hydration mismatch on dates, just a simple hack for the prototype
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="min-h-screen bg-black"></div>; // Prevents hydration mismatch flashing
  }

  const track = state.currentTrackId ? tracksRecord[state.currentTrackId] : null;

  return (
    <MockDataContext.Provider value={{ state, setState, simulatedDate, setSimulatedDate, track }}>
      {children}
    </MockDataContext.Provider>
  );
}

export function useMockData() {
  const context = useContext(MockDataContext);
  if (!context) throw new Error("useMockData must be used within MockDataProvider");
  return context;
}
