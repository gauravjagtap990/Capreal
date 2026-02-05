const{test,expect}=require('@playwright/test')

test('approvaltermsheet',async({page})=>{
    await page.goto('https://qacapreal.wsbindia.com/app/login')
                await page.locator('#my_username').fill('director@yopmail.com')
                await page.locator("//input[@name='password']").fill('Test@123')
                await  page.locator('#login').click()
                await  page.waitForLoadState('load')
                await page.waitForTimeout(2000);
                await page.locator("(//tbody//tr[not(@role='checkbox')]//a)[3]").click();
                await page.waitForLoadState('load')
                await page.locator("//button[normalize-space()='Approve']").click()
                await page.locator("//textarea[@placeholder='Enter Comment ...']").fill('Test')
                await page.locator("//button[@name='approve']").click()
                await page.waitForTimeout(1000);
                await expect.soft(page.locator("//div[contains(text(),'Approved')]")).toBeVisible()

})