import { expect, test } from '@playwright/test';

test('Gherkin: comparte una silla personalizada y la restaura en otra sesión', async ({ browser, baseURL }) => {
  const origin = await browser.newContext({ baseURL, permissions: ['clipboard-read', 'clipboard-write'] });
  const recipient = await browser.newContext({ baseURL });

  try {
    // Dado que he personalizado la silla.
    const sender = await origin.newPage();
    await sender.goto('/?perf=0');
    await sender.getByRole('button', { name: 'Silla Gamer', exact: true }).click();
    await sender.getByRole('button', { name: 'Color', exact: true }).click();
    await sender.getByRole('button', { name: 'Azul', exact: true }).click();
    await sender.getByRole('button', { name: 'Material', exact: true }).click();
    await sender.getByRole('button', { name: 'Madera', exact: true }).click();
    await sender.getByRole('button', { name: 'Tejido GLSL', exact: true }).click();
    await expect(sender.getByRole('button', { name: 'Soporte Lumbar', exact: true })).toBeVisible();

    // Cuando pulso Compartir con el teclado, se copia el enlace al portapapeles.
    await sender.getByRole('button', { name: 'Guardar', exact: true }).focus();
    await sender.keyboard.press('Tab');
    await expect(sender.getByRole('button', { name: 'Compartir', exact: true })).toBeFocused();
    await sender.keyboard.press('Enter');
    await expect(sender.getByRole('status').filter({ hasText: 'Enlace copiado al portapapeles' })).toBeVisible();
    const link = await sender.evaluate(() => navigator.clipboard.readText());
    expect(new URL(link).searchParams.get('modelo')).toBe('gamer');
    expect(new URL(link).searchParams.get('acabado')).toBe('glsl');
    expect(new URL(link).searchParams.has('perf')).toBe(false);

    // Al abrir el enlace, la URL prevalece incluso si el navegador ya tenía otra configuración.
    await recipient.addInitScript(() => {
      if (localStorage.getItem('config-silla-storage')) return;
      localStorage.setItem('config-silla-storage', JSON.stringify({
        version: 0,
        state: { variant: 'ergo', colorTela: '#991b1b', materialPatas: 'Metal' },
      }));
    });
    const receiver = await recipient.newPage();
    await receiver.goto(link);
    await expect(receiver.getByRole('button', { name: 'Silla Gamer', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(receiver.getByRole('button', { name: 'Soporte Lumbar', exact: true })).toBeVisible();
    await expect(receiver.getByRole('heading', { name: 'Domina el juego.' })).toBeAttached();
    await receiver.getByRole('button', { name: 'Color', exact: true }).click();
    await expect(receiver.getByRole('button', { name: 'Azul', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await receiver.getByRole('button', { name: 'Material', exact: true }).click();
    await expect(receiver.getByRole('button', { name: 'Madera', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(receiver.getByRole('button', { name: 'Tejido GLSL', exact: true })).toHaveAttribute('aria-pressed', 'true');
  } finally {
    await recipient.close();
    await origin.close();
  }
});

test('el enlace está disponible y se puede cerrar con el teclado si el navegador bloquea el portapapeles', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('Permiso denegado')) },
    });
  });
  await page.goto('/');
  const share = page.getByRole('button', { name: 'Compartir', exact: true });
  await share.press('Enter');
  const field = page.getByLabel('Copia el enlace de tu configuración');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(/modelo=ergo/);
  await field.press('Escape');
  await expect(field).toHaveCount(0);
  await expect(share).toBeFocused();
});
