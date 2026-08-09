"use client";

import React from 'react';
import Link from 'next/link';
import { HeroScene } from '@/components/3d/HeroScene';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Code, Trophy, Briefcase, ShieldCheck, Cpu } from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import { useSession } from 'next-auth/react';

export default function LandingPage() {
  const { data: session } = useSession();

  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <main className="flex flex-col flex-1 relative">
      <HeroScene />
      
      {/* Hero Section */}
      <section className="relative z-10 pt-24 pb-32 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-8 backdrop-blur-md"
        >
          <span className="relative flex h-2 w-2 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          Next cohort starts soon
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-balance bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70 dark:from-white dark:to-neutral-400"
        >
          Build daily. <br className="hidden md:block" />
          <span className="text-primary">Get seen.</span> <br className="hidden md:block" />
          60 days.
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-muted-foreground text-xl md:text-2xl max-w-3xl text-balance mb-10"
        >
          The accountability engine for Indian college students. Turn a private coding habit into a public track record recruiters can&apos;t ignore.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
        >
          <Link href={session ? "/dashboard" : "/login"} className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8 rounded-xl font-bold shadow-xl shadow-primary/25 transition-all hover:scale-105">
              Start Your Challenge <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="#how-it-works" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg h-14 px-8 rounded-xl font-bold backdrop-blur-md bg-background/50">
              See how it works
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* Bento Grid Features */}
      <section id="how-it-works" className="relative z-10 py-24 bg-neutral-50 dark:bg-neutral-900/50 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="mb-16 text-center md:text-left">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Engineered for consistency.</h2>
            <p className="text-xl text-muted-foreground max-w-2xl">We removed the friction so you can focus on building.</p>
          </div>

          <motion.div 
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(250px,auto)]"
          >
            {/* Feature 1 - Large spanning 2 cols on desktop */}
            <motion.div variants={item} className="md:col-span-2">
              <Card className="h-full border-border/50 bg-card/50 backdrop-blur hover:bg-card/80 transition-colors overflow-hidden group relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardHeader className="relative z-10 pb-4">
                  <div className="h-12 w-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-4 ring-1 ring-primary/20">
                    <Code className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-2xl">Curated Tracks</CardTitle>
                </CardHeader>
                <CardContent className="relative z-10">
                  <p className="text-muted-foreground text-lg">
                    Stop wondering what to build. Pick a track like Frontend, Backend, or DSA, and get a specific, recruiter-relevant task every single day.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Feature 2 */}
            <motion.div variants={item}>
              <Card className="h-full border-border/50 bg-card/50 backdrop-blur hover:bg-card/80 transition-colors group relative">
                <CardHeader className="pb-4">
                  <div className="h-12 w-12 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center mb-4 ring-1 ring-blue-500/20">
                    <Briefcase className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl">Dual Proof of Work</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Submit your GitHub commit and a LinkedIn post simultaneously. It&apos;s not just practice; it&apos;s a verifiable portfolio.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Feature 3 */}
            <motion.div variants={item}>
              <Card className="h-full border-border/50 bg-card/50 backdrop-blur hover:bg-card/80 transition-colors group relative">
                <CardHeader className="pb-4">
                  <div className="h-12 w-12 bg-orange-500/10 text-orange-500 rounded-xl flex items-center justify-center mb-4 ring-1 ring-orange-500/20">
                    <Trophy className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl">Unbreakable Streak</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Missed a day? Use a Streak Save to keep your progress. We punish laziness, not life happening.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Feature 4 - Spanning 2 cols on desktop */}
            <motion.div variants={item} className="md:col-span-2">
              <Card className="h-full border-border/50 bg-card/50 backdrop-blur hover:bg-card/80 transition-colors overflow-hidden group relative">
                <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardHeader className="relative z-10 pb-4">
                  <div className="h-12 w-12 bg-green-500/10 text-green-500 rounded-xl flex items-center justify-center mb-4 ring-1 ring-green-500/20">
                    <Cpu className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-2xl">Production-Grade</CardTitle>
                </CardHeader>
                <CardContent className="relative z-10 flex gap-8">
                  <p className="text-muted-foreground text-lg max-w-md">
                    Experience a platform designed with premium aesthetics, 3D visualizations, and zero friction. Dark mode, blazing fast performance, and fully responsive.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>
      
      {/* Track Preview Section */}
      <section className="relative z-10 py-24 bg-background border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Choose Your Path</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">What your 60-day journey looks like.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-primary/20 bg-card hover:border-primary/50 transition-colors shadow-sm">
              <CardHeader>
                <div className="h-10 w-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center mb-4">
                  <Code className="h-5 w-5" />
                </div>
                <CardTitle className="text-2xl">Frontend Mastery</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>From semantic HTML to complex React state management. Build responsive, accessible, and performant web apps.</p>
                <div className="pt-4 border-t border-border/50 space-y-2">
                  <p className="text-sm font-bold text-foreground">60-Day Path:</p>
                  <ul className="text-sm space-y-1 list-disc list-inside">
                    <li>Days 1-15: Advanced CSS & Layouts</li>
                    <li>Days 16-30: JavaScript Fundamentals</li>
                    <li>Days 31-45: React & Hooks</li>
                    <li>Days 46-60: Next.js & Performance</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card hover:border-foreground/20 transition-colors shadow-sm">
              <CardHeader>
                <div className="h-10 w-10 bg-blue-500/10 text-blue-500 rounded-lg flex items-center justify-center mb-4">
                  <Cpu className="h-5 w-5" />
                </div>
                <CardTitle className="text-2xl">Backend Architecture</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>Design robust APIs, manage databases, and handle authentication. Learn the foundations of scalable systems.</p>
                <div className="pt-4 border-t border-border/50 space-y-2">
                  <p className="text-sm font-bold text-foreground">60-Day Path:</p>
                  <ul className="text-sm space-y-1 list-disc list-inside">
                    <li>Days 1-15: Node.js & Express</li>
                    <li>Days 16-30: SQL & Prisma</li>
                    <li>Days 31-45: Auth & Security</li>
                    <li>Days 46-60: Caching & Deployment</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card hover:border-foreground/20 transition-colors shadow-sm">
              <CardHeader>
                <div className="h-10 w-10 bg-orange-500/10 text-orange-500 rounded-lg flex items-center justify-center mb-4">
                  <Trophy className="h-5 w-5" />
                </div>
                <CardTitle className="text-2xl">Data Structures & Algos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <p>Master the core concepts that power efficient software and pass top-tier technical interviews.</p>
                <div className="pt-4 border-t border-border/50 space-y-2">
                  <p className="text-sm font-bold text-foreground">60-Day Path:</p>
                  <ul className="text-sm space-y-1 list-disc list-inside">
                    <li>Days 1-15: Arrays & Strings</li>
                    <li>Days 16-30: Linked Lists & Trees</li>
                    <li>Days 31-45: Graphs & DP</li>
                    <li>Days 46-60: Advanced System Design</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      
      {/* Footer / Trust Signal */}
      <footer className="relative z-10 py-12 text-center border-t border-border/50">
        <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
          <ShieldCheck className="h-4 w-4" /> Based on the proven #100DaysOfCode mechanic.
        </p>
      </footer>
    </main>
  );
}
