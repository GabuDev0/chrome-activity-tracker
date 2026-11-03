console.log("chrome-activity-tracker: started")

async function countTimeUrl(url) {
    const day = new Date().toISOString().slice(0, 10); // "2026-11-02"

    // data = { day: url }
    const { data = {} } = await browser.storage.local.get("data")
    // startTime = { startTime }
    const { startTime } = await browser.storage.local.get("startTime");
    const now = Date.now();
    
    if (startTime) {
        const seconds = Math.round((now - startTime)/1000);

        //console.log("startTime = ", startTime);
        //console.log("now = ", now);
        console.log("seconds = ", seconds);

        data[day] = data[day] || {};
        data[day][url] = (data[day][url] || 0) + seconds;
    }

    await browser.storage.local.set({ startTime: now })
    await browser.storage.local.set({ data })
}

async function handleOnUpdated(tabId, changeInfo, tabInfo) {
    // console.log("tabInfo.url: ", tabInfo.url);

    // oldTab = { tabId: url }
    const { oldTab = {} } = await browser.storage.local.get("oldTab"); // change name ?

    const oldUrl = oldTab[tabId];

    if (oldUrl) {
        console.log("handleOnUpdated: oldUrl= ", oldUrl);
        console.log("handleOnUpdated: newUrl= ", tabInfo.url);
        await countTimeUrl(oldUrl);
    }

    oldTab[tabId] = tabInfo.url;
    await browser.storage.local.set({ oldTab })

    // TODO: error handling

}

async function handleOnActivated(activeInfo) {
    console.log(`Active tab: ${activeInfo.tabId}`);

    const { oldTabId } = await browser.storage.local.get("oldTabId");
    console.log("oldTabId, ", oldTabId);

    if (oldTabId) {
        console.log(`Previous tab: ${oldTabId}`);
        const { oldTab = {} } = await browser.storage.local.get("oldTab"); // change name ?
        const oldUrl = oldTab[oldTabId];
        if (oldUrl) {
            console.log("handleOnActivated: oldUrl= ", oldUrl);
            await countTimeUrl(oldUrl);
        }
    }

    await browser.storage.local.set({ oldTabId: activeInfo.tabId })
    
}

// listeners
browser.tabs.onUpdated.addListener(handleOnUpdated);
browser.tabs.onActivated.addListener(handleOnActivated);