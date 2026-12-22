import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, Page, test as base } from '@playwright/test';
import jsQR from 'jsqr';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
export const v1 = JSON.parse(readFileSync(new URL('../src/data/__fixtures__/v1.json', import.meta.url), 'utf8'));

export const watch = (page: Page, errors: string[]) => {
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
};

/** Every test also fails on an uncaught exception or console error. */
export const test = base.extend<{ errors: string[] }>({
  errors: [async ({ page }, use) => { const errors: string[] = []; watch(page, errors); await use(errors); expect(errors, 'console errors').toEqual([]); }, { auto: true }]
});
export { expect };

/** WCAG 2.2 A and AA. */
export async function accessible(page: Page, name: string) {
  await test.step(`accessible: ${name}`, async () => {
    await page.waitForTimeout(250); // let colour transitions finish
    await page.evaluate(axeSource);
    const found = await page.evaluate(async () => {
      const r = await (window as any).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] });
      return r.violations.map((v: any) => `${v.id}: ${v.nodes.slice(0, 3).map((n: any) => n.html.slice(0, 140)).join(' | ')}`);
    });
    expect(found, name).toEqual([]);
  });
}

/** Reads the QR code from the rendered pixels, as a phone camera would. */
export async function scan(page: Page): Promise<string> {
  await expect(page.locator('.qr svg')).toBeVisible();
  await page.waitForTimeout(300);
  const png = (await page.locator('.qr').screenshot()).toString('base64');
  const img = await page.evaluate(async (s) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
    const x = c.getContext('2d')!; x.drawImage(i, 0, 0);
    return { w: i.width, h: i.height, d: [...x.getImageData(0, 0, i.width, i.height).data] };
  }, png);
  const code = jsQR(Uint8ClampedArray.from(img.d), img.w, img.h);
  expect(code, 'QR code decodes').toBeTruthy();
  return Buffer.from(code!.binaryData).toString();
}
