document.addEventListener('DOMContentLoaded', () => {
    const defaultSettings = {
        master: true,
        home: true,
        subs: true,
        channel: true,
        search: true,
        sidebar: true,
        playlists: true,
        explore: true
    };

    // Grab all DOM elements
    const inputs = {
        master: document.getElementById('toggle_master'),
        home: document.getElementById('toggle_home'),
        subs: document.getElementById('toggle_subs'),
        channel: document.getElementById('toggle_channel'),
        search: document.getElementById('toggle_search'),
        sidebar: document.getElementById('toggle_sidebar'),
        playlists: document.getElementById('toggle_playlists'),
        explore: document.getElementById('toggle_explore')
    };
    
    const subContainer = document.getElementById('sub_settings');
    const reloadHint = document.getElementById('reload_hint');
    const reloadBtn = document.getElementById('reload_btn');

    function updateSubContainerState(isMasterEnabled) {
        if (isMasterEnabled) {
            subContainer.classList.remove('disabled');
        } else {
            subContainer.classList.add('disabled');
        }
    }

    // Load initial settings
    chrome.storage.local.get(['extensionSettings'], (result) => {
        const settings = result.extensionSettings || defaultSettings;
        
        for (const [key, element] of Object.entries(inputs)) {
            element.checked = settings[key] !== false; // Default true if missing
        }
        
        updateSubContainerState(inputs.master.checked);
    });

    // Handle change events globally
    document.body.addEventListener('change', (e) => {
        if (e.target.tagName !== 'INPUT') return;
        
        if (e.target === inputs.master) {
             updateSubContainerState(e.target.checked);
        }

        // Save entire object
        const newSettings = {
            master: inputs.master.checked,
            home: inputs.home.checked,
            subs: inputs.subs.checked,
            channel: inputs.channel.checked,
            search: inputs.search.checked,
            sidebar: inputs.sidebar.checked,
            playlists: inputs.playlists.checked,
            explore: inputs.explore.checked
        };
        chrome.storage.local.set({ extensionSettings: newSettings });
        
        // Show the reload hint only if on YouTube
        chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
            if (tabs[0] && tabs[0].url && tabs[0].url.includes("youtube.com")) {
                reloadHint.classList.add('visible');
            }
        });
    });

    // Provide quick reload mechanism
    reloadBtn.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
            if (tabs[0] && tabs[0].url && tabs[0].url.includes("youtube.com")) {
                chrome.tabs.reload(tabs[0].id);
                window.close(); // Automatically close popup after clicking
            }
        });
    });
});
