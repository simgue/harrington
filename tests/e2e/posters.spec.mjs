// Printable A3 field-guide posters, 2x2 A4 tiles, hunt sheets, and logging
// finished hunts as observation records (HAR-37). Works offline with zero AI.
import { test, expect, modal, expectToast } from './fixtures.mjs';
import { LEARNERS, TOPICS } from './support/family.mjs';

const ROWAN = LEARNERS.rowan.id;

test('topic page offers Print a poster & Print a hunt sheet (A3, A4 tiled) and logs finished hunts as observations (HAR-37)', async ({ page, api, gotoApp, shot }) => {
  let aiCalls = 0;
  page.on('request', (req) => { if (new URL(req.url()).pathname === '/api/ai') aiCalls += 1; });

  await gotoApp({ seed: {}, hash: `topic/${TOPICS.oneToOne.id}` });
  await expect(page.getByRole('heading', { level: 2, name: 'Field-guide posters & hunt sheets' })).toBeVisible();

  // Open the offline print studio from Print a poster.
  await page.getByRole('button', { name: 'Print a poster' }).click();
  const studio = modal(page);
  await expect(studio.getByRole('heading', { name: 'Field-guide posters & hunt sheets' })).toBeVisible();

  // Switch to the curated Australian Rocks & Minerals pack (12 hand-inked specimens).
  await studio.getByRole('button', { name: /Australian Rocks & Minerals/ }).click();
  await expect(studio.getByText('Preview · 12 specimens')).toBeVisible();
  await expect(studio.getByText('Granite', { exact: true })).toBeVisible();
  await shot('poster-studio-rocks', { full: false });

  // Switch to A4 tiled (2x2 with crop marks) and verify the popup prints 4 tiles cleanly.
  await studio.getByRole('button', { name: /A4 tiled/ }).click();
  await page.context().addInitScript(() => { window.print = () => { window.__printed = true; }; });
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    studio.getByRole('button', { name: 'Print / Save as PDF' }).click(),
  ]);
  await expect(popup.locator('.tile-page')).toHaveCount(4);
  await expect(popup.getByText('Tile 1 of 4 · Top-Left')).toBeVisible();
  await expect(popup.getByText('Granite').first()).toBeVisible();
  await popup.close();

  // Switch to Hunt sheet and verify A4 hunt output.
  await studio.getByRole('button', { name: 'Hunt sheet' }).click();
  const [huntPopup] = await Promise.all([
    page.waitForEvent('popup'),
    studio.getByRole('button', { name: 'Print / Save as PDF' }).click(),
  ]);
  await expect(huntPopup.getByText('What I noticed')).toBeVisible();
  await expect(huntPopup.locator('.hunt-item')).toHaveCount(12);
  await huntPopup.close();

  // Log finished hunt → creates a real observation record linked to the topic.
  await studio.getByRole('button', { name: 'Log finished hunt' }).click();
  await expectToast(page, 'Hunt logged as an observation record!');
  const saved = await api.waitForState((s) => (s.records?.[ROWAN] || []).some(r => r.type === 'observation' && r.title.includes('Australian Rocks & Minerals')));
  expect(saved.records[ROWAN][0]).toMatchObject({
    type: 'observation',
    topicId: TOPICS.oneToOne.id,
  });
  expect(aiCalls).toBe(0);
});
