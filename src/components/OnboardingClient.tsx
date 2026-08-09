"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, BookOpen, Database, Code2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { startChallenge } from '@/actions/challenge';

interface Challenge {
  id: string;
  name: string;
  description: string;
}

interface Props {
  challenges: Challenge[];
}

export function OnboardingClient({ challenges }: Props) {
  const router = useRouter();
  const [selectedChallenge, setSelectedChallenge] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStart = async () => {
    if (!selectedChallenge) return;
    setIsSubmitting(true);
    try {
      await startChallenge(selectedChallenge);
      router.push('/dashboard');
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
      alert('Failed to start challenge. Please try again or re-login if your session expired.');
    }
  };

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
          {challenges.map((challenge, i) => (
            <motion.div
              key={challenge.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card 
                className={`h-full cursor-pointer transition-all duration-200 border-2 ${
                  selectedChallenge === challenge.id 
                    ? 'border-primary ring-4 ring-primary/20 shadow-xl scale-[1.02]' 
                    : 'border-border/50 hover:border-primary/50 hover:shadow-md'
                }`}
                onClick={() => setSelectedChallenge(challenge.id)}
              >
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                    <Database className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>{challenge.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm text-foreground/70">
                    {challenge.description}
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
            disabled={!selectedChallenge || isSubmitting}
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
