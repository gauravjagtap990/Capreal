const{test,expect}= require('@playwright/test')

exports.addtransaction=
class addtransaction{
    constructor(page){
            this.page=page
            this.addtransaction_btn="//button[normalize-space()='+ Add Transaction']"
            this.developer_name="//input[@placeholder='Enter Deal/Developer Group Name']"
            this.spv_name="//input[@placeholder='Select Legal Entity Name']"
            this.investment_banking="//input[@placeholder='Enter Name']"
            this.location='#react-select-2-input'
            this.select_date="//SPAN[normalize-space(text())=\"Select Date\"]"
            this.select_VP="//div[7]//div[1]//div[1]//div[1]//div[2]"
            this.select_director_deal="//div[8]//div[1]//div[1]//div[1]//div[2]"
            this.select_financial_controller="//div[9]//div[1]//div[1]//div[1]//div[2]"
            this.select_compliance_controller="//div[10]//div[1]//div[1]//div[1]//div[2]"
            this.select_director_finance="//div[11]//div[1]//div[1]//div[1]//div[2]"
            this.submit_btn="//button[normalize-space()='Submit']"
    }

    async addtransaction(){
        await expect(this.page.locator(this.addtransaction_btn)).toBeVisible()
        await this.page.locator(this.addtransaction_btn).click()
       await this.page.locator(this.developer_name).fill('White house')
       await this.page.waitForTimeout(1000);

const suggestion = this.page.locator("//button[normalize-space()='White House']");

// Wait until it's visible
await suggestion.first().waitFor({ state: 'visible', timeout: 5000 });

// Click the suggestion
await suggestion.first().click({ force: true });
       await this.page.locator(this.spv_name).fill('hiranandani')
        await this.page.locator(this.investment_banking).fill('Blackrock')
       await  this.page.locator(this.location).click()
       await this.page.waitForSelector('//div[contains(text(), "Pune")]');
       await this.page.locator('//div[contains(text(), "Pune")]').click();
       await this.selectDate();
       await this.page.locator(this.select_VP).click()
       await this.page.waitForTimeout(1000);
       await this.page.locator('//DIV[normalize-space(text())=\"Swapnil Angre\"]').click({ force: true });
       await  this.page.locator(this.select_director_deal).click()
       await this.page.waitForTimeout(1000);
       await this.page.locator('//DIV[normalize-space(text())=\"Soham Thakurdesai\"]').click({ force: true });
       await  this.page.locator(this.select_financial_controller).click()
        await this.page.waitForTimeout(1000);
       await this.page.locator('//DIV[normalize-space(text())=\"Swapnil Shinde\"]').click({ force: true });
       await this.page.locator(this.select_compliance_controller).click()
       await this.page.waitForTimeout(1000);
       await this.page.locator('//DIV[normalize-space(text())=\"Sidhesh Parab\"]').click({ force: true });
       await this.page.locator(this.select_director_finance).click()
       await this.page.waitForTimeout(1000);
       await this.page.locator('//DIV[normalize-space(text())=\"Prashant Sable\"]').click({ force: true });
        await this.page.locator(this.submit_btn).click()
        await this.page.locator("//button[normalize-space()='Yes']").click()


    //await this.page.waitForTimeout(7000)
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