// Child-safe topic card (HAR-73), opened from the child view: the topic,
// read-aloud speaker button, "Can you…?" prompts, hands-on ideas, cheerful
// "I did it!" celebration button, and "Tell about it" voice recorder.
// No tests, scores or percentages.
import * as store from '../store.js';
import { subjectMeta } from '../data.js';
import { el, esc, refreshIcons, toast, openModal } from '../ui.js';
import { activityIdeas } from '../resources.js';
import { openRecorder } from '../recorder.js';
import { growthIcon, stageForStatus, GROWTH } from '../meadow.js';
import { howItWorksFrame } from './howitworks.js';
import { canYouPrompt } from '../phrasing.js';
import { speakAloud } from './kidmode.js';

// The static ideas are written for grown-ups; drop any that are about scores.
function childIdeas(topic) {
  return activityIdeas(topic).filter(a => !/\bscore\b/i.test(`${a.title} ${a.body}`));
}

export function openChildTopic(topic, { onComplete = null } = {}) {
  const student = store.activeStudent();
  if (!student) { toast('Add a student first', 'error'); return; }
  if (!topic) { toast('Ask a grown-up to pick something new'); return; }
  const meta = subjectMeta(topic.subject);
  const currentStatus = store.statusOf(student.id, topic.id);
  const stage = stageForStatus(currentStatus, true);
  const prompts = (topic.evidence || []).map(canYouPrompt).filter(Boolean).slice(0, 5);
  const ideas = childIdeas(topic);

  const body = el(`<div class="p-5 sm:p-6">
    <div class="flex items-start gap-3">
      ${growthIcon(stage, 56)}
      <div class="flex-1 min-w-0">
        <p class="text-sm font-600 flex items-center gap-1.5" style="color:${esc(meta.color)}"><i data-lucide="${esc(meta.icon)}" class="w-4 h-4"></i>${esc(topic.subject)}</p>
        <h2 class="font-display text-2xl font-600 leading-tight [overflow-wrap:anywhere]">${esc(topic.name)}</h2>
        <p class="text-sm font-600" style="color:${esc(GROWTH[stage].color)}">${esc(GROWTH[stage].kid)}</p>
      </div>
      <button type="button" id="ct-say" class="w-11 h-11 rounded-full bg-butter-light hover:bg-butter text-ink flex items-center justify-center shrink-0" aria-label="Read aloud" title="Read aloud"><i data-lucide="volume-2" class="w-5 h-5"></i></button>
    </div>
    <section class="mt-5 ct-how hidden" aria-labelledby="ct-how">
      <h3 id="ct-how" class="font-display text-xl font-600 mb-2">See how it works</h3>
    </section>
    ${prompts.length ? `<section class="mt-5" aria-labelledby="ct-try">
      <h3 id="ct-try" class="font-display text-xl font-600 mb-2">Try these</h3>
      <ul class="space-y-2">${prompts.map(p => `<li class="meadow-card px-4 py-3 flex gap-3 text-[15px] leading-snug"><i data-lucide="sparkle" class="w-5 h-5 shrink-0 text-butter-deep mt-0.5"></i><span>${esc(p)}</span></li>`).join('')}</ul>
    </section>` : ''}
    ${ideas.length ? `<section class="mt-5" aria-labelledby="ct-ideas">
      <h3 id="ct-ideas" class="font-display text-xl font-600 mb-2">Things to try with a grown-up</h3>
      <div class="grid gap-2.5">${ideas.map(a => `<div class="rounded-2xl bg-paper border border-paper-line p-4 flex gap-3">
        <span class="w-10 h-10 rounded-full bg-paper-card flex items-center justify-center shrink-0" style="color:${esc(meta.color)}"><i data-lucide="${esc(a.icon)}" class="w-5 h-5"></i></span>
        <span class="min-w-0"><span class="block font-600">${esc(a.title)}</span><span class="block text-sm text-ink-soft leading-snug mt-0.5">${esc(a.body)}</span></span>
      </div>`).join('')}</div>
    </section>` : ''}
    <div class="mt-6 space-y-2.5">
      <button type="button" id="did-it" class="w-full h-14 rounded-full bg-brand hover:bg-brand-dark text-paper-card font-display text-lg font-600 flex items-center justify-center gap-2.5 shadow-soft transition-colors">
        <i data-lucide="flower-2" class="w-5 h-5 text-butter"></i>I did it!
      </button>
      <button type="button" id="tell" class="w-full h-12 rounded-full bg-butter hover:bg-butter/85 text-ink font-display text-base font-600 flex items-center justify-center gap-2.5 transition-colors">
        <i data-lucide="mic" class="w-4.5 h-4.5"></i>Tell about it
      </button>
      <button type="button" id="done" class="w-full px-4 py-2.5 rounded-full text-ink-soft font-medium hover:bg-paper transition-colors">Back to my trail</button>
    </div>
  </div>`);

  const figure = howItWorksFrame(topic);
  if (figure) {
    const how = body.querySelector('.ct-how');
    how.appendChild(figure);
    how.classList.remove('hidden');
  }

  const m = openModal(body, { wide: true });
  body.querySelector('#ct-say').onclick = () => {
    const firstPrompt = prompts[0] ? ` ${prompts[0]}` : '';
    speakAloud(`${topic.name}.${firstPrompt}`);
  };
  body.querySelector('#did-it').onclick = () => {
    if (currentStatus !== 'mastered') {
      store.setStatus(student.id, topic.id, 'practicing');
    }
    toast(`Way to go, ${student.name}! Your garden grew today!`, 'success');
    m.close();
    if (onComplete) onComplete();
  };
  body.querySelector('#tell').onclick = () => { m.close(); openRecorder(student.id, topic); };
  body.querySelector('#done').onclick = () => m.close();
  refreshIcons();
  return m;
}
