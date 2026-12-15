1. install all dependency and the requirements
2. step up the Database connection 
3. create the register and login with the validation.
4. Implement secure refresh-token rotation.
5. Create authentication middleware
6. Implement Link access tokens to sessions
    We'll make three small changes:
    1. Add the session ID (sid) to access tokens during login.
    2. Add the same sid when issuing access tokens during refresh.
    3. Check the session's validity in authentication middleware.
7.