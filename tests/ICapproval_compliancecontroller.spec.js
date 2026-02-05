const{test,expect}= require('@playwright/test')
import { ICapprovcal } from '../Pages/ICapproval'

test.beforeEach('login',async({page})=>{
    await page.goto('https://qacapreal.wsbindia.com/app/login')
                await page.locator('#my_username').fill('compliance@yopmail.com')
                await page.locator("//input[@name='password']").fill('Test@123')
                await  page.locator('#login').click()
                await  page.waitForLoadState('load')
                await page.waitForTimeout(2000);
                await page.locator("(//tbody//tr[not(@role='checkbox')]//a)[3]").click();
                await page.waitForLoadState('load')
})

test('ICapprovalcompliance',async({page})=>{
    const ica=new ICapprovcal(page)
    await ica.compiliancecontroller()
})