"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { tracksRecord } from '@/lib/mockData';
import { ArrowRight, BookOpen, Code2, Database } from 'lucide-react';
import { motion } from 'framer-motion';
import { startChallenge } from '@/actions/challenge';

export default function OnboardingPage() {
  const router = useRouter();
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStart = async () => {
    if (!selectedTrack) return;
    setIsSubmitting(true);
    try {
      await startChallenge(selectedTrack);
      router.push('/dashboard');
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
      alert('Failed to start challenge. Please try again.');
    }
  };

  const tracks = Object.values(tracksRecord);

  // Hardcode a few extra mock tracks for the UI since mockData only has one right now
  const displayTracks = [
    tracks[0], // Frontend Web Development
    {
      id: 'track-backend',
      name: 'Backend Engineering',
      description: 'Master Node.js, databases, APIs and architecture in 60 days.',
      icon: <Database className="w-6 h-6 text-blue-500" />
    },
    {
      id: 'track-dsa',
      name: 'Data Structures & Algorithms',
      description: 'Prepare for top tech interviews with daily problem solving.',
      icon: <Code2 className="w-6 h-6 text-orange-500" />
    }
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 py-12 min-h-[calc(100vh-3.5rem)] bg-background">
      <div className="w-full max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-4xl font-extrabold tracking-tight mb-4">Choose Your Path</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Select a 60-day challenge track. You will receive one specific, recruiter-relevant task every day.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {displayTracks.map((track, i) => (
            <motion.div
              key={track.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card 
                className={`h-full cursor-pointer transition-all duration-200 border-2 ${
                  selectedTrack === track.id 
                    ? 'border-primary ring-4 ring-primary/20 shadow-xl scale-[1.02]' 
                    : 'border-border/50 hover:border-primary/50 hover:shadow-md'
                }`}
                onClick={() => setSelectedTrack(track.id)}
              >
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                    {/* @ts-expect-error - just a mock UI */}
                    {track.icon || <BookOpen className="w-6 h-6 text-primary" />}
                  </div>
                  <CardTitle>{track.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm text-foreground/70">
                    {track.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex justify-center"
        >
          <Button 
            size="lg" 
            className="h-14 px-8 text-lg font-bold w-full max-w-md shadow-lg shadow-primary/25"
            disabled={!selectedTrack || isSubmitting}
            onClick={handleStart}
          >
            {isSubmitting ? 'Initializing Journey...' : 'Commit & Start Challenge'}
            {!isSubmitting && <ArrowRight className="ml-2 h-5 w-5" />}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
