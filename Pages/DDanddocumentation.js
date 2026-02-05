const{test,expect}= require('@playwright/test')

exports.DDAndDocumentation =
class DDAndDocumentation{
    constructor(page){
        this.page=page
        this.next_btn="//button[normalize-space()='Next']"
    }

    async DDanddocumentationstep(){
        await this.page.locator("(//input[@id='document-1'])[1]").setInputFiles('C:/Users/GauravJ/Downloads/4-mb-example-file.pdf')
        await this.page.waitForTimeout(5000)
        await this.page.locator(this.next_btn).click()
    }
}