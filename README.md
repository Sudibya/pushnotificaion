# OneSignal Web Push Notification Test App

A simple web application to test OneSignal web push notifications.

## Features

- Subscribe/Unsubscribe to push notifications
- View notification permission status
- Display user ID and push token
- Activity log for tracking events
- Clean and responsive UI

## Prerequisites

1. A OneSignal account (free at [onesignal.com](https://onesignal.com))
2. A web server to serve the files (required for service workers)
3. Modern web browser with notification support

## Setup Instructions

### 1. Create OneSignal App

1. Go to [OneSignal](https://onesignal.com) and create an account
2. Click "New App/Website"
3. Select "Web Push" as the platform
4. Follow the setup wizard:
   - Choose "Typical Site" configuration
   - Enter your site URL (or use localhost for testing)
   - Complete the setup

### 2. Get Your App ID

1. Go to Settings → Keys & IDs in your OneSignal dashboard
2. Copy your **OneSignal App ID**

### 3. Configure the Application

Open `app.js` and replace the App ID:

```javascript
const ONESIGNAL_APP_ID = 'YOUR_APP_ID'; // Replace with your actual App ID
```

### 4. Run the Application

#### Option 1: Using Python (Recommended for local testing)

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Then open: `http://localhost:8000`

#### Option 2: Using Node.js http-server

```bash
# Install http-server globally
npm install -g http-server

# Run the server
http-server -p 8000
```

Then open: `http://localhost:8000`

#### Option 3: Using PHP

```bash
php -S localhost:8000
```

Then open: `http://localhost:8000`

#### Option 4: Using VS Code Live Server Extension

1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## Usage

### Subscribe to Notifications

1. Click the "Subscribe to Notifications" button
2. Accept the browser's permission prompt
3. You should see your User ID and Push Token appear

### Unsubscribe from Notifications

1. Click the "Unsubscribe" button to opt-out
2. Your subscription status will update

### Send Test Notification

#### Method 1: Using OneSignal Dashboard

1. Go to your OneSignal dashboard
2. Navigate to "Messages" → "New Push"
3. Select "Send to Test Device"
4. Enter your User ID (visible in the app)
5. Compose and send your message

#### Method 2: Using OneSignal REST API

```bash
curl -X POST https://onesignal.com/api/v1/notifications \
  -H "Content-Type: application/json" \
  -H "Authorization: Basic YOUR_REST_API_KEY" \
  -d '{
    "app_id": "YOUR_APP_ID",
    "include_player_ids": ["YOUR_USER_ID"],
    "contents": {"en": "Hello from OneSignal!"},
    "headings": {"en": "Test Notification"}
  }'
```

Replace:
- `YOUR_REST_API_KEY`: Found in Settings → Keys & IDs
- `YOUR_APP_ID`: Your OneSignal App ID
- `YOUR_USER_ID`: The User ID shown in the app

## File Structure

```
web_push_notifications/
├── index.html              # Main HTML file
├── styles.css              # Styling
├── app.js                  # JavaScript with OneSignal integration
├── OneSignalSDKWorker.js   # Service worker for OneSignal
└── README.md               # This file
```

## Troubleshooting

### Notifications Not Working

1. **Check browser permissions**: Make sure notifications aren't blocked in browser settings
2. **Verify App ID**: Ensure you've replaced `YOUR_APP_ID` in `app.js`
3. **Use HTTPS or localhost**: Service workers only work on HTTPS or localhost
4. **Check console**: Open browser DevTools (F12) and check for errors

### Service Worker Issues

1. Clear service workers in DevTools → Application → Service Workers
2. Hard refresh the page (Ctrl+Shift+R or Cmd+Shift+R)
3. Check that `OneSignalSDKWorker.js` is in the root directory

### Permission Already Denied

If you accidentally denied permission:

**Chrome/Edge:**
1. Click the lock icon in the address bar
2. Find Notifications and reset to "Ask"

**Firefox:**
1. Click the lock icon
2. Go to Permissions → Notifications
3. Remove the current setting

**Safari:**
1. Safari → Settings → Websites → Notifications
2. Remove the current setting for localhost

## Browser Support

- Chrome/Edge: ✓ Full support
- Firefox: ✓ Full support
- Safari: ✓ Full support (macOS/iOS 16.4+)
- Opera: ✓ Full support

## Security Notes

- Always use HTTPS in production
- Never expose your REST API key in client-side code
- Use appropriate CORS settings for your domain
- Regularly review notification permissions

## Additional Resources

- [OneSignal Documentation](https://documentation.onesignal.com/docs)
- [OneSignal Web SDK Reference](https://documentation.onesignal.com/docs/web-sdk-reference)
- [Web Push Notifications Guide](https://documentation.onesignal.com/docs/web-push-quickstart)

## License

This is a test application for educational purposes.

## Support

For OneSignal-specific issues, visit:
- [OneSignal Support](https://onesignal.com/support)
- [OneSignal Community](https://community.onesignal.com/)
