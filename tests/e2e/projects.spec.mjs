// Projects & Journal (HAR-72): create multi-day projects, toggle roadmap steps,
// see active project as Stop 3 on Today, log linked evidence, search Journal &
// Voice, switch to ACARA Coverage, and convert a Topic Finder path into a project.
import { test, expect, modal, nav } from './fixtures.mjs';
import { LEARNERS, TOPICS } from './support/family.mjs';

const ROWAN = LEARNERS.rowan.id;

test('create a project from a spark, toggle a step, see it as Stop 3 on Today, and log linked evidence', async ({ page, api, gotoApp, shot, errors }) => {
  await gotoApp({ seed: {} });
  await nav(page, 'Projects').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Projects & Journal' })).toBeVisible();
  await expect(page.getByText('Start your first multi-day project')).toBeVisible();

  // Start from the Backyard Bug Hotel spark.
  await page.getByRole('button', { name: /Backyard Bug Hotel/ }).click();
  const formModal = modal(page);
  await expect(formModal.getByRole('heading', { name: 'New multi-day project' })).toBeVisible();
  await formModal.getByRole('button', { name: 'Create project' }).click();

  const card = page.locator('article.project-card').first();
  await expect(card).toContainText('Backyard Bug Hotel');
  await expect(card).toContainText('0 of 3 steps done');
  await expect(card.locator('button.step-row').first()).toContainText('Next up');

  // Toggle Step 1 complete -> Step 2 becomes NEXT UP.
  await card.locator('button.step-row').first().click();
  await expect(card).toContainText('1 of 3 steps done');
  await expect(card.locator('button.step-row').nth(1)).toContainText('Next up');
  await api.waitForState((s) => s.projects?.[ROWAN]?.[0]?.steps?.[0]?.done === true);
  await shot('projects-active');

  // Log linked evidence from the project card.
  await card.getByRole('button', { name: '+ Log Note or Voice' }).click();
  await modal(page).getByRole('button', { name: /Written note/ }).click();
  const recModal = modal(page);
  await recModal.locator('input[name="title"]').fill('Collected pine cones and bark');
  await recModal.locator('textarea[name="note"]').fill('Sorted twigs by length into three piles.');
  await recModal.getByRole('button', { name: 'Save record' }).click();
  await api.waitForState((s) => s.records?.[ROWAN]?.some((r) => r.projectId));

  // Verify the active project now appears as Stop 3 on Parent Today!
  await nav(page, 'Today').click();
  const stop3 = page.locator('article.today-stop').nth(2);
  await expect(stop3).toContainText('Backyard Bug Hotel');
  await expect(stop3).toContainText('Step 2 of 3');
  await expect(stop3.getByRole('button', { name: 'Continue Project' })).toBeVisible();

  // Journal & Voice tab embeds searchable records + Recordings button.
  await nav(page, 'Projects').click();
  await page.getByRole('tab', { name: 'Journal & Voice' }).click();
  await expect(page.getByText('Collected pine cones and bark')).toBeVisible();
  await page.getByLabel('Search records').fill('twigs');
  await expect(page.getByText('Collected pine cones and bark')).toBeVisible();
  await page.getByLabel('Search records').fill('nonexistent-xyz');
  await expect(page.getByText('No records match that search.')).toBeVisible();
  await page.getByLabel('Search records').fill('');

  // ACARA Coverage tab renders cleanly inside Projects & Journal.
  await page.getByRole('tab', { name: 'ACARA Coverage' }).click();
  await expect(page.getByRole('heading', { name: 'Australian Curriculum coverage' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('Topic Finder "Start as a Project" creates a linked project from a topic path', async ({ page, api, gotoApp, errors }) => {
  await gotoApp({
    seed: { progress: { [TOPICS.oneToOne.id]: 'mastered' } },
    hash: 'find?q=telling%20time&topic=mt_0XxyaQLRhn',
  });
  await page.getByRole('button', { name: 'Start as a Project' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Projects & Journal' })).toBeVisible();
  const card = page.locator('article.project-card').first();
  await expect(card).toContainText('Telling Time: Hours and Half Hours');
  const saved = await api.waitForState((s) => (s.projects?.[ROWAN] || []).length === 1);
  expect(saved.projects[ROWAN][0].topicIds).toContain('mt_0XxyaQLRhn');
  expect(saved.projects[ROWAN][0].steps.length).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
