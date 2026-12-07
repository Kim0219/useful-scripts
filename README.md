# Daily Scripts

A small collection of scripts I use day to day.

## Scripts

### 1. ihg-army-hotels-watcher.user.js

A Tampermonkey userscript that watches an IHG Army Hotels search results page for open rooms. It reloads the page every 150 seconds and checks for the "no available rooms" message. When that message disappears, it plays a sound, sends a desktop notification, marks the tab title with 🔔, and stops reloading so the open room stays on screen.

**How to use**

1. Install the Tampermonkey extension in Chrome.
2. In Tampermonkey, create a new script and paste in the file contents, or use Dashboard > Utilities > Import from file.
3. Search for your installation and dates on IHG Army Hotels and leave the results page open.
4. Allow notifications when Chrome asks.

**Notes**

1. The sound may be blocked by Chrome's autoplay rules, so the desktop notification is the reliable alert. Make sure Chrome notifications are enabled in macOS System Settings.
2. After an alert, that tab stops auto reloading. Open a new tab to start watching again.
3. A failed page load or a captcha page can also trigger an alert, so always check the page.
4. Keep the reload interval at 60 seconds or more to avoid IHG's anti bot protection.
