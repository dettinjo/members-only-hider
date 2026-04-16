let userSettings = {
    master: true,
    home: true,
    subs: true,
    channel: true,
    search: true,
    sidebar: true,
    playlists: true,
    explore: true
};

// Synchronously fetch cached settings to beat race conditions on page load
try {
    const cached = window.localStorage.getItem('NANO_BANANA_SETTINGS');
    if (cached) userSettings = Object.assign(userSettings, JSON.parse(cached));
} catch (e) {}

window.addEventListener("message", (event) => {
    if (event.source !== window || event.data.type !== "NANO_BANANA_SETTINGS") return;
    if (event.data.settings) {
        userSettings = event.data.settings;
        try {
            window.localStorage.setItem('NANO_BANANA_SETTINGS', JSON.stringify(userSettings));
        } catch (e) {}
    }
}, false);

// Evaluate window.location to determine if we should scrub here
function shouldScrubCurrentLocation() {
    if (!userSettings.master) return false;
    
    const pathname = window.location.pathname;
    
    // Exact home
    if (pathname === '/' || pathname === '') return userSettings.home;
    
    // Subs
    if (pathname.startsWith('/feed/subscriptions')) return userSettings.subs;
    
    // Channel pages
    if (pathname.startsWith('/@') || pathname.startsWith('/c/') || pathname.startsWith('/channel/') || pathname.startsWith('/user/')) return userSettings.channel;
    
    // Search
    if (pathname.startsWith('/results')) return userSettings.search;
    
    // Sidebar / watch
    if (pathname.startsWith('/watch')) return userSettings.sidebar;
    
    // Playlists
    if (pathname.startsWith('/playlist')) return userSettings.playlists;
    
    // Explore / Trending / Gaming
    if (pathname.startsWith('/feed/explore') || pathname.startsWith('/feed/trending') || pathname.startsWith('/gaming')) return userSettings.explore;

    // Safety fallback: if it's an unrecognized route but master is running, act cautiously and scrub it
    return true; 
}

// Highly optimized recursive JSON scrubber
function scrubMembers(obj) {
    if (!shouldScrubCurrentLocation() || !obj || typeof obj !== 'object') return;
    
    if (Array.isArray(obj)) {
        for (let i = obj.length - 1; i >= 0; i--) {
            let item = obj[i];
            if (item && typeof item === 'object') {
                // If it's a known video node renderer
                const isVideoContainer = item.richItemRenderer || item.videoRenderer || item.gridVideoRenderer || item.compactVideoRenderer || item.playlistVideoRenderer || item.richGridMedia;
                if (isVideoContainer) {
                    const str = JSON.stringify(item);
                    // Match the underlying non-localized API badge styles
                    if (str.includes('"BADGE_STYLE_TYPE_MEMBERS_ONLY"') || str.includes('"iconType":"MEMBERS_ONLY"')) {
                        obj.splice(i, 1);
                        continue; // Scrubbed! Don't traverse deeper
                    }
                }
                scrubMembers(item);
            }
        }
    } else {
        for (let key in obj) {
            scrubMembers(obj[key]);
        }
    }
}

// 1. Intercept ytInitialData
let originalYtInitialData = window.ytInitialData;
Object.defineProperty(window, 'ytInitialData', {
    get: function() {
        return originalYtInitialData;
    },
    set: function(newValue) {
        if (newValue) {
            scrubMembers(newValue);
        }
        originalYtInitialData = newValue;
    },
    configurable: true
});

// 2. Intercept fetch Responses cleanly by patching Response.prototype
// This ensures that Response metadata (.url, .status, .type etc.) are perfectly preserved.
const originalResponseJson = Response.prototype.json;
Response.prototype.json = async function() {
    const data = await originalResponseJson.call(this);
    if (this.url && (this.url.includes('/youtubei/v1/browse') || this.url.includes('/youtubei/v1/next') || this.url.includes('/youtubei/v1/search'))) {
        scrubMembers(data);
    }
    return data;
};

const originalResponseText = Response.prototype.text;
Response.prototype.text = async function() {
    let text = await originalResponseText.call(this);
    if (this.url && (this.url.includes('/youtubei/v1/browse') || this.url.includes('/youtubei/v1/next') || this.url.includes('/youtubei/v1/search'))) {
        try {
            const data = JSON.parse(text);
            scrubMembers(data);
            text = JSON.stringify(data);
        } catch (e) {}
    }
    return text;
};

// 3. Intercept XMLHttpRequest
const originalXhrOpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function(method, url) {
    this._interceptUrl = typeof url === 'string' ? url : (url ? url.href : '');
    return originalXhrOpen.apply(this, arguments);
};

const originalXhrResponseText = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'responseText');
if (originalXhrResponseText) {
    Object.defineProperty(XMLHttpRequest.prototype, 'responseText', {
        get: function() {
            if (this._scrubbedText !== undefined) return this._scrubbedText;
            
            let text = originalXhrResponseText.get.call(this);
            if (this._interceptUrl && (this._interceptUrl.includes('/youtubei/v1/browse') || this._interceptUrl.includes('/youtubei/v1/next') || this._interceptUrl.includes('/youtubei/v1/search'))) {
                try {
                    const data = JSON.parse(text);
                    scrubMembers(data);
                    text = JSON.stringify(data);
                    this._scrubbedText = text; // Cache to prevent repetitive expensive parsing
                } catch (e) {}
            }
            return text;
        },
        configurable: true
    });
}

const originalXhrResponse = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'response');
if (originalXhrResponse) {
    Object.defineProperty(XMLHttpRequest.prototype, 'response', {
        get: function() {
            if (this._scrubbedResponse !== undefined) return this._scrubbedResponse;

            let res = originalXhrResponse.get.call(this);
            if (this._interceptUrl && (this._interceptUrl.includes('/youtubei/v1/browse') || this._interceptUrl.includes('/youtubei/v1/next') || this._interceptUrl.includes('/youtubei/v1/search'))) {
                if (this.responseType === '' || this.responseType === 'text') {
                    if (typeof res === 'string') {
                        try {
                            const data = JSON.parse(res);
                            scrubMembers(data);
                            res = JSON.stringify(data);
                            this._scrubbedResponse = res;
                        } catch (e) {}
                    }
                } else if (this.responseType === 'json') {
                    if (res && typeof res === 'object') {
                        scrubMembers(res);
                        this._scrubbedResponse = res;
                    }
                }
            }
            return res;
        },
        configurable: true
    });
}
