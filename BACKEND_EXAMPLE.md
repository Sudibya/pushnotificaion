# Backend Integration Examples

This file shows how to create a backend API to manage users and send notifications.

## Overview

The admin panel uses **mock data** by default. To make it production-ready, you need to:

1. **Store user subscriptions** - Save OneSignal User IDs when users subscribe
2. **List users** - Return all registered users from your database
3. **Send notifications** - Use OneSignal REST API to send notifications

---

## Option 1: Node.js/Express Backend

Create `backend/server.js`:

```javascript
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory storage (use database in production)
let users = [];

const ONESIGNAL_APP_ID = 'YOUR_APP_ID';
const ONESIGNAL_REST_API_KEY = 'YOUR_REST_API_KEY';

// Store user subscription
app.post('/api/users/subscribe', async (req, res) => {
    const { app_user_id, onesignal_user_id } = req.body;
    
    // Add or update user
    const existingIndex = users.findIndex(u => u.onesignal_user_id === onesignal_user_id);
    const userData = {
        app_user_id,
        onesignal_user_id,
        subscribed: true,
        lastSeen: new Date().toISOString()
    };

    if (existingIndex >= 0) {
        users[existingIndex] = userData;
    } else {
        users.push(userData);
    }

    res.json({ success: true });
});

// Get all users
app.get('/api/users', (req, res) => {
    res.json(users.filter(u => u.subscribed));
});

// Send notifications
app.post('/api/notifications/send', async (req, res) => {
    const { user_ids, title, message, url } = req.body;

    try {
        const response = await fetch('https://onesignal.com/api/v1/notifications', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Basic ${ONESIGNAL_REST_API_KEY}`
            },
            body: JSON.stringify({
                app_id: ONESIGNAL_APP_ID,
                include_player_ids: user_ids,
                contents: { en: message },
                headings: { en: title },
                ...(url && { url: url })
            })
        });

        const data = await response.json();
        res.json({ success: response.ok, data });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => {
    console.log('Backend server running on http://localhost:3000');
});
```

To run:
```bash
npm install express cors node-fetch
node backend/server.js
```

---

## Option 2: Python/FastAPI Backend

Create `backend/server.py`:

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import httpx
from datetime import datetime

app = FastAPI()

# In-memory storage (use database in production)
users = []

ONESIGNAL_APP_ID = "YOUR_APP_ID"
ONESIGNAL_REST_API_KEY = "YOUR_REST_API_KEY"

class UserSubscription(BaseModel):
    app_user_id: str
    onesignal_user_id: str

class NotificationRequest(BaseModel):
    user_ids: List[str]
    title: str
    message: str
    url: Optional[str] = None

@app.post("/api/users/subscribe")
async def subscribe_user(user: UserSubscription):
    # Add or update user
    existing_index = next((i for i, u in enumerate(users) if u["onesignal_user_id"] == user.onesignal_user_id), None)
    
    user_data = {
        "app_user_id": user.app_user_id,
        "onesignal_user_id": user.onesignal_user_id,
        "subscribed": True,
        "lastSeen": datetime.now().isoformat()
    }
    
    if existing_index is not None:
        users[existing_index] = user_data
    else:
        users.append(user_data)
    
    return {"success": True}

@app.get("/api/users")
async def get_users():
    return [u for u in users if u["subscribed"]]

@app.post("/api/notifications/send")
async def send_notification(notification: NotificationRequest):
    try:
        async with httpx.AsyncClient() as client:
            payload = {
                "app_id": ONESIGNAL_APP_ID,
                "include_player_ids": notification.user_ids,
                "contents": {"en": notification.message},
                "headings": {"en": notification.title}
            }
            
            if notification.url:
                payload["url"] = notification.url
            
            response = await client.post(
                "https://onesignal.com/api/v1/notifications",
                json=payload,
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Basic {ONESIGNAL_REST_API_KEY}"
                }
            )
            
            data = response.json()
            return {"success": response.status_code == 200, "data": data}
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3000)
```

To run:
```bash
pip install fastapi uvicorn httpx
uvicorn backend.server:app --reload
```

---

## Update frontend to use real API

### Update `admin.js`:

Replace the mock `loadUsers()` function:

```javascript
async function loadUsers() {
    addLog('Loading users...', 'info');
    
    try {
        const response = await fetch('http://localhost:3000/api/users');
        users = await response.json();
        displayUsers();
    } catch (error) {
        addLog(`Failed to load users: ${error.message}`, 'error');
        // Fallback to mock data
        users = [ /* mock data */ ];
        displayUsers();
    }
}
```

### Update `app.js` to store subscriptions:

Add to the subscribe button handler:

```javascript
subscribeBtn.addEventListener('click', async () => {
    // ... existing code ...
    
    if (permission === 'granted') {
        // Store to backend
        const userIdValue = await OneSignal.User.PushSubscription.id;
        await fetch('http://localhost:3000/api/users/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                app_user_id: getCurrentAppUserId(),
                onesignal_user_id: userIdValue
            })
        });
    }
});
```

---

## Environment Variables

Create `.env` file:

```env
ONESIGNAL_APP_ID=YOUR_APP_ID
ONESIGNAL_REST_API_KEY=YOUR_REST_API_KEY
```

---

## Security Notes

1. **Never expose REST API Key** in frontend code
2. **Always use HTTPS** in production
3. **Add authentication** to admin panel
4. **Validate user permissions** before sending notifications
5. **Use environment variables** for sensitive keys

---

## Next Steps

1. Set up your backend server
2. Update API endpoints in `admin.js` and `app.js`
3. Add authentication to admin panel
4. Replace mock data with database
5. Add error handling and retry logic

