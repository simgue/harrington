// Parent Today home (HAR-71): Duolingo-simple Storybook Meadow overview.
// One calm morning hero, Today's 3 Stops unified trail, year-scoped "Where
// <Name> is at" bars with 10-min Level Check, and "This week" blooms + latest
// note. Zero dead AI cards when AI is off; zero 0%-of-1,845 overwhelm.
import * as store from '../store.js';
import { el, esc, openModal, refreshIcons, fmtDate } from '../ui.js';
import { pickToday } from '../mastery.js';
import { todayPlan, yearProgressSummary } from '../today.js';
import { openRecordForm } from './records.js';
import { openRecorder } from '../recorder.js';
import { parseKey, restInfo, familyCalendar } from '../scheduler.js';
import { openMasteryTest } from './masterytest.js';
import { openRecordingsLibrary } from './recordings.js';
import { openDueRecall } from './recall.js';
import { openDuePractice } from './practice.js';
import { meadowScene, weekFlower } from '../meadow.js';
import { openKidMode } from './kidmode.js';
import { openLesson } from './lesson.js';
import { openTeachingGuide } from './teachingguide.js';
import { openCompletion } from './completion.js';
import { pickKey, invitationEvidenceSummary } from '../daily.js';
import { countLabel, formatCount } from '../format.js';
import { GUIDE_ATTRIBUTION, LICENSE_HREF, hasTeachingGuide } from '../teaching.js';
import { practiseSheetData } from '../phonics/workbook.js';
import { printPractiseSheet } from './bookprint.js';

export function renderDashboard(params, { navigate }) {
  const active = store.activeStudent();
  const root = el(`<div class="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7 fade-up"></div>`);

  if (!active) { root.appendChild(el(`<p class="text-ink-soft">Add a student to get started.</p>`)); return root; }

  const name = active.name;
  const plan = todayPlan(active);
  const progress = yearProgressSummary(active);
  const streak = store.activityStreak(active.id);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const weekday = new Date().toLocaleDateString(undefined, { weekday: 'long' });

  // Compact hero summary pill: "Foundation · 4 of 18 Maths · Phonics Set 2"
  const pillParts = [progress.scopeLabel];
  const mathsRow = progress.rows.find((r) => r.subject === 'Mathematics');
  const readRow = progress.rows.find((r) => r.kind === 'reading');
  if (mathsRow) pillParts.push(`${formatCount(mathsRow.mastered)} of ${formatCount(mathsRow.total)} Maths`);
  if (readRow && readRow.mastered > 0) pillParts.push(`Phonics Set ${readRow.mastered}`);
  const summaryPill = pillParts.filter(Boolean).join(' · ');

  const heroSub = plan.pause
    ? 'A calm rest day on the family calendar. Follow an interest or take a breather.'
    : `A calm, focused rhythm planned for today. ${countLabel(plan.stops.length, 'stop')} prepared.`;

  // ---- Morning Sky Hero ----
  const hero = el(`<header class="meadow-hero mb-5">
    ${meadowScene()}
    <div class="meadow-hero-body flex flex-col md:flex-row md:items-center md:justify-between gap-4 px-5 sm:px-8 pt-5 pb-14 md:pb-7 md:min-h-[8.5rem]">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2 mb-2">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-butter-light text-[#6b4d0e] text-xs font-600">
            <i data-lucide="flame" class="w-3.5 h-3.5 text-[#a86a2e] shrink-0"></i>
            <span>${streak > 0 ? `${esc(streak)}-day streak` : 'Ready to bloom'}</span>
          </span>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-paper-card/90 text-ink-soft text-xs font-600 max-w-full">
            <span class="w-2 h-2 rounded-full bg-brand shrink-0"></span>
            <span class="truncate">${esc(summaryPill)}</span>
          </span>
        </div>
        <h1 class="font-display text-2xl sm:text-[36px] leading-tight font-600 [overflow-wrap:anywhere]">${esc(greet)} — ${esc(name)}'s ${esc(weekday)}</h1>
        <p class="text-sm text-ink-soft mt-1">${esc(heroSub)}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2.5 shrink-0 max-w-full">
        <button id="qkid" class="inline-flex items-center gap-2 min-h-12 py-2 px-5 max-w-full rounded-full bg-butter hover:bg-butter/85 text-ink text-sm font-600 shadow-soft transition-colors text-left">
          <i data-lucide="sprout" class="w-4.5 h-4.5 shrink-0"></i>
          <span class="min-w-0 [overflow-wrap:anywhere]">Hand to ${esc(name)} (Child View)</span>
        </button>
        <button id="qlog" class="inline-flex items-center gap-1.5 h-12 px-4 rounded-full bg-paper-card hover:bg-brand-light text-ink text-sm font-600 shadow-soft transition-colors">
          <i data-lucide="plus" class="w-4 h-4 text-brand shrink-0"></i>Quick log
        </button>
      </div>
    </div>
  </header>`);
  hero.querySelector('#qkid').onclick = () => openKidMode();
  hero.querySelector('#qlog').onclick = () => openQuickLogSheet(active, plan, navigate);
  root.appendChild(hero);

  // Adaptive suggestion nudge (only when present)
  const pending = store.pendingSuggestions(active.id);
  if (pending.length) {
    const banner = el(`<button class="w-full text-left rounded-3xl bg-butter-light p-4 mb-5 flex items-center gap-3 hover:shadow-soft transition-shadow">
      <span class="w-11 h-11 rounded-full bg-butter flex items-center justify-center shrink-0"><i data-lucide="trending-up" class="w-5 h-5 text-ink"></i></span>
      <span class="flex-1 min-w-0">
        <span class="block font-600 text-sm [overflow-wrap:anywhere]">${esc(pending.length)} adaptive suggestion${pending.length > 1 ? 's' : ''} for ${esc(name)}</span>
        <span class="block text-xs text-ink-soft [overflow-wrap:anywhere]">${esc(name)} is excelling — review ideas to raise the challenge. You decide.</span>
      </span>
      <i data-lucide="chevron-right" class="w-4 h-4 text-ink-faint shrink-0"></i>
    </button>`);
    banner.onclick = () => navigate('insights');
    root.appendChild(banner);
  }

  // ---- Main 2-Column Split: Today's 3 Stops (dominant) + Calm Progress & Week ----
  const main = el(`<div class="grid lg:grid-cols-[minmax(0,1fr)_21rem] gap-5 items-start"></div>`);

  const leftCol = el(`<div class="space-y-5 min-w-0"></div>`);
  leftCol.appendChild(todayStopsCard(active, plan, weekday, navigate));

  // Optional Quick Review strip: ONLY shown when real reviews or AI refresher exist.
  const reviewStrip = quickReviewCard(active, plan);
  if (reviewStrip) leftCol.appendChild(reviewStrip);
  main.appendChild(leftCol);

  const rightCol = el(`<div class="flex flex-col gap-5 min-w-0"></div>`);
  rightCol.appendChild(whereAtCard(active, progress, plan.levelCheckNudge, navigate));
  rightCol.appendChild(weekCard(active, navigate));
  main.appendChild(rightCol);

  root.appendChild(main);

  // Subtle attribution footer
  root.appendChild(el(`<p class="text-[11px] text-ink-faint mt-8 text-center leading-relaxed">Curriculum from the Marble Skill Taxonomy (v1) · © Generative Spark, Inc. · licensed under ODbL 1.0 &amp; CC BY-SA 4.0<br>Teaching guides: ${esc(GUIDE_ATTRIBUTION.replace(/^From the /, ''))} · <a href="${esc(LICENSE_HREF)}" target="_blank" rel="noopener noreferrer" class="underline underline-offset-2">License</a></p>`));

  refreshIcons();
  return root;
}

// ---- Quick Log Modal (keeps hero clean with 2 buttons) ----
function openQuickLogSheet(active, plan, navigate) {
  const picked = Object.entries(plan.choices || {}).filter(([, c]) => c.pick && c.options.some((t) => t.id === c.pick));
  const recOptions = picked.length ? {
    coverageTopicIds: picked.map(([, c]) => c.pick),
    source: { kind: 'daily-pick', key: picked.map(([key, c]) => pickKey(plan.dateKey, key, c.pick)).join(',') },
  } : {};
  const recCount = store.recordingsFor(active.id).length;

  const body = el(`<div class="p-5 sm:p-6">
    <h3 class="font-display text-xl font-600 mb-1">Quick log</h3>
    <p class="text-sm text-ink-soft mb-4">Capture what happened today — unplanned learning counts too.</p>
    <div class="grid sm:grid-cols-2 gap-2.5">
      <button id="ql-voice" class="flex items-center gap-3 p-3.5 rounded-2xl bg-brand-light hover:bg-sage-light text-left transition-colors">
        <span class="w-10 h-10 rounded-full bg-butter text-ink flex items-center justify-center shrink-0"><i data-lucide="mic" class="w-4.5 h-4.5"></i></span>
        <span class="min-w-0"><span class="block text-sm font-600 text-ink">Voice note</span><span class="block text-xs text-ink-soft">Record what happened</span></span>
      </button>
      <button id="ql-note" class="flex items-center gap-3 p-3.5 rounded-2xl bg-paper hover:bg-paper-deep text-left transition-colors">
        <span class="w-10 h-10 rounded-full bg-sage-light text-brand flex items-center justify-center shrink-0"><i data-lucide="pencil-line" class="w-4.5 h-4.5"></i></span>
        <span class="min-w-0"><span class="block text-sm font-600 text-ink">Written note</span><span class="block text-xs text-ink-soft">Jot an observation</span></span>
      </button>
      <button id="ql-recs" class="flex items-center gap-3 p-3.5 rounded-2xl bg-paper hover:bg-paper-deep text-left transition-colors">
        <span class="w-10 h-10 rounded-full bg-rose-light text-rose-deep flex items-center justify-center shrink-0"><i data-lucide="folder" class="w-4.5 h-4.5"></i></span>
        <span class="min-w-0"><span class="block text-sm font-600 text-ink">Recordings folder</span><span class="block text-xs text-ink-soft">${esc(recCount ? countLabel(recCount, 'recording') : 'Saved audio chats')}</span></span>
      </button>
      <button id="ql-find" class="flex items-center gap-3 p-3.5 rounded-2xl bg-paper hover:bg-paper-deep text-left transition-colors">
        <span class="w-10 h-10 rounded-full bg-sky-light text-sky-deep flex items-center justify-center shrink-0"><i data-lucide="search" class="w-4.5 h-4.5"></i></span>
        <span class="min-w-0"><span class="block text-sm font-600 text-ink">Find a topic</span><span class="block text-xs text-ink-soft">Follow a curiosity</span></span>
      </button>
    </div>
  </div>`);
  const m = openModal(body);
  body.querySelector('#ql-voice').onclick = () => { m.close(); openRecorder(active.id, null, null, recOptions); };
  body.querySelector('#ql-note').onclick = () => { m.close(); openRecordForm(active.id, null, recOptions); };
  body.querySelector('#ql-recs').onclick = () => { m.close(); openRecordingsLibrary(); };
  body.querySelector('#ql-find').onclick = () => { m.close(); navigate('find'); };
  refreshIcons();
}

// ---- Today's 3 Stops Unified Card ----
function todayStopsCard(active, plan, weekday, navigate) {
  const stopCount = plan.stops.length;
  const headingText = plan.pause
    ? "Today's rhythm"
    : stopCount > 0 ? `Today's ${stopCount} ${stopCount === 1 ? 'Stop' : 'Stops'}` : "Today's path";

  const card = el(`<section class="meadow-card p-5 sm:p-6 min-w-0" aria-labelledby="today-h">
    <div class="flex flex-wrap items-start justify-between gap-3 mb-5">
      <div class="min-w-0">
        <h2 id="today-h" class="font-display text-2xl font-600 flex items-center gap-2">
          <i data-lucide="compass" class="w-5.5 h-5.5 text-brand shrink-0"></i>
          <span>${esc(headingText)}</span>
        </h2>
        <p class="text-sm text-ink-soft mt-0.5 [overflow-wrap:anywhere]">${plan.pause
          ? 'Rest days pause daily stops automatically.'
          : `${esc(active.name)}'s recommended pathway for ${esc(weekday)}, about ${esc(plan.estimatedMinutes || 15)} minutes total`}</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        ${plan.estimatedMinutes ? `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sage-light text-brand-dark text-xs font-600"><i data-lucide="clock" class="w-3.5 h-3.5"></i>~${esc(plan.estimatedMinutes)} min</span>` : ''}
        <button id="cal" class="text-xs font-600 text-brand hover:bg-brand-light px-3 py-1.5 rounded-full transition-colors">Schedule</button>
      </div>
    </div>
    <div id="stops" class="space-y-3.5 min-w-0"></div>
  </section>`);
  card.querySelector('#cal').onclick = () => navigate('calendar');
  const list = card.querySelector('#stops');

  if (plan.pause) {
    list.appendChild(restStopCard(plan.pause));
    return card;
  }

  if (!plan.stops.length) {
    list.appendChild(el(`<div class="rounded-3xl bg-paper p-5 text-center">
      <p class="font-600 text-ink">A gentle review day</p>
      <p class="text-sm text-ink-soft mt-1">No new stops are queued right now. Follow a curiosity on the Path or log a note from your day.</p>
    </div>`));
    return card;
  }

  plan.stops.forEach((stop, idx) => {
    const isPrimary = idx === 0;
    if (stop.kind === 'reading') {
      list.appendChild(readingStopRow(active, stop, isPrimary, navigate));
    } else if (stop.kind === 'project') {
      list.appendChild(projectStopRow(active, stop, isPrimary, navigate));
    } else {
      list.appendChild(topicStopRow(active, stop, plan.dateKey, isPrimary, navigate));
    }
  });

  return card;
}

function topicStopRow(active, stop, dateKey, isPrimary, navigate) {
  const t = stop.topic;
  const key = stop.laneKey ? pickKey(dateKey, stop.laneKey, t.id) : null;
  const evidence = key ? invitationEvidenceSummary(store.recordsFor(active.id), key) : null;
  const hasEvidence = (evidence?.coverageCount || 0) > 0;
  const startLabel = isPrimary ? `Start Lesson (${stop.minutes || 15} min)` : 'Start Lesson';

  const row = el(`<article class="today-stop relative rounded-3xl p-4 sm:p-5 min-w-0 transition-shadow ${isPrimary ? 'bg-paper-card border-2 border-brand/25 shadow-soft' : 'bg-paper border border-paper-line/80'}">
    <div class="flex items-start gap-3.5 min-w-0">
      <span class="w-11 h-11 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${isPrimary ? 'bg-brand text-white shadow-soft' : 'bg-paper-deep text-ink-soft font-display font-600 text-base'}">
        ${isPrimary ? '<i data-lucide="play" class="w-5 h-5 fill-current ml-0.5"></i>' : `<span>${esc(stop.number)}</span>`}
      </span>
      <div class="flex-1 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
          <p class="text-[11px] font-700 uppercase tracking-wider text-brand">${esc(stop.eyebrow)}</p>
          ${stop.badge ? `<span class="text-[11px] font-600 px-2.5 py-0.5 rounded-full bg-sage-light text-brand-dark max-w-full truncate">${esc(stop.badge)}</span>` : ''}
        </div>
        <h3 class="font-display text-lg sm:text-xl font-600 text-ink leading-snug [overflow-wrap:anywhere]">${esc(stop.title)}</h3>
        <p class="text-sm text-ink-soft mt-1 leading-relaxed clamp-2">${esc(stop.description)}</p>
        <div class="flex flex-wrap items-center gap-2 mt-3.5">
          <button type="button" class="stop-start inline-flex items-center gap-1.5 h-11 px-5 rounded-full text-sm font-600 transition-colors ${isPrimary ? 'bg-brand hover:bg-brand-dark text-white' : 'bg-paper-card border border-paper-line hover:border-brand/40 text-ink'}">
            <i data-lucide="play-circle" class="w-4 h-4 shrink-0"></i><span>${esc(startLabel)}</span>
          </button>
          <button type="button" class="stop-done inline-flex items-center gap-1.5 h-11 px-3.5 rounded-full bg-paper-card border border-paper-line hover:border-brand/40 text-xs font-600 text-ink-soft hover:text-ink transition-colors">
            <i data-lucide="check" class="w-3.5 h-3.5 text-brand"></i>Mark done
          </button>
          <button type="button" class="stop-open inline-flex items-center gap-1 h-11 px-3 rounded-full text-xs font-600 text-brand hover:bg-brand-light transition-colors">
            Open topic<i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
          </button>
          ${hasEvidence ? `<span class="inline-flex items-center gap-1 text-xs font-600 px-2.5 py-1 rounded-full bg-sage-light text-brand-dark"><i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>Evidence logged</span>` : ''}
        </div>
        ${stop.alternative ? `<div class="mt-2.5 pt-2.5 border-t border-paper-line/70 flex flex-wrap items-center gap-2 text-xs text-ink-faint">
          <span>Prefer another option?</span>
          <button type="button" class="stop-swap inline-flex items-center gap-1 font-600 text-brand hover:underline underline-offset-2 [overflow-wrap:anywhere]">
            Swap to ${esc(stop.alternative.name)}
          </button>
        </div>` : ''}
      </div>
    </div>
  </article>`);

  // One-click Start Lesson: opens AI Lesson when enabled, else offline Teaching Guide, else Topic page.
  row.querySelector('.stop-start').onclick = async () => {
    if (stop.laneKey) pickToday(active.id, dateKey, stop.laneKey, t.id);
    if (store.aiAvailable('lesson')) {
      openLesson(t, { navigate });
      return;
    }
    const hasGuide = await hasTeachingGuide(t.id).catch(() => false);
    if (hasGuide) openTeachingGuide(t, { navigate });
    else navigate('topic', { id: t.id });
  };
  row.querySelector('.stop-done').onclick = () => {
    if (stop.laneKey) pickToday(active.id, dateKey, stop.laneKey, t.id);
    openCompletion({ student: active, topic: t, navigate });
  };
  row.querySelector('.stop-open').onclick = () => navigate('topic', { id: t.id });
  row.querySelector('.stop-swap')?.addEventListener('click', () => {
    pickToday(active.id, dateKey, stop.laneKey, stop.alternative.id);
  });
  return row;
}

function readingStopRow(active, stop, isPrimary, navigate) {
  const hasStage = stop.stageNumber > 0;
  const row = el(`<article class="today-stop relative rounded-3xl p-4 sm:p-5 min-w-0 ${isPrimary ? 'bg-paper-card border-2 border-brand/25 shadow-soft' : 'bg-paper border border-paper-line/80'}">
    <div class="flex items-start gap-3.5 min-w-0">
      <span class="w-11 h-11 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${isPrimary ? 'bg-brand text-white shadow-soft' : 'bg-paper-deep text-ink-soft font-display font-600 text-base'}">
        ${esc(stop.number)}
      </span>
      <div class="flex-1 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
          <p class="text-[11px] font-700 uppercase tracking-wider text-brand">${esc(stop.eyebrow)}</p>
          <span class="text-xs font-medium text-ink-faint">${esc(stop.badge)}</span>
        </div>
        <h3 class="font-display text-lg sm:text-xl font-600 text-ink leading-snug [overflow-wrap:anywhere]">${esc(stop.title)}</h3>
        <p class="text-sm text-ink-soft mt-1 leading-relaxed">${esc(stop.description)}</p>
        <div class="flex flex-wrap items-center gap-2 mt-3.5">
          <button type="button" class="read-books inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-paper-card border border-paper-line hover:border-brand/40 text-sm font-600 text-ink transition-colors">
            <i data-lucide="book-open" class="w-4 h-4 text-brand shrink-0"></i>${hasStage ? 'Open Books' : 'Set up Reading'}
          </button>
          ${hasStage ? `<button type="button" class="read-sheet inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-paper-card border border-paper-line hover:border-brand/40 text-sm font-600 text-ink transition-colors">
            <i data-lucide="printer" class="w-4 h-4 text-brand shrink-0"></i>Practise Sheet (A4)
          </button>` : ''}
        </div>
      </div>
    </div>
  </article>`);

  row.querySelector('.read-books').onclick = () => {
    if (hasStage) navigate('learner', { id: active.id, sub: 'books' });
    else navigate('learner', { id: active.id });
  };
  row.querySelector('.read-sheet')?.addEventListener('click', () => {
    const sheet = practiseSheetData(stop.reading, { stageNumber: stop.stageNumber });
    printPractiseSheet(sheet, { soundButtons: true });
  });
  return row;
}

function projectStopRow(active, stop, isPrimary, navigate) {
  const row = el(`<article class="today-stop relative rounded-3xl p-4 sm:p-5 min-w-0 ${isPrimary ? 'bg-paper-card border-2 border-brand/25 shadow-soft' : 'bg-paper border border-paper-line/80'}">
    <div class="flex items-start gap-3.5 min-w-0">
      <span class="w-11 h-11 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${isPrimary ? 'bg-brand text-white shadow-soft' : 'bg-paper-deep text-ink-soft font-display font-600 text-base'}">
        ${esc(stop.number)}
      </span>
      <div class="flex-1 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
          <p class="text-[11px] font-700 uppercase tracking-wider text-brand">${esc(stop.eyebrow)}</p>
          <span class="text-[11px] font-600 px-2.5 py-0.5 rounded-full bg-sage-light text-brand-dark">${esc(stop.badge)}</span>
        </div>
        <h3 class="font-display text-lg sm:text-xl font-600 text-ink leading-snug [overflow-wrap:anywhere]">${esc(stop.title)}</h3>
        <p class="text-sm text-ink-soft mt-1 leading-relaxed">${esc(stop.description)}</p>
        <div class="flex flex-wrap items-center gap-2 mt-3.5">
          <button type="button" class="proj-open inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-paper-card border border-paper-line hover:border-brand/40 text-sm font-600 text-ink transition-colors">
            <i data-lucide="folder-kanban" class="w-4 h-4 text-brand shrink-0"></i>Continue Project
          </button>
          <button type="button" class="proj-log inline-flex items-center gap-1.5 h-11 px-3.5 rounded-full text-xs font-600 text-brand hover:bg-brand-light transition-colors">
            <i data-lucide="pencil-line" class="w-3.5 h-3.5"></i>Log note
          </button>
        </div>
      </div>
    </div>
  </article>`);
  row.querySelector('.proj-open').onclick = () => navigate('projects');
  row.querySelector('.proj-log').onclick = () => openRecordForm(active.id);
  return row;
}

function restStopCard(pause) {
  const day = (k, opts) => parseKey(k).toLocaleDateString(undefined, opts);
  const title = pause.kind === 'break'
    ? `${pause.label || 'Break'} until ${day(pause.until, { weekday: 'long', month: 'long', day: 'numeric' })}`
    : 'Rest day';
  return el(`<div class="rest-stop rounded-3xl bg-paper p-5 flex items-start gap-3.5 min-w-0 [overflow-wrap:anywhere]">
    <span class="w-11 h-11 rounded-full bg-sage-light text-brand flex items-center justify-center shrink-0"><i data-lucide="${pause.kind === 'break' ? 'tent' : 'sun'}" class="w-5 h-5"></i></span>
    <div class="min-w-0">
      <p class="font-display text-lg font-600">${esc(title)}</p>
      <p class="text-sm text-ink-soft mt-0.5">No daily stops scheduled today. Next learning day: <span class="font-600 text-ink">${esc(day(pause.nextKey, { weekday: 'long', month: 'long', day: 'numeric' }))}</span>.</p>
    </div>
  </div>`);
}

// ---- Optional Quick Review (only renders when something is actually due) ----
function quickReviewCard(active, plan) {
  const dueRecall = store.aiAvailable('recall') ? store.recallDueCount(active.id) : 0;
  const duePractice = store.practiceDueCount(active.id);
  const refresher = !plan.pause && !restInfo(plan.dateKey, familyCalendar()) && store.aiAvailable('test')
    ? plan.extras?.refresher : null;
  if (!dueRecall && !duePractice && !refresher) return null;

  const sec = el(`<section class="meadow-card p-4 sm:p-5 min-w-0" aria-label="Quick review">
    <h2 class="font-display text-base font-600 text-ink mb-3 flex items-center gap-2"><i data-lucide="sparkles" class="w-4 h-4 text-butter-deep"></i>Quick review ready</h2>
    <div class="grid sm:grid-cols-2 gap-2.5" id="qr-list"></div>
  </section>`);
  const list = sec.querySelector('#qr-list');

  if (dueRecall > 0) {
    const b = el(`<button class="text-left rounded-2xl bg-lavender-light p-3.5 flex items-center gap-3 card-hover min-w-0">
      <span class="w-10 h-10 rounded-full bg-lavender flex items-center justify-center shrink-0"><i data-lucide="brain" class="w-4.5 h-4.5 text-lavender-deep"></i></span>
      <span class="flex-1 min-w-0"><span class="block text-sm font-600">Active recall · ${esc(dueRecall)} due</span><span class="block text-xs text-ink-soft truncate">Quick memory check</span></span>
      <i data-lucide="chevron-right" class="w-4 h-4 text-lavender-deep shrink-0"></i>
    </button>`);
    b.onclick = () => openDueRecall();
    list.appendChild(b);
  }
  if (duePractice > 0) {
    const b = el(`<button class="text-left rounded-2xl bg-sky-light p-3.5 flex items-center gap-3 card-hover min-w-0">
      <span class="w-10 h-10 rounded-full bg-sky flex items-center justify-center shrink-0"><i data-lucide="repeat" class="w-4.5 h-4.5 text-sky-deep"></i></span>
      <span class="flex-1 min-w-0"><span class="block text-sm font-600">Spaced practice · ${esc(duePractice)} due</span><span class="block text-xs text-ink-soft truncate">Retry missed questions</span></span>
      <i data-lucide="chevron-right" class="w-4 h-4 text-sky-deep shrink-0"></i>
    </button>`);
    b.onclick = () => openDuePractice();
    list.appendChild(b);
  }
  if (refresher) {
    const b = el(`<button class="text-left rounded-2xl bg-butter-light p-3.5 flex items-center gap-3 card-hover min-w-0">
      <span class="w-10 h-10 rounded-full bg-butter flex items-center justify-center shrink-0"><i data-lucide="dumbbell" class="w-4.5 h-4.5 text-ink"></i></span>
      <span class="flex-1 min-w-0"><span class="block text-sm font-600 truncate">Refresher quiz · ${esc(refresher.name)}</span><span class="block text-xs text-butter-deep truncate">Keep an earlier ${esc(refresher.subject)} skill sharp</span></span>
      <i data-lucide="chevron-right" class="w-4 h-4 text-butter-deep shrink-0"></i>
    </button>`);
    b.onclick = () => openMasteryTest(refresher.subject, null, refresher);
    list.appendChild(b);
  }
  return sec;
}

// ---- Right Column 1: Where <Name> is at (Year-scoped progress bars + Level Check) ----
function whereAtCard(student, progress, nudge, navigate) {
  const card = el(`<section class="meadow-card p-5 min-w-0" aria-labelledby="where-h">
    <div class="flex items-start justify-between gap-2 mb-4">
      <div class="min-w-0">
        <h2 id="where-h" class="font-display text-xl font-600 [overflow-wrap:anywhere]">Where ${esc(student.name)} is at</h2>
        <p class="text-xs text-ink-faint mt-0.5">${esc(progress.subtitle)}</p>
      </div>
      <i data-lucide="trending-up" class="w-4.5 h-4.5 text-ink-faint shrink-0 mt-1"></i>
    </div>
    <div id="bars" class="space-y-3.5"></div>
    <div class="mt-4 pt-3.5 border-t border-paper-line">
      <button id="lvl-check" class="w-full text-left flex items-center justify-between gap-2 text-sm font-600 text-brand hover:text-brand-dark py-1 transition-colors">
        <span class="min-w-0">${esc(nudge?.label || 'Not sure where to start? Run 10-min Level Check')}</span>
        <i data-lucide="arrow-right" class="w-4 h-4 shrink-0"></i>
      </button>
    </div>
  </section>`);

  const bars = card.querySelector('#bars');
  progress.rows.forEach((row, idx) => {
    const barColor = idx === 0 ? 'bg-brand' : idx === 1 ? 'bg-brand-dark' : 'bg-sage-deep';
    const pct = Math.max(row.pct, row.mastered > 0 ? 8 : 0);
    const btn = el(`<button type="button" class="w-full text-left group">
      <div class="flex items-baseline justify-between gap-2 text-sm mb-1.5">
        <span class="font-600 text-ink group-hover:text-brand transition-colors truncate">${esc(row.label)}</span>
        <span class="text-xs text-ink-faint shrink-0">${esc(row.meta)}</span>
      </div>
      <div class="h-2 rounded-full bg-paper-deep overflow-hidden">
        <div class="h-full rounded-full ${esc(barColor)} transition-all" style="width:${esc(pct)}%"></div>
      </div>
    </button>`);
    btn.onclick = () => {
      if (row.kind === 'reading') navigate('learner', { id: student.id });
      else navigate('graph', { subject: row.subject });
    };
    bars.appendChild(btn);
  });

  card.querySelector('#lvl-check').onclick = () => navigate('levelset', { id: student.id });
  return card;
}

// ---- Right Column 2: This week (7 blooms + latest note + View all records) ----
function weekCard(student, navigate) {
  const days = store.recentActivityDays(student.id, 7);
  const activeDays = days.filter((d) => d.active).length;
  const today = store.activeToday(student.id);
  const records = store.recordsFor(student.id);
  const latest = records[0] || null;
  const recCount = store.recordingsFor(student.id).length;

  const flowers = days.map((d) => {
    const letter = d.date.toLocaleDateString(undefined, { weekday: 'narrow' });
    const title = d.date.toLocaleDateString(undefined, { weekday: 'short' }) + (d.active ? ' · active' : '');
    return `<div class="flex flex-col items-center gap-1">
      <span class="text-[10px] font-600 text-ink-faint">${esc(letter)}</span>
      ${weekFlower(d.active, title)}
    </div>`;
  }).join('');

  const card = el(`<section class="meadow-card p-5 min-w-0" aria-labelledby="week-h">
    <div class="flex items-start justify-between gap-2 mb-3">
      <div class="min-w-0">
        <h2 id="week-h" class="font-display text-xl font-600">This week</h2>
        <p class="text-xs text-ink-faint mt-0.5">Daily rhythm &amp; blooms</p>
      </div>
      ${today
        ? '<span class="text-[11px] font-600 px-2.5 py-0.5 rounded-full bg-sage text-ink shrink-0">Active today</span>'
        : '<i data-lucide="leaf" class="w-4.5 h-4.5 text-ink-faint shrink-0 mt-1"></i>'}
    </div>
    <div class="flex items-center justify-between gap-1 my-3" role="img" aria-label="Active ${esc(activeDays)} of the last 7 days">${flowers}</div>
    <p class="text-xs text-ink-soft text-center">${esc(activeDays)} of 7 days completed</p>
    <div class="mt-4 rounded-2xl bg-paper p-3.5 min-w-0">
      <div class="flex items-center justify-between gap-2 text-[10.5px] font-700 uppercase tracking-wider text-ink-faint mb-1">
        <span>Latest note</span>
        ${latest ? `<span>${esc(fmtDate(latest.createdAt))}</span>` : ''}
      </div>
      ${latest
        ? `<p class="text-sm text-ink-soft italic leading-snug clamp-2 [overflow-wrap:anywhere]">“${esc(latest.title || latest.note || '')}”</p>`
        : `<p class="text-xs text-ink-faint leading-relaxed">No records yet — a quick voice note or written observation shows up here.</p>`}
      <div class="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2 border-t border-paper-line/70">
        <button id="all-rec" class="text-xs font-600 text-brand hover:text-brand-dark inline-flex items-center gap-1">View all records (${esc(records.length)}) <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button>
        <button id="rec-folder" aria-label="Recordings folder" class="text-xs font-600 text-ink-soft hover:text-brand inline-flex items-center gap-1"><i data-lucide="folder" class="w-3.5 h-3.5"></i>Recordings${recCount ? ` (${esc(recCount)})` : ''}</button>
      </div>
    </div>
  </section>`);
  card.querySelector('#all-rec').onclick = () => navigate('records');
  card.querySelector('#rec-folder').onclick = () => openRecordingsLibrary();
  return card;
}
