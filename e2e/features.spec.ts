import { readFileSync } from 'node:fs';
import { accessible, expect, scan, test } from './helpers';

const PRIVATE = '7946';

async function seed(page: import('@playwright/test').Page) {
  await page.goto('#/start');
  await page.fill('[autocomplete=name]', 'Sam Okafor');
  await page.fill('[autocomplete="organization-title"]', 'Product designer');
  await page.getByText('Continue').click();
  await page.locator('.btn', { hasText: 'Create card' }).click();
  await expect(page.locator('.pc')).toBeVisible();
}

test('studio: shape, finish, brand kit and card image', async ({ page: p }) => {
  await seed(p); await p.goto('#/studio');
  await p.getByRole('group', { name: 'Card shape' }).getByRole('button', { name: 'Square' }).click();
  await p.getByRole('button', { name: 'Linen' }).click();
  await p.getByRole('button', { name: 'Grid', exact: true }).click();
  await expect(p.locator('.st-stage .pc[data-o=square][data-finish=linen] .bd-grid').first()).toBeAttached();
  await p.getByRole('button', { name: 'Brand', exact: true }).click();
  await p.getByLabel('Personal tagline').fill('Design that earns its place');
  await p.getByLabel('Brand kit name').fill('Studio');
  await p.getByRole('button', { name: 'Save kit' }).click();
  await expect(p.getByRole('button', { name: 'Apply Studio' })).toBeVisible();
  await accessible(p, 'studio brand');
  for (const side of ['front', 'back']) {
    const [file] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: `Save card ${side} as an image` }).click()]);
    const png = readFileSync(await file.path());
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect(png.readUInt32BE(16), 'width').toBe(1024);
    expect(png.length, 'not blank').toBeGreaterThan(8000);
  }
  await p.reload(); await p.getByRole('button', { name: 'Brand', exact: true }).click();
  await expect(p.getByRole('button', { name: 'Apply Studio' })).toBeVisible();
});

test('case study, presentation and presentation link show public details only', async ({ page: p }) => {
  await seed(p); await p.goto('#/studio');
  await p.getByRole('button', { name: 'Details' }).click();
  await p.getByLabel('Email', { exact: true }).fill('sam@example.com');
  await p.getByRole('switch', { name: 'Email is public' }).click();
  await p.getByLabel('Phone', { exact: true }).fill('+44 20 7946 0999');
  await p.getByRole('button', { name: 'Sections' }).click();
  await p.getByRole('button', { name: 'Selected work', exact: true }).click();
  await p.getByText('Add a project').click();
  await p.getByLabel('Project name').fill('Wayfinder');
  await p.getByText('Case study and gallery').click();
  await p.getByLabel('The outcome').fill('Visitors stopped asking for directions.');
  await p.setInputFiles('input[aria-label="Add gallery image 1"]', 'public/icons/icon-512.png');
  await expect(p.getByLabel('Replace gallery image 1')).toBeAttached();

  await p.goto('#/profile');
  await p.getByRole('button', { name: 'Open case study: Wayfinder' }).click();
  await expect(p.getByRole('dialog', { name: 'Case study: Wayfinder' })).toContainText('Visitors stopped asking');
  await accessible(p, 'case study');
  await p.getByRole('button', { name: 'Close case study' }).click();

  await p.getByRole('button', { name: 'View as presentation' }).click();
  const show = p.getByRole('dialog', { name: /Presentation/ });
  await accessible(p, 'presentation');
  await p.keyboard.press('ArrowRight'); await expect(show).toContainText('Wayfinder');
  await p.getByRole('button', { name: 'Next slide' }).click();
  await expect(show).toContainText('sam@example.com'); await expect(show).not.toContainText(PRIVATE);
  await p.getByRole('button', { name: 'Copy link' }).click();
  const link = await p.evaluate(() => navigator.clipboard.readText());
  expect(link).toContain('#/p/2.');
  await p.getByRole('button', { name: 'Copy summary' }).click();
  const summary = await p.evaluate(() => navigator.clipboard.readText());
  expect(summary).toContain('Sam Okafor'); expect(summary).toContain('Wayfinder'); expect(summary).not.toContain(PRIVATE);
  await p.goto('about:blank'); await p.goto(link);
  await expect(p.getByRole('dialog', { name: 'Presentation: Sam Okafor' })).toBeVisible();
  await p.getByRole('button', { name: 'Close presentation' }).click();
  await expect(p.locator('.profile h1')).toHaveText('Sam Okafor');
});

test('networking: review gate, identity switch, contact capture, reminders and exports', async ({ page: p }) => {
  await seed(p); await p.goto('#/network');
  await expect(p.locator('.qr')).toHaveCount(0);
  await p.getByText('Confirm and show code').click();
  expect(await scan(p)).toContain('#/c/Q'); await accessible(p, 'networking');

  await p.getByText('Note who you met').click();
  await p.getByLabel('Their name').fill('Priya Nair');
  await p.getByLabel('Note', { exact: true }).fill('Wants the rota demo');
  await p.getByLabel('Tag').fill('expo');
  await p.getByLabel('Follow up on').fill('2030-03-04');
  await p.getByRole('button', { name: 'Save to contacts' }).click();

  await p.goto('#/contacts');
  await expect(p.getByRole('region', { name: 'Follow-ups' })).toContainText('Priya Nair');
  await p.getByRole('searchbox').fill('expo'); await expect(p.locator('.box .li')).toHaveCount(1);
  await accessible(p, 'contacts with follow-up');
  await p.getByText('Export contacts').click();
  const [csv] = await Promise.all([p.waitForEvent('download'), p.getByText('Spreadsheet (CSV)').click()]);
  const text = readFileSync(await csv.path(), 'utf8');
  expect(text).toContain('Priya Nair'); expect(text).toContain('Wants the rota demo');
  await p.getByRole('button', { name: 'Close' }).click();

  await p.locator('.box .li button').first().click(); await accessible(p, 'contact manager');
  const [ics] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Add to calendar' }).click()]);
  expect(readFileSync(await ics.path(), 'utf8')).toContain('DTSTART;VALUE=DATE:20300304');
  await p.getByRole('checkbox', { name: /Done:/ }).click();
  await expect(p.getByText('Followed up: Follow up with Priya Nair')).toBeVisible();
  await p.reload();
  await p.getByRole('searchbox').fill('followed up'); await expect(p.locator('.box .li')).toHaveCount(1);
});

test('contacts saved by the previous release gain the new fields', async ({ page: p }) => {
  await p.addInitScript(() => {
    if (localStorage.getItem('hc.contacts.v2')) return;
    const card = { v: 2, id: 'r_old', shareId: 'old', name: 'Old Friend', projects: [{ id: 'a', name: 'Legacy' }], style: { template: 'creative' } };
    localStorage.setItem('hc.contacts.v2', JSON.stringify({ version: 2, state: { categories: ['Client'], contacts: [{ id: 'r_old', card, savedAt: '2026-01-02T00:00:00Z', favourite: true, categories: ['Client'], notes: [{ id: 'n', text: 'kept', at: '2026-01-02T00:00:00Z' }], source: 'link' }] } }));
  });
  await p.goto('#/contacts');
  await p.locator('.box .li button').first().click();
  await expect(p.getByText('kept')).toBeVisible();
  await p.getByLabel('New tag').fill('alumni'); await p.getByRole('button', { name: 'Add tag' }).click();
  await expect(p.getByRole('button', { name: 'Remove tag alumni' })).toBeVisible();
});

test('guided tour runs end to end without touching real data', async ({ page: p }) => {
  await p.goto('#/showcase'); await p.getByRole('button', { name: 'Take the guided tour' }).click();
  await expect(p.locator('.qr svg')).toBeVisible(); await accessible(p, 'tour start');
  await p.getByRole('button', { name: 'Next', exact: true }).click();
  await p.getByRole('button', { name: 'Creative', exact: true }).click();
  await expect(p.locator('.pc[data-t=creative]')).toHaveCount(1); await accessible(p, 'tour customise');
  await p.getByRole('button', { name: 'Next', exact: true }).click();
  await p.getByRole('button', { name: 'Start the presentation' }).click();
  await p.getByRole('button', { name: 'Close presentation' }).click();
  await p.getByRole('button', { name: 'Next', exact: true }).click();
  await p.getByRole('button', { name: 'Save Tomasz to contacts' }).click();
  await p.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(p.locator('.box .li', { hasText: 'Tomasz Ruda' })).toHaveCount(1); await accessible(p, 'tour follow up');
  expect(await p.evaluate(() => JSON.stringify(localStorage))).not.toMatch(/Tomasz|Eleanor|Adaeze/);
});
