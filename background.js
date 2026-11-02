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

        console.log("startTime = ", startTime);
        console.log("now = ", now);
        console.log("seconds = ", seconds);

        data[day] = data[day] || {};
        data[day][url] = (data[day][url] || 0) + seconds;
    }

    await browser.storage.local.set({ startTime: now })
    await browser.storage.local.set({ data })
}

async function handleOnUpdated(tabId, changeInfo, tabInfo) {
    console.log(`Updated tab: ${tabId}`);
    console.log("changeInfo: ", changeInfo);
    console.log("tabInfo: ", tabInfo);
    console.log("tabInfo.url: ", tabInfo.url);

    // pb je crois: on update, mais on change le temps avec le nouveau url ?
    await countTimeUrl(tabInfo.url);

    // TODO: change oldTab[tabId]
    // verif les états du code
    // error handling

}

async function handleOnActivated(activeInfo) {
    console.log(`Active tab: ${activeInfo.tabId}`);

    // oldTab = { tabId: url }
    const { oldTab } = await browser.storage.local.get("oldTab");

    // get url of old tab
    if (oldTab) {
        const url = oldTab[activeInfo.tabId];
        countTimeUrl(url);
    }


    await browser.storage.local.set({ oldTab })
}

// listeners
browser.tabs.onUpdated.addListener(handleOnUpdated);
browser.tabs.onActivated.addListener(handleOnActivated);