import { accessible, expect, scan, test, v1 } from './helpers';

test('version 1 data and links still work', async ({ page: p }) => {
  await p.addInitScript((d) => {
    if (localStorage.getItem('hc.me.v1')) return;
    localStorage.setItem('hc.me.v1', JSON.stringify(d.me)); localStorage.setItem('hc.vault.v1', JSON.stringify(d.vault)); localStorage.setItem('hc.settings.v1', JSON.stringify(d.settings));
  }, v1);
  await p.goto('#/');
  await expect(p.locator('.pc')).toHaveAttribute('aria-label', new RegExp(v1.me.state.card.displayName));
  await p.goto('#/vault'); await p.waitForURL(/#\/contacts$/);
  await expect(p.locator('.box .li')).toHaveCount(v1.vault.state.entries.length);
  await p.goto('#/c/' + v1.links[0]);
  await expect(p.locator('.profile h1')).toHaveText('Aria Voss'); await accessible(p, 'version 1 link');
});

test('the showcase works and never touches real data', async ({ page: p }) => {
  await p.goto('#/showcase'); await accessible(p, 'showcase');
  await p.getByText('Open profile').nth(1).click();
  await p.getByRole('button', { name: 'Customise' }).click();
  await p.locator('.opt', { hasText: 'Creative' }).click();
  await p.getByText('See the result').click();
  await expect(p.locator('.profile[data-t=creative]')).toHaveCount(1);
  await p.getByRole('button', { name: 'Share' }).click(); await scan(p);
  await p.getByRole('button', { name: 'Close' }).click();
  await p.getByRole('button', { name: 'Save', exact: true }).click();
  await p.getByText('View', { exact: true }).click();
  await expect(p.locator('.box .li')).toHaveCount(4); await accessible(p, 'demo contacts');
  expect(await p.evaluate(() => JSON.stringify(localStorage))).not.toMatch(/Tomasz|Eleanor/);
});

test('works offline after the first visit', async ({ page: p, context }) => {
  await p.goto('#/');
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise((done) => navigator.serviceWorker.addEventListener('controllerchange', done, { once: true }));
  });
  await context.setOffline(true);
  await p.goto('about:blank'); await p.goto('#/showcase');
  await expect(p.getByText('Five professionals')).toBeVisible();
});

for (const [width, height] of [[320, 640], [360, 780], [768, 1024], [1440, 900]]) {
  test(`no sideways scrolling at ${width}px`, async ({ page: p }) => {
    await p.setViewportSize({ width, height });
    for (const route of ['/', '/showcase', '/showcase/tour', '/plans', '/settings', '/contacts']) {
      await p.goto('#' + route); await expect(p.locator('h1').first()).toBeAttached(); await p.waitForTimeout(120);
      expect(await p.evaluate(() => [document.documentElement, ...document.querySelectorAll('.main')].some((m) => m.scrollWidth > m.clientWidth + 1)), route).toBe(false);
    }
  });
}
