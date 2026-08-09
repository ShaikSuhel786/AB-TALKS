import { User, Submission, ChallengeDay, Challenge } from '@prisma/client';

export type UserWithSubmissions = User & { submissions: Submission[] };

export type DayStatusType = 
  | 'LOCKED' 
  | 'AVAILABLE' 
  | 'IN_PROGRESS' 
  | 'SUBMITTED' 
  | 'VERIFYING' 
  | 'VERIFIED' 
  | 'COMPLETED' 
  | 'MISSED' 
  | 'SKIPPED' 
  | 'RECOVERY_AVAILABLE' 
  | 'FAILED' 
  | 'REQUIRES_ACTION';

export type NextActionType = 
  | 'START_TODAY'
  | 'CONTINUE_TODAY'
  | 'SUBMIT_EVIDENCE'
  | 'REVIEW_FAILED_SUBMISSION'
  | 'USE_STREAK_SAVE'
  | 'VIEW_NEXT_DAY'
  | 'VIEW_COMPLETION';

export function getCurrentDayNumber(user: User, simulatedNow: Date = new Date()): number {
  if (!user.startedAt) return 0;
  
  // Use user.timezone if possible, but for simplicity, we use local Date math based on startedAt
  const start = new Date(user.startedAt);
  start.setHours(0, 0, 0, 0);
  
  const now = new Date(simulatedNow);
  now.setHours(0, 0, 0, 0);
  
  const diffTime = now.getTime() - start.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); 
  
  return diffDays + 1; // Day 1 is the day you start
}

export function getDayStatus(
  currentDayNumber: number,
  challengeDay: ChallengeDay,
  submission?: Submission | null
): DayStatusType {
  const isPast = challengeDay.dayNumber < currentDayNumber;
  const isToday = challengeDay.dayNumber === currentDayNumber;
  const isFuture = challengeDay.dayNumber > currentDayNumber;

  if (submission) {
    if (submission.status === 'VERIFIED') return 'COMPLETED';
    if (submission.status === 'SUBMITTED') return 'SUBMITTED';
    if (submission.status === 'PARTIALLY_VERIFIED') return 'VERIFYING';
    if (submission.status === 'FAILED') return 'FAILED';
    if (submission.status === 'REQUIRES_ACTION') return 'REQUIRES_ACTION';
  }

  if (isFuture) return 'LOCKED';
  
  if (isPast) {
    if (!submission || submission.status === 'NOT_STARTED') return 'MISSED';
    if (submission.status === 'DRAFT') return 'MISSED'; // Missed the deadline
  }

  if (isToday) {
    if (submission && submission.status === 'DRAFT') return 'IN_PROGRESS';
    return 'AVAILABLE';
  }

  return 'LOCKED';
}

export function getStreakInfo(
  currentDayNumber: number,
  submissions: (Submission & { challengeDay: ChallengeDay })[],
  streakSavesUsed: number
) {
  if (currentDayNumber < 1) {
    return { current: 0, hasMissedDay: false, missedDayNumber: null, isFirstDay: true, streakSaved: false };
  }

  if (currentDayNumber === 1) {
    const todaySub = submissions.find(s => s.challengeDay.dayNumber === 1);
    return { 
      current: todaySub && todaySub.status === 'VERIFIED' ? 1 : 0, 
      hasMissedDay: false, 
      missedDayNumber: null, 
      isFirstDay: true, 
      streakSaved: false 
    };
  }

  let streak = 0;
  let hasMissedDay = false;
  let missedDayNumber: number | null = null;
  
  const verifiedDays = new Set(
    submissions
      .filter(s => s.status === 'VERIFIED')
      .map(s => s.challengeDay.dayNumber)
  );
  
  // Check from yesterday backwards
  for (let d = currentDayNumber - 1; d >= 1; d--) {
    if (verifiedDays.has(d)) {
      streak++;
    } else {
      // Missed day
      if (d === currentDayNumber - 1) {
        if (streakSavesUsed > 0) {
          // Used a save
          continue;
        } else {
          hasMissedDay = true;
          missedDayNumber = d;
          break;
        }
      } else {
        break; // Streak broken further back
      }
    }
  }
  
  // Add today if verified
  if (verifiedDays.has(currentDayNumber)) {
    streak++;
  }

  return { 
    current: streak, 
    hasMissedDay, 
    missedDayNumber, 
    isFirstDay: false,
    streakSaved: streakSavesUsed > 0
  };
}

export function getJourneyProgress(totalDays: number, verifiedDaysCount: number): number {
  if (totalDays === 0) return 0;
  return Math.round((verifiedDaysCount / totalDays) * 100);
}

export function getNextAction(
  currentDayNumber: number,
  todaySubmission?: Submission | null,
  hasMissedYesterday?: boolean
): { type: NextActionType; dayNumber: number } {
  if (hasMissedYesterday) {
    return { type: 'USE_STREAK_SAVE', dayNumber: currentDayNumber - 1 };
  }

  if (!todaySubmission || todaySubmission.status === 'NOT_STARTED') {
    return { type: 'START_TODAY', dayNumber: currentDayNumber };
  }

  if (todaySubmission.status === 'DRAFT') {
    return { type: 'CONTINUE_TODAY', dayNumber: currentDayNumber };
  }

  if (todaySubmission.status === 'FAILED' || todaySubmission.status === 'REQUIRES_ACTION') {
    return { type: 'REVIEW_FAILED_SUBMISSION', dayNumber: currentDayNumber };
  }

  if (todaySubmission.status === 'SUBMITTED' || todaySubmission.status === 'VERIFYING' || todaySubmission.status === 'VERIFIED') {
    return { type: 'VIEW_NEXT_DAY', dayNumber: currentDayNumber + 1 };
  }

  return { type: 'START_TODAY', dayNumber: currentDayNumber };
}
