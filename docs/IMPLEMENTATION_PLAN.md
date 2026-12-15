1. install all dependency and the requirements
2. step up the Database connection 
3. create the register and login with the validation.
4. Implement secure refresh-token rotation.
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