const{test,expect}= require('@playwright/test')
import { addtransaction } from '../Pages/addtransaction'
import { login } from '../Pages/login'

test.beforeEach('login',async({page})=>{
   await page.goto('https://qacapreal.wsbindia.com/app/login')
                await page.locator('#my_username').fill('gauravj@valueaddsofttech.com')
                await page.locator("//input[@name='password']").fill('Test@123')
                await  page.locator('#login').click()
                await  page.waitForLoadState('load')
                await page.waitForTimeout(2000);
                await expect(
            page.locator("//button[@id='acquisitionManagement']")
        ).toBeVisible()
               await page.waitForLoadState('load')
})

test('addtransaction',async({page})=>{
    const at=new addtransaction(page)
    await at.addtransaction()
})