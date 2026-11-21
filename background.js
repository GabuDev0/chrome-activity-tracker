console.log("chrome-activity-tracker: started")

function getHostname(url) {    
    try {
        const u = new URL(url);

        // removes chrome://...
        if (u.protocol == "https:" || u.protocol == "http:") {
            return u.host;
        }
    } catch {
        console.log("getHostname: invalid url");
        return null;
    }
}

async function startSession(hostname) {
    // Starts counting the spent time on hostname
    console.log("session started")
    // session = [hostname, startTime]
    const { session = [hostname, Date.now()] } = await browser.storage.local.get("session")
    session[0] = hostname
    session[1] = Date.now()

    await browser.storage.local.set({ session })
}


async function endSession() {
    // Stops the counter on hostname

    const day = new Date().toISOString().slice(0, 10); // "2026-11-02"

    // data = { day: { url: seconds } }
    const { data = {} } = await browser.storage.local.get("data")
    const { session } = await browser.storage.local.get("session")

    const now = Date.now();
    
    if (session) {
        const hostname = session[0]
        const startTime = session[1]
        if (hostname != '' ) {
            const seconds = Math.round((now - startTime)/1000);

            console.log("seconds = ", seconds, " for hostname: ", hostname);

            data[day] = data[day] || {};
            data[day][hostname] = (data[day][hostname] || 0) + seconds;
        }
        else {
            console.log("error: tried to end session but no session is active")
        }
    }
    const resetSession = ['', 0]
    await browser.storage.local.set({ data })
    await browser.storage.local.set({ session: resetSession })
}

async function handleOnUpdated(tabId, changeInfo, tabInfo) { // TODO: bug: se lance quand même si un onglet s'actualise en étant inactif
    const hostname = getHostname(tabInfo.url);
    await endSession()
    if (hostname) {
        await startSession(hostname);
    }
}

async function handleOnActivated(activeInfo) {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    const hostname = getHostname(tab.url);
    await endSession()
    if (hostname) {
        await startSession(hostname);
    }    
}

async function handleOnFocusChanged(windowId) {
    // if the browser is not focused
    if (windowId == -1) {
        await endSession()
        // TODO: store currentUrl to restart session with currentUrl when window is focused again
        console.log("window unfocused")
    }
    else {
        console.log("window focused")
    }
}

// listeners
browser.tabs.onUpdated.addListener(handleOnUpdated);
browser.tabs.onActivated.addListener(handleOnActivated);
browser.windows.onFocusChanged.addListener(handleOnFocusChanged)