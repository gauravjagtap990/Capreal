const{test,expect}= require('@playwright/test')
import { ICapprovcal } from '../Pages/ICapproval'
import { login } from '../Pages/login'

test.beforeEach('login',async({page})=>{
    const lp = new login(page);
    await lp.login('gauravj@valueaddsofttech.com','Test@123')
})

test('ICapprovalanalyst',async({page})=>{
    const ica=new ICapprovcal(page)
    await ica.ICapproval('50','10','20','10','10','50')
})