const{test,expect}= require('@playwright/test')

exports.CPCS=
class CPCS{
    constructor(page){
        this.page=page
        this.add_section_btn="//button[normalize-space()='+ Add Section']"
        this.send_for_approval_btn="//button[normalize-space()='Send For Approval']"
        this.enter_name="//input[@placeholder='Enter name...']"
        this.save_btn="//button[normalize-space()='Save']"
    }

    async stepCPCS(){
        await this.page.locator(this.add_section_btn).click()
        await this.page.locator(this.enter_name).fill('Test')
        await this.page.locator(this.save_btn).click()
        const approvalPendingBtn = this.page
  .locator('button')
  .filter({ hasText: 'Approval Pending' })
  .first();

await expect.soft(approvalPendingBtn).toBeDisabled();

    }
}