const{test, expect}=require('@playwright/test')

exports.headofterms=
class headofterms{
    constructor(page){
        this.page=page
        this.sendforapproval_btn="//button[normalize-space()='Send For Approval']"
    }

    async headofterms(){
       await this.page.setInputFiles("input[id='Head of Terms Document']", "C:/Users/GauravJ/Downloads/4-mb-example-file.pdf")
       await  this.page.waitForTimeout(4000)
    //    await this.page.setInputFiles("//div[contains(text(),'Upload Document')]", "C:/Users/GauravJ/Downloads/4-mb-example-file.pdf")
    //    await  this.page.waitForTimeout(4000)
           await expect (this.page.locator("//span[normalize-space()='Uploaded by: Gaurav Jagtap']")).toBeVisible()
        await this.page.locator(this.sendforapproval_btn).click()
        //await  this.page.waitForTimeout(5000)
        await expect(this.page.locator("//div[contains(text(),'Approval Pending')]")).toBeVisible()


        
}

}

