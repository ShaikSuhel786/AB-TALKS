export interface Task {
  id: number;
  day: number;
  title: string;
  description: string;
  deliverable: string;
}

export interface Submission {
  day: number;
  githubUrl: string;
  linkedinUrl: string;
  submittedAt: string;
}

export interface Track {
  id: string;
  name: string;
  description: string;
  tasks: Task[];
}

export interface UserState {
  isLoggedIn: boolean;
  name: string;
  avatarUrl: string;
  currentTrackId: string | null;
  startedAt: string | null; // ISO string
  submissions: Submission[];
  streakSavesUsed: number;
  lowPowerMode: boolean;
}

export const frontendTrack: Track = {
  id: 'track-frontend',
  name: 'Frontend Web Development',
  description: 'Master React, UI/UX, and modern web development in 60 days.',
  tasks: Array.from({ length: 60 }, (_, i) => ({
    id: i + 1,
    day: i + 1,
    title: `Day ${i + 1}: ${
      i === 0 ? 'Project Setup & HTML/CSS Refresher' 
      : i === 11 ? 'Build a Proof-of-Work Form' 
      : 'Component Building & State'
    }`,
    description: `Your goal for Day ${i + 1} is to build and style the required component. Focus on accessibility and responsive design. Don't forget to push your code and share your learning!`,
    deliverable: 'A working component pushed to GitHub and a short update on LinkedIn.',
  })),
};

export const backendTrack: Track = {
  id: 'track-backend',
  name: 'Backend Engineering',
  description: 'Master Node.js, databases, APIs and architecture in 60 days.',
  tasks: Array.from({ length: 60 }, (_, i) => ({
    id: i + 1,
    day: i + 1,
    title: `Day ${i + 1}: ${
      i === 0 ? 'Server Setup & Node.js Basics' 
      : i === 11 ? 'Build a REST API Endpoint' 
      : 'Database Integration & Architecture'
    }`,
    description: `Your goal for Day ${i + 1} is to build and test the required backend functionality. Focus on security and performance. Don't forget to push your code and share your learning!`,
    deliverable: 'Working backend code pushed to GitHub and a short update on LinkedIn.',
  })),
};

export const dsaTrack: Track = {
  id: 'track-dsa',
  name: 'Data Structures & Algorithms',
  description: 'Prepare for top tech interviews with daily problem solving.',
  tasks: Array.from({ length: 60 }, (_, i) => ({
    id: i + 1,
    day: i + 1,
    title: `Day ${i + 1}: ${
      i === 0 ? 'Arrays & String Manipulation' 
      : i === 11 ? 'Solve a Graph Problem' 
      : 'Dynamic Programming & Optimization'
    }`,
    description: `Your goal for Day ${i + 1} is to solve the algorithm problem optimally. Focus on time and space complexity. Don't forget to push your solution and share your learning!`,
    deliverable: 'Optimized solution code pushed to GitHub and a short update on LinkedIn.',
  })),
};

export const tracksRecord: Record<string, Track> = {
  [frontendTrack.id]: frontendTrack,
  [backendTrack.id]: backendTrack,
  [dsaTrack.id]: dsaTrack,
};

// Start with a mock state representing a user who is on Day 12 and missed Day 11.
export const defaultMockState: UserState = {
  isLoggedIn: false,
  name: 'Arjun Kumar',
  avatarUrl: 'https://i.pravatar.cc/150?u=arjun',
  currentTrackId: 'track-frontend',
  // Simulate starting 11 days ago (meaning today is Day 12)
  startedAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
  streakSavesUsed: 0,
  lowPowerMode: false,
  // Completed days 1 through 10
  submissions: Array.from({ length: 10 }, (_, i) => ({
    day: i + 1,
    githubUrl: 'https://github.com/arjun/100daysofcode',
    linkedinUrl: 'https://linkedin.com/in/arjun/post/1234',
    submittedAt: new Date(Date.now() - (11 - i) * 24 * 60 * 60 * 1000).toISOString(),
  })),
};
