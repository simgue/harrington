// Projects & Journal (HAR-72): first-class multi-day investigations with
// interactive step roadmaps, linked curriculum topics, voice/note journal
// integration, and ACARA coverage switcher — matching the Storybook Meadow
// Stitch redesign.
import { getData } from '../data.js';
import * as store from '../store.js';
import { el, esc, fmtDate, openModal, refreshIcons, toast } from '../ui.js';
import { openRecordForm, renderRecords } from './records.js';
import { openRecorder } from '../recorder.js';
import { renderCoverage } from './coverage.js';
import { learnerYear } from '../curriculum.js';
import { countLabel } from '../format.js';

const PROJECT_SPARKS = [
  {
    title: 'Backyard Bug Hotel',
    subject: 'Science',
    summary: 'Design and build a small habitat for native bees and garden pollinators using natural materials.',
    steps: [
      'Sketch a simple plan and gather twigs, bark, and pinecones',
      'Sort materials by length and pack them snugly into a frame',
      'Observe visitors over three days and record what you spot',
    ],
  },
  {
    title: 'Bake with Fractions',
    subject: 'Mathematics',
    summary: 'Double and halve a family recipe using measuring cups to see halves, quarters, and thirds in action.',
    steps: [
      'Choose a recipe and list every fractional measurement',
      'Halve or double the ingredients together before mixing',
      'Explain how two quarters equal one half in a quick voice note',
    ],
  },
  {
    title: 'Volcanoes & Earth Layers',
    subject: 'Science',
    summary: 'Explore how volcanoes form, build a baking-soda model, and label the parts of a cross-section.',
    steps: [
      'Draw and label a volcano cross-section from magma chamber to crater',
      'Build and test a small kitchen-science eruption',
      'Tell the story of what happened and why pressure builds',
    ],
  },
  {
    title: 'Build a Solar Oven',
    subject: 'Science',
    summary: 'Use a cardboard box and foil to capture sunlight and measure how warm it gets across the afternoon.',
    steps: [
      'Line a small box with foil and angle the lid to catch sunlight',
      'Measure the temperature every 15 minutes and note the change',
      'Test melting a square of chocolate or cheese and explain why it worked',
    ],
  },
];

export function renderProjects(params, { navigate }) {
  const active = store.activeStudent();
  const root = el(`<div class="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7 fade-up"></div>`);
  if (!active) {
    root.appendChild(el(`<p class="text-ink-soft">Add a student to start a project.</p>`));
    return root;
  }

  const tab = params.id === 'journal' ? 'journal' : params.id === 'coverage' ? 'coverage' : 'active';
  const projects = store.projectsFor(active.id);
  const activeProjects = projects.filter(p => p.status !== 'done');
  const readySteps = activeProjects.filter(p => (p.steps || []).some(s => !s.done)).length;
  const year = learnerYear(active);

  // ---- Header ----
  const header = el(`<header class="flex flex-wrap items-start justify-between gap-4 mb-5">
    <div class="min-w-0 flex-1 basis-60">
      <p class="text-[11px] font-700 uppercase tracking-[0.14em] text-brand mb-1">Parent &amp; learner studio${year ? ' · Australian Curriculum v9' : ''}</p>
      <h1 class="font-display text-2xl sm:text-[34px] leading-tight font-600">Projects &amp; Journal</h1>
      <p class="text-sm text-ink-soft mt-1 [overflow-wrap:anywhere]">Multi-day self-directed investigations for ${esc(active.name)} with linked curriculum outcomes and quick voice journals.</p>
    </div>
    <div class="flex flex-wrap items-center gap-2 shrink-0">
      <button id="new-proj" class="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-brand hover:bg-brand-dark text-white text-sm font-600 shadow-soft transition-colors">
        <i data-lucide="plus" class="w-4 h-4"></i>New Project
      </button>
    </div>
  </header>`);
  header.querySelector('#new-proj').onclick = () => openProjectForm(active);
  root.appendChild(header);

  // ---- Segmented Switcher ----
  const bar = el(`<div class="flex flex-wrap items-center justify-between gap-3 mb-6">
    <div role="tablist" aria-label="Projects and journal sections" class="inline-flex flex-wrap gap-1 p-1 rounded-full bg-paper-deep border border-paper-line/70 max-w-full">
      <button type="button" role="tab" data-tab="active" aria-selected="${tab === 'active' ? 'true' : 'false'}" class="px-4 h-10 rounded-full text-sm font-600 transition-colors ${tab === 'active' ? 'bg-paper-card text-ink shadow-soft' : 'text-ink-soft hover:text-ink'}">Active Projects (${esc(activeProjects.length)})</button>
      <button type="button" role="tab" data-tab="journal" aria-selected="${tab === 'journal' ? 'true' : 'false'}" class="px-4 h-10 rounded-full text-sm font-600 transition-colors ${tab === 'journal' ? 'bg-paper-card text-ink shadow-soft' : 'text-ink-soft hover:text-ink'}">Journal &amp; Voice</button>
      <button type="button" role="tab" data-tab="coverage" aria-selected="${tab === 'coverage' ? 'true' : 'false'}" class="px-4 h-10 rounded-full text-sm font-600 transition-colors ${tab === 'coverage' ? 'bg-paper-card text-ink shadow-soft' : 'text-ink-soft hover:text-ink'}">ACARA Coverage</button>
    </div>
    <p class="text-xs text-ink-soft flex items-center gap-2">
      <span class="w-2 h-2 rounded-full bg-butter shrink-0"></span>
      <span>${esc(countLabel(readySteps, 'step'))} ready for today · ${esc(countLabel(activeProjects.length, 'project'))} ongoing</span>
    </p>
  </div>`);
  bar.querySelectorAll('[role="tab"]').forEach(btn => {
    btn.onclick = () => {
      const next = btn.dataset.tab;
      if (next === 'active') navigate('projects');
      else navigate('projects', { id: next });
    };
  });
  root.appendChild(bar);

  if (tab === 'journal') {
    root.appendChild(renderRecords({}, { navigate, embedded: true }));
    refreshIcons();
    return root;
  }

  if (tab === 'coverage') {
    root.appendChild(renderCoverage({}, { navigate }));
    refreshIcons();
    return root;
  }

  // ---- Active Projects Grid ----
  const d = getData();
  if (projects.length === 0) {
    const empty = el(`<section class="meadow-card p-6 sm:p-8 text-center mb-6">
      <span class="w-12 h-12 rounded-full bg-sage-light text-brand flex items-center justify-center mx-auto mb-3"><i data-lucide="folder-kanban" class="w-6 h-6"></i></span>
      <h2 class="font-display text-xl font-600">Start your first multi-day project</h2>
      <p class="text-sm text-ink-soft max-w-md mx-auto mt-1.5">Pick a spark below or turn any curiosity from Topic Finder into a 3-step investigation. The next step shows up automatically on Today.</p>
      <div class="flex flex-wrap items-center justify-center gap-2.5 mt-4">
        <button id="empty-new" class="inline-flex items-center gap-1.5 h-11 px-5 rounded-full bg-brand hover:bg-brand-dark text-white text-sm font-600 transition-colors"><i data-lucide="plus" class="w-4 h-4"></i>New Project</button>
        <button id="empty-find" class="inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-paper border border-paper-line hover:border-brand/40 text-sm font-600 text-ink transition-colors"><i data-lucide="search" class="w-4 h-4 text-brand"></i>Search any topic</button>
      </div>
    </section>`);
    empty.querySelector('#empty-new').onclick = () => openProjectForm(active);
    empty.querySelector('#empty-find').onclick = () => navigate('find');
    root.appendChild(empty);
  } else {
    const grid = el(`<div class="grid md:grid-cols-2 gap-5 mb-6"></div>`);
    projects.forEach(project => grid.appendChild(projectCard(project, active, d, navigate)));
    root.appendChild(grid);
  }

  // ---- Turn a curiosity into a project ----
  root.appendChild(sparksCard(active, navigate));

  // ---- Recent journal evidence linked to projects ----
  root.appendChild(recentProjectEvidenceCard(active, projects, navigate));

  refreshIcons();
  return root;
}

function projectCard(project, student, d, navigate) {
  const steps = Array.isArray(project.steps) ? project.steps : [];
  const doneCount = steps.filter(s => s.done).length;
  const nextIdx = steps.findIndex(s => !s.done);
  const pct = steps.length ? Math.round((doneCount / steps.length) * 100) : (project.status === 'done' ? 100 : 0);
  const isDone = project.status === 'done';
  const stepBadge = isDone
    ? 'Completed'
    : steps.length
      ? `Step ${nextIdx >= 0 ? nextIdx + 1 : steps.length} of ${steps.length} · ${project.status === 'paused' ? 'Paused' : 'Active'}`
      : (project.status === 'paused' ? 'Paused' : 'Active');
  const linkedTopics = (project.topicIds || []).map(id => d.byId.get(id)).filter(Boolean);

  const card = el(`<article class="project-card meadow-card p-5 sm:p-6 flex flex-col min-w-0">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-600 ${isDone ? 'bg-sage text-brand-dark' : 'bg-sage-light text-brand-dark'}">
        <span class="w-1.5 h-1.5 rounded-full bg-brand"></span>
        <span>${esc(stepBadge)}</span>
      </span>
      <div class="flex items-center gap-1.5">
        ${project.subject ? `<span class="text-xs font-500 text-ink-soft">${esc(project.subject)}</span>` : ''}
        <button type="button" class="proj-edit w-9 h-9 rounded-full hover:bg-paper flex items-center justify-center text-ink-faint hover:text-ink" aria-label="Edit project ${esc(project.title)}" title="Edit project"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
        <button type="button" class="proj-del w-9 h-9 rounded-full hover:bg-paper flex items-center justify-center text-ink-faint hover:text-[#a4473a]" aria-label="Delete project ${esc(project.title)}" title="Delete project"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
      </div>
    </div>

    <h2 class="font-display text-xl sm:text-2xl font-600 leading-snug [overflow-wrap:anywhere]">${esc(project.title)}</h2>
    ${project.summary ? `<p class="text-sm text-ink-soft mt-1.5 leading-relaxed [overflow-wrap:anywhere]">${esc(project.summary)}</p>` : ''}

    <div class="mt-4 rounded-2xl bg-paper p-3.5">
      <div class="flex items-center justify-between text-xs font-600 mb-1.5">
        <span class="text-ink">Project Progress</span>
        <span class="text-brand-dark">${esc(doneCount)} of ${esc(countLabel(steps.length, 'step'))} done</span>
      </div>
      <div class="h-2 rounded-full bg-paper-deep overflow-hidden">
        <div class="h-full rounded-full bg-brand transition-all" style="width:${esc(pct)}%"></div>
      </div>
    </div>

    <p class="text-[11px] font-700 uppercase tracking-wider text-ink-faint mt-4 mb-2">Project step roadmap</p>
    <div class="steps space-y-2 flex-1"></div>

    ${linkedTopics.length ? `<div class="mt-4 pt-3 border-t border-paper-line/80">
      <p class="text-[10.5px] font-700 uppercase tracking-wider text-ink-faint mb-2">Linked curriculum outcomes</p>
      <div class="topics flex flex-wrap gap-1.5"></div>
    </div>` : ''}

    <div class="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-paper-line/80">
      <button type="button" class="proj-continue inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-brand hover:bg-brand-dark text-white text-sm font-600 transition-colors">
        <span>${nextIdx >= 0 ? `Continue Step ${esc(nextIdx + 1)}` : 'Reopen project'}</span>
        <i data-lucide="chevron-right" class="w-4 h-4"></i>
      </button>
      <button type="button" class="proj-log inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-paper border border-paper-line hover:border-brand/40 text-sm font-600 text-ink transition-colors">
        <i data-lucide="mic" class="w-4 h-4 text-brand"></i>+ Log Note or Voice
      </button>
    </div>
  </article>`);

  const stepsWrap = card.querySelector('.steps');
  if (!steps.length) {
    stepsWrap.appendChild(el(`<p class="text-xs text-ink-faint">No steps yet — edit this project to add a few steps.</p>`));
  } else {
    steps.forEach((step, idx) => {
      const isNext = idx === nextIdx;
      const btn = el(`<button type="button" aria-pressed="${step.done ? 'true' : 'false'}" class="step-row w-full text-left rounded-2xl p-3 flex items-start gap-3 transition-colors border ${isNext ? 'bg-butter-light/90 border-butter shadow-soft' : step.done ? 'bg-paper/70 border-paper-line/70' : 'bg-paper border-paper-line/70 hover:border-brand/40'}">
        <span class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 text-xs font-700 ${step.done ? 'bg-brand text-white' : isNext ? 'bg-paper-card border border-butter-deep/40 text-ink' : 'bg-paper-card border border-paper-line text-ink-faint'}">
          ${step.done ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : `<span>${esc(idx + 1)}</span>`}
        </span>
        <span class="flex-1 min-w-0">
          <span class="flex flex-wrap items-center gap-2">
            <span class="text-sm font-600 leading-snug [overflow-wrap:anywhere] ${step.done ? 'line-through text-ink-soft' : 'text-ink'}">${esc(step.text)}</span>
            ${isNext ? '<span class="text-[10px] font-700 uppercase tracking-wide px-2 py-0.5 rounded-full bg-butter text-ink">Next up</span>' : ''}
          </span>
        </span>
      </button>`);
      btn.onclick = () => {
        store.toggleProjectStep(student.id, project.id, step.id);
        toast(step.done ? 'Step marked incomplete' : 'Step completed!', 'success');
      };
      stepsWrap.appendChild(btn);
    });
  }

  const topicsWrap = card.querySelector('.topics');
  if (topicsWrap) {
    linkedTopics.forEach(t => {
      const chip = el(`<button type="button" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sage-light text-brand-dark text-xs font-600 hover:bg-sage transition-colors max-w-full">
        <span class="w-1.5 h-1.5 rounded-full bg-brand shrink-0"></span>
        <span class="truncate">${esc(t.name)}</span>
      </button>`);
      chip.onclick = () => navigate('topic', { id: t.id });
      topicsWrap.appendChild(chip);
    });
  }

  card.querySelector('.proj-continue').onclick = () => {
    if (nextIdx >= 0) {
      const nextStep = steps[nextIdx];
      if (nextStep?.topicId && d.byId.has(nextStep.topicId)) {
        navigate('topic', { id: nextStep.topicId });
      } else {
        store.toggleProjectStep(student.id, project.id, nextStep.id);
        toast(`Completed Step ${nextIdx + 1}!`, 'success');
      }
    } else {
      store.updateProject(student.id, project.id, { status: 'active' });
      toast('Project reopened', 'success');
    }
  };
  card.querySelector('.proj-log').onclick = () => openProjectLogChooser(student, project, d);
  card.querySelector('.proj-edit').onclick = () => openProjectForm(student, project);
  card.querySelector('.proj-del').onclick = () => {
    if (confirm(`Delete project “${project.title}”? Linked journal records are kept.`)) {
      store.removeProject(student.id, project.id);
      toast('Project removed', 'success');
    }
  };

  return card;
}

function openProjectLogChooser(student, project, d) {
  const firstTopic = (project.topicIds || []).map(id => d.byId.get(id)).find(Boolean) || null;
  const opts = {
    projectId: project.id,
    coverageTopicIds: project.topicIds || [],
    source: { kind: 'project', key: project.id },
  };
  const hasTopics = Array.isArray(project.topicIds) && project.topicIds.length > 0;
  const body = el(`<div class="p-5 sm:p-6">
    <h3 class="font-display text-lg font-600 mb-1">Log evidence for ${esc(project.title)}</h3>
    <p class="text-sm text-ink-soft mb-4">Your note or recording links directly to this project${hasTopics ? ' and its curriculum topics' : ''}.</p>
    <div class="grid sm:grid-cols-2 gap-2.5">
      <button id="pl-note" class="flex items-center gap-3 p-3.5 rounded-2xl bg-paper hover:bg-brand-light text-left transition-colors">
        <span class="w-10 h-10 rounded-full bg-sage-light text-brand flex items-center justify-center shrink-0"><i data-lucide="pencil-line" class="w-4.5 h-4.5"></i></span>
        <span><span class="block text-sm font-600">Written note</span><span class="block text-xs text-ink-soft">Observation or milestone</span></span>
      </button>
      <button id="pl-voice" class="flex items-center gap-3 p-3.5 rounded-2xl bg-paper hover:bg-brand-light text-left transition-colors">
        <span class="w-10 h-10 rounded-full bg-butter text-ink flex items-center justify-center shrink-0"><i data-lucide="mic" class="w-4.5 h-4.5"></i></span>
        <span><span class="block text-sm font-600">Voice note</span><span class="block text-xs text-ink-soft">Record their explanation</span></span>
      </button>
    </div>
  </div>`);
  const m = openModal(body);
  body.querySelector('#pl-note').onclick = () => { m.close(); openRecordForm(student.id, firstTopic, opts); };
  body.querySelector('#pl-voice').onclick = () => { m.close(); openRecorder(student.id, firstTopic, null, opts); };
  refreshIcons();
}

function sparksCard(student, navigate) {
  const interests = store.interestsFor(student.id).chips || [];
  const card = el(`<section class="meadow-card p-5 sm:p-6 mb-6 min-w-0">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <div class="flex items-center gap-3 min-w-0">
        <span class="w-10 h-10 rounded-full bg-butter-light text-butter-deep flex items-center justify-center shrink-0"><i data-lucide="lightbulb" class="w-5 h-5"></i></span>
        <div class="min-w-0">
          <h2 class="font-display text-lg font-600">Turn a curiosity into a project</h2>
          <p class="text-xs text-ink-soft [overflow-wrap:anywhere]">Pick a spark from ${esc(student.name)}'s interests or search the curriculum map to scaffold a 3-step investigation.</p>
        </div>
      </div>
      <button id="explore-lib" class="text-xs font-600 text-brand hover:text-brand-dark inline-flex items-center gap-1 shrink-0">Explore curriculum library <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i></button>
    </div>
    <div class="sparks flex flex-wrap gap-2"></div>
  </section>`);
  card.querySelector('#explore-lib').onclick = () => navigate('graph');
  const wrap = card.querySelector('.sparks');

  PROJECT_SPARKS.forEach(spark => {
    const b = el(`<button type="button" class="inline-flex items-center gap-2 h-10 px-3.5 rounded-full bg-paper border border-paper-line hover:border-brand/40 text-xs font-600 text-ink transition-colors">
      <span>${esc(spark.title)}</span>
      <span class="text-ink-faint font-normal">${esc(spark.subject)}</span>
    </button>`);
    b.onclick = () => openProjectForm(student, spark);
    wrap.appendChild(b);
  });

  interests.slice(0, 3).forEach(chip => {
    const b = el(`<button type="button" class="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-butter-light hover:bg-butter text-xs font-600 text-ink transition-colors">
      <i data-lucide="sparkles" class="w-3.5 h-3.5 text-butter-deep"></i>
      <span>${esc(chip)} project</span>
    </button>`);
    b.onclick = () => openProjectForm(student, {
      title: `${chip} Investigation`,
      summary: `A hands-on multi-day project exploring ${chip.toLowerCase()}.`,
      steps: [
        `Brainstorm three questions about ${chip.toLowerCase()}`,
        'Build, draw, or experiment to test an idea',
        'Share what we discovered in a short voice note',
      ],
    });
    wrap.appendChild(b);
  });

  const searchBtn = el(`<button type="button" class="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-sage-light hover:bg-sage text-xs font-600 text-brand-dark transition-colors">
    <i data-lucide="search" class="w-3.5 h-3.5"></i>Search any topic → Start as Project
  </button>`);
  searchBtn.onclick = () => navigate('find');
  wrap.appendChild(searchBtn);

  return card;
}

function recentProjectEvidenceCard(student, projects, navigate) {
  const all = store.recordsFor(student.id);
  const byId = new Map(projects.map(p => [p.id, p]));
  const linked = all.filter(r => r.projectId && byId.has(r.projectId));
  const shown = (linked.length ? linked : all).slice(0, 2);

  const card = el(`<section class="meadow-card p-5 sm:p-6 min-w-0">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <p class="text-[11px] font-700 uppercase tracking-wider text-ink-faint">${linked.length ? 'Recent journal evidence linked to projects' : 'Recent journal notes'}</p>
      <button id="view-journal" class="text-xs font-600 text-brand hover:text-brand-dark inline-flex items-center gap-1">View all records (${esc(all.length)}) <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button>
    </div>
    <div id="ev-grid" class="grid sm:grid-cols-2 gap-3"></div>
  </section>`);
  card.querySelector('#view-journal').onclick = () => navigate('projects', { id: 'journal' });
  const grid = card.querySelector('#ev-grid');

  if (!shown.length) {
    grid.appendChild(el(`<p class="text-sm text-ink-faint sm:col-span-2">Notes and voice observations you log during projects appear here automatically.</p>`));
    return card;
  }

  shown.forEach(r => {
    const proj = r.projectId ? byId.get(r.projectId) : null;
    grid.appendChild(el(`<div class="rounded-2xl bg-paper p-3.5 min-w-0">
      <div class="flex items-center justify-between gap-2 text-xs text-ink-faint mb-1">
        <span class="capitalize font-600 text-brand">${esc(r.type)}</span>
        <span>${esc(fmtDate(r.createdAt))}</span>
      </div>
      <p class="text-sm text-ink-soft leading-snug clamp-2 [overflow-wrap:anywhere]">“${esc(r.title || r.note || '')}”</p>
      ${proj ? `<p class="text-[11px] font-600 text-brand-dark mt-2 truncate">${esc(proj.title)}</p>` : ''}
    </div>`));
  });
  return card;
}

/**
 * Opens the modal to create a new multi-day project or edit an existing one.
 */
export function openProjectForm(student, initial = null) {
  if (!student) { toast('Add a student first', 'error'); return null; }
  const isEdit = !!(initial && initial.id);
  const existingSteps = Array.isArray(initial?.steps)
    ? initial.steps.map(s => (typeof s === 'string' ? s : s.text)).filter(Boolean)
    : [];
  const defaultStepsText = existingSteps.length ? existingSteps.join('\n') : '';
  const fieldCls = 'w-full px-3.5 py-2.5 rounded-xl border border-paper-line bg-paper text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand';

  const body = el(`<div class="p-5 sm:p-6">
    <h3 class="font-display text-xl font-600 mb-1">${isEdit ? 'Edit project' : 'New multi-day project'}</h3>
    <p class="text-xs text-ink-faint mb-4">Break an interest into 2–5 calm steps. The next step shows up on Today automatically.</p>
    <form id="pf" class="space-y-3.5">
      <div>
        <label for="pf-title" class="text-sm font-medium block mb-1">Project title</label>
        <input id="pf-title" name="title" required maxlength="200" value="${esc(initial?.title || '')}" placeholder="e.g. Backyard Bug Hotel" class="${fieldCls}" />
      </div>
      <div class="grid sm:grid-cols-2 gap-3">
        <div>
          <label for="pf-subject" class="text-sm font-medium block mb-1">Subject or theme <span class="text-ink-faint font-normal">(optional)</span></label>
          <input id="pf-subject" name="subject" maxlength="80" value="${esc(initial?.subject || '')}" placeholder="e.g. Science, History & STEM" class="${fieldCls}" />
        </div>
        ${isEdit ? `<div>
          <label for="pf-status" class="text-sm font-medium block mb-1">Status</label>
          <select id="pf-status" name="status" class="${fieldCls}">
            <option value="active" ${initial.status === 'active' ? 'selected' : ''}>Active</option>
            <option value="paused" ${initial.status === 'paused' ? 'selected' : ''}>Paused</option>
            <option value="done" ${initial.status === 'done' ? 'selected' : ''}>Completed</option>
          </select>
        </div>` : ''}
      </div>
      <div>
        <label for="pf-summary" class="text-sm font-medium block mb-1">Goal or description <span class="text-ink-faint font-normal">(optional)</span></label>
        <textarea id="pf-summary" name="summary" rows="2" maxlength="1000" placeholder="What will you build, test, or discover together?" class="${fieldCls} resize-none">${esc(initial?.summary || '')}</textarea>
      </div>
      <div>
        <label for="pf-steps" class="text-sm font-medium block mb-1">Steps <span class="text-ink-faint font-normal">(one per line)</span></label>
        <textarea id="pf-steps" name="steps" rows="4" placeholder="Sketch a simple plan&#10;Gather materials and build&#10;Test and share what we noticed" class="${fieldCls} resize-none">${esc(defaultStepsText)}</textarea>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" id="pf-cancel" class="h-11 px-4 rounded-full bg-paper text-sm font-medium">Cancel</button>
        <button type="submit" class="h-11 px-5 rounded-full bg-brand hover:bg-brand-dark text-white text-sm font-600 transition-colors">${isEdit ? 'Save project' : 'Create project'}</button>
      </div>
    </form>
  </div>`);

  const m = openModal(body);
  body.querySelector('#pf-cancel').onclick = () => m.close();
  body.querySelector('#pf').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const title = String(fd.get('title') || '').trim();
    if (!title) return;
    const summary = String(fd.get('summary') || '').trim();
    const subject = String(fd.get('subject') || '').trim();
    const lines = String(fd.get('steps') || '').split('\n').map(l => l.trim()).filter(Boolean);
    if (isEdit) {
      const prevSteps = Array.isArray(initial.steps) ? initial.steps : [];
      const steps = lines.map((text, idx) => {
        const prev = prevSteps[idx];
        return prev && prev.text === text ? prev : { id: prev?.id || `st_${Date.now().toString(36)}_${idx}`, text, done: prev?.text === text ? !!prev.done : false, ...(prev?.topicId ? { topicId: prev.topicId } : {}) };
      });
      store.updateProject(student.id, initial.id, {
        title,
        summary,
        subject,
        status: String(fd.get('status') || initial.status || 'active'),
        steps,
      });
      toast('Project updated', 'success');
    } else {
      store.addProject(student.id, {
        title,
        summary,
        subject,
        targetTopicId: initial?.targetTopicId,
        topicIds: initial?.topicIds || [],
        steps: lines.length ? lines : ['Explore the idea together and jot a quick note'],
      });
      toast('Project created', 'success');
    }
    m.close();
  };
  refreshIcons();
  body.querySelector('#pf-title').focus();
  return m;
}
