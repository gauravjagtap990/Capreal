const{test,expect}= require('@playwright/test')
import {login} from '../Pages/login'

test('login',async({page})=>{
    const lp=new login(page)
    await lp.login('gauravj@valueaddsofttech.com','Test@123')
    })