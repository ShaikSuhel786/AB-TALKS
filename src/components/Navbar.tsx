"use client";

import React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 max-w-screen-2xl items-center px-4 justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
              AB
            </div>
            <span className="font-bold inline-block">ABTalks</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
          <nav className="hidden md:flex items-center gap-4">
            <Link href="/dashboard" className="text-sm font-medium transition-colors hover:text-primary">
              Dashboard
            </Link>
            <Link href="/onboarding" className="text-sm font-medium transition-colors hover:text-primary">
              Start Challenge
            </Link>
            <AuthButtons />
          </nav>
        </div>
      </div>
    </header>
  );
}

import { useSession, signOut } from "next-auth/react";

function AuthButtons() {
  const { data: session } = useSession();
  
  if (session) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/profile">
          <Button variant="outline" size="sm">Profile</Button>
        </Link>
        <Button variant="secondary" size="sm" onClick={() => signOut()}>
          Logout
        </Button>
      </div>
    );
  }
  return (
    <Link href="/login">
      <Button variant="secondary" size="sm">Login</Button>
    </Link>
  );
}
