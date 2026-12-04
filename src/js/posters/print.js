// Pure HTML document builder for printable A3 field-guide plates, 2x2 A4-tiled
// posters with crop marks, hunt sheets, and single-specimen observation sheets
// (HAR-37). Zero external requests; uses local bundled Fraunces & Lexend fonts
// and the exact AUTO_PRINT_SCRIPT whitelisted by APP_CSP.
import { esc } from '../ui.js';
import { renderSpecimenSvg } from './packs.js';

// Exact static script allowed by APP_CSP (PRINT_POPUP_SCRIPT_HASHES in
// src/js/figures/contract.js). Do not alter without updating contract.js.
const AUTO_PRINT_SCRIPT = '<script>window.onload=function(){(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(function(){window.print()},300)})}<\/script>';

const fontFaces = (fontBase) => `
  @font-face{font-family:'Fraunces Variable';src:url(${fontBase}fraunces-latin-full-normal.woff2) format('woff2-variations');font-weight:100 900;font-style:normal}
  @font-face{font-family:'Lexend Variable';src:url(${fontBase}lexend-latin-wght-normal.woff2) format('woff2-variations');font-weight:100 900;font-style:normal}
`;

function plateBodyHtml(spec) {
  const specimens = (spec.specimens || []).slice(0, 30);
  const cols = specimens.length <= 6 ? 2 : specimens.length <= 12 ? 3 : 4;
  const region = spec.region ? `<span class="region">${esc(spec.region)}</span>` : '';
  const steps = (spec.steps || []).filter(Boolean).slice(0, 5);
  return `<div class="plate-canvas">
    <header class="plate-head">
      <div class="plate-kicker"><span>HARRINGTON FIELD GUIDE</span>${region}</div>
      <h1>${esc(spec.title || 'Field-Guide Plate')}</h1>
      ${spec.subtitle ? `<p class="plate-sub">${esc(spec.subtitle)}</p>` : ''}
    </header>
    <div class="plate-grid cols-${cols}">
      ${specimens.map((s, i) => `<figure class="specimen">
        <div class="spec-num">${esc(i + 1)}</div>
        <div class="spec-art">${renderSpecimenSvg(s.art)}</div>
        <figcaption>
          <strong>${esc(s.name)}</strong>
          ${s.caption ? `<span>${esc(s.caption)}</span>` : ''}
          ${s.hint ? `<em>Look: ${esc(s.hint)}</em>` : ''}
        </figcaption>
      </figure>`).join('')}
    </div>
    <footer class="plate-foot">
      <div class="how-title">How to search for them${spec.region ? ` around ${esc(spec.region)}` : ''}</div>
      <ol class="how-steps">${steps.map(st => `<li>${esc(st)}</li>`).join('')}</ol>
      ${spec.safety ? `<p class="safety"><strong>Field safety:</strong> ${esc(spec.safety)}</p>` : ''}
    </footer>
  </div>`;
}

function huntBodyHtml(spec) {
  const specimens = (spec.specimens || []).slice(0, 16);
  const region = spec.region ? ` · ${esc(spec.region)}` : '';
  return `<div class="sheet">
    <header class="sheet-head">
      <div>
        <div class="kicker">FIELD HUNT SHEET${region}</div>
        <h1>${esc(spec.title || 'Nature Hunt')}</h1>
      </div>
      <div class="meta-lines">
        <div>Explorer: <span class="blank"></span></div>
        <div>Date: <span class="blank"></span></div>
      </div>
    </header>
    ${spec.safety ? `<p class="safety-bar"><strong>Safety first:</strong> ${esc(spec.safety)}</p>` : ''}
    <div class="hunt-grid">
      ${specimens.map((s) => `<div class="hunt-item">
        <div class="hunt-top">
          <span class="tick" aria-hidden="true"></span>
          <div class="hunt-info">
            <strong>${esc(s.name)}</strong>
            ${s.hint ? `<span class="hunt-hint">${esc(s.hint)}</span>` : s.caption ? `<span class="hunt-hint">${esc(s.caption)}</span>` : ''}
          </div>
          ${s.art ? `<div class="hunt-mini">${renderSpecimenSvg(s.art)}</div>` : ''}
        </div>
        <div class="draw-box"><span>Draw what you found</span></div>
      </div>`).join('')}
    </div>
    <section class="noticed">
      <h2>What I noticed</h2>
      <div class="rule-line"></div>
      <div class="rule-line"></div>
      <div class="rule-line"></div>
    </section>
  </div>`;
}

function observationBodyHtml(spec) {
  const first = (spec.specimens || [])[0];
  const topicLabel = spec.title || 'Field Observation';
  return `<div class="sheet obs-sheet">
    <header class="sheet-head">
      <div>
        <div class="kicker">SINGLE-SPECIMEN OBSERVATION SHEET${spec.region ? ` · ${esc(spec.region)}` : ''}</div>
        <h1>${esc(topicLabel)}</h1>
      </div>
      <div class="meta-lines">
        <div>Name: <span class="blank"></span></div>
        <div>Date: <span class="blank"></span></div>
      </div>
    </header>
    <div class="obs-row">
      <div class="obs-field"><strong>What I found:</strong> <span class="blank">${first ? esc(first.name) : ''}</span></div>
      <div class="obs-field"><strong>Where I found it:</strong> <span class="blank"></span></div>
    </div>
    <div class="obs-canvas">
      <div class="obs-caption">Draw it carefully — show shapes, patterns and colours</div>
    </div>
    <div class="obs-grid">
      <div class="obs-box">
        <h2>Three describing words</h2>
        <div class="rule-line"></div>
        <div class="rule-line"></div>
        <div class="rule-line"></div>
      </div>
      <div class="obs-box">
        <h2>Measure &amp; compare</h2>
        <p class="obs-prompt">Length or width (cm / mm):</p>
        <div class="rule-line"></div>
        <p class="obs-prompt">Heavier or lighter than a spoon?</p>
        <div class="rule-line"></div>
      </div>
    </div>
    <div class="obs-box">
      <h2>My questions &amp; what I wonder</h2>
      <div class="rule-line"></div>
      <div class="rule-line"></div>
    </div>
  </div>`;
}

const BASE_CSS = (fontBase) => `
  ${fontFaces(fontBase)}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{background:#fbf6ec;color:#2e2a24;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  body{font-family:'Lexend Variable',system-ui,sans-serif}
  h1,h2,.how-title{font-family:'Fraunces Variable',Georgia,serif}
  .plate-canvas{width:297mm;height:420mm;padding:12mm;background:#fbf6ec;display:flex;flex-direction:column;gap:5mm;border:1.5mm solid #3f6b3b;position:relative}
  .plate-head{text-align:center;border-bottom:0.6mm solid #c9b994;padding-bottom:4mm}
  .plate-kicker{display:flex;justify-content:center;gap:6mm;font-size:9pt;font-weight:700;letter-spacing:.14em;color:#3f6b3b;text-transform:uppercase;margin-bottom:2mm}
  .plate-head h1{font-size:28pt;line-height:1.1;color:#2e2a24}
  .plate-sub{font-size:11pt;color:#5f574c;margin-top:1.5mm}
  .plate-grid{flex:1;display:grid;gap:4.5mm;align-content:stretch}
  .plate-grid.cols-2{grid-template-columns:repeat(2,1fr)}
  .plate-grid.cols-3{grid-template-columns:repeat(3,1fr)}
  .plate-grid.cols-4{grid-template-columns:repeat(4,1fr)}
  .specimen{background:#fffdf8;border:0.45mm solid #d9ccb0;border-radius:3.5mm;padding:3mm;display:flex;flex-direction:column;position:relative}
  .spec-num{position:absolute;top:2.2mm;left:2.6mm;width:6mm;height:6mm;border-radius:50%;background:#e4eedf;color:#2e4f2b;font-size:8.5pt;font-weight:700;display:flex;align-items:center;justify-content:center}
  .spec-art{flex:1;display:flex;align-items:center;justify-content:center;min-height:24mm}
  .spec-art svg{width:100%;max-height:38mm}
  .specimen figcaption{margin-top:2mm;border-top:0.3mm solid #ede3cf;padding-top:1.8mm;display:flex;flex-direction:column;gap:0.6mm}
  .specimen strong{font-size:10.5pt;color:#2e2a24;line-height:1.2}
  .specimen span{font-size:8.5pt;color:#5f574c;line-height:1.28}
  .specimen em{font-style:normal;font-size:7.8pt;color:#3f6b3b;font-weight:600;margin-top:0.4mm}
  .plate-foot{background:#fffdf8;border:0.45mm solid #c9b994;border-radius:3.5mm;padding:4mm 5mm}
  .how-title{font-size:13pt;font-weight:700;color:#2e4f2b;margin-bottom:2mm}
  .how-steps{padding-left:5.5mm;display:grid;grid-template-columns:1fr 1fr;gap:1.8mm 7mm;font-size:9pt;line-height:1.35;color:#2e2a24}
  .safety{margin-top:2.5mm;padding-top:2mm;border-top:0.3mm solid #ede3cf;font-size:8.5pt;color:#5f574c}

  /* 2x2 A4 Tiling for home printers (4 sheets with corner crop marks) */
  .tile-page{width:210mm;height:297mm;padding:10mm;background:#fff;page-break-after:always;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .tile-page:last-child{page-break-after:auto}
  .tile-label{position:absolute;top:3.5mm;left:10mm;right:10mm;display:flex;justify-content:space-between;font-size:8pt;color:#6f665a}
  .tile-window{width:155mm;height:218mm;overflow:hidden;position:relative;border:0.3mm dashed #9e9384;background:#fbf6ec}
  .tile-inner{width:297mm;height:420mm;transform-origin:top left}
  .crop{position:absolute;width:6mm;height:6mm;pointer-events:none}
  .crop.tl{top:6mm;left:24mm;border-right:0.35mm solid #2e2a24;border-bottom:0.35mm solid #2e2a24}
  .crop.tr{top:6mm;right:24mm;border-left:0.35mm solid #2e2a24;border-bottom:0.35mm solid #2e2a24}
  .crop.bl{bottom:6mm;left:24mm;border-right:0.35mm solid #2e2a24;border-top:0.35mm solid #2e2a24}
  .crop.br{bottom:6mm;right:24mm;border-left:0.35mm solid #2e2a24;border-top:0.35mm solid #2e2a24}

  /* A4 / A3 Hunt Sheet & Observation Sheet */
  .sheet{width:100%;min-height:100%;padding:10mm 11mm;background:#fff;display:flex;flex-direction:column;gap:4mm}
  .sheet-head{display:flex;justify-content:space-between;align-items:flex-end;gap:6mm;border-bottom:0.6mm solid #2e2a24;padding-bottom:3mm}
  .kicker{font-size:8pt;font-weight:700;letter-spacing:.12em;color:#3f6b3b;text-transform:uppercase}
  .sheet-head h1{font-size:20pt;line-height:1.12;margin-top:0.8mm}
  .meta-lines{display:flex;flex-direction:column;gap:1.8mm;font-size:9pt;min-width:54mm}
  .blank{display:inline-block;min-width:34mm;border-bottom:0.35mm solid #2e2a24;padding:0 1mm}
  .safety-bar{font-size:8.5pt;background:#fbf6ec;border:0.35mm solid #d9ccb0;border-radius:2mm;padding:2mm 3mm;color:#2e2a24}
  .hunt-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:3mm;flex:1}
  .hunt-item{border:0.4mm solid #2e2a24;border-radius:2.5mm;padding:2.4mm;display:flex;flex-direction:column;gap:1.8mm;break-inside:avoid}
  .hunt-top{display:flex;align-items:flex-start;gap:2.2mm}
  .tick{width:5.5mm;height:5.5mm;border:0.5mm solid #2e2a24;border-radius:1mm;flex-shrink:0;margin-top:0.5mm}
  .hunt-info{flex:1;min-width:0}
  .hunt-info strong{display:block;font-size:9.5pt;line-height:1.15}
  .hunt-hint{display:block;font-size:7.6pt;color:#5f574c;line-height:1.25;margin-top:0.4mm}
  .hunt-mini{width:14mm;height:11mm;flex-shrink:0}
  .hunt-mini svg{width:100%;height:100%}
  .draw-box{height:16mm;border:0.3mm dashed #9e9384;border-radius:1.8mm;display:flex;align-items:flex-end;justify-content:flex-end;padding:1mm 1.8mm}
  .draw-box span{font-size:6.8pt;color:#8c8172}
  .noticed,.obs-box{border:0.4mm solid #2e2a24;border-radius:2.5mm;padding:3mm 4mm}
  .noticed h2,.obs-box h2{font-size:11pt;margin-bottom:2mm}
  .rule-line{height:7.5mm;border-bottom:0.3mm solid #9e9384}
  .obs-sheet{gap:5mm}
  .obs-row{display:grid;grid-template-columns:1fr 1fr;gap:4mm;font-size:10pt}
  .obs-field .blank{min-width:44mm}
  .obs-canvas{flex:1;min-height:105mm;border:0.5mm solid #2e2a24;border-radius:3mm;display:flex;align-items:flex-end;justify-content:center;padding:3mm}
  .obs-caption{font-size:8.5pt;color:#6f665a}
  .obs-grid{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
  .obs-prompt{font-size:8.5pt;color:#5f574c;margin-top:2mm}
`;

export function posterDocument(spec, { kind = 'plate', paper = 'a3', fontBase = '/vendor/fonts/', autoPrint = true } = {}) {
  const safeKind = ['plate', 'hunt', 'observation'].includes(kind) ? kind : 'plate';
  const effectivePaper = safeKind === 'observation' ? 'a4' : paper;
  const pageRule = effectivePaper === 'a3' ? 'A3 portrait' : 'A4 portrait';

  let body;
  if (safeKind === 'plate' && effectivePaper === 'a4-tiled') {
    const inner = plateBodyHtml(spec);
    // Four tiles covering 297mm x 420mm with ~6.5mm overlap for clean taping.
    const tiles = [
      { label: 'Tile 1 of 4 · Top-Left', tx: 0, ty: 0 },
      { label: 'Tile 2 of 4 · Top-Right', tx: -142, ty: 0 },
      { label: 'Tile 3 of 4 · Bottom-Left', tx: 0, ty: -202 },
      { label: 'Tile 4 of 4 · Bottom-Right', tx: -142, ty: -202 },
    ];
    body = tiles.map(t => `<section class="tile-page">
      <div class="tile-label"><span>${esc(spec.title || 'Field-Guide Plate')}</span><span>${esc(t.label)} · Trim along dashed line &amp; tape</span></div>
      <div class="crop tl"></div><div class="crop tr"></div><div class="crop bl"></div><div class="crop br"></div>
      <div class="tile-window"><div class="tile-inner" style="transform:translate(${t.tx}mm,${t.ty}mm)">${inner}</div></div>
    </section>`).join('');
  } else if (safeKind === 'plate') {
    body = plateBodyHtml(spec);
  } else if (safeKind === 'hunt') {
    body = huntBodyHtml(spec);
  } else {
    body = observationBodyHtml(spec);
  }

  return `<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><title>${esc(spec.title || 'Harrington Field Guide')}</title><style>@page{size:${pageRule};margin:0}${BASE_CSS(fontBase)}</style></head><body>${body}${autoPrint ? AUTO_PRINT_SCRIPT : ''}</body></html>`;
}
