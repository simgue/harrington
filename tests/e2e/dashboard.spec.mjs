// Parent Today home (HAR-71): compact Morning Sky hero, unified Today's 3 Stops,
// completion loop, year-scoped "Where <Name> is at" progress + 10-min Level
// Check, "This week" blooms + latest note, Quick log sheet, and Learner hub
// interests.
import { test, expect, modal, closeModal, nav, childViewButton } from './fixtures.mjs';
import { LEARNERS, TOPICS } from './support/family.mjs';
import { TODAY_KEY } from './support/env.mjs';

const ROWAN = LEARNERS.rowan.id;

test('hero greeting, Today\'s 3 Stops, year-scoped progress, and week card for a 6-year-old', async ({ page, gotoApp, shot, errors }) => {
  await gotoApp({
    seed: {
      progress: { [TOPICS.oneToOne.id]: 'learning' },
      records: [
        { type: 'observation', title: 'Counted the stairs out loud', note: 'Got to 12 without help.', rating: 4, topicId: TOPICS.oneToOne.id },
        { type: 'question', title: 'Why is zero a number?', note: '' },
      ],
    },
  });

  await expect(page.getByRole('heading', { name: "Good morning — Rowan Example's Wednesday" })).toBeVisible();
  await expect(childViewButton(page, 'Rowan Example')).toBeVisible();
  await expect(page.locator('header.meadow-hero').getByRole('button', { name: 'Quick log' })).toBeVisible();

  // Unified Today's 3 Stops: Stop 1 (active topic), Stop 2 (Reading & Phonics), Stop 3 (distinct topic)
  await expect(page.getByRole('heading', { name: "Today's 3 Stops" })).toBeVisible();
  const stops = page.locator('article.today-stop');
  await expect(stops).toHaveCount(3);
  await expect(stops.nth(0)).toContainText('One-to-one counting');
  await expect(stops.nth(0).getByRole('button', { name: /Start Lesson/ })).toBeVisible();
  await expect(stops.nth(1)).toContainText('Reading & Phonics');
  // No day-one refresher when nothing is mastered yet.
  await expect(page.getByRole('button', { name: /Refresher quiz · / })).toHaveCount(0);

  // Right column: Where Rowan is at (age/year-scoped bars, never 0% of 1,845) + This week
  await expect(page.getByRole('heading', { name: 'Where Rowan Example is at' })).toBeVisible();
  await expect(page.getByText('overall mastery')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Run 10-min Level Check/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'This week' })).toBeVisible();
  await expect(page.getByText('0 of 7 days completed')).toBeVisible();
  await expect(page.getByText('Counted the stairs out loud')).toBeVisible();
  await expect(page.getByRole('button', { name: /View all records \(2\)/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Recordings folder' })).toBeVisible();

  // Attribution footer
  await expect(page.getByText('Curriculum from the Marble Skill Taxonomy (v1) · © Generative Spark, Inc. · licensed under ODbL 1.0 & CC BY-SA 4.0')).toBeVisible();
  await shot('dashboard-six-year-old');
  expect(errors).toEqual([]);
});

test('Stop 1 Start Lesson, Mark done completion loop, and Swap option work end-to-end', async ({ page, api, gotoApp, shot }) => {
  await gotoApp({ seed: {} });
  const stop1 = page.locator('article.today-stop').first();
  const initialTitle = (await stop1.locator('h3').innerText()).trim();

  // Swap to alternative option in the lane and verify persistence.
  const swapBtn = stop1.locator('button.stop-swap');
  if (await swapBtn.count()) {
    const swapLabel = (await swapBtn.innerText()).replace(/^Swap to\s+/, '').trim();
    await swapBtn.click();
    await expect(page.locator('article.today-stop').first().locator('h3')).toContainText(swapLabel);
    await api.waitForState((s) => !!s.daily?.[ROWAN]?.[TODAY_KEY]?.picks);
    await page.reload();
    await expect(page.locator('article.today-stop').first().locator('h3')).toContainText(swapLabel);
  } else {
    expect(initialTitle.length).toBeGreaterThan(0);
  }

  // Mark done opens the completion modal with status update and Up next action.
  await page.locator('article.today-stop').first().getByRole('button', { name: 'Mark done' }).click();
  const m = modal(page);
  await expect(m.getByText('Nice work today')).toBeVisible();
  await m.getByRole('button', { name: /Good progress/ }).click();
  await shot('completion-modal', { full: false });
  await m.getByRole('button', { name: /Up next:/ }).click();
  await expect(page.locator('#modal-root > div')).toHaveCount(0);
});

test('Quick log sheet, Schedule link, Level Check, and Recordings folder work from Today', async ({ page, gotoApp, shot }) => {
  await gotoApp({ seed: {} });

  // Schedule opens Calendar.
  await page.getByRole('button', { name: 'Schedule', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Daily Calendar' })).toBeVisible();
  await nav(page, 'Today').click();

  // Quick log sheet offers Voice, Note, Recordings folder, Find a topic.
  await page.locator('header.meadow-hero').getByRole('button', { name: 'Quick log' }).click();
  let m = modal(page);
  await expect(m.getByRole('heading', { name: 'Quick log' })).toBeVisible();
  await m.getByRole('button', { name: /Written note/ }).click();
  await expect(modal(page).getByRole('heading', { name: 'New record' })).toBeVisible();
  await closeModal(page);

  await page.locator('header.meadow-hero').getByRole('button', { name: 'Quick log' }).click();
  await modal(page).getByRole('button', { name: /Voice note/ }).click();
  await expect(modal(page).getByRole('heading', { name: 'Record conversation' })).toBeVisible();
  await closeModal(page);

  await page.locator('header.meadow-hero').getByRole('button', { name: 'Quick log' }).click();
  await modal(page).getByRole('button', { name: /Find a topic/ }).click();
  await expect(page.getByRole('heading', { name: 'Find a topic' })).toBeVisible();
  await nav(page, 'Today').click();

  // Level Check CTA opens Level-set workbook.
  await page.getByRole('button', { name: /Run 10-min Level Check/ }).click();
  await expect(page.getByRole('heading', { name: 'Level-set workbook' })).toBeVisible();
  await nav(page, 'Today').click();

  // Recordings folder opens from This week card.
  await page.getByRole('button', { name: 'Recordings folder' }).click();
  m = modal(page);
  await expect(m.getByRole('heading', { name: 'Recordings' })).toBeVisible();
  await expect(m).toContainText('No recordings yet');
  await shot('recordings-folder-empty', { full: false });
  await closeModal(page);
});

test('a 3-year-old gets 3 age-appropriate stops including Reading & Phonics', async ({ page, gotoApp, shot }) => {
  await gotoApp({ seed: { active: 'wren' } });
  await expect(page.getByRole('heading', { name: "Good morning — Wren Example's Wednesday" })).toBeVisible();
  await expect(page.locator('article.today-stop')).toHaveCount(3);
  await expect(page.locator('article.today-stop').nth(1)).toContainText('Reading & Phonics');
  await shot('dashboard-three-year-old');
});

test('a 9-year-old without phonics setup gets 3 distinct topic stops', async ({ page, gotoApp, shot }) => {
  await gotoApp({ seed: { active: 'sage' } });
  await expect(page.getByRole('heading', { name: "Good morning — Sage Example's Wednesday" })).toBeVisible();
  const stops = page.locator('article.today-stop');
  await expect(stops).toHaveCount(3);
  const titles = await stops.locator('h3').allInnerTexts();
  expect(new Set(titles).size).toBe(3);
  await shot('dashboard-nine-year-old', { full: false });
});

test('the preview footer says an AI provider is set up when /api/health says so', async ({ page, request, gotoApp }) => {
  await gotoApp({ seed: {} });
  expect((await (await request.get('/api/health')).json()).aiConfigured).toBe(true);
  await expect(page.getByText('Self-hosted preview · family data stays on this server · AI provider set up')).toBeVisible();
  await expect(page.getByText(/connected/)).toHaveCount(0);
});

test('HAR-17: the interests card on the Learner hub saves chips and a note per learner', async ({ page, api, gotoApp, shot }) => {
  await gotoApp({ seed: {}, hash: `learner/${ROWAN}` });
  const card = page.getByRole('region', { name: "Rowan Example's interests" });
  await expect(card).toContainText("What they're into lately. Tap to choose.");
  await card.getByRole('button', { name: 'Space', exact: true }).click();
  await expect(card.getByRole('button', { name: 'Space', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await card.getByRole('textbox', { name: 'Add an interest' }).fill('Bridges');
  await card.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(card.getByRole('button', { name: 'Bridges', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await card.getByRole('textbox', { name: 'Anything else?' }).fill('Asks how bridges stay up');
  const state = await api.waitForState((s) => s.interests?.[ROWAN]?.text === 'Asks how bridges stay up');
  expect(state.interests[ROWAN].chips).toEqual(['Space', 'Bridges']);
  await shot('interests-card', { locator: card });
});
