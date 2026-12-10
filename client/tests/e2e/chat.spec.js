import { test, expect } from '@playwright/test'

test('player asks the Tactician and gets a reply', async ({ page }) => {
  let sent
  await page.route('**/api/chat', async (route) => {
    sent = route.request().postDataJSON()
    await route.fulfill({ json: { reply: 'Place a VinFarm at the first bend.' } })
  })

  await page.goto('/')
  await page.getByLabel('Message the Tactician').fill('What should I build first?')
  await page.getByRole('button', { name: 'Send' }).click()

  await expect(page.getByText('Place a VinFarm at the first bend.')).toBeVisible()
  expect(sent.messages).toEqual([{ role: 'user', content: 'What should I build first?' }])
})

test('shows the error and keeps the draft when the chat fails', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ status: 429, json: { error: 'The Tactician is busy, try again in a moment' } }))

  await page.goto('/')
  await page.getByLabel('Message the Tactician').fill('help')
  await page.getByRole('button', { name: 'Send' }).click()

  await expect(page.getByRole('alert')).toHaveText('The Tactician is busy, try again in a moment')
  await expect(page.getByLabel('Message the Tactician')).toHaveValue('help')
})
