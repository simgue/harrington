// Unit tests for HAR-37 printable A3 field-guide posters, 2x2 A4-tiled posters,
// hunt sheets, observation sheets, curated packs, and HTML escaping.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURATED_PACKS,
  customTemplateForTopic,
  formatSpecimensText,
  matchPackForTopic,
  parseSpecimensText,
  renderSpecimenSvg,
} from '../src/js/posters/packs.js';
import { posterDocument } from '../src/js/posters/print.js';

test('curated packs include Geology (12 specimens), Minibeasts, and Leaves & Seeds with SVG art', () => {
  assert.equal(CURATED_PACKS.length, 3);
  const rocks = CURATED_PACKS.find(p => p.id === 'geology-rocks');
  assert.ok(rocks);
  assert.equal(rocks.specimens.length, 12);
  for (const pack of CURATED_PACKS) {
    assert.ok(pack.steps.length >= 3);
    for (const s of pack.specimens) {
      const svg = renderSpecimenSvg(s.art);
      assert.match(svg, /^<svg /);
      assert.doesNotMatch(svg, /Draw here/, `curated specimen ${s.name} should have custom art`);
    }
  }
  assert.match(renderSpecimenSvg(''), /Draw here/);
});

test('matchPackForTopic matches geology, minibeasts, and plant topics automatically', () => {
  assert.equal(matchPackForTopic({ subject: 'Science', domain: 'Earth', name: 'Types of rocks and minerals' })?.id, 'geology-rocks');
  assert.equal(matchPackForTopic({ subject: 'Science', domain: 'Biology', name: 'Backyard insects and pollinators' })?.id, 'minibeasts');
  assert.equal(matchPackForTopic({ subject: 'Science', domain: 'Botany', name: 'How seeds and leaves grow' })?.id, 'leaves-seeds');
  assert.equal(matchPackForTopic({ subject: 'Mathematics', domain: 'Algebra', name: 'Linear equations' }), null);
});

test('parseSpecimensText round-trips formatSpecimensText and preserves known art keys', () => {
  const rocks = CURATED_PACKS[0];
  const lookup = new Map(rocks.specimens.map(s => [s.name.toLowerCase(), s.art]));
  const text = formatSpecimensText(rocks.specimens);
  const parsed = parseSpecimensText(text, lookup);
  assert.equal(parsed.length, rocks.specimens.length);
  assert.equal(parsed[0].name, 'Granite');
  assert.equal(parsed[0].art, 'granite');
  assert.match(parsed[0].hint, /Creek pebbles/);
});

test('posterDocument builds A3 plate, 2x2 A4-tiled plate with crop marks, hunt sheet, and observation sheet safely', () => {
  const spec = {
    title: 'Rocks & <script>alert(1)</script>',
    subtitle: 'Local field plate',
    region: 'Melbourne & Victoria',
    safety: 'Stay on tracks',
    steps: ['Check creek beds', 'Compare shiny flecks'],
    specimens: [
      { name: 'Granite', art: 'granite', caption: 'Speckled rock', hint: 'Creeks' },
      { name: 'Custom <b>Stone</b>', art: '', caption: 'Found near park', hint: 'Path' },
    ],
  };

  // A3 single sheet
  const a3 = posterDocument(spec, { kind: 'plate', paper: 'a3' });
  assert.match(a3, /@page\{size:A3 portrait;margin:0\}/);
  assert.doesNotMatch(a3, /<script>alert\(1\)<\/script>/);
  assert.match(a3, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(a3, /Custom &lt;b&gt;Stone&lt;\/b&gt;/);
  assert.match(a3, /Melbourne &amp; Victoria/);
  assert.doesNotMatch(a3.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, ''), /https?:\/\//);

  // 2x2 A4 tiled with crop marks
  const tiled = posterDocument(spec, { kind: 'plate', paper: 'a4-tiled' });
  assert.match(tiled, /@page\{size:A4 portrait;margin:0\}/);
  assert.equal((tiled.match(/class="tile-page"/g) || []).length, 4);
  assert.match(tiled, /Tile 1 of 4 · Top-Left/);
  assert.match(tiled, /Tile 4 of 4 · Bottom-Right/);
  assert.match(tiled, /class="crop tl"/);

  // Hunt sheet
  const hunt = posterDocument(spec, { kind: 'hunt', paper: 'a4' });
  assert.match(hunt, /FIELD HUNT SHEET/);
  assert.match(hunt, /What I noticed/);
  assert.match(hunt, /Draw what you found/);

  // Observation sheet
  const obs = posterDocument(spec, { kind: 'observation', paper: 'a4' });
  assert.match(obs, /SINGLE-SPECIMEN OBSERVATION SHEET/);
  assert.match(obs, /Three describing words/);

  // Custom fallback template works for any topic
  const custom = customTemplateForTopic({ subject: 'Mathematics', domain: 'Geometry', name: 'Angles in nature' });
  assert.equal(custom.id, 'custom');
  assert.ok(custom.specimens.length >= 6);
});
