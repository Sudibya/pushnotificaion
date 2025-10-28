// OneSignal Configuration
// IMPORTANT: Replace 'YOUR_APP_ID' with your actual OneSignal App ID
const ONESIGNAL_APP_ID = 'YOUR_APP_ID';

// OneSignal REST API Key for sending test notifications
// Get from: OneSignal Dashboard → Settings → Keys & IDs
const ONESIGNAL_REST_API_KEY = 'YOUR_REST_API_KEY';

// DOM Elements
const notificationStatus = document.getElementById('notificationStatus');
const userId = document.getElementById('userId');
const pushToken = document.getElementById('pushToken');
const logContainer = document.getElementById('logContainer');
const subscribeBtn = document.getElementById('subscribeBtn');
const unsubscribeBtn = document.getElementById('unsubscribeBtn');
const sendTestBtn = document.getElementById('sendTestBtn');
const browserTestBtn = document.getElementById('browserTestBtn');

// Initialize OneSignal
window.OneSignalDeferred = window.OneSignalDeferred || [];

OneSignalDeferred.push(async function(OneSignal) {
    try {
        // Initialize OneSignal with your App ID
        await OneSignal.init({
            appId: ONESIGNAL_APP_ID,
            allowLocalhostAsSecureOrigin: true, // Enable for local testing
            notifyButton: {
                enable: false, // We're using custom buttons
            },
            // Customize notification prompting
            promptOptions: {
                slidedown: {
                    enabled: false, // We'll prompt manually
                }
            }
        });

        addLog('OneSignal initialized successfully', 'success');
        
        // Diagnostic: Log subscription details
        const isSubscribed = await OneSignal.User.PushSubscription.optedIn;
        const oneSignalId = await OneSignal.User.PushSubscription.id;
        const permission = await OneSignal.Notifications.permissionNative;
        
        addLog(`✓ Permission: ${permission}`, permission === 'granted' ? 'success' : 'error');
        addLog(`✓ Subscribed: ${isSubscribed}`, isSubscribed ? 'success' : 'error');
        if (oneSignalId) {
            addLog(`✓ User ID: ${oneSignalId}`, 'info');
            addLog('📋 Copy this User ID to send test notification', 'info');
        }
        
        // Test browser notification API directly
        if (permission === 'granted') {
            addLog('💡 Try clicking "Test Browser Notification" to verify your browser settings', 'info');
        }

        // Update UI with current status
        await updateNotificationStatus();

        // Set up event listeners
        OneSignal.Notifications.addEventListener('permissionChange', handlePermissionChange);
        OneSignal.User.PushSubscription.addEventListener('change', handleSubscriptionChange);
        
        // Listen for when notifications are received
        OneSignal.Notifications.addEventListener('click', (event) => {
            addLog('🔔 Notification clicked!', 'success');
            console.log('Notification clicked:', event);
        });
        
        OneSignal.Notifications.addEventListener('foregroundWillDisplay', (event) => {
            addLog('🔔 Notification received (will display)', 'success');
            console.log('Notification will display:', event);
        });

    } catch (error) {
        addLog(`Initialization error: ${error.message}`, 'error');
        console.error('OneSignal initialization error:', error);
    }
});

// Button Event Listeners
subscribeBtn.addEventListener('click', async () => {
    try {
        subscribeBtn.disabled = true;
        addLog('Requesting notification permission...', 'info');

        await OneSignal.Notifications.requestPermission();

        // Check if permission was granted
        const permission = await OneSignal.Notifications.permissionNative;

        if (permission === 'granted') {
            addLog('Successfully subscribed to notifications!', 'success');
            await updateNotificationStatus();
        } else {
            addLog('Notification permission denied', 'error');
        }

    } catch (error) {
        addLog(`Subscription error: ${error.message}`, 'error');
        console.error('Subscription error:', error);
    } finally {
        subscribeBtn.disabled = false;
    }
});

unsubscribeBtn.addEventListener('click', async () => {
    try {
        unsubscribeBtn.disabled = true;
        addLog('Unsubscribing from notifications...', 'info');

        await OneSignal.User.PushSubscription.optOut();

        addLog('Successfully unsubscribed from notifications', 'success');
        await updateNotificationStatus();

    } catch (error) {
        addLog(`Unsubscribe error: ${error.message}`, 'error');
        console.error('Unsubscribe error:', error);
    } finally {
        unsubscribeBtn.disabled = false;
    }
});

// Test browser notification API directly (without OneSignal)
browserTestBtn.addEventListener('click', async () => {
    try {
        const permission = await OneSignal.Notifications.permissionNative;
        
        if (permission !== 'granted') {
            addLog('❌ Permission not granted. Please subscribe first.', 'error');
            return;
        }
        
        addLog('🧪 Testing browser notification...', 'info');
        
        // Test with native browser API
        if ('Notification' in window && Notification.permission === 'granted') {
            const notification = new Notification('Test Notification', {
                body: 'This is a test from your browser! If you see this, your browser notifications are working! 🎉',
                icon: 'https://onesignal.com/images/logo.png'
            });
            
            notification.onclick = () => {
                addLog('✅ Browser test notification was clicked!', 'success');
                notification.close();
            };
            
            addLog('✅ Browser test notification sent! Check your notifications.', 'success');
        } else {
            addLog('❌ Browser Notification API not available', 'error');
        }
    } catch (error) {
        addLog(`❌ Error: ${error.message}`, 'error');
    }
});

sendTestBtn.addEventListener('click', async () => {
    try {
        sendTestBtn.disabled = true;

        // Check if user is subscribed
        const isSubscribed = await OneSignal.User.PushSubscription.optedIn;

        if (!isSubscribed) {
            addLog('Please subscribe to notifications first', 'error');
            return;
        }

        const userIdValue = await OneSignal.User.PushSubscription.id;

        if (!userIdValue) {
            addLog('No user ID available. Please subscribe first.', 'error');
            return;
        }

        // Check if REST API Key is configured
        if (ONESIGNAL_REST_API_KEY === 'YOUR_REST_API_KEY') {
            addLog('Test notification requires API key configuration', 'error');
            addLog('Get your API key from: OneSignal Dashboard → Settings → Keys & IDs', 'info');
            addLog(`Your User ID: ${userIdValue}`, 'info');
            addLog('Or use the Admin Panel (admin.html) to send notifications', 'info');
            return;
        }

        // Send test notification
        addLog('Sending test notification...', 'info');
        
        const response = await fetch('https://onesignal.com/api/v1/notifications', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Basic ${ONESIGNAL_REST_API_KEY}`
            },
            body: JSON.stringify({
                app_id: ONESIGNAL_APP_ID,
                include_player_ids: [userIdValue],
                contents: { 
                    en: 'This is a test notification! 🎉' 
                },
                headings: { 
                    en: 'Test from OneSignal' 
                }
            })
        });

        const data = await response.json();

        if (response.ok) {
            addLog('✅ Test notification sent successfully!', 'success');
            addLog('You should receive it in a few seconds', 'info');
        } else {
            addLog(`❌ Failed to send: ${data.errors?.[0] || JSON.stringify(data)}`, 'error');
        }

    } catch (error) {
        addLog(`Test notification error: ${error.message}`, 'error');
        console.error('Test notification error:', error);
    } finally {
        sendTestBtn.disabled = false;
    }
});

// Update notification status in UI
async function updateNotificationStatus() {
    try {
        // Get permission status
        const permission = await OneSignal.Notifications.permissionNative;

        // Update status badge
        notificationStatus.textContent = permission || 'Unknown';
        notificationStatus.className = `status-badge ${permission}`;

        // Get user ID
        const userIdValue = await OneSignal.User.PushSubscription.id;
        userId.textContent = userIdValue || 'Not subscribed';

        // Get push token
        const tokenValue = await OneSignal.User.PushSubscription.token;
        pushToken.textContent = tokenValue ? `${tokenValue.substring(0, 30)}...` : 'Not available';

        // Update button states
        const isSubscribed = await OneSignal.User.PushSubscription.optedIn;
        subscribeBtn.disabled = isSubscribed;
        unsubscribeBtn.disabled = !isSubscribed;
        sendTestBtn.disabled = !isSubscribed;

    } catch (error) {
        console.error('Error updating status:', error);
        addLog(`Status update error: ${error.message}`, 'error');
    }
}

// Handle permission changes
async function handlePermissionChange(change) {
    addLog(`Permission changed: ${change.to}`, 'info');
    await updateNotificationStatus();
}

// Handle subscription changes
async function handleSubscriptionChange(change) {
    addLog(`Subscription changed`, 'info');
    console.log('Subscription change:', change);
    await updateNotificationStatus();
}

// Add log entry to the activity log
function addLog(message, type = 'info') {
    const logEntry = document.createElement('p');
    logEntry.className = `log-entry ${type}`;

    const timestamp = new Date().toLocaleTimeString();
    logEntry.textContent = `[${timestamp}] ${message}`;

    // Clear initial message if it's the first log
    if (logContainer.children.length === 1 &&
        logContainer.children[0].textContent.includes('Ready to test')) {
        logContainer.innerHTML = '';
    }

    logContainer.appendChild(logEntry);

    // Auto-scroll to bottom
    logContainer.scrollTop = logContainer.scrollHeight;

    // Keep only last 50 entries
    while (logContainer.children.length > 50) {
        logContainer.removeChild(logContainer.firstChild);
    }
}

// Check for configuration
if (ONESIGNAL_APP_ID === 'YOUR_APP_ID') {
    addLog('WARNING: Please configure your OneSignal App ID in app.js', 'error');
    subscribeBtn.disabled = true;
}

// Log browser notification support
if (!('Notification' in window)) {
    addLog('This browser does not support notifications', 'error');
    subscribeBtn.disabled = true;
} else {
    addLog('Browser supports notifications', 'success');
}

// Log service worker support
if (!('serviceWorker' in navigator)) {
    addLog('This browser does not support service workers', 'error');
    subscribeBtn.disabled = true;
} else {
    addLog('Browser supports service workers', 'success');
}
