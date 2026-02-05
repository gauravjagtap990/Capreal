const{test, expect}=require('@playwright/test')
import { login } from '../Pages/login'
import { headofterms } from '../Pages/HeadofTerms'


test.beforeEach('login',async({page})=>{
    const lp = new login(page);
    await lp.login('gauravj@valueaddsofttech.com','Test@123')
})


test('headofterms',async({page})=>{
    const hot=new headofterms(page)
    await hot.headofterms()

})

