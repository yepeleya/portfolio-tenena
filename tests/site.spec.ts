import { expect, test, type Page } from '@playwright/test';

const PAGES = ['/', '/realisations/capedig-coop', '/realisations/bara', '/realisations/parrainage-ae-istc'];

const sansIntro = (page: Page) => page.addInitScript(() => sessionStorage.setItem('intro', '1'));

for (const adresse of PAGES)
  test(`${adresse} s'affiche sans erreur ni débordement`, async ({ page }) => {
    const erreurs: string[] = [];
    page.on('pageerror', (e) => erreurs.push(e.message));
    page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
    await sansIntro(page);
    await page.goto(adresse);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.mascotte[data-prete]').first()).toBeAttached({ timeout: 20_000 });
    const trop = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(trop).toBeLessThanOrEqual(0);
    expect(erreurs).toEqual([]);
  });

test("l'intro se joue une fois, puis laisse la place à l'accueil", async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.intro')).toBeVisible();
  await expect(page.locator('.intro')).toBeHidden({ timeout: 15_000 });
  await page.reload();
  await expect(page.locator('.intro')).toBeHidden();
});

test('animations réduites : pas d’intro, et tout le contenu est visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.intro')).toBeHidden();
  await expect(page.locator('#accueil .texte')).toHaveCSS('opacity', '1');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.getByRole('heading', { name: 'Racontez-moi votre projet.' })).toBeVisible();
});

test('le menu s’utilise au clavier et rend le focus', async ({ page }) => {
  await sansIntro(page);
  await page.goto('/realisations/bara');
  await page.evaluate(() => scrollTo(0, innerHeight));
  const bouton = page.getByRole('button', { name: 'Menu' });
  await expect(bouton).toBeVisible();
  await bouton.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(bouton).toBeFocused();
  await page.keyboard.press('Enter');
  await page.getByRole('dialog').getByRole('link', { name: 'Contact' }).press('Enter');
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator('#contact')).toBeInViewport({ timeout: 15_000 });
});

test('une adresse inconnue répond 404 avec un retour', async ({ page }) => {
  await sansIntro(page);
  const reponse = await page.goto('/cette-page-n-existe-pas');
  expect(reponse?.status()).toBe(404);
  await page.getByRole('link', { name: 'Revenir à l’accueil' }).click();
  await expect(page).toHaveURL('/');
});

test('le formulaire signale chaque champ et ne ment pas sur l’envoi', async ({ page }) => {
  await sansIntro(page);
  await page.goto('/#contact');
  await page.getByRole('button', { name: 'Envoyer le message' }).click();
  await expect(page.getByText('Indiquez votre nom.')).toBeVisible();
  await expect(page.getByLabel('Votre nom')).toBeFocused();
  await page.route('/api/contact', (r) => r.fulfill({ status: 502, json: { message: 'Le message n’est pas parti.' } }));
  await page.getByLabel('Votre nom').fill('Awa Koné');
  await page.getByLabel('Votre e-mail').fill('awa@exemple.com');
  await page.getByLabel('Votre projet').fill('Un site pour mon restaurant.');
  await page.getByRole('button', { name: 'Envoyer le message' }).click();
  await expect(page.getByText('Le message n’est pas parti.')).toBeVisible();
  await expect(page.getByLabel('Votre projet')).toHaveValue('Un site pour mon restaurant.');
});

test('l’API refuse un message invalide ou venu d’un autre site', async ({ request }) => {
  expect((await request.post('/api/contact', { data: { nom: 'A' } })).status()).toBe(400);
  expect((await request.post('/api/contact', { data: '{', headers: { 'content-type': 'text/plain' } })).status()).toBe(
    400,
  );
  const ailleurs = await request.post('/api/contact', { data: {}, headers: { origin: 'https://exemple.com' } });
  expect(ailleurs.status()).toBe(403);
});
