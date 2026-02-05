const {test,expect}= require('@playwright/test')

exports.ICapprovcal=
class ICapprovcal{
    constructor(page){
        this.page=page
        this.deal_size='#actualDealSizeAmt'
        this.working_capital='#actualWorkingCapitalAmt'
        this.land_aqusition='#actualLandAcquisitionAmt'
        this.refinance='#actualRefinanceAmt'
        this.GCP='#actualGeneralCorporatePurposeAmt'
        this.Select_fund = page.getByText('Select the Fund', { exact: true });
        this.radio_btn="//button[@id='no']"
        this.select_date=page.getByRole('button', { name: 'Tranche Date *' })
        this.tranche_amount='#trancheAmount'
        this.add_btn=page.locator('button').filter({ hasText: 'Add' }).first()
        this.send_for_approval_btn="//button[normalize-space()='Send For Approval']"

        //Financial controller
        this.sebi_amount='#sebiInvestmentFund25PercentLimitAmount'
        this.Upload_investable_fund='#investibleFundWorkingFiles'

        //compliance controller
        this.select_ICmeeting_date=page.getByRole('button', { name: 'IC Meeting date *' })
        this.investible_file_input = page.locator('#investibleFundWorkingFiles');
        this.im_file_input = page.getByText('Upload Information Memorandum')
    }

    async ICapproval(dealsize,workingcapital,landaqusition,refinance,GCP,trancheamount){
        await expect(this.page.locator(this.deal_size)).toBeEditable()
        await this.page.locator(this.deal_size).fill(dealsize)
        await this.page.locator(this.working_capital).fill(workingcapital)
        await this.page.locator(this.land_aqusition).fill(landaqusition)
        await this.page.locator(this.refinance).fill(refinance)
        await this.page.locator(this.GCP).fill(GCP)
        await this.Select_fund.click()
        await this.page.locator('[role="option"]').first().click();
        await this.page.locator(this.radio_btn).click()
        await this.select_date.click()
        await this.selectTodayDate();
        await this.page.locator(this.tranche_amount).fill(trancheamount)
        await this.add_btn.click()
        await this.page.waitForTimeout(2000)
        await this.page.locator(this.send_for_approval_btn).click()
        await this.page.waitForTimeout(10000)
        await expect(page.getByText('Analyst/Vp Pending for Approval', { exact: true })).toBeVisible();

    }

    async selectTodayDate() {
  const today = new Date();

  const day = today.getDate();
  const month = today.toLocaleString('en-US', { month: 'long' });
  const weekday = today.toLocaleString('en-US', { weekday: 'long' });
  const year = today.getFullYear();

  const getOrdinal = (d) => {
    if (d > 3 && d < 21) return `${d}th`;
    const last = d % 10;
    if (last === 1) return `${d}st`;
    if (last === 2) return `${d}nd`;
    if (last === 3) return `${d}rd`;
    return `${d}th`;
  };

  const label = `${weekday}, ${month} ${getOrdinal(day)}, ${year}`;

  // This matches aria-label="Tuesday, November 25th, 2025"
  await this.page.getByRole('button', { name: label }).click();
}


async FinancialController(sebiAmount) {

        await this.page.locator(this.sebi_amount).fill(sebiAmount);
        const fileChooserPromise = this.page.waitForEvent('filechooser');

    // Click the upload button
    await this.page.getByRole('button', { name: 'Upload Investible Fund Working' }).click();

    // Wait for file chooser to appear
    const fileChooser = await fileChooserPromise;

    // Upload your file
    await fileChooser.setFiles('C:/Users/GauravJ/Downloads/4-mb-example-file.pdf');
    await this.page.waitForTimeout(6000);
    await this.page.locator(this.send_for_approval_btn).click()
    await expect.soft(this.page.getByText('Financial Controller Pending for Approval', { exact: true })).toBeVisible();
    await this.page.waitForTimeout(4000);

}

async compiliancecontroller(){
    await expect(this.select_ICmeeting_date).toBeEnabled()
    await this.select_ICmeeting_date.click()
    await this.selectTodayDate();


    const filePath = 'C:/Users/GauravJ/Downloads/4-mb-example-file.pdf';

  await this.uploadViaFileChooser('Upload Information Memorandum', filePath);

  // Upload Minutes of Meeting
  await this.uploadViaFileChooser('Upload Minutes of Meeting', filePath);

  await this.page.waitForTimeout(4000);
  await this.page.locator("(//button[normalize-space()='Send For Approval'])[1]").click()
  await this.page.waitForTimeout(1000);
  //await expect.soft(this.page.getByText('Compliance Controller Pending for Approval', { exact: true })).toBeVisible();
}


async uploadViaFileChooser(buttonName, filePath) {
  const [fileChooser] = await Promise.all([
    this.page.waitForEvent('filechooser'),
    this.page.getByRole('button', { name: buttonName }).click(),
  ]);

  await fileChooser.setFiles(filePath);
}

}

