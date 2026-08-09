import React from 'react';
import { Loader2 } from 'lucide-react';

export default function DayChallengeLoading() {
  return (
    <div className="flex-1 pb-24 bg-background flex flex-col items-center justify-center min-h-[70vh]">
      <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
      <h2 className="text-xl font-semibold text-muted-foreground animate-pulse">Loading mission details...</h2>
    </div>
  );
}
