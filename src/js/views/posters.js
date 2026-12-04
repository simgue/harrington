// Printable A3 Field-Guide Posters, 2x2 A4-Tiled Posters, Hunt Sheets, and
// Observation Sheets per topic (HAR-37). Works completely offline with zero AI
// calls and zero outbound network requests. Finished hunts log directly as
// observation records linked to the topic.
import * as store from '../store.js';
import { el, esc, openModal, refreshIcons, toast } from '../ui.js';
import {
  CURATED_PACKS,
  customTemplateForTopic,
  formatSpecimensText,
  matchPackForTopic,
  parseSpecimensText,
  renderSpecimenSvg,
} from '../posters/packs.js';
import { posterDocument } from '../posters/print.js';

export function openPosterStudio(topic, { initialKind = 'plate' } = {}) {
  const active = store.activeStudent();
  const matched = matchPackForTopic(topic);
  const initialPack = matched || customTemplateForTopic(topic);

  const state = {
    kind: ['plate', 'hunt', 'observation'].includes(initialKind) ? initialKind : 'plate',
    paper: initialKind === 'plate' ? 'a3' : 'a4',
    packId: initialPack.id,
    title: initialPack.title,
    subtitle: initialPack.subtitle || '',
    region: initialPack.regionDefault || '',
    safety: initialPack.safety || '',
    stepsText: (initialPack.steps || []).join('\n'),
    specimensText: formatSpecimensText(initialPack.specimens || []),
    artLookup: new Map((initialPack.specimens || []).map(s => [s.name.toLowerCase(), s.art || ''])),
  };

  const applyPack = (pack) => {
    state.packId = pack.id;
    state.title = pack.title;
    state.subtitle = pack.subtitle || '';
    state.region = pack.regionDefault || '';
    state.safety = pack.safety || '';
    state.stepsText = (pack.steps || []).join('\n');
    state.specimensText = formatSpecimensText(pack.specimens || []);
    state.artLookup = new Map((pack.specimens || []).map(s => [s.name.toLowerCase(), s.art || '']));
  };

  const currentSpec = () => ({
    title: state.title.trim() || (topic?.name || 'Field Guide'),
    subtitle: state.subtitle.trim(),
    region: state.region.trim(),
    safety: state.safety.trim(),
    steps: state.stepsText.split(/\r?\n/).map(s => s.trim()).filter(Boolean),
    specimens: parseSpecimensText(state.specimensText, state.artLookup),
  });

  const wrap = el(`<div class="p-5 sm:p-6"></div>`);
  const modal = openModal(wrap, { wide: true });

  const render = () => {
    const spec = currentSpec();
    const specimenCount = spec.specimens.length;
    const paperChoices = state.kind === 'plate'
      ? [
          { id: 'a3', label: 'A3 single sheet' },
          { id: 'a4-tiled', label: 'A4 tiled (2×2 with crop marks)' },
        ]
      : state.kind === 'hunt'
        ? [
            { id: 'a4', label: 'A4 portrait' },
            { id: 'a3', label: 'A3 large sheet' },
          ]
        : [{ id: 'a4', label: 'A4 observation sheet' }];
    if (!paperChoices.some(p => p.id === state.paper)) state.paper = paperChoices[0].id;

    wrap.innerHTML = '';
    const header = el(`<div class="flex items-start justify-between gap-3 mb-4">
      <div class="flex-1 min-w-0">
        <p class="text-[11px] font-700 uppercase tracking-[0.14em] text-brand">Offline print studio · No AI needed</p>
        <h2 class="font-display text-2xl font-600 leading-tight mt-0.5">Field-guide posters &amp; hunt sheets</h2>
        <p class="text-sm text-ink-soft mt-1">Print A3 plates, home-printer 2×2 A4 tiles, hunt sheets, or observation pages for <strong>${esc(topic?.name || 'this topic')}</strong>.</p>
      </div>
      <button type="button" id="ps-close" class="w-10 h-10 rounded-full hover:bg-paper flex items-center justify-center text-ink-soft shrink-0" aria-label="Close"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>`);
    header.querySelector('#ps-close').onclick = () => modal.close();
    wrap.appendChild(header);

    const kindButtons = [
      { id: 'plate', label: 'Field-guide poster' },
      { id: 'hunt', label: 'Hunt sheet' },
      { id: 'observation', label: 'Observation sheet' },
    ];
    const paperTag = state.paper === 'a4-tiled' ? '4× A4 tiles' : state.paper.toUpperCase();

    // Kind & pack selectors
    const controls = el(`<div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex flex-wrap gap-1 p-1 rounded-full bg-paper-deep border border-paper-line" role="group" aria-label="Sheet type">
          ${kindButtons.map(k => `<button type="button" data-kind="${esc(k.id)}" aria-pressed="${state.kind === k.id ? 'true' : 'false'}" class="px-3.5 h-9 rounded-full text-xs font-600 transition-colors ${state.kind === k.id ? 'bg-brand text-white' : 'text-ink-soft hover:text-ink'}">${esc(k.label)}</button>`).join('')}
        </div>
        <div class="inline-flex flex-wrap gap-1 p-1 rounded-full bg-paper border border-paper-line" role="group" aria-label="Paper size">
          ${paperChoices.map(p => `<button type="button" data-paper="${esc(p.id)}" aria-pressed="${state.paper === p.id ? 'true' : 'false'}" class="px-3 h-8 rounded-full text-xs font-600 transition-colors ${state.paper === p.id ? 'bg-sage-light text-brand-dark' : 'text-ink-soft hover:text-ink'}">${esc(p.label)}</button>`).join('')}
        </div>
      </div>

      <div>
        <p class="text-xs font-600 text-ink-faint mb-1.5">Content pack</p>
        <div class="flex flex-wrap gap-2">
          ${CURATED_PACKS.map(pk => `<button type="button" data-pack="${esc(pk.id)}" class="px-3 py-1.5 rounded-full text-xs font-600 border transition-colors ${state.packId === pk.id ? 'bg-brand-light border-brand text-brand-dark' : 'bg-paper border-paper-line text-ink-soft hover:text-ink'}">${esc(pk.title)}${matched && matched.id === pk.id ? ' · Matched' : ''}</button>`).join('')}
          <button type="button" data-pack="custom" class="px-3 py-1.5 rounded-full text-xs font-600 border transition-colors ${state.packId === 'custom' ? 'bg-brand-light border-brand text-brand-dark' : 'bg-paper border-paper-line text-ink-soft hover:text-ink'}">Custom (type your own)</button>
        </div>
      </div>

      <div class="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] gap-4 items-start">
        <div class="space-y-3 bg-paper rounded-2xl border border-paper-line p-4">
          <div class="grid sm:grid-cols-2 gap-3">
            <label class="block text-xs font-600 text-ink-soft">Poster / sheet title
              <input id="ps-title" type="text" maxlength="100" value="${esc(state.title)}" class="mt-1 w-full h-10 px-3 rounded-xl border border-paper-line bg-paper-card text-sm text-ink font-normal" />
            </label>
            <label class="block text-xs font-600 text-ink-soft">Local area / region (kept on this device)
              <input id="ps-region" type="text" maxlength="80" value="${esc(state.region)}" placeholder="e.g. Melbourne & Victoria" class="mt-1 w-full h-10 px-3 rounded-xl border border-paper-line bg-paper-card text-sm text-ink font-normal" />
            </label>
          </div>
          <label class="block text-xs font-600 text-ink-soft">Specimens (one per line: Name — caption | where to look)
            <textarea id="ps-specimens" rows="6" class="mt-1 w-full p-3 rounded-xl border border-paper-line bg-paper-card text-xs text-ink font-normal leading-relaxed">${esc(state.specimensText)}</textarea>
          </label>
          <label class="block text-xs font-600 text-ink-soft">How to search for them (one step per line)
            <textarea id="ps-steps" rows="3" class="mt-1 w-full p-3 rounded-xl border border-paper-line bg-paper-card text-xs text-ink font-normal leading-relaxed">${esc(state.stepsText)}</textarea>
          </label>
        </div>

        <div class="bg-paper rounded-2xl border border-paper-line p-4">
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <p class="text-xs font-700 uppercase tracking-wider text-brand">Preview · ${esc(specimenCount)} ${specimenCount === 1 ? 'specimen' : 'specimens'}</p>
            <span class="text-[11px] text-ink-faint">${esc(paperTag)}</span>
          </div>
          <div class="rounded-xl bg-paper-card border border-brand/30 p-3">
            <p class="font-display text-base font-600 text-center">${esc(spec.title)}</p>
            ${spec.region ? `<p class="text-[11px] text-brand text-center font-600">${esc(spec.region)}</p>` : ''}
            <div class="grid grid-cols-3 gap-2 mt-3" id="ps-preview-grid"></div>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-paper-line">
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" id="ps-print" class="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-brand hover:bg-brand-dark text-white text-sm font-600 transition-colors">
            <i data-lucide="printer" class="w-4 h-4"></i>Print / Save as PDF
          </button>
          ${active ? `<button type="button" id="ps-log" class="inline-flex items-center gap-2 h-11 px-4 rounded-full bg-butter hover:bg-butter/85 text-ink text-sm font-600 transition-colors">
            <i data-lucide="check-circle-2" class="w-4 h-4"></i>Log finished hunt
          </button>` : ''}
        </div>
        <p class="text-xs text-ink-faint">Choose “Save as PDF” in your browser’s print dialog to take to a print shop.</p>
      </div>
    </div>`);

    const pGrid = controls.querySelector('#ps-preview-grid');
    spec.specimens.slice(0, 6).forEach(s => {
      pGrid.appendChild(el(`<div class="rounded-lg bg-paper border border-paper-line p-1.5 text-center">
        <div class="h-12 flex items-center justify-center overflow-hidden">${renderSpecimenSvg(s.art)}</div>
        <span class="block text-[10.5px] font-600 text-ink truncate mt-1">${esc(s.name)}</span>
      </div>`));
    });
    if (spec.specimens.length > 6) {
      pGrid.appendChild(el(`<p class="col-span-3 text-[11px] text-center text-ink-faint mt-1">+ ${esc(spec.specimens.length - 6)} more specimens on the printed sheet</p>`));
    }

    controls.querySelectorAll('[data-kind]').forEach(btn => {
      btn.onclick = () => { state.kind = btn.dataset.kind; render(); };
    });
    controls.querySelectorAll('[data-paper]').forEach(btn => {
      btn.onclick = () => { state.paper = btn.dataset.paper; render(); };
    });
    controls.querySelectorAll('[data-pack]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.pack;
        const pack = id === 'custom' ? customTemplateForTopic(topic) : CURATED_PACKS.find(p => p.id === id);
        if (pack) { applyPack(pack); render(); }
      };
    });
    const syncInputs = () => {
      state.title = controls.querySelector('#ps-title').value;
      state.region = controls.querySelector('#ps-region').value;
      state.specimensText = controls.querySelector('#ps-specimens').value;
      state.stepsText = controls.querySelector('#ps-steps').value;
    };
    controls.querySelector('#ps-title').oninput = syncInputs;
    controls.querySelector('#ps-region').oninput = syncInputs;
    controls.querySelector('#ps-specimens').oninput = syncInputs;
    controls.querySelector('#ps-steps').oninput = syncInputs;

    controls.querySelector('#ps-print').onclick = () => {
      syncInputs();
      const s = currentSpec();
      if (!s.specimens.length) { toast('Add at least one specimen first', 'error'); return; }
      const win = window.open('', '_blank', 'width=980,height=760');
      if (!win) { toast('Allow pop-ups to open the print sheet', 'error'); return; }
      const html = posterDocument(s, { kind: state.kind, paper: state.paper, fontBase: `${location.origin}/vendor/fonts/` });
      win.document.open();
      win.document.write(html);
      win.document.close();
    };

    controls.querySelector('#ps-log')?.addEventListener('click', () => {
      syncInputs();
      const s = currentSpec();
      const listPreview = s.specimens.slice(0, 6).map(x => x.name).join(', ');
      store.addRecord(active.id, {
        type: 'observation',
        title: `Completed hunt: ${s.title}`,
        note: `Field observation${s.region ? ` (${s.region})` : ''}. Looked for: ${listPreview}${s.specimens.length > 6 ? '…' : ''}.`,
        topicId: topic?.id || null,
        topicName: topic?.name || null,
        rating: 4,
      });
      toast('Hunt logged as an observation record!', 'success');
      modal.close();
    });

    wrap.appendChild(controls);
    refreshIcons();
  };

  render();
  return modal;
}
