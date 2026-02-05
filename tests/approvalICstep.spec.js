const{test,expect}=require('@playwright/test')

test('approvalheadofterms',async({page})=>{
    await page.goto('https://qacapreal.wsbindia.com/app/login')
                await page.locator('#my_username').fill('director@yopmail.com')
                await page.locator("//input[@name='password']").fill('Test@123')
                await  page.locator('#login').click()
                await  page.waitForLoadState('load')
                await page.waitForTimeout(2000);
                await page.locator("(//tbody//tr[not(@role='checkbox')]//a)[3]").click();
                await page.waitForLoadState('load')
                await page.waitForTimeout(5000);

                
                const approveLocator = "//button[normalize-space(.)='Approve' and not(@disabled)]";

  // Try to click up to 3 Approve buttons in sequence
  for (let i = 0; i < 3; i++) {
    const count = await page.locator(approveLocator).count();
    console.log(`Iteration ${i + 1} – Approve buttons available:`, count);

    if (count === 0) break; // nothing left to approve

    const approveBtn = page.locator(approveLocator).first();

    await approveBtn.scrollIntoViewIfNeeded();
    await approveBtn.click();

    // Handle the approval popup
    const commentInput = page.locator('#comment');
    await commentInput.waitFor({ state: 'visible', timeout: 5000 });
    await commentInput.fill('Test');

    await page.locator("//button[normalize-space()='Save']").click();
  }

    await page.waitForTimeout(5000);
    await page.locator("//button[normalize-space()='Next']").click()
                

})