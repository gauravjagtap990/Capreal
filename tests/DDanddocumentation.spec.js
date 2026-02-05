const{test,expect}= require('@playwright/test')
const { login } = require('../Pages/login');
const { DDAndDocumentation } = require('../Pages/DDanddocumentation');



test.beforeEach('login',async({page})=>{
    const lp = new login(page);
    await lp.login('gauravj@valueaddsofttech.com','Test@123')
})

test('DD and documentation',async({page})=>{
    const dd = new DDAndDocumentation(page);     
    await dd.DDanddocumentationstep();
})