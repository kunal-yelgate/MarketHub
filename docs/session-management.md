# MarketHub – Refresh Token Rotation and Database Session Management

## Question

When a user refreshes their access token, a new refresh token is generated. Does this create a new database record every time? Will our MongoDB database eventually become full because of storing multiple refresh-token records? Can we update the existing session record instead?

## Answer

No. Refresh-token rotation should update the existing session document rather than create a new database document for every refresh request.

Our MarketHub authentication system uses a **one-session-per-login approach**.

### 1. How our implementation works

When a user logs in:

1. The backend generates an access token.
2. The backend generates a refresh token.
3. A unique session ID is generated.
4. The refresh token is hashed using SHA-256.
5. A new session document is stored in MongoDB.

When the user refreshes their token:

1. The backend verifies the refresh token.
2. It identifies the existing session using the session ID (`sid`).
3. It validates the stored refresh-token hash.
4. It generates a new access token and refresh token.
5. It replaces the old refresh-token hash with the new hash.
6. It updates the session's `lastUsedAt` timestamp.

### 2. How does the database update work?

We use Mongoose's `findOneAndUpdate()` method.

```javascript
const updatedSession = await Session.findOneAndUpdate(
  {
    _id: session._id,
    user: user._id,
    refreshTokenHash: currentTokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  },
  {
    $set: {
      refreshTokenHash: newTokenHash,
      lastUsedAt: new Date(),
    },
  },
  { new: true }
);
```

This operation updates the existing document. It does not insert a new session record.

### 3. Before and after refresh

**Before refresh:**

```json
{
  "_id": "session123",
  "user": "user123",
  "refreshTokenHash": "old_hash",
  "lastUsedAt": "2026-12-15T10:00:00Z",
  "revokedAt": null
}
```

**After refresh:**

```json
{
  "_id": "session123",
  "user": "user123",
  "refreshTokenHash": "new_hash",
  "lastUsedAt": "2026-12-15T10:30:00Z",
  "revokedAt": null
}
```

Notice that the session ID remains the same. Only the refresh-token hash and last-used timestamp are updated.

### 4. When are new session documents created?

| User action | Database operation |
|---|---|
| First login | Create a new session |
| Refresh access token | Update existing session |
| Login from another device | Create another session |
| Login from another browser | Create another session |
| Logout | Revoke existing session |
| Session expiration | MongoDB TTL eventually deletes the document |

### 5. Will MongoDB become full?

Repeated token refreshes do not continuously create new documents.

However, session records can accumulate when users log in from multiple devices or leave old sessions without logging out.

To manage expired sessions, we use a MongoDB TTL index:

```javascript
sessionSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);
```

MongoDB automatically deletes documents after their expiration time, but TTL cleanup runs asynchronously and is not guaranteed to happen immediately.

### 6. Recommended session-management strategy

For MarketHub, we follow these principles:

- One session document per login session/device.
- Update the same session during refresh-token rotation.
- Store only hashed refresh tokens, never raw refresh tokens.
- Revoke sessions during logout.
- Automatically clean up expired sessions using MongoDB TTL.
- Consider limiting the number of active sessions per user in the future.

### 7. Final conclusion

The current implementation is designed to prevent unnecessary database growth from repeated token refreshes.

**A new login creates a session, but refreshing the token updates that same session.**

This approach provides better session management, token revocation, and database efficiency for MarketHub.

What does this model do?
Field - Purpose
user  :Identifies the logged-in user
refreshTokenHash  :Stores a hash, never the raw refresh token
expiresAt	:Defines session expiration
revokedAt	:Records whether the session was revoked
lastUsedAt	:Tracks session activity
userAgent	:Records the client's browser information
ipAddress	:Records the client's IP address

'''Important security decision: We store only a hash of the refresh token. If someone obtains a database dump, they won't immediately obtain usable refresh tokens.'''

What are we building?
When an access token expires, the frontend can send its refresh token to the backend. The backend will:
1. Verify the refresh token.
2. Find its session in MongoDB.
3. Check whether the token is still valid.
4. Generate a new access token and refresh token.
5. Replace the old refresh-token hash in MongoDB.
6. Send the new tokens through HttpOnly cookies

Verify cookies
Open Postman → Cookies → localhost.
after the logout the section token are get removed 
The accessToken and refreshToken cookies should be cleared.

Verify MongoDB
Return to your sessions collection.

Find the same session document.

Before logout:
{
  "revokedAt": null
}


After logout:
{
  "revokedAt": "2026-12-15T..."
}


The document should still exist; logout revokes it rather than deleting it.

# Understand what this middleware does
Whenever a protected API receives a request:
1. It reads the access token from the HttpOnly cookie.
2. Verifies the JWT signature and expiration.
3. Extracts the user ID from the token.
4. Finds the user in MongoDB.
5. Checks whether the account is active.
6. Attaches the user to req.user.
7. Allows the request to continue using next().
Important security note: This middleware checks the access token and user status, but does not check whether the associated session has been revoked. Because access tokens are stateless, a revoked session's access token can remain usable until expiry. We'll address that separately when tightening session invalidation.

# Link access tokens to sessions
We'll make three small changes:
1. Add the session ID (sid) to access tokens during login.
2. Add the same sid when issuing access tokens during refresh.
3. Check the session's validity in authentication middleware.

Why this change matters
Previously:

Logout → Refresh session revoked → Existing access token might still work.

Now:

Logout → Refresh session revoked → Existing access token rejected on the next protected request.

The trade-off is that every protected request now performs an additional MongoDB session lookup. This is a reasonable security trade-off for our current MVP.