# MarketHub – Refresh Token Rotation and Database Session Management

## Question 1 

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


