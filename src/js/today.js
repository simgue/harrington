// Unified daily planning engine for Today (HAR-71): merges daily choices,
// calendar topics, phonics reading stage, active projects, and year-scoped
// progression into one calm, de-duplicated queue of up to 3 stops.
//
// Pure core functions (`buildTodayPlan`, `buildYearProgress`) take plain data
// so they can be unit-tested without the store; `todayPlan` and
// `yearProgressSummary` wire them to live store state.
import { getData, topicAge } from './data.js';
import * as store from './store.js';
import { ageCeiling } from './daily.js';
import { recommendedNext, todaysChoices } from './mastery.js';
import { keyOf, topicsOn, dailyExtras, pauseInfo, familyCalendar } from './scheduler.js';
import { learnerYear, topicStandards, yearLabel, yearsLabel } from './curriculum.js';
import { booksFor, knownCode, normalizeReading, readingSummary, stageOf } from './phonics/reading.js';
import { sequenceById } from './phonics/sequence.js';

const EARLY_READER_MAX_AGE = 8;
const CORE_SUBJECTS = ['Mathematics', 'English', 'Science'];

function subjectShort(subject) {
  if (subject === 'Mathematics') return 'Maths';
  if (subject === 'Personal & Social Development') return 'Personal & Social';
  return subject || 'Topic';
}

function topicBadge(topic, year, standardsIndex) {
  if (standardsIndex) {
    const linked = topicStandards(topic, standardsIndex);
    const match = (year && linked.find((s) => s.yearLevels.includes(year))) || linked[0];
    if (match) {
      const yText = year && match.yearLevels.includes(year) ? yearLabel(year) : yearsLabel(match.yearLevels);
      return `${yText ? `${yText} ` : ''}${subjectShort(topic.subject)} · ${match.code}`;
    }
  }
  return topic.domain || topic.subject || '';
}

function makeTopicStop(topic, {
  index,
  status = 'none',
  laneKey = null,
  alternative = null,
  picked = false,
  year = null,
  standardsIndex = null,
  minutes = 15,
  eyebrowOverride = null,
} = {}) {
  const isWorking = status === 'learning' || status === 'practicing';
  const verb = eyebrowOverride || (isWorking ? 'Working on' : 'Up next');
  return {
    id: `topic:${topic.id}`,
    number: index,
    kind: 'topic',
    topic,
    status,
    laneKey,
    alternative,
    picked,
    eyebrow: `Stop ${index} · ${verb} · ${subjectShort(topic.subject)}`,
    badge: topicBadge(topic, year, standardsIndex),
    title: topic.name,
    description: topic.description || `${topic.domain || topic.subject} — ready to explore together.`,
    minutes,
  };
}

function makeReadingStop(reading, { index, bank } = {}) {
  const r = normalizeReading(reading);
  const seq = sequenceById(r.sequence);
  const reached = stageOf(r);
  const totalStages = seq.stages.length;
  const stageIdx = reached > 0 ? Math.min(reached, totalStages) - 1 : 0;
  const stage = seq.stages[stageIdx];
  const nextStage = reached < totalStages ? seq.stages[reached] : null;
  const displayStage = reached > 0 ? stage : seq.stages[0];
  const soundsList = displayStage?.graphemes?.length
    ? displayStage.graphemes.join(', ')
    : (displayStage?.note || 'blending');
  const code = knownCode(r);
  const { within } = booksFor(code, bank);
  const featuredBook = within[0] || null;
  const title = reached > 0
    ? `${displayStage.label}: ${soundsList}`
    : `Start ${displayStage.label} sounds: ${soundsList}`;
  const description = reached > 0
    ? (featuredBook
      ? `Quick 8-minute fluency practise: Practise Sheet ${reached} or read “${featuredBook.title}” together.`
      : `${readingSummary(r)} Open a Practise Sheet or decodable book together.`)
    : 'Tick the sounds they know or run the 2-minute reading check to unlock matched books and Practise Sheets.';
  return {
    id: `reading:stage-${reached}`,
    number: index,
    kind: 'reading',
    reading: r,
    stageNumber: reached,
    totalStages,
    nextStage,
    featuredBook,
    bookCount: within.length,
    eyebrow: `Stop ${index} · Reading & Phonics`,
    badge: '8 min fluency',
    title,
    description,
    minutes: 8,
  };
}

function makeProjectStop(project, { index } = {}) {
  const steps = Array.isArray(project.steps) ? project.steps : [];
  const doneCount = steps.filter((s) => s && s.done).length;
  const nextStepIdx = steps.findIndex((s) => s && !s.done);
  const nextStep = nextStepIdx >= 0 ? steps[nextStepIdx] : null;
  const stepNum = nextStepIdx >= 0 ? nextStepIdx + 1 : Math.max(1, steps.length);
  return {
    id: `project:${project.id}`,
    number: index,
    kind: 'project',
    project,
    nextStep,
    stepNum,
    totalSteps: steps.length,
    doneSteps: doneCount,
    eyebrow: `Stop ${index} · Active project${steps.length ? ` · Step ${stepNum} of ${steps.length}` : ''}`,
    badge: project.subject || 'Project',
    title: project.title,
    description: nextStep ? `Next up: ${nextStep.text}` : (project.summary || 'Review what you built and log a quick note.'),
    minutes: 15,
  };
}

/**
 * Pure builder for Today's 3 Stops: returns a calm, de-duplicated list of up to
 * 3 stops across topics, phonics reading, and active projects.
 */
export function buildTodayPlan({
  age = 6,
  year = null,
  pause = null,
  choices = {},
  calendarTopics = [],
  recommended = [],
  reading = null,
  projects = [],
  levelsetObserveCount = 0,
  totalMastered = 0,
  standardsIndex = null,
  statusOf = () => 'none',
  bank,
} = {}) {
  const levelCheckNudge = levelsetObserveCount > 0
    ? { kind: 'observe', count: levelsetObserveCount, label: `${levelsetObserveCount} topic${levelsetObserveCount === 1 ? '' : 's'} waiting for a quick check` }
    : totalMastered === 0
      ? { kind: 'start', count: 0, label: 'Not sure where to start? Run 10-min Level Check' }
      : { kind: 'refine', count: 0, label: 'Run a 10-min Level Check' };

  if (pause) {
    return { pause, stops: [], estimatedMinutes: 0, levelCheckNudge };
  }

  const stops = [];
  const usedTopicIds = new Set();
  const usedLanes = new Set();

  const pickOption = (laneKey) => {
    const lane = choices?.[laneKey];
    if (!lane || !Array.isArray(lane.options) || !lane.options.length) return null;
    const picked = lane.pick ? lane.options.find((t) => t && t.id === lane.pick) : null;
    const primary = picked || lane.options.find((t) => t && !usedTopicIds.has(t.id)) || null;
    if (!primary) return null;
    const alternative = lane.options.find((t) => t && t.id !== primary.id && !usedTopicIds.has(t.id)) || null;
    return { topic: primary, laneKey, alternative, picked: !!picked };
  };

  // ---- Stop 1: Primary focus (picked numeracy/literacy, else active topic, else best numeracy/recommended) ----
  const numChoice = pickOption('numeracy');
  const litChoice = pickOption('literacy');
  let stop1Candidate = null;
  if (numChoice?.picked) stop1Candidate = numChoice;
  else if (litChoice?.picked) stop1Candidate = litChoice;
  else {
    const activeRec = recommended.find((r) => r?.topic && (r.status === 'learning' || r.status === 'practicing'));
    const activeCal = calendarTopics.find((t) => t && ['learning', 'practicing'].includes(statusOf(t.id)));
    if (activeRec) {
      const matchLane = numChoice?.topic?.id === activeRec.topic.id ? numChoice : litChoice?.topic?.id === activeRec.topic.id ? litChoice : null;
      stop1Candidate = matchLane || { topic: activeRec.topic, laneKey: null, alternative: null, picked: false };
    } else if (activeCal) {
      stop1Candidate = { topic: activeCal, laneKey: null, alternative: null, picked: false };
    } else if (numChoice) {
      stop1Candidate = numChoice;
    } else if (litChoice) {
      stop1Candidate = litChoice;
    } else if (calendarTopics[0]) {
      stop1Candidate = { topic: calendarTopics[0], laneKey: null, alternative: null, picked: false };
    } else if (recommended[0]?.topic) {
      stop1Candidate = { topic: recommended[0].topic, laneKey: null, alternative: null, picked: false };
    }
  }

  if (stop1Candidate?.topic) {
    usedTopicIds.add(stop1Candidate.topic.id);
    if (stop1Candidate.laneKey) usedLanes.add(stop1Candidate.laneKey);
    stops.push(makeTopicStop(stop1Candidate.topic, {
      index: stops.length + 1,
      status: statusOf(stop1Candidate.topic.id),
      laneKey: stop1Candidate.laneKey,
      alternative: stop1Candidate.alternative,
      picked: stop1Candidate.picked,
      year,
      standardsIndex,
      minutes: 15,
    }));
  }

  // ---- Stop 2: Phonics Reading (for early readers or configured reading), else Literacy / 2nd core topic ----
  const r = normalizeReading(reading);
  const showReadingStop = r.graphemes.length > 0 || age <= EARLY_READER_MAX_AGE;
  if (showReadingStop) {
    stops.push(makeReadingStop(r, { index: stops.length + 1, bank }));
  } else {
    const secondLane = stop1Candidate?.laneKey === 'literacy' ? pickOption('numeracy') : pickOption('literacy');
    const secondTopic = secondLane?.topic && !usedTopicIds.has(secondLane.topic.id)
      ? secondLane
      : (() => {
        const cal = calendarTopics.find((t) => t && !usedTopicIds.has(t.id) && t.subject !== stops[0]?.topic?.subject);
        if (cal) return { topic: cal, laneKey: null, alternative: null, picked: false };
        const rec = recommended.find((entry) => entry?.topic && !usedTopicIds.has(entry.topic.id) && entry.topic.subject !== stops[0]?.topic?.subject);
        if (rec) return { topic: rec.topic, laneKey: null, alternative: null, picked: false };
        return null;
      })();
    if (secondTopic?.topic) {
      usedTopicIds.add(secondTopic.topic.id);
      if (secondTopic.laneKey) usedLanes.add(secondTopic.laneKey);
      stops.push(makeTopicStop(secondTopic.topic, {
        index: stops.length + 1,
        status: statusOf(secondTopic.topic.id),
        laneKey: secondTopic.laneKey,
        alternative: secondTopic.alternative,
        picked: secondTopic.picked,
        year,
        standardsIndex,
        minutes: 15,
      }));
    }
  }

  // ---- Stop 3: Active Multi-Day Project, else distinct Literacy / Calendar / Explore topic ----
  const activeProject = (Array.isArray(projects) ? projects : []).find((p) => p && p.status === 'active');
  if (activeProject) {
    stops.push(makeProjectStop(activeProject, { index: stops.length + 1 }));
  } else {
    const unusedLit = !usedLanes.has('literacy') ? pickOption('literacy') : null;
    const unusedNum = !usedLanes.has('numeracy') ? pickOption('numeracy') : null;
    let third = null;
    if (unusedLit?.topic && !usedTopicIds.has(unusedLit.topic.id)) {
      third = unusedLit;
    } else if (unusedNum?.topic && !usedTopicIds.has(unusedNum.topic.id)) {
      third = unusedNum;
    } else {
      const cal = calendarTopics.find((t) => t && !usedTopicIds.has(t.id));
      if (cal) {
        third = { topic: cal, laneKey: null, alternative: null, picked: false };
      } else {
        const usedSubjects = new Set(stops.map((s) => s.topic?.subject).filter(Boolean));
        const recDiff = recommended.find((entry) => entry?.topic && !usedTopicIds.has(entry.topic.id) && !usedSubjects.has(entry.topic.subject));
        const recAny = recommended.find((entry) => entry?.topic && !usedTopicIds.has(entry.topic.id));
        const chosen = recDiff || recAny;
        if (chosen) third = { topic: chosen.topic, laneKey: null, alternative: null, picked: false };
      }
    }
    if (third?.topic) {
      usedTopicIds.add(third.topic.id);
      stops.push(makeTopicStop(third.topic, {
        index: stops.length + 1,
        status: statusOf(third.topic.id),
        laneKey: third.laneKey,
        alternative: third.alternative,
        picked: third.picked,
        year,
        standardsIndex,
        minutes: 12,
      }));
    }
  }

  const estimatedMinutes = stops.reduce((sum, s) => sum + (s.minutes || 0), 0);
  return { pause: null, stops, estimatedMinutes, levelCheckNudge };
}

/**
 * Year- or age-band-scoped progression bars ("Foundation Maths: 4 of 18 topics",
 * "Phonics Reading: Set 2 of 11 sets", "Foundation English: 3 of 14 topics") so
 * parents see realistic, encouraging progress instead of "0% of 1,845".
 */
export function buildYearProgress({
  age = 6,
  year = null,
  topics = [],
  standardsIndex = null,
  statusOf = () => 'none',
  reading = null,
  topicAgeFn = topicAge,
} = {}) {
  const scopeLabel = year ? yearLabel(year) : `Age ${age}`;
  const rows = [];

  const subjects = CORE_SUBJECTS.filter((sub) => topics.some((t) => t.subject === sub));
  for (const subject of subjects) {
    const subTopics = topics.filter((t) => t.subject === subject);
    let pool = [];
    if (year && standardsIndex) {
      pool = subTopics.filter((t) => topicStandards(t, standardsIndex).some((s) => s.yearLevels.includes(year)));
    }
    if (!pool.length) {
      const ceil = ageCeiling(age, subTopics, topicAgeFn);
      const floor = Math.max(0, Math.min(age, ceil) - 1);
      pool = subTopics.filter((t) => {
        const ta = topicAgeFn(t);
        return ta >= floor && ta <= ceil;
      });
      if (!pool.length) pool = subTopics.filter((t) => topicAgeFn(t) <= ceil);
    }
    if (!pool.length) continue;
    let mastered = 0;
    let inProgress = 0;
    for (const t of pool) {
      const st = statusOf(t.id);
      if (st === 'mastered') mastered += 1;
      else if (st === 'learning' || st === 'practicing') inProgress += 1;
    }
    const pct = pool.length ? Math.round((mastered / pool.length) * 100) : 0;
    rows.push({
      id: `subject:${subject}`,
      kind: 'subject',
      subject,
      label: `${scopeLabel} ${subjectShort(subject)}`,
      mastered,
      inProgress,
      total: pool.length,
      pct,
      meta: `${mastered} of ${pool.length} ${pool.length === 1 ? 'topic' : 'topics'}`,
    });
  }

  const r = normalizeReading(reading);
  const showReading = r.graphemes.length > 0 || age <= EARLY_READER_MAX_AGE;
  if (showReading) {
    const seq = sequenceById(r.sequence);
    const totalStages = seq.stages.length;
    const stage = stageOf(r);
    const readingRow = {
      id: 'reading',
      kind: 'reading',
      subject: 'Reading',
      label: 'Phonics Reading',
      mastered: stage,
      inProgress: 0,
      total: totalStages,
      pct: totalStages ? Math.round((stage / totalStages) * 100) : 0,
      meta: stage > 0 ? `Set ${stage} of ${totalStages} sets` : `Not set · ${totalStages} sets`,
    };
    // Place Phonics Reading right after Maths, matching the Storybook Meadow card.
    const insertAt = rows.length >= 1 ? 1 : 0;
    rows.splice(insertAt, 0, readingRow);
  }

  // Keep the card calm and scannable: at most 3 core progression bars.
  return {
    scopeLabel,
    subtitle: year ? `Current ${yearLabel(year)} progression` : `Current age-${age} progression`,
    rows: rows.slice(0, 3),
  };
}

/** Store-connected wrapper returning Today's 3 Stops for `student`. */
export function todayPlan(student, dateKey = keyOf(new Date())) {
  if (!student) return { pause: null, stops: [], estimatedMinutes: 0, levelCheckNudge: null, choices: {}, extras: {} };
  const d = getData();
  const age = store.studentAge(student) || 6;
  const year = learnerYear(student);
  const pause = pauseInfo(dateKey, familyCalendar());
  const choices = pause ? {} : todaysChoices(student.id, dateKey);
  const calendarTopics = pause ? [] : topicsOn(student, dateKey);
  const extras = pause ? {} : dailyExtras(student, dateKey);
  const recommended = pause ? [] : recommendedNext(student.id, 8);
  const reading = store.readingFor(student.id);
  const levelsetObserveCount = store.levelsetFor(student.id).observe.length;
  const prog = store.progressFor(student.id);
  const totalMastered = Object.values(prog).filter((v) => v && v.status === 'mastered').length;

  const plan = buildTodayPlan({
    age,
    year,
    pause,
    choices,
    calendarTopics,
    recommended,
    reading,
    projects: store.projectsFor(student.id),
    levelsetObserveCount,
    totalMastered,
    standardsIndex: d.standards?.index || null,
    statusOf: (id) => store.statusOf(student.id, id),
  });
  return { ...plan, choices, extras, dateKey };
}

/** Store-connected wrapper returning year- or age-scoped progression rows. */
export function yearProgressSummary(student) {
  if (!student) return { scopeLabel: '', subtitle: '', rows: [] };
  const d = getData();
  return buildYearProgress({
    age: store.studentAge(student) || 6,
    year: learnerYear(student),
    topics: d.topics,
    standardsIndex: d.standards?.index || null,
    statusOf: (id) => store.statusOf(student.id, id),
    reading: store.readingFor(student.id),
  });
}

/** Next stop on today's plan after finishing `excludeTopicId`, or null. */
export function nextTodayStop(student, excludeTopicId = null) {
  const plan = todayPlan(student);
  return plan.stops.find((s) => s.kind !== 'topic' || s.topic.id !== excludeTopicId) || null;
}
