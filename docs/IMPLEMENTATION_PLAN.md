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
7. Implement the - Role-Based Access Control (RBAC)
    - Customer, Seller and Admin roles
    - Reusable authorizeRoles() middleware
    - Protect role-specific routes
    - Test role permissions using Postman
Step 1: Promote your account to admin
Open PowerShell in your MarketHub project:
cd C:\Users\yelga\Desktop\MarketHub\server

Run:
node scripts/create-admin.js customer02@example.com
8. Added Admin Dashboard Statistics API. which Restrict admin-role assignment and Admin Audit Logs.
9. Implement Seller Module.
