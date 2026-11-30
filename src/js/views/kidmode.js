// Duolingo-style Storybook Meadow Child View (HAR-73): distraction-free warm
// Cream Paper + Morning Sky experience driven by todayPlan(), with oversized
// glowing START! stepping-stone trail, Web Speech API read-aloud speaker
// buttons, My Project card, My Books & Story Time reader, Tell about my day,
// and score-free growth garden. One discreet Grown-ups lock button (PIN-gated).
import * as store from '../store.js';
import { getData, subjectMeta, subjectNames } from '../data.js';
import { el, esc, initials, openModal, refreshIcons, toast } from '../ui.js';
import { studentStats, recommendedNext, recentActivity, todaysChoices, pickToday, plantNext } from '../mastery.js';
import { todayPlan } from '../today.js';
import { keyOf, parseKey } from '../scheduler.js';
import { BADGES } from '../game.js';
import { openChildTopic } from './childtopic.js';
import { openRecall, openDueRecall } from './recall.js';
import { openChallenge } from './challenge.js';
import { openRecorder } from '../recorder.js';
import { meadowScene, growthIcon, stageForArea, stageForStatus, GROWTH } from '../meadow.js';
import { booksFor, knownCode } from '../phonics/reading.js';
import { renderScene } from '../phonics/pictures.js';

let overlay = null;
let launcher = null; // element focused before the child view opened
let activeCleanup = null;

// Gentle built-in browser read-aloud for early readers (zero network calls).
export function speakAloud(text) {
  if (!text || typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = 'en-AU';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  } catch { /* speech synthesis unavailable */ }
}

export function openKidMode() {
  const student = store.activeStudent();
  if (!student) { toast('Add a student first', 'error'); return; }
  if (overlay) { activeCleanup?.(); activeCleanup = null; overlay.remove(); }
  else launcher = document.activeElement;

  overlay = el(`<div class="fixed inset-0 z-[95] bg-paper overflow-y-auto" role="dialog" aria-modal="true" aria-label="Child view" tabindex="-1"></div>`);
  document.body.appendChild(overlay);
  store.setChildViewOpen(true);
  setShellInert(true);
  render(student);
  overlay.focus();
}

function close() {
  activeCleanup?.();
  activeCleanup = null;
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch {}
  }
  if (overlay) { overlay.remove(); overlay = null; }
  store.setChildViewOpen(false);
  setShellInert(false);
  const target = launcher && (launcher.isConnected ? launcher : launcher.id && document.getElementById(launcher.id));
  if (target) target.focus();
  launcher = null;
}

function setShellInert(on) {
  const app = document.getElementById('app');
  if (!app) return;
  app.inert = on;
  if (on) app.setAttribute('aria-hidden', 'true');
  else app.removeAttribute('aria-hidden');
}

function askForPin(student, back) {
  if (!store.hasParentPin()) {
    close();
    toast('Returned to parent view. Set a Child-view PIN in the parent menu if you want a PIN.', 'default', { id: 'pin-reminder' });
    return;
  }
  overlay.innerHTML = '';
  const page = el(`<div class="min-h-full bg-paper flex flex-col">
    <div class="max-w-md w-full mx-auto px-4 pt-5">
      <button id="back" class="flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"><i data-lucide="arrow-left" class="w-4 h-4"></i>Back</button>
    </div>
    <form class="max-w-md w-full mx-auto px-4 py-8 text-center" autocomplete="off">
      <span class="w-14 h-14 rounded-full bg-paper-card shadow-soft flex items-center justify-center mx-auto mb-4 text-brand"><i data-lucide="lock" class="w-6 h-6"></i></span>
      <h1 id="pin-title" class="font-display text-3xl font-600">Grown-ups only</h1>
      <p id="pin-hint" class="text-sm text-ink-soft mt-1">Enter the 4-digit PIN.</p>
      <label for="pin" class="sr-only">Grown-up PIN</label>
      <input id="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off"
        class="mt-5 w-48 h-14 mx-auto block rounded-2xl border border-paper-line bg-paper-card text-center text-3xl tracking-[0.5em] font-700 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand disabled:opacity-50" />
      <p id="pin-msg" class="text-sm text-[#a4473a] mt-2 min-h-[1.25rem]" role="alert"></p>
      <button id="pin-submit" type="submit" class="mt-2 w-48 h-12 rounded-full bg-brand hover:bg-brand-dark text-paper-card font-600 disabled:opacity-50 disabled:cursor-not-allowed">Continue</button>
      <p class="text-xs text-ink-faint mt-6">Forgot the PIN? Reload the page to return to the grown-up view.</p>
    </form>
  </div>`);
  const input = page.querySelector('#pin');
  const msg = page.querySelector('#pin-msg');
  const submitBtn = page.querySelector('#pin-submit');

  let lockTimer = null;
  const stopTimer = () => {
    if (lockTimer) { clearInterval(lockTimer); lockTimer = null; }
  };
  activeCleanup = stopTimer;

  const syncLockout = () => {
    const status = store.parentPinLockout();
    if (status.locked) {
      const secs = Math.max(1, Math.ceil(status.remainingMs / 1000));
      input.disabled = true;
      submitBtn.disabled = true;
      input.value = '';
      msg.textContent = `Too many wrong tries. Try again in ${secs} s.`;
      if (!lockTimer) lockTimer = setInterval(syncLockout, 250);
    } else {
      stopTimer();
      if (input.disabled) {
        input.disabled = false;
        submitBtn.disabled = false;
        msg.textContent = '';
        input.focus();
      }
    }
    return status.locked;
  };

  page.querySelector('#back').onclick = () => {
    stopTimer();
    activeCleanup = null;
    back();
  };
  page.querySelector('form').onsubmit = e => {
    e.preventDefault();
    if (syncLockout()) return;
    const pin = input.value.trim();
    if (!/^\d{4}$/.test(pin)) { msg.textContent = 'Please enter 4 digits.'; input.value = ''; input.focus(); return; }
    const result = store.attemptParentPin(pin);
    if (result.ok) {
      close();
    } else if (result.locked) {
      syncLockout();
    } else {
      msg.textContent = 'That is not the PIN.';
      input.value = '';
      input.focus();
    }
  };
  overlay.appendChild(page);
  refreshIcons();
  if (!syncLockout()) input.focus();
}

function render(student) {
  const stats = studentStats(student.id);
  const earned = store.earnedBadges(student.id);
  const earnedCount = Object.keys(earned).length;
  const dueRecall = store.recallDueCount(student.id);
  const streak = store.activityStreak(student.id);
  const blooms = stats.totalMastered;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Morning' : hour < 18 ? 'Hello' : 'Evening';
  const weekday = new Date().toLocaleDateString(undefined, { weekday: 'long' });
  const todayKey = keyOf(new Date());
  const plan = todayPlan(student, todayKey);
  const reading = store.readingFor(student.id);
  const readableBooks = booksFor(knownCode(reading)).within;
  const featuredBook = readableBooks[0] || null;
  const activeProject = store.projectsFor(student.id).find(p => p.status === 'active') || null;

  overlay.innerHTML = '';
  const wrap = el(`<div class="min-h-full bg-paper pb-12"></div>`);

  // ---- Warm Morning Sky Hero (Single discreet Grown-ups lock, zero scores) ----
  const hero = el(`<header class="meadow-hero rounded-none sm:rounded-b-[2.5rem] max-w-5xl mx-auto">
    ${meadowScene()}
    <div class="meadow-hero-body px-5 sm:px-8 pt-5 pb-16 sm:pb-12">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3.5 min-w-0">
          <span class="w-14 h-14 rounded-full flex items-center justify-center text-white text-2xl font-display font-600 shadow-[0_0_0_4px_#fffdf8] shrink-0" style="background:${esc(student.color || '#3f6b3b')}">${esc(initials(student.name))}</span>
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <h1 class="font-display text-3xl sm:text-4xl font-600 leading-tight [overflow-wrap:anywhere]">${esc(greet)}, ${esc(student.name)}!</h1>
              <button type="button" id="say-hi" class="w-10 h-10 rounded-full bg-paper-card/90 hover:bg-butter-light text-brand flex items-center justify-center shadow-soft shrink-0" aria-label="Read greeting aloud" title="Read aloud"><i data-lucide="volume-2" class="w-4.5 h-4.5"></i></button>
            </div>
            <p class="text-sm text-ink-soft mt-0.5 flex items-center gap-1.5"><i data-lucide="sun" class="w-4 h-4 text-butter-deep shrink-0"></i><span>${esc(weekday)} · Ready for your sunny trail walk today?</span></p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          ${streak > 0 ? `<span class="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-butter-light text-[#6b4d0e] text-xs font-700"><i data-lucide="sun" class="w-3.5 h-3.5"></i>${esc(streak)} ${streak === 1 ? 'day' : 'days'}!</span>` : ''}
          ${blooms > 0 ? `<span class="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-sage-light text-brand-dark text-xs font-700"><i data-lucide="flower-2" class="w-3.5 h-3.5"></i>${esc(blooms)} ${blooms === 1 ? 'bloom' : 'blooms'}</span>` : ''}
          <button id="exit" class="flex items-center gap-1.5 h-11 px-4 rounded-full bg-paper-card hover:bg-paper-deep text-sm font-600 text-ink shadow-soft" aria-label="Back to the grown-up view"><i data-lucide="lock" class="w-4 h-4"></i>Grown-ups</button>
        </div>
      </div>
    </div>
  </header>`);
  hero.querySelector('#exit').onclick = () => askForPin(student, () => render(student));
  hero.querySelector('#say-hi').onclick = () => speakAloud(`${greet}, ${student.name}! Ready for your sunny trail walk today?`);
  wrap.appendChild(hero);

  const main = el(`<main class="max-w-5xl mx-auto px-4 sm:px-6 -mt-6 relative space-y-6"></main>`);

  // One cheerful line of descriptive encouragement drawn from real progress
  const recent = recentActivity(student.id, 1)[0];
  const cheer = recent
    ? recent.status === 'mastered'
      ? `A new bloom! You really know <strong>${esc(recent.topic.name)}</strong> now.`
      : `Your <strong>${esc(recent.topic.name)}</strong> bud is growing a little every day.`
    : 'Every garden starts with a seed. Tap your first stepping stone below to begin!';
  main.appendChild(el(`<p class="meadow-card px-5 py-4 flex items-center gap-3 text-[15px] leading-snug">${growthIcon(recent && recent.status === 'mastered' ? 'bloom' : recent ? 'bud' : 'seed', 40)}<span class="min-w-0 [overflow-wrap:anywhere]">${cheer}</span></p>`));

  // ---- Main 2-Column Duolingo Trail + My Project & Books ----
  const grid = el(`<div class="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-6 items-start"></div>`);

  // LEFT COLUMN: <Name>'s Trail Today
  const trailCard = el(`<section class="meadow-card p-5 sm:p-6 min-w-0" aria-labelledby="kid-trail-h">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-5">
      <div class="flex items-center gap-3 min-w-0">
        <span class="w-10 h-10 rounded-full bg-butter-light text-butter-deep flex items-center justify-center shrink-0"><i data-lucide="compass" class="w-5 h-5"></i></span>
        <div class="min-w-0">
          <h2 id="kid-trail-h" class="font-display text-2xl font-600 [overflow-wrap:anywhere]">${esc(student.name)}'s Trail Today</h2>
          <p class="text-xs text-ink-soft">${plan.pause ? 'A sunny rest day' : `${esc(plan.stops.length)} gentle ${plan.stops.length === 1 ? 'stop' : 'stops'} planned`}</p>
        </div>
      </div>
      ${!plan.pause && plan.stops.length ? '<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-light text-brand-dark text-xs font-700"><span class="w-2 h-2 rounded-full bg-brand"></span>Ready to play</span>' : ''}
    </div>
    <div id="trail-list" class="space-y-4"></div>
    <div class="mt-5 rounded-full bg-paper px-4 py-3 text-center text-sm font-600 text-brand-dark flex items-center justify-center gap-2">
      <i data-lucide="sprout" class="w-4 h-4 text-brand shrink-0"></i>
      <span class="[overflow-wrap:anywhere]">Keep going, ${esc(student.name)}! You're doing amazing!</span>
    </div>
  </section>`);

  const trailList = trailCard.querySelector('#trail-list');
  if (plan.pause) {
    trailList.appendChild(el(`<p class="rest-day rounded-3xl bg-paper p-5 text-[15px] leading-snug">No choices today: it's a rest day. See you on ${esc(parseKey(plan.pause.nextKey).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }))}!</p>`));
  } else if (!plan.stops.length) {
    trailList.appendChild(el(`<p class="rounded-3xl bg-paper p-5 text-[15px] text-ink-soft">Explore your garden below or tell a story about your day!</p>`));
  } else {
    plan.stops.forEach((stop, idx) => {
      const isActive = idx === 0;
      const iconName = stop.kind === 'reading' ? 'book-open' : stop.kind === 'project' ? 'hammer' : 'sparkles';
      const subText = stop.kind === 'reading'
        ? (stop.featuredBook ? `Story adventure · ${stop.featuredBook.title}` : 'Sound fun together')
        : stop.kind === 'project'
          ? (stop.nextStep ? stop.nextStep.text : 'Keep building together!')
          : (stop.topic?.domain || 'Tap to play together');
      const cardTitle = stop.kind === 'reading' && stop.featuredBook ? `Read: ${stop.featuredBook.title}` : stop.title;

      const row = el(`<div class="kid-stop flex items-center gap-3.5 min-w-0">
        <div class="relative shrink-0 flex flex-col items-center">
          ${isActive ? '<span class="mb-1 px-2.5 py-0.5 rounded-full bg-butter text-ink text-[10px] font-700 uppercase tracking-wide shadow-soft">Start!</span>' : ''}
          <button type="button" class="node-go rounded-full flex items-center justify-center transition-transform active:scale-95 ${isActive ? 'w-16 h-16 bg-brand text-white shadow-[0_0_0_5px_#f2c14e]' : 'w-12 h-12 bg-butter-light text-butter-deep'}">
            <i data-lucide="${esc(iconName)}" class="${isActive ? 'w-7 h-7' : 'w-5 h-5'}"></i>
          </button>
        </div>
        <div class="flex-1 min-w-0 rounded-3xl p-4 flex items-center gap-3 transition-shadow ${isActive ? 'bg-sage-light/75 border-2 border-brand/30 shadow-soft' : 'bg-paper border border-paper-line/80'}">
          <button type="button" class="stop-go flex-1 min-w-0 text-left">
            <span class="inline-flex items-center gap-1.5 text-[11px] font-700 uppercase tracking-wide ${isActive ? 'text-brand-dark' : 'text-ink-faint'}">
              ${isActive ? 'Now playing · Tap to play' : `Stop ${esc(stop.number)}`}
            </span>
            <span class="block font-display text-lg sm:text-xl font-600 text-ink leading-snug mt-0.5 [overflow-wrap:anywhere]">${esc(cardTitle)}</span>
            <span class="block text-xs sm:text-sm text-ink-soft mt-0.5 [overflow-wrap:anywhere]">${esc(subText)}</span>
          </button>
          <button type="button" class="stop-say w-10 h-10 rounded-full bg-paper-card hover:bg-butter-light text-brand flex items-center justify-center shadow-soft shrink-0" aria-label="Read ${esc(cardTitle)} aloud" title="Read aloud">
            <i data-lucide="volume-2" class="w-4.5 h-4.5"></i>
          </button>
        </div>
      </div>`);

      const openStop = () => {
        if (stop.kind === 'topic' && stop.topic) {
          if (stop.laneKey) pickToday(student.id, todayKey, stop.laneKey, stop.topic.id);
          openChildTopic(stop.topic, { onComplete: () => render(student) });
        } else if (stop.kind === 'reading') {
          openChildBooksModal(student, readableBooks);
        } else if (stop.kind === 'project' && stop.project) {
          openChildProjectModal(student, stop.project, () => render(student));
        }
      };
      row.querySelector('.node-go').onclick = openStop;
      row.querySelector('.stop-go').onclick = openStop;
      row.querySelector('.stop-say').onclick = () => speakAloud(`${cardTitle}. ${subText}`);
      trailList.appendChild(row);
    });
  }
  grid.appendChild(trailCard);

  // RIGHT COLUMN: My Project + My Books & Story Time
  const rightCol = el(`<div class="space-y-6 min-w-0"></div>`);

  // Card 1: My Project (if active) OR Plant something new
  const plant = plantNext(student.id);
  const nextTopic = plant ? plant.topic : null;
  if (activeProject) {
    const steps = activeProject.steps || [];
    const nextIdx = steps.findIndex(s => !s.done);
    const projCard = el(`<section class="meadow-card p-5 sm:p-6 min-w-0" aria-label="My project">
      <p class="text-[11px] font-700 uppercase tracking-wider text-brand mb-1">My Project${steps.length ? ` · Step ${esc(nextIdx >= 0 ? nextIdx + 1 : steps.length)} of ${esc(steps.length)}` : ''}</p>
      <h2 class="font-display text-2xl font-600 leading-snug [overflow-wrap:anywhere]">${esc(activeProject.title)}</h2>
      ${activeProject.summary ? `<p class="text-sm text-ink-soft mt-1 [overflow-wrap:anywhere]">${esc(activeProject.summary)}</p>` : ''}
      <div class="grid grid-cols-3 gap-2 my-4" id="kp-steps"></div>
      <button type="button" id="kp-go" class="w-full h-12 rounded-full bg-brand hover:bg-brand-dark text-white font-display text-base font-600 flex items-center justify-center gap-2 transition-colors">
        <span>Keep building!</span><i data-lucide="arrow-right" class="w-4 h-4"></i>
      </button>
    </section>`);
    const sWrap = projCard.querySelector('#kp-steps');
    steps.slice(0, 3).forEach((s, i) => {
      const isNow = i === nextIdx;
      sWrap.appendChild(el(`<div class="rounded-2xl p-2.5 text-center border ${s.done ? 'bg-sage-light border-sage text-brand-dark' : isNow ? 'bg-butter-light border-butter text-ink' : 'bg-paper border-paper-line text-ink-faint'}">
        <span class="block text-xs font-700">${s.done ? 'Done!' : isNow ? 'Today' : 'Next'}</span>
        <span class="block text-[11px] leading-tight mt-1 line-clamp-2 [overflow-wrap:anywhere]">${esc(s.text)}</span>
      </div>`));
    });
    projCard.querySelector('#kp-go').onclick = () => openChildProjectModal(student, activeProject, () => render(student));
    rightCol.appendChild(projCard);
  }

  // Card 2: My Books & Story Time + Tell about my day
  const storyCard = el(`<section class="meadow-card p-5 sm:p-6 min-w-0" aria-label="My Books and Story Time">
    <div class="flex items-center justify-between gap-2 mb-4">
      <h2 class="font-display text-2xl font-600">My Books &amp; Story Time</h2>
      <button type="button" id="say-books" class="w-9 h-9 rounded-full bg-paper hover:bg-butter-light text-brand flex items-center justify-center shrink-0" aria-label="Read story time aloud"><i data-lucide="volume-2" class="w-4 h-4"></i></button>
    </div>
    <div class="grid sm:grid-cols-2 gap-3">
      <button type="button" id="kid-books" class="rounded-3xl bg-sage-light hover:bg-sage/70 p-4 text-left flex flex-col justify-between min-h-[8.5rem] transition-colors">
        <span class="w-10 h-10 rounded-full bg-paper-card text-brand flex items-center justify-center mb-2"><i data-lucide="book-open" class="w-5 h-5"></i></span>
        <span class="min-w-0">
          <span class="block text-[10.5px] font-700 uppercase tracking-wider text-brand-dark">Decodable books</span>
          <span class="block font-display text-lg font-600 text-ink leading-snug mt-0.5 [overflow-wrap:anywhere]">${esc(featuredBook ? featuredBook.title : 'My Story Shelf')}</span>
          <span class="inline-flex items-center gap-1 text-xs font-600 text-brand-dark mt-2">Read together <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></span>
        </span>
      </button>
      <button type="button" id="kid-tell" class="rounded-3xl bg-butter-light hover:bg-butter/70 p-4 text-left flex flex-col justify-between min-h-[8.5rem] transition-colors">
        <span class="w-10 h-10 rounded-full bg-paper-card text-[#8a6412] flex items-center justify-center mb-2"><i data-lucide="mic" class="w-5 h-5"></i></span>
        <span class="min-w-0">
          <span class="block text-[10.5px] font-700 uppercase tracking-wider text-[#8a6412]">My voice journal</span>
          <span class="block font-display text-lg font-600 text-ink leading-snug mt-0.5">Tell about my day</span>
          <span class="inline-flex items-center gap-1 text-xs font-600 text-[#8a6412] mt-2">Start speaking <i data-lucide="mic" class="w-3.5 h-3.5"></i></span>
        </span>
      </button>
    </div>
  </section>`);
  storyCard.querySelector('#say-books').onclick = () => speakAloud('My Books and Story Time! Pick a story to read together, or tell about your day.');
  storyCard.querySelector('#kid-books').onclick = () => openChildBooksModal(student, readableBooks);
  storyCard.querySelector('#kid-tell').onclick = () => openRecorder(student.id);
  rightCol.appendChild(storyCard);
  grid.appendChild(rightCol);
  main.appendChild(grid);

  // ---- Today's Story Time & Number Time Choices (preserves agency on home days) ----
  const tones = { literacy: { bg: '#fbe5de', deep: '#a4473a' }, numeracy: { bg: '#e3eff6', deep: '#2f6285' } };
  if (!plan.pause) {
    const choiceGrid = el(`<div class="grid md:grid-cols-2 gap-4"></div>`);
    let hasChoices = false;
    for (const [key, c] of Object.entries(todaysChoices(student.id, todayKey))) {
      if (!c.options.length) continue;
      hasChoices = true;
      const tone = tones[key];
      const sec = el(`<section class="meadow-card p-4 sm:p-5 min-w-0" aria-label="${esc(c.lane.kidLabel)}: pick one">
        <h2 class="font-display text-xl font-600 mb-2.5">${esc(c.lane.kidLabel)} <span class="text-base text-ink-soft font-normal">${c.pick ? '— great choice!' : '— pick one'}</span></h2>
        <div class="grid grid-cols-2 gap-2.5"></div>
      </section>`);
      const cGrid = sec.querySelector('.grid');
      c.options.forEach(t => {
        const picked = c.pick === t.id;
        const stage = stageForStatus(store.statusOf(student.id, t.id), true);
        const b = el(`<button class="relative rounded-3xl p-3.5 text-left min-h-[7.5rem] flex flex-col transition ${picked ? 'shadow-[0_0_0_3px_#f2c14e]' : c.pick ? 'opacity-65' : ''}" style="background:${esc(tone.bg)}" aria-pressed="${picked ? 'true' : 'false'}">
          ${picked ? '<span class="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-butter text-ink flex items-center justify-center"><i data-lucide="check" class="w-4 h-4"></i></span>' : ''}
          ${growthIcon(stage, 42)}
          <span class="block font-display font-600 text-base leading-tight mt-1.5 [overflow-wrap:anywhere]">${esc(t.name)}</span>
          <span class="block text-xs mt-0.5" style="color:${esc(tone.deep)}">${esc(GROWTH[stage].kid)}</span>
        </button>`);
        b.onclick = () => {
          if (!picked) { pickToday(student.id, todayKey, key, t.id); render(student); }
          openChildTopic(t, { onComplete: () => render(student) });
        };
        cGrid.appendChild(b);
      });
      choiceGrid.appendChild(sec);
    }
    if (hasChoices) main.appendChild(choiceGrid);
  }

  // ---- Big, friendly play & treasure actions ----
  const actions = el(`<div class="grid grid-cols-2 sm:grid-cols-4 gap-3"></div>`);
  const bigBtn = (icon, label, sub, tone, onClick, badge) => {
    const b = el(`<button class="relative rounded-[1.75rem] p-4 sm:p-5 text-left transition-transform active:scale-95 min-h-[8rem]" style="background:${esc(tone.bg)};color:#2e2a24">
      ${badge ? `<span class="absolute top-3 right-3 min-w-[26px] h-[26px] px-1.5 rounded-full bg-paper-card text-xs font-700 flex items-center justify-center" style="color:${esc(tone.deep)}">${esc(badge)}</span>` : ''}
      <span class="w-11 h-11 rounded-full bg-paper-card flex items-center justify-center mb-2.5" style="color:${esc(tone.deep)}"><i data-lucide="${esc(icon)}" class="w-5.5 h-5.5"></i></span>
      <span class="block font-display font-600 text-lg leading-tight">${esc(label)}</span>
      <span class="block text-xs sm:text-sm mt-0.5 [overflow-wrap:anywhere]" style="color:${esc(tone.deep)}">${esc(sub)}</span>
    </button>`);
    b.onclick = onClick;
    return b;
  };

  const recallTopic = (recommendedNext(student.id, 1)[0] || {}).topic || null;
  const recallOn = store.aiAvailable('recall');
  const challengeOn = store.aiAvailable('challenge');
  actions.appendChild(bigBtn('sprout', plant && plant.keepGrowing ? 'Keep growing' : 'Plant something new', nextTopic ? nextTopic.name : 'Ask a grown-up to choose', { bg: '#e4eedf', deep: '#3f6b3b' },
    () => { if (nextTopic) openChildTopic(nextTopic, { onComplete: () => render(student) }); else toast('Ask a grown-up to pick something new'); }));
  if (recallOn) actions.appendChild(bigBtn('brain', 'Memory walk', dueRecall ? 'Some are ready for you' : 'Keep it growing', { bg: '#eee8f6', deep: '#5b4a86' },
    () => { if (dueRecall) openDueRecall(); else if (recallTopic) openRecall(recallTopic); else toast('Learn something first, then come back!'); }, dueRecall || 0));

  const d = getData();
  const mastered = Object.entries(store.progressFor(student.id)).filter(([id, v]) => v.status === 'mastered' && d.byId.has(id)).map(([id]) => d.byId.get(id));
  const chTopic = mastered.length ? mastered[Math.floor(Math.random() * mastered.length)] : null;
  if (challengeOn) actions.appendChild(bigBtn('zap', 'Beat the clock', chTopic ? 'A speedy challenge!' : 'Grow a bloom first', { bg: '#fbecc4', deep: '#8a6412' },
    () => { if (chTopic) openChallenge(chTopic); else toast('Grow a bloom to unlock challenges!'); }));
  actions.appendChild(bigBtn('medal', 'My collection', earnedCount ? 'See your treasures' : 'Treasures to find', { bg: '#fbe5de', deep: '#a4473a' }, () => renderBadges(student)));
  main.appendChild(actions);

  // ---- My garden: one plant per subject, described in words, never numbers ----
  const garden = el(`<section aria-labelledby="garden-h">
    <h2 id="garden-h" class="font-display text-2xl font-600 mb-3 flex items-center gap-2"><i data-lucide="flower-2" class="w-6 h-6 text-rose-deep"></i>My garden</h2>
    <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3"></div>
  </section>`);
  const bed = garden.querySelector('div.grid');
  subjectNames().forEach(sub => {
    const meta = subjectMeta(sub); const s = stats.per[sub];
    const stage = stageForArea(s.pct, s.mastered + s.inProgress > 0);
    const g = GROWTH[stage];
    bed.appendChild(el(`<div class="rounded-3xl p-3 pt-4 flex flex-col items-center text-center" style="background:${esc(g.tint)}">
      ${growthIcon(stage, 60)}
      <span class="text-sm font-600 mt-1 leading-tight flex items-center gap-1"><i data-lucide="${esc(meta.icon)}" class="w-3.5 h-3.5 shrink-0" style="color:${esc(meta.color)}"></i><span>${esc(sub)}</span></span>
      <span class="text-xs font-600 mt-0.5" style="color:${esc(g.color)}">${esc(g.kid)}</span>
    </div>`));
  });
  main.appendChild(garden);

  wrap.appendChild(main);
  overlay.appendChild(wrap);
  refreshIcons();
}

// Child-friendly story reader modal inside Child View (no parent controls).
function openChildBooksModal(student, books) {
  if (!books.length) {
    const empty = el(`<div class="p-6 text-center">
      <span class="w-14 h-14 rounded-full bg-sage-light text-brand flex items-center justify-center mx-auto mb-3"><i data-lucide="book-open" class="w-7 h-7"></i></span>
      <h3 class="font-display text-2xl font-600">My Story Shelf</h3>
      <p class="text-sm text-ink-soft mt-2">Ask a grown-up to tick your reading sounds in your space so your matched stories appear right here!</p>
      <button id="cb-close" class="mt-5 h-11 px-6 rounded-full bg-brand text-white font-600">Okay!</button>
    </div>`);
    const m = openModal(empty);
    empty.querySelector('#cb-close').onclick = () => m.close();
    refreshIcons();
    return;
  }

  let bookIdx = 0;
  let pageIdx = 0;
  const body = el(`<div class="p-5 sm:p-6"></div>`);
  const m = openModal(body, { wide: true });

  const draw = () => {
    const book = books[bookIdx];
    const pages = book.pages || [];
    const cur = pages[pageIdx] || { text: '' };
    const sceneSvg = cur.scene ? renderScene(cur.scene) : '';
    body.replaceChildren(el(`<div>
      <div class="flex items-center justify-between gap-2 mb-4">
        <div>
          <p class="text-xs font-700 uppercase tracking-wider text-brand">Story time</p>
          <h3 class="font-display text-2xl font-600">${esc(book.title)}</h3>
        </div>
        <button type="button" id="cb-say" class="w-11 h-11 rounded-full bg-butter-light hover:bg-butter text-ink flex items-center justify-center shrink-0" aria-label="Read page aloud"><i data-lucide="volume-2" class="w-5 h-5"></i></button>
      </div>
      <div class="rounded-3xl bg-paper border border-paper-line p-5 text-center">
        ${sceneSvg ? `<div class="max-w-sm mx-auto mb-4">${sceneSvg}</div>` : ''}
        <p class="font-display text-2xl sm:text-3xl leading-relaxed text-ink">${esc(cur.text)}</p>
      </div>
      <div class="flex items-center justify-between gap-2 mt-4">
        <button type="button" id="cb-prev" class="h-11 px-4 rounded-full bg-paper border border-paper-line text-sm font-600" ${pageIdx === 0 ? 'disabled' : ''}>Back</button>
        <span class="text-xs font-600 text-ink-faint">Page ${esc(pageIdx + 1)}</span>
        <button type="button" id="cb-next" class="h-11 px-5 rounded-full bg-brand text-white text-sm font-600">${pageIdx + 1 >= pages.length ? 'Finished!' : 'Next page'}</button>
      </div>
    </div>`));
    body.querySelector('#cb-say').onclick = () => speakAloud(cur.text || book.title);
    body.querySelector('#cb-prev').onclick = () => { if (pageIdx > 0) { pageIdx -= 1; draw(); } };
    body.querySelector('#cb-next').onclick = () => {
      if (pageIdx + 1 < pages.length) { pageIdx += 1; draw(); }
      else { toast(`Awesome reading, ${student.name}!`, 'success'); m.close(); }
    };
    refreshIcons();
  };
  draw();
}

// Child-friendly Project step modal inside Child View.
function openChildProjectModal(student, project, onChange) {
  const steps = project.steps || [];
  const nextStep = steps.find(s => !s.done);
  const body = el(`<div class="p-5 sm:p-6">
    <p class="text-xs font-700 uppercase tracking-wider text-brand mb-1">My Project</p>
    <h3 class="font-display text-2xl font-600">${esc(project.title)}</h3>
    ${nextStep ? `<div class="mt-4 rounded-3xl bg-butter-light p-4">
      <p class="text-xs font-700 uppercase tracking-wide text-[#8a6412] mb-1">Today's fun step</p>
      <p class="font-display text-lg font-600 text-ink">${esc(nextStep.text)}</p>
    </div>` : '<p class="mt-4 text-sm text-brand-dark font-600">You finished every step of this project!</p>'}
    <div class="flex flex-col gap-2.5 mt-5">
      ${nextStep ? '<button type="button" id="cp-did" class="w-full h-14 rounded-full bg-brand hover:bg-brand-dark text-white font-display text-lg font-600 flex items-center justify-center gap-2"><i data-lucide="check-circle-2" class="w-5 h-5"></i>I did this step!</button>' : ''}
      <button type="button" id="cp-tell" class="w-full h-12 rounded-full bg-butter hover:bg-butter/85 text-ink font-display text-base font-600 flex items-center justify-center gap-2"><i data-lucide="mic" class="w-4.5 h-4.5"></i>Tell about what I built</button>
      <button type="button" id="cp-close" class="w-full h-11 rounded-full text-ink-soft font-medium hover:bg-paper">Back to my trail</button>
    </div>
  </div>`);
  const m = openModal(body);
  body.querySelector('#cp-did')?.addEventListener('click', () => {
    store.toggleProjectStep(student.id, project.id, nextStep.id);
    toast('Awesome work! Today’s flower bloomed!', 'success');
    m.close();
    if (onChange) onChange();
  });
  body.querySelector('#cp-tell').onclick = () => {
    m.close();
    openRecorder(student.id, null, null, { projectId: project.id, coverageTopicIds: project.topicIds || [] });
  };
  body.querySelector('#cp-close').onclick = () => m.close();
  refreshIcons();
}

function renderBadges(student) {
  const earned = store.earnedBadges(student.id);
  overlay.innerHTML = '';
  const wrap = el(`<div class="min-h-full bg-paper"></div>`);
  const top = el(`<div class="max-w-2xl mx-auto px-4 pt-5 flex items-center justify-between">
    <button id="back" class="flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"><i data-lucide="arrow-left" class="w-4 h-4"></i>Back</button>
    <button id="exit" aria-label="Back to the grown-up view" class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-paper-card border border-paper-line text-sm font-medium"><i data-lucide="lock" class="w-4 h-4"></i>Grown-ups</button>
  </div>`);
  top.querySelector('#back').onclick = () => render(student);
  top.querySelector('#exit').onclick = () => askForPin(student, () => renderBadges(student));
  wrap.appendChild(top);

  const badges = BADGES.filter(b => !b.id.startsWith('level-'));
  const earnedCount = badges.filter(b => earned[b.id]).length;
  const main = el(`<div class="max-w-2xl mx-auto px-4 py-5">
    <p class="font-display text-3xl font-600 text-center">My collection</p>
    <p class="text-sm text-ink-soft text-center mb-5">${esc(earnedCount)} of ${esc(badges.length)} found — collect them all!</p>
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-3"></div>
  </div>`);
  const grid = main.querySelector('div.grid');
  badges.forEach(b => {
    const has = !!earned[b.id];
    grid.appendChild(el(`<div class="rounded-3xl p-4 text-center ${has ? 'bg-paper-card shadow-soft' : 'bg-paper border-2 border-dashed border-paper-line'}">
      <div class="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-2 ${has ? '' : 'opacity-30 grayscale'}" style="background:${esc(b.color)}1a"><i data-lucide="${esc(has ? b.icon : 'lock')}" class="w-7 h-7" style="color:${esc(b.color)}"></i></div>
      <p class="text-sm font-700 ${has ? '' : 'text-ink-faint'}">${esc(b.name)}</p>
      <p class="text-[11px] text-ink-faint mt-0.5 leading-snug">${esc(b.desc)}</p>
    </div>`));
  });
  wrap.appendChild(main);
  overlay.appendChild(wrap);
  refreshIcons();
}
