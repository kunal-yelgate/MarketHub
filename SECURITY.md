# MarketHub - Refresh Token Rotation and Session Security

## Session management

MarketHub uses a one-session-per-login approach. Refresh-token rotation updates the existing session document instead of creating a new database document for every refresh.

### Login

When a user logs in:

1. The backend generates an access token.
2. The backend generates a refresh token.
3. A unique session ID is generated.
4. The refresh token is hashed using SHA-256.
5. A new session document is stored in MongoDB.

### Refresh

When a user refreshes their token:

1. The backend verifies the refresh token.
2. It identifies the existing session using the session ID (`sid`).
3. It validates the stored refresh-token hash.
4. It generates a new access token and refresh token.
5. It replaces the old refresh-token hash with the new hash.
6. It updates the session's `lastUsedAt` timestamp.

The existing session is updated with Mongoose `findOneAndUpdate()`:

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

### Before and after refresh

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

The session ID remains the same. Only the refresh-token hash and last-used timestamp are updated.

### Session lifecycle

| User action | Database operation |
|---|---|
| First login | Create a new session |
| Refresh access token | Update existing session |
| Login from another device | Create another session |
| Login from another browser | Create another session |
| Logout | Revoke existing session |
| Session expiration | MongoDB TTL eventually deletes the document |

Repeated token refreshes do not continuously create new documents. Session records can accumulate when users log in from multiple devices or leave old sessions without logging out.

Expired sessions are cleaned up using a MongoDB TTL index:

```javascript
sessionSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);
```

MongoDB deletes expired documents asynchronously, and cleanup is not guaranteed to happen immediately.

### Session-management principles

- One session document per login session/device.
- Update the same session during refresh-token rotation.
- Store only hashed refresh tokens, never raw refresh tokens.
- Revoke sessions during logout.
- Automatically clean up expired sessions using MongoDB TTL.
- Consider limiting the number of active sessions per user in the future.

## Session model fields

| Field | Purpose |
|---|---|
| `user` | Identifies the logged-in user |
| `refreshTokenHash` | Stores a hash, never the raw refresh token |
| `expiresAt` | Defines session expiration |
| `revokedAt` | Records whether the session was revoked |
| `lastUsedAt` | Tracks session activity |
| `userAgent` | Records the client's browser information |
| `ipAddress` | Records the client's IP address |

Only a hash of the refresh token is stored. If someone obtains a database dump, they cannot immediately obtain usable refresh tokens.

## Refresh flow

When an access token expires, the frontend can send its refresh token to the backend. The backend will:

1. Verify the refresh token.
2. Find its session in MongoDB.
3. Check whether the token is still valid.
4. Generate a new access token and refresh token.
5. Replace the old refresh-token hash in MongoDB.
6. Send the new tokens through HttpOnly cookies.

### Verify cookies

Open Postman, then open Cookies for `localhost`. After logout, the access token and refresh token cookies should be cleared.

### Verify MongoDB

Before logout:

```json
{
  "revokedAt": null
}
```

After logout:

```json
{
  "revokedAt": "2026-12-15T..."
}
```

The document should remain present; logout revokes it instead of deleting it.

## Authentication middleware

For every protected API request, authentication middleware:

1. Reads the access token from the HttpOnly cookie.
2. Verifies the JWT signature and expiration.
3. Extracts the user ID from the token.
4. Finds the user in MongoDB.
5. Checks whether the account is active.
6. Attaches the user to `req.user`.
7. Allows the request to continue using `next()`.

This middleware validates the access token and user status, but it does not verify whether the associated session has been revoked. Because access tokens are stateless, a revoked session's access token can remain usable until it expires. Session invalidation should be tightened separately.

## Linking access tokens to sessions

Link access tokens to sessions by:

1. Adding the session ID (`sid`) to access tokens during login.
2. Adding the same `sid` when issuing access tokens during refresh.
3. Checking session validity in authentication middleware.

This prevents a revoked logout session from remaining usable through the existing access token on subsequent protected requests:

- Logout -> refresh session revoked -> existing access token rejected on the next protected request.

This trades a small amount of latency for an additional MongoDB session lookup on every protected request. It is a reasonable security trade-off for the current MVP.