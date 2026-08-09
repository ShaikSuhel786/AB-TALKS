# ABTalks Redesign — Product & Technical Due-Diligence Document

**Scope note (read first):** This document treats the brief honestly for what it is — a **design/build exercise to redesign three screens of an existing 60-day coding-challenge product for Indian college students**, using mocked data, no auth, no backend requirement. It is *not* a funded, multi-tenant, revenue-generating SaaS. Several sections of the requested 33-part framework (monetization, SOC 2/PCI/HIPAA compliance, multi-region scaling, enterprise buyer analysis) are structurally inapplicable to a product at this stage. Rather than fabricate market sizing, competitor lists, or regulatory obligations that don't exist for this product, each such section says so explicitly and explains why, per the "no fabricated research" instruction. Where real, verifiable precedent exists (e.g., the `#100DaysOfCode` movement), it's cited. Everything else is labeled `[ASSUMPTION]` or `[DESIGN DECISION]`.

---

## 1. Executive Summary

ABTalks runs a 60-day, track-based coding challenge for Indian college students. Daily "proof of work" is a GitHub commit + a LinkedIn post; the reward is a public streak that signals consistency to recruiters. The stated problem — *"the product works, it has never been designed"* — is a UI/UX and information-architecture problem layered on top of an already-validated behavioral pattern (public accountability streaks + build-in-public posting), which is a well-established real-world practice: the `#100DaysOfCode` movement (started ~2018 by Alexander Kallaway) uses the identical mechanic — daily coding, daily public log, encouragement of others — and has been run informally by thousands of individual developers for years.[^1][^2] ABTalks' innovation is *packaging that behavior as a structured, cohort-based product for a specific audience* (Indian college students optimizing for recruiter visibility) rather than a self-organized hashtag movement.

The redesign's job is not to invent a new workflow — the workflow (pick track → daily task → dual proof-of-work → streak) is sound and matches how this behavior already happens organically. The job is to **remove the friction that causes streak-based commitment products to fail**: unclear stakes on day one, no recovery path after a missed day, proof-of-work submission friction, and dashboards that don't answer "what do I do right now" in under 3 seconds on a phone at 11 PM.

Three screens are in scope: Landing (`/`), Dashboard (`/dashboard`), Challenge Day (`/day/12`). Everything below is scoped to make those three screens *correct*, not to spec a company.

---

## 2. Problem Analysis

**What problem is being solved?** Two, layered:
1. **User-facing problem:** College students want to build a credible, visible track record of consistent coding practice, for recruiter signaling and skill-building, but lack structure, accountability, and a daily forcing function.
2. **Brief's actual problem:** The existing ABTalks product has that mechanic working functionally but with no design — meaning the redesign's success criterion is *clarity, trust, and motivation*, evaluated by a cold viewer (a judge screenshotting at 390px) who has never used the product.

**Who experiences it?** Indian college students (primarily engineering/CS, based on the GitHub+LinkedIn+recruiter framing), self-taught or curriculum-supplementing, most active on mobile, late at night — i.e., after classes/labs, competing with sleep and other apps for attention.

**Why does it exist?** Self-directed learning has no default accountability structure; college curricula in India are widely reported (by students, in public forum and career-advice discourse) as slow to update to industry-relevant skills, pushing students to self-study — but self-study has a well-known high dropout/inconsistency rate without external structure. `[REASONABLE INFERENCE, not independently verified]`

**Severity/frequency:** Daily, for 60 consecutive days — high frequency, moderate-per-instance stakes (miss a day → visible gap), but the *cumulative* stake is high (a broken 45-day streak is a meaningful loss of sunk effort and public face).

**What happens if unsolved?** Student attrition mid-challenge (a known failure mode in these movements — several of the sourced `#100DaysOfCode` participant accounts explicitly describe forgetting to log, feeling repetitive, or resenting the documentation overhead more than the coding itself)[^3][^4] — meaning **the log/proof-of-work step, not the coding itself, is the highest-friction, highest-dropout part of this mechanic.** This is a critical, evidence-backed input to the Day screen design (Section 12/17).

**Who pays / decides?** Out of scope for this exercise (no monetization required), but worth naming for realism: likely either the student pays nothing (ABTalks monetizes via B2B — colleges/bootcamps sponsoring cohorts, or recruiter-side placement fees) `[ASSUMPTION — unverifiable without ABTalks' actual business model, which isn't in the brief]`.

**Jobs-to-be-done (top 3):**
- "Help me not break my streak today, with minimum friction, at 11 PM on my phone."
- "Show me, at a glance, that I'm making real progress toward something recruiters will value."
- "When I land on this page for the first time, tell me in 10 seconds whether this is worth 60 days of my life."

**Is the stated problem well-defined?** Partially. The mechanic and screens are well-defined. What's *not* defined and had to be discovered (Section 13 covers this in full): what happens after a missed day (is the streak dead, or is there grace?), what "submit proof" validation looks like without a real GitHub/LinkedIn API, what a track/task actually contains, and what "achievements/standing" means with no other students' real data. These are addressed as explicit design decisions below, not left ambiguous.

---

## 3. Domain & Industry Research

**Terminology already established by real precedent** (`#100DaysOfCode`, LeetCode/GitHub streak culture, Duolingo-style streak products):
- **Streak** — consecutive-day count; the core motivational + loss-aversion mechanic.
- **Proof of work** — externally verifiable evidence of an action (commit, post) rather than self-report.
- **Freeze / grace day** — a well-known pattern from Duolingo and similar habit products: one "streak freeze" token that forgives a single missed day without zeroing the counter. This is the single most important pattern to borrow, given the sourced evidence above that *documentation friction, not effort friction*, is what breaks these challenges.
- **Cohort** — a group of students who started together; used in most bootcamp-style challenge products for social proof and light competition.
- **Track** — a themed curriculum path (e.g., Web Dev, DSA, ML) — mentioned directly in the brief.

**How this is actually done today, without dedicated software:** A raw `#100DaysOfCode` participant runs the entire mechanic manually — a personal GitHub README/log, a self-imposed hashtag posting cadence, and no central task list (each person picks their own daily task from a course or self-plan).[^5] ABTalks' value-add over the raw manual version is precisely: (a) a pre-set daily task per track so the student never faces a blank page, and (b) a submission surface that logs proof centrally instead of relying on the student's own memory/spreadsheet.

**Industry-adjacent constraints relevant here:**
- **Mobile-first, late-night usage** → performance and thumb-reachable tap targets matter more than desktop polish; the brief explicitly states 390px is primary and screenshots will be taken at that width.
- **Trust for a first-time, cold visitor** → the landing page has to work with zero prior brand awareness — this is a distinct constraint from, e.g., a SaaS landing page for an established B2B category, and closer to a bootcamp/course landing page (where social proof, clear time commitment, and "what you'll have at the end" carry the persuasion load).
- **No login in this build** → all "state" is simulated from mock JSON; this must be *designed for*, not hidden — the doc treats the mock data model as a real data model early, since retrofitting real auth later is far cheaper if the mock model already matches shape.

---

## 4. Current-State Workflow (as implied by the brief + real precedent)

**End-to-end flow, annotated with where friction is documented to occur (from the sourced accounts above):**

1. Student discovers ABTalks (referral, college WhatsApp group, Instagram/LinkedIn — `[ASSUMPTION]`) → lands on `/`.
2. Picks a track, "starts" the challenge (no auth in this build, so this is simulated).
3. Each day: opens `/dashboard` → sees today's task → goes to `/day/N` → reads task → builds → **submits proof (GitHub link + LinkedIn link)**. *This submission step is the documented highest-dropout point* — not the coding.[^3][^4]
4. Streak increments; dashboard reflects new progress.
5. Miss a day → (undefined in brief) → this is exactly the gap this doc closes with a "streak freeze" mechanic (Section 12).
6. Day 60 → challenge complete → (implied) some completion/certificate state — flagged as an open question (Section 27), not fabricated as a fourth screen since it's out of the "ship at minimum" scope.

**Where users experience friction (evidence-based, not assumed):**
- Logging/proof-of-work overhead exceeding tolerance for effort already spent coding.[^3]
- Repetition fatigue in public posting.[^4]
- No visible recovery path after a missed day (not documented in sources, but a predictable extension of "streak anxiety," consistent with why Duolingo-style products universally ship a freeze mechanic).

---

## 5. Market Analysis

**Explicit limitation:** No reliable, sourced market-sizing data exists for "Indian student coding-streak-challenge platforms" as a discrete category — this is a micro-niche, not a market-research-tracked category (unlike, say, "EdTech India," which analysts do size, but at a level of abstraction useless for this product). **I will not fabricate a TAM/SAM/SOM figure.** What can be said with reasonable confidence:
- India's EdTech and coding-bootcamp space is large and well-documented as a sector generally (companies like Scaler, Masai School, Newton School, GeeksforGeeks, LeetCode-adjacent prep tools operate here), but ABTalks' specific mechanic (streak + dual social/technical proof-of-work, cohort challenge format) is a **feature pattern**, not an established standalone market category with its own analyst coverage.
- The underlying behavior (`#100DaysOfCode`) is proven at individual/community scale, globally, for years — that's evidence of durable *demand for the mechanic*, not evidence of a sized market for *this specific packaged product*.

**Conclusion:** Emerging/unformed as a category — closer to "a feature inside EdTech/community platforms" than an independent market. This is a genuinely honest answer, not a gap in effort.

---

## 6. Customer & User Analysis

Only one primary persona is credible from the brief; inventing enterprise buyer/decision-maker personas here would be fabrication, since auth, accounts, and monetization are explicitly out of scope.

| | **Student (primary & only user in this build)** |
|---|---|
| Role | College student, likely CS/engineering-adjacent, self-directed learner |
| Goal | Build a visible, credible skill/consistency record for recruiters |
| Current workflow | Ad hoc — personal GitHub, occasional LinkedIn posts, no central tracker |
| Tech proficiency | Comfortable with GitHub and LinkedIn already (both are required inputs) |
| Device/context | Primarily mobile, at night, likely fatigued, possibly on inconsistent connectivity (hostel wifi / mobile data) |
| Trust requirement | Needs to believe, on a cold landing, that 60 days is worth committing to |
| Adoption barrier | Sunk-cost anxiety around missing a day; ambiguity about what "done" looks like each day |

Economic buyer / decision maker / administrator personas are **not fabricated here** — they're not needed to build the three in-scope screens, and the brief explicitly excludes recruiter dashboards and admin panels.

---

## 7. Jobs To Be Done

| Job | Trigger | Desired behavior | Failure consequence | Priority |
|---|---|---|---|---|
| Decide to commit | First landing on `/` | Understand the offer, time cost, and payoff in <10s | Bounce, never start | **Must-have** |
| Know what to do today | Opens dashboard | See today's task and status immediately, no scrolling hunt | Wasted time, late-night abandonment | **Must-have** |
| Submit proof without friction | Finished coding for the day | Two quick link fields, clear confirmation | Coding happens but doesn't "count" → demotivation (documented failure mode) | **Must-have** |
| Recover from a missed day | Wakes up to a broken streak | See a clear, non-punitive recovery path | Full quit (loss-aversion works against the product if handled wrong) | **Must-have** |
| See tangible progress | Ongoing | Visual completion %, streak, milestones | Feels like a void with no payoff, quits early | **Must-have** |
| Feel socially validated | Ongoing | Light standing/achievement signal | Nice-to-have — not essential to core loop | **Nice-to-have** |
| Compare with peers/leaderboard | Ongoing | Cohort ranking | Not in brief; risks discouraging strugglers | **Future / optional** |

---

## 8. Competitive Landscape & Gaps

Real, verifiable adjacent products/patterns (not fabricated):
- **`#100DaysOfCode` (manual/community, global):** proves the mechanic; has no dedicated product UI at all — pure self-discipline + GitHub + social platform.[^1][^2]
- **Duolingo (indirect competitor for the *streak mechanic pattern*, different domain):** industry-standard reference for streak UI, streak-freeze, and loss-aversion-safe recovery design. Referenced here as a **pattern source**, not a direct competitor — I'm not claiming Duolingo competes with ABTalks.
- **GitHub's own contribution graph:** the direct visual language most of this audience already recognizes for "consistency, visualized" (the green squares heatmap) — a UX convention worth reusing because the target user already has the mental model for it.

**Gap this redesign should close, grounded in evidence above, not invented:** every sourced firsthand account of `#100DaysOfCode` mentions the *logging/posting step*, not the coding, as the point of fatigue and dropout.[^3][^4] Most raw implementations of this mechanic (manual logs, spreadsheets, personal READMEs) have **zero designed recovery UX for a missed day** — this is the single clearest, evidence-backed differentiation opportunity available in this exercise, and it's used as the "one thoughtful idea" required by the brief (see Section 12).

---

## 9. Industry Best Practices Applied

| Pattern | Standard / Improvement / Optional | Source basis |
|---|---|---|
| Streak counter with visible current + longest streak | Industry standard (Duolingo, GitHub, Snapchat) | Widely recognized UX convention |
| One free "streak freeze" per some interval, used proactively or automatically on a miss | Recommended improvement (not in brief; directly closes the evidenced dropout gap) | Duolingo-style pattern + evidenced dropout cause above |
| Contribution-heatmap-style progress visualization | Industry standard for this exact audience | GitHub convention, audience already fluent in it |
| Two-field proof-of-work submission (URL + URL), inline validation, single confirmation state | Recommended improvement over "wall of form fields" | General form-UX best practice; matches evidenced friction point |
| Empty/first-run states designed explicitly (no streak, no history) | Industry standard for any habit-tracking product | Standard SaaS/consumer UX practice |
| Mobile-first layout, thumb-zone primary actions, minimum 44px tap targets | Industry standard (WCAG 2.2 + platform HIG guidance) | Accessibility/mobile HIG convention |

---

## 10. Functional Requirements

### Core (required to satisfy the brief)
- `/` — value prop, trust signals, track preview, clear "what 60 days looks like," primary CTA.
- `/dashboard` — current streak, today's task, progress bar/heatmap, completion %, standing/achievement, empty/first-day and missed-day states.
- `/day/N` — task description, deliverable expectations, GitHub URL field, LinkedIn URL field, submit + confirmation, past/future-day states.

### Supporting (needed for the three screens to feel like a real product, still buildable with mock data)
- A believable mock data model (student, track, day tasks × 60, submissions, streak state) — detailed in Section 17.
- Deterministic streak/completion calculation logic, driven off mock data, not hardcoded numbers on each screen.
- Explicit empty/edge states as first-class designs, not afterthoughts (Section 13).

### Explicitly out of scope (per brief) — not built, not stubbed with fake auth flows
Authentication, real accounts, production database, recruiter dashboard, admin panel.

### Not applicable at all to this exercise
Payments, notifications/email infra, background jobs/queues, multi-tenant permissions, audit logging for compliance, SOC2/PCI — none of these have a legitimate role in a 3-screen, no-auth, mock-data build, and adding them would be scope-inflation, not rigor.

---

## 11. Edge-Case Discovery (the brief explicitly requires these three, expanded honestly)

| Edge case | Design response |
|---|---|
| **First day, no streak yet** | Dashboard shows a "Day 0 → Day 1" onboarding state: no heatmap history, an explicit "Your streak starts today" framing instead of a broken/empty chart. Never show "streak: 0" as if it were a failure state — Day 1 is a beginning, not a deficit. |
| **A missed day** | This is the product's one required "thoughtful idea": a **Streak Save** mechanic. If a day is missed, the dashboard doesn't zero the streak silently or dramatically punish — it shows "Day 12 missed — use a Streak Save to keep your progress, or continue fresh from today," with one Streak Save available per cohort period (mock-data-driven, e.g., 1 per 15 days). This directly answers the evidenced real-world dropout cause (documentation/logging fatigue) rather than punishing effort that *did* happen. |
| **Empty profile** | No name, no track picked, no submissions yet → dashboard renders a clear "Pick your track to begin" state rather than blank/broken UI; this is distinct from the Day-1-with-track state above. |
| Viewing a future day (`/day/45` before reaching it) | Locked/preview state — task title visible for motivation, submission disabled, clear "unlocks on Day 45" messaging. |
| Viewing a past completed day | Read-only, shows the submitted links, no re-submission prompt. |
| Submitting an invalid/malformed URL | Inline validation before "submit," not a silent failure. |
| Re-submitting the same day | Treated as an edit, not a duplicate — last submission wins (documented explicitly in the mock data contract). |
| Very long streak / 60/60 completion | A distinct "challenge complete" dashboard state, not the same as "in progress," even though a full certificate/completion flow is out of scope for these three screens. |

---

## 12. Security & Privacy

Because there is no auth, no real accounts, and no production database, most of the standard checklist (session management, encryption at rest, RBAC, audit logging, secrets management) is **not applicable to this build** — asserting otherwise would be theater, not rigor. What *is* legitimately relevant even in a mocked build:

- **Client-side input validation** on the GitHub/LinkedIn URL fields (basic URL shape + domain check) — good practice regardless of backend maturity, and prevents obviously broken/garbage submissions in the demo data.
- **No real personal data collection** — mock data should use clearly fictional names/emails, not scraped or real student data, avoiding any accidental PII handling even in a prototype.
- **XSS hygiene** if user-entered text (e.g., a submission note) is rendered back — standard escaping, relevant the moment any freeform text field exists, even client-only.

No claim is made that GDPR, DPDP (India's Digital Personal Data Protection Act), CCPA, or sector-specific regulation applies here in any binding way — this is a prototype with fictional data and no real user accounts. **If this became a real product handling real student data in India**, India's DPDP Act 2023 would be the relevant framework to review with counsel; that's flagged as a future consideration, not a current obligation. `[FLAG FOR FUTURE, NOT CURRENT]`

---

## 13. Legal & Regulatory

Not meaningfully applicable at this build stage (no real users, no data collection, no payments, no jur-crossing data flows). The only forward-looking flag worth recording: if ABTalks later becomes a real product for Indian students, **India's DPDP Act 2023** (personal data processing) and standard **consumer-facing accessibility expectations** would need a real legal review — this is explicitly not a substitute for that review.

---

## 14. Technical Requirements

- **Frontend-only architecture is sufficient and correct** for this build — three routes, mocked JSON, client-side state.
- **Data requirement:** one structured mock dataset covering: student profile, selected track, 60-day task list per track, per-day submission records, computed streak/progress state.
- **Routing requirement:** must literally resolve `/`, `/dashboard`, `/day/12` (and ideally `/day/:n` generally) at 390px, since the brief states routes will be opened directly and screenshotted — server-side or static routing must not 404 on direct navigation to `/day/12`.
- **No backend, DB, auth, payments, email, or real-time requirement** — all explicitly out of scope.

---

## 15. Architecture Recommendation

**Simplest architecture that satisfies the requirements:** a single static/client-rendered frontend app with a local mock JSON data file, deployed as a static site.

- **Style:** Client-side rendered SPA with file-based routing (or a lightweight static-site framework) — not microservices, not a server, not a database. Any of those would be unjustified complexity for a 3-screen, no-auth, mock-data brief.
- **Components:** Route layer (3 pages) → shared layout/nav → a small "challenge engine" module (pure functions: `getStreak()`, `getTodayTask()`, `getProgress()`, `getMissedDays()`) operating over the mock JSON → presentational components (Streak badge, Progress heatmap, Task card, Submission form).
- **Data flow:** Mock JSON → loaded at build/runtime → challenge-engine functions derive all displayed state → components render derived state. This keeps the mock data swappable for a real API later without touching component logic — the correct hedge against the "no real backend yet" constraint.
- **Auth boundary:** none in this build; the data model should nonetheless assume a `studentId` field so a real auth layer could be added later without a data-model rewrite. `[DESIGN DECISION, forward-compatible, not scope creep — no auth code is written]`

---

## 16. Technology Recommendations

| Layer | Option A — Recommended | Option B — Alternative | Trade-off |
|---|---|---|---|
| Framework | Next.js (App Router, static export) | Vite + React Router | Next.js gives clean file-based routing that maps 1:1 to `/`, `/dashboard`, `/day/[id]`, and painless static deployment (Vercel) matching the "repository + live URL" submission requirement. Vite is lighter but requires manual route config for the same result — no meaningful benefit here. |
| Styling | Tailwind CSS | CSS Modules | Tailwind is fastest for mobile-first breakpoint work (390px-first, `sm:`/`md:` upscaling) and easiest to keep visually consistent across 3 screens quickly. |
| Mock data | Local JSON + typed accessor functions | A tiny local JSON-server/mock API | Local JSON is sufficient and avoids inventing a fake network layer the brief doesn't ask for; typed accessors keep the "challenge engine" logic testable and swappable later. |
| Hosting | Vercel | Netlify | Either is fine; Vercel has the lowest-friction static Next.js deploy for a solo submission. |
| Testing | Skip formal test suite; rely on manual QA of edge states | Minimal component tests (Vitest) if time allows | For a 3-screen prototype with a hard deadline, hand-verifying the explicitly required edge states (first day, missed day, empty profile) is proportionate; a full test harness would be over-engineering for this artifact's actual purpose (visual/UX review at 390px). |

---

## 17. UX/UI Research & Design Principles

**Conventions the target user already knows and this design should reuse, not reinvent:**
- GitHub's green contribution heatmap → reused for the progress visualization, since this exact audience already has that mental model from their own GitHub profiles.
- Duolingo-style streak flame/counter + freeze mechanic → reused for the streak component and the missed-day recovery flow.
- Standard mobile form patterns (label above field, inline validation, sticky bottom submit button in thumb reach) for the Day screen's proof-of-work form.

**Screen-by-screen intent:**

**`/` (Landing):**
- Above the fold at 390px: one-sentence value prop ("Build daily. Get seen. 60 days."), the core mechanic in 3 short beats (pick a track → build daily → prove it), and a single primary CTA.
- Trust signals appropriate to a cold, never-heard-of-us visitor: what the 60 days concretely produces (a public GitHub history + LinkedIn presence), not vague "join a community" language.
- No login wall — CTA leads straight into the (mocked) dashboard experience, consistent with "no auth in scope."

**`/dashboard`:**
- Priority order for a tired student scanning fast: **Today's task** (top, always visible, one tap to `/day/N`) → **streak** (emotional hook) → **progress/completion** (payoff) → **standing/achievements** (lowest priority, bottom).
- Must render correctly in all three brief-mandated states: first day (no streak), missed day (recovery prompt), and empty profile (track-selection prompt) — these are distinct states, not one generic "empty" screen.

**`/day/12`:**
- Task content first (read → understand what to build), submission form second, with the two link fields visibly distinct (GitHub vs LinkedIn) and a single clear success confirmation — minimizing the exact friction point evidenced in Section 4/8 as the real-world dropout cause.

---

## 18. Accessibility

**Target:** WCAG 2.2 AA, reasonable and achievable for a 3-screen static build, and appropriate even though this is a prototype — accessibility isn't gated on scale.
- Color contrast ≥ 4.5:1 for body text, especially given a likely dark/night-friendly theme (relevant given the brief's explicit "late at night" usage context).
- All interactive elements (CTA, submit button, track picker) keyboard-reachable and screen-reader labeled, even though the target device is mobile — many mobile screen-reader users (VoiceOver/TalkBack) will still benefit.
- Minimum 44×44px tap targets, respecting the 390px mobile-first mandate.
- Form fields (GitHub URL, LinkedIn URL) with proper `<label>` association and inline error text tied via `aria-describedby`, not color-only error indication.

---

## 19. Performance & Scale

Given a static mock-data prototype, formal scale planning is not the priority — but proportionate performance care matters because judges will load this cold, on mobile:
- Static export / pre-rendering (no server round-trip for mock data) → fast first paint.
- Minimal JS bundle; avoid heavy component libraries for 3 screens.
- Images (if any illustrative graphics are used) sized/compressed for mobile.
No caching layers, CDNs beyond default static hosting, pagination, or horizontal scaling are justified at this scope — recommending them would be over-engineering for an artifact this size.

---

## 20. Reliability & Failure Model

| Failure | Impact | Likelihood | Detection | Recovery |
|---|---|---|---|---|
| Direct navigation to `/day/12` 404s (routing misconfig) | Judges can't see a required screen — critical, since the brief screenshots routes directly | Medium if routing isn't tested pre-submission | Manual pre-submission check of all 3 routes cold | Fix static routing config before submission |
| Mock JSON malformed/missing a field a component expects | Blank/broken screen for one state | Low-medium | Manual QA of each of the 3 required edge states | Defensive fallback rendering (empty-state UI) rather than a crash |
| Deployment build fails silently on push | Live URL stale or broken | Low | Check live URL after each deploy | Redeploy, verify routes again |

Formal incident-response/monitoring/on-call processes are not applicable at this scale — noted rather than fabricated.

---

## 21. Observability & Analytics

Not applicable in any real sense for a static, mock-data, no-backend prototype with no real users — no production traffic exists to observe. If this graduated to a real product, the honest next step would be basic client analytics (page views, task-completion funnel, submission drop-off by day) to directly validate the dropout-friction hypothesis in Section 4/8 — flagged as a future consideration, not built now.

---

## 22. Monetization

Not applicable — explicitly out of scope, and inventing a pricing model for a prototype with no accounts, no payments, and no real users would be pure fabrication.

---

## 23. MVP / V1 / Future Scope

**MVP (this exercise's actual deliverable):**
`/`, `/dashboard`, `/day/N` with mock data, all required edge states (first day, missed day, empty profile), plus the Streak Save mechanic as the required "thoughtful idea." Everything else below is explicitly future, not part of this build.

**V1 (if this became a real, small product):** real auth, a real backend/database replacing the mock JSON (same data shape, so the migration is mechanical), real GitHub/LinkedIn link validation (e.g., checking the URL resolves), track-selection flow, basic analytics on the drop-off hypothesis.

**V2+ (speculative, not recommended to build yet):** cohort/social features, leaderboard (with the earlier-flagged risk that leaderboards can discourage strugglers rather than help them), recruiter-facing views, admin/curriculum tooling — all explicitly out of scope per the brief and not justified without validating V1 first.

---

## 24. Risks

| Risk | Category | Severity | Likelihood | Mitigation |
|---|---|---|---|---|
| Routes 404 or don't match `/day/12` exactly at 390px | Technical/submission | High | Medium | Test all three routes cold, on a fresh incognito mobile viewport, before submission |
| Streak Save mechanic reads as "letting students off the hook" rather than thoughtful | Product/UX | Medium | Low-medium | Frame copy around effort preservation ("your work still counts"), not laziness-forgiveness |
| Mock data feels obviously fake, undermining the "trust" goal of the landing page | UX/credibility | Medium | Medium | Use realistic (but fictional) track names, task copy, and student data — avoid placeholder "Lorem ipsum" anywhere visible |
| Over-scoping into backend/auth work not required by the brief | Execution/time | Medium | Medium | Explicitly bounded in Section 10/13/22 above — treat as a hard non-goal |

---

## 25. Key Assumptions

| Assumption | Why it matters | Confidence | How to validate |
|---|---|---|---|
| The audience is primarily CS/engineering college students, not all-majors | Shapes track examples, task copy, tone | Medium — inferred from "GitHub commit + recruiter visibility" framing, not stated outright | Would confirm with the actual ABTalks team/brief owner if this were real |
| Mobile-first, late-night usage is the dominant pattern, not just a design constraint | Drives dark-friendly theme, minimal-friction submission | High — explicitly stated in the brief | N/A — directly stated |
| A missed-day recovery mechanic (Streak Save) is a net-positive addition and not something ABTalks deliberately omitted | Core "thoughtful idea" of this submission | Medium | Would validate with the evaluator's intent/feedback |

---

## 26. Open Questions (prioritized by impact, not exhaustive completeness)

1. **Highest impact:** What does "standing/achievements" concretely mean — a rank, a badge set, a percentile? The brief names it but doesn't define it; this build defines a minimal, honest version (completion milestones: 7/30/60-day badges) rather than inventing a fake leaderboard with fabricated other-student data.
2. What happens at Day 60 completion — is a 4th "completion" screen implied? Treated here as a dashboard *state*, not a new route, since only 3 routes are in the required Route Map.
3. Is GitHub/LinkedIn link validity ever actually checked against real APIs in a future version, or is proof-of-work permanently trust-based? Flagged as a V1 decision, not resolved here.

---

## 27. Recommended Product Blueprint (condensed)

- **Vision:** Make the already-proven `#100DaysOfCode`-style accountability mechanic frictionless and forgiving enough that documentation fatigue — the evidenced real-world dropout cause — stops being the reason students quit.
- **Target users:** Indian college students, mobile-first, self-directed learners.
- **Core problem:** Consistency + visibility, currently unstructured and undesigned.
- **Value proposition:** A guided daily task + effortless dual proof-of-work submission + a public, recruiter-visible streak that doesn't punish one bad night.
- **Primary workflow:** Land → understand offer → dashboard → today's task → submit proof → streak updates → repeat × 60.
- **Data architecture:** `student`, `track`, `day[]` (task per day per track), `submission[]` (per day, GitHub URL + LinkedIn URL + timestamp), derived `streak`/`progress` state — see Section 15.
- **Security model:** Minimal-appropriate for a no-auth prototype (Section 12); forward-compatible data shape for future auth.
- **Testing/deployment:** Manual edge-state QA against the three brief-mandated states + cold-route check at 390px; static deploy to Vercel/Netlify with a public repo.
- **MVP scope:** exactly the three screens, mock data, required edge states, Streak Save idea — nothing more.

---

## 28. Final Recommendation

1. **Should this be built?** Yes — as the scoped 3-screen exercise it is. Not as a company, on the evidence available (no sized market, no validated business model in the brief).
2. **Who for?** Indian college students self-driving a coding practice habit, mobile-first, at night.
3. **First version contains:** the three required screens, a believable mock dataset, all three brief-mandated edge states, and the Streak Save recovery mechanic as the differentiating idea.
4. **Explicitly not built:** auth, real accounts, a database, recruiter dashboard, admin panel, leaderboards, payments, notifications — all correctly out of scope per the brief.
5. **Strongest differentiation opportunity:** the Streak Save / missed-day recovery flow — it's the one addition directly backed by real-world evidence of why these challenges lose participants (documentation/logging fatigue, not coding fatigue), rather than a cosmetic flourish.
6. **Biggest risks:** route/deploy misconfiguration breaking the judged screenshot flow; mock data reading as inauthentic and undermining the landing page's trust goal.
7. **Assumptions to validate first, if this became real:** whether Streak Save actually improves completion rates (only testable with real usage data), and what the audience's actual major/background mix is.
8. **Architecture:** static client-rendered frontend, mock JSON, no backend — the simplest architecture that satisfies every stated requirement, per the brief's own explicit exclusions.
9. **Technology:** Next.js + Tailwind, static export, Vercel deploy (Section 16) — chosen for the cleanest fit to file-based routing matching the exact required Route Map, not chosen by default habit.
10. **What would make it genuinely production-grade later (not now):** replacing mock JSON with a real backend using the *same data shape*, real auth, real link verification, and instrumenting the submission funnel to test the Streak Save hypothesis with real dropout data.

---

## 29. Sources

| Source | Type | Supports | Accessed |
|---|---|---|---|
| `#100DaysOfCode` official rules/community (via kallaway/100-days-of-code, GitHub) | Primary — creator's own repo/rules | Existence and mechanics of the daily-code + public-log accountability pattern | 2026-08-08 |
| Afroz Chakure, "How I completed 100 days of Code Challenge?" (LinkedIn Pulse) | Primary participant account | Evidence that LinkedIn posting frequency became a source of fatigue, prompting reduced posting cadence | 2026-08-08 |
| Jessica Greene, "My first #100DaysOfCode" (LinkedIn Pulse) | Primary participant account | Evidence that documentation/logging (not coding) was the resented, frequently-missed part of the challenge | 2026-08-08 |
| AsharibAli, AswinBarath, imjoseangel — `100-days-of-code` GitHub repos | Primary — real participant repos | Confirms GitHub-commit + LinkedIn/social posting as the standard real-world dual proof-of-work pattern this brief's mechanic mirrors | 2026-08-08 |

**Not sourced / explicitly not claimed as fact:** any market-size figure, any named direct competitor to "ABTalks" specifically, any regulatory obligation currently applying to this prototype, any monetization/pricing data. These were deliberately omitted rather than invented, per the "no fabricated research" requirement.

[^1]: kallaway/100-days-of-code, GitHub — official challenge rules and template.
[^2]: AsharibAli/100-days-of-code, GitHub — community scale example (5k+ participants cited by the repo author).
[^3]: Afroz Chakure, LinkedIn Pulse — describes shifting from daily to batched LinkedIn posting due to fatigue.
[^4]: Jessica Greene, LinkedIn Pulse — describes resenting documentation time relative to coding time, and forgetting to log/tweet.
[^5]: kallaway/100-days-of-code and imjoseangel/100-days-of-code, GitHub — manual, self-organized log format with no dedicated tracking product.
