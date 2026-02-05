const{test,expect}=require('@playwright/test')

exports.login=
class loginpage{
    constructor(page)
        {
            this.page=page
            this.username='#my_username'
            this.password="//input[@name='password']"
            this.login_btn='#login'
        }

        async login(user,pwd){
        
                await this.page.goto('https://qacapreal.wsbindia.com/app/login')
                await this.page.locator(this.username).fill(user)
                await this.page.locator(this.password).fill(pwd)
                await  this.page.locator(this.login_btn).click()
                await  this.page.waitForLoadState('load')
                await this.page.waitForTimeout(2000);
                await expect(
            this.page.locator("//button[@id='acquisitionManagement']")
        ).toBeVisible()
               await this.page.locator("(//tbody//tr[not(@role='checkbox')]//a)[3]").click();
               await this.page.waitForLoadState('load')
        //         await expect(
        //     this.page.locator("//button[@id='acquisitionManagement']")
        // ).toBeVisible()

        }
            }
                
