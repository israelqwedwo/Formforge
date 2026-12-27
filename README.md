# FormForge

**Build strength with intent.**

FormForge is a mobile-first fitness training app built with React, TypeScript, Vite and Supabase. It focuses on practical, progressive bodyweight training with clear coaching, guided sessions and measurable consistency.

## Product experience

- Welcome and onboarding flow for training goal, experience level, weekly schedule, session length and equipment preference.
- Four-week training programme with a weekly schedule adapted to the member's available days.
- Experience-aware training prescriptions and goal-aware recovery periods.
- Workout discovery, search, experience filters and saved sessions.
- Full-screen guided workout player with session timer, set tracking, rest periods and completion celebrations.
- Spoken warm-up, exercise setup, common-mistake, correction, timed-set and cool-down cues.
- Animated exercise demonstrations with multi-source retry and a clear fallback state when a remote asset cannot be reached.
- Automatic workout soundtrack, volume control and support for a member's own audio file.
- Progress summary, workout history and profile management.
- Supabase authentication, profile persistence and workout progress sync, with local guest progress support.

## Stack

- React 18 + TypeScript
- Vite
- Supabase Auth and PostgreSQL
- Lucide icons
- CSS design system with responsive mobile-first layouts

## Development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Exercise media and music

- Exercise demonstrations: [Open Exercises Dataset](https://github.com/laurentwu/open-exercises-dataset) by Laurent Wu, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). FormForge adapts the exercise-to-animation mapping.
- Primary soundtrack: “Joyfully” by MintoDog, sourced from [OpenGameArt](https://opengameart.org/content/joyfully), under CC0 1.0. FormForge uses the seamless loop.
- Backup soundtrack: “Diamond Race” by iamoneabe, from [OpenGameArt](https://opengameart.org/content/diamond-race), under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- Legacy still exercise illustrations retain their RepDB attribution in the app.

See [CREDITS.md](./CREDITS.md) for asset details.

## Product principles

1. Coaching should be useful, brief and encouraging — never a wall of spoken text.
2. Exercise demonstrations should be reliable, correctly matched and credited.
3. Progression should respect a member's experience and stated goal.
4. Training data should be saved and understandable.
5. The core training experience should remain usable without a paid subscription.
