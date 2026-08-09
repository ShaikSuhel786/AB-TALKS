"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, History, User, LogOut, PanelLeftClose, PanelLeftOpen, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { signOut } from 'next-auth/react';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/history', label: 'History', icon: History },
  { href: '/onboarding', label: 'Start Challenge', icon: CheckCircle },
  { href: '/profile', label: 'Profile', icon: User },
];

export function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false);
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r border-border/50 bg-background/50 backdrop-blur-xl transition-all duration-300 ease-in-out z-40 sticky top-14",
        isExpanded ? "w-64" : "w-16"
      )}
      style={{ height: 'calc(100vh - 3.5rem)' }}
    >
      <div className="flex-1 flex flex-col gap-2 p-3 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="w-full">
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full flex items-center h-10",
                  isExpanded ? "justify-start px-3" : "justify-center px-0"
                )}
                title={!isExpanded ? item.label : undefined}
              >
                <Icon className={cn("h-5 w-5 shrink-0", isActive ? "text-foreground" : "text-muted-foreground")} />
                {isExpanded && (
                  <span className={cn("ml-3 truncate font-medium", isActive ? "text-foreground" : "text-muted-foreground")}>
                    {item.label}
                  </span>
                )}
              </Button>
            </Link>
          );
        })}
      </div>

      <div className="p-3 border-t border-border/50 flex flex-col gap-2">
        <Button
          variant="ghost"
          className={cn(
            "w-full flex items-center h-10 text-muted-foreground hover:text-foreground hover:bg-destructive/10",
            isExpanded ? "justify-start px-3" : "justify-center px-0"
          )}
          title={!isExpanded ? "Logout" : undefined}
          onClick={() => signOut({ callbackUrl: '/login' })}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {isExpanded && <span className="ml-3 truncate font-medium">Logout</span>}
        </Button>
        <Button
          variant="ghost"
          className="w-full flex items-center justify-center h-10 text-muted-foreground mt-2"
          onClick={() => setIsExpanded(!isExpanded)}
          title={isExpanded ? "Collapse Sidebar" : "Expand Sidebar"}
        >
          {isExpanded ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeftOpen className="h-5 w-5" />}
        </Button>
      </div>
    </aside>
  );
}
