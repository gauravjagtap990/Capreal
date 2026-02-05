const{test, expect}=require('@playwright/test')

exports.appointmentofconsultant=
class appointmentofconsultant{
    constructor(page){
        this.page=page
        this.next_btn="//button[normalize-space()='Next']"
        this.checkbox="(//button[@id=':r8l:-form-item'])[1]"
        this.consultant_dropdown="(//button[@role='combobox'])[1]"
        this.select_consultant="(//div[@role='option'])[1]"
        this.save_btn="//button[normalize-space()='Save']"
        this.appointment_details= page.getByText('Appointment Details *', { exact: true })
        this.trustee_name=this.page.getByPlaceholder('Enter trustee name')
        this.RTA_name=this.page.getByPlaceholder('Enter RTA name')
        this.bank_name=this.page.getByRole('textbox', { name: 'Enter bank name' })
        

    }

    async appointmentofconsultant()
    {
        await this.page.locator(this.next_btn).click()
        await this.page.locator("//tr[td[contains(., 'Legal - Title')]]//button").first().click();
        await  this.page.locator(this.consultant_dropdown).click()
        await this.page.locator(this.select_consultant).click()
        await this.page.locator(this.save_btn).click()
        await this.appointment_details.scrollIntoViewIfNeeded()
        await this.appointment_details.click()
        await this.trustee_name.fill('test')
        await this.RTA_name.fill('test')
        await this.bank_name.fill('test')
        await this.page.locator(this.next_btn).click()
        await expect(this.page.locator("(//div[contains(text(),'Due Diligence (DD)')])[2]")).toBeVisible()


    }
}