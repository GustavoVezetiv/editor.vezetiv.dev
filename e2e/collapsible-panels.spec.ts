import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/join')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByLabel('Código de acesso individual').fill('ANA01')
  await page.getByRole('button', { name: 'Entrar como aluno' }).click()
  await page.getByRole('button', { name: 'Iniciar' }).first().click()
})

test('recolher o painel lateral amplia o editor e preserva o resultado', async ({ page }) => {
  await page.getByRole('button', { name: 'Verificar atividade' }).click()
  const summary = page.getByText(/\d de \d requisitos concluídos/)
  await expect(summary).toBeVisible()
  const editor = page.locator('.editor-column')
  const widthBefore = (await editor.boundingBox())!.width

  await page.getByRole('button', { name: 'Recolher painel da atividade' }).click()
  await expect(summary).toBeHidden()
  await expect(page.getByRole('button', { name: 'Concluir atividade' })).toBeHidden()
  expect((await editor.boundingBox())!.width).toBeGreaterThan(widthBefore + 200)

  await page.getByRole('button', { name: 'Mostrar painel da atividade' }).click()
  await expect(summary).toBeVisible()
})

test('recolher a verificação mantém os objetivos e a conclusão visíveis', async ({ page }) => {
  const toggle = page.getByRole('button', { name: 'Verificação', exact: true })
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('button', { name: 'Verificar atividade' })).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Objetivos' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Concluir atividade' })).toBeVisible()

  await toggle.click()
  await expect(page.getByRole('button', { name: 'Verificar atividade' })).toBeVisible()
})
