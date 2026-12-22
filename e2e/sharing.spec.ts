import { readFileSync } from 'node:fs';
import { accessible, expect, scan, test, watch } from './helpers';

const PRIVATE = '7946'; // part of the phone number that is never made public

test('create a card, share it, and save it on another device', async ({ page: p, browser, contextOptions, baseURL, viewport, errors }) => {
  await test.step('create a card', async () => {
    await p.goto('#/'); await accessible(p, 'welcome');
    await p.getByText('Create your card').click();
    await p.fill('[autocomplete=name]', 'Hannah Lindgren');
    await p.fill('[autocomplete="organization-title"]', 'Operations director');
    await p.fill('[autocomplete=organization]', 'Northgate Clinics'); await accessible(p, 'start');
    await p.getByText('Continue').click();
    await p.locator('.opt', { hasText: 'Technology' }).click(); await accessible(p, 'template');
    await p.locator('.btn', { hasText: 'Create card' }).click();
    await expect(p.locator('.pc')).toBeVisible();
  });

  await test.step('customise it in the Studio', async () => {
    await p.goto('#/studio'); await accessible(p, 'studio design');
    await p.setInputFiles('input[aria-label="Add professional photograph"]', 'public/icons/icon-512.png');
    await expect(p.locator('.st-stage .f-photo')).toBeVisible();
    await p.getByRole('button', { name: 'Portrait' }).click();
    await expect(p.locator('.st-stage .pc[data-o=portrait]')).toHaveCount(1);
    await p.getByRole('button', { name: 'Details' }).click();
    await p.getByLabel('Email', { exact: true }).fill('hannah@example.com');
    await p.getByLabel('Phone', { exact: true }).fill('+44 20 7946 0999'); await accessible(p, 'studio details');
    await p.getByRole('button', { name: 'Sections' }).click();
    await p.getByRole('button', { name: 'About', exact: true }).click();
    await p.getByLabel(/Professional introduction/).fill('I run clinics that run on time.');
    await p.getByRole('button', { name: 'Selected work', exact: true }).click();
    await p.getByText('Add a project').click();
    await p.getByLabel('Project name').fill('Rota');
    await p.getByLabel('Link', { exact: true }).fill('example.com/rota'); await accessible(p, 'studio sections');
    await p.getByRole('button', { name: 'Move Selected work up' }).click();
    await p.goto('#/'); await p.reload();
    await expect(p.getByRole('group', { name: /Hannah Lindgren, Operations/ })).toHaveCount(1); await accessible(p, 'home');
  });

  const { link, code } = await test.step('review what is public, then share', async () => {
    await p.getByRole('button', { name: 'Share', exact: true }).click();
    await expect(p.getByText('Confirm and share')).toBeVisible();
    await expect(p.locator('.qr')).toHaveCount(0); await accessible(p, 'share review');
    await p.getByRole('switch', { name: 'Make email public' }).click();
    await p.getByText('Confirm and share').click();
    const code = await scan(p); await accessible(p, 'share');
    await p.getByRole('button', { name: 'Phone contact' }).click();
    const contact = await scan(p);
    expect(contact).toContain('hannah@example.com'); expect(contact).not.toContain(PRIVATE);
    const [file] = await Promise.all([p.waitForEvent('download'), p.getByText('Download contact file').click()]);
    const vcard = readFileSync(await file.path(), 'utf8');
    expect(vcard).toMatch(/^BEGIN:VCARD\r\n/); expect(vcard).toContain('hannah@example.com'); expect(vcard).not.toContain(PRIVATE);
    await p.getByText('Copy link').click();
    await expect(p.getByText('Link copied')).toBeVisible();
    const link = await p.evaluate(() => navigator.clipboard.readText());
    await p.getByRole('button', { name: 'Close' }).click();
    return { link, code };
  });

  await test.step('keep a second card separate', async () => {
    await p.getByRole('button', { name: 'New' }).click();
    await p.locator('dialog .opt', { hasText: 'Event profile' }).click();
    await p.getByText('Create card').click(); await p.waitForURL(/studio/);
    await p.getByRole('button', { name: 'Details' }).click();
    await p.getByLabel('Professional title').fill('Speaker');
    await p.goto('#/'); await expect(p.locator('.pc')).toHaveAttribute('aria-label', /Speaker/);
    await p.getByRole('button', { name: 'Business card' }).click();
    await expect(p.locator('.pc')).toHaveAttribute('aria-label', /Operations director/);
  });

  await p.goto('#/settings'); await accessible(p, 'settings');
  await p.goto('#/plans'); await accessible(p, 'plans');
  await p.goto('#/profile'); await accessible(p, 'my profile');

  const other = await browser.newContext({ ...contextOptions, baseURL, viewport, hasTouch: true, isMobile: true });
  const r = await other.newPage(); watch(r, errors);
  await test.step('open on another device without private details', async () => {
    for (const url of [code, link]) {
      await r.goto('about:blank'); await r.goto(url);
      await expect(r.locator('.profile h1')).toHaveText('Hannah Lindgren');
      expect(await r.content()).not.toContain(PRIVATE);
    }
    await accessible(r, 'received');
  });

  await test.step('save, annotate, search, filter, remove and restore the contact', async () => {
    const rows = r.locator('.box .li'), search = r.getByRole('searchbox');
    await r.getByText('Save contact').click();
    await expect(r.getByText('Hannah Lindgren saved to contacts')).toBeVisible();
    await r.goto('#/contacts'); await accessible(r, 'contacts');
    await rows.locator('button').first().click();
    await r.getByLabel('New meeting note').fill('Met at the Leeds forum');
    await r.getByText('Save note').click();
    await r.getByRole('button', { name: 'Prospect', exact: true }).click();
    await r.getByRole('button', { name: 'Favourite', exact: true }).click(); await accessible(r, 'contact detail');
    await r.reload();
    await search.fill('leeds forum'); await expect(rows).toHaveCount(1);
    await search.fill('zzz'); await expect(r.getByText('Nobody matches')).toBeVisible();
    await search.fill('');
    await r.getByRole('button', { name: 'Prospect', exact: true }).click(); await expect(rows).toHaveCount(1);
    await rows.locator('button').first().click();
    await r.getByText('Remove contact').click(); await r.getByText('Undo').click();
    await expect(r.getByText(/1 note/)).toBeVisible();
    await r.goto('#/'); await expect(r.getByText('Your saved contacts')).toBeVisible();
    await r.goto(link); await expect(r.getByText('Saved, view contacts')).toBeVisible();
  });
  await other.close();
});

test('a damaged link explains itself', async ({ page }) => {
  await page.goto('#/c/2.broken');
  await expect(page.getByText('This link is incomplete')).toBeVisible();
});
