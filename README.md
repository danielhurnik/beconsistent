# BeConsistent

A personal, mobile-first workout PWA. You train 3× a week, with booking for GYM28. The app tells you what to do, how to do it and how much, then starts the rest timer. Everything in the app is in Czech.

No build step, no framework, no backend. It's plain static files.

## What's inside

| | |
|---|---|
| **Plans** | Two plans, switched in Nastavení → Tréninkový plán. Weights, history and XP are shared; swaps and the day order are kept per plan.<br>**Můj gym** (default) is for a small gym without leg machines, one body area per day:<br>**A – Horní tělo:** barbell bench press, lat pulldown, OHP, chest-supported row, machine lateral raises 4×, face pull, EZ curl ⇄ rope pushdown, 15 min incline walk<br>**B – Core & spodní záda:** barbell RDL, incline DB press, superman, cable crunch, Pallof press, lying leg raise ⇄ side plank, 20 min intervals<br>**C – Nohy:** back squat, hip thrust, Bulgarian split squat, dumbbell RDL, heel-elevated goblet squat, single-leg calf raises 4×, 10 min easy cardio<br>The warm-up is 5 min, so every session including cardio fits a 90 min booking. The home screen adds up weekly cardio against a 150 min goal. |
| **Dylanův režim** | The original full-body plan for a gym with all the machines. Based on a Dylan Blanco–inspired upper/lower routine (5 lifting days + LISS), condensed into 3 full-body days for a beginner:<br>**A – Šířka & síla:** back squat, incline DB press, lat pulldown, standing OHP, lateral raises 4×, incline curl ⇄ overhead triceps (superset)<br>**B – Zadní řetězec & detail:** RDL, flat DB bench, chest-supported row, hamstring curl, hammer curl ⇄ rope pushdown (superset), cable crunch, calf raises 4×<br>**C – Nohy & V-taper:** leg press, Bulgarian split squat, pull-ups, seated cable row, lateral raises 4×, leg extension, hanging leg raise ⇄ plank (superset)<br>Every session ends with 10–15 min of incline walking (LISS). On off days the home screen suggests a 30–45 min walk that you can log for XP. |
| **Phases** | Wk 1–2 Aklimatizace (fewer sets, higher reps, 3–4 reps in reserve) → 3–6 Základní výcvik (beginner rep ranges) → **7–10 Těžké týdny** (Dylan's rep ranges: squat 4×5–7, presses 6–8, laterals 15–20…) → 11 Ostrý týden → 12 Regenerace (deload −15 %). Then season 2 starts and your weights carry over. |
| **Workout mode** | Warm-up checklist, then one exercise at a time with a Czech name, the English name (tap it for a video), the equipment it needs, steps and cues. Supersets alternate automatically, with no rest between the pair. Tap **Série hotová** to start the rest timer, which beeps, vibrates and keeps the screen awake. After the last set, rate it (Lehké / Akorát / Těžké), tap **OK**, a 90 s transition timer runs, and you're on the next exercise. Cooldown at the end. |
| **Swap an exercise** | Machine missing or taken? Tap **Vyměnit** and pick one of 2–4 alternatives (goblet squat, Smith, machine, cable, bodyweight…). Each alternative has its own steps, video and progression. **Pamatovat si to** keeps the swap for future workouts; you can also swap or revert any exercise in Plán. Sets already done stay logged under the original exercise. |
| **Gym equipment** | Nastavení → Vybavení posilovny (or **Váhy v gymu** during a workout): dumbbell steps up to / above 10 kg and the heaviest one, bar and EZ bar weight, smallest plate, machine stack step. Targets, ± buttons and progression only use weights that exist. Pick a different weight than planned and the reps are recalculated to the same effort (1RM estimate), with a one-tap **Zpět** to the plan. |
| **Auto-progression** | Double progression. Hit the top of the rep range on every set → weight goes up next time. Miss the bottom of the range twice → weight drops 10 % and you build back up. Always moves to the next weight your gym actually has; choosing a heavier weight than planned and missing reps doesn't count as a fail. |
| **Motivation** | Ranks (Rekrut → Legenda), XP, a 3/3-week streak, PR detection and ~45 tips ("you'll still be climbing stairs without a railing at 60…"). |
| **Progress** | Weekly chart as volume (kg × reps over all done sets; dumbbells ×2, per-side exercises ×2, bodyweight not counted) or as number of sets, with a **Jak se to počítá?** breakdown per exercise for the selected week. Body-weight log, working weight and trend per exercise (including alternatives), session history. |
| **GYM28 booking** | Next slot on the home screen. **Rezervovat** copies the slot (day, date and your usual time from Nastavení) and opens gym28.cz. Tick a slot when you've booked it: a sheet asks for the actual time (if you got a different one than usual), the door code, and adds the session to your calendar with reminders (default: 7:00 that morning and 1 hour before, with the code). Bookings on other days than Mon/Wed/Fri can be added in Plán → Termíny. **Připomínat mi rezervaci** adds weekly calendar reminders to book ahead (default 2 days before each training day at 20:00), because people book early. Calendar files are built in the app (`js/ics.js`), so it works on any static host and offline. |
| **Spotify** | Logs in with PKCE (no server). Shows what's playing during the workout, saves what you listened to with each session, and creates a playlist (top 50 or everything) in one tap. |
| **Look & navigation** | 3 tabs (Dnes · Plán · Pokrok) in a floating bar, with settings behind the button in the top right. Music lives in Pokrok → Hudba. Monochrome by default; Nastavení → Vzhled switches theme (auto/dark/light) and accent (Mono, Modrá, Mátová, Fialová, Růžová). |
| **Touch gestures** | Hold ± to change kg/reps quickly (speeds up). Swipe sideways on the exercise header for the next/previous exercise, on the home card to switch day, on Plán/Pokrok to switch tabs. Swipe from the left edge to go back. Pull a sheet down by its handle to close it. Drag ⋮⋮ in the exercise list to reorder (supersets stay paired). Long-press a set, a history entry or a booking slot for a quick-action menu. Haptics on Android and iOS 18+. |
| **Storage** | Always saved locally (works offline). Optional free cloud backup and sync through **Supabase**. JSON export/import, plus copy/paste of the whole backup through the clipboard (works from the home-screen app and for moving to a new URL). |

## Hosting on GitHub Pages (free, no deploy limit)

The app is plain static files with relative paths, so GitHub Pages serves it as is (`.nojekyll` turns off Jekyll).

1. The repo has to be **public** (Pages on private repos needs GitHub Pro).
2. GitHub → repo **Settings → Pages** → *Build and deployment*: Source **Deploy from a branch**, pick `main` and folder **/ (root)**, Save.
3. After a minute the app is at `https://<user>.github.io/beconsistent/`. Every push to that branch redeploys it.
4. Spotify: change the Redirect URI to the new URL (with the trailing slash).
5. Data lives per address. On the old address: Nastavení → **Zkopírovat zálohu do schránky**; on the new one: **Vložit zálohu ze schránky** (or use the same Supabase sync code).

GitHub Pages can't set custom headers and caches files for 10 minutes; the service worker always revalidates (`cache: 'no-cache'`), so new versions still show up right away.

## Hosting on Netlify (free)

The repo has a `netlify.toml`, so Netlify needs no setup.

**Option A: connect the repo (auto-deploys on every push)**
1. [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project → GitHub** → pick `beconsistent`.
2. Leave every field as it is. `netlify.toml` already sets: no build command, publish directory `.`.
3. **Deploy**. You get a URL like `https://something.netlify.app`. Rename it under *Site configuration → Change site name*, e.g. `my-beconsistent.netlify.app`.

**Option B: drag and drop**
Download the repo as a ZIP, unzip it, and drop the folder onto [app.netlify.com/drop](https://app.netlify.com/drop).

**What `netlify.toml` does**
- `sw.js`, the JS/CSS and the manifest are served with `no-cache`, so a new deploy shows up immediately. The service worker is network-first and falls back to cache offline or on weak signal, so the app still works in the gym without signal.
- `/index.html` redirects to `/`, so there's one exact URL for the Spotify Redirect URI.
- Basic security headers.

**After the first deploy**
1. Open the Netlify URL on your phone:
   - **Android/Chrome**: menu → *Install app*
   - **iPhone/Safari**: Share → *Add to Home Screen*
2. In the Spotify dashboard, set the Redirect URI to `https://<your-site>.netlify.app/`, with the trailing slash.
3. If you rename the site later, update the Spotify Redirect URI too. Data stored on the phone is tied to the URL, so either use the cloud sync or do Export/Import in Nastavení first.

## Cloud sync with Supabase (optional, free)

1. Create a project at [supabase.com](https://supabase.com) (free tier).
2. In the SQL Editor, run:
   ```sql
   create table gym_state (
     id text primary key,
     data jsonb not null,
     updated_at timestamptz default now()
   );
   alter table gym_state enable row level security;
   create policy "own row" on gym_state for all to anon using (true) with check (true);
   ```
3. Go to Project Settings → API and copy the **Project URL** and the **anon / publishable key**.
4. In the app, open **Nastavení → Cloud záloha**, paste them, and make up a long **sync code**. Use the same code on every device.

All your data lives in one JSON row. Free Supabase projects pause after about a week with no activity. Training 3× a week keeps yours awake, and if it does pause, one click in the dashboard restores it.

## Spotify (optional)

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) → **Create app**.
2. Set the **Redirect URI** to your Netlify URL exactly, e.g. `https://my-beconsistent.netlify.app/`. The app shows this value in Nastavení → Spotify.
3. Tick **Web API**, save, and copy the **Client ID** into Nastavení → Spotify.
4. Tap **Připojit Spotify**.

Two limits to know about: Spotify's development mode may require the app owner to have Premium, and `recently-played` only returns the last 50 tracks. The app pulls them right when you finish a workout, so that's plenty for a 90-minute session.

## Local dev

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

To test Spotify locally, use `http://127.0.0.1:8000/` as the redirect URI. Spotify no longer accepts `localhost`.

## Files

```
index.html             app shell
css/styles.css         mobile-first styles (dark + light)
js/program.js          exercises (Czech) + alternatives, days A/B/C, season phases
js/app.js              views, workout flow, progression, charts, booking
js/store.js            localStorage + Supabase sync
js/spotify.js          PKCE auth, now playing, recently played, playlists
js/tips.js             motivation tips + ranks
js/gestures.js         hold-repeat, long-press, swipe, edge-back, sheet drag, reorder, haptics
js/ics.js              calendar files (.ics) with reminders
sw.js                  offline cache
manifest.webmanifest   PWA manifest
netlify.toml           Netlify config (no build, headers, redirect)
.nojekyll              GitHub Pages: serve files as they are
```

> Health note: the weights are starting suggestions. Pick a load where the last rep still feels like you have 2–4 left. Pain (not effort) means stop.
