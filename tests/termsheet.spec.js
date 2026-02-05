const{test, expect}=require('@playwright/test')
import { login } from '../Pages/login'
import { termsheet } from '../Pages/termsheet'

test.beforeEach('login',async({page})=>{
   const lp = new login(page);
  await lp.login('gauravj@valueaddsofttech.com','Test@123')
})

test.only('filltermsheet',async({page})=>{
    const ts=new termsheet(page)
    await ts.filltermsheet()
})