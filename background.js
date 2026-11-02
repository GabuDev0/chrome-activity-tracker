console.log("chrome-activity-tracker: started")

function handleOnUpdated(tabId, changeInfo, tabInfo) {
    console.log(`Updated tab: ${tabId}`)
    console.log("changeInfo: ", changeInfo)
    console.log("tabInfo: ", tabInfo)
}

function handleOnActivated(activeInfo) {
    console.log(`Active tab: ${activeInfo.tabId}`)
}

browser.tabs.onUpdated.addListener(handleOnUpdated);
browser.tabs.onActivated.addListener(handleOnActivated);