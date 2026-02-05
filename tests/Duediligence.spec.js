// tests/duediligence_chaining.spec.js
const { test, expect } = require('@playwright/test');
const { login } = require('../Pages/login'); // adjust path if necessary

test.setTimeout(180000); // 3 minutes

// -------------------- Safe click helper --------------------
async function safeClick(locator, label = '', retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await locator.scrollIntoViewIfNeeded();
      await locator.waitFor({ state: 'visible', timeout: 3000 });
      console.log(`➡️ Clicking ${label} (attempt ${attempt})`);
      await locator.click({ timeout: 3000 });
      return;
    } catch (e) {
      console.log(`⚠️ Click failed ${label} (attempt ${attempt}): ${e.message}`);
      if (attempt === retries) throw e;
      await new Promise(r => setTimeout(r, 200));
    }
  }
}

// -------------------- select TODAY in Radix calendar --------------------
async function selectTodayFixed(page, rowIndex, type) {
  // narrow to the dialog that contains calendar cells to avoid ambiguous dialogs
  const popup = page.locator('div[role="dialog"]').filter({ has: page.locator('button[data-day]') }).first();
  await popup.waitFor({ state: 'visible', timeout: 7000 });

  // 1) Prefer data-today attribute
  const todayByData = popup.locator('button[data-today="true"]:not([disabled])').first();
  if (await todayByData.count() > 0) {
    const val = await todayByData.getAttribute('data-day').catch(() => 'today');
    console.log(`   📅 Row ${rowIndex + 1} → Selecting ${type}: TODAY (data-day=${val})`);
    await safeClick(todayByData, `Today ${type}`);
    await page.mouse.click(0, 0);
    return;
  }

  // 2) Fallback: aria-label starting with "Today"
  const todayByAria = popup.locator('button[aria-label^="Today"]:not([disabled])').first();
  if (await todayByAria.count() > 0) {
    const lbl = await todayByAria.getAttribute('aria-label').catch(() => 'Today');
    console.log(`   📅 Row ${rowIndex + 1} → Selecting ${type}: TODAY (aria='${lbl}')`);
    await safeClick(todayByAria, `Today ${type} aria`);
    await page.mouse.click(0, 0);
    return;
  }

  // 3) Last resort: pick first enabled date in calendar
  console.log(`   ⚠️ TODAY not present → fallback to first enabled date for Row ${rowIndex + 1}`);
  await selectFirstEnabledFixed(page, rowIndex, type);
}

// -------------------- select first enabled date in calendar --------------------
async function selectFirstEnabledFixed(page, rowIndex, type) {
  const popup = page.locator('div[role="dialog"]').filter({ has: page.locator('button[data-day]') }).first();
  await popup.waitFor({ state: 'visible', timeout: 7000 });

  const enabledDay = popup.locator('button[data-day]:not([disabled])').first();
  if (await enabledDay.count() === 0) {
    console.log(`   ❌ Row ${rowIndex + 1} → No enabled date found in popup for ${type}`);
    return;
  }

  const val = await enabledDay.getAttribute('data-day').catch(() => null);
  console.log(`   📅 Row ${rowIndex + 1} → Selecting ${type}: first enabled (${val || 'unknown'})`);
  await safeClick(enabledDay, `Day ${val || 'first-enabled'}`);
  await page.mouse.click(0, 0); // close popup
}

// -------------------- Main chain-filling logic --------------------
async function fillBaselineDates(page) {
  await page.waitForSelector('table tbody tr', { timeout: 10000 });
  const rows = page.locator('table tbody tr');
  const rowCount = await rows.count();

  if (rowCount === 0) {
    console.log('❌ No rows found in baseline table. Aborting.');
    return;
  }

  console.log(`\n===== Filling Baseline Dates — ${rowCount} rows =====\n`);

  // Row 1: fill both start & end (today)
  const firstRow = rows.nth(0);
  const startBtnRow1 = firstRow.locator('td').nth(1).locator('button'); // ensure these td indexes match your HTML
  const endBtnRow1   = firstRow.locator('td').nth(2).locator('button');

  console.log('▶️ Row 1: Start -> TODAY');
  await safeClick(startBtnRow1, 'Row1 Start Btn');
  await selectTodayFixed(page, 0, 'Start Date');

  console.log('▶️ Row 1: End -> TODAY');
  await safeClick(endBtnRow1, 'Row1 End Btn');
  await selectTodayFixed(page, 0, 'End Date');

  // Rows 2..N: only fill End date with first enabled date (Start auto-filled by app)
// AND click Save after filling the 7th row (index 6)
for (let i = 1; i < rowCount; i++) {
  console.log(`\n▶️ Row ${i + 1}: End -> first enabled`);
  const row = rows.nth(i);
  const endBtn = row.locator('td').nth(2).locator('button'); // adjust if column differs

  try {
    await safeClick(endBtn, `Row ${i + 1} End Btn`);
    await selectFirstEnabledFixed(page, i, 'End Date');
  } catch (e) {
    console.log(`⚠️ Row ${i + 1}: failed to set end date: ${e.message}`);
    // continue to next row — change to `throw e` if you prefer to stop the test on failure
  }

  // ------------------ CLICK SAVE WHEN 7th ROW IS DONE ------------------
  // rows are zero-based: 0 -> 1st row, so i === 6 means 7th row.
  if (i === 6) {
    console.log('💾 7th row completed → Clicking SAVE button...');
    const saveBtn = page.locator("//button[normalize-space()='Save']");
    try {
      await safeClick(saveBtn, 'Save Button');
      // optional: wait for confirmation/toast or assert save succeeded
      // await expect(page.locator("text=Saved")).toBeVisible({ timeout: 5000 });
    } catch (err) {
      console.log(`❌ Failed to click Save: ${err.message}`);
      // decide whether to throw or continue; throwing will fail the test
      throw err;
    }
  }

  /* 
  // ALTERNATIVE: If you want to click Save when you finish the last row whatever the row count:
  if (i === rowCount - 1) {
    // click save...
  }
  */
}


  console.log('\n✅ All rows processed (check logs for failures). Waiting 10s as requested...');
  await page.waitForTimeout(10000);
  console.log('✅ Done');
}

// Robust: click only the FIRST "Actual/Forecasted Start Date" date-picker in the table
async function selectFirstForecastedStartDate(page) {
  console.log('selectFirstForecastedStartDate: start');

  // ensure table exists
  await page.waitForSelector('table tbody tr', { timeout: 10000 });

  // 1) Try to detect header index (robust)
  const headers = page.locator('table thead tr th');
  const headerCount = await headers.count();
  let targetHeaderIndex = -1;
  for (let i = 0; i < headerCount; i++) {
    const text = (await headers.nth(i).innerText()).trim();
    if (/Actual\/Forecasted\s*Start\s*Date/i.test(text)) { targetHeaderIndex = i; break; }
  }
  if (targetHeaderIndex === -1) {
    // best-guess fallback
    for (let i = 0; i < headerCount; i++) {
      const text = (await headers.nth(i).innerText()).trim();
      if (/Start Date/i.test(text) && !/Baseline/i.test(text)) { targetHeaderIndex = i; break; }
    }
  }
  if (targetHeaderIndex === -1) { targetHeaderIndex = 2; console.log('Header guess fallback => index 2'); }

  console.log(`Using header index ${targetHeaderIndex} for "Actual/Forecasted Start Date"`);

  // 2) Locate first row cell and the trigger inside it
  const firstRow = page.locator('table tbody tr').first();
  const cell = firstRow.locator('td').nth(targetHeaderIndex);
  await cell.waitFor({ state: 'attached', timeout: 5000 });

  // Prefer the button with aria-haspopup="dialog" (matches your screenshot)
  const triggerCandidates = [
    'button[aria-haspopup="dialog"]',    // preferred based on screenshot
    'button.inline-flex',                // class-based fallback
    'button',                            // any button
    'div[role="button"]',
    'input[type="text"]'
  ];

  let trigger = null;
  for (const sel of triggerCandidates) {
    const cand = cell.locator(sel).first();
    if (await cand.count() > 0) { trigger = cand; console.log(`Found trigger using "${sel}"`); break; }
  }

  if (!trigger) {
    console.log('❌ No trigger found in first row cell — aborting.');
    return;
  }

  // 3) Ensure visible + click with retries (and JS fallback)
  await trigger.scrollIntoViewIfNeeded();
  try { await trigger.waitFor({ state: 'visible', timeout: 3000 }); } catch (e) { console.log('Trigger not visible yet:', e.message); }

  let clicked = false;
  for (let attempt = 1; attempt <= 3 && !clicked; attempt++) {
    try {
      console.log(`Click attempt ${attempt} on trigger`);
      await trigger.click({ timeout: 3000 });
      await page.waitForTimeout(250);
      clicked = true;
    } catch (err) {
      console.log(`click attempt ${attempt} failed: ${err.message}`);
      await page.waitForTimeout(200);
    }
  }
  if (!clicked) {
    console.log('Trying JS click fallback');
    const el = await trigger.elementHandle();
    if (el) {
      await page.evaluate(e => e.click(), el);
      await page.waitForTimeout(250);
      clicked = true;
    } else {
      console.log('No elementHandle available for JS click fallback.');
    }
  }
  if (!clicked) {
    console.log('❌ Could not click the trigger. Aborting.');
    return;
  }

  // 4) Scope popup (only the dialog that has calendar buttons)
  const popup = page.locator('div[role="dialog"]').filter({ has: page.locator('button[data-day]') }).first();
  try {
    await popup.waitFor({ state: 'visible', timeout: 7000 });
  } catch (err) {
    console.log('Popup did not appear after clicking trigger:', err.message);
    // small extra pause
    await page.waitForTimeout(500);
    if (!(await popup.count() > 0)) {
      console.log('No calendar popup found — aborting.');
      return;
    }
  }

  // 5) Select TODAY (data-today > aria Today > first enabled)
  const todayByData = popup.locator('button[data-today="true"]:not([disabled])').first();
  if (await todayByData.count() > 0) {
    const val = await todayByData.getAttribute('data-day').catch(() => 'today');
    console.log(`Selecting TODAY via data-today (${val})`);
    await todayByData.click();
    await page.mouse.click(0, 0);
    await clickSave(page);
    return;
  }

  const todayByAria = popup.locator('button[aria-label^="Today"]:not([disabled])').first();
  if (await todayByAria.count() > 0) {
    const lbl = await todayByAria.getAttribute('aria-label').catch(() => 'Today');
    console.log(`Selecting TODAY via aria-label (${lbl})`);
    await todayByAria.click();
    await page.mouse.click(0, 0);
    await clickSave(page);
    return;
  }

  const firstEnabled = popup.locator('button[data-day]:not([disabled])').first();
  if (await firstEnabled.count() > 0) {
    const val = await firstEnabled.getAttribute('data-day').catch(() => 'unknown');
    console.log(`Fallback: selecting first enabled date (${val})`);
    await firstEnabled.click();
    await page.mouse.click(0, 0);
    await page.waitForTimeout(5000)
    await page.locator("//button[normalize-space()='Save']").click()
    await page.waitForTimeout(5000)
    await clickSave(page);

    return;
  }

  console.log('❌ Popup present but no selectable date found.');
}

async function clickSave(page) {
  const saveBtn = page.getByRole('button', { name: /save/i }).first();

  await saveBtn.waitFor({ state: 'visible', timeout: 5000 });
  await saveBtn.scrollIntoViewIfNeeded();
  await saveBtn.click();

  console.log("💾 Save button clicked");
}

// Click "Pending" for each row and pick "Completed"
async function selectCompletedForAllRows(page) {
  console.log('selectCompletedForAllRows: start');

  await page.waitForSelector('table tbody tr', { timeout: 10000 });
  const rows = page.locator('table tbody tr');
  const rowCount = await rows.count();
  console.log(`Found ${rowCount} rows`);

  for (let i = 0; i < rowCount; i++) {
    const row = rows.nth(i);
    console.log(`\n➡️ Row ${i + 1} / ${rowCount}`);

    // find the Pending button inside the row
    const pendingBtnByRole = row.getByRole('button', { name: /pending/i }).first();
    let pendingBtn = null;
    if (await pendingBtnByRole.count() > 0) {
      pendingBtn = pendingBtnByRole;
      console.log('  Found Pending button (role)');
    } else {
      const pendingBtnByText = row.locator('button', { hasText: /Pending/i }).first();
      if (await pendingBtnByText.count() > 0) {
        pendingBtn = pendingBtnByText;
        console.log('  Found Pending button (text) fallback');
      }
    }

    if (!pendingBtn) {
      console.log(`  Skipping row ${i + 1}: Pending button not found`);
      continue;
    }

    // open the dropdown
    try {
      await safeClick(pendingBtn, `Row ${i + 1} Pending Btn`);
    } catch (err) {
      console.log(`  ❌ Failed to click Pending in row ${i + 1}: ${err.message}`);
      continue;
    }

    // locate dropdown/menu containing options
    let menu = null;
    // Common patterns: role=listbox, role=menu, role=dialog containing options
    const menuByRole = page.locator('[role="menu"], [role="listbox"]').filter({
      has: page.locator('[role="menuitem"], [role="option"], div[role="option"], button')
    }).first();
    if (await menuByRole.count() > 0) {
      menu = menuByRole;
    } else {
      const dialogWithOptions = page.locator('div[role="dialog"]').filter({
        has: page.locator('[role="option"], [role="menuitem"], button')
      }).first();
      if (await dialogWithOptions.count() > 0) menu = dialogWithOptions;
    }

    // If we didn't find a menu container, try to directly find a visible "Completed" option
    let option = null;
    if (menu) {
      // Prefer role=option/menuitem match with visible text "Completed"
      const byRoleOption = menu.getByRole('option', { name: /completed/i }).first();
      if (await byRoleOption.count() > 0) {
        option = byRoleOption;
      } else {
        const byMenuItem = menu.getByRole('menuitem', { name: /completed/i }).first();
        if (await byMenuItem.count() > 0) option = byMenuItem;
        else {
          // fallback to any visible button/text inside menu
          const byText = menu.locator('button, div, li').filter({ hasText: /Completed/i }).first();
          if (await byText.count() > 0) option = byText;
        }
      }
    } else {
      // try global visible "Completed" option (last resort)
      const globalOption = page.locator('button, div, li').filter({ hasText: /Completed/i }).first();
      if (await globalOption.count() > 0) option = globalOption;
    }

    if (!option) {
      console.log(`  ❌ Could not find "Completed" option for row ${i + 1}. Closing menu and continuing.`);
      await page.mouse.click(0, 0); // click outside to close
      await page.waitForTimeout(200);
      continue;
    }

    // Click the option (with safeClick + fallback)
    try {
      await safeClick(option, `Row ${i + 1} Completed Option`);
      console.log(`  ✅ Selected "Completed" for row ${i + 1}`);
    } catch (err) {
      console.log(`  ❌ Failed to click option normally: ${err.message}. Trying JS click fallback.`);
      try {
        const h = await option.elementHandle();
        if (h) {
          await page.evaluate(el => el.click(), h);
          console.log(`  ✅ JS click succeeded for row ${i + 1}`);
        } else {
          console.log('  ❌ No elementHandle for option fallback');
        }
      } catch (err2) {
        console.log(`  ❌ JS fallback failed: ${err2.message}`);
      }
    }

    // small wait for UI to update
    await page.waitForTimeout(300);
  }

  console.log('\nselectCompletedForAllRows: done');
}




// -------------------- test setup & run --------------------
test.beforeEach(async ({ page }) => {
  const lp = new login(page);
  await page.goto('https://qacapreal.wsbindia.com');
  await lp.login('gauravj@valueaddsofttech.com', 'Test@123');
});

test('duediligence baseline dates filling', async ({ page }) => {
  //Navigate into the section where the baseline table is present if required:
  await page.getByText('Deal Schedule').click();
  await page.getByText('Due Diligence').click();

  await fillBaselineDates(page);
  await selectFirstForecastedStartDate(page);
  await pendingbtn(page)
});
