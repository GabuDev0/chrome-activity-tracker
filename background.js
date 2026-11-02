console.log("chrome-activity-tracker: started")

async function addTime(data) {
    
}

async function handleOnUpdated(tabId, changeInfo, tabInfo) {
    console.log(`Updated tab: ${tabId}`);
    console.log("changeInfo: ", changeInfo);
    console.log("tabInfo: ", tabInfo);
    console.log("tabInfo.url: ", tabInfo.url);

    const jour = new Date().toISOString().slice(0, 10); // "2026-11-02"
    const url = tabInfo.url;
    const { data = {} } = await browser.storage.local.get("data")
    const { startTime } = await browser.storage.local.get("startTime");
    const now = Date.now();
    
    if (startTime) {
        const seconds = Math.round((now - startTime)/1000);

        console.log("startTime = ", startTime);
        console.log("now = ", now);
        console.log("seconds = ", seconds);

        data[jour] = data[jour] || {};
        data[jour][url] = (data[jour][url] || 0) + seconds;
    }

    await browser.storage.local.set({ startTime: now })
    await browser.storage.local.set({ data })
}

function handleOnActivated(activeInfo) {
    console.log(`Active tab: ${activeInfo.tabId}`);

    // ...
}

// listeners
browser.tabs.onUpdated.addListener(handleOnUpdated);
browser.tabs.onActivated.addListener(handleOnActivated);