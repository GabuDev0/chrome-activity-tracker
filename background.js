console.log("chrome-activity-tracker: started")

function getHostname(url) {    
    try {
        const u = new URL(url);
        console.log(u);

        // removes chrome://...
        if (u.protocol == "https:" || u.protocol == "http:") {
            return u.host;
        }
    } catch {
        console.log("getHostname: invalid url");
        return null;
    }
}
async function countTimeUrl(url) {
    const day = new Date().toISOString().slice(0, 10); // "2026-11-02"

    // data = { day: { url: seconds } }
    const { data = {} } = await browser.storage.local.get("data")
    // startTime = { startTime }
    const { startTime } = await browser.storage.local.get("startTime");
    const now = Date.now();
    
    if (startTime) {
        const seconds = Math.round((now - startTime)/1000);

        console.log("seconds = ", seconds);

        data[day] = data[day] || {};
        data[day][url] = (data[day][url] || 0) + seconds;
    }

    await browser.storage.local.set({ startTime: now })
    await browser.storage.local.set({ data })
}

async function handleOnUpdated(tabId, changeInfo, tabInfo) { // bug: se lance quand même si un onglet s'actualise en étant inactif
    // tabsUrl = { tabId: url }
    const { tabsUrl = {} } = await browser.storage.local.get("tabsUrl"); // change name ?

    const oldUrl = tabsUrl[tabId];

    if (oldUrl) {
        console.log("handleOnUpdated: oldUrl= ", oldUrl);
        console.log("handleOnUpdated: newUrl= ", tabInfo.url);

        const hostname = getHostname(oldUrl);
        if (hostname) {
            await countTimeUrl(hostname);
        }
        
    }

    tabsUrl[tabId] = tabInfo.url;
    await browser.storage.local.set({ tabsUrl })

    // TODO: error handling

}

async function handleOnActivated(activeInfo) {
    console.log(`Active tab: ${activeInfo.tabId}`);

    const { oldTabId } = await browser.storage.local.get("oldTabId");
    console.log("oldTabId, ", oldTabId);

    if (oldTabId) {
        console.log(`Previous tab: ${oldTabId}`);
        const { tabsUrl = {} } = await browser.storage.local.get("tabsUrl"); // change name ?
        const oldUrl = tabsUrl[oldTabId];
        if (oldUrl) {
            console.log("handleOnActivated: oldUrl= ", oldUrl);

            const hostname = getHostname(oldUrl);
            if (hostname) {
                await countTimeUrl(hostname);
            }
        }
    }

    await browser.storage.local.set({ oldTabId: activeInfo.tabId })
    
}


// listeners
browser.tabs.onUpdated.addListener(handleOnUpdated);
browser.tabs.onActivated.addListener(handleOnActivated);
