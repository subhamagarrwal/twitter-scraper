const {chromium} = require('playwright');
const fs = require('fs');
const path = require('path');

const StorageState = path.join(__dirname, '../data/storageState.json');

let browser;
let context;

async function initBrowser() {
   browser = await chromium.launch({ headless: false, slowMo: 50 });

   const context = await browser.newContext({
    storageState: StorageState
   });

   return {browser, context};
}

async function getAuthenticatedPage() {
    if(!context)
        throw new Error('Browser context is not initialized. Call initBrowser() first.');

    const page = await context.newPage();
    return page;
}
//data-testid="SideNav_AccountSwitcher_Button"
async function verifyLoggedIn(page){
    await page.goto('https://www.x.com/home',
        {
            waitUntil: 'documentloaded',
            timeout: 30000
        }
    );
//data-testid="SideNav_AccountSwitcher_Button"
    const currentUrl = page.url();

    if(currentUrl.includes('login')) {
        throw new Error('User not logged in.');
    }

    const profileLink = await page.locator('[data-testid="SideNav_AccountSwitcher_Button"]').count();
    if(profileLink === 0) {
        throw new Error('User not logged in. Profile link not found.');
    }
    console.log('User is logged in.');
    return true;
}

async function closeBrowser() {
    if (browser) {
        await browser.close();
    }   
}

module.exports = {
    initBrowser,
    getAuthenticatedPage,
    verifyLoggedIn,
    closeBrowser
};