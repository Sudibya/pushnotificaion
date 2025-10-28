// Admin Panel Configuration
// IMPORTANT: Replace with your actual OneSignal credentials
const ONESIGNAL_APP_ID = 'YOUR_APP_ID';
const ONESIGNAL_REST_API_KEY = 'YOUR_REST_API_KEY'; // Get from OneSignal Dashboard → Settings → Keys & IDs

// How to get your REST API Key:
// 1. Go to https://onesignal.com
// 2. Login to your dashboard
// 3. Go to Settings → Keys & IDs
// 4. Copy your "REST API Key"
// 5. Paste it above replacing 'YOUR_REST_API_KEY'

// Mock users data - Replace this with actual API call to your backend
let users = [];
let selectedUsers = new Set();

// DOM Elements
const usersContainer = document.getElementById('usersContainer');
const selectionBar = document.getElementById('selectionBar');
const selectedCount = document.getElementById('selectedCount');
const logContainer = document.getElementById('logContainer');
const notificationForm = document.getElementById('notificationForm');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    setupNotificationForm();
});

// Load users (Mock data - Replace with actual API call)
async function loadUsers() {
    addLog('Loading users...', 'info');
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock data - In production, fetch from your backend
    users = [
        { id: 'user_123', oneSignalId: 'abc-def-ghi-1', subscribed: true, lastSeen: '2025-01-15' },
        { id: 'user_456', oneSignalId: 'abc-def-ghi-2', subscribed: true, lastSeen: '2025-01-14' },
        { id: 'user_789', oneSignalId: 'abc-def-ghi-3', subscribed: false, lastSeen: '2025-01-10' },
        { id: 'user_012', oneSignalId: 'abc-def-ghi-4', subscribed: true, lastSeen: '2025-01-15' },
        { id: 'user_345', oneSignalId: 'abc-def-ghi-5', subscribed: true, lastSeen: '2025-01-13' },
    ];

    displayUsers();
}

function displayUsers() {
    if (users.length === 0) {
        usersContainer.innerHTML = '<p class="no-users">No users found</p>';
        return;
    }

    usersContainer.innerHTML = users.map(user => `
        <div class="user-card ${selectedUsers.has(user.oneSignalId) ? 'selected' : ''}" 
             onclick="toggleUser('${user.oneSignalId}')">
            <div class="user-info">
                <input type="checkbox" class="user-checkbox" 
                       ${selectedUsers.has(user.oneSignalId) ? 'checked' : ''} 
                       onclick="event.stopPropagation()"
                       onchange="toggleUser('${user.oneSignalId}')">
                <div>
                    <strong>${user.id}</strong>
                    <div class="user-id">${user.oneSignalId}</div>
                </div>
            </div>
            <div class="user-stats">
                <span class="stat-badge ${user.subscribed ? 'status-badge granted' : 'status-badge denied'}">
                    ${user.subscribed ? '✓ Subscribed' : '✗ Unsubscribed'}
                </span>
                <span class="stat-badge">Last: ${user.lastSeen}</span>
            </div>
        </div>
    `).join('');
    
    addLog(`Loaded ${users.length} users`, 'success');
    updateSelectionBar();
}

function toggleUser(oneSignalId) {
    if (selectedUsers.has(oneSignalId)) {
        selectedUsers.delete(oneSignalId);
    } else {
        selectedUsers.add(oneSignalId);
    }
    displayUsers();
}

function selectAll() {
    users.forEach(user => selectedUsers.add(user.oneSignalId));
    displayUsers();
}

function deselectAll() {
    selectedUsers.clear();
    displayUsers();
}

function clearSelected() {
    selectedUsers.clear();
    displayUsers();
}

function updateSelectionBar() {
    if (selectedUsers.size > 0) {
        selectionBar.style.display = 'flex';
        selectedCount.textContent = selectedUsers.size;
    } else {
        selectionBar.style.display = 'none';
    }
}

// Setup notification form
function setupNotificationForm() {
    notificationForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (selectedUsers.size === 0) {
            addLog('Please select at least one user', 'error');
            return;
        }

        const title = document.getElementById('notificationTitle').value;
        const message = document.getElementById('notificationMessage').value;
        const url = document.getElementById('notificationUrl').value;

        addLog('Sending notifications...', 'info');
        
        await sendNotifications(Array.from(selectedUsers), title, message, url);
    });
}

// Send notifications to selected users
async function sendNotifications(userIds, title, message, url) {
    if (ONESIGNAL_REST_API_KEY === 'YOUR_REST_API_KEY') {
        addLog('ERROR: Please configure your REST API Key in admin.js', 'error');
        addLog('Go to OneSignal Dashboard → Settings → Keys & IDs', 'info');
        return;
    }

    try {
        const response = await fetch('https://onesignal.com/api/v1/notifications', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Basic ${ONESIGNAL_REST_API_KEY}`
            },
            body: JSON.stringify({
                app_id: ONESIGNAL_APP_ID,
                include_player_ids: Array.from(userIds),
                contents: { en: message },
                headings: { en: title },
                ...(url && { url: url })
            })
        });

        const data = await response.json();

        if (response.ok) {
            addLog(`✅ Successfully sent notifications to ${userIds.length} users`, 'success');
            addLog(`Notification ID: ${data.id}`, 'info');
            
            // Clear form
            notificationForm.reset();
            // Clear selection
            selectedUsers.clear();
            displayUsers();
        } else {
            addLog(`❌ Error: ${JSON.stringify(data)}`, 'error');
        }

    } catch (error) {
        addLog(`❌ Failed to send notifications: ${error.message}`, 'error');
        console.error('Error sending notifications:', error);
    }
}

// Add log entry
function addLog(message, type = 'info') {
    const logEntry = document.createElement('p');
    logEntry.className = `log-entry ${type}`;

    const timestamp = new Date().toLocaleTimeString();
    logEntry.textContent = `[${timestamp}] ${message}`;

    // Clear initial message if it's the first log
    if (logContainer.children.length === 1 &&
        logContainer.children[0].textContent.includes('Ready')) {
        logContainer.innerHTML = '';
    }

    logContainer.appendChild(logEntry);
    logContainer.scrollTop = logContainer.scrollHeight;

    // Keep only last 50 entries
    while (logContainer.children.length > 50) {
        logContainer.removeChild(logContainer.firstChild);
    }
}

// Export functions for inline event handlers
window.toggleUser = toggleUser;
window.selectAll = selectAll;
window.deselectAll = deselectAll;
window.clearSelected = clearSelected;

