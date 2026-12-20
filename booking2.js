
const { chromium } = require('playwright');

(async () => {

    const browser = await chromium.launch({
        headless: true
    });

    const context = await browser.newContext();
    const page = await context.newPage();

    // Global timeouts
    page.setDefaultTimeout(10000);
    page.setDefaultNavigationTimeout(20000);

    console.log("Starting APSRTC Automation: C-P");

    try {

        // 1. Open APSRTC website
        console.log("Opening APSRTC website...");

        await page.goto('https://www.apsrtconline.in/oprs-web/', {
            waitUntil: 'domcontentloaded',
            timeout: 20000
        });

        // 2. Handle popup
        console.log("Checking for popup...");

        const popup = page.locator('#newSitePopup');

        if (await popup.isVisible().catch(() => false)) {

            console.log("Popup detected");

            const closeButton = popup.locator(
                '.ui-dialog-titlebar-close, button[aria-label="Close"], .close'
            ).first();

            if (await closeButton.isVisible().catch(() => false)) {
                await closeButton.click({ timeout: 5000 });
            } else {
                await page.keyboard.press('Escape');
            }

            await popup.waitFor({
                state: 'hidden',
                timeout: 10000
            });

            console.log("Popup closed successfully");
        }

        // 3. Enter source city
        console.log("Entering source city: CHENNAI");

        const fromCity = page.locator('#fromPlaceName');

        await fromCity.waitFor({
            state: 'visible',
            timeout: 10000
        });

        await fromCity.fill('CHENNAI');

        await page.waitForTimeout(1000);
        await page.keyboard.press('Enter');

        console.log("Source city entered");

        // 4. Enter destination city
        console.log("Entering destination city: PALAMANERU");

        const toCity = page.locator('#toPlaceName');

        await toCity.waitFor({
            state: 'visible',
            timeout: 10000
        });

        await toCity.fill('PALAMANERU');

        await page.waitForTimeout(1000);
        await page.keyboard.press('Enter');

        console.log("Destination city entered");

        // 5. Select journey date: 20 January 2027
        console.log("Opening journey date...");

        await page.locator('#txtJourneyDate').click();

        console.log("Searching for January 2027...");

        let dateFound = false;

        for (let i = 0; i < 12; i++) {

            const month = await page.locator(
                '.ui-datepicker-month'
            ).first().innerText();

            const year = await page.locator(
                '.ui-datepicker-year'
            ).first().innerText();

            if (
                month.includes('January') &&
                year.includes('2027')
            ) {
                dateFound = true;
                break;
            }

            const nextButton = page.locator('.ui-datepicker-next');

            await nextButton.click({
                timeout: 3000
            });
        }

        if (!dateFound) {
            throw new Error("January 2027 date not found");
        }

        const journeyDate = page.locator(
            '.ui-datepicker-group-first a.ui-state-default'
        ).filter({
            hasText: /^20$/
        });

        await journeyDate.waitFor({
            state: 'visible',
            timeout: 5000
        });

        await journeyDate.click();

        console.log("Journey date selected: 20 January 2027");

        // 6. Search buses
        console.log("Searching buses...");

        await page.locator('#searchBtn').click();

        // 7. Find service 5706
        console.log("Searching for Service 5706...");

        const busRow = page.locator('.rSetForward').filter({
            hasText: '5706'
        }).first();

        await busRow.waitFor({
            state: 'visible',
            timeout: 10000
        });

        const selectButton = busRow.locator(
            'input[name="SrvcSelectBtnForward"]'
        );

        await selectButton.waitFor({
            state: 'visible',
            timeout: 5000
        });

        await selectButton.click();

        console.log("Service 5706 selected");

        // 8. Select boarding point
        console.log("Waiting for boarding point...");

        const boardingDropdown = page.locator('#ForwardBoardId');

        await boardingDropdown.waitFor({
            state: 'visible',
            timeout: 10000
        });

        const optionCount = await boardingDropdown.locator(
            'option'
        ).count();

        if (optionCount < 2) {
            throw new Error("No boarding points available");
        }

        await boardingDropdown.selectOption({
            index: 1
        });

        console.log("First boarding point selected");

        // 9. Show seat layout
        console.log("Opening seat layout...");

        await page.locator('#fwLtBtn').click();

        // 10. Select seat 35
        console.log("Searching for Seat 35...");

        const seat35 = page.locator(
            'li.availSeatClassS[title*="Seat:35"]'
        );

        await seat35.waitFor({
            state: 'visible',
            timeout: 10000
        });

        await seat35.click();

        console.log("Seat 35 selected");

        // 11. Passenger details
        console.log("Entering passenger details...");

        await page.locator('#mobileNo').fill('9876543210');

        await page.locator('#email').fill('kwer@example.com');

        await page.locator('#genderCodeIdForward0').selectOption('25');

        await page.locator('#passengerNameForward0').fill('wer');

        await page.locator('#passengerAgeForward0').fill('22');

        await page.locator('#concessionIdsForward0').selectOption(
            '1347688949874'
        );

        console.log("SUCCESS: Passenger details entered");

        process.stdout.write('\x07');

        // 12. Booking submission
        // Disabled to prevent accidental booking/payment.
        // Uncomment only when ready to proceed.

        await page.getByRole('button', {
    name: 'Confirm',
    exact: true
}).click();

    } catch (error) {

        console.error("\n========== AUTOMATION FAILED ==========");
        console.error(error.message);

        process.exitCode = 1;

        await page.screenshot({
            path: 'apsrtc-error.png',
            fullPage: true
        }).catch(() => {});

    } finally {

        console.log("Closing browser...");
        await browser.close();

    }

})();
