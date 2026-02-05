const{test,expect}=require('@playwright/test')
import { Preliminaryevaluation } from '../Pages/Preliminaryevaluation'
import { login } from '../Pages/login';

test.beforeEach('login',async({page})=>{
    const lp = new login(page);
    await lp.login('gauravj@valueaddsofttech.com','Test@123')
})

test('Preliminaryevaluationstep',async({page})=>{
    const pe=new Preliminaryevaluation(page)
    await pe.Preliminaryevaluation('Phase 1')
})