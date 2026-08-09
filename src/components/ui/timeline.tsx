import React from "react";
import { cn } from "@/lib/utils";

interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Timeline({ className, children, ...props }: TimelineProps) {
  return (
    <div className={cn("relative border-l border-border/50 ml-3 md:ml-4", className)} {...props}>
      {children}
    </div>
  );
}

interface TimelineItemProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  isActive?: boolean;
  isCompleted?: boolean;
}

export function TimelineItem({ className, children, isActive, isCompleted, ...props }: TimelineItemProps) {
  return (
    <div className={cn("mb-8 relative", className)} {...props}>
      {/* Node Marker */}
      <div 
        className={cn(
          "absolute -left-[1.35rem] md:-left-[1.45rem] mt-1.5 w-4 h-4 rounded-full border-2 bg-background flex items-center justify-center transition-colors",
          isCompleted 
            ? "border-green-500 bg-green-500/10" 
            : isActive 
              ? "border-primary bg-primary/20" 
              : "border-muted-foreground/30"
        )}
      >
        {isActive && <div className="w-1.5 h-1.5 bg-primary rounded-full" />}
      </div>
      
      {/* Content */}
      <div className="pl-4 md:pl-6 space-y-1">
        {children}
      </div>
    </div>
  );
}

export function TimelineTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h4 className={cn("text-base font-semibold tracking-tight", className)} {...props}>
      {children}
    </h4>
  );
}

export function TimelineDescription({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)} {...props}>
      {children}
    </p>
  );
}
