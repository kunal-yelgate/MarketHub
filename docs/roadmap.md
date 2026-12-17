# MarketHub --- Development Roadmap & Progress Tracker

> **Purpose:** This file is the single source of truth for tracking
> MarketHub implementation, decisions, bugs, tests, and remaining work.
>
> **Last updated:** 17 December 2026\
> **Project status:** Foundation established;
> authentication/session-security flow implemented and basic security
> tests reported as passing. Marketplace business workflows are still
> pending.
>
> **Tracking rule:** Only mark a task `[x]` when it has been implemented
> and verified. If code exists but has not been tested, keep it `[ ]`
> and add a note under the relevant milestone.

------------------------------------------------------------------------

## 1. Project overview

MarketHub is a multi-vendor marketplace application. Customers should be
able to discover products, manage a cart, place orders, and pay. Sellers
should be able to manage their own products and fulfill orders.
Administrators should be able to manage users, sellers, and marketplace
operations.

### Main user roles

-   **Customer:** Register, browse products, manage cart, checkout, pay,
    and track orders.
-   **Seller:** Apply to become a seller, manage a seller profile,
    manage owned products, and process assigned orders.
-   **Admin:** Manage users, review seller applications, moderate
    marketplace content, and oversee operations.

### Intended end-to-end marketplace workflow

`Customer → Browse products → Add to cart → Checkout → Payment → Order confirmation → Seller processes order → Customer tracks order`

This complete workflow is **not yet implemented**. It is the major
product outcome for the MVP.

------------------------------------------------------------------------

## 2. Technology stack

  -----------------------------------------------------------------------
  Layer                   Technology              Current status
  ----------------------- ----------------------- -----------------------
  Frontend                Next.js App Router      Initialized;
                                                  development server
                                                  reported working

  Frontend language       JavaScript              Selected/current
                                                  project setup

  Backend                 Node.js + Express       Initialized;
                                                  development server
                                                  reported working

  Database                MongoDB + Mongoose      Connection reported
                                                  successful

  Authentication          JWT                     Core flow implemented
                          access/refresh-token    and basic tests
                          session flow            reported passing

  Password security       bcrypt                  Used in current
                                                  authentication flow

  API style               REST API                Foundation started

  Backend development     Nodemon                 Working

  Frontend development    Next.js dev server      Working
  -----------------------------------------------------------------------

> Verify the actual repository configuration before changing this table.
> Do not migrate JavaScript to TypeScript or change libraries merely
> because another stack might be preferable.

### Local development URLs

-   Frontend: `http://localhost:3000`
-   Backend: `http://localhost:4000`
-   Health check: `http://localhost:4000/api/v1/health`

------------------------------------------------------------------------

## 3. Current verified status

### Completed / reported as working

-   [x] MarketHub project created.
-   [x] Next.js frontend initialized.
-   [x] Express backend initialized.
-   [x] MongoDB connection established successfully.
-   [x] Backend server starts on port `4000`.
-   [x] Frontend development server starts on port `3000`.
-   [x] Health-check endpoint is available at `/api/v1/health`.
-   [x] Login endpoint implemented.
-   [x] JWT access-token generation implemented.
-   [x] Refresh-token/session mechanism implemented.
-   [x] Authenticated `/me` endpoint implemented.
-   [x] Token refresh endpoint implemented.
-   [x] Logout endpoint implemented.
-   [x] Logout/session invalidation behavior tested.

### Latest reported authentication test results

  Test                              Expected / observed result Status
  ------------------------------- ---------------------------- --------------
  Login                                               HTTP 200 \[x\] Passed
  Refresh token                                       HTTP 200 \[x\] Passed
  `/me` after login                                   HTTP 200 \[x\] Passed
  Logout                                              HTTP 200 \[x\] Passed
  Old access token after logout                       HTTP 401 \[x\] Passed

**Important qualification:** These results are based on the test output
reported during development. Re-run the test suite after subsequent
authentication changes and record the command, date, and output.

### Known bugs encountered and fixed

  --------------------------------------------------------------------------------------------
  Issue                                      Cause / fix               Status
  ------------------------------------------ ------------------------- -----------------------
  `secretOrPrivateKey must have a value`     JWT signing secret was    \[x\] Reported fixed
                                             missing or not loaded     
                                             from environment          
                                             configuration. Configure  
                                             and validate required     
                                             environment variables     
                                             before signing tokens.    

  `session._id.tostring is not a function`   JavaScript method name is \[x\] Reported fixed
                                             case-sensitive. Correct   
                                             method is `.toString()`.  

  Refresh/session handling                   Refresh-token             \[x\] Reported fixed;
                                             controller/session logic  continue regression
                                             was debugged, then the    testing
                                             login-refresh-me-logout   
                                             flow was retested.        
  --------------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 4. Overall milestone tracker

  -----------------------------------------------------------------------
  Milestone               Scope                   Status
  ----------------------- ----------------------- -----------------------
  M0                      Project setup and       In progress /
                          architecture            foundation established

  M1                      Backend and frontend    In progress / basic
                          foundation              servers and DB working

  M2                      Authentication and      Core flow implemented;
                          session security        hardening remains

  M3                      User profile and        Not started / needs
                          account lifecycle       verification

  M4                      Seller onboarding and   Not started
                          management              

  M5                      Product and category    Not started
                          management              

  M6                      Product discovery and   Not started
                          search                  

  M7                      Shopping cart and       Not started
                          pricing                 

  M8                      Checkout, orders, and   Not started
                          inventory               

  M9                      Payments and payment    Not started
                          reconciliation          

  M10                     Customer, seller, and   Not started
                          admin dashboards        

  M11                     Reviews, wishlist, and  Not started
                          notifications           

  M12                     Testing, security,      Not started
                          deployment, and release 
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 5. Detailed implementation roadmap

## M0 --- Project setup and architecture

**Goal:** Establish a maintainable application structure and agree on
the main architectural boundaries.

### Tasks

-   [x] Create the MarketHub project.
-   [x] Initialize frontend project.
-   [x] Initialize backend project.
-   [x] Establish separate frontend and backend applications.
-   [x] Connect backend to MongoDB.
-   [ ] Review and document the complete repository folder structure.
-   [ ] Confirm and document environment variable names.
-   [ ] Add `.env.example` files without real secrets.
-   [ ] Confirm `.gitignore` excludes `.env`, build output,
    dependencies, and local files.
-   [ ] Add consistent API response format.
-   [ ] Add centralized error-handling middleware.
-   [ ] Add request validation conventions.
-   [ ] Add API versioning conventions.
-   [ ] Document naming conventions and module boundaries.

**Exit criteria:** A new developer can clone the repository, configure
environment variables, install dependencies, and run frontend/backend
locally using the project documentation.

## M1 --- Backend and frontend foundation

**Goal:** Make the frontend and backend reliable enough to support
feature development.

### Backend

-   [x] Express application starts.
-   [x] MongoDB connection works.
-   [x] Health-check endpoint responds.
-   [ ] Add structured request logging.
-   [ ] Add centralized 404 handling.
-   [ ] Add centralized error handling.
-   [ ] Add CORS configuration for the frontend origin.
-   [ ] Add security headers.
-   [ ] Add request body size limits.
-   [ ] Add API rate limiting, especially for authentication routes.
-   [ ] Validate environment variables at startup.
-   [ ] Add graceful shutdown for server and database connections.

### Frontend

-   [x] Next.js application initialized.
-   [x] Development server starts.
-   [ ] Establish reusable layout and navigation.
-   [ ] Establish API client and base URL configuration.
-   [ ] Add global loading and error states.
-   [ ] Add authentication-aware route handling.
-   [ ] Add reusable form components and validation.
-   [ ] Add responsive layout baseline.

**Exit criteria:** Frontend can call the backend reliably, and common
errors are handled consistently.

## M2 --- Authentication and session security

**Goal:** Complete secure account registration, login, session renewal,
and logout.

### Already implemented / reported working

-   [x] Login endpoint.
-   [x] Password verification using bcrypt.
-   [x] Access-token generation.
-   [x] Refresh-token/session mechanism.
-   [x] Authenticated `/me` endpoint.
-   [x] Refresh endpoint.
-   [x] Logout endpoint.
-   [x] Session invalidation on logout.
-   [x] Basic login-refresh-me-logout tests passed.

### Remaining authentication tasks

-   [ ] Inspect and document the user schema and session schema.
-   [ ] Implement user registration.
-   [ ] Validate email format and password requirements.
-   [ ] Prevent duplicate account registration.
-   [ ] Normalize email addresses consistently.
-   [ ] Decide and document access-token lifetime.
-   [ ] Decide and document refresh-token lifetime.
-   [ ] Store refresh tokens securely (prefer a hash or equivalent
    server-side protection rather than storing reusable plaintext
    tokens).
-   [ ] Implement refresh-token rotation.
-   [ ] Detect refresh-token reuse and revoke the affected token
    family/session.
-   [ ] Verify refresh token is bound to the correct session and user.
-   [ ] Ensure logout revokes the intended session.
-   [ ] Support logout from all sessions if required.
-   [ ] Configure secure, HttpOnly, SameSite cookies if cookie-based
    transport is used.
-   [ ] Configure `Secure` cookies in production.
-   [ ] Review CSRF protection requirements if cookies authenticate
    state-changing requests.
-   [ ] Ensure secrets are never returned in API responses or logs.
-   [ ] Add rate limiting to login, registration, and refresh endpoints.
-   [ ] Add tests for invalid credentials, expired tokens, malformed
    tokens, missing tokens, and revoked sessions.
-   [ ] Add tests for refresh-token rotation and replay.
-   [ ] Add tests for concurrent refresh requests.
-   [ ] Add frontend registration, login, logout, and session-expiry
    handling.

### Account recovery and verification

-   [ ] Integrate Resend for transactional email.
-   [ ] Implement email verification token generation.
-   [ ] Store verification tokens safely with expiry.
-   [ ] Implement verification email sending.
-   [ ] Implement email verification endpoint.
-   [ ] Add resend-verification flow with rate limiting.
-   [ ] Implement forgot-password request.
-   [ ] Send password-reset email.
-   [ ] Implement one-time, expiring password-reset token.
-   [ ] Implement reset-password endpoint.
-   [ ] Revoke existing sessions after password reset, according to the
    chosen security policy.
-   [ ] Add tests for expired, reused, and invalid verification/reset
    tokens.

**Exit criteria:** A user can register, verify their email, log in,
refresh a session, log out, and recover their account. Security and
negative-path tests pass.

## M3 --- User profiles, roles, and authorization

**Goal:** Establish trusted user identity and enforce permissions
consistently.

-   [ ] Finalize user model fields.
-   [ ] Define supported roles: customer, seller, admin.
-   [ ] Define seller application/approval status separately from user
    role where appropriate.
-   [ ] Implement profile read endpoint.
-   [ ] Implement profile update endpoint.
-   [ ] Implement address book CRUD.
-   [ ] Implement role/permission middleware.
-   [ ] Enforce authorization on every protected backend route.
-   [ ] Prevent users from changing their own role through ordinary
    profile updates.
-   [ ] Add admin-only user-management endpoints.
-   [ ] Add tests for customer, seller, and admin permissions.
-   [ ] Add object-level authorization tests (users must not access
    another user's private records).

**Exit criteria:** Authentication identifies who the user is;
authorization reliably controls what that user can do.

## M4 --- Seller onboarding and management

**Goal:** Allow a customer to apply as a seller and manage a seller
account after approval.

-   [ ] Design seller profile schema.
-   [ ] Define seller application requirements.
-   [ ] Implement seller application endpoint.
-   [ ] Validate required seller information.
-   [ ] Implement seller application status: pending, approved,
    rejected, or needs changes.
-   [ ] Implement admin review endpoints.
-   [ ] Record reviewer, decision, and timestamps.
-   [ ] Notify applicant about status changes.
-   [ ] Implement seller profile read/update endpoints.
-   [ ] Implement seller dashboard summary API.
-   [ ] Enforce seller ownership on seller resources.
-   [ ] Add tests for pending/rejected sellers and unauthorized seller
    access.

**Exit criteria:** A seller can apply, an admin can approve/reject, and
only an approved seller can access seller capabilities.

## M5 --- Product and category management

**Goal:** Allow approved sellers to create and manage marketplace
listings.

### Categories

-   [ ] Design category and subcategory schema.
-   [ ] Add admin category CRUD.
-   [ ] Add category validation and slug rules.
-   [ ] Prevent deletion of categories that are still in use without a
    migration/reassignment plan.

### Products

-   [ ] Design product schema.
-   [ ] Define product status: draft, active, inactive, rejected,
    archived.
-   [ ] Implement seller create-product endpoint.
-   [ ] Implement seller update-product endpoint.
-   [ ] Implement seller delete/archive endpoint.
-   [ ] Implement seller product listing endpoint.
-   [ ] Implement public product detail endpoint.
-   [ ] Validate title, description, category, price, and stock.
-   [ ] Store product ownership (`sellerId`).
-   [ ] Enforce seller ownership for update/delete.
-   [ ] Add product image upload integration (Cloudinary or selected
    storage).
-   [ ] Validate image type, size, and upload permissions.
-   [ ] Add product moderation/admin controls.
-   [ ] Add pagination and sorting.
-   [ ] Add tests for invalid data and cross-seller access.

**Exit criteria:** Approved sellers can manage their own listings;
customers can view active products.

## M6 --- Product discovery, search, and filtering

**Goal:** Make the catalog usable for customers.

-   [ ] Implement product listing API with pagination.
-   [ ] Filter by category/subcategory.
-   [ ] Filter by price range.
-   [ ] Filter by seller.
-   [ ] Sort by price, newest, and relevant supported fields.
-   [ ] Implement keyword search.
-   [ ] Add indexes for common query patterns.
-   [ ] Define behavior for inactive, out-of-stock, and deleted
    products.
-   [ ] Add product detail page.
-   [ ] Add loading, empty, and error states on frontend.
-   [ ] Test pagination and filter combinations.

**Exit criteria:** Customers can find and inspect active products
efficiently.

## M7 --- Shopping cart and pricing

**Goal:** Allow customers to build a cart with trustworthy
server-calculated prices.

-   [ ] Design cart and cart-item schema.
-   [ ] Implement get-cart endpoint.
-   [ ] Implement add-to-cart endpoint.
-   [ ] Implement quantity update endpoint.
-   [ ] Implement remove-item endpoint.
-   [ ] Validate product is active and purchasable.
-   [ ] Validate requested quantity against available stock.
-   [ ] Calculate prices on the server; never trust client-submitted
    totals.
-   [ ] Decide whether cart persists for logged-in users only or
    supports guest carts.
-   [ ] Handle products becoming inactive or changing price after being
    added.
-   [ ] Store/return clear price and availability information.
-   [ ] Add tests for invalid quantities, deleted products, price
    changes, and stock changes.
-   [ ] Build cart UI and quantity controls.

**Exit criteria:** Cart contents are persisted and all totals are
calculated and validated by the backend.

## M8 --- Checkout, orders, and inventory

**Goal:** Convert a valid cart into durable orders without overselling
inventory.

### Checkout

-   [ ] Define checkout request and response contracts.
-   [ ] Validate customer address and contact details.
-   [ ] Re-fetch product prices and availability on the server.
-   [ ] Recalculate totals on the server.
-   [ ] Validate shipping, tax, discounts, and fees if applicable.
-   [ ] Define cancellation and checkout-expiry behavior.
-   [ ] Make checkout creation idempotent to prevent duplicate orders.

### Multi-vendor order model

-   [ ] Define parent checkout/order group.
-   [ ] Define seller-specific child orders.
-   [ ] Snapshot product name, SKU/identifier, price, quantity, and
    seller at purchase time.
-   [ ] Store shipping and billing snapshots as required.
-   [ ] Define order statuses and allowed transitions.
-   [ ] Ensure sellers can access only their own child orders.
-   [ ] Ensure customers can access only their own orders.
-   [ ] Ensure admins can access orders according to admin permissions.

### Inventory

-   [ ] Implement atomic stock reservation/deduction.
-   [ ] Prevent overselling under concurrent checkout requests.
-   [ ] Define stock restoration on cancellation/payment failure.
-   [ ] Define reservation expiry if inventory is reserved before
    payment.
-   [ ] Record inventory changes for auditability.
-   [ ] Add concurrency tests for the same product being purchased
    simultaneously.

### Order APIs and UI

-   [ ] Create order history endpoint.
-   [ ] Create order detail endpoint.
-   [ ] Create seller order listing endpoint.
-   [ ] Implement seller order status updates.
-   [ ] Implement customer order tracking view.
-   [ ] Add order confirmation page/email.
-   [ ] Add tests for ownership, status transitions, duplicate requests,
    and stock consistency.

**Exit criteria:** A customer can place an order, the correct
seller-specific orders are created, inventory remains consistent, and
each role sees only authorized order data.

## M9 --- Payments and payment reconciliation

**Goal:** Support reliable payment processing and prevent forged payment
success.

-   [ ] Decide supported payment methods for MVP (for example, COD and
    Razorpay).
-   [ ] Configure payment provider in test mode.
-   [ ] Create payment/order intent on the backend.
-   [ ] Associate provider payment identifiers with internal order
    records.
-   [ ] Verify payment signatures on the backend.
-   [ ] Implement payment success/failure/pending states.
-   [ ] Implement webhook endpoint.
-   [ ] Verify webhook signatures.
-   [ ] Make webhook processing idempotent.
-   [ ] Handle duplicate and out-of-order webhook events.
-   [ ] Never trust frontend redirect/query parameters as proof of
    payment.
-   [ ] Reconcile provider status with internal payment/order state.
-   [ ] Define refund workflow.
-   [ ] Add payment failure and retry handling.
-   [ ] Test invalid signatures, duplicate webhooks, delayed webhooks,
    and interrupted checkout.

**Exit criteria:** Internal order status changes only after trusted
server-side payment verification or an explicitly defined COD workflow.

## M10 --- Role-based dashboards

**Goal:** Provide usable interfaces for each marketplace role.

### Customer

-   [ ] Profile and account settings.
-   [ ] Address management.
-   [ ] Order history and details.
-   [ ] Order tracking.
-   [ ] Cart and checkout.
-   [ ] Wishlist (if included in MVP).

### Seller

-   [ ] Seller profile and status.
-   [ ] Product management.
-   [ ] Inventory management.
-   [ ] Seller-specific orders.
-   [ ] Order status updates.
-   [ ] Basic sales summary.

### Admin

-   [ ] User management.
-   [ ] Seller application review.
-   [ ] Category management.
-   [ ] Product moderation.
-   [ ] Order overview.
-   [ ] Basic marketplace metrics.
-   [ ] Admin action audit trail.

### Shared frontend quality

-   [ ] Protected route handling.
-   [ ] Role-aware navigation.
-   [ ] Form validation and useful error messages.
-   [ ] Responsive design.
-   [ ] Accessibility basics.
-   [ ] Loading, empty, success, and error states.

**Exit criteria:** Each role can complete its intended tasks through the
UI without relying on manual API calls.

## M11 --- Supporting marketplace features

These features are useful but should not delay the core purchase
workflow.

-   [ ] Product reviews and ratings.
-   [ ] Review eligibility rules (for example, verified purchase).
-   [ ] Wishlist.
-   [ ] In-app notifications.
-   [ ] Email notifications for important events.
-   [ ] Returns and cancellation workflow.
-   [ ] Refund workflow.
-   [ ] Seller payout ledger.
-   [ ] Seller payout processing.
-   [ ] Coupons and discounts.
-   [ ] Basic analytics and reporting.
-   [ ] Product recommendations (only if there is a clear MVP need).

**Exit criteria:** Each optional feature has defined permissions, data
model, API, UI, and tests before being considered complete.

## M12 --- Quality, security, deployment, and release

**Goal:** Make the application safe and reliable enough for a public
MVP.

### Testing

-   [ ] Unit tests for business logic.
-   [ ] Integration tests for API routes.
-   [ ] Authentication and authorization tests.
-   [ ] Product ownership tests.
-   [ ] Cart and price-calculation tests.
-   [ ] Checkout and inventory concurrency tests.
-   [ ] Payment and webhook tests.
-   [ ] Frontend critical-flow tests.
-   [ ] End-to-end test for customer purchase journey.
-   [ ] Regression suite for previously fixed bugs.

### Security

-   [ ] Validate and sanitize all untrusted input.
-   [ ] Enforce authorization on backend, not only frontend.
-   [ ] Review CORS and cookie configuration.
-   [ ] Add rate limits to sensitive endpoints.
-   [ ] Protect against NoSQL injection and unsafe query construction.
-   [ ] Restrict upload types and sizes.
-   [ ] Protect secrets and rotate exposed credentials.
-   [ ] Avoid logging passwords, tokens, payment secrets, or sensitive
    personal data.
-   [ ] Review dependency vulnerabilities.
-   [ ] Add audit logging for important admin and payment actions.
-   [ ] Review backup and restore procedure.

### Production readiness

-   [ ] Set production environment variables.
-   [ ] Configure production database and access restrictions.
-   [ ] Configure frontend/backend domains and HTTPS.
-   [ ] Configure email sender/domain if required.
-   [ ] Configure media storage.
-   [ ] Configure payment provider production credentials only after
    testing.
-   [ ] Add health/readiness checks.
-   [ ] Add error monitoring and useful logs.
-   [ ] Configure database backups.
-   [ ] Write deployment and rollback instructions.
-   [ ] Run smoke tests after deployment.
-   [ ] Publish API documentation.
-   [ ] Create release checklist and known-limitations list.

**Exit criteria:** A clean production deployment passes smoke tests and
the critical customer purchase journey works end to end.

------------------------------------------------------------------------

## 6. MVP scope --- what must work before calling MarketHub an MVP

Do not attempt every advanced feature before shipping the first usable
version.

### MVP must-have

-   [ ] Customer registration and login.
-   [ ] Secure session refresh and logout.
-   [ ] Seller application and admin approval.
-   [ ] Seller product CRUD with ownership checks.
-   [ ] Public product catalog and product details.
-   [ ] Basic search/category filtering.
-   [ ] Persistent cart.
-   [ ] Server-side price and stock validation.
-   [ ] Checkout and order creation.
-   [ ] Multi-seller order splitting, if multiple sellers can be in one
    cart.
-   [ ] One working payment path (COD or verified online payment).
-   [ ] Customer order history.
-   [ ] Seller order management.
-   [ ] Admin seller/product management.
-   [ ] Critical automated tests.
-   [ ] Production deployment with HTTPS and secure configuration.

### Can be postponed

-   [ ] Advanced analytics.
-   [ ] Recommendation engine.
-   [ ] Complex coupon engine.
-   [ ] Automated seller payouts.
-   [ ] Advanced shipping integrations.
-   [ ] Real-time chat.
-   [ ] Sophisticated notification preferences.
-   [ ] Advanced reporting.

**MVP definition:** A customer can purchase an active product from an
approved seller, the order is recorded correctly, inventory and payment
state are consistent, and the seller can process the order.

------------------------------------------------------------------------

## 7. API modules to track

Use this as a planning checklist. Exact route names and HTTP methods
should be confirmed against the code before implementation.

  -----------------------------------------------------------------------
  Module                  Planned                 Status
                          responsibilities        
  ----------------------- ----------------------- -----------------------
  `health`                Health/readiness checks Basic health check
                                                  reported working

  `auth`                  Register, login,        Core flow implemented;
                          refresh, logout,        remaining tasks listed
                          verification, recovery  in M2

  `users`                 Profile, addresses,     Pending
                          account management      

  `sellers`               Applications, approval, Pending
                          seller profile          

  `categories`            Category and            Pending
                          subcategory management  

  `products`              Product CRUD, images,   Pending
                          public listing          

  `search`                Search, filters,        Pending
                          sorting                 

  `cart`                  Cart items and          Pending
                          server-side totals      

  `checkout`              Checkout validation and Pending
                          idempotency             

  `orders`                Parent/child orders and Pending
                          status                  

  `inventory`             Stock reservation and   Pending
                          adjustments             

  `payments`              Payment intents,        Pending
                          verification, webhooks  

  `reviews`               Ratings and reviews     Optional / pending

  `wishlist`              Saved products          Optional / pending

  `notifications`         Email/in-app            Optional / pending
                          notifications           

  `admin`                 Moderation and          Pending
                          administration          
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 8. Important business rules to preserve

These are design rules to implement and test, not claims that the
functionality already exists.

1.  **Backend is authoritative:** Never trust the frontend for roles,
    prices, stock, payment success, or order ownership.
2.  **Seller ownership:** A seller can modify only products and
    seller-orders belonging to that seller.
3.  **Customer privacy:** A customer can read only their own profile,
    cart, addresses, and orders.
4.  **Admin permissions:** Admin-only operations must be enforced by
    backend authorization.
5.  **Price snapshots:** Store the price and product details used at
    purchase time so historical orders do not change when a listing
    changes.
6.  **Inventory consistency:** Use atomic updates/transactions or a
    carefully designed reservation strategy to prevent overselling.
7.  **Payment verification:** Verify payment on the server and verify
    webhook signatures.
8.  **Idempotency:** Retried checkout/payment requests must not create
    duplicate orders or duplicate financial effects.
9.  **Order splitting:** If one cart contains products from multiple
    sellers, preserve a parent checkout/order group and seller-specific
    child orders.
10. **Auditability:** Record important state transitions such as seller
    approval, order status, inventory adjustment, and payment
    reconciliation.

------------------------------------------------------------------------

## 9. Development session log

Add a new entry after every meaningful coding session. Record what
changed, how it was tested, and what remains.

### 17 December 2026 --- Progress consolidation

**Work confirmed from prior development sessions**

-   [x] Frontend and backend development environments were started
    successfully.
-   [x] MongoDB connection was reported successful.
-   [x] Backend health-check endpoint was available.
-   [x] Login, refresh, `/me`, and logout flows were implemented.
-   [x] Fixed missing JWT secret configuration issue.
-   [x] Fixed `.tostring()` casing issue by using `.toString()`.
-   [x] Reported passing tests: login 200, refresh 200, `/me` 200,
    logout 200, old access token after logout 401.

**Still to verify in repository**

-   [ ] Confirm exact user and session schema.
-   [ ] Confirm token storage and cookie strategy.
-   [ ] Confirm refresh-token rotation/reuse detection.
-   [ ] Confirm registration and email verification status.
-   [ ] Confirm automated test files and repeatability.
-   [ ] Confirm frontend screens and API integration status.

**Next planned work**

1.  Inspect the existing auth module and schemas before changing code.
2.  Review the environment configuration and cookie/session security.
3.  Implement or verify registration.
4.  Add email verification and account recovery.
5.  Add role-based authorization tests.
6.  Move to seller onboarding only after authentication is stable.

### Add future session entries below

Copy this template for every session:

``` md
### YYYY-MM-DD — Session title

**Completed**
- [ ] Task completed

**Files changed**
- `path/to/file`

**Problems encountered**
- Problem:
- Root cause:
- Fix:

**Tests run**
- Command:
- Result:

**Decisions made**
- Decision and reason:

**Still pending**
- [ ] Next task

**Next session starting point**
- Exact next action:
```

------------------------------------------------------------------------

## 10. Bug tracker

  -------------------------------------------------------------------------------------------------------
  ID             Bug / issue                                Priority       Status         Notes
  -------------- ------------------------------------------ -------------- -------------- ---------------
  BUG-001        JWT secret missing at signing time         High           Fixed          Verify startup
                                                                           (reported)     env validation
                                                                                          prevents
                                                                                          recurrence

  BUG-002        `session._id.tostring is not a function`   High           Fixed          Use
                                                                           (reported)     `.toString()`

  BUG-003        Additional bugs                            ---            Add when       Include
                                                                           discovered     reproduction
                                                                                          steps and test
  -------------------------------------------------------------------------------------------------------

### Bug reporting template

``` md
### BUG-XXX — Short title

- **Date:**
- **Priority:** Critical / High / Medium / Low
- **Affected module:**
- **Steps to reproduce:**
- **Expected result:**
- **Actual result:**
- **Root cause:**
- **Fix:**
- **Regression test:**
- **Status:** Open / In progress / Fixed / Verified
```

------------------------------------------------------------------------

## 11. Architecture and implementation decision log

Record decisions here so implementation does not drift between sessions.

  -----------------------------------------------------------------------
  Area                    Current direction       Confirmation needed
  ----------------------- ----------------------- -----------------------
  Architecture            Separate Next.js        Review actual folder
                          frontend and Express    structure
                          API; modular backend    

  Database                MongoDB with Mongoose   Confirm indexes and
                                                  transaction strategy

  Authentication          JWT access token +      Confirm cookie and
                          refresh-token/session   rotation details
                          flow                    

  Password hashing        bcrypt                  Confirm cost factor and
                                                  validation policy

  Email                   Resend was considered   Confirm setup and
                          for transactional email sender configuration

  Product media           Cloudinary was          Confirm final provider
                          considered              and limits

  Payments                Razorpay test mode was  Confirm final MVP
                          considered              payment methods

  Order model             Parent checkout plus    Implement and test
                          seller-specific orders  

  Inventory               Atomic stock            Choose exact
                          updates/reservation     transaction strategy
  -----------------------------------------------------------------------

Do not place real API keys, passwords, JWT secrets, database
credentials, or payment secrets in this file.

------------------------------------------------------------------------

## 12. Definition of done

A task is not complete just because code was written.

Mark a task `[x]` only when:

-   [ ] Implementation is present in the correct module.
-   [ ] Input validation is implemented.
-   [ ] Authentication/authorization is enforced where required.
-   [ ] Success and failure cases are handled.
-   [ ] Relevant automated or documented manual tests pass.
-   [ ] No secrets or sensitive data are exposed.
-   [ ] API contract or UI behavior is documented where useful.
-   [ ] Related regression tests pass.

For a milestone, all required tasks must be complete and its exit
criteria must be met.

------------------------------------------------------------------------

## 13. How to update this roadmap

After each development session:

1.  Update only tasks that were actually completed and tested.
2.  Add bugs and their root causes to the bug tracker.
3.  Add a dated session-log entry.
4.  Record important architecture decisions.
5.  Keep unfinished work unchecked.
6.  If a task is blocked, write the blocker and what is needed to
    unblock it.
7.  Re-run relevant regression tests after changing authentication,
    orders, inventory, or payments.

### Current next action

**Start by inspecting the existing authentication implementation and
repository files.** Do not rewrite working code blindly. Identify what
registration, cookies, refresh rotation, and role authorization already
exist; update the checkboxes based on the code and tests; then implement
the highest-priority missing item.

------------------------------------------------------------------------

## 14. Current project summary

-   **Built:** Initial Next.js and Express applications, MongoDB
    connection, health endpoint, and core authentication/session flow.
-   **Tested:** Login, refresh, authenticated `/me`, logout, and
    rejection of the old access token after logout (reported passing).
-   **Fixed:** Missing JWT secret configuration and incorrect
    `.tostring()` method casing.
-   **Not yet demonstrated:** Complete seller onboarding, product
    catalog, cart, checkout, order processing, payment, and end-to-end
    customer purchase.
-   **Immediate focus:** Finish and harden authentication, then build
    seller onboarding and product management.
-   **MVP target:** One complete, secure customer-to-seller purchase
    workflow.
