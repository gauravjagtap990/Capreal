import { test as base, expect } from '@playwright/test'
import Login from '../Pages/login.js'

// Extend base test to include login before each test
export const test = base.extend({
  // page fixture will already exist, we just use it
  page: async ({ page }, use) => {
    const loginPage = new Login(page)
    await loginPage.login('gauravj@valueaddsofttech.com', 'Test@123')
    await use(page)
  },
})

export { expect }
