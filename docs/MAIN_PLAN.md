
# MarketHub – Software Implementation Plan

**Project Name:** MarketHub  
**Project Type:** Multi-Vendor E-Commerce Marketplace  
**Architecture:** Modular Monolithic Architecture  
**Frontend:** Next.js App Router  
**Backend:** Node.js + Express.js  
**Database:** MongoDB + Mongoose  
**Primary Language:** JavaScript  
**Document Version:** 2.0  
**Status:** Development Planning

---

# 1. Project Overview

## 1.1 Objective

MarketHub is a multi-vendor e-commerce marketplace where customers can discover and purchase products from different sellers through a single platform.

The platform provides three primary user roles:

1. Customer
2. Seller
3. Admin

### Customer capabilities

- Register and verify email.
- Log in securely.
- Browse products and categories.
- Search and filter products.
- View detailed product information.
- Add products to cart.
- Purchase products from multiple sellers.
- Manage delivery addresses.
- Make payments through COD or online payment.
- View order history.
- Track orders.
- Manage account information.

### Seller capabilities

- Register and verify email.
- Submit seller application.
- Receive marketplace approval.
- Manage store profile.
- Create, update, and archive products.
- Upload product images.
- Manage product inventory.
- View customer orders.
- Process and update orders.
- Monitor sales performance.
- Analyze revenue and estimated profit.
- Create promotional offers.
- Request featured-product placement.

### Admin capabilities

- Manage customers.
- Review seller applications.
- Approve, reject, suspend, and reactivate sellers.
- Manage product listings.
- Moderate products.
- Manage categories.
- Monitor all orders.
- Monitor payments and transactions.
- Manage promotions and featured products.
- Send email announcements.
- Send in-app notifications.
- View marketplace analytics.
- Review audit logs.

## 1.2 Project Goals

- Build a reliable multi-vendor marketplace.
- Maintain clear separation between customer, seller, and admin permissions.
- Implement secure authentication and authorization.
- Support multi-seller checkout.
- Prevent inventory overselling.
- Maintain accurate financial records.
- Provide useful seller and admin analytics.
- Build a scalable and maintainable codebase.
- Follow practical software engineering principles.

---

# 2. Technology Stack

## 2.1 Frontend

| Technology | Responsibility |
|---|---|
| Next.js App Router | Routing, layouts, rendering |
| JavaScript | Application language |
| Tailwind CSS | Styling |
| shadcn/ui | Reusable UI components |
| Axios | Backend API communication |
| TanStack Query | Server-state management |
| React Hook Form | Form management |
| Zod | Form validation |
| Recharts | Analytics charts |
| Lucide React | Icons |

### Why Next.js?

Next.js provides:

- File-based routing.
- Nested layouts.
- Server Components.
- Client Components.
- SEO-friendly rendering.
- Built-in image optimization.
- Structured application organization.

Use Server Components where appropriate for public product and category pages.

Use Client Components for interactive features such as forms, cart controls, filters, and dashboards.

## 2.2 Backend

| Technology | Responsibility |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| JavaScript | Backend language |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| Multer | File upload handling |
| Cloudinary SDK | Image management |
| Helmet | Security headers |
| express-rate-limit | Rate limiting |
| Cookie-parser | Cookie handling |

## 2.3 External Services

| Service | Responsibility |
|---|---|
| MongoDB Atlas | Database hosting |
| Resend | Transactional emails |
| Razorpay | Online payments |
| Cloudinary | Product image storage |

## 2.4 Development Tools

- Git
- GitHub
- VS Code
- Postman
- ESLint
- Prettier
- Vitest
- Supertest

---

# 3. System Architecture

## 3.1 Architectural Style

Use a Modular Monolithic Architecture.

The system contains:

1. One Next.js frontend application.
2. One Express backend application.
3. One MongoDB database.
4. External integrations for payments, email, and media storage.

Backend modules should remain logically independent even though they run inside one Express application.

## 3.2 Architecture Diagram

```text
                 MARKETPLACE USERS
                         |
                         |
                 NEXT.JS FRONTEND
                         |
                  HTTPS API REQUESTS
                         |
                         |
                  EXPRESS BACKEND
                      /api/v1
                         |
       +-----------------+-----------------+
       |                 |                 |
    AUTH MODULE      PRODUCT MODULE    ORDER MODULE
       |                 |                 |
    USER MODULE      SELLER MODULE    PAYMENT MODULE
       |                 |                 |
       +-----------------+-----------------+
                         |
                  MONGOOSE MODELS
                         |
                      MONGODB
                         |
              EXTERNAL INTEGRATIONS
                         |
           +-------------+-------------+
           |             |             |
         RESEND      CLOUDINARY     RAZORPAY
```

## 3.3 Request Lifecycle

```text
Client Request
      |
Express Router
      |
Authentication Middleware
      |
Authorization Middleware
      |
Request Validation
      |
Controller
      |
Service Layer
      |
Mongoose Model
      |
MongoDB
      |
Response
```

## 3.4 Architectural Rules

1. Next.js handles frontend rendering, routing, layouts, and UI.
2. Express handles marketplace business logic.
3. Do not duplicate backend business logic inside Next.js route handlers.
4. Controllers handle HTTP requests and responses.
5. Services contain business logic.
6. Models define database structures.
7. Middleware handles authentication, authorization, validation, and errors.
8. Routes define API endpoints.
9. Utilities provide reusable functions.
10. All protected operations must be authorized by the backend.

---

# 4. Repository Structure

Create a monorepo-style repository with separate frontend and backend applications.

```text
markethub/
|
|-- client/
|   |
|   |-- public/
|   |
|   |-- src/
|       |
|       |-- app/
|       |   |
|       |   |-- (public)/
|       |   |   |-- page.js
|       |   |   |-- products/
|       |   |   |-- categories/
|       |   |
|       |   |-- (auth)/
|       |   |   |-- login/
|       |   |   |-- signup/
|       |   |   |-- verify-email/
|       |   |   |-- forgot-password/
|       |   |
|       |   |-- customer/
|       |   |   |-- dashboard/
|       |   |   |-- cart/
|       |   |   |-- checkout/
|       |   |   |-- orders/
|       |   |
|       |   |-- seller/
|       |   |   |-- dashboard/
|       |   |   |-- products/
|       |   |   |-- orders/
|       |   |   |-- analytics/
|       |   |
|       |   |-- admin/
|       |   |   |-- dashboard/
|       |   |   |-- sellers/
|       |   |   |-- products/
|       |   |   |-- orders/
|       |   |   |-- transactions/
|       |   |
|       |   |-- layout.js
|       |   |-- globals.css
|       |
|       |-- components/
|       |   |-- ui/
|       |   |-- layout/
|       |   |-- products/
|       |   |-- cart/
|       |   |-- dashboard/
|       |
|       |-- hooks/
|       |-- lib/
|       |-- services/
|       |-- context/
|       |-- schemas/
|       |-- utils/
|
|   |-- package.json
|
|-- server/
|   |
|   |-- src/
|       |
|       |-- config/
|       |
|       |-- modules/
|       |   |-- auth/
|       |   |-- users/
|       |   |-- sellers/
|       |   |-- products/
|       |   |-- categories/
|       |   |-- cart/
|       |   |-- orders/
|       |   |-- payments/
|       |   |-- inventory/
|       |   |-- analytics/
|       |   |-- promotions/
|       |   |-- notifications/
|       |   |-- admin/
|       |
|       |-- middleware/
|       |-- utils/
|       |-- jobs/
|       |-- app.js
|       |-- server.js
|
|   |-- package.json
|
|-- docs/
|   |-- SRS.md
|   |-- ARCHITECTURE.md
|   |-- DATABASE_SCHEMA.md
|   |-- API_DOCUMENTATION.md
|   |-- SECURITY.md
|   |-- IMPLEMENTATION_PLAN.md
|
|-- .gitignore
|-- README.md
```

## 4.1 Backend Module Convention

Each backend module should follow a consistent structure.

Example:

```text
products/
|
|-- product.model.js
|-- product.routes.js
|-- product.controller.js
|-- product.service.js
|-- product.validation.js
|-- product.test.js
```

### File responsibilities

- Model: Database schema and indexes.
- Routes: API endpoint definitions.
- Controller: HTTP request and response handling.
- Service: Business logic.
- Validation: Request validation schemas.
- Test: Unit and integration tests.

Add files when the module requires them rather than creating empty files for every module at the beginning.

---

# 5. Database Design

Use MongoDB with Mongoose.

Create separate collections for major business entities.

## 5.1 Users Collection

Purpose: Store authentication and basic account information.

Fields:

- name
- email
- passwordHash
- role
- isEmailVerified
- accountStatus
- createdAt
- updatedAt

Roles:

- customer
- seller
- admin

Account statuses:

- active
- suspended
- deactivated

Important rules:

- Email must be unique.
- Normalize email before storage.
- Never store plaintext passwords.
- Admin accounts must not be created through public registration.

## 5.2 SellerProfiles Collection

Purpose: Store seller-specific information.

Fields:

- userId
- storeName
- storeDescription
- contactNumber
- businessAddress
- applicationStatus
- approvedAt
- approvedBy
- rejectionReason
- createdAt
- updatedAt

Application statuses:

- pending
- approved
- rejected
- suspended

Rules:

- One seller profile per seller account.
- Only verified users can apply.
- Only admins can approve or reject applications.
- Suspended sellers cannot perform selling operations.

## 5.3 Products Collection

Fields:

- sellerId
- categoryId
- name
- slug
- description
- brand
- sku
- price
- costPrice
- stockQuantity
- images
- specifications
- tags
- isFeatured
- isFestivalSpecial
- moderationStatus
- isActive
- createdAt
- updatedAt

Moderation statuses:

- pending
- approved
- rejected
- archived

Rules:

- SKU should be unique per seller.
- Price must be greater than or equal to zero.
- Stock quantity cannot be negative.
- Only approved active products are publicly visible.
- Sellers can modify only their own products.
- Featured placement should follow admin approval or defined promotion rules.

## 5.4 Categories Collection

Fields:

- name
- slug
- description
- image
- parentCategoryId
- isActive
- createdAt
- updatedAt

Support parent and child categories.

## 5.5 Cart Collection

Fields:

- customerId
- items:
  - productId
  - sellerId
  - quantity
- updatedAt

Important:

- Cart prices must not be trusted during checkout.
- Product prices must be retrieved from the database.
- Validate stock before checkout.

## 5.6 Addresses Collection

Fields:

- customerId
- fullName
- phoneNumber
- addressLine1
- addressLine2
- city
- state
- postalCode
- country
- isDefault
- createdAt
- updatedAt

Store an address snapshot in orders to preserve historical delivery information.

## 5.7 CheckoutOrders Collection

Purpose: Represent one complete customer checkout.

Fields:

- customerId
- sellerOrderIds
- deliveryAddressSnapshot
- subtotal
- shippingAmount
- discountAmount
- totalAmount
- paymentMethod
- paymentStatus
- checkoutStatus
- createdAt
- updatedAt

## 5.8 SellerOrders Collection

Purpose: Represent seller-specific portions of a checkout.

Fields:

- checkoutOrderId
- sellerId
- customerId
- items:
  - productId
  - productNameSnapshot
  - productImageSnapshot
  - quantity
  - unitPriceSnapshot
  - unitCostSnapshot
  - subtotal
- sellerTotal
- orderStatus
- trackingInformation
- createdAt
- updatedAt

This structure allows one customer checkout to generate multiple seller-specific orders.

## 5.9 Payments Collection

Fields:

- checkoutOrderId
- customerId
- provider
- providerOrderId
- providerPaymentId
- amount
- currency
- paymentStatus
- signatureVerified
- createdAt
- updatedAt

Payment statuses:

- pending
- authorized
- paid
- failed
- refunded
- partially_refunded

## 5.10 Additional Collections

### InventoryTransactions

Track stock additions, deductions, reservations, and restorations.

### Promotions

Store discount campaigns and promotional information.

### Reviews

Store customer product ratings and feedback.

### Notifications

Store in-app notifications.

### EmailCampaigns

Store admin email announcements and campaign information.

### AuditLogs

Record important seller and admin activities.

### Authentication Tokens

Store hashed refresh tokens and relevant expiry/revocation data. Email verification and password-reset tokens should also be stored as hashes with expiry.

## 5.11 Database Indexing

Create appropriate indexes for:

- Unique normalized user email.
- Seller userId.
- Product sellerId.
- Product categoryId.
- Product moderationStatus.
- Product price.
- Product creation date.
- Product SKU per seller.
- Customer order history.
- Seller order listing.
- Payment provider order ID.
- Inventory transaction product ID.

Use MongoDB transactions for multi-document operations when the deployment supports transactions.

---

# 6. Authentication and Authorization

Authentication must be completed before implementing protected marketplace modules.

## 6.1 Registration Workflow

1. User opens registration.
2. User enters name, email, and password.
3. User selects customer or seller.
4. Backend validates the request.
5. Backend normalizes the email.
6. Backend checks for an existing account.
7. Password is hashed using bcrypt.
8. User record is created.
9. Backend generates a cryptographically secure verification token.
10. Only the token hash and expiry are stored.
11. Resend sends a verification email.
12. User clicks the verification link.
13. Backend validates the token and expiry.
14. Email is marked as verified.
15. Verification token is invalidated.

## 6.2 Seller Registration Workflow

1. Seller registers.
2. Seller verifies email.
3. Seller completes store information.
4. Seller submits an application.
5. Application status becomes pending.
6. Admin reviews the application.
7. Admin approves or rejects the application.
8. Seller receives notification.
9. Approved seller gains access to selling functionality.

Email verification and seller approval are separate processes.

## 6.3 Login Workflow

1. User enters email and password.
2. Backend retrieves the user.
3. bcrypt verifies the password.
4. Backend checks email verification.
5. Backend checks account status.
6. Backend checks seller approval where applicable.
7. Backend issues an access token.
8. Backend issues a refresh token.
9. Secure authentication cookies are configured.
10. Frontend retrieves authenticated user information.

## 6.4 Token Security

Use:

- Short-lived access tokens.
- Rotating refresh tokens.
- HttpOnly cookies.
- Secure cookies in production.
- Appropriate SameSite policy.
- Refresh-token hashes in the database.
- Refresh-token revocation.
- Token reuse detection.
- Logout functionality.
- Password-reset workflow.
- Login rate limiting.

For cross-origin Next.js and Express deployments, configure CORS, cookie domains, credentials, and CSRF protection carefully.

Never store raw passwords or raw refresh tokens in plaintext.

## 6.5 Authorization Rules

| Operation | Customer | Seller | Admin |
|---|---|---|---|
| Browse products | Yes | Yes | Yes |
| Purchase products | Yes | No | No |
| Manage own cart | Yes | No | No |
| Create products | No | Approved only | Yes |
| Modify own products | No | Yes | Yes |
| Manage own orders | No | Yes | Yes |
| View all orders | No | No | Yes |
| Approve sellers | No | No | Yes |
| Moderate products | No | No | Yes |
| Manage marketplace users | No | No | Yes |

All permissions must be validated by backend middleware and service logic.

---

# 7. Module-by-Module Implementation

## Phase 1: Project Setup

Tasks:

1. Create GitHub repository.
2. Initialize Next.js frontend.
3. Initialize Express backend.
4. Install required dependencies.
5. Configure environment variables.
6. Connect MongoDB.
7. Create Express application.
8. Configure middleware.
9. Add global error handling.
10. Add health-check API.
11. Configure frontend API communication.
12. Configure ESLint and Prettier.
13. Create initial documentation.

Acceptance criteria:

- Frontend runs successfully.
- Backend runs successfully.
- MongoDB connection works.
- Health-check endpoint returns success.
- Frontend communicates with backend.
- Environment variables are not committed.

## Phase 2: Authentication

Tasks:

1. Create User model.
2. Implement signup.
3. Implement password hashing.
4. Implement email verification.
5. Implement resend verification.
6. Implement login.
7. Implement access-token generation.
8. Implement refresh-token rotation.
9. Implement logout.
10. Implement forgot-password.
11. Implement reset-password.
12. Implement authentication middleware.
13. Implement role-based authorization.
14. Implement current-user endpoint.

Acceptance criteria:

- Customers and sellers can register.
- Verification emails are delivered.
- Duplicate emails are rejected.
- Unverified users cannot perform protected actions.
- Users can log in.
- Refresh and logout work.
- Admin privileges cannot be self-assigned.

## Phase 3: Seller Management

Tasks:

1. Create SellerProfile model.
2. Create seller application API.
3. Create seller profile API.
4. Create admin seller listing API.
5. Implement application review.
6. Implement approve/reject APIs.
7. Implement suspension/reactivation.
8. Implement seller notifications.
9. Implement audit logging.
10. Add authorization checks.

Acceptance criteria:

- Sellers can submit applications.
- Pending sellers cannot publish products.
- Admin can approve or reject.
- Approved sellers can access seller features.
- Suspended sellers lose selling permissions.

## Phase 4: Product Management

Tasks:

1. Create Product model.
2. Create Category model.
3. Implement product creation.
4. Implement product listing.
5. Implement product detail.
6. Implement product update.
7. Implement product archival.
8. Implement Cloudinary image uploads.
9. Implement category filtering.
10. Implement price filtering.
11. Implement keyword search.
12. Implement sorting.
13. Implement pagination.
14. Implement admin product moderation.
15. Implement featured-product approval rules.

Acceptance criteria:

- Approved sellers can create products.
- Sellers can only modify their own products.
- Customers can view approved active products.
- Products support images and specifications.
- Search and filters work.
- Admin can reject inappropriate listings.

## Phase 5: Customer Shopping

Tasks:

1. Create Address model.
2. Create Cart model.
3. Implement add-to-cart API.
4. Implement remove-from-cart API.
5. Implement quantity update.
6. Implement cart retrieval.
7. Validate stock availability.
8. Implement checkout summary.
9. Recalculate prices server-side.
10. Validate discounts and shipping costs.

Acceptance criteria:

- Customers can add products to their cart.
- Quantity updates work.
- Invalid quantities are rejected.
- Stock is validated.
- Product prices are recalculated by the backend.

## Phase 6: Order Management and Inventory

Tasks:

1. Create CheckoutOrder model.
2. Create SellerOrder model.
3. Create InventoryTransaction model.
4. Implement checkout service.
5. Group cart items by seller.
6. Validate all products and stock.
7. Create separate seller orders.
8. Store historical product snapshots.
9. Implement customer order history.
10. Implement seller order listing.
11. Implement seller order status updates.
12. Implement admin order monitoring.
13. Implement cancellation rules.
14. Implement inventory updates.
15. Implement stock restoration for eligible cancellations.

Order lifecycle:

```text
Placed
  |
Confirmed
  |
Processing
  |
Shipped
  |
Delivered
```

Additional statuses:

- Cancelled
- Return Requested
- Returned
- Refunded

Acceptance criteria:

- One checkout can contain products from multiple sellers.
- Each seller receives separate order records.
- Sellers see only their own orders.
- Admin sees all orders.
- Stock cannot be oversold.
- Order history is preserved.
- Eligible cancellations restore stock exactly once.

Use MongoDB transactions for operations that modify multiple documents together. Use conditional stock updates to prevent concurrent purchases from overselling inventory.

## Phase 7: Payment Integration

Start with Cash on Delivery.

Tasks:

1. Implement COD checkout.
2. Implement payment records.
3. Integrate Razorpay test environment.
4. Create payment orders on the backend.
5. Verify payment signatures.
6. Process payment webhooks.
7. Handle payment failures.
8. Prevent duplicate payment processing.
9. Handle payment amount mismatches.
10. Implement refund records.

Acceptance criteria:

- COD orders can be placed.
- Razorpay test payments work.
- Payment status is verified server-side.
- Duplicate webhook events are handled safely.
- Failed payments are not marked paid.
- Payment amount matches the actual checkout amount.

Do not implement real seller bank payouts in this phase.

## Phase 8: Seller Dashboard

### Overview

- Total products.
- Total orders.
- Units sold.
- Available inventory.
- Pending orders.
- Revenue.
- Estimated profit.

### Product Management

- Add product.
- Edit product.
- Archive product.
- Manage images.
- Manage quantity.

### Orders

- View orders.
- Confirm orders.
- Process orders.
- Update shipment status.
- View order history.

### Analytics

- Daily sales.
- Weekly sales.
- Monthly sales.
- Revenue trends.
- Best-selling products.
- Low-stock products.
- Units sold versus remaining units.
- Estimated profit.

### Promotions

- Festival specials.
- Discount campaigns.
- Featured-product requests.

Acceptance criteria:

- Seller dashboard shows only seller-specific data.
- Analytics are calculated using actual database records.
- Date filters work.
- Historical sales are not affected by later product price changes.
- Estimated profit is distinguished from revenue.

## Phase 9: Admin Dashboard

### Overview

- Total customers.
- Total sellers.
- Approved sellers.
- Pending seller applications.
- Total products.
- Total orders.
- Gross merchandise value.
- Platform commission.
- Payment statistics.

### Seller Management

- Approve applications.
- Reject applications.
- Suspend sellers.
- Reactivate sellers.

### Product Management

- View all products.
- Approve/reject listings.
- Remove listings.
- Manage categories.
- Manage featured products.

### Order Management

- View all orders.
- Filter by seller.
- Filter by customer.
- Filter by order status.
- Monitor delivery and cancellation.

### Transaction Management

- View payments.
- View failed transactions.
- View refunds.
- Reconcile payment records.

### Communication

- Send email announcements.
- Target selected sellers.
- Target selected customers.
- Send in-app notifications.

### Audit

- Admin activity records.
- Seller status changes.
- Product moderation history.
- Important transaction events.

Acceptance criteria:

- Admin can access authorized marketplace information.
- Admin actions are recorded.
- Communication targets are validated.
- Financial reports distinguish GMV, commission, and profit.

## Phase 10: Frontend Integration

Implement the interfaces in this order:

1. Public landing page.
2. Signup and login.
3. Email verification page.
4. Forgot-password page.
5. Reset-password page.
6. Customer marketplace.
7. Product listing page.
8. Product detail page.
9. Cart.
10. Checkout.
11. Customer order history.
12. Seller application.
13. Seller dashboard.
14. Admin dashboard.

Use separate layouts for:

- Public marketplace.
- Authentication.
- Customer.
- Seller dashboard.
- Admin dashboard.

Implement loading, empty, error, and success states for every major page.

## Phase 11: Testing and Security

Tasks:

1. Write unit tests.
2. Write API integration tests.
3. Test authentication and authorization.
4. Test seller resource ownership.
5. Test multi-seller checkout.
6. Test concurrent stock updates.
7. Test payment failures.
8. Test duplicate webhooks.
9. Test analytics calculations.
10. Test frontend workflows.
11. Perform security review.

## Phase 12: Deployment

Tasks:

1. Prepare production environment variables.
2. Deploy Express backend.
3. Configure production MongoDB.
4. Configure Cloudinary.
5. Configure Resend.
6. Configure Razorpay test mode.
7. Test backend APIs.
8. Configure CORS and cookie settings.
9. Deploy Next.js frontend.
10. Configure frontend API base URL.
11. Test authentication.
12. Test checkout.
13. Test payment webhooks.
14. Update documentation.

---

# 8. API Design

Base API prefix:

```text
/api/v1
```

## 8.1 Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/register | Register account |
| POST | /auth/verify-email | Verify email |
| POST | /auth/resend-verification | Resend verification |
| POST | /auth/login | Login |
| POST | /auth/refresh | Refresh session |
| POST | /auth/logout | Logout |
| POST | /auth/forgot-password | Request reset |
| POST | /auth/reset-password | Reset password |
| GET | /auth/me | Get current user |

## 8.2 Seller APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /sellers/apply | Submit application |
| GET | /sellers/profile | Get seller profile |
| PATCH | /sellers/profile | Update profile |
| GET | /sellers/products | Get own products |
| GET | /sellers/orders | Get own orders |
| PATCH | /sellers/orders/:id/status | Update order |
| GET | /sellers/analytics/overview | Overview |
| GET | /sellers/analytics/sales | Sales report |
| GET | /sellers/analytics/products | Product report |

## 8.3 Product APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /products | List products |
| GET | /products/:id | Product detail |
| POST | /products | Create product |
| PATCH | /products/:id | Update product |
| DELETE | /products/:id | Archive product |
| GET | /categories | List categories |
| GET | /categories/:slug | Category detail |

## 8.4 Cart APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /cart | Get cart |
| POST | /cart/items | Add item |
| PATCH | /cart/items/:id | Update quantity |
| DELETE | /cart/items/:id | Remove item |

## 8.5 Checkout and Order APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /checkout | Create checkout |
| GET | /orders | Order history |
| GET | /orders/:id | Order detail |
| POST | /orders/:id/cancel | Cancel order |
| GET | /orders/:id/tracking | Tracking details |

## 8.6 Payment APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /payments/create-order | Create payment order |
| POST | /payments/verify | Verify payment |
| POST | /payments/webhook | Process webhook |

## 8.7 Admin APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /admin/overview | Marketplace overview |
| GET | /admin/users | List users |
| GET | /admin/sellers | List sellers |
| PATCH | /admin/sellers/:id/approve | Approve seller |
| PATCH | /admin/sellers/:id/reject | Reject seller |
| PATCH | /admin/sellers/:id/suspend | Suspend seller |
| GET | /admin/products | List all products |
| PATCH | /admin/products/:id/moderate | Moderate product |
| GET | /admin/orders | List all orders |
| GET | /admin/transactions | Transaction records |
| POST | /admin/notifications | Send notifications |
| POST | /admin/email-campaigns | Send email campaigns |

All endpoints must enforce authentication, authorization, input validation, and resource ownership rules.

---

# 9. Security Requirements

Implement security throughout development.

1. Password hashing using bcrypt.
2. JWT validation.
3. Refresh-token rotation.
4. Email verification.
5. Role-based authorization.
6. Resource ownership validation.
7. Zod request validation.
8. Rate limiting.
9. CORS configuration.
10. Helmet security headers.
11. Request size limits.
12. Secure cookies.
13. CSRF protection where applicable.
14. Payment signature verification.
15. Webhook idempotency.
16. Inventory concurrency control.
17. Admin audit logs.
18. Secure environment variables.
19. Protection against unauthorized resource access.
20. Server-side price and discount calculations.

Important security rules:

- Never trust roles submitted by the frontend.
- Never trust prices submitted by the frontend.
- Never trust payment success messages from the browser.
- Never expose secret keys.
- Never allow a seller to modify another seller's resources.
- Never rely only on frontend route protection.

---

# 10. Testing Strategy

Use:

- Vitest for unit testing.
- Supertest for API integration testing.
- Postman for manual API testing.

## 10.1 Authentication Tests

- Valid signup.
- Duplicate email.
- Invalid email.
- Weak password.
- Invalid verification token.
- Expired verification token.
- Incorrect password.
- Suspended account.
- Refresh-token reuse.
- Logout and token revocation.

## 10.2 Authorization Tests

- Customer accessing seller APIs.
- Seller accessing admin APIs.
- Seller modifying another seller's product.
- Unapproved seller creating products.
- Customer accessing another customer's order.
- Suspended seller updating products.

## 10.3 Shopping Tests

- Add product to cart.
- Update quantity.
- Insufficient stock.
- Multiple sellers in checkout.
- Price changes between cart and checkout.
- Concurrent purchase of last item.
- Cancellation and stock restoration.

## 10.4 Payment Tests

- Successful payment.
- Failed payment.
- Invalid signature.
- Duplicate webhook.
- Payment amount mismatch.
- Refund status update.

## 10.5 Analytics Tests

- Correct revenue.
- Correct units sold.
- Correct remaining stock.
- Correct product ranking.
- Correct seller isolation.
- Correct date-range calculations.

Every major business operation should have successful and failure test cases.

---

# 11. Development Milestones

| Milestone | Deliverable |
|---|---|
| M1 | Next.js, Express, and MongoDB foundation |
| M2 | Authentication and email verification |
| M3 | Seller onboarding and approval |
| M4 | Product CRUD and discovery |
| M5 | Customer marketplace and cart |
| M6 | Checkout, orders, and inventory |
| M7 | COD and Razorpay test payments |
| M8 | Seller dashboard |
| M9 | Admin dashboard |
| M10 | Analytics and communications |
| M11 | Automated testing and security |
| M12 | Deployment and documentation |

## 11.1 Development Workflow

Follow this implementation loop for every module:

1. Understand the requirement.
2. Design the database schema.
3. Design the API contract.
4. Implement backend models.
5. Implement validation.
6. Implement service logic.
7. Implement controllers and routes.
8. Test APIs with Postman.
9. Write automated tests.
10. Build the Next.js frontend.
11. Integrate frontend and backend.
12. Test the complete workflow.
13. Review security and error handling.
14. Commit working code.
15. Update documentation.

Do not move to the next milestone until the current milestone passes its acceptance criteria.

---

# 12. Deployment Plan

## 12.1 Deployment Services

| Component | Service |
|---|---|
| Frontend | Vercel |
| Backend | Render or equivalent |
| Database | MongoDB Atlas |
| Media | Cloudinary |
| Email | Resend |
| Payment | Razorpay |

## 12.2 Environment Variables

### Backend

```env
NODE_ENV=development
PORT=4000

DATABASE_URL=

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
ACCESS_TOKEN_EXPIRES_IN=
REFRESH_TOKEN_EXPIRES_IN=

CLIENT_URL=
APP_URL=

RESEND_API_KEY=
EMAIL_FROM=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

### Frontend

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

Never expose private secrets through `NEXT_PUBLIC_` environment variables.

Use separate development, test, and production credentials.

## 12.3 Deployment Sequence

1. Create production MongoDB database.
2. Configure backend environment variables.
3. Deploy Express backend.
4. Test backend APIs independently.
5. Configure production CORS and cookies.
6. Deploy Next.js frontend.
7. Configure frontend API URL.
8. Test login and logout.
9. Test customer checkout.
10. Test seller order management.
11. Test payment webhooks.
12. Verify production logs and error handling.

---

# 13. Final MVP Definition

The first production-like MVP is complete when:

- Customers can register and verify email.
- Sellers can register and verify email.
- Sellers can submit applications.
- Admin can approve and reject sellers.
- Customers can discover and filter products.
- Sellers can create and manage products.
- Admin can moderate products.
- Customers can add products to their carts.
- Customers can purchase products.
- COD checkout works.
- Razorpay test payments work.
- Multiple sellers can receive their respective portions of one checkout.
- Sellers can manage their own orders.
- Admin can manage users, sellers, products, orders, and transactions.
- Inventory updates work reliably.
- Authentication and authorization tests pass.
- Critical business workflows pass automated tests.
- The frontend and backend are deployed.

---

# 14. Release Strategy

## Release 1 – Core Marketplace (MVP)

- Authentication.
- Email verification.
- Seller onboarding.
- Admin seller approval.
- Product CRUD.
- Product search and filtering.
- Cart.
- Checkout.
- Multi-seller orders.
- COD.
- Razorpay test integration.
- Seller order management.
- Basic admin management.

## Release 2 – Business Management

- Seller analytics.
- Admin analytics.
- Inventory insights.
- Featured products.
- Festival specials.
- Email announcements.
- In-app notifications.
- Audit logs.
- Business reports.

## Release 3 – Advanced Marketplace

- Seller payouts and settlements.
- Commission management.
- Returns and refunds workflow.
- Real-time notifications.
- Product reviews and ratings.
- Advanced marketing campaigns.
- Advanced financial reporting.

---

# 15. Important Engineering Decisions

| Challenge | Decision |
|---|---|
| Public admin registration | Prohibited |
| Seller approval | Separate from email verification |
| Seller product ownership | Enforced by backend |
| Multiple sellers in checkout | Parent checkout with child seller orders |
| Product price changes | Historical order snapshots |
| Inventory overselling | Atomic conditional updates |
| Multi-document checkout | MongoDB transactions |
| Payment verification | Backend signature verification |
| Duplicate payment webhooks | Idempotent processing |
| Featured products | Admin approval or promotion rules |
| Financial analytics | Separate GMV, revenue, commission, and profit |
| Frontend security | Backend authorization remains authoritative |
| Authentication cookies | Secure configuration and CSRF protection |

---

# 16. Recommended First Implementation Target

Before implementing every feature, build one complete vertical workflow.

```text
Customer Registration
        |
Email Verification
        |
Customer Login
        |
Browse Products
        |
Select Product
        |
Add to Cart
        |
Checkout
        |
Create Order
        |
Seller Receives Order
        |
Seller Processes Order
        |
Customer Views Order Status
```

This workflow validates the most important marketplace functionality.

Only after this workflow works reliably should advanced analytics, marketing automation, payouts, and other secondary features be prioritized.

---

# 17. Project Completion Criteria

MarketHub should not be considered production-ready just because its pages and dashboards render correctly.

Completion requires:

- Correct database relationships.
- Secure authentication.
- Correct authorization.
- Reliable order creation.
- Safe inventory updates.
- Correct payment verification.
- Duplicate-event protection.
- Accurate financial calculations.
- Automated tests.
- Production configuration.
- Error handling and logging.
- Technical documentation.

The goal is to build a reliable, maintainable, and demonstrable marketplace using practical software engineering principles.
