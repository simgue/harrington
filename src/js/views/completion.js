// Post-activity completion loop (HAR-71): celebrates finishing a lesson,
// teaching guide, or check, offers 1-tap status + note/voice logging, and
// leads directly to the next stop on Today's plan.
import * as store from '../store.js';
import { el, esc, openModal, refreshIcons, toast } from '../ui.js';
import { nextTodayStop } from '../today.js';
import { openRecordForm } from './records.js';
import { openRecorder } from '../recorder.js';
import { canObserve, openObservation } from './observation.js';

/**
 * Opens a warm, calm completion modal after finishing a topic activity.
 */
export function openCompletion({ student = store.activeStudent(), topic, navigate = null, onDone = null } = {}) {
  if (!student || !topic) return null;
  const current = store.statusOf(student.id, topic.id);
  const next = nextTodayStop(student, topic.id);

  const body = el(`<div class="p-5 sm:p-6">
    <div class="flex items-start gap-3 mb-4">
      <span class="w-11 h-11 rounded-full bg-sage-light flex items-center justify-center shrink-0">
        <i data-lucide="flower-2" class="w-5.5 h-5.5 text-brand"></i>
      </span>
      <div class="min-w-0">
        <p class="text-xs font-600 uppercase tracking-wide text-brand">Nice work today</p>
        <h3 class="font-display text-xl font-600 leading-tight mt-0.5 [overflow-wrap:anywhere]">How did ${esc(topic.name)} go?</h3>
        <p class="text-sm text-ink-soft mt-1">Choose where ${esc(student.name)} is at, optionally jot a quick note, then head to the next stop.</p>
      </div>
    </div>

    <div class="grid sm:grid-cols-3 gap-2 mb-4" role="group" aria-label="Update topic progress">
      <button type="button" data-status="learning" class="status-btn flex flex-col items-start gap-1 p-3 rounded-2xl border text-left transition-colors ${current === 'learning' ? 'bg-brand-light border-brand' : 'bg-paper border-paper-line hover:border-brand/40'}">
        <span class="text-sm font-600 text-ink">Still exploring</span>
        <span class="text-xs text-ink-soft">Keep it on the path</span>
      </button>
      <button type="button" data-status="practicing" class="status-btn flex flex-col items-start gap-1 p-3 rounded-2xl border text-left transition-colors ${current === 'practicing' ? 'bg-brand-light border-brand' : 'bg-paper border-paper-line hover:border-brand/40'}">
        <span class="text-sm font-600 text-ink">Good progress</span>
        <span class="text-xs text-ink-soft">Practising well</span>
      </button>
      <button type="button" data-status="mastered" class="status-btn flex flex-col items-start gap-1 p-3 rounded-2xl border text-left transition-colors ${current === 'mastered' ? 'bg-brand-light border-brand' : 'bg-paper border-paper-line hover:border-brand/40'}">
        <span class="text-sm font-600 text-ink">Mastered it!</span>
        <span class="text-xs text-ink-soft">Ready for what unlocks</span>
      </button>
    </div>

    <div class="flex flex-wrap gap-2 pb-4 mb-4 border-b border-paper-line">
      <button type="button" id="cmp-note" class="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-paper border border-paper-line text-sm font-medium text-ink hover:border-brand/40"><i data-lucide="pencil-line" class="w-4 h-4 text-brand"></i>Add quick note</button>
      <button type="button" id="cmp-voice" class="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-paper border border-paper-line text-sm font-medium text-ink hover:border-brand/40"><i data-lucide="mic" class="w-4 h-4 text-[#a4473a]"></i>Record voice</button>
      ${canObserve(topic) ? `<button type="button" id="cmp-obs" class="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-paper border border-paper-line text-sm font-medium text-ink hover:border-brand/40"><i data-lucide="eye" class="w-4 h-4 text-brand"></i>Observation check</button>` : ''}
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2">
      <button type="button" id="cmp-done" class="h-11 px-4 rounded-full bg-paper text-sm font-medium text-ink-soft hover:text-ink">Back to Today</button>
      <button type="button" id="cmp-next" class="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-brand hover:bg-brand-dark text-white text-sm font-600 transition-colors">
        <span>${next ? `Up next: ${esc(next.title)}` : 'All done for today'}</span>
        <i data-lucide="arrow-right" class="w-4 h-4 shrink-0"></i>
      </button>
    </div>
  </div>`);

  const m = openModal(body);
  const labels = { learning: 'Marked as exploring', practicing: 'Marked as practising', mastered: `${topic.name} marked mastered` };

  body.querySelectorAll('.status-btn').forEach((btn) => {
    btn.onclick = () => {
      const nextStatus = btn.dataset.status;
      store.setStatus(student.id, topic.id, nextStatus);
      body.querySelectorAll('.status-btn').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('bg-brand-light', on);
        b.classList.toggle('border-brand', on);
        b.classList.toggle('bg-paper', !on);
        b.classList.toggle('border-paper-line', !on);
      });
      toast(labels[nextStatus] || 'Progress saved', 'success');
    };
  });

  body.querySelector('#cmp-note').onclick = () => {
    m.close();
    openRecordForm(student.id, topic);
  };
  body.querySelector('#cmp-voice').onclick = () => {
    m.close();
    openRecorder(student.id, topic);
  };
  body.querySelector('#cmp-obs')?.addEventListener('click', () => {
    m.close();
    openObservation(topic, student);
  });
  body.querySelector('#cmp-done').onclick = () => {
    m.close();
    if (onDone) onDone();
    else if (navigate) navigate('dashboard');
  };
  body.querySelector('#cmp-next').onclick = () => {
    m.close();
    if (!navigate) return;
    if (!next) { navigate('dashboard'); return; }
    if (next.kind === 'reading') navigate('learner', { id: student.id, sub: 'books' });
    else if (next.kind === 'project') navigate('projects');
    else if (next.topic) navigate('topic', { id: next.topic.id });
    else navigate('dashboard');
  };
  refreshIcons();
  return m;
}

/**
 * Compact footer strip placed at the bottom of a lesson or teaching guide modal.
 */
export function completionFooter({ student = store.activeStudent(), topic, navigate = null, onBeforeOpen = null } = {}) {
  const bar = el(`<div class="rounded-2xl bg-sage-light/70 border border-sage p-3.5 flex flex-wrap items-center justify-between gap-3">
    <div class="min-w-0">
      <p class="text-sm font-600 text-ink">Finished this together?</p>
      <p class="text-xs text-ink-soft">Log how it went and jump straight to the next stop.</p>
    </div>
    <button type="button" class="cmp-open inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-brand hover:bg-brand-dark text-white text-sm font-600 transition-colors shrink-0">
      <i data-lucide="check-circle-2" class="w-4 h-4"></i>Mark done &amp; next
    </button>
  </div>`);
  bar.querySelector('.cmp-open').onclick = () => {
    if (onBeforeOpen) onBeforeOpen();
    openCompletion({ student, topic, navigate });
  };
  return bar;
}
