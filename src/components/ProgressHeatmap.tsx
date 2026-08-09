import React from 'react';
import { cn } from "@/lib/utils";

interface ProgressHeatmapProps {
  totalDays: number;
  submittedDays: Set<number>;
  currentDay: number;
  commitCounts?: Record<number, number>;
}

export function ProgressHeatmap({ totalDays, submittedDays, currentDay, commitCounts }: ProgressHeatmapProps) {
  // We want to render a grid of squares.
  // 12 columns of 5 rows = 60 days.

  return (
    <div className="flex flex-col gap-2 w-fit">
      <div className="grid grid-cols-12 gap-1.5 w-fit">
        {Array.from({ length: totalDays }).map((_, i) => {
          const day = i + 1;
          const isSubmitted = submittedDays.has(day);
          const isToday = day === currentDay;
          const isMissed = !isSubmitted && day < currentDay;

          const commits = commitCounts?.[day] || 0;
          let intensityClass = "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]";
          
          if (commitCounts && isSubmitted) {
            if (commits === 1) intensityClass = "bg-green-300";
            else if (commits === 2) intensityClass = "bg-green-400";
            else if (commits === 3) intensityClass = "bg-green-500";
            else if (commits >= 4) intensityClass = "bg-green-600";
          }

          return (
            <div
              key={day}
              title={`Day ${day}${commitCounts && commits > 0 ? ` - ${commits} commits` : ''}`}
              className={cn(
                "rounded-sm w-3 h-3 sm:w-4 sm:h-4 transition-all",
                isSubmitted ? intensityClass 
                : isMissed ? "bg-red-500/40"
                : isToday ? "bg-primary border border-primary/50 animate-pulse"
                : "bg-neutral-800"
              )}
            />
          );
        })}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground mt-1 px-1">
        <span>Day 1</span>
        <span>Day 30</span>
        <span>Day 60</span>
      </div>
    </div>
  );
}
