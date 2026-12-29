import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { BookOpen, Activity, ArrowRight, Bookmark, Camera, Check, CalendarDays, ChevronLeft, Clock3, Dumbbell, Eye, EyeOff, Flame, Home, LockKeyhole, LogOut, Ruler, Scale, Search, Sparkles, Target, TrendingUp, UserRound, Volume2, VolumeX } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

const days = [
  { name: 'Upper body strength', focus: 'Chest · Triceps', minutes: 30, items: ['Push-ups', 'Pike push-ups', 'Close-grip push-ups', 'Forearm plank'] },
  { name: 'Back & biceps', focus: 'Upper back · Arms', minutes: 25, items: ['Prone flutter kicks', 'Superman hold', 'Prone Y-T-W raises', 'Bird dog'] },
  { name: 'Legs & core', focus: 'Quads · Glutes · Abs', minutes: 30, items: ['Bodyweight squats', 'Reverse lunges', 'Glute bridges', 'Dead bug'] },
  { name: 'Shoulders & arms', focus: 'Delts · Triceps · Core', minutes: 25, items: ['Pike push-ups', 'Diamond push-ups', 'Plank shoulder taps', 'Arm circles'] },
  { name: 'Full body conditioning', focus: 'Total body', minutes: 30, items: ['Tempo squats', 'Push-ups', 'Mountain climbers', 'Glute bridges'] },
];

const exercisePhotos: Record<string, string> = {};

// Reuse the exact five session images already used by Discover; no new photo sources.
const trainingHeroPhotos = [
  'photo-1597347409198-f190c008a3bd',
  'photo-1517836357463-d25dfeac3438',
  'photo-1571019613454-1cb2f99b2d8b',
  'photo-1583454110551-21f2fa2afe61',
  'photo-1518611012118-696072aa579a',
];

function exerciseIcon(name: string): string {
  if (/push|pike|diamond/i.test(name)) return '💪';
  if (/plank/i.test(name)) return '🧱';
  if (/squat|lunge|glute|mountain climber/i.test(name)) return '🦵';
  if (/bird dog|dead bug|flutter|superman|y-t-w/i.test(name)) return '🐦';
  if (/arm circle/i.test(name)) return '🔄';
  return '⚡';
}

const exerciseTechnique: Record<string, { setup: string; breathe: string; watch: string }> = {
  'Push-ups': { setup: 'Start in a high plank with hands just wider than shoulders. Brace your abdomen and keep your head, hips and heels aligned.', breathe: 'Inhale as you lower; exhale as you press the floor away.', watch: 'Do not let your hips sag, flare your elbows straight out or shorten every rep to rush.' },
  'Pike push-ups': { setup: 'Begin in a downward-V position with hands shoulder-width apart and hips lifted. Keep your gaze between your feet.', breathe: 'Inhale as your head lowers between your hands; exhale as you press back up.', watch: 'Avoid collapsing through your shoulders or forcing your head to the floor.' },
  'Close-grip push-ups': { setup: 'Set up in a high plank with hands slightly narrower than shoulder-width, wrists comfortable and torso braced.', breathe: 'Inhale on the way down; exhale as you push up.', watch: 'Keep elbows tracking diagonally back rather than pinning them painfully to your sides.' },
  'Forearm plank': { setup: 'Place elbows under shoulders, forearms on the floor and legs extended. Gently brace your abdomen and glutes.', breathe: 'Keep breathing slowly and continuously; do not hold your breath.', watch: 'Stop the hold when your lower back begins to sag or your hips rise to compensate.' },
  'Prone flutter kicks': { setup: 'Lie face down with your forehead resting on your hands. Lengthen both legs behind you and gently brace your abdomen.', breathe: 'Breathe steadily as you alternate small leg lifts from the hips.', watch: 'Avoid kicking high or bending your knees; keep the movement small and controlled.' },
  'Superman hold': { setup: 'Lie face down with arms extended. Gently lift opposite or both arms and legs only as high as you can control.', breathe: 'Exhale gently as you lift; keep breathing during the hold.', watch: 'Avoid jerking upward or trying to lift as high as possible.' },
  'Prone Y-T-W raises': { setup: 'Lie face down with your forehead lightly supported. Reach your arms into a Y, thumbs pointing up, and keep your ribs grounded.', breathe: 'Exhale gently as you lift each arm shape; inhale as you lower with control.', watch: 'Do not lift your chin or arch your lower back to raise your arms higher.' },
  'Bird dog': { setup: 'Start on hands and knees with wrists under shoulders and knees under hips. Brace gently before reaching.', breathe: 'Exhale as opposite arm and leg extend; inhale as you return.', watch: 'Keep hips level; avoid twisting, arching your back or rushing the reach.' },
  'Bodyweight squats': { setup: 'Stand about hip-to-shoulder width with toes turned out slightly. Sit hips down and back while keeping feet grounded.', breathe: 'Inhale as you lower; exhale as you stand tall.', watch: 'Keep knees tracking in line with toes and use a depth you can control without heels lifting.' },
  'Reverse lunges': { setup: 'Stand tall, step one foot back and lower both knees only as far as comfortable. Keep the front foot planted.', breathe: 'Inhale as you step back and lower; exhale as you drive back to standing.', watch: 'Avoid wobbling through the front knee or pushing off the back foot aggressively.' },
  'Glute bridges': { setup: 'Lie on your back with knees bent and feet flat about hip-width apart. Brace gently before lifting your hips.', breathe: 'Exhale as you lift; inhale as you lower with control.', watch: 'Finish by squeezing glutes, not by arching your lower back.' },
  'Dead bug': { setup: 'Lie on your back with arms raised and knees bent over hips. Keep your ribs down and lower back gently supported.', breathe: 'Exhale as opposite arm and leg extend; inhale as they return.', watch: 'Shorten the reach if your lower back lifts away from the floor.' },
  'Diamond push-ups': { setup: 'Use a comfortable close hand position beneath your chest, or widen the hands if wrists or shoulders feel strained.', breathe: 'Inhale as you lower; exhale as you press up.', watch: 'Do not force a diamond shape or allow elbows and wrists to become painful.' },
  'Plank shoulder taps': { setup: 'Start in a high plank with feet wider than hips for stability. Brace your trunk before lifting a hand.', breathe: 'Keep a steady breath as you alternate taps.', watch: 'Minimise hip rocking; widen your feet or use a knee-supported plank if needed.' },
  'Arm circles': { setup: 'Stand tall with arms extended out to the sides at a comfortable height. Begin with small circles.', breathe: 'Breathe normally and reverse direction halfway through.', watch: 'Keep shoulders relaxed and reduce the circle size if you feel pinching.' },
  'Tempo squats': { setup: 'Use your regular squat stance. Lower over a controlled three-count, pause briefly, then stand smoothly.', breathe: 'Inhale during the slow descent; exhale as you stand.', watch: 'Do not bounce at the bottom or sacrifice knee and foot alignment to move slowly.' },
  'Mountain climbers': { setup: 'Start in a strong high plank with shoulders over wrists and feet hip-width apart.', breathe: 'Breathe rhythmically; exhale naturally as each knee drives forward.', watch: 'Keep hips from bouncing high. Slow down or step knees in one at a time to maintain control.' },
};

const localKey = 'formforge-completed-v2';
const programSlug = 'formforge-four-week-bodyweight';
const exerciseKey = (name: string) => name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function weeklyPrescription(target: string, weekNumber: number): string {
  const bump = Math.min(weekNumber - 1, 2);
  const range = target.match(/(\d+)[–-](\d+)( reps| sec)/);
  if (range) return `${Number(range[1]) + bump}–${Number(range[2]) + bump * (range[3] === ' sec' ? 5 : 2)}${range[3]}`;
  const eachSide = target.match(/(\d+) each side/);
  if (eachSide) return `${Number(eachSide[1]) + bump} each side`;
  return target;
}
const progressKey = (weekIndex: number, dayIndex: number, name: string) => `${weekIndex}:${dayIndex}:${exerciseKey(name)}`;

const exerciseGuides: Record<string, { target: string; coaching: string; easier: string }> = {
  'Push-ups': { target: '3 sets · 8–12 reps', coaching: 'Keep body straight. Lower with control, press floor away.', easier: 'Place your hands on a sturdy raised surface or lower your knees.' },
  'Pike push-ups': { target: '3 sets · 6–10 reps', coaching: 'Keep hips high, bend your elbows and lower the crown of your head towards the floor.', easier: 'Shorten the range of motion and keep your feet wider.' },
  'Close-grip push-ups': { target: '3 sets · 6–10 reps', coaching: 'Keep elbows close to your ribs and brace your midsection throughout.', easier: 'Use an elevated surface or knee-supported position.' },
  'Forearm plank': { target: '3 sets · 20–40 sec', coaching: 'Stack elbows under shoulders, squeeze glutes and avoid letting your lower back sag.', easier: 'Drop to your knees while keeping a straight line from shoulders to knees.' },
  'Prone flutter kicks': { target: '3 sets · 20–30 sec', coaching: 'Keep your legs long and alternate small lifts from the hips without rocking your pelvis.', easier: 'Keep your legs on the floor and practise gentle glute squeezes.' },
  'Superman hold': { target: '3 sets · 15–25 sec', coaching: 'Lift arms and legs gently; keep your neck neutral and avoid forcing your lower back.', easier: 'Lift only your arms or only your legs.' },
  'Prone Y-T-W raises': { target: '3 sets · 8–10 reps', coaching: 'Move slowly through the Y, T and W shapes, lifting only as high as you can without arching your back.', easier: 'Work through one arm shape at a time and keep the lift very small.' },
  'Bird dog': { target: '3 sets · 8 each side', coaching: 'Reach opposite arm and leg long without rotating your hips.', easier: 'Move one limb at a time.' },
  'Bodyweight squats': { target: '3 sets · 10–15 reps', coaching: 'Sit your hips back, keep your heels grounded and track knees over toes.', easier: 'Use a chair or reduce squat depth.' },
  'Reverse lunges': { target: '3 sets · 8 each side', coaching: 'Step back softly, lower under control and keep your front foot planted.', easier: 'Hold a wall for balance and make the step shorter.' },
  'Glute bridges': { target: '3 sets · 12–15 reps', coaching: 'Drive through your heels and squeeze your glutes at the top without arching your back.', easier: 'Use a smaller lift and pause briefly.' },
  'Dead bug': { target: '3 sets · 8 each side', coaching: 'Keep your lower back gently anchored as opposite arm and leg extend.', easier: 'Move only your legs or keep knees bent.' },
  'Diamond push-ups': { target: '3 sets · 6–10 reps', coaching: 'Keep hands close beneath your chest and elbows controlled.', easier: 'Widen your hand position or use an elevated surface.' },
  'Plank shoulder taps': { target: '3 sets · 10 each side', coaching: 'Tap opposite shoulders while resisting hip rotation.', easier: 'Widen your feet or perform from your knees.' },
  'Arm circles': { target: '3 sets · 30 sec', coaching: 'Use small controlled circles, then reverse direction.', easier: 'Make the circles smaller and slower.' },
  'Tempo squats': { target: '3 sets · 8–12 reps', coaching: 'Lower for three seconds, pause briefly, then stand smoothly.', easier: 'Use regular bodyweight squats.' },
  'Mountain climbers': { target: '3 sets · 20–30 sec', coaching: 'Keep shoulders over wrists and alternate knees without bouncing your hips.', easier: 'Slow the pace or step one foot forward at a time.' },
};



const warmupSteps = [
  { title: 'March in place', detail: 'Walk briskly on the spot and let your arms swing.', duration: '60 sec' },
  { title: 'Arm circles', detail: 'Make small circles, then gradually widen them. Reverse direction halfway.', duration: '30 sec' },
  { title: 'Hip hinges', detail: 'Soften your knees and push your hips back, keeping your spine neutral.', duration: '10 reps' },
  { title: 'Easy bodyweight squats', detail: 'Use a comfortable range and a steady pace to prepare your legs.', duration: '10 reps' },
];
const cooldownSteps = [
  { title: 'Easy walk and breathing', detail: 'Walk slowly until your breathing begins to settle.', duration: '60 sec' },
  { title: 'Chest stretch', detail: 'Use a doorway or wall for a gentle chest stretch. Switch sides.', duration: '30 sec each' },
  { title: 'Hip flexor stretch', detail: 'Use a comfortable half-kneeling position and keep your ribs stacked over your hips.', duration: '30 sec each' },
  { title: 'Hamstring stretch', detail: 'Hinge gently at the hips; do not bounce or force the range.', duration: '30 sec each' },
];


type ExerciseVideoSource = { url: string; demo: string };

const workoutVideo = (slug: string, demo: string): ExerciseVideoSource => ({
  url: `https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.2.0/media/video/${slug}.mp4`,
  demo,
});
const secondaryVideo = (path: string, demo: string): ExerciseVideoSource => ({
  url: `https://pub-585d42eb1aa64a67aedf483ec328d3fe.r2.dev/exercise-videos/${path}.mp4`,
  demo,
});

const exerciseVideoLibrary: Record<string, ExerciseVideoSource[]> = {
  'push-ups': [workoutVideo('push-up', 'Push-up'), secondaryVideo('male/push-ups', 'Push-up')],
  'pike-push-ups': [secondaryVideo('male/push-ups', 'Standard push-up · closest available demo')],
  'close-grip-push-ups': [secondaryVideo('male/close-grip-push-ups', 'Close-grip push-up')],
  'diamond-push-ups': [secondaryVideo('male/close-grip-push-ups', 'Close-grip push-up')],
  'forearm-plank': [secondaryVideo('female/front-plank-female', 'Forearm plank')],
  'prone-flutter-kicks': [secondaryVideo('female/lying-scissor-kick-female', 'Flutter / scissor kicks')],
  'superman-hold': [workoutVideo('superman', 'Superman hold')],
  'prone-y-t-w-raises': [secondaryVideo('male/old-school-reverse-extensions', 'Prone back extension · closest available demo')],
  'bird-dog': [secondaryVideo('male/stretching-all-fours-squad-stretch', 'Quadruped position · closest available demo')],
  'bodyweight-squats': [secondaryVideo('male/squat', 'Bodyweight squat')],
  'reverse-lunges': [secondaryVideo('male/dumbbell-lunge', 'Lunge pattern · closest available demo')],
  'glute-bridges': [workoutVideo('bodyweight-glute-bridge', 'Glute bridge'), secondaryVideo('female/hip-raise-bridge', 'Glute bridge')],
  'dead-bug': [secondaryVideo('female/lying-scissor-kick-female', 'Supine core movement · closest available demo')],
  'plank-shoulder-taps': [secondaryVideo('female/front-plank-female', 'Front plank · closest available demo')],
  'tempo-squats': [secondaryVideo('male/squat', 'Bodyweight squat')],
  'hip-hinges': [workoutVideo('good-mornings', 'Bodyweight good morning / hip hinge'), secondaryVideo('male/dumbbell-deadlift', 'Hip hinge pattern')],
  'easy-bodyweight-squats': [secondaryVideo('male/squat', 'Bodyweight squat')],
  'march-in-place': [secondaryVideo('male/jumping-jack', 'Low-impact warm-up alternative')],
  'arm-circles': [secondaryVideo('male/stretching-band-warm-up-shoulder-stretch', 'Shoulder warm-up')],
  'mountain-climbers': [secondaryVideo('male/burpee', 'Bodyweight conditioning · closest available demo')],
};

function MovementAnimation({ name }: { name: string }) {
  const key = exerciseKey(name);
  const videos = exerciseVideoLibrary[key] || [];
  const [sourceIndex, setSourceIndex] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setSourceIndex(0);
    setVideoFailed(false);
  }, [key]);

  const source = videos[sourceIndex];
  return <div className={`guided-motion guided-motion-${key} has-demo-video`} role="group" aria-label={`Video demonstration for ${name}`}>
    <div className="motion-floor" />
    {source && !videoFailed
      ? <video
          className="guided-demo-video"
          src={source.url}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={`${source.demo} video demonstration`}
          onError={() => {
            if (sourceIndex < videos.length - 1) setSourceIndex(index => index + 1);
            else setVideoFailed(true);
          }}
        />
      : <div className="guided-video-unavailable"><strong>{name.toUpperCase()}</strong><span>Video demonstration temporarily unavailable</span></div>}
    <span className="motion-caption">{name.toUpperCase()}</span>
  </div>;
}

async function compressProfilePhoto(file: File): Promise<File> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Image could not be opened.'));
    });
    const maxDimension = 512;
    const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Photo compression is unavailable.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(result => result ? resolve(result) : reject(new Error('Photo compression failed.')), 'image/jpeg', 0.78);
    });
    return new File([blob], 'profile-photo.jpg', { type: 'image/jpeg', lastModified: Date.now() });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function AuthScreen() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [resending, setResending] = useState(false);
  const emailRedirectTo = 'https://formforge-israe-azidors-projects.vercel.app';

  async function resendConfirmation() {
    if (!supabase || !email.trim()) {
      setError('Enter the email address you used to create your account.');
      return;
    }
    setResending(true);
    setError('');
    setMessage('');
    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo },
    });
    setResending(false);
    if (resendError) setError(resendError.message);
    else setMessage('A fresh confirmation email has been requested. Check your inbox and Spam folder.');
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage('');
    setError('');
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() },
            emailRedirectTo,
          },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setMessage('Your account is created. Check your email for the confirmation link, then return here to sign in.');
        } else {
          setMessage('Account created. Your training space is ready.');
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signInError) throw signInError;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="auth-wrap">
    <div className="auth-brand"><span className="brand-mark"><Activity size={19} /></span><span>FORMFORGE</span></div>
    <section className="auth-card">
      <p className="eyebrow">YOUR TRAINING STARTS HERE</p>
      <h1>{mode === 'signup' ? <>Build your<br /><em>stronger self.</em></> : <>Welcome<br /><em>back.</em></>}</h1>
      <p className="auth-intro">Create an account to keep your workouts and progress safe across your devices.</p>
      <form onSubmit={submit}>
        {mode === 'signup' && <label>Your name<input autoComplete="name" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="How should we call you?" maxLength={80} /></label>}
        <label>Email address<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required /></label>
        <label>Password<input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} required /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {message && <p className="auth-message" role="status">{message}</p>}
        {mode === 'signup' && message.toLowerCase().includes('confirmation') && <button type="button" className="text-btn" disabled={resending || busy} onClick={() => void resendConfirmation()}>{resending ? 'Sending…' : 'Resend confirmation email'}</button>}
        <button className="primary wide" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></button>
      </form>
      <p className="auth-switch">{mode === 'signup' ? 'Already have an account?' : 'New to FormForge?'} <button onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(''); setMessage(''); }}>{mode === 'signup' ? 'Sign in' : 'Create an account'}</button></p>
    </section>
    <p className="auth-foot">Your workout history belongs to you. Only your signed-in account can access it.</p>
  </div>;
}


type OnboardingProps = { user: User; onComplete: (metadata: Record<string, unknown>) => void };

function OnboardingScreen({ user, onComplete }: OnboardingProps) {
  const existing = user.user_metadata ?? {};
  const [step, setStep] = useState(0);
  const [name, setName] = useState(String(existing.display_name ?? ''));
  const [goal, setGoal] = useState(String(existing.fitness_goal ?? 'improve_fitness'));
  const [level, setLevel] = useState(String(existing.fitness_level ?? 'beginner'));
  const [daysPerWeek, setDaysPerWeek] = useState(String(existing.training_days_per_week ?? '3'));
  const [sessionLength, setSessionLength] = useState(String(existing.session_length_minutes ?? '30'));
  const [equipment, setEquipment] = useState(String(existing.equipment_preference ?? 'bodyweight'));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const goalOptions = [
    { value: 'improve_fitness', title: 'Improve my fitness', detail: 'Feel fitter, move better and build consistency', icon: Activity },
    { value: 'build_muscle', title: 'Build muscle', detail: 'Develop strength and lean muscle', icon: Dumbbell },
    { value: 'build_strength', title: 'Build strength', detail: 'Get stronger through progressive training', icon: Flame },
    { value: 'lose_weight', title: 'Lose weight', detail: 'Build an active, sustainable routine', icon: TrendingUp },
  ];
  const levels = [
    { value: 'beginner', title: 'Beginner', detail: 'I am new or returning after a break' },
    { value: 'intermediate', title: 'Intermediate', detail: 'I train sometimes and know the basics' },
    { value: 'advanced', title: 'Advanced', detail: 'I train consistently and know my limits' },
  ];
  async function finish() {
    if (!supabase) return;
    setBusy(true); setError('');
    const metadata = {
      display_name: name.trim(), fitness_goal: goal, fitness_level: level,
      training_days_per_week: Number(daysPerWeek), session_length_minutes: Number(sessionLength),
      equipment_preference: equipment, formforge_onboarding_complete: true,
      formforge_onboarding_completed_at: new Date().toISOString(),
    };
    try {
      const { error: updateError } = await supabase.auth.updateUser({ data: metadata });
      if (updateError) throw updateError;
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: user.id, display_name: name.trim(), fitness_goal: goal, fitness_level: level,
        training_days_per_week: Number(daysPerWeek), session_length_minutes: Number(sessionLength),
        equipment_preference: equipment, onboarding_completed_at: metadata.formforge_onboarding_completed_at as string,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });
      if (profileError) throw profileError;
      onComplete(metadata);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not save your preferences. Please try again.');
    } finally { setBusy(false); }
  }
  return <div className="onboarding-shell">
    <header className="onboarding-top"><div className="brand"><span className="brand-mark"><Activity size={19} /></span><span>FORMFORGE</span></div>{step > 0 && step < 5 && <span className="onboarding-count">{step} OF 4</span>}</header>
    {step > 0 && step < 5 && <div className="onboarding-progress" aria-label={'Step ' + step + ' of 4'}><span style={{ width: (step / 4 * 100) + '%' }} /></div>}
    <main className="onboarding-main">
      {step === 0 && <section className="onboarding-welcome"><div className="onboarding-photo"><img src="https://images.unsplash.com/photo-1597347409198-f190c008a3bd?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1400" alt="Athlete preparing for a bodyweight workout"/><div className="onboarding-photo-shade"/><span className="onboarding-photo-label">TRAIN WITH INTENTION</span></div><p className="eyebrow">WELCOME TO FORMFORGE</p><h1>Your strength.<br/><em>Your pace.</em></h1><p className="onboarding-copy">A training space shaped around your goals, your schedule and the progress you make every day.</p><div className="onboarding-points"><span><Check size={15}/> A plan built around you</span><span><Check size={15}/> Clear coaching for every movement</span><span><Check size={15}/> Progress you can actually track</span></div><button className="primary wide" onClick={() => setStep(1)}>Build my starting plan <ArrowRight size={17}/></button><p className="onboarding-footnote">A few quick choices. You can change them any time.</p></section>}
      {step === 1 && <section className="onboarding-panel"><p className="eyebrow">01 / YOUR DIRECTION</p><h1>What are you<br/><em>working towards?</em></h1><p className="onboarding-copy">Choose the outcome that matters most right now. We’ll use it to shape your training experience.</p><div className="onboarding-options">{goalOptions.map(option => { const Icon = option.icon; return <button key={option.value} className={goal === option.value ? 'onboarding-option selected' : 'onboarding-option'} onClick={() => setGoal(option.value)}><span className="onboarding-option-icon"><Icon size={19}/></span><span><b>{option.title}</b><small>{option.detail}</small></span><span className="onboarding-radio">{goal === option.value ? <Check size={14}/> : ''}</span></button>; })}</div></section>}
      {step === 2 && <section className="onboarding-panel"><p className="eyebrow">02 / YOUR EXPERIENCE</p><h1>Where are you<br/><em>starting from?</em></h1><p className="onboarding-copy">There is no wrong answer. This helps us set a sensible starting point.</p><div className="onboarding-options">{levels.map(option => <button key={option.value} className={level === option.value ? 'onboarding-option selected' : 'onboarding-option'} onClick={() => setLevel(option.value)}><span><b>{option.title}</b><small>{option.detail}</small></span><span className="onboarding-radio">{level === option.value ? <Check size={14}/> : ''}</span></button>)}</div></section>}
      {step === 3 && <section className="onboarding-panel"><p className="eyebrow">03 / YOUR ROUTINE</p><h1>Make it fit<br/><em>your life.</em></h1><p className="onboarding-copy">Consistency beats an unrealistic schedule. Choose what feels manageable.</p><div className="onboarding-field"><span><CalendarDays size={17}/> Training days each week</span><div className="onboarding-choice-row">{['2','3','4','5'].map(value => <button key={value} className={daysPerWeek === value ? 'selected' : ''} onClick={() => setDaysPerWeek(value)}>{value}</button>)}</div></div><div className="onboarding-field"><span><Clock3 size={17}/> Time you usually have</span><div className="onboarding-choice-row">{['15','20','30','45'].map(value => <button key={value} className={sessionLength === value ? 'selected' : ''} onClick={() => setSessionLength(value)}>{value}<small>m</small></button>)}</div></div></section>}
      {step === 4 && <section className="onboarding-panel"><p className="eyebrow">04 / YOUR SETUP</p><h1>Train with<br/><em>what you have.</em></h1><p className="onboarding-copy">We’ll keep your starting recommendations practical for your space and equipment.</p><div className="onboarding-options">{[{value:'bodyweight',title:'No equipment',detail:'Bodyweight workouts at home or anywhere'},{value:'basic',title:'A few basics',detail:'For example, a mat, resistance bands or dumbbells'},{value:'gym',title:'Full gym access',detail:'I can use a range of gym equipment'}].map(option => <button key={option.value} className={equipment === option.value ? 'onboarding-option selected' : 'onboarding-option'} onClick={() => setEquipment(option.value)}><span><b>{option.title}</b><small>{option.detail}</small></span><span className="onboarding-radio">{equipment === option.value ? <Check size={14}/> : ''}</span></button>)}</div><label className="onboarding-name">What should we call you?<input value={name} onChange={event => setName(event.target.value)} maxLength={80} placeholder="Your name (optional)" autoComplete="given-name"/></label></section>}
      {step === 5 && <section className="onboarding-ready"><span className="onboarding-ready-icon"><Sparkles size={27}/></span><p className="eyebrow">YOUR FOUNDATION IS SET</p><h1>Ready to<br/><em>get stronger.</em></h1><p className="onboarding-copy">We’ve saved your starting preferences. Your plan can evolve as you do.</p><div className="onboarding-summary"><div><span>PRIMARY GOAL</span><b>{goalOptions.find(item => item.value === goal)?.title}</b></div><div><span>EXPERIENCE</span><b>{level.charAt(0).toUpperCase() + level.slice(1)}</b></div><div><span>WEEKLY ROUTINE</span><b>{daysPerWeek} days · {sessionLength} minutes</b></div><div><span>EQUIPMENT</span><b>{equipment === 'bodyweight' ? 'No equipment' : equipment === 'basic' ? 'A few basics' : 'Full gym access'}</b></div></div>{error && <p className="auth-error" role="alert">{error}</p>}<button className="primary wide" disabled={busy} onClick={() => void finish()}>{busy ? 'Saving your plan…' : 'Enter FormForge'} <ArrowRight size={17}/></button></section>}
      {step > 0 && step < 5 && <div className="onboarding-actions"><button className="onboarding-back" onClick={() => setStep(value => Math.max(0,value-1))}><ChevronLeft size={16}/> Back</button><button className="primary" onClick={() => setStep(value => Math.min(5,value+1))}>Continue <ArrowRight size={16}/></button></div>}
    </main>
    <p className="onboarding-privacy">Your preferences are saved to your account. Optional details can be changed later in your profile.</p>
  </div>;
}


export default function App() {
  const [tab, setTab] = useState<'home' | 'discover' | 'plan' | 'progress' | 'profile'>('home');
  const [discoverQuery, setDiscoverQuery] = useState('');
  const [discoverLevel, setDiscoverLevel] = useState('All');
  const [savedWorkouts, setSavedWorkouts] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('formforge-saved-workouts') || '[]'); } catch { return []; } });
  const [profileName, setProfileName] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const [fitnessGoal, setFitnessGoal] = useState('improve_fitness');
  const [fitnessLevel, setFitnessLevel] = useState('beginner');
  const [trainingDays, setTrainingDays] = useState(3);
  const [sessionLengthMinutes, setSessionLengthMinutes] = useState(30);
  const [equipmentPreference, setEquipmentPreference] = useState('bodyweight');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [avatarPath, setAvatarPath] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState('');
  const [profileSnapshot, setProfileSnapshot] = useState<{ name: string; goal: string; height: string; weight: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [securityMessage, setSecurityMessage] = useState('');
  const [securityError, setSecurityError] = useState('');
  const [day, setDay] = useState(0);
  const [week, setWeek] = useState(1);
  const [workoutStarted, setWorkoutStarted] = useState(false);
  const [playerActive, setPlayerActive] = useState(false);
  const [playerStage, setPlayerStage] = useState<'ready' | 'warmup' | 'exercise' | 'rest' | 'celebration' | 'cooldown' | 'complete'>('ready');
  const [workoutSettingsOpen, setWorkoutSettingsOpen] = useState(false);
  const [playerWarmupIndex, setPlayerWarmupIndex] = useState(0);
  const [playerCooldownIndex, setPlayerCooldownIndex] = useState(0);
  const [routineTimerSeconds, setRoutineTimerSeconds] = useState(0);
  const [routineTimerRunning, setRoutineTimerRunning] = useState(false);
  const [playerExerciseIndex, setPlayerExerciseIndex] = useState(0);
  const [playerSetNumber, setPlayerSetNumber] = useState(1);
  const [playerPaused, setPlayerPaused] = useState(false);
  const [playerCountdown, setPlayerCountdown] = useState(0);
  const [playerTimerStarted, setPlayerTimerStarted] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(() => localStorage.getItem('formforge-voice-coach-v1') !== 'false');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState(() => localStorage.getItem('formforge-voice-choice-v1') || '');
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.24);
  const [customMusicUrl, setCustomMusicUrl] = useState('');
  const [customMusicName, setCustomMusicName] = useState('');
  const [musicStatus, setMusicStatus] = useState('Ready for your session');
  const [usePrimarySoundtrack, setUsePrimarySoundtrack] = useState(true);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);
  const customMusicUrlRef = useRef<string | null>(null);
  const coachGapTimerRef = useRef<number | null>(null);
  const coachSequenceIdRef = useRef(0);
  const [coachCue, setCoachCue] = useState('Your coach is ready when you are.');
  const [preStartCountdown, setPreStartCountdown] = useState(0);
  const [playerSetStarted, setPlayerSetStarted] = useState(false);
  const [liveSetSeconds, setLiveSetSeconds] = useState(0);
  const [liveRepCount, setLiveRepCount] = useState(0);
  const countdownAudioContextRef = useRef<AudioContext | null>(null);

  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);
  const [expandedCoaching, setExpandedCoaching] = useState<string | null>(null);
  const [setReps, setSetReps] = useState<Record<string, string>>({});
  const [restSeconds, setRestSeconds] = useState(0);
  const [restRunning, setRestRunning] = useState(false);
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
  const [sessionElapsedSeconds, setSessionElapsedSeconds] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [done, setDone] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(localKey) || '[]'); } catch { return []; }
  });
  const [syncMessage, setSyncMessage] = useState('');
  const [workoutHistory, setWorkoutHistory] = useState<Array<{ id: string; week_number: number; day_key: string; completed_at: string | null; duration_seconds: number | null }>>(() => {
    try { return JSON.parse(localStorage.getItem('formforge-guest-workout-history-v1') || '[]'); } catch { return []; }
  });
  const [trainingMessage, setTrainingMessage] = useState('');
  const [routineChecks, setRoutineChecks] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem('formforge-routine-checks-v1') || '{}'); } catch { return {}; }
  });

  // Reset scroll whenever the visible app screen or guided-workout stage changes.
  useEffect(() => {
    const resetScroll = () => {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
      const player = document.querySelector<HTMLElement>('.guided-player');
      if (player) player.scrollTop = 0;
    };
    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, [tab, playerActive, playerStage, playerExerciseIndex, playerWarmupIndex, playerCooldownIndex]);

  function speakCoachSequence(lines: string[], onComplete?: () => void) {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) { onComplete?.(); return; }
    const sequenceId = ++coachSequenceIdRef.current;
    window.speechSynthesis.cancel();
    if (coachGapTimerRef.current !== null) window.clearTimeout(coachGapTimerRef.current);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(voice => voice.voiceURI === selectedVoiceURI)
      ?? voices.find(voice => /samantha|daniel|ava|serena|google.*(uk|us).*english/i.test(voice.name))
      ?? voices.find(voice => voice.lang.toLowerCase() === 'en-gb')
      ?? voices.find(voice => voice.lang.toLowerCase().startsWith('en-'));
    let index = 0;
    const speakNext = () => {
      if (sequenceId !== coachSequenceIdRef.current) return;
      if (index >= lines.length) { onComplete?.(); return; }
      const line = lines[index++];
      setCoachCue(line);
      const utterance = new SpeechSynthesisUtterance(line);
      utterance.rate = 0.9; utterance.pitch = 1.02; utterance.volume = 1;
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.onend = () => { if (sequenceId === coachSequenceIdRef.current) coachGapTimerRef.current = window.setTimeout(speakNext, 1050); };
      utterance.onerror = () => { if (sequenceId === coachSequenceIdRef.current) coachGapTimerRef.current = window.setTimeout(speakNext, 600); };
      window.speechSynthesis.speak(utterance);
    };
    speakNext();
  }
  function speakCoach(message: string) { speakCoachSequence([message]); }

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const loadVoices = () => setAvailableVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
  }, []);

  function startWorkoutMusic() {
    const audio = musicAudioRef.current;
    if (!audio || !musicEnabled) return;
    audio.loop = true; audio.volume = musicVolume;
    void audio.play().then(() => setMusicStatus(customMusicName || (usePrimarySoundtrack ? 'Joyfully' : 'Diamond Race'))).catch(() => setMusicStatus('Tap play to start your soundtrack'));
  }
  function stopWorkoutMusic() {
    musicAudioRef.current?.pause();
    setMusicStatus('Music paused');
  }
  function toggleWorkoutMusic() {
    if (musicEnabled) { setMusicEnabled(false); musicAudioRef.current?.pause(); setMusicStatus('Music off'); }
    else {
      setMusicEnabled(true);
      const audio = musicAudioRef.current;
      if (audio) { audio.volume = musicVolume; void audio.play().then(() => setMusicStatus(customMusicName || (usePrimarySoundtrack ? 'Joyfully' : 'Diamond Race'))).catch(() => setMusicStatus('Tap play to start your soundtrack')); }
    }
  }
  function chooseWorkoutMusic(file?: File) {
    if (!file || !file.type.startsWith('audio/')) return;
    const nextUrl = URL.createObjectURL(file);
    if (customMusicUrlRef.current) URL.revokeObjectURL(customMusicUrlRef.current);
    customMusicUrlRef.current = nextUrl;
    setCustomMusicUrl(nextUrl); setCustomMusicName(file.name.replace(/\\.[^.]+$/, '')); setMusicEnabled(true);
    const audio = musicAudioRef.current;
    if (audio) { audio.pause(); audio.src = nextUrl; audio.load(); audio.volume = musicVolume; void audio.play().then(() => setMusicStatus(file.name)).catch(() => setMusicStatus('Your track is ready. Tap play to start.')); }
  }
  useEffect(() => { if (musicAudioRef.current) musicAudioRef.current.volume = musicVolume; }, [musicVolume]);
  useEffect(() => { if (!musicEnabled || playerStage === 'complete' || !playerActive) stopWorkoutMusic(); }, [musicEnabled, playerActive, playerStage]);
  useEffect(() => () => {
    musicAudioRef.current?.pause();
    if (customMusicUrlRef.current) URL.revokeObjectURL(customMusicUrlRef.current);
    coachSequenceIdRef.current += 1;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (coachGapTimerRef.current !== null) window.clearTimeout(coachGapTimerRef.current);
  }, []);

  function toggleVoiceCoach() {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    localStorage.setItem('formforge-voice-coach-v1', String(next));
    if (!next && 'speechSynthesis' in window) { coachSequenceIdRef.current += 1; window.speechSynthesis.cancel(); if (coachGapTimerRef.current !== null) window.clearTimeout(coachGapTimerRef.current); }
  }

  useEffect(() => {
    if (!restRunning || restSeconds <= 0) {
      if (restSeconds <= 0) setRestRunning(false);
      return;
    }
    const timer = window.setTimeout(() => setRestSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [restRunning, restSeconds]);

  useEffect(() => {
    if (!playerActive || playerPaused || !playerTimerStarted || playerStage !== 'exercise' || playerCountdown <= 0) return;
    const timer = window.setTimeout(() => setPlayerCountdown(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [playerActive, playerPaused, playerTimerStarted, playerStage, playerCountdown]);

  useEffect(() => {
    if (!playerActive || playerStage !== 'exercise' || !playerTimerStarted || playerCountdown !== 0) return;
    void completeGuidedSet();
  }, [playerActive, playerStage, playerTimerStarted, playerCountdown]);

  useEffect(() => {
    if (!playerActive || playerStage !== 'rest' || restSeconds > 0) return;
    if (playerSetNumber < 3) setPlayerSetNumber(value => value + 1);
    else if (playerExerciseIndex < activeItems.length - 1) { setPlayerExerciseIndex(value => value + 1); setPlayerSetNumber(1); }
    else { setPlayerCooldownIndex(0); setPlayerStage('cooldown'); return; }
    const nextIndex = playerSetNumber === 3 ? playerExerciseIndex + 1 : playerExerciseIndex;
    const timed = prescribedTarget(activeItems[nextIndex]).match(/(\d+)[–-](\d+) sec/);
    setPlayerCountdown(timed ? Number(timed[2]) : 0);
    setPlayerTimerStarted(false);
    setPlayerStage('exercise');
  }, [playerActive, playerStage, restSeconds, playerSetNumber, playerExerciseIndex]);

  useEffect(() => {
    if (!workoutStarted || sessionStartedAt === null) return;
    const updateElapsed = () => setSessionElapsedSeconds(Math.max(0, Math.floor((Date.now() - sessionStartedAt) / 1000)));
    updateElapsed();
    const timer = window.setInterval(updateElapsed, 1000);
    return () => window.clearInterval(timer);
  }, [workoutStarted, sessionStartedAt]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setSyncMessage(error.message);
      setUser(data.session?.user ?? null);
      setAuthReady(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
      setSyncMessage('');
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!supabase || !user) {
      if (!user) {
        try {
          setDone(JSON.parse(localStorage.getItem(localKey) || '[]'));
          setSetReps(JSON.parse(localStorage.getItem('formforge-set-reps-v1') || '{}'));
          setWorkoutHistory(JSON.parse(localStorage.getItem('formforge-guest-workout-history-v1') || '[]'));
        } catch { setDone([]); setSetReps({}); setWorkoutHistory([]); }
      }
      return;
    }
    let active = true;
    async function loadCloudProgress() {
      setSyncMessage('Syncing your progress…');
      const { data: sessions, error: sessionsError } = await supabase!
        .from('workout_sessions')
        .select('id, day_key, week_number, status, completed_at, duration_seconds')
        .eq('user_id', user!.id)
        .eq('program_slug', programSlug);
      if (sessionsError) {
        if (active) setSyncMessage('Could not load cloud progress. Check your connection and try again.');
        return;
      }
      const dayBySession = new Map((sessions ?? []).map(row => [row.id, { dayKey: row.day_key, weekNumber: row.week_number }]));
      const completedSessions = (sessions ?? []).filter(row => row.status === 'completed').map(row => ({ id: row.id, week_number: row.week_number, day_key: row.day_key, completed_at: row.completed_at, duration_seconds: row.duration_seconds }));
      if (active) setWorkoutHistory(completedSessions.sort((a, b) => new Date(b.completed_at ?? 0).getTime() - new Date(a.completed_at ?? 0).getTime()));
      const sessionIds = [...dayBySession.keys()];
      if (!sessionIds.length) {
        if (active) { setDone([]); setWorkoutHistory([]); setSyncMessage('Progress sync is on.'); }
        return;
      }
      const { data: sets, error: setsError } = await supabase!
        .from('workout_sets')
        .select('session_id, exercise_key, set_number, reps, is_completed')
        .eq('user_id', user!.id)
        .in('session_id', sessionIds)
        .eq('is_completed', true);
      if (setsError) {
        if (active) setSyncMessage('Could not load cloud progress. Check your connection and try again.');
        return;
      }
      const keys = new Set<string>();
      const repValues: Record<string, string> = {};
      for (const set of sets ?? []) {
        const dayKey = dayBySession.get(set.session_id);
        if (!dayKey) continue;
        const index = Number(String(dayKey.dayKey).replace('day-', '')) - 1;
        if (Number.isInteger(index) && index >= 0 && index < days.length) {
          const key = `${dayKey.weekNumber - 1}:${index}:${set.exercise_key}:${set.set_number}`;
          keys.add(key);
          if (Number(set.reps) > 0) repValues[key] = String(set.reps);
        }
      }
      if (active) { setDone([...keys]); setSetReps(repValues); setSyncMessage('Progress sync is on.'); }
    }
    void loadCloudProgress();
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!selectedAvatar) { setAvatarPreviewUrl(''); return; }
    const preview = URL.createObjectURL(selectedAvatar);
    setAvatarPreviewUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [selectedAvatar]);

  useEffect(() => {
    if (!supabase || !user) {
      setProfileName('');
      return;
    }
    let active = true;
    async function loadProfile() {
      setProfileLoading(true);
      setProfileError('');
      const { data, error } = await supabase!
        .from('profiles')
        .select('display_name, fitness_goal, height_cm, weight_kg, avatar_path, fitness_level, training_days_per_week, session_length_minutes, equipment_preference')
        .eq('id', user!.id)
        .maybeSingle();
      if (!active) return;
      if (error) setProfileError('We could not load your profile. Please try again.');
      else {
        setProfileName(data?.display_name ?? String(user!.user_metadata?.display_name ?? ''));
        setFitnessGoal(data?.fitness_goal ?? 'improve_fitness');
        setFitnessLevel(data?.fitness_level ?? String(user!.user_metadata?.fitness_level ?? 'beginner'));
        setTrainingDays(data?.training_days_per_week ?? Number(user!.user_metadata?.training_days_per_week ?? 3));
        setSessionLengthMinutes(data?.session_length_minutes ?? Number(user!.user_metadata?.session_length_minutes ?? 30));
        setEquipmentPreference(data?.equipment_preference ?? String(user!.user_metadata?.equipment_preference ?? 'bodyweight'));
        setHeightCm(data?.height_cm == null ? '' : String(data.height_cm));
        setWeightKg(data?.weight_kg == null ? '' : String(data.weight_kg));
        setProfileSnapshot({ name: data?.display_name ?? String(user!.user_metadata?.display_name ?? ''), goal: data?.fitness_goal ?? 'improve_fitness', height: data?.height_cm == null ? '' : String(data.height_cm), weight: data?.weight_kg == null ? '' : String(data.weight_kg) });
        setAvatarPath(data?.avatar_path ?? '');
        if (data?.avatar_path) {
          const { data: publicData } = supabase!.storage.from('formforge-avatars').getPublicUrl(data.avatar_path);
          setAvatarUrl(publicData.publicUrl);
        } else setAvatarUrl('');
      }
      setProfileLoading(false);
    }
    void loadProfile();
    return () => { active = false; };
  }, [user]);

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !user) return;
    const cleanName = profileName.trim();
    const height = heightCm.trim() ? Number(heightCm) : null;
    const weight = weightKg.trim() ? Number(weightKg) : null;
    if (!cleanName) { setProfileError('Please enter your name.'); return; }
    if (height !== null && (!Number.isFinite(height) || height < 80 || height > 250)) { setProfileError('Enter a height between 80 and 250 cm.'); return; }
    if (weight !== null && (!Number.isFinite(weight) || weight < 20 || weight > 350)) { setProfileError('Enter a weight between 20 and 350 kg.'); return; }
    setProfileSaving(true); setProfileError(''); setProfileMessage('');
    try {
      const { error } = await supabase.from('profiles').update({ display_name: cleanName, fitness_goal: fitnessGoal || null, height_cm: height, weight_kg: weight, updated_at: new Date().toISOString() }).eq('id', user.id);
      if (error) throw error;
      setProfileName(cleanName);
      setProfileSnapshot({ name: cleanName, goal: fitnessGoal, height: height == null ? '' : String(height), weight: weight == null ? '' : String(weight) });
      setProfileMessage('Your profile has been updated.');
    } catch {
      setProfileError('Your changes could not be saved. Check your connection and try again. Your edits are still here.');
    } finally { setProfileSaving(false); }
  }

  async function uploadAvatar(file?: File) {
    if (!file || !supabase || !user) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setProfileError('Choose a JPG, PNG or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileError('Your photo must be 5 MB or smaller.');
      return;
    }
    setAvatarBusy(true);
    setProfileError('');
    try {
      // Resize and compress before upload so the profile image loads quickly on mobile data.
      const optimizedFile = await compressProfilePhoto(file);
      const path = `${user.id}/avatar-${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage.from('formforge-avatars').upload(path, optimizedFile, {
        upsert: true,
        contentType: 'image/jpeg',
        cacheControl: '31536000',
      });
      if (uploadError) {
        setProfileError('Your photo could not be uploaded. Please try again.');
      } else {
        const { error: updateError } = await supabase.from('profiles').update({ avatar_path: path, updated_at: new Date().toISOString() }).eq('id', user.id);
        if (updateError) setProfileError('Photo uploaded, but your profile could not be updated. Please try again.');
        else {
          setAvatarPath(path);
          const { data } = supabase.storage.from('formforge-avatars').getPublicUrl(path);
          setAvatarUrl(data.publicUrl);
          setSelectedAvatar(null);
          setProfileMessage('Your profile photo has been updated.');
        }
      }
    } catch {
      setProfileError('We could not prepare that photo. Please choose another image and try again.');
    } finally {
      setAvatarBusy(false);
    }
  }

  async function changePassword(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !user) return;
    if (password.length < 8) { setSecurityError('Use at least 8 characters for your new password.'); return; }
    if (password !== passwordConfirm) { setSecurityError('The passwords do not match.'); return; }
    setPasswordBusy(true);
    setSecurityError('');
    setSecurityMessage('');
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPassword('');
      setPasswordConfirm('');
      setSecurityMessage('Your password has been changed.');
    } catch {
      setSecurityError('Your password could not be updated. Check your connection and try again.');
    } finally {
      setPasswordBusy(false);
    }
  }

  const current = days[day];
  function prescribedTarget(item: string) {
    const base = exerciseGuides[item]?.target ?? '3 sets · 8–12 reps';
    let target = weeklyPrescription(base.replace(/^3 sets · /, ''), week);
    const range = target.match(/(\d+)[–-](\d+)( reps| sec)/);
    if (range && fitnessLevel === 'beginner') {
      const unit = range[3];
      const reduction = unit === ' sec' ? 5 : 2;
      const low = Math.max(unit === ' sec' ? 10 : 4, Number(range[1]) - reduction);
      const high = Math.max(low + (unit === ' sec' ? 5 : 2), Number(range[2]) - reduction);
      target = `${low}–${high}${unit}`;
    } else if (range && fitnessLevel === 'advanced') {
      const increase = range[3] === ' sec' ? 5 : 2;
      target = `${Number(range[1]) + increase}–${Number(range[2]) + increase}${range[3]}`;
    }
    return `3 sets · ${target}`;
  }
  const recoverySeconds = fitnessGoal === 'build_strength' || fitnessGoal === 'build_muscle' ? 75 : 60;
  const displayedSessionMinutes = Math.min(current.minutes, sessionLengthMinutes);
  // Preserve stable day keys while matching the weekly schedule to onboarding.
  const scheduledDayIndexes = trainingDays <= 2 ? [0, 2]
    : trainingDays === 3 ? [0, 2, 4]
    : trainingDays === 4 ? [0, 1, 2, 4]
    : [0, 1, 2, 3, 4];
  // Shorter sessions prioritise three movements instead of rushing all four.
  const activeItems = current.items.slice(0, sessionLengthMinutes <= 20 ? 3 : current.items.length);

  useEffect(() => {
    const step = playerStage === 'warmup' ? warmupSteps[playerWarmupIndex] : playerStage === 'cooldown' ? cooldownSteps[playerCooldownIndex] : null;
    const durationMatch = step?.duration.match(/(\d+)\s*sec/i);
    const seconds = durationMatch ? Number(durationMatch[1]) * (/each/i.test(step?.duration ?? '') ? 2 : 1) : 0;
    setRoutineTimerSeconds(seconds);
    setRoutineTimerRunning(seconds > 0);
  }, [playerStage, playerWarmupIndex, playerCooldownIndex]);

  useEffect(() => {
    if (!routineTimerRunning || routineTimerSeconds <= 0) return;
    const timer = window.setTimeout(() => setRoutineTimerSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [routineTimerRunning, routineTimerSeconds]);

  useEffect(() => {
    if (!routineTimerRunning || routineTimerSeconds !== 0) return;
    setRoutineTimerRunning(false);
    if (playerStage === 'warmup') advanceGuidedWarmup();
    else if (playerStage === 'cooldown') advanceGuidedCooldown();
  }, [routineTimerRunning, routineTimerSeconds, playerStage]);

  useEffect(() => {
    if (!playerActive || !voiceEnabled || !routineTimerRunning) return;
    if (routineTimerSeconds === 30 && playerStage === 'cooldown' && /each/i.test(cooldownSteps[playerCooldownIndex]?.duration ?? '')) speakCoach('Switch sides. Keep the stretch gentle.');
    else if (routineTimerSeconds === 10) speakCoach('Ten seconds left.');
    else if (routineTimerSeconds === 3) speakCoach('Three.');
    else if (routineTimerSeconds === 2) speakCoach('Two.');
    else if (routineTimerSeconds === 1) speakCoach('One.');
  }, [playerActive, voiceEnabled, routineTimerRunning, routineTimerSeconds, playerStage, playerCooldownIndex]);

  useEffect(() => {
    if (!playerActive || !voiceEnabled) return;
    const movement = activeItems[playerExerciseIndex];
    if (playerStage === 'ready') speakCoachSequence([`Welcome to ${current.name}.`, 'I’ll guide you through each movement.', 'Let’s build strength, one good rep at a time.']);
    else if (playerStage === 'warmup') { const step = warmupSteps[playerWarmupIndex]; if (step) speakCoachSequence([`Warm-up. Step ${playerWarmupIndex + 1} of ${warmupSteps.length}.`, step.title, step.detail, `Aim for ${step.duration}. Keep this easy and comfortable.`]); }
    else if (playerStage === 'cooldown') { const step = cooldownSteps[playerCooldownIndex]; if (step) speakCoachSequence([`Cool-down. Step ${playerCooldownIndex + 1} of ${cooldownSteps.length}.`, step.title, step.detail, `Stay here for ${step.duration}. Never force a stretch.`]); }
    else if (playerStage === 'exercise' && movement) {
      const detail = exerciseTechnique[movement]; const guide = exerciseGuides[movement];
      speakCoachSequence([movement, `Set ${playerSetNumber} of three.`, 'Get into position.', detail?.setup ?? guide?.coaching ?? 'Move with control.', 'One thing to avoid.', detail?.watch ?? 'Avoid rushing the movement.', 'Try this adjustment.', guide?.coaching ?? 'Slow down and stay controlled.', 'You are ready. Let’s do this.']);
    } else if (playerStage === 'rest') speakCoachSequence(['Beautiful effort.', 'Take a moment to recover.', 'Breathe slowly. You are doing well.']);
    else if (playerStage === 'celebration' && movement) speakCoachSequence(['Brilliant work!', `You completed all three sets of ${movement}.`, 'That is real progress. Be proud of yourself.']);
    else if (playerStage === 'complete') speakCoachSequence(['Workout complete.', 'You showed up for yourself today.', 'That is what progress looks like. Well done.']);
  }, [playerActive, playerStage, playerExerciseIndex, playerSetNumber, playerWarmupIndex, playerCooldownIndex, voiceEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass || countdownAudioContextRef.current) return;
    try { countdownAudioContextRef.current = new AudioContextClass(); } catch { /* Audio is optional; visual countdown still works. */ }
    return () => { void countdownAudioContextRef.current?.close(); countdownAudioContextRef.current = null; };
  }, []);

  function playCountdownBeep(isGo = false) {
    const context = countdownAudioContextRef.current;
    if (!context) return;
    if (context.state === 'suspended') void context.resume();
    try {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      const duration = isGo ? 0.22 : 0.1;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(isGo ? 1320 : 880, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(isGo ? 0.2 : 0.14, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.015);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    } catch { /* A blocked audio device must never block the workout. */ }
  }

  useEffect(() => {
    if (!playerActive || preStartCountdown === 0) return;
    if (preStartCountdown === -1) {
      playCountdownBeep(true);
      setLiveSetSeconds(0);
      setLiveRepCount(0);
      if (playerCountdown > 0) setPlayerTimerStarted(true);
      else setPlayerSetStarted(true);
      const timer = window.setTimeout(() => setPreStartCountdown(0), 800);
      return () => window.clearTimeout(timer);
    }
    playCountdownBeep(false);
    const timer = window.setTimeout(() => {
      setPreStartCountdown(value => value === 1 ? -1 : value - 1);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [playerActive, preStartCountdown, playerCountdown]);

  useEffect(() => {
    if (!playerActive || playerStage !== 'exercise' || playerPaused || preStartCountdown !== 0 || (!playerSetStarted && !playerTimerStarted)) return;
    const timer = window.setInterval(() => setLiveSetSeconds(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [playerActive, playerStage, playerPaused, preStartCountdown, playerSetStarted, playerTimerStarted]);

  function beginLiveSet() {
    if (preStartCountdown !== 0) return;
    // Invalidate the coach's queued narration as well as stopping the current utterance.
    coachSequenceIdRef.current += 1;
    if (coachGapTimerRef.current !== null) {
      window.clearTimeout(coachGapTimerRef.current);
      coachGapTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.pause();
      window.speechSynthesis.cancel();
    }
    if (!countdownAudioContextRef.current && typeof window !== 'undefined' && window.AudioContext) {
      try { countdownAudioContextRef.current = new window.AudioContext(); } catch { /* Visual countdown remains available without audio. */ }
    }
    // Resume from this tap so iOS Safari allows the following short count-in tones.
    if (countdownAudioContextRef.current?.state === 'suspended') void countdownAudioContextRef.current.resume();
    setLiveRepCount(0);
    setLiveSetSeconds(0);
    setPreStartCountdown(3);
  }

  useEffect(() => {
    if (!playerActive || !voiceEnabled || playerStage !== 'exercise' || !playerTimerStarted || playerCountdown < 1) return;
    const target = prescribedTarget(activeItems[playerExerciseIndex]);
    const duration = Number(target.match(/(\d+)[–-](\d+) sec/)?.[2] ?? 0);
    if (duration > 20 && playerCountdown === Math.ceil(duration / 2)) speakCoachSequence(['Halfway there.', 'Check your posture. Keep your breathing steady.']);
    else if (playerCountdown === 10) speakCoachSequence(['Ten seconds left.', 'Stay strong and keep the movement controlled.']);
    else if (playerCountdown === 5) speakCoach('Five seconds. Finish strong.');
    // The final 3-2-1 is handled by the visual countdown and instant beeps, never TTS.
  }, [playerActive, voiceEnabled, playerStage, playerTimerStarted, playerCountdown, playerExerciseIndex]);

  useEffect(() => {
    if (!playerActive || !voiceEnabled || playerStage !== 'rest' || !restRunning) return;
    if (restSeconds === 30) speakCoachSequence(['Halfway through your rest.', 'Relax your shoulders. Take a slow breath.']);
    else if (restSeconds === 10) speakCoachSequence(['Ten seconds left.', 'Get ready for the next set.']);
  }, [playerActive, voiceEnabled, playerStage, restRunning, restSeconds]);

  const completed = useMemo(() => new Set(done.map(key => key.split(':').slice(0,3).join(':'))).size, [done]);
  const completedWorkoutDays = useMemo(() => new Set(done.map(key => key.split(':').slice(0,2).join(':'))).size, [done]);
  const weeklySessionCount = useMemo(() => {
    const now = new Date();
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
    return workoutHistory.filter(session => {
      if (!session.completed_at) return false;
      const completedAt = new Date(session.completed_at);
      return completedAt >= weekStart && completedAt <= now;
    }).length;
  }, [workoutHistory]);
  const totalTrainingMinutes = useMemo(() => Math.round(
    workoutHistory.reduce((total, session) => total + (session.duration_seconds ?? 0), 0) / 60
  ), [workoutHistory]);
  const weeklyGoalPercent = Math.min(100, Math.round((weeklySessionCount / Math.max(1, trainingDays)) * 100));
  const forgeScore = Math.min(100, Math.round((done.length / Math.max(1, 4 * scheduledDayIndexes.length * (sessionLengthMinutes <= 20 ? 3 : 4) * 3)) * 100));
  const currentStreak = useMemo(() => {
    const completedDates = [...new Set(workoutHistory.filter(session => session.completed_at).map(session => new Date(session.completed_at as string).toISOString().slice(0, 10)))].sort().reverse();
    if (!completedDates.length) return 0;
    const today = new Date(); today.setUTCHours(0, 0, 0, 0);
    const todayKey = today.toISOString().slice(0, 10);
    const yesterday = new Date(today.getTime() - 86400000).toISOString().slice(0, 10);
    if (completedDates[0] !== todayKey && completedDates[0] !== yesterday) return 0;
    let streak = 0;
    let expected = new Date(completedDates[0] + 'T00:00:00.000Z');
    for (const date of completedDates) {
      if (date !== expected.toISOString().slice(0, 10)) break;
      streak++;
      expected = new Date(expected.getTime() - 86400000);
    }
    return streak;
  }, [workoutHistory]);

  function startGuidedWorkout() {
    setWorkoutStarted(false); setSessionStartedAt(null); setSessionElapsedSeconds(0);
    setPlayerExerciseIndex(0); setPlayerSetNumber(1); setPlayerPaused(false); setPlayerWarmupIndex(0); setPlayerCooldownIndex(0); setRoutineTimerSeconds(0); setRoutineTimerRunning(false); setLiveSetSeconds(0); setLiveRepCount(0);
    setRestSeconds(0); setRestRunning(false);
    const timed = prescribedTarget(activeItems[0]).match(/(\d+)[–-](\d+) sec/);
    setPlayerCountdown(timed ? Number(timed[2]) : 0);
    setPlayerTimerStarted(false); setPreStartCountdown(0); setPlayerSetStarted(false);
    setPlayerStage('ready'); setWorkoutSettingsOpen(false); setPlayerActive(true);
  }

  function beginGuidedExercise() {
    setWorkoutStarted(true); setSessionStartedAt(Date.now()); setPlayerStage('warmup'); setPlayerWarmupIndex(0);
    if (musicEnabled) startWorkoutMusic();
  }

  function advanceGuidedWarmup() {
    setRoutineTimerRunning(false); setRoutineTimerSeconds(0);
    if (playerWarmupIndex < warmupSteps.length - 1) setPlayerWarmupIndex(value => value + 1);
    else { setPlayerStage('exercise'); setPlayerWarmupIndex(0); }
  }

  function advanceGuidedCooldown() {
    setRoutineTimerRunning(false); setRoutineTimerSeconds(0);
    if (playerCooldownIndex < cooldownSteps.length - 1) setPlayerCooldownIndex(value => value + 1);
    else { setPlayerStage('complete'); setPlayerCooldownIndex(0); }
  }

  async function completeGuidedSet() {
    const item = activeItems[playerExerciseIndex];
    if (!item) return;
    const key = `${progressKey(week - 1, day, item)}:${playerSetNumber}`;
    const target = prescribedTarget(item);
    const timed = target.match(/(\d+)[–-](\d+) sec/);
    const reps = timed ? Number(timed[2]) : liveRepCount;
    const next = { ...setReps, [key]: String(reps) };
    setSetReps(next); localStorage.setItem('formforge-set-reps-v1', JSON.stringify(next));
    if (!done.includes(key)) await toggleSet(item, playerSetNumber, String(reps));
    setPlayerTimerStarted(false); setPlayerSetStarted(false); setLiveSetSeconds(0); setLiveRepCount(0);
    if (playerSetNumber === 3) { setPlayerStage('celebration'); setRestSeconds(0); setRestRunning(false); }
    else { setPlayerStage('rest'); setRestSeconds(recoverySeconds); setRestRunning(true); }
  }

  function skipGuidedExercise() {
    setRestSeconds(0); setRestRunning(false); setPlayerSetStarted(false); setPreStartCountdown(0);
    if (playerExerciseIndex < activeItems.length - 1) {
      const nextIndex = playerExerciseIndex + 1;
      setPlayerExerciseIndex(nextIndex); setPlayerSetNumber(1);
      const timed = prescribedTarget(activeItems[nextIndex]).match(/(\d+)[–-](\d+) sec/);
      setPlayerCountdown(timed ? Number(timed[2]) : 0); setPlayerTimerStarted(false); setPlayerSetStarted(false); setPlayerStage('exercise');
    } else { setPlayerCooldownIndex(0); setPlayerStage('cooldown'); }
  }

  function toggleRoutineStep(kind: 'warmup' | 'cooldown', index: number) {
    const key = `${week}:${day}:${kind}:${index}`;
    setRoutineChecks(current => {
      const next = { ...current, [key]: !current[key] };
      localStorage.setItem('formforge-routine-checks-v1', JSON.stringify(next));
      return next;
    });
  }

  async function finishWorkout() {
    if (user && supabase) {
      try {
        const completedAt = new Date().toISOString();
        const durationSeconds = sessionStartedAt ? Math.min(86400, Math.max(0, Math.floor((Date.now() - sessionStartedAt) / 1000))) : null;
        const { data: savedSession, error } = await supabase.from('workout_sessions').update({
          status: 'completed',
          completed_at: completedAt,
          duration_seconds: durationSeconds,
        }).eq('user_id', user.id).eq('program_slug', programSlug).eq('week_number', week).eq('day_key', `day-${day + 1}`).eq('status', 'in_progress')
          .select('id, week_number, day_key, completed_at, duration_seconds').maybeSingle();
        if (error) throw error;
        if (savedSession) {
          setWorkoutHistory(current => [savedSession, ...current.filter(session => session.id !== savedSession.id)]
            .sort((a, b) => new Date(b.completed_at ?? 0).getTime() - new Date(a.completed_at ?? 0).getTime()));
        }
        setSyncMessage('Workout finished. Your session has been saved.');
      } catch {
        setSyncMessage('Your workout is finished on this device, but the session could not be synced.');
      }
    } else {
      const completedAt = new Date().toISOString();
      const durationSeconds = sessionStartedAt ? Math.min(86400, Math.max(0, Math.floor((Date.now() - sessionStartedAt) / 1000))) : null;
      const guestSession = {
        id: `guest-${Date.now()}`,
        week_number: week,
        day_key: `day-${day + 1}`,
        completed_at: completedAt,
        duration_seconds: durationSeconds,
      };
      setWorkoutHistory(current => {
        const next = [guestSession, ...current].slice(0, 100);
        localStorage.setItem('formforge-guest-workout-history-v1', JSON.stringify(next));
        return next;
      });
      setSyncMessage('Workout finished. Your session is saved on this device.');
    }
    setWorkoutStarted(false);
    setPlayerActive(false);
    setPlayerPaused(false);
    setExpandedExercise(null);
    setTab('progress');
  }

  async function toggleSet(item: string, setNumber: number, repsOverride?: string) {
    const key = `${progressKey(week - 1, day, item)}:${setNumber}`;
    const repsValue = repsOverride ?? setReps[key];
    if (!done.includes(key) && (!repsValue || Number(repsValue) <= 0)) {
      setTrainingMessage('Enter the reps or seconds you completed before saving this set.');
      return;
    }
    setTrainingMessage('');
    const shouldComplete = !done.includes(key);
    const next = shouldComplete ? [...done, key] : done.filter(value => value !== key);
    setDone(next);
    if (shouldComplete) { setRestSeconds(recoverySeconds); setRestRunning(true); }
    localStorage.setItem(localKey, JSON.stringify(next));
    localStorage.setItem('formforge-set-reps-v1', JSON.stringify(repsOverride ? { ...setReps, [key]: repsOverride } : setReps));
    if (!user || !supabase) { localStorage.setItem(localKey, JSON.stringify(next)); localStorage.setItem('formforge-set-reps-v1', JSON.stringify(repsOverride ? { ...setReps, [key]: repsOverride } : setReps)); return; }
    setSyncMessage('Saving your set…');
    try {
      const dayKey = `day-${day + 1}`;
      let { data: session, error: findError } = await supabase.from('workout_sessions').select('id')
        .eq('user_id', user.id).eq('program_slug', programSlug).eq('week_number', week).eq('day_key', dayKey).eq('status', 'in_progress').maybeSingle();
      if (findError) throw findError;
      if (!session) {
        const { data, error } = await supabase.from('workout_sessions').insert({ user_id: user.id, program_slug: programSlug, week_number: week, day_key: dayKey }).select('id').single();
        if (error) throw error;
        session = data;
      }
      const keyForDatabase = exerciseKey(item);
      if (shouldComplete) {
        const { error } = await supabase.from('workout_sets').upsert({ session_id: session.id, user_id: user.id, exercise_key: keyForDatabase, exercise_name: item, set_number: setNumber, reps: Math.max(0, Number(repsValue || 0)), is_completed: true }, { onConflict: 'session_id,exercise_key,set_number' });
        if (error) throw error;
      } else {
        const { error } = await supabase.from('workout_sets').delete().eq('session_id', session.id).eq('exercise_key', keyForDatabase).eq('set_number', setNumber);
        if (error) throw error;
      }
      setSyncMessage('Set saved to your account.');
    } catch (err) { setSyncMessage(err instanceof Error ? `Sync issue: ${err.message}` : 'Your set could not be saved.'); }
  }

  if (!authReady) return <div className="auth-wrap"><div className="auth-brand"><span className="brand-mark"><Activity size={19} /></span><span>FORMFORGE</span></div><p className="auth-intro">Preparing your training space…</p></div>;
  if (isSupabaseConfigured && !user) return <AuthScreen />;
  if (user && user.user_metadata?.formforge_onboarding_complete !== true) return <OnboardingScreen user={user} onComplete={metadata => setUser(current => current ? { ...current, user_metadata: { ...current.user_metadata, ...metadata } } : current)} />;

  return <div className={`shell ${tab === 'home' ? 'shell-home' : ''}`}>
    <header>
      <div className="brand"><span className="brand-mark"><Activity size={19} /></span><span>FORMFORGE</span></div>
      {user
        ? <button className="avatar" title="Open profile" aria-label="Open profile" onClick={() => setTab("profile")}>Q</button>
        : <button className="avatar" onClick={() => setTab('progress')}>A</button>}
    </header>
    <main>
      {playerActive && <section className="guided-player" aria-label="Guided workout">
        <div className="guided-topbar"><div className="guided-topbar-left"><button onClick={() => { setPlayerActive(false); setWorkoutStarted(false); setSessionStartedAt(null); setTab('plan'); stopWorkoutMusic(); if ('speechSynthesis' in window) { coachSequenceIdRef.current += 1; window.speechSynthesis.cancel(); if (coachGapTimerRef.current !== null) window.clearTimeout(coachGapTimerRef.current); } }}>← Exit</button><button type="button" className={`guided-voice-toggle ${voiceEnabled ? 'voice-on' : ''}`} onClick={toggleVoiceCoach} aria-label={voiceEnabled ? 'Turn voice coach off' : 'Turn voice coach on'} title={voiceEnabled ? 'Voice coach on' : 'Voice coach off'}>{voiceEnabled ? <Volume2 size={16}/> : <VolumeX size={16}/>}<span>{voiceEnabled ? 'VOICE ON' : 'VOICE OFF'}</span></button></div><div className="guided-elapsed"><small>WORKOUT TIME</small><strong>{String(Math.floor(sessionElapsedSeconds/60)).padStart(2,'0')}:{String(sessionElapsedSeconds%60).padStart(2,'0')}</strong></div></div>
        <audio ref={musicAudioRef} src={customMusicUrl || (usePrimarySoundtrack ? 'https://opengameart.org/sites/default/files/joyfully_loop_bpm170.mp3' : 'https://opengameart.org/sites/default/files/diamond_race.mp3')} loop preload="none" onError={() => { if (!customMusicUrl && usePrimarySoundtrack) { setUsePrimarySoundtrack(false); setMusicStatus('Switching to backup soundtrack'); const audio = musicAudioRef.current; if (audio) { audio.src = 'https://opengameart.org/sites/default/files/diamond_race.mp3'; audio.load(); if (musicEnabled) void audio.play().catch(() => setMusicStatus('Tap play to start the backup soundtrack')); } } }} />
        {playerStage==='ready' ? <div className="guided-center"><p className="eyebrow">YOUR SESSION IS READY</p><h1>{current.name}</h1><p>{activeItems.length} movements · 3 sets each · around {displayedSessionMinutes} minutes. First, we’ll prepare your body with a guided warm-up.</p><div className="guided-ready-list">{activeItems.map((name,index)=><div key={name}><span>0{index+1}</span><b>{name}</b><small>{prescribedTarget(name).replace(/^3 sets · /,'')}</small></div>)}</div><button className="primary wide" onClick={beginGuidedExercise}>Start warm-up <ArrowRight size={18}/></button>

        </div>
        : playerStage==='warmup' ? <div className="guided-center guided-routine-stage"><p className="eyebrow">PREPARE YOUR BODY · {playerWarmupIndex+1} OF {warmupSteps.length}</p><h1>Warm up.</h1><div className="guided-routine-card"><span>STEP 0{playerWarmupIndex+1} OF {String(warmupSteps.length).padStart(2,'0')}</span><MovementAnimation name={warmupSteps[playerWarmupIndex].title} /><h2>{warmupSteps[playerWarmupIndex].title}</h2><p>{warmupSteps[playerWarmupIndex].detail}</p><div className="guided-routine-timer-row"><strong>{routineTimerRunning || routineTimerSeconds > 0 ? `${String(Math.floor(routineTimerSeconds/60)).padStart(2,'0')}:${String(routineTimerSeconds%60).padStart(2,'0')}` : warmupSteps[playerWarmupIndex].duration}</strong>{routineTimerSeconds > 0 && <button type="button" className="guided-routine-pause" onClick={()=>setRoutineTimerRunning(running=>!running)}>{routineTimerRunning ? 'Pause' : 'Resume'}</button>}</div></div><button className="primary wide" onClick={advanceGuidedWarmup}>{playerWarmupIndex===warmupSteps.length-1?'Start first exercise':'Done · Next warm-up'} <ArrowRight size={18}/></button><button className="text-btn" onClick={()=>setPlayerStage('exercise')}>Skip warm-up</button></div>
        : playerStage==='cooldown' ? <div className="guided-center guided-routine-stage"><p className="eyebrow">RECOVER WELL · {playerCooldownIndex+1} OF {cooldownSteps.length}</p><h1>Cool down.</h1><div className="guided-routine-card"><span>STEP 0{playerCooldownIndex+1}</span><h2>{cooldownSteps[playerCooldownIndex].title}</h2><p>{cooldownSteps[playerCooldownIndex].detail}</p><strong>{routineTimerRunning ? `${String(Math.floor(routineTimerSeconds/60)).padStart(2,'0')}:${String(routineTimerSeconds%60).padStart(2,'0')}` : cooldownSteps[playerCooldownIndex].duration}</strong></div><button className="primary wide" onClick={advanceGuidedCooldown}>{playerCooldownIndex===cooldownSteps.length-1?'Finish cool-down':'Done · Next stretch'} <ArrowRight size={18}/></button><button className="text-btn" onClick={()=>setPlayerStage('complete')}>Skip cool-down</button></div>
        : playerStage==='complete' ? <div className="guided-center"><p className="eyebrow">SESSION COMPLETE</p><div className="guided-count">✓</div><h1>That’s the work.</h1><p>You completed this session. Take a moment to cool down.</p><button className="primary wide" onClick={()=>void finishWorkout()}>Save workout & review <ArrowRight size={18}/></button></div>
        : playerStage==='celebration' ? <div className="guided-center guided-celebration"><div className="celebration-sparkles" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span><span>✧</span><span>✦</span></div><div className="celebration-medal"><span>✓</span></div><p className="eyebrow">MOVEMENT COMPLETE</p><h1>Brilliant work!</h1><p>You finished all 3 sets of <strong>{activeItems[playerExerciseIndex]}</strong>. Every rep is progress. Take a breath — you earned this.</p><div className="celebration-reward"><span>+1</span><div><strong>Movement mastered</strong><small>One more step towards your goal</small></div></div><button className="primary wide" onClick={()=>{if(playerExerciseIndex===activeItems.length-1){setPlayerCooldownIndex(0);setPlayerStage('cooldown');}else{setPlayerStage('rest');setRestSeconds(recoverySeconds);setRestRunning(true);}}}>{playerExerciseIndex===activeItems.length-1?'Start cool-down':`Take a ${recoverySeconds}-second rest`} <ArrowRight size={18}/></button></div>
        : playerStage==='rest' ? <div className="guided-center"><p className="eyebrow">RECOVERY</p><h1>CATCH YOUR BREATH.</h1><div className="ff-recovery-ring" role="timer" aria-label={`${restSeconds} seconds of rest remaining`} style={{'--rest-progress':Math.max(0,Math.min(100,(restSeconds/Math.max(1,recoverySeconds))*100))} as React.CSSProperties}><strong>{String(Math.floor(restSeconds/60)).padStart(2,'0')}:{String(restSeconds%60).padStart(2,'0')}</strong><span>REST</span></div><p>Next: {activeItems[playerExerciseIndex]} · Set {playerSetNumber<3?playerSetNumber+1:'next movement'}</p><div className="guided-actions"><button className="secondary" onClick={()=>setRestRunning(v=>!v)}>{restRunning?'Pause rest':'Resume rest'}</button><button className="secondary" onClick={()=>{setRestSeconds(v=>v+30);setRestRunning(true);}}>+30 sec</button><button className="primary" onClick={()=>{setRestSeconds(0);setRestRunning(false);}}>Skip rest</button></div></div>
        : <div className="guided-exercise"><div className="guided-meta"><span>EXERCISE {playerExerciseIndex+1} OF {activeItems.length}</span><span>SET {playerSetNumber} OF 3{(playerSetStarted || playerTimerStarted) ? <b className="guided-set-live-label"><i /> IN PROGRESS</b> : ''}</span></div><h1>{activeItems[playerExerciseIndex]}</h1>
          <MovementAnimation name={activeItems[playerExerciseIndex]} />
          <div className="guided-target"><strong>{prescribedTarget(activeItems[playerExerciseIndex]).replace(/^3 sets · /,'')}</strong><small>TARGET</small></div>
          {!/sec/i.test(prescribedTarget(activeItems[playerExerciseIndex])) && (playerSetStarted || playerTimerStarted) && <div className="guided-live-set-timer">SET TIME <strong>{String(Math.floor(liveSetSeconds/60)).padStart(2,'0')}:{String(liveSetSeconds%60).padStart(2,'0')}</strong></div>}
          {!/sec/i.test(prescribedTarget(activeItems[playerExerciseIndex])) && <div className="guided-rep-counter"><button type="button" aria-label="Decrease reps" onClick={()=>setLiveRepCount(value=>Math.max(0,value-1))}>−</button><strong>{liveRepCount} <small>/ {Number(prescribedTarget(activeItems[playerExerciseIndex]).match(/(\d+)[–-](\d+) reps/)?.[2] ?? 12)}</small></strong><button type="button" aria-label="Increase reps" onClick={()=>setLiveRepCount(value=>value+1)}>+</button></div>}
          {preStartCountdown>0 ? <div className="guided-countdown guided-precount"><strong>GET READY</strong><small>YOUR COACH IS COUNTING YOU IN</small></div> : playerCountdown>0 ? <div className="guided-countdown"><strong>{playerCountdown}</strong><small>SECONDS</small></div> : <div className="guided-reps"><strong>{playerSetStarted ? 'You’re ready. Own every rep.' : 'Complete your reps'}</strong><span>{playerSetStarted ? 'Move with control, then mark this set complete.' : 'We’ll count you in before you begin.'}</span></div>}
          <div className="guided-coach-card"><span className="eyebrow">FORM COACH</span><div><b>GET INTO POSITION</b><span>{exerciseTechnique[activeItems[playerExerciseIndex]]?.setup}</span></div><div><b>COMMON MISTAKE</b><span>{exerciseTechnique[activeItems[playerExerciseIndex]]?.watch}</span></div><div><b>MAKE THIS ADJUSTMENT</b><span>{exerciseGuides[activeItems[playerExerciseIndex]]?.coaching}</span></div><div className="coach-encouragement">You’ve got this. Smooth reps. Steady breathing. One movement at a time.</div></div>
          <div className="guided-bottom-actions">
            {(playerCountdown>0 ? !playerTimerStarted : !playerSetStarted) ? <button className="primary wide" disabled={playerPaused || preStartCountdown!==0} onClick={beginLiveSet}>{preStartCountdown!==0 ? 'Get ready…' : 'Begin set'} <ArrowRight size={17}/></button> : <button className="primary wide" onClick={()=>void completeGuidedSet()}>Set complete <Check size={17}/></button>}
            <div className="guided-controls"><button className="secondary" onClick={()=>setPlayerPaused(v=>!v)}>{playerPaused?'Resume':'Pause'}</button><button className="text-btn" onClick={skipGuidedExercise}>Skip exercise <ArrowRight size={15}/></button></div>
          </div>
        </div>}
        {playerStage==='ready' && <div className="guided-workout-settings">
          <button type="button" className="guided-settings-toggle" aria-expanded={workoutSettingsOpen} onClick={()=>setWorkoutSettingsOpen(open=>!open)}><span>WORKOUT SETTINGS</span><span aria-hidden="true">{workoutSettingsOpen?'↑':'↓'}</span></button>
          {workoutSettingsOpen && <div className="guided-settings-content">
            <div className="guided-music-panel"><div className="music-title"><span className="eyebrow">WORKOUT SOUNDTRACK</span><strong>{customMusicName || (usePrimarySoundtrack ? 'Joyfully · MintoDog' : 'Diamond Race · iamoneabe')}</strong>{musicStatus !== 'Music paused' && <small>{musicStatus}</small>}</div><button className="music-play" onClick={toggleWorkoutMusic}>{musicEnabled ? 'Pause music' : 'Play music'}</button><label className="music-volume">VOL<input aria-label="Music volume" type="range" min="0" max="0.7" step="0.01" value={musicVolume} onChange={event=>setMusicVolume(Number(event.target.value))}/></label><label className="music-upload">{customMusicName ? 'Change track' : 'Choose your music'}<input type="file" accept="audio/*" onChange={event=>{chooseWorkoutMusic(event.target.files?.[0]);event.currentTarget.value='';}}/></label></div>
            <div className="coach-live-cue" aria-live="polite"><span>COACH</span><strong>{coachCue}</strong></div>
            <div className="guided-voice-settings"><label>COACH VOICE<select value={selectedVoiceURI} onChange={event=>{setSelectedVoiceURI(event.target.value);localStorage.setItem('formforge-voice-choice-v1',event.target.value);}}><option value="">Best available voice</option>{availableVoices.map(voice=><option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} · {voice.lang}</option>)}</select></label><div className="guided-voice-actions"><span>Coach cues are spaced out to feel more natural.</span><button type="button" onClick={()=>{if(!('speechSynthesis' in window))return;const sample=new SpeechSynthesisUtterance('Welcome to FormForge. Move with control, breathe steadily, and own every rep.');const voice=availableVoices.find(item=>item.voiceURI===selectedVoiceURI);if(voice)sample.voice=voice;window.speechSynthesis.cancel();window.speechSynthesis.speak(sample);}}>Listen to sample</button></div></div>
          </div>}
        </div>}
        {preStartCountdown!==0 && playerStage==='exercise' && <div className="guided-set-countdown-overlay" role="status" aria-live="assertive"><strong>{preStartCountdown===-1?'GO!':preStartCountdown}</strong></div>}
        {playerStage!=='ready' && <div className="guided-progress"><span style={{width:playerStage==='complete'?'100%':`${Math.round(((playerExerciseIndex+(playerSetNumber-1)/3)/activeItems.length)*100)}%`}}/></div>}
      </section>}
      {tab === 'home' && <>
        <section className="ff-welcome">
          <div><h1>QWEDJO, READY TO FORGE?</h1><p className="ff-home-mantra">SMALL STEPS. STRONGER YOU.</p></div>
        </section>
        <section className="ff-next-session ff-home-hero">
          <div className="ff-session-photo"><img src="https://images.unsplash.com/photo-1597347409198-f190c008a3bd?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1600" alt="Athlete preparing for a push-up strength workout" fetchPriority="high" /></div>
          <div className="ff-session-info">
            <div><h2>TODAY: UPPER BODY STRENGTH</h2><p>15 MIN · CHEST + TRICEPS · 3 SETS</p></div>
            <button className="primary wide ff-start-guided" onClick={() => { setDay(0); startGuidedWorkout(); }}>START WORKOUT <ArrowRight size={17}/></button>
          </div>
        </section>
        <section className="ff-home-momentum" aria-label="Training score and streak">
          <div className="ff-score-wrap"><div className="ff-score-ring" role="img" aria-label="Forge score progress, 20 percent"><svg viewBox="0 0 140 140" aria-hidden="true"><circle className="ff-score-track" cx="70" cy="70" r="58"/><circle className="ff-score-fill" cx="70" cy="70" r="58"/></svg><strong>{forgeScore}</strong></div><span>FORGE SCORE</span></div>
          <div className="ff-streak-card"><Flame size={22}/><strong>{currentStreak} DAYS</strong><span>STREAK</span><span>{currentStreak ? "Don't break the chain" : 'Your next session starts the chain'}</span></div>
        </section>
        <section className="ff-week">
          <div className="ff-week-top"><div><p className="ff-kicker">WEEKLY COMMITMENT</p><h2>{weeklySessionCount}<span> / {trainingDays} SESSIONS</span></h2></div><button onClick={() => setTab('progress')}>Progress <ArrowRight size={14}/></button></div>
          <div className="ff-week-track"><span style={{width: weeklyGoalPercent + '%'}}/></div>
          <p>{weeklySessionCount >= trainingDays ? 'You reached your weekly target. Excellent work.' : (trainingDays - weeklySessionCount) + ' sessions to reach your weekly target.'}</p>
        </section>
        <section className="ff-plan">
          <div className="ff-plan-heading"><div><p className="ff-kicker">BUILT AROUND YOU</p><h2>THIS WEEK'S PLAN</h2></div><button onClick={() => setTab('plan')}>Full plan <ArrowRight size={15}/></button></div>
          <div className="ff-home-feature-photos" aria-label="Training made for your routine">
            <div className="ff-home-feature-photo"><img src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=85" alt="Athlete training upper body" loading="lazy"/><span>UPPER BODY</span></div>
            <div className="ff-home-feature-photo"><img src="https://images.unsplash.com/photo-1566241142559-40e1dab266c6?auto=format&fit=crop&w=800&q=85" alt="Athlete performing a lower-body strength exercise" loading="lazy"/><span>LEGS &amp; CORE</span></div>
          </div>
          <div className="ff-plan-list">{scheduledDayIndexes.map((i, index) => { const d = days[i]; const plannedItems = d.items.slice(0, sessionLengthMinutes <= 20 ? 3 : d.items.length); const finished = plannedItems.filter(item => [1,2,3].every(setNumber => done.includes(progressKey(week - 1, i, item) + ':' + setNumber))).length; const photo = d.name === 'Upper body strength' ? 'photo-1597347409198-f190c008a3bd' : d.name === 'Legs & core' ? 'photo-1566241142559-40e1dab266c6' : d.name === 'Full body conditioning' ? 'photo-1517836357463-d25dfeac3438' : d.name === 'Back & biceps' ? 'photo-1534438327276-14e5300c3a48' : 'photo-1583454110551-21f2fa2afe61'; return <button className="ff-plan-row" key={d.name} onClick={() => { setDay(i); setTab('plan'); }}><span className="ff-plan-copy"><b>{d.name}</b><small>{d.focus}</small></span><span className="ff-plan-progress">{finished}/{plannedItems.length}</span><ArrowRight size={16}/><img className="ff-plan-thumb" src={'https://images.unsplash.com/' + photo + '?auto=format&fit=crop&w=240&q=80'} alt={d.name + ' exercise'} loading="lazy"/></button>; })}</div>
        </section>
      </>}

      {tab === 'discover' && <>
        <p className="eyebrow">FIND YOUR NEXT SESSION</p><h1>Explore.<br/><em>Then get moving.</em></h1>
        <p className="intro">Find a session that fits your focus and your day. Every workout includes clear movement guidance and a practical starting point.</p>
        <div className="discover-search"><Search size={18}/><input aria-label="Search workouts and exercises" placeholder="Search workouts or exercises" value={discoverQuery} onChange={event => setDiscoverQuery(event.target.value)}/>{discoverQuery && <button aria-label="Clear search" onClick={() => setDiscoverQuery('')}>×</button>}</div>
        <div className="discover-filters" aria-label="Filter by experience">{['All','Beginner','Intermediate','Advanced'].map(value => <button key={value} className={discoverLevel === value ? 'selected' : ''} onClick={() => setDiscoverLevel(value)}>{value}</button>)}</div>
        <section className="section discover-section"><div className="section-head"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Training sessions</h2></div><span className="tag">{days.length} SESSIONS</span></div>
          {days.filter(item => { const q=discoverQuery.trim().toLowerCase(); const match=!q || item.name.toLowerCase().includes(q) || item.focus.toLowerCase().includes(q) || item.items.some(n=>n.toLowerCase().includes(q)); const level=discoverLevel==='All' || discoverLevel==='Beginner' || (discoverLevel==='Intermediate' ? item.minutes>=25 : item.items.length>=4); return match && level; }).map(item => { const index=days.findIndex(d=>d.name===item.name); const saved=savedWorkouts.includes(item.name); const photo=trainingHeroPhotos[index]; return <article className="discover-card" key={item.name}><div className="discover-card-image"><img src={'https://images.unsplash.com/'+photo+'?auto=format&fit=crop&w=1000&q=80'} alt={item.name+' training session'} loading="lazy"/><span className="discover-card-tag">{index<2?'FOUNDATION':'STRENGTH & CONTROL'}</span><button className={saved?'discover-save saved':'discover-save'} aria-label={saved?'Remove saved workout':'Save workout'} onClick={()=>setSavedWorkouts(current=>{const next=current.includes(item.name)?current.filter(n=>n!==item.name):[...current,item.name];localStorage.setItem('formforge-saved-workouts',JSON.stringify(next));return next;})}><Bookmark size={17} fill={saved?'currentColor':'none'}/></button></div><div className="discover-card-body"><div className="discover-card-meta"><span>{item.minutes} MIN</span><span>{item.items.length} MOVEMENTS</span><span>{item.focus}</span></div><h3>{item.name}</h3><p>{item.items.slice(0,3).join(' · ')}{item.items.length>3?' +':''}</p><button className="primary wide" onClick={()=>{setDay(index);setTab('plan');}}>View session <ArrowRight size={16}/></button></div></article>; })}
          {days.filter(item=>{const q=discoverQuery.trim().toLowerCase();return(!q||item.name.toLowerCase().includes(q)||item.focus.toLowerCase().includes(q)||item.items.some(n=>n.toLowerCase().includes(q)))&&(discoverLevel==='All'||discoverLevel==='Beginner'||(discoverLevel==='Intermediate'?item.minutes>=25:item.items.length>=4));}).length===0 && <div className="history-empty"><b>No sessions found</b><p>Try another workout name, muscle group or movement.</p><button className="text-btn" onClick={()=>{setDiscoverQuery('');setDiscoverLevel('All');}}>Clear filters</button></div>}
        </section>
        <section className="section"><div className="section-head"><div><p className="eyebrow">YOUR COLLECTION</p><h2>Saved sessions</h2></div><span className="tag">{savedWorkouts.length} SAVED</span></div>{savedWorkouts.length?savedWorkouts.map(name=>{const index=days.findIndex(item=>item.name===name);return <button className="day-row" key={name} onClick={()=>{setDay(Math.max(0,index));setTab('plan');}}><span className="day-no"><Bookmark size={14}/></span><span className="day-copy"><b>{name}</b><small>Saved workout</small></span><ArrowRight size={16}/></button>;}):<p className="intro">Save a session with the bookmark icon and it will be waiting here.</p>}</section>
      </>}
      {tab === 'plan' && <div className="train-page">
        <p className="eyebrow">FOUR-WEEK TRAINING PLAN</p><h1>Build your<br /><em>foundation.</em></h1>
        <p className="intro">3 focused sessions each week.</p>
        <div className="week-tabs" aria-label="Choose training week">{[1,2,3,4].map(value => <button key={value} className={week === value ? 'selected' : ''} onClick={() => { setWeek(value); setWorkoutStarted(false); setExpandedExercise(null); }}>WEEK 0{value}</button>)}</div>
        <div className="week-focus"><span className="eyebrow">WEEK 0{week} FOCUS</span><strong>{['Learn the movements','Build consistency','Increase your work','Own your technique'][week-1]}</strong><p>{week === 1 ? 'Move slowly and learn each pattern.' : ['Move slowly and learn each pattern.','Repeat the movements with steadier form and consistent effort.','Add a few reps where your technique stays strong.','Consolidate your progress without sacrificing control.'][week-1]}</p></div>
        <div className="day-tabs">{scheduledDayIndexes.map(i => <button className={day === i ? 'selected' : ''} onClick={() => { setDay(i); setWorkoutStarted(false); setExpandedExercise(null); }} key={days[i].name}>{['MON', 'TUE', 'WED', 'THU', 'FRI'][i]} 0{i + 1}</button>)}</div>{scheduledDayIndexes.length === 3 && scheduledDayIndexes.join(',') === '0,2,4' && <p className="day-schedule-note">3 DAYS / WEEK • MON - WED - FRI • REST DAYS IN BETWEEN</p>}
        <section className="workout-card"><div className="hero-top"><span>DAY 0{day + 1} · {displayedSessionMinutes} MIN APPROX.</span><span className="tag">WEEK 0{week}</span></div><h2>{current.name}</h2><p>{current.focus}</p><div className="train-hero-photo"><img src={'https://images.unsplash.com/' + trainingHeroPhotos[day] + '?auto=format&fit=crop&w=1200&q=85'} alt={current.name + ' training'} loading="lazy"/></div>
          <div className="session-summary"><span>{activeItems.length} movements</span><span>3 sets each</span><span>{displayedSessionMinutes} min</span></div>
          <div className="session-progress"><div className="session-progress-copy"><span>SESSION PROGRESS</span><strong>{activeItems.reduce((total, item) => total + [1,2,3].filter(setNumber => done.includes(`${progressKey(week - 1, day, item)}:${setNumber}`)).length, 0)} / {activeItems.length * 3} sets</strong></div><div className="progress-track"><span style={{ width: `${Math.round((activeItems.reduce((total, item) => total + [1,2,3].filter(setNumber => done.includes(`${progressKey(week - 1, day, item)}:${setNumber}`)).length, 0) / (activeItems.length * 3)) * 100)}%` }} /></div></div>
          {restSeconds > 0 && <div className="rest-timer"><div><span className="eyebrow">RECOVERY TIME</span><strong>{String(Math.floor(restSeconds / 60)).padStart(2, '0')}:{String(restSeconds % 60).padStart(2, '0')}</strong></div><div><button className="secondary" onClick={() => { setRestSeconds(60); setRestRunning(true); }}>+60 sec</button><button className="text-btn" onClick={() => { setRestSeconds(0); setRestRunning(false); }}>Skip rest</button></div></div>}
          {trainingMessage && <p className="auth-error" role="alert">{trainingMessage}</p>}
           {workoutStarted && <section className="routine-panel"><div className="routine-heading"><div><span className="eyebrow">BEFORE YOU TRAIN</span><h3>Warm up</h3></div><span>{warmupSteps.filter((_, i) => routineChecks[`${week}:${day}:warmup:${i}`]).length}/{warmupSteps.length}</span></div><p>Take a few minutes to prepare your joints and raise your heart rate gently.</p>{warmupSteps.map((step, i) => { const key = `${week}:${day}:warmup:${i}`; return <button type="button" className={`routine-step ${routineChecks[key] ? 'routine-step-done' : ''}`} key={step.title} onClick={() => toggleRoutineStep('warmup', i)}><span className="routine-check">{routineChecks[key] ? '✓' : i + 1}</span><span className="routine-copy"><b>{step.title}</b><small>{step.detail}</small></span><span className="routine-duration">{step.duration}</span></button>; })}</section>}
          {activeItems.map((item, i) => {
            const checked = [1,2,3].every(setNumber => done.includes(`${progressKey(week - 1, day, item)}:${setNumber}`));
            const baseGuide = exerciseGuides[item] ?? { target: '3 sets · controlled reps', coaching: 'Move with control and breathe steadily throughout the movement.', easier: 'Reduce the range or use a supported variation.' };
            const guide = { ...baseGuide, target: prescribedTarget(item), coaching: baseGuide.coaching };
            const isExpanded = expandedExercise === item;
            return <div className={'exercise-panel ' + (checked ? 'exercise-done' : '')} key={item}>
              <button className="exercise" onClick={() => { setExpandedExercise(isExpanded ? null : item); setExpandedCoaching(null); }} aria-expanded={isExpanded}><span className={'exercise-thumb ' + (exercisePhotos[item] ? '' : 'image-failed')}>{exercisePhotos[item] && <img src={`https://images.unsplash.com/${exercisePhotos[item]}?auto=format&fit=crop&w=240&h=240&q=85`} alt={`${item} exercise`} loading="lazy" decoding="async" onError={event => { event.currentTarget.style.display = 'none'; event.currentTarget.parentElement?.classList.add('image-failed'); }} />}<span className="exercise-thumb-fallback">{i + 1}</span><span className={'check exercise-thumb-check ' + (checked ? 'checked' : '')}>{checked ? <Check size={13} /> : i + 1}</span></span><span className="exercise-row-copy"><span className="exercise-row-title"><span className="exercise-row-icon" aria-hidden="true">{exerciseIcon(item)}</span>{item}</span><small>{guide.target}</small></span><span className="exercise-chevron">{isExpanded ? '−' : '+'}</span></button>
              {isExpanded && <div className="exercise-detail"><p>{guide.coaching}</p><button type="button" className="coaching-cues-toggle" aria-expanded={expandedCoaching === item} onClick={() => setExpandedCoaching(expandedCoaching === item ? null : item)}>COACHING CUES {expandedCoaching === item ? '↑' : '↓'}</button>{expandedCoaching === item && <div className="coaching-cues-content"><div><b>MAKE IT EASIER</b><span>{guide.easier}</span></div><div className="technique-grid">{(() => { const detail = exerciseTechnique[item]; return detail ? <><div><b>SET UP</b><span>{detail.setup}</span></div><div><b>BREATHING</b><span>{detail.breathe}</span></div><div><b>COMMON MISTAKES</b><span>{detail.watch}</span></div></> : null; })()}</div></div>}<div className="set-tracker"><span className="eyebrow">LOG YOUR SETS · REPS OR SECONDS</span>{[1,2,3].map(setNumber => { const setKey = `${progressKey(week - 1, day, item)}:${setNumber}`; const setChecked = done.includes(setKey); return <div className="set-entry" key={setNumber}><label>SET 0{setNumber}<input aria-label={`Set ${setNumber} reps or seconds for ${item}`} type="number" min="0" inputMode="numeric" value={setReps[setKey] ?? ''} onChange={event => setSetReps(current => { const next = { ...current, [setKey]: event.target.value }; localStorage.setItem('formforge-set-reps-v1', JSON.stringify(next)); return next; })} placeholder="0" /></label><button className={'set-chip ' + (setChecked ? 'set-complete' : '')} onClick={() => void toggleSet(item,setNumber)}><span>{setChecked ? '✓ DONE' : 'COMPLETE SET'}</span><small>{setChecked ? 'Tap to undo' : 'Save this set'}</small></button></div>; })}</div></div>}
            </div>;
          })}
          {!workoutStarted ? <button className="primary wide" onClick={startGuidedWorkout}>Start guided workout <ArrowRight size={17} /></button> : <div className="session-live"><span className="live-dot"/> WORKOUT IN PROGRESS <span className="session-elapsed" aria-live="off">{String(Math.floor(sessionElapsedSeconds / 60)).padStart(2, '0')}:{String(sessionElapsedSeconds % 60).padStart(2, '0')} ELAPSED</span> <button className="text-btn" onClick={() => { setWorkoutStarted(false); setExpandedExercise(null); }}>Exit session</button></div>}
          <p className="hint">Rest 60-90s between sets. Stop if you feel pain.</p>
        </section>
        {workoutStarted && activeItems.every(item => [1,2,3].every(setNumber => done.includes(`${progressKey(week - 1, day, item)}:${setNumber}`))) && <section className="routine-panel"><div className="routine-heading"><div><span className="eyebrow">AFTER YOUR WORKOUT</span><h3>Cool down</h3></div><span>{cooldownSteps.filter((_, i) => routineChecks[`${week}:${day}:cooldown:${i}`]).length}/{cooldownSteps.length}</span></div><p>Ease your breathing and stretch gently. Keep every movement comfortable; do not force a stretch.</p>{cooldownSteps.map((step, i) => { const key = `${week}:${day}:cooldown:${i}`; return <button type="button" className={`routine-step ${routineChecks[key] ? 'routine-step-done' : ''}`} key={step.title} onClick={() => toggleRoutineStep('cooldown', i)}><span className="routine-check">{routineChecks[key] ? '✓' : i + 1}</span><span className="routine-copy"><b>{step.title}</b><small>{step.detail}</small></span><span className="routine-duration">{step.duration}</span></button>; })}</section>}
        <div className="train-finish-area">
        <button className="primary wide" disabled={!workoutStarted || activeItems.some(item => ![1,2,3].every(setNumber => done.includes(`${progressKey(week - 1, day, item)}:${setNumber}`)))} onClick={() => void finishWorkout()}>Finish workout and review <ArrowRight size={17} /></button>
          {!activeItems.every(item => [1,2,3].every(setNumber => done.includes(`${progressKey(week - 1, day, item)}:${setNumber}`))) && <p className="finish-hint">Complete all 3 sets for each movement to finish and save this session.</p>}
        </div>
      </div>}
      {tab === 'profile' && <>
        <p className="eyebrow">YOUR ACCOUNT</p><h1>Your<br /><em>profile.</em></h1>
        <section className="profile-card profile-hero">
          <div className="profile-avatar profile-photo">{avatarPreviewUrl ? <img src={avatarPreviewUrl} alt="Selected profile preview" /> : avatarUrl ? <img src={avatarUrl} alt="Your profile" /> : <UserRound size={25} />}</div>
          <div className="profile-identity"><h2>{profileName || 'Your profile'}</h2><p>FormForge member</p></div>
          <label className="avatar-upload" title="Choose a profile photo"><Camera size={17} /><input type="file" accept="image/jpeg,image/png,image/webp" disabled={avatarBusy} onChange={e => { const file = e.target.files?.[0]; if (file) { if (!['image/jpeg','image/png','image/webp'].includes(file.type)) setProfileError('Choose a JPG, PNG or WebP image.'); else if (file.size > 5 * 1024 * 1024) setProfileError('Your photo must be 5 MB or smaller.'); else { setProfileError(''); setSelectedAvatar(file); } } e.currentTarget.value = ''; }} /></label>
        </section>
        {selectedAvatar && <div className="avatar-preview-actions"><span>Preview your new photo before uploading.</span><div><button type="button" className="secondary" disabled={avatarBusy} onClick={() => setSelectedAvatar(null)}>Cancel</button><button type="button" className="primary" disabled={avatarBusy} onClick={() => void uploadAvatar(selectedAvatar)}>{avatarBusy ? 'Uploading…' : 'Upload photo'}</button></div></div>}
        {avatarBusy && <p className="sync-status">Optimising and uploading your photo…</p>}
        <section className="section profile-section">
          <div className="section-head"><div><p className="eyebrow">PERSONAL DETAILS</p><h2>About you</h2></div></div>
          {profileLoading ? <p className="sync-status">Loading your profile…</p> : <form className="profile-form" onSubmit={saveProfile}>
            <label>Display name<input value={profileName} onChange={e => { setProfileName(e.target.value); setProfileMessage(''); }} maxLength={80} placeholder="Enter your name" required /></label>
            <label>Email address<input value={user?.email ?? ''} readOnly disabled /></label>
            <label><span className="field-label"><Target size={14} /> Fitness goal</span><select value={fitnessGoal} onChange={e => setFitnessGoal(e.target.value)}><option value="improve_fitness">Improve overall fitness</option><option value="build_muscle">Build muscle</option><option value="build_strength">Build strength</option><option value="lose_weight">Lose weight</option></select></label>
            <div className="profile-measurements">
              <label><span className="field-label"><Ruler size={14} /> Height (cm)</span><input type="number" min="80" max="250" step="0.1" value={heightCm} onChange={e => setHeightCm(e.target.value)} placeholder="e.g. 175" /></label>
              <label><span className="field-label"><Scale size={14} /> Weight (kg)</span><input type="number" min="20" max="350" step="0.1" value={weightKg} onChange={e => setWeightKg(e.target.value)} placeholder="e.g. 70" /></label>
            </div>
            <p className="field-note">Height and weight are optional. Add them only if you're comfortable sharing them.</p>
            {profileError && <p className="auth-error" role="alert">{profileError}</p>}
            {profileMessage && <p className="auth-message" role="status">{profileMessage}</p>}
            {profileSnapshot && (profileSnapshot.name !== profileName.trim() || profileSnapshot.goal !== fitnessGoal || profileSnapshot.height !== heightCm || profileSnapshot.weight !== weightKg) && <p className="field-note">You have unsaved changes.</p>}
            <button className="primary wide" disabled={profileSaving || !profileName.trim() || !profileSnapshot || (profileSnapshot.name === profileName.trim() && profileSnapshot.goal === fitnessGoal && profileSnapshot.height === heightCm && profileSnapshot.weight === weightKg)}>{profileSaving ? 'Saving…' : 'Save profile'} <Check size={17} /></button>
          </form>}
        </section>
        <section className="section profile-section">
          <div className="section-head"><div><p className="eyebrow">YOUR TRAINING PREFERENCES</p><h2>Your starting point</h2></div><BookOpen size={19}/></div>
          <div className="profile-stats"><div><strong>{fitnessLevel.charAt(0).toUpperCase()+fitnessLevel.slice(1)}</strong><span>Experience level</span></div><div><strong>{trainingDays} days</strong><span>Per week</span></div><div><strong>{sessionLengthMinutes} min</strong><span>Usual session</span></div></div>
          <p className="field-note">Equipment: {equipmentPreference === 'bodyweight' ? 'No equipment' : equipmentPreference === 'basic' ? 'A few basics' : 'Full gym access'}. These preferences are saved with your account and help guide future training recommendations.</p>
        </section>
        <section className="section profile-section">
          <div className="section-head"><div><p className="eyebrow">YOUR ACTIVITY</p><h2>Training snapshot</h2></div></div>
          <div className="profile-stats"><div><strong>{completedWorkoutDays}</strong><span>Training days logged</span></div><div><strong>{completed}</strong><span>Exercises started</span></div><div><strong>4 weeks</strong><span>Programme length</span></div></div>
          <p className="field-note">Activity counts are based on the workout progress currently synced to this account.</p>
        </section>
        <section className="section profile-section">
          <div className="section-head"><div><p className="eyebrow">ACCOUNT SECURITY</p><h2>Change password</h2></div><LockKeyhole size={19} /></div>
          <form className="profile-form" onSubmit={changePassword}>
            <label>New password<span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
            <label>Confirm new password<span className="password-field"><input type={showPasswordConfirm ? 'text' : 'password'} autoComplete="new-password" minLength={8} value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)} placeholder="Enter it again" required /><button type="button" aria-label={showPasswordConfirm ? 'Hide password' : 'Show password'} onClick={() => setShowPasswordConfirm(value => !value)}>{showPasswordConfirm ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
            <p className="field-note">Use at least 8 characters. Avoid reusing a password from another service.</p>
            {securityError && <p className="auth-error" role="alert">{securityError}</p>}
            {securityMessage && <p className="auth-message" role="status">{securityMessage}</p>}
            <button className="secondary wide" disabled={passwordBusy || !password || !passwordConfirm}>{passwordBusy ? 'Updating…' : 'Update password'}</button>
          </form>
        </section>
        <p className="sync-status">Your profile details are private to your account. Profile photos are visible through their image link.</p>
      </>}
      {tab === 'progress' && <>
        <p className="eyebrow">CONSISTENCY BUILDS STRENGTH</p><h1>Your work,<br /><em>measured.</em></h1>
        <section className="hero"><span className="eyebrow">EXERCISES CHECKED</span><div className="big-number">{completed}</div><p>{user ? 'Your completed exercises are saved to your FormForge account.' : 'Exercise checkmarks are saved on this device.'}</p></section>
        <section className="section">
          <div className="section-head"><div><p className="eyebrow">YOUR WEEK, AT A GLANCE</p><h2>Consistency counts.</h2></div><span className="tag">{weeklyGoalPercent}% OF GOAL</span></div>
          <div className="stats progress-stats">
            <div><strong>{weeklySessionCount}/{trainingDays}</strong><span>Sessions this week</span></div>
            <div><strong>{totalTrainingMinutes}</strong><span>Training minutes</span></div>
            <div><strong>{workoutHistory.length}</strong><span>Sessions completed</span></div>
          </div>
          <div className="session-progress"><div className="session-progress-copy"><span>WEEKLY TARGET</span><strong>{weeklySessionCount >= trainingDays ? 'Weekly goal reached' : `${trainingDays - weeklySessionCount} more to reach your goal`}</strong></div><div className="progress-track"><span style={{ width: weeklyGoalPercent + '%' }} /></div></div>
          <p className="sync-status">Your week runs Monday to Sunday. Rest days are part of a sustainable routine.</p>
        </section>
        {syncMessage && <p className="sync-status" role="status">{syncMessage}</p>}
        {!user && isSupabaseConfigured && <p className="sync-status">Sign in to sync progress across devices.</p>}
        {!isSupabaseConfigured && <p className="sync-status">Guest mode: progress stays on this device until account sync is configured.</p>}
        <section className="section"><div className="section-head"><div><p className="eyebrow">YOUR JOURNEY</p><h2>Workout history</h2></div><span className="tag">{workoutHistory.length} SESSIONS</span></div>{workoutHistory.length ? <div className="history-list">{workoutHistory.slice(0, 12).map(session => { const dayIndex = Number(session.day_key.replace('day-', '')) - 1; const title = days[dayIndex]?.name ?? 'Training session'; const date = session.completed_at ? new Date(session.completed_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date unavailable'; const duration = session.duration_seconds ? `${Math.max(1, Math.round(session.duration_seconds / 60))} min` : 'Duration not recorded'; return <div className="history-row" key={session.id}><span className="history-mark"><Check size={15} /></span><div><b>{title}</b><small>Week {session.week_number} · {date}</small></div><span className="history-duration">{duration}</span></div>; })}</div> : <div className="history-empty"><b>Your training story starts here.</b><p>Finish a workout and it will appear here with its date and duration.</p><button className="text-btn" onClick={() => setTab('plan')}>Choose a workout <ArrowRight size={14} /></button></div>}</section>
        <section className="section"><h2>Training principles</h2><div className="principle"><Flame /><span><b>Start manageable</b><small>Build a repeatable habit before adding volume.</small></span></div><div className="principle"><Dumbbell /><span><b>Prioritise form</b><small>Use easier variations whenever technique slips.</small></span></div><div className="principle"><TrendingUp /><span><b>Progress gradually</b><small>Add reps or difficulty only when ready.</small></span></div></section>
      </>}
    </main>
    <footer className="app-credits">FORMFORGE · TRAIN WITH INTENTION · ANIMATIONS: STICKFIT (CC BY 4.0) · EXERCISE ART: OPEN EXERCISE ILLUSTRATIONS (CC0)</footer>
{!playerActive &&     <nav><button className={tab === 'home' ? 'active' : ''} onClick={() => setTab('home')}><Home/><span>Home</span></button><button className={tab === 'discover' ? 'active' : ''} onClick={() => setTab('discover')}><Search/><span>Discover</span></button><button className={tab === 'plan' ? 'active' : ''} onClick={() => setTab('plan')}><Dumbbell/><span>Train</span></button><button className={tab === 'progress' ? 'active' : ''} onClick={() => setTab('progress')}><TrendingUp/><span>Progress</span></button><button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}><UserRound/><span>Profile</span></button></nav>}
  </div>;
}
