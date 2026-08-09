import { User, Submission } from '@prisma/client';

export type UserWithSubmissions = User & { submissions: Submission[] };

export function getCurrentDay(user: UserWithSubmissions, simulatedNow: Date = new Date()): number {
  if (!user.startedAt) return 0;
  const start = new Date(user.startedAt);
  // Reset times to compare pure dates
  start.setHours(0, 0, 0, 0);
  const now = new Date(simulatedNow);
  now.setHours(0, 0, 0, 0);
  const diffTime = now.getTime() - start.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); 
  return diffDays + 1; // Day 1 is the day you start
}

export function getStreakInfo(user: UserWithSubmissions, simulatedNow: Date = new Date()) {
  if (!user.startedAt) {
    return { current: 0, hasMissedDay: false, missedDayNumber: null, isFirstDay: true, streakSaved: false };
  }

  const currentDay = getCurrentDay(user, simulatedNow);
  if (currentDay === 1) {
    return { current: user.submissions.length > 0 ? 1 : 0, hasMissedDay: false, missedDayNumber: null, isFirstDay: true, streakSaved: false };
  }

  let streak = 0;
  let hasMissedDay = false;
  let missedDayNumber: number | null = null;
  
  const submittedDays = new Set(user.submissions.map(s => s.day));
  
  // Check from yesterday backwards
  for (let d = currentDay - 1; d >= 1; d--) {
    if (submittedDays.has(d)) {
      streak++;
    } else {
      // Missed day
      if (d === currentDay - 1) {
        if (user.streakSavesUsed > 0) {
          // They used a streak save for yesterday's miss.
          // The streak doesn't increment for yesterday, but it doesn't break either.
          continue;
        } else {
          hasMissedDay = true;
          missedDayNumber = d;
          break;
        }
      } else {
        // Missed a day further back. Break streak.
        break;
      }
    }
  }
  
  // Did they submit today?
  const submittedToday = submittedDays.has(currentDay);
  if (submittedToday) {
    streak++;
  }

  return { 
    current: streak, 
    hasMissedDay, 
    missedDayNumber, 
    isFirstDay: false,
    streakSaved: user.streakSavesUsed > 0
  };
}

export function getCompletionPercentage(user: UserWithSubmissions): number {
  return Math.round((user.submissions.length / 60) * 100);
}
