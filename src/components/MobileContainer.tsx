import React from 'react';

export default function MobileContainer({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-neutral-950 flex justify-center text-foreground selection:bg-primary/30">
      <div className="w-full max-w-[390px] bg-background min-h-screen relative shadow-2xl overflow-x-hidden flex flex-col">
        {children}
      </div>
    </div>
  );
}
