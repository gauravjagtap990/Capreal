const{test,expect}=require('@playwright/test')
import { login } from '../Pages/login'
import { appointmentofconsultant } from '../Pages/appointmentofconsultant'

test.beforeEach('login',async({page})=>{
    const lp = new login(page);
    await lp.login('gauravj@valueaddsofttech.com','Test@123')
})

test('appointmentofconsultant',async({page})=>{
    const apc=new appointmentofconsultant(page)
    await apc.appointmentofconsultant()
})