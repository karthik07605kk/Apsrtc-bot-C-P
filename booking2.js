
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: true
    });

    const context = await browser.newContext();
    const page = await context.newPage();

    console.log("Starting APSRTC Automation: C-P");

    try {
        // 1. Open APSRTC website
        await page.goto('https://www.apsrtconline.in/oprs-web/', {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });

        await page.waitForTimeout(3000);

        // 2. Handle APSRTC popup
        console.log("Checking for popup...");

        const popup = page.locator('#newSitePopup');

        if (await popup.isVisible().catch(() => false)) {
            console.log("Popup detected");

            const closeButton = popup.locator(
                'button[aria-label="Close"], .close, .ui-dialog-titlebar-close'
            ).first();

            if (await closeButton.isVisible().catch(() => false)) {
                await closeButton.click();
            } else {
                await page.keyboard.press('Escape');
            }

            await popup.waitFor({
                state: 'hidden',
                timeout: 10000
            }).catch(() => {});
        }

        console.log("Popup handling completed");

        // 3. Enter Cities
        await page.fill('#fromPlaceName', 'CHENNAI');
        await page.waitForTimeout(1000);
        await page.keyboard.press('Enter');

        await page.fill('#toPlaceName', 'PALAMANERU');
        await page.waitForTimeout(1000);
        await page.keyboard.press('Enter');

        // 4. Date Selection: 14 July 2026
        await page.click('#txtJourneyDate');

        while (true) {
            const month = await page.locator(
                '.ui-datepicker-month'
            ).first().innerText();

            const year = await page.locator(
                '.ui-datepicker-year'
            ).first().innerText();

            if (month.includes('July') && year.includes('2026')) {
                break;
            }

            await page.click('.ui-datepicker-next');
            await page.waitForTimeout(500);
        }

        await page.locator(
            '.ui-datepicker-group-first >> a.ui-state-default:has-text("14")'
        ).click();

        console.log("Journey date selected");

        // 5. Search buses
        await page.click('#searchBtn');
        await page.waitForTimeout(3000);

        // 6. Target Service 5706
        console.log("Searching for Service 5706...");

        const busRow = page.locator('.rSetForward', {
            hasText: '5706'
        });

        const selectButton = busRow.locator(
            'input[name="SrvcSelectBtnForward"]'
        );

        await selectButton.waitFor({
            state: 'visible',
            timeout: 20000
        });

        await selectButton.click();

        // 7. Boarding Point Selection
        console.log("Selecting first boarding point...");

        await page.waitForSelector('#ForwardBoardId', {
            timeout: 15000
        });

        await page.selectOption('#ForwardBoardId', {
            index: 1
        });

        await page.waitForTimeout(1000);

        // 8. Show seat layout
        await page.click('#fwLtBtn');

        await page.waitForTimeout(3000);

        // 9. Select Seat Number 35
        console.log("Selecting Seat Number 35...");

        const seat = page.locator(
            'li.availSeatClassS[title*="Seat:35"]'
        );

        await seat.waitFor({
            state: 'visible',
            timeout: 15000
        });

        await seat.click();

        // 10. Passenger Details
        await page.fill('#mobileNo', '9876543210');
        await page.fill('#email', 'kwer@example.com');

        await page.selectOption(
            '#genderCodeIdForward0',
            '25'
        );

        await page.fill(
            '#passengerNameForward0',
            'wer'
        );

        await page.fill(
            '#passengerAgeForward0',
            '22'
        );

        await page.selectOption(
            '#concessionIdsForward0',
            '1347688949874'
        );

        console.log("SUCCESS: Passenger details entered");

        process.stdout.write('\x07');

        // 11. Booking submission
        // Uncomment only when ready to proceed.
        // await page.click('#BookNowBtn');

    } catch (error) {
        console.error("Automation error:", error);

        process.exitCode = 1;

        await page.screenshot({
            path: 'apsrtc-error.png',
            fullPage: true
        }).catch(() => {});

    } finally {
        await browser.close();
    }

})();
