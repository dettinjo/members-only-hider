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

// 2. Intercept window.fetch
const originalFetch = window.fetch;
window.fetch = async function(...args) {
    const response = await originalFetch.apply(this, args);
    
    // Only intercept youtube internal browse/next APIs
    const url = args[0];
    if (typeof url === 'string' && (url.includes('/youtubei/v1/browse') || url.includes('/youtubei/v1/next') || url.includes('/youtubei/v1/search'))) {
        try {
            const clone = response.clone();
            const data = await clone.json();
            scrubMembers(data);
            
            return new Response(JSON.stringify(data), {
                status: response.status,
                statusText: response.statusText,
                headers: response.headers
            });
        } catch (err) {
            console.error("Interceptor error:", err);
        }
    }
    
    return response;
};
