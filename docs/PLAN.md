# MarketHub – Software Implementation Plan

## 1. Project Overview

**Project Name:** MarketHub  
**Project Type:** Multi-Vendor E-Commerce Marketplace  
**Architecture:** Modular Monolithic Architecture  
**Stack:** MongoDB, Express.js, React.js, Node.js

### Objective

Build a multi-vendor e-commerce marketplace where:

- Customers can register, verify their email, discover products, purchase products, and track orders.
- Sellers can register, verify their email, apply for marketplace approval, manage products, handle orders, monitor inventory, and analyze business performance.
- Administrators can manage customers, sellers, products, orders, payments, promotions, communications, and marketplace analytics.

### Primary Roles

1. Customer
2. Seller
3. Admin

---

# 2. Technology Stack

## Frontend

- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- TanStack Query
- React Hook Form
- Zod
- Recharts
- Lucide React

## Backend

- Node.js
- Express.js
- JavaScript
- MongoDB
- Mongoose
- JWT
- bcrypt
- Zod
- Multer
- Cloudinary

## External Services

- Resend: Email verification and notifications
- Razorpay: Online payment processing
- Cloudinary: Product image storage
- MongoDB Atlas: Database hosting

## Development Tools

- Git and GitHub
- Postman
- VS Code
- ESLint
- Prettier
- Vitest
- Supertest

---

# 3. System Architecture

Use a modular monolithic architecture.

The application will have:

1. One React frontend.
2. One Express backend.
3. One MongoDB database.
4. External integrations for email, image storage, and payments.

Backend modules should remain logically independent even though they run inside one application.

### Request lifecycle

Client Request → Express Router → Authentication Middleware → Authorization Middleware → Validation → Controller → Service → Mongoose Model → MongoDB → Response

### Architectural rules

- Controllers handle HTTP requests and responses.
- Services contain business logic.
- Models define database structures.
- Middleware handles authentication, authorization, validation, and errors.
- Routes define API endpoints.
- Utilities provide reusable functions.

Do not put all business logic inside controllers.

---

# 4. Repository Structure

Create a monorepo-style project with separate frontend and backend applications.

```text
markethub/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   ├── products/
│   │   │   ├── cart/
│   │   │   └── dashboard/
│   │   │
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── customer/
│   │   │   ├── seller/
│   │   │   └── admin/
│   │   │
│   │   ├── layouts/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── schemas/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── sellers/
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── cart/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   ├── inventory/
│   │   │   ├── analytics/
│   │   │   ├── promotions/
│   │   │   ├── notifications/
│   │   │   └── admin/
│   │   │
│   │   ├── middleware/
│   │   ├── utils/
│   │   ├── jobs/
│   │   ├── app.js
│   │   └── server.js
│   │
│   └── package.json
│
├── docs/
│   ├── SRS.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── API_DOCUMENTATION.md
│   └── IMPLEMENTATION_PLAN.md
│
├── .gitignore
└── README.md
```

Each backend module should follow a consistent internal structure:

```text
products/
├── product.model.js
├── product.routes.js
├── product.controller.js
├── product.service.js
├── product.validation.js
└── product.test.js
```

---

# 5. Database Design

Use separate collections for the major business entities.

## 5.1 Users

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

Important: Admin privileges must never be assigned through public registration.

## 5.2 Seller Profiles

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

Application statuses:

- pending
- approved
- rejected
- suspended

## 5.3 Products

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

Product moderation statuses:

- pending
- approved
- rejected
- archived

## 5.4 Categories

Fields:

- name
- slug
- description
- image
- parentCategoryId
- isActive

## 5.5 Cart

Fields:

- customerId
- items
  - productId
  - sellerId
  - quantity
- updatedAt

## 5.6 Orders

Use a parent checkout record and separate seller-specific order records.

### Checkout Order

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

### Seller Order

Fields:

- checkoutOrderId
- sellerId
- customerId
- items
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

This separation allows each seller to manage only their own orders.

## 5.7 Payments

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

Payment statuses:

- pending
- authorized
- paid
- failed
- refunded
- partially_refunded

## 5.8 Additional Collections

- Addresses
- Reviews
- Promotions
- Notifications
- EmailCampaigns
- InventoryTransactions
- AuditLogs

Important database constraints:

- Unique email addresses.
- Unique product SKU per seller.
- Indexed product search fields.
- Indexed sellerId and customerId.
- Indexed order status and creation date.
- Appropriate references and validation.
- Transactions for multi-document checkout and inventory operations.

---

# 6. Complete Authentication Implementation

Authentication must be completed before other protected modules.

## Registration workflow

1. User opens registration.
2. Enters name, email, password.
3. Selects customer or seller.
4. Backend validates the request.
5. Password is hashed using bcrypt.
6. User record is created.
7. Backend generates a cryptographically secure verification token.
8. Store only a hash of the token with its expiry.
9. Send a verification email using Resend.
10. User clicks the verification link.
11. Backend validates the token.
12. Mark email as verified.
13. Delete or invalidate the verification token.

## Seller registration

After successful email verification:

1. Seller completes store profile.
2. Application is submitted.
3. Seller status becomes pending.
4. Admin reviews application.
5. Admin approves or rejects.
6. Approved seller receives notification.
7. Seller gains access to seller functionality.

## Login workflow

1. User enters email and password.
2. Backend retrieves the user.
3. bcrypt verifies password.
4. Check email verification.
5. Check account status.
6. Check seller approval when applicable.
7. Issue JWT access token.
8. Issue refresh token.
9. Return authenticated account information.

## Token security

Recommended:

- Short-lived access token.
- Rotating refresh token.
- HttpOnly, Secure cookies.
- SameSite cookie policy.
- Refresh-token revocation.
- Logout endpoint.
- Rate limiting.
- Secure password-reset workflow.

Never store passwords or raw refresh tokens in plaintext.

---

# 7. Module-by-Module Implementation

## Phase 1: Project Setup

Tasks:

1. Create GitHub repository.
2. Initialize client using Vite.
3. Initialize server using npm.
4. Install required dependencies.
5. Configure environment variables.
6. Connect MongoDB.
7. Create Express application.
8. Add global error handling.
9. Add health-check API.
10. Test frontend-backend communication.

Acceptance criteria:

- Frontend runs successfully.
- Backend runs successfully.
- MongoDB connection works.
- Health-check endpoint returns success.
- Environment variables are not committed.

## Phase 2: Authentication

Tasks:

1. Create User model.
2. Implement signup.
3. Implement password hashing.
4. Implement email verification.
5. Implement login.
6. Implement access-token generation.
7. Implement refresh-token rotation.
8. Implement logout.
9. Implement forgot-password.
10. Implement reset-password.
11. Implement authentication middleware.
12. Implement role-based authorization.

Acceptance criteria:

- Users can register.
- Verification emails are delivered.
- Unverified users cannot access protected functionality.
- Users can log in.
- Invalid credentials are rejected.
- Refresh and logout work.
- Admin privileges cannot be self-assigned.

## Phase 3: Seller Management

Tasks:

1. Create Seller Profile model.
2. Create seller application API.
3. Create seller profile update API.
4. Create admin seller listing API.
5. Implement application review.
6. Implement approve/reject APIs.
7. Implement suspension/reactivation.
8. Implement seller notifications.
9. Add authorization checks.

Acceptance criteria:

- Seller can submit an application.
- Pending seller cannot publish products.
- Admin can approve or reject.
- Approved seller can access seller features.
- Suspended seller loses selling permissions.

## Phase 4: Product Management

Tasks:

1. Create Product model.
2. Create Category model.
3. Implement product creation.
4. Implement product listing.
5. Implement product detail.
6. Implement product update.
7. Implement product archival.
8. Implement image uploads.
9. Implement category filtering.
10. Implement price filtering.
11. Implement keyword search.
12. Implement sorting and pagination.
13. Implement admin product moderation.

Acceptance criteria:

- Approved sellers can create products.
- Sellers can only modify their own products.
- Customers can view approved active products.
- Products support images and specifications.
- Search and filters work.
- Admin can remove or reject inappropriate listings.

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
9. Validate prices and discounts server-side.

Acceptance criteria:

- Customers can add products to their cart.
- Quantity updates work.
- Invalid quantities are rejected.
- Stock is validated.
- Product prices are recalculated on the backend.

## Phase 6: Order Management

Tasks:

1. Create Checkout Order model.
2. Create Seller Order model.
3. Implement checkout service.
4. Group cart items by seller.
5. Create separate seller orders.
6. Store historical product snapshots.
7. Implement order history.
8. Implement seller order listing.
9. Implement seller order status updates.
10. Implement admin order monitoring.
11. Implement cancellation rules.
12. Implement inventory updates.

Order lifecycle:

Placed → Confirmed → Processing → Shipped → Delivered

Additional states:

- Cancelled
- Return Requested
- Returned
- Refunded

Acceptance criteria:

- A customer can purchase from multiple sellers in one checkout.
- Each seller sees only their own orders.
- Admin sees all orders.
- Stock cannot be oversold.
- Order history is preserved.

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
9. Implement refund records.

Acceptance criteria:

- COD orders can be placed.
- Razorpay test payments work.
- Payment status is verified server-side.
- Duplicate webhook events are handled safely.
- Failed payments do not create falsely paid orders.

Do not implement real seller bank payouts in this phase.

## Phase 8: Seller Dashboard

Sections:

### Overview

- Total products
- Total sales
- Units sold
- Available inventory
- Pending orders
- Revenue
- Estimated profit

### Product Management

- Add product
- Edit product
- Archive product
- Manage images
- Manage quantity

### Orders

- View orders
- Confirm orders
- Process orders
- Update shipment status
- View order history

### Analytics

- Daily sales
- Weekly sales
- Monthly sales
- Revenue trends
- Best-selling products
- Low-stock products
- Units sold versus remaining units
- Estimated profit

### Promotions

- Festival specials
- Discount campaigns
- Featured-product requests

Acceptance criteria:

- Seller dashboard shows only seller-specific data.
- Analytics are calculated using actual database records.
- Date filters work.
- Historical sales are not affected by later product price changes.

## Phase 9: Admin Dashboard

Sections:

### Overview

- Total customers
- Total sellers
- Approved sellers
- Pending seller applications
- Total products
- Total orders
- Gross merchandise value
- Platform commission
- Payment statistics

### Seller Management

- Approve applications
- Reject applications
- Suspend sellers
- Reactivate sellers

### Product Management

- View all products
- Approve/reject listings
- Remove listings
- Manage categories
- Manage featured products

### Order Management

- View all orders
- Filter by seller
- Filter by customer
- Filter by order status
- Monitor delivery and cancellation

### Transaction Management

- View payments
- View failed transactions
- View refunds
- Reconcile payment records

### Communication

- Send email announcements
- Target selected sellers
- Target selected customers
- Send in-app notifications

### Audit

- Admin activity records
- Seller status changes
- Product moderation history
- Important transaction events

Acceptance criteria:

- Admin can access all authorized marketplace information.
- Admin actions are recorded.
- Communication targets are validated.
- Financial reports distinguish GMV from actual platform revenue.

## Phase 10: Frontend Integration

Implement the interfaces in this order:

1. Public landing page.
2. Signup and login.
3. Email verification page.
4. Customer marketplace.
5. Product detail page.
6. Cart and checkout.
7. Customer order history.
8. Seller application.
9. Seller dashboard.
10. Admin dashboard.

Implement loading, empty, error, and success states for every major page.

---

# 8. API Design

Use versioned API routes:

`/api/v1/`

### Authentication

- POST `/auth/register`
- POST `/auth/verify-email`
- POST `/auth/resend-verification`
- POST `/auth/login`
- POST `/auth/refresh`
- POST `/auth/logout`
- POST `/auth/forgot-password`
- POST `/auth/reset-password`
- GET `/auth/me`

### Seller

- POST `/sellers/apply`
- GET `/sellers/profile`
- PATCH `/sellers/profile`
- GET `/sellers/products`
- GET `/sellers/orders`
- PATCH `/sellers/orders/:id/status`
- GET `/sellers/analytics/overview`
- GET `/sellers/analytics/sales`
- GET `/sellers/analytics/products`

### Products

- GET `/products`
- GET `/products/:id`
- POST `/products`
- PATCH `/products/:id`
- DELETE `/products/:id`
- GET `/products/search`

### Cart

- GET `/cart`
- POST `/cart/items`
- PATCH `/cart/items/:id`
- DELETE `/cart/items/:id`

### Checkout and Orders

- POST `/checkout`
- GET `/orders`
- GET `/orders/:id`
- POST `/orders/:id/cancel`
- GET `/orders/:id/tracking`

### Payments

- POST `/payments/create-order`
- POST `/payments/verify`
- POST `/payments/webhook`

### Admin

- GET `/admin/overview`
- GET `/admin/users`
- GET `/admin/sellers`
- PATCH `/admin/sellers/:id/approve`
- PATCH `/admin/sellers/:id/reject`
- PATCH `/admin/sellers/:id/suspend`
- GET `/admin/products`
- PATCH `/admin/products/:id/moderate`
- GET `/admin/orders`
- GET `/admin/transactions`
- POST `/admin/notifications`
- POST `/admin/email-campaigns`

All endpoints must enforce appropriate authorization, input validation, and ownership rules.

---

# 9. Security Requirements

Implement these controls throughout development:

1. Password hashing.
2. JWT validation.
3. Refresh-token rotation.
4. Email verification.
5. Role-based authorization.
6. Resource ownership validation.
7. Input validation and sanitization.
8. Rate limiting.
9. CORS configuration.
10. Secure HTTP headers.
11. Request size limits.
12. Payment signature verification.
13. Webhook idempotency.
14. Inventory concurrency control.
15. Admin audit logs.
16. Secure environment variables.

Do not rely on frontend route protection as a security mechanism.

---

# 10. Testing Strategy

Use:

- Vitest for unit testing.
- Supertest for API integration testing.
- Postman for manual API testing.

### Authentication tests

- Valid signup
- Duplicate email
- Invalid email
- Weak password
- Invalid verification token
- Expired verification token
- Incorrect password
- Suspended account

### Authorization tests

- Customer accessing seller routes
- Seller accessing admin routes
- Seller modifying another seller's product
- Unapproved seller creating a product
- Customer modifying another customer's order

### Shopping tests

- Add product to cart
- Update quantity
- Insufficient stock
- Multiple sellers in checkout
- Price changes between cart and checkout
- Concurrent purchase of last item

### Payment tests

- Successful payment
- Failed payment
- Invalid signature
- Duplicate webhook
- Payment amount mismatch
- Refund status update

### Analytics tests

- Correct revenue
- Correct units sold
- Correct remaining stock
- Correct product ranking
- Correct seller isolation

---

# 11. Development Milestones

Recommended order of implementation:

| Milestone | Deliverable |
|---|---|
| M1 | Project setup and MongoDB |
| M2 | Authentication and verification |
| M3 | Seller onboarding and approval |
| M4 | Product CRUD and discovery |
| M5 | Cart and checkout |
| M6 | Orders and inventory |
| M7 | COD and Razorpay testing |
| M8 | Seller dashboard |
| M9 | Admin dashboard |
| M10 | Analytics and communications |
| M11 | Testing and security |
| M12 | Deployment and documentation |

Do not move to the next milestone until the current milestone passes its acceptance criteria.

---

# 12. Deployment Plan

### Frontend

- Vercel

### Backend

- Render or another Node.js hosting provider

### Database

- MongoDB Atlas

### Media

- Cloudinary

### Email

- Resend

### Payment

- Razorpay

Configure separate development and production environment variables.

Deploy the backend and test its APIs before deploying the frontend.

---

# 13. Final MVP Definition

The first production-like MVP is complete when:

- Customers can register and verify email.
- Sellers can register and receive admin approval.
- Customers can discover and filter products.
- Sellers can manage products.
- Customers can purchase products.
- COD and online test payments work.
- Multiple sellers can receive their respective portions of one checkout.
- Sellers can manage orders.
- Admin can manage marketplace users, products, orders and transactions.
- Seller dashboards show meaningful business analytics.
- Security and core workflows pass automated tests.

Advanced payouts, returns, real-time chat, and advanced marketing automation are future releases.
