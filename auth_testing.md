# Auth Testing Playbook — Produktova Khatka

## Setup Test User & Session

```
mongosh --eval "
use('test_database');
var userId = 'test-admin-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'admin@produktovahatka.ua',
  name: 'Test Admin',
  picture: 'https://via.placeholder.com/150',
  role: 'admin',
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Session token: ' + sessionToken);
print('User ID: ' + userId);
"
```

## Admin Allowlist
ADMIN_EMAILS env var contains comma-separated list of emails that automatically receive `role: 'admin'` on first login.
Default: `admin@produktovahatka.ua`

## Endpoints
- `POST /api/auth/session` — exchange session_id fragment (from Emergent Google callback) for backend session_token cookie
- `GET /api/auth/me` — returns current user or 401
- `POST /api/auth/logout` — clears session

## Frontend Auth Flow
1. `/admin/login` page shows Google login button that redirects to `https://auth.emergentagent.com/?redirect={origin}/admin/callback`
2. `/admin/callback` reads `#session_id=…` from URL fragment, POSTs to backend, receives cookie, redirects to `/admin`
3. `/admin/*` routes are protected via `ProtectedRoute` calling `/api/auth/me`

## Browser test
```js
await page.context.add_cookies([{
    name: "session_token",
    value: "YOUR_SESSION_TOKEN",
    domain: "your-app.com",
    path: "/",
    httpOnly: true, secure: true, sameSite: "None"
}]);
await page.goto("https://your-app.com/admin");
```
