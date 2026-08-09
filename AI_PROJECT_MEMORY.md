# AI PROJECT MEMORY

## 1. Project Overview
ABTalks redesign: 60-day track-based coding challenge for Indian college students. Mechanics involve daily tasks, dual proof-of-work (GitHub/LinkedIn), and a recruiter-visible streak.

## 2. Product Context
The core problem is to remove friction from streak-based coding challenges. The goal is to maximize clarity, trust, and motivation for mobile-first users late at night.

## 3. Enhancement Document Summary
Requirements outline three key screens (Landing, Dashboard, Challenge Day) and specific edge states (First Day, Missed Day/Streak Save, Empty Profile). Re-submission editability and future day locking are also needed. Badges for 7/30/60 days are requested to indicate "standing".

## 4. Technology Stack
Next.js (App Router), React, Tailwind CSS, Prisma (SQLite), NextAuth, Framer Motion, Lucide Icons, Three.js (for visualizers).

## 5. Architecture
Client-rendered components with server actions (`src/actions/challenge.ts`). Backend data managed via Prisma + SQLite with sessions provided by NextAuth.

## 6. Repository Structure
- `/src/app`: Next.js pages/routes
- `/src/components`: UI components
- `/src/lib`: Logic and helpers (engine)
- `/prisma`: Schema and seed scripts

## 7. Important Existing Modules
- `DayChallengeClient.tsx`: Handles daily task submission form.
- `dashboard/page.tsx`: Main user dashboard with heatmap and streak.
- `challengeEngine.ts`: Calculates streaks, completion percentages.
- `challenge.ts`: Server actions for submission and streak saves.

## 8. Database / Data Model
SQLite via Prisma.
Models: `User`, `Track`, `Task`, `Submission`.

## 9. API Architecture
Next.js Server Actions for mutations (`submitProofOfWork`, `useStreakSave`, `startChallenge`). NextAuth for session handling.

## 10. Authentication & Authorization
NextAuth implemented and fully functioning.

## 11. UI / Design Conventions
Dark-friendly theme, minimal friction. 390px mobile-first. Tailwind used for styling. Framer Motion used for animations.

## 12. Testing Strategy
Manual QA of edge states (as per product doc).

## 13. Enhancement Feature Map
- Track Preview / "60 Days" Visual on Landing Page -> GAP (Missing)
- 7/30/60-day Milestone Badges on Dashboard -> GAP (Currently generic cohort standing)
- Future Day Locked State on Challenge Day -> GAP (Currently accessible)
- Edit Submission on Challenge Day -> GAP (Backend supports `upsert`, frontend hides form)

## 14. Feature Dependency Graph
TASK-001 (Future Day Lock)
TASK-002 (Edit Submission)
TASK-003 (Milestone Badges)
TASK-004 (Landing Page Previews)
All can be parallelized as they affect different modules.

## 15. Implementation Task Board

### TASK-001 — Future Day Locked State
Status: COMPLETED
Priority: High
Risk: Low
Research: NOT_REQUIRED
Objective: Prevent submission on future days.
Requirement Source: Enhancement Doc (Edge Cases)
Current System Behaviour: Allows accessing and submitting on any day.
Required Behaviour: Show locked state, disable form, show "Unlocks on Day X".
Existing Code To Reuse: `DayChallengeClient.tsx`
Files / Modules Likely Affected: `src/app/day/[id]/page.tsx`, `src/components/DayChallengeClient.tsx`
Dependencies: None

### TASK-002 — Edit Submission Functionality
Status: COMPLETED
Priority: High
Risk: Low
Research: NOT_REQUIRED
Objective: Allow users to edit their proof of work for the same day.
Requirement Source: Enhancement Doc (Edge Cases)
Current System Behaviour: `DayChallengeClient` hides the form if `existingSubmission` exists. Backend `upsert` already supports it.
Required Behaviour: Show edit button or pre-fill form to allow updating URLs.
Existing Code To Reuse: `submitProofOfWork` action.
Files / Modules Likely Affected: `src/components/DayChallengeClient.tsx`
Dependencies: None

### TASK-003 — Dashboard Milestone Badges (7/30/60 Days)
Status: COMPLETED
Priority: Medium
Risk: Low
Research: NOT_REQUIRED
Objective: Replace generic cohort standing with milestone badges.
Requirement Source: Enhancement Doc (Open Questions / Standing)
Current System Behaviour: Shows "Top 15%" generic standing.
Required Behaviour: Compute 7, 30, and 60-day completion milestones and display them.
Existing Code To Reuse: `challengeEngine.ts`
Files / Modules Likely Affected: `src/app/dashboard/page.tsx`, `src/lib/challengeEngine.ts`
Dependencies: None

### TASK-004 — Landing Page Track Preview
Status: COMPLETED
Priority: Medium
Risk: Low
Research: NOT_REQUIRED
Objective: Add track preview and clear "what 60 days looks like" to landing page.
Requirement Source: Enhancement Doc (Functional Requirements)
Current System Behaviour: Hero and Bento grid present but lacks explicit track examples and 60-day visualization.
Required Behaviour: Add a section demonstrating track paths.
Existing Code To Reuse: Bento Grid styles
Files / Modules Likely Affected: `src/app/page.tsx`
Dependencies: None

## 16. Architectural Decisions
### ADR-001 — Maintain Prisma/SQLite Backend
Context: Enhancement doc calls for Mock JSON, but the repository currently has a fully working Prisma/SQLite + NextAuth backend.
Decision: Keep existing Prisma backend and integrate the missing UI/UX requirements into it.
Why This Approach: Adheres to the prompt's instruction: "The repository is the primary source of truth for HOW the application currently works... Do not assume the document describes HOW it should technically be implemented."

## 17. Research Findings
None required at this stage. Standard React/Next.js implementations suffice.

## 18. Risks
- Future day locking requires accurate client/server timezone sync, though low risk for this prototype.

## 19. Ambiguities / Assumptions
- Assuming "track preview" on the landing page can be a static display of available tracks since no specific dynamic content was requested.

## 20. Completed Work
- TASK-001: Future Day Locked State implemented in `DayChallengeClient.tsx`
- TASK-002: Edit Submission Functionality added to `DayChallengeClient.tsx`
- TASK-003: Dashboard Milestone Badges implemented in `src/app/dashboard/page.tsx`
- TASK-004: Landing Page Track Preview added to `src/app/page.tsx`

## 21. Current Task
None. All planned tasks completed.

## 22. Next Recommended Task
None. Project MVP is fully implemented.

## 23. Verification Results
- All files passed TypeScript compilation (`npx tsc --noEmit`).
- Pre-existing ESLint warnings in existing backend files remain, but new UI code is clean.

## 24. Deferred Work
None.

## 25. Important Context For The Next AI Session
All planned enhancements from the `ABTalks-Product-Doc.md` have been integrated into the existing Prisma/SQLite + NextAuth architecture. The product is now ready for review.
