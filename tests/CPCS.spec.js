const{test,expect}= require('@playwright/test')
import { login } from '../Pages/login';
import { CPCS } from '../Pages/CPCS';



test.beforeEach('login',async({page})=>{
    const lp = new login(page);
    await lp.login('gauravj@valueaddsofttech.com','Test@123')

})

test('CPCS',async({page})=>{
    const cpcs= new CPCS(page)
    await cpcs.stepCPCS()
})
