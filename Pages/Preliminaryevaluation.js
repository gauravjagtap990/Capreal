const{test,expect}=require('@playwright/test')

exports.Preliminaryevaluation=
class Preliminaryevaluation{
    constructor(page){
        this.page=page
        this.deal_size=page.locator('input').nth(0)
        this.addproject="//button[normalize-space()='+ Add Project']"
        this.projectname='#project-name'
        this.propertytype="//div[contains(text(),'Select property type')]"
        this.location="(//div[contains(@class,'css-hlgwow')])[3]"
        this.add_btn="//button[normalize-space()='Add']"
        this.next_btn=page.getByRole('button', { name: 'Next' })
    }

    async Preliminaryevaluation(pjtname){
        await this.deal_size.fill('25')
        await this.page.locator(this.addproject).click()
       await  this.page.locator(this.projectname).fill(pjtname)
       await  this.page.waitForTimeout(1000)
       await this.page.locator(this.location).click()
       await this.page.waitForSelector('//div[contains(text(), "Pune")]');
       await this.page.getByRole('option', { name: 'Pune' }).click();
       await  this.page.locator(this.add_btn).click()
        await  this.page.waitForTimeout(2000)
       await this.page.locator("//input[@id='document']").setInputFiles("C:/Users/GauravJ/Downloads/4-mb-example-file.pdf")
       await  this.page.waitForTimeout(5000)
       await expect (this.page.locator("//span[normalize-space()='Uploaded by: Gaurav Jagtap']")).toBeVisible()
       await this.next_btn.click()
       await expect.soft (this.page.locator("(//div[contains(text(),'Head of Terms')])[2]")).toBeVisible()

    }
}