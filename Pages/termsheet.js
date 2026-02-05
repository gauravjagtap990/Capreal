const{expect}=require('@playwright/test')

exports.termsheet=
class termsheet{
    constructor(page){
        this.page=page
        this.radio_btn="//button[@id='security-yes']"
        this.security_deposit="//input[@placeholder='Enter security deposit']"
        this.select_date="(//button[normalize-space()='Select signed date'])[1]"
        this.sendforapproal="//button[normalize-space()='Send For Approval']"

    }
    async filltermsheet(){
        await  this.page.locator(this.radio_btn).click()
        await this.page.locator(this.security_deposit).fill('100000')
        await this.selectDate()
        await this.page.locator("//input[@id='document']").setInputFiles("C:/Users/GauravJ/Downloads/4-mb-example-file.pdf")
        await expect.soft(this.page.locator("//span[normalize-space()='Uploaded by: Gaurav Jagtap']")).toBeVisible()
        await this.page.locator(this.sendforapproal).click()
        await expect.soft(this.page.locator("//div[contains(text(),'Approval Pending')]")).toBeVisible()
        await this.page.waitForTimeout(2000)

    }

    async selectDate() {

  // STEP 1: Open the date picker
  await this.page.locator(this.select_date).click();

  // STEP 2: Find ONLY the calendar popup containing date cells
  const popup = this.page.locator('div[role="dialog"]').filter({
    has: this.page.locator('button[data-day]')
  }).first();

  await popup.waitFor({ state: 'visible', timeout: 5000 });

  // STEP 3: First priority → button marked as TODAY
  const todayByData = popup.locator('button[data-today="true"]:not([disabled])').first();
  if (await todayByData.count() > 0) {
    console.log("Selecting TODAY using data-today attribute");
    await todayByData.click();
    return;
  }

  // STEP 4: Fallback → aria-label starting with "Today"
  const todayByAria = popup.locator('button[aria-label^="Today"]:not([disabled])').first();
  if (await todayByAria.count() > 0) {
    console.log("Selecting TODAY using aria-label");
    await todayByAria.click();
    return;
  }

  // If even TODAY not found (very rare), throw meaningful error
  throw new Error("❌ Could not find TODAY in calendar (no data-today or Today aria-label).");
}
}