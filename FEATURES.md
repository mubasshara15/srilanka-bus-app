# SLBus Advanced Features

This document describes the three new advanced features added to the SLBus application.

## 1. Enhanced Favorites System 🤍

### Overview
The favorites system allows logged-in users to save their frequently used bus routes for quick access.

### Features
- **Save Routes**: Click the heart icon (🤍) on any route or bus schedule to save it
- **View Saved Routes**: Access all saved routes on the Favorites page (`/pages/favorites.html`)
- **Quick Access**: View saved routes organized with route details, distance, and save date
- **Offline Access**: Saved routes are cached locally and accessible even when offline

### Usage
1. Login to your SLBus account
2. Browse routes or search for buses
3. Click the heart icon (🤍) or "Save Route" button to add to favorites
4. Visit the Favorites page to view all your saved routes
5. Click "View" to search timetables for that route
6. Click "Remove" to delete from favorites

### Technical Details
- **Backend API**: `/api/favorites` endpoints (GET, POST, DELETE)
- **Storage**: Favorites are stored in the database and cached in localStorage
- **Cache Key**: `slbus_favorites_cache`

---

## 2. Offline Mode 📶

### Overview
The application supports offline functionality using Service Workers, allowing users to continue browsing previously loaded content when internet connection is unavailable.

### Features
- **Service Worker**: Automatically caches app shell and static assets
- **Network Status Indicator**: Shows online/offline status at the top of the page
- **Graceful Degradation**: API calls fail gracefully when offline
- **Data Caching**: Recent searches and routes are cached for offline viewing
- **Automatic Sync**: When reconnecting, the app attempts to sync cached data

### How It Works

#### Online Mode
- All API calls work normally
- Responses are cached automatically
- New data is fetched from the server

#### Offline Mode
- Cached data (routes, timetables, favorites) is displayed
- API calls fail gracefully with offline message
- Status bar shows "Offline - Viewing cached data"

### Cache Strategy
- **Cache-First**: Static assets (HTML, CSS, JS) are served from cache first
- **Network-First**: API data attempts network call, falls back to cache
- **Cache Expiry**: Timetable data expires after 1 hour; routes expire after 1 hour

### Technical Details
- **Service Worker File**: `/sw.js`
- **Offline Manager**: `/js/offline.js`
- **Cache Manifest**: Automatically manages `slbus-v1` cache
- **Storage Keys**:
  - `slbus_favorites_cache`: Favorite routes
  - `slbus_timetables_cache_*`: Timetable search results
  - `slbus_routes_cache`: Route listings

### User Benefits
✅ Continue browsing saved routes  
✅ View previously searched timetables  
✅ Access favorites offline  
✅ Reduced data usage when connection is limited  
✅ Seamless experience when connection drops temporarily

---

## 3. Bus Departure Alerts 🔔

### Overview
The alert system notifies users when their selected buses are leaving soon, helping them plan their journey and not miss departures.

### Features
- **Smart Alerts**: Get notified when a bus is departing within a customizable time window
- **Multiple Notifications**:
  - Browser notification (if permission granted)
  - In-app toast notification
  - Optional sound alert
- **Customizable Settings**:
  - Alert time (5-120 minutes before departure)
  - Sound on/off
  - Enable/disable all alerts
- **Alert History**: View and manage all active alerts
- **Persistent Storage**: Alerts are saved and restored on page reload

### How to Use

#### Setting an Alert
1. Browse bus timetables (either search page or route details)
2. Click the **"🔊 Alert Me"** button next to the desired bus
3. Button changes to **"🔔 Alerted"** (green/active state)
4. You'll receive notifications when the bus is leaving soon

#### Removing an Alert
- Click the **"🔔 Alerted"** button again to remove the alert

#### Customizing Preferences
- Settings are accessible through the alerts system
- Adjust alert timing (when to notify before departure)
- Toggle sound notifications on/off

### Notification Types

#### Browser Notification
- Displayed as a system notification when enabled
- Requires permission to be granted
- Shows bus number, time, route, and minutes until departure

#### Toast Notification
- In-app notification that appears on screen
- Format: "🚌 Bus [NUMBER] leaving in ~[MINUTES] minutes! [FROM] → [TO]"
- Auto-dismisses after 5 seconds

#### Sound Alert
- Simple beep sound using Web Audio API
- Optional and can be toggled on/off
- Non-intrusive, single tone

### Technical Details
- **Alert Manager**: `/js/alerts.js`
- **Check Interval**: Every 60 seconds (1 minute)
- **Alert Window**: 5-120 minutes (customizable)
- **Storage Keys**:
  - `slbus_alert_preferences`: User preferences
  - `slbus_active_alerts`: Currently active alerts
- **Data Stored per Alert**:
  - Timetable ID
  - Route ID
  - Bus number
  - Departure time
  - Locations (from/to)
  - Notification status

### How Alerts Work

1. **User Sets Alert**: Clicks alert button on a bus schedule
2. **Alert Stored**: Alert is saved to localStorage with all details
3. **Background Processing**: System checks alerts every minute
4. **Trigger Condition**: When current time + alert preference = departure time range
5. **Notification Sent**: Browser notification, toast, and optional sound
6. **Alert Marked**: Marked as notified to prevent duplicates
7. **Cleanup**: Past arrival times are automatically removed

### Algorithm
```
Current Time = 14:20
Departure Time = 14:45
Alert Preference = 30 minutes

Alert Trigger = 14:15 (30 minutes before departure)

If Current Time >= 14:15 AND Current Time <= 14:45
  AND Alert Not Yet Notified
  Then: Send Notification
```

### Browser Compatibility
- Chrome/Edge: Full support (notifications + sound)
- Firefox: Full support (notifications + sound)
- Safari: Sound may be limited, notifications work
- Mobile Browsers: Full support for in-app notifications

### User Preferences
```javascript
{
  enabled: true,           // Master on/off switch
  alertMinutes: 30,        // Alert 30 minutes before
  routes: [],              // Route IDs to alert for (optional)
  sound: true              // Play sound on alert
}
```

---

## Integration Points

### Frontend Pages
- **index.html**: Offline support and alerts initialized
- **pages/timetable.html**: Alert buttons on each bus, offline cache support
- **pages/route-detail.html**: Alert buttons with route information
- **pages/routes.html**: Offline-cached route listing
- **pages/favorites.html**: Offline access to saved routes
- **css/style.css**: Styling for status bars, alert buttons, preferences

### Backend
- **Existing APIs**: No changes required; offline mode handles fallbacks
- **Favorites API**: Already implemented and working
- **Timetable API**: Already enhanced with fare calculation

### Service Worker
- Location: `/sw.js`
- Scope: Application-wide
- Handles offline scenarios gracefully

---

## Local Storage Structure

```
localStorage:
├── sl_bus_token              // Auth token
├── sl_bus_user               // User info
├── sl_bus_theme              // Dark/Light mode
├── sl_bus_favorites_cache    // Cached favorites
├── sl_bus_routes_cache       // Cached routes
├── slbus_timetables_cache_*  // Cached timetables
├── slbus_alert_preferences   // Alert settings
└── slbus_active_alerts       // Current alerts

Total storage use: ~200KB typical (expandable based on cache)
```

---

## Testing Recommendations

### Test Offline Mode
1. Go online and browse routes
2. Disconnect internet or use browser DevTools to simulate offline
3. Verify cached data is accessible
4. Verify status bar shows offline indicator

### Test Alerts
1. Set alert for a bus departing in 30 minutes
2. Wait and verify notification appears
3. Grant browser notification permission
4. Verify system notification appears
5. Customize alert preferences
6. Test sound on/off toggle

### Test Favorites
1. Login to account
2. Save multiple routes
3. Visit Favorites page
4. Go offline and verify favorites still accessible
5. Logout and verify favorites require login

---

## Future Enhancements
- Push notifications for web app
- Silent mode based on user schedule
- Recurring alerts for daily routes
- Alert history and analytics
- Smart alerts based on location
- Integration with calendar apps

---

## Support & Troubleshooting

### Alerts not working?
- Check if permission was granted for notifications
- Disable other notification blockers
- Verify the departure time is in the future
- Check browser console for errors

### Offline mode issues?
- Clear service worker cache: `Application → Service Workers → Unregister`
- Clear site data: `Application → Clear Storage → Clear All`
- Check browser allows service workers for localhost

### Favorites not saving?
- Verify you're logged in
- Check localStorage available quota
- Try clearing old browser cache
- Verify no privacy/incognito mode issues

---

**Last Updated**: April 2026  
**Features Added By**: SLBus Development Team
