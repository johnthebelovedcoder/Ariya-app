# Ariya Platform - Complete API & Page Specifications

## Table of Contents
1. [Authentication & User Management](#1-authentication--user-management)
2. [Event Management](#2-event-management)
3. [Vendor & Venue Discovery](#3-vendor--venue-discovery)
4. [Inquiry, Quotes & Bookings](#4-inquiry-quotes--bookings)
5. [Messaging](#5-messaging)
6. [Event Website & Registry](#6-event-website--registry)
7. [AI Planning Assistant](#7-ai-planning-assistant)
8. [Payment & Monetization](#8-payment--monetization)
9. [Admin Management](#9-admin-management)
10. [Utility & System Services](#10-utility--system-services)

---

## 1. Authentication & User Management

### API Endpoints

#### POST /api/auth/register
**Purpose:** Register new user (Event Planner or Vendor)
**Request Body:**
```json
{
  "email": "string (required, valid email)",
  "password": "string (required, min 8 chars, must contain uppercase, lowercase, number, special char)",
  "firstName": "string (required)",
  "lastName": "string (required)",
  "userType": "enum (required: 'planner' | 'vendor')",
  "phone": "string (optional)",
  "agreeToTerms": "boolean (required, must be true)"
}
```
**Response (201):**
```json
{
  "userId": "string (UUID)",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "emailVerified": "boolean (false)",
  "createdAt": "timestamp"
}
```
**Validations:**
- Email must be unique in system
- Password strength validation
- Terms must be accepted
- Phone number format validation (if provided)
**Errors:** 400 (validation), 409 (email exists), 500 (server error)

---

#### POST /api/auth/login
**Purpose:** Authenticate user and return JWT token
**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)",
  "rememberMe": "boolean (optional, default: false)"
}
```
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "expiresIn": "number (seconds)",
  "profileComplete": "boolean"
}
```
**Validations:**
- Email and password required
- Rate limiting: max 5 attempts per 15 minutes
- Lock account after 10 failed attempts
**Errors:** 401 (invalid credentials), 423 (account locked), 429 (rate limit)

---

#### POST /api/auth/logout
**Purpose:** Invalidate current session/token
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Empty or `{ "refreshToken": "string" }`
**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```
**Actions:**
- Invalidate JWT token (add to blacklist)
- Clear refresh token from database
- Log logout event

---

#### POST /api/auth/refresh-token
**Purpose:** Get new access token using refresh token
**Request Body:**
```json
{
  "refreshToken": "string (required)"
}
```
**Response (200):**
```json
{
  "token": "string (new JWT)",
  "refreshToken": "string (new refresh token)",
  "expiresIn": "number"
}
```
**Validations:**
- Refresh token must be valid and not expired
- Refresh token must exist in database
**Errors:** 401 (invalid/expired token), 403 (token revoked)

---

#### POST /api/auth/social-login
**Purpose:** Authenticate using Google or Facebook OAuth
**Request Body:**
```json
{
  "provider": "enum (required: 'google' | 'facebook')",
  "accessToken": "string (required, from OAuth provider)",
  "userType": "enum (required for first-time: 'planner' | 'vendor')"
}
```
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "isNewUser": "boolean",
  "profilePicture": "string (URL)"
}
```
**Actions:**
- Verify OAuth token with provider
- Create user if doesn't exist
- Link social account to existing user if email matches
- Generate JWT token
**Errors:** 400 (invalid provider token), 409 (email conflict)

---

#### POST /api/auth/forgot-password
**Purpose:** Request password reset email
**Request Body:**
```json
{
  "email": "string (required)"
}
```
**Response (200):**
```json
{
  "message": "If the email exists, a reset link has been sent"
}
```
**Actions:**
- Generate reset token (expires in 1 hour)
- Store token in database
- Send email with reset link
- Rate limit: 1 request per 5 minutes per email
**Note:** Always return success to prevent email enumeration

---

#### POST /api/auth/reset-password
**Purpose:** Reset password using token from email
**Request Body:**
```json
{
  "token": "string (required, from email link)",
  "newPassword": "string (required, min 8 chars with complexity)"
}
```
**Response (200):**
```json
{
  "message": "Password reset successfully"
}
```
**Validations:**
- Token must be valid and not expired
- Password complexity requirements
**Actions:**
- Hash new password
- Invalidate reset token
- Invalidate all existing sessions
- Send confirmation email
**Errors:** 400 (invalid token/password), 410 (token expired)

---

#### POST /api/auth/verify-email
**Purpose:** Verify user email address
**Request Body:**
```json
{
  "token": "string (required, from verification email)"
}
```
**Response (200):**
```json
{
  "message": "Email verified successfully",
  "emailVerified": true
}
```
**Actions:**
- Mark email as verified in database
- Invalidate verification token
- Send welcome email
**Errors:** 400 (invalid token), 410 (token expired)

---

#### GET /api/users/:userId
**Purpose:** Get user profile details
**Headers:** `Authorization: Bearer {token}`
**Path Params:** `userId` (UUID)
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "phone": "string",
  "userType": "string",
  "profilePicture": "string (URL)",
  "emailVerified": "boolean",
  "createdAt": "timestamp",
  "updatedAt": "timestamp",
  "vendorProfile": {
    "businessName": "string",
    "categories": ["array of strings"],
    "rating": "number",
    "totalReviews": "number"
  }
}
```
**Authorization:** User can only access own profile or public vendor profiles
**Errors:** 403 (forbidden), 404 (user not found)

---

#### PUT /api/users/:userId
**Purpose:** Update user profile
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "firstName": "string (optional)",
  "lastName": "string (optional)",
  "phone": "string (optional)",
  "bio": "string (optional, max 500 chars)",
  "location": {
    "city": "string",
    "state": "string",
    "country": "string"
  }
}
```
**Response (200):**
```json
{
  "userId": "string",
  "firstName": "string",
  "lastName": "string",
  "phone": "string",
  "bio": "string",
  "location": "object",
  "updatedAt": "timestamp"
}
```
**Validations:**
- User can only update own profile
- Phone number format validation
**Errors:** 400 (validation error), 403 (forbidden)

---

#### DELETE /api/users/:userId
**Purpose:** Delete user account
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "password": "string (required for confirmation)",
  "reason": "string (optional)"
}
```
**Response (200):**
```json
{
  "message": "Account deleted successfully"
}
```
**Actions:**
- Verify password
- Soft delete user (mark as deleted)
- Anonymize personal data (GDPR compliance)
- Cancel active bookings
- Notify affected parties
- Delete after 30-day grace period
**Errors:** 401 (wrong password), 403 (forbidden)

---

#### POST /api/users/:userId/avatar
**Purpose:** Upload user profile picture
**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`
**Request Body:** Form data with `avatar` file
**File Requirements:**
- Max size: 5MB
- Allowed formats: JPEG, PNG, WebP
- Min dimensions: 200x200px
**Response (200):**
```json
{
  "profilePicture": "string (CDN URL)",
  "thumbnailUrl": "string (150x150 thumbnail URL)"
}
```
**Actions:**
- Validate file type and size
- Compress/optimize image
- Generate thumbnail
- Upload to cloud storage
- Delete old avatar
**Errors:** 400 (invalid file), 413 (file too large)

---

#### GET /api/users/:userId/notifications
**Purpose:** Get user notifications
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 20, max: 50)
- `unreadOnly` (boolean, default: false)
- `type` (enum: 'booking', 'message', 'payment', 'system')
**Response (200):**
```json
{
  "notifications": [
    {
      "notificationId": "string",
      "type": "string",
      "title": "string",
      "message": "string",
      "read": "boolean",
      "data": "object (context-specific)",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  },
  "unreadCount": "number"
}
```
**Errors:** 403 (forbidden)

---

#### PUT /api/users/:userId/notifications/:notificationId
**Purpose:** Mark notification as read
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "notificationId": "string",
  "read": true,
  "readAt": "timestamp"
}
```
**Errors:** 403 (forbidden), 404 (notification not found)

---

### Frontend Pages

#### Page: /register
**Purpose:** User registration page
**User Type:** Public (unauthenticated)
**Features:**
- Registration form with fields: email, password, confirm password, first name, last name, user type (planner/vendor)
- Password strength indicator
- Terms and conditions checkbox with link to terms page
- Social login buttons (Google, Facebook)
- Link to login page
- Form validation (client-side and server-side)
- Loading state during submission
- Error display for validation/server errors
- Success redirect to email verification notice or dashboard
**API Calls:**
- `POST /api/auth/register` on form submit
- `POST /api/auth/social-login` on social button click
**Validation Rules:**
- Email format validation
- Password: min 8 characters, must include uppercase, lowercase, number, special character
- Passwords must match
- All required fields filled
- Terms must be accepted
**Redirects:**
- On success → `/verify-email` or `/dashboard` (if email auto-verified with social login)
- If already logged in → redirect to dashboard

---

#### Page: /login
**Purpose:** User login page
**User Type:** Public (unauthenticated)
**Features:**
- Login form with email and password fields
- "Remember me" checkbox
- Social login buttons (Google, Facebook)
- "Forgot password?" link
- Link to registration page
- Form validation
- Loading state during authentication
- Error display for invalid credentials
- Rate limiting feedback (attempts remaining)
**API Calls:**
- `POST /api/auth/login` on form submit
- `POST /api/auth/social-login` on social button click
**Validation Rules:**
- Email format validation
- Password required
**Redirects:**
- On success → `/dashboard` or intended destination
- If already logged in → redirect to dashboard

---

#### Page: /forgot-password
**Purpose:** Request password reset
**User Type:** Public (unauthenticated)
**Features:**
- Email input field
- Submit button
- Success message display
- Link back to login
- Rate limiting feedback
**API Calls:**
- `POST /api/auth/forgot-password`
**Validation Rules:**
- Valid email format required
**UI States:**
- Initial form
- Loading state
- Success state with instructions
- Error state

---

#### Page: /reset-password?token={token}
**Purpose:** Reset password using token from email
**User Type:** Public (unauthenticated)
**Features:**
- New password field
- Confirm password field
- Password strength indicator
- Submit button
- Success message with redirect to login
- Invalid/expired token error handling
**API Calls:**
- `POST /api/auth/reset-password`
**Validation Rules:**
- Password complexity requirements
- Passwords must match
**Redirects:**
- On success → `/login` with success message

---

#### Page: /verify-email?token={token}
**Purpose:** Verify email address from link
**User Type:** Public (unauthenticated)
**Features:**
- Auto-verify on page load
- Loading indicator
- Success message
- Redirect countdown to dashboard or login
- Resend verification email button (if token expired)
**API Calls:**
- `POST /api/auth/verify-email` on mount
**States:**
- Verifying
- Success
- Already verified
- Token expired/invalid

---

#### Page: /dashboard (Event Planner)
**Purpose:** Event planner home dashboard
**User Type:** Authenticated Event Planner
**Features:**
- Overview statistics: total events, upcoming events, pending tasks, unread messages
- Quick action buttons: Create New Event, Search Vendors, View Messages
- Upcoming events list (next 5) with quick access
- Recent activity feed
- Pending tasks from all events
- Budget summary across all events
- Notifications panel
- Profile completion prompt (if incomplete)
**API Calls:**
- `GET /api/events?status=upcoming&limit=5`
- `GET /api/users/:userId/notifications?unreadOnly=true&limit=10`
- `GET /api/events/statistics` (custom endpoint for dashboard stats)
**Components:**
- Event cards (clickable to event detail)
- Task checklist (with completion toggle)
- Notification list
- Quick stats widgets
**Navigation:**
- Sidebar/header navigation to all major sections

---

#### Page: /dashboard (Vendor)
**Purpose:** Vendor home dashboard
**User Type:** Authenticated Vendor
**Features:**
- Overview statistics: total inquiries, pending responses, confirmed bookings, total revenue
- Profile completion status
- Pending inquiries requiring response
- Upcoming bookings calendar view
- Recent reviews
- Performance metrics: response time, booking rate, rating
- Subscription status widget
- Quick action buttons: Update Availability, Respond to Inquiry, View Analytics
**API Calls:**
- `GET /api/vendors/:vendorId`
- `GET /api/inquiries?status=pending`
- `GET /api/bookings?status=confirmed&upcoming=true`
- `GET /api/vendors/:vendorId/reviews?recent=true&limit=5`
- `GET /api/vendors/:vendorId/analytics`
**Components:**
- Stats dashboard widgets
- Inquiry cards
- Booking calendar
- Review cards
- Performance charts

---

#### Page: /profile
**Purpose:** User profile management
**User Type:** Authenticated (Any)
**Features:**
- Profile information display and edit form
- Profile picture upload with preview
- Email (read-only with verification status)
- Phone number
- Location (city, state, country)
- Bio/description
- Password change section
- Email notification preferences
- Account deletion option (with confirmation modal)
- Save button with loading state
**API Calls:**
- `GET /api/users/:userId`
- `PUT /api/users/:userId`
- `POST /api/users/:userId/avatar`
- `DELETE /api/users/:userId` (for account deletion)
**Validation:**
- Phone format validation
- Bio character limit (500)
**States:**
- View mode
- Edit mode
- Saving state
- Success/error feedback

---

## 2. Event Management

### API Endpoints

#### POST /api/events
**Purpose:** Create new event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "name": "string (required, max 200 chars)",
  "type": "enum (required: 'wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other')",
  "description": "string (optional, max 1000 chars)",
  "date": "date (required, ISO 8601 format)",
  "endDate": "date (optional, for multi-day events)",
  "time": "string (required, HH:MM format)",
  "location": {
    "venueName": "string (optional)",
    "address": "string (required)",
    "city": "string (required)",
    "state": "string (required)",
    "country": "string (required)",
    "zipCode": "string (optional)",
    "coordinates": {
      "lat": "number",
      "lng": "number"
    }
  },
  "guestCount": "number (optional, estimated)",
  "budget": "number (optional)",
  "status": "enum (default: 'planning': 'planning' | 'confirmed' | 'completed' | 'cancelled')"
}
```
**Response (201):**
```json
{
  "eventId": "string (UUID)",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "createdBy": "string (userId)",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Event date must be in the future
- End date must be after start date (if provided)
- Budget must be positive number
- User must be authenticated as event planner
**Actions:**
- Create default budget categories
- Generate event checklist template based on type
- Create event dashboard
**Errors:** 400 (validation), 401 (unauthorized), 403 (forbidden for vendors)

---

#### GET /api/events
**Purpose:** List all events for authenticated user
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 10, max: 50)
- `status` (enum: 'planning', 'confirmed', 'completed', 'cancelled', 'all')
- `type` (string: filter by event type)
- `sortBy` (enum: 'date', 'createdAt', 'name', default: 'date')
- `sortOrder` (enum: 'asc', 'desc', default: 'asc')
- `search` (string: search in event name/description)
**Response (200):**
```json
{
  "events": [
    {
      "eventId": "string",
      "name": "string",
      "type": "string",
      "date": "date",
      "location": {
        "city": "string",
        "state": "string"
      },
      "guestCount": "number",
      "budget": "number",
      "budgetSpent": "number",
      "status": "string",
      "tasksCompleted": "number",
      "tasksTotal": "number",
      "thumbnail": "string (URL)",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```
**Errors:** 401 (unauthorized)

---

#### GET /api/events/:eventId
**Purpose:** Get detailed event information
**Headers:** `Authorization: Bearer {token}`
**Path Params:** `eventId` (UUID)
**Response (200):**
```json
{
  "eventId": "string",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object (full location details)",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "createdBy": "string (userId)",
  "settings": {
    "isPublic": "boolean",
    "allowGuestPlusOnes": "boolean"
  },
  "statistics": {
    "totalGuests": "number",
    "rsvpYes": "number",
    "rsvpNo": "number",
    "rsvpPending": "number",
    "budgetSpent": "number",
    "budgetRemaining": "number",
    "tasksCompleted": "number",
    "tasksTotal": "number",
    "vendorsBooked": "number"
  },
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```
**Authorization:** Only event creator can access
**Errors:** 401 (unauthorized), 403 (forbidden), 404 (not found)

---

#### PUT /api/events/:eventId
**Purpose:** Update event details
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST /api/events (all fields optional)
**Response (200):**
```json
{
  "eventId": "string",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Same as create event
- Cannot change event type after creation
- Cannot set status to 'completed' if date is in future
**Authorization:** Only event creator
**Errors:** 400 (validation), 403 (forbidden), 404 (not found)

---

#### DELETE /api/events/:eventId
**Purpose:** Delete event (soft delete)
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "confirmDelete": "boolean (required, must be true)",
  "reason": "string (optional)"
}
```
**Response (200):**
```json
{
  "message": "Event deleted successfully",
  "eventId": "string"
}
```
**Actions:**
- Soft delete event (mark as deleted)
- Cancel all vendor bookings
- Notify booked vendors
- Archive event data
- Send confirmation email to event creator
**Authorization:** Only event creator
**Errors:** 400 (validation), 403 (forbidden), 404 (not found)

---

#### GET /api/events/:eventId/dashboard
**Purpose:** Get event dashboard overview data
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "event": {
    "eventId": "string",
    "name": "string",
    "date": "date",
    "daysUntilEvent": "number"
  },
  "summary": {
    "totalGuests": "number",
    "rsvpStatus": {
      "yes": "number",
      "no": "number",
      "pending": "number"
    },
    "budget": {
      "total": "number",
      "spent": "number",
      "remaining": "number",
      "percentageUsed": "number"
    },
    "vendors": {
      "total": "number",
      "confirmed": "number",
      "pending": "number"
    },
    "tasks": {
      "total": "number",
      "completed": "number",
      "overdue": "number",
      "dueSoon": "number"
    }
  },
  "upcomingTasks": [
    {
      "taskId": "string",
      "title": "string",
      "dueDate": "date",
      "priority": "string"
    }
  ],
  "recentActivity": [
    {
      "activityId": "string",
      "type": "string",
      "description": "string",
      "timestamp": "timestamp"
    }
  ]
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Guest Management Endpoints

#### GET /api/events/:eventId/guests
**Purpose:** List all guests for event
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 50, max: 200)
- `rsvpStatus` (enum: 'pending', 'yes', 'no', 'all')
- `segment` (string: filter by guest segment)
- `search` (string: search by name/email)
- `sortBy` (enum: 'name', 'rsvpStatus', 'createdAt')
**Response (200):**
```json
{
  "guests": [
    {
      "guestId": "string (UUID)",
      "firstName": "string",
      "lastName": "string",
      "email": "string",
      "phone": "string",
      "rsvpStatus": "enum ('pending' | 'yes' | 'no')",
      "plusOnes": "number",
      "segment": "string (e.g., 'family', 'friends', 'colleagues')",
      "dietaryRestrictions": "string",
      "notes": "string",
      "table": "string (table assignment)",
      "invitationSent": "boolean",
      "invitationSentAt": "timestamp",
      "rsvpAt": "timestamp",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  },
  "summary": {
    "totalGuests": "number",
    "rsvpYes": "number",
    "rsvpNo": "number",
    "rsvpPending": "number",
    "totalAttending": "number (including plus ones)"
  }
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/guests
**Purpose:** Add single guest to event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "firstName": "string (required)",
  "lastName": "string (required)",
  "email": "string (optional, valid email)",
  "phone": "string (optional)",
  "segment": "string (optional, e.g., 'family', 'friends')",
  "plusOnes": "number (optional, default: 0)",
  "dietaryRestrictions": "string (optional)",
  "notes": "string (optional, max 500 chars)",
  "sendInvitation": "boolean (optional, default: false)"
}
```
**Response (201):**
```json
{
  "guestId": "string",
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "rsvpStatus": "string (default: 'pending')",
  "plusOnes": "number",
  "segment": "string",
  "dietaryRestrictions": "string",
  "notes": "string",
  "invitationSent": "boolean",
  "createdAt": "timestamp"
}
```
**Validations:**
- Email must be unique within event (if provided)
- Plus ones must be non-negative
**Actions:**
- If sendInvitation is true, send invitation email
- Update event guest count
**Errors:** 400 (validation), 401, 403, 409 (duplicate email)

---

#### POST /api/events/:eventId/guests/bulk
**Purpose:** Import multiple guests via CSV
**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`
**Request Body:** Form data with `file` (CSV file)
**CSV Format:**
```csv
firstName,lastName,email,phone,segment,plusOnes,dietaryRestrictions,notes
John,Doe,john@example.com,1234567890,family,1,vegetarian,Sits with bride's family
```
**Response (201):**
```json
{
  "imported": "number (successfully imported)",
  "failed": "number (failed to import)",
  "total": "number",
  "errors": [
    {
      "row": "number",
      "email": "string",
      "reason": "string"
    }
  ],
  "guests": [
    {
      "guestId": "string",
      "firstName": "string",
      "lastName": "string",
      "email": "string"
    }
  ]
}
```
**Validations:**
- CSV must have required headers
- Email validation per row
- Skip duplicate emails
- Max 1000 guests per upload
**Errors:** 400 (invalid CSV format), 413 (file too large)

---

#### GET /api/events/:eventId/guests/export
**Purpose:** Export guest list as CSV
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `format` (enum: 'csv', 'xlsx', default: 'csv')
- `rsvpStatus` (enum: filter by status)
- `includeNotes` (boolean, default: true)
**Response (200):**
- Content-Type: text/csv or application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
- Content-Disposition: attachment; filename="event-guests-{eventId}.csv"
**CSV Columns:**
- firstName, lastName, email, phone, rsvpStatus, plusOnes, segment, dietaryRestrictions, table, notes
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/guests/:guestId
**Purpose:** Update guest information
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "guestId": "string",
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "rsvpStatus": "string",
  "plusOnes": "number",
  "segment": "string",
  "dietaryRestrictions": "string",
  "notes": "string",
  "table": "


  # Ariya Platform - Complete API & Page Specifications

## Table of Contents
1. [Authentication & User Management](#1-authentication--user-management)
2. [Event Management](#2-event-management)
3. [Vendor & Venue Discovery](#3-vendor--venue-discovery)
4. [Inquiry, Quotes & Bookings](#4-inquiry-quotes--bookings)
5. [Messaging](#5-messaging)
6. [Event Website & Registry](#6-event-website--registry)
7. [AI Planning Assistant](#7-ai-planning-assistant)
8. [Payment & Monetization](#8-payment--monetization)
9. [Admin Management](#9-admin-management)
10. [Utility & System Services](#10-utility--system-services)

---

## 1. Authentication & User Management

### API Endpoints

#### POST /api/auth/register
**Purpose:** Register new user (Event Planner or Vendor)
**Request Body:**
```json
{
  "email": "string (required, valid email)",
  "password": "string (required, min 8 chars, must contain uppercase, lowercase, number, special char)",
  "firstName": "string (required)",
  "lastName": "string (required)",
  "userType": "enum (required: 'planner' | 'vendor')",
  "phone": "string (optional)",
  "agreeToTerms": "boolean (required, must be true)"
}
```
**Response (201):**
```json
{
  "userId": "string (UUID)",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "emailVerified": "boolean (false)",
  "createdAt": "timestamp"
}
```
**Validations:**
- Email must be unique in system
- Password strength validation
- Terms must be accepted
- Phone number format validation (if provided)
**Errors:** 400 (validation), 409 (email exists), 500 (server error)

---

#### POST /api/auth/login
**Purpose:** Authenticate user and return JWT token
**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)",
  "rememberMe": "boolean (optional, default: false)"
}
```
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "expiresIn": "number (seconds)",
  "profileComplete": "boolean"
}
```
**Validations:**
- Email and password required
- Rate limiting: max 5 attempts per 15 minutes
- Lock account after 10 failed attempts
**Errors:** 401 (invalid credentials), 423 (account locked), 429 (rate limit)

---

#### POST /api/auth/logout
**Purpose:** Invalidate current session/token
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Empty or `{ "refreshToken": "string" }`
**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```
**Actions:**
- Invalidate JWT token (add to blacklist)
- Clear refresh token from database
- Log logout event

---

#### POST /api/auth/refresh-token
**Purpose:** Get new access token using refresh token
**Request Body:**
```json
{
  "refreshToken": "string (required)"
}
```
**Response (200):**
```json
{
  "token": "string (new JWT)",
  "refreshToken": "string (new refresh token)",
  "expiresIn": "number"
}
```
**Validations:**
- Refresh token must be valid and not expired
- Refresh token must exist in database
**Errors:** 401 (invalid/expired token), 403 (token revoked)

---

#### POST /api/auth/social-login
**Purpose:** Authenticate using Google or Facebook OAuth
**Request Body:**
```json
{
  "provider": "enum (required: 'google' | 'facebook')",
  "accessToken": "string (required, from OAuth provider)",
  "userType": "enum (required for first-time: 'planner' | 'vendor')"
}
```
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "isNewUser": "boolean",
  "profilePicture": "string (URL)"
}
```
**Actions:**
- Verify OAuth token with provider
- Create user if doesn't exist
- Link social account to existing user if email matches
- Generate JWT token
**Errors:** 400 (invalid provider token), 409 (email conflict)

---

#### POST /api/auth/forgot-password
**Purpose:** Request password reset email
**Request Body:**
```json
{
  "email": "string (required)"
}
```
**Response (200):**
```json
{
  "message": "If the email exists, a reset link has been sent"
}
```
**Actions:**
- Generate reset token (expires in 1 hour)
- Store token in database
- Send email with reset link
- Rate limit: 1 request per 5 minutes per email
**Note:** Always return success to prevent email enumeration

---

#### POST /api/auth/reset-password
**Purpose:** Reset password using token from email
**Request Body:**
```json
{
  "token": "string (required, from email link)",
  "newPassword": "string (required, min 8 chars with complexity)"
}
```
**Response (200):**
```json
{
  "message": "Password reset successfully"
}
```
**Validations:**
- Token must be valid and not expired
- Password complexity requirements
**Actions:**
- Hash new password
- Invalidate reset token
- Invalidate all existing sessions
- Send confirmation email
**Errors:** 400 (invalid token/password), 410 (token expired)

---

#### POST /api/auth/verify-email
**Purpose:** Verify user email address
**Request Body:**
```json
{
  "token": "string (required, from verification email)"
}
```
**Response (200):**
```json
{
  "message": "Email verified successfully",
  "emailVerified": true
}
```
**Actions:**
- Mark email as verified in database
- Invalidate verification token
- Send welcome email
**Errors:** 400 (invalid token), 410 (token expired)

---

#### GET /api/users/:userId
**Purpose:** Get user profile details
**Headers:** `Authorization: Bearer {token}`
**Path Params:** `userId` (UUID)
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "phone": "string",
  "userType": "string",
  "profilePicture": "string (URL)",
  "emailVerified": "boolean",
  "createdAt": "timestamp",
  "updatedAt": "timestamp",
  "vendorProfile": {
    "businessName": "string",
    "categories": ["array of strings"],
    "rating": "number",
    "totalReviews": "number"
  }
}
```
**Authorization:** User can only access own profile or public vendor profiles
**Errors:** 403 (forbidden), 404 (user not found)

---

#### PUT /api/users/:userId
**Purpose:** Update user profile
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "firstName": "string (optional)",
  "lastName": "string (optional)",
  "phone": "string (optional)",
  "bio": "string (optional, max 500 chars)",
  "location": {
    "city": "string",
    "state": "string",
    "country": "string"
  }
}
```
**Response (200):**
```json
{
  "userId": "string",
  "firstName": "string",
  "lastName": "string",
  "phone": "string",
  "bio": "string",
  "location": "object",
  "updatedAt": "timestamp"
}
```
**Validations:**
- User can only update own profile
- Phone number format validation
**Errors:** 400 (validation error), 403 (forbidden)

---

#### DELETE /api/users/:userId
**Purpose:** Delete user account
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "password": "string (required for confirmation)",
  "reason": "string (optional)"
}
```
**Response (200):**
```json
{
  "message": "Account deleted successfully"
}
```
**Actions:**
- Verify password
- Soft delete user (mark as deleted)
- Anonymize personal data (GDPR compliance)
- Cancel active bookings
- Notify affected parties
- Delete after 30-day grace period
**Errors:** 401 (wrong password), 403 (forbidden)

---

#### POST /api/users/:userId/avatar
**Purpose:** Upload user profile picture
**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`
**Request Body:** Form data with `avatar` file
**File Requirements:**
- Max size: 5MB
- Allowed formats: JPEG, PNG, WebP
- Min dimensions: 200x200px
**Response (200):**
```json
{
  "profilePicture": "string (CDN URL)",
  "thumbnailUrl": "string (150x150 thumbnail URL)"
}
```
**Actions:**
- Validate file type and size
- Compress/optimize image
- Generate thumbnail
- Upload to cloud storage
- Delete old avatar
**Errors:** 400 (invalid file), 413 (file too large)

---

#### GET /api/users/:userId/notifications
**Purpose:** Get user notifications
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 20, max: 50)
- `unreadOnly` (boolean, default: false)
- `type` (enum: 'booking', 'message', 'payment', 'system')
**Response (200):**
```json
{
  "notifications": [
    {
      "notificationId": "string",
      "type": "string",
      "title": "string",
      "message": "string",
      "read": "boolean",
      "data": "object (context-specific)",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  },
  "unreadCount": "number"
}
```
**Errors:** 403 (forbidden)

---

#### PUT /api/users/:userId/notifications/:notificationId
**Purpose:** Mark notification as read
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "notificationId": "string",
  "read": true,
  "readAt": "timestamp"
}
```
**Errors:** 403 (forbidden), 404 (notification not found)

---

### Frontend Pages

#### Page: /register
**Purpose:** User registration page
**User Type:** Public (unauthenticated)
**Features:**
- Registration form with fields: email, password, confirm password, first name, last name, user type (planner/vendor)
- Password strength indicator
- Terms and conditions checkbox with link to terms page
- Social login buttons (Google, Facebook)
- Link to login page
- Form validation (client-side and server-side)
- Loading state during submission
- Error display for validation/server errors
- Success redirect to email verification notice or dashboard
**API Calls:**
- `POST /api/auth/register` on form submit
- `POST /api/auth/social-login` on social button click
**Validation Rules:**
- Email format validation
- Password: min 8 characters, must include uppercase, lowercase, number, special character
- Passwords must match
- All required fields filled
- Terms must be accepted
**Redirects:**
- On success → `/verify-email` or `/dashboard` (if email auto-verified with social login)
- If already logged in → redirect to dashboard

---

#### Page: /login
**Purpose:** User login page
**User Type:** Public (unauthenticated)
**Features:**
- Login form with email and password fields
- "Remember me" checkbox
- Social login buttons (Google, Facebook)
- "Forgot password?" link
- Link to registration page
- Form validation
- Loading state during authentication
- Error display for invalid credentials
- Rate limiting feedback (attempts remaining)
**API Calls:**
- `POST /api/auth/login` on form submit
- `POST /api/auth/social-login` on social button click
**Validation Rules:**
- Email format validation
- Password required
**Redirects:**
- On success → `/dashboard` or intended destination
- If already logged in → redirect to dashboard

---

#### Page: /forgot-password
**Purpose:** Request password reset
**User Type:** Public (unauthenticated)
**Features:**
- Email input field
- Submit button
- Success message display
- Link back to login
- Rate limiting feedback
**API Calls:**
- `POST /api/auth/forgot-password`
**Validation Rules:**
- Valid email format required
**UI States:**
- Initial form
- Loading state
- Success state with instructions
- Error state

---

#### Page: /reset-password?token={token}
**Purpose:** Reset password using token from email
**User Type:** Public (unauthenticated)
**Features:**
- New password field
- Confirm password field
- Password strength indicator
- Submit button
- Success message with redirect to login
- Invalid/expired token error handling
**API Calls:**
- `POST /api/auth/reset-password`
**Validation Rules:**
- Password complexity requirements
- Passwords must match
**Redirects:**
- On success → `/login` with success message

---

#### Page: /verify-email?token={token}
**Purpose:** Verify email address from link
**User Type:** Public (unauthenticated)
**Features:**
- Auto-verify on page load
- Loading indicator
- Success message
- Redirect countdown to dashboard or login
- Resend verification email button (if token expired)
**API Calls:**
- `POST /api/auth/verify-email` on mount
**States:**
- Verifying
- Success
- Already verified
- Token expired/invalid

---

#### Page: /dashboard (Event Planner)
**Purpose:** Event planner home dashboard
**User Type:** Authenticated Event Planner
**Features:**
- Overview statistics: total events, upcoming events, pending tasks, unread messages
- Quick action buttons: Create New Event, Search Vendors, View Messages
- Upcoming events list (next 5) with quick access
- Recent activity feed
- Pending tasks from all events
- Budget summary across all events
- Notifications panel
- Profile completion prompt (if incomplete)
**API Calls:**
- `GET /api/events?status=upcoming&limit=5`
- `GET /api/users/:userId/notifications?unreadOnly=true&limit=10`
- `GET /api/events/statistics` (custom endpoint for dashboard stats)
**Components:**
- Event cards (clickable to event detail)
- Task checklist (with completion toggle)
- Notification list
- Quick stats widgets
**Navigation:**
- Sidebar/header navigation to all major sections

---

#### Page: /dashboard (Vendor)
**Purpose:** Vendor home dashboard
**User Type:** Authenticated Vendor
**Features:**
- Overview statistics: total inquiries, pending responses, confirmed bookings, total revenue
- Profile completion status
- Pending inquiries requiring response
- Upcoming bookings calendar view
- Recent reviews
- Performance metrics: response time, booking rate, rating
- Subscription status widget
- Quick action buttons: Update Availability, Respond to Inquiry, View Analytics
**API Calls:**
- `GET /api/vendors/:vendorId`
- `GET /api/inquiries?status=pending`
- `GET /api/bookings?status=confirmed&upcoming=true`
- `GET /api/vendors/:vendorId/reviews?recent=true&limit=5`
- `GET /api/vendors/:vendorId/analytics`
**Components:**
- Stats dashboard widgets
- Inquiry cards
- Booking calendar
- Review cards
- Performance charts

---

#### Page: /profile
**Purpose:** User profile management
**User Type:** Authenticated (Any)
**Features:**
- Profile information display and edit form
- Profile picture upload with preview
- Email (read-only with verification status)
- Phone number
- Location (city, state, country)
- Bio/description
- Password change section
- Email notification preferences
- Account deletion option (with confirmation modal)
- Save button with loading state
**API Calls:**
- `GET /api/users/:userId`
- `PUT /api/users/:userId`
- `POST /api/users/:userId/avatar`
- `DELETE /api/users/:userId` (for account deletion)
**Validation:**
- Phone format validation
- Bio character limit (500)
**States:**
- View mode
- Edit mode
- Saving state
- Success/error feedback

---

## 2. Event Management

### API Endpoints

#### POST /api/events
**Purpose:** Create new event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "name": "string (required, max 200 chars)",
  "type": "enum (required: 'wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other')",
  "description": "string (optional, max 1000 chars)",
  "date": "date (required, ISO 8601 format)",
  "endDate": "date (optional, for multi-day events)",
  "time": "string (required, HH:MM format)",
  "location": {
    "venueName": "string (optional)",
    "address": "string (required)",
    "city": "string (required)",
    "state": "string (required)",
    "country": "string (required)",
    "zipCode": "string (optional)",
    "coordinates": {
      "lat": "number",
      "lng": "number"
    }
  },
  "guestCount": "number (optional, estimated)",
  "budget": "number (optional)",
  "status": "enum (default: 'planning': 'planning' | 'confirmed' | 'completed' | 'cancelled')"
}
```
**Response (201):**
```json
{
  "eventId": "string (UUID)",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "createdBy": "string (userId)",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Event date must be in the future
- End date must be after start date (if provided)
- Budget must be positive number
- User must be authenticated as event planner
**Actions:**
- Create default budget categories
- Generate event checklist template based on type
- Create event dashboard
**Errors:** 400 (validation), 401 (unauthorized), 403 (forbidden for vendors)

---

#### GET /api/events
**Purpose:** List all events for authenticated user
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 10, max: 50)
- `status` (enum: 'planning', 'confirmed', 'completed', 'cancelled', 'all')
- `type` (string: filter by event type)
- `sortBy` (enum: 'date', 'createdAt', 'name', default: 'date')
- `sortOrder` (enum: 'asc', 'desc', default: 'asc')
- `search` (string: search in event name/description)
**Response (200):**
```json
{
  "events": [
    {
      "eventId": "string",
      "name": "string",
      "type": "string",
      "date": "date",
      "location": {
        "city": "string",
        "state": "string"
      },
      "guestCount": "number",
      "budget": "number",
      "budgetSpent": "number",
      "status": "string",
      "tasksCompleted": "number",
      "tasksTotal": "number",
      "thumbnail": "string (URL)",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```
**Errors:** 401 (unauthorized)

---

#### GET /api/events/:eventId
**Purpose:** Get detailed event information
**Headers:** `Authorization: Bearer {token}`
**Path Params:** `eventId` (UUID)
**Response (200):**
```json
{
  "eventId": "string",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object (full location details)",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "createdBy": "string (userId)",
  "settings": {
    "isPublic": "boolean",
    "allowGuestPlusOnes": "boolean"
  },
  "statistics": {
    "totalGuests": "number",
    "rsvpYes": "number",
    "rsvpNo": "number",
    "rsvpPending": "number",
    "budgetSpent": "number",
    "budgetRemaining": "number",
    "tasksCompleted": "number",
    "tasksTotal": "number",
    "vendorsBooked": "number"
  },
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```
**Authorization:** Only event creator can access
**Errors:** 401 (unauthorized), 403 (forbidden), 404 (not found)

---

#### PUT /api/events/:eventId
**Purpose:** Update event details
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST /api/events (all fields optional)
**Response (200):**
```json
{
  "eventId": "string",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Same as create event
- Cannot change event type after creation
- Cannot set status to 'completed' if date is in future
**Authorization:** Only event creator
**Errors:** 400 (validation), 403 (forbidden), 404 (not found)

---

#### DELETE /api/events/:eventId
**Purpose:** Delete event (soft delete)
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "confirmDelete": "boolean (required, must be true)",
  "reason": "string (optional)"
}
```
**Response (200):**
```json
{
  "message": "Event deleted successfully",
  "eventId": "string"
}
```
**Actions:**
- Soft delete event (mark as deleted)
- Cancel all vendor bookings
- Notify booked vendors
- Archive event data
- Send confirmation email to event creator
**Authorization:** Only event creator
**Errors:** 400 (validation), 403 (forbidden), 404 (not found)

---

#### GET /api/events/:eventId/dashboard
**Purpose:** Get event dashboard overview data
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "event": {
    "eventId": "string",
    "name": "string",
    "date": "date",
    "daysUntilEvent": "number"
  },
  "summary": {
    "totalGuests": "number",
    "rsvpStatus": {
      "yes": "number",
      "no": "number",
      "pending": "number"
    },
    "budget": {
      "total": "number",
      "spent": "number",
      "remaining": "number",
      "percentageUsed": "number"
    },
    "vendors": {
      "total": "number",
      "confirmed": "number",
      "pending": "number"
    },
    "tasks": {
      "total": "number",
      "completed": "number",
      "overdue": "number",
      "dueSoon": "number"
    }
  },
  "upcomingTasks": [
    {
      "taskId": "string",
      "title": "string",
      "dueDate": "date",
      "priority": "string"
    }
  ],
  "recentActivity": [
    {
      "activityId": "string",
      "type": "string",
      "description": "string",
      "timestamp": "timestamp"
    }
  ]
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Guest Management Endpoints

#### GET /api/events/:eventId/guests
**Purpose:** List all guests for event
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 50, max: 200)
- `rsvpStatus` (enum: 'pending', 'yes', 'no', 'all')
- `segment` (string: filter by guest segment)
- `search` (string: search by name/email)
- `sortBy` (enum: 'name', 'rsvpStatus', 'createdAt')
**Response (200):**
```json
{
  "guests": [
    {
      "guestId": "string (UUID)",
      "firstName": "string",
      "lastName": "string",
      "email": "string",
      "phone": "string",
      "rsvpStatus": "enum ('pending' | 'yes' | 'no')",
      "plusOnes": "number",
      "segment": "string (e.g., 'family', 'friends', 'colleagues')",
      "dietaryRestrictions": "string",
      "notes": "string",
      "table": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Email must be unique within event (if changed)
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404, 409 (duplicate email)

---

#### DELETE /api/events/:eventId/guests/:guestId
**Purpose:** Remove guest from event
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Guest removed successfully",
  "guestId": "string"
}
```
**Actions:**
- Remove guest from seating chart (if assigned)
- Update event guest count
- Send notification to guest (optional)
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### GET /api/events/:eventId/guests/rsvp-status
**Purpose:** Get RSVP statistics and breakdown
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "summary": {
    "totalInvited": "number",
    "totalAttending": "number (including plus ones)",
    "rsvpYes": "number",
    "rsvpNo": "number",
    "rsvpPending": "number",
    "responseRate": "number (percentage)"
  },
  "bySegment": [
    {
      "segment": "string",
      "invited": "number",
      "yes": "number",
      "no": "number",
      "pending": "number"
    }
  ],
  "dietaryRestrictions": [
    {
      "restriction": "string",
      "count": "number"
    }
  ]
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/guests/:guestId/rsvp
**Purpose:** Update guest RSVP status
**Headers:** `Authorization: Bearer {token}` (optional for public RSVP)
**Request Body:**
```json
{
  "rsvpStatus": "enum (required: 'yes' | 'no')",
  "plusOnes": "number (optional, for yes responses)",
  "dietaryRestrictions": "string (optional)",
  "message": "string (optional, max 500 chars)"
}
```
**Response (200):**
```json
{
  "guestId": "string",
  "firstName": "string",
  "lastName": "string",
  "rsvpStatus": "string",
  "plusOnes": "number",
  "rsvpAt": "timestamp"
}
```
**Actions:**
- Update RSVP status
- Update event attendance count
- Send confirmation email to guest
- Notify event creator
**Authorization:** Guest (via RSVP link) or event creator
**Errors:** 400 (validation), 404

---

### Budget Management Endpoints

#### GET /api/events/:eventId/budget
**Purpose:** Get complete budget overview
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "eventId": "string",
  "totalBudget": "number",
  "totalSpent": "number",
  "totalRemaining": "number",
  "percentageUsed": "number",
  "categories": [
    {
      "categoryId": "string",
      "name": "string (e.g., 'Venue', 'Catering', 'Entertainment')",
      "budgetAllocated": "number",
      "spent": "number",
      "remaining": "number",
      "percentageUsed": "number",
      "expenses": [
        {
          "expenseId": "string",
          "description": "string",
          "amount": "number",
          "vendor": "string",
          "date": "date",
          "isPaid": "boolean"
        }
      ]
    }
  ],
  "upcomingPayments": [
    {
      "expenseId": "string",
      "description": "string",
      "amount": "number",
      "dueDate": "date",
      "vendor": "string"
    }
  ],
  "updatedAt": "timestamp"
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/budget/categories
**Purpose:** Create budget category
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "name": "string (required, max 100 chars)",
  "budgetAllocated": "number (required, positive)",
  "color": "string (optional, hex color code)",
  "icon": "string (optional)",
  "description": "string (optional, max 500 chars)"
}
```
**Response (201):**
```json
{
  "categoryId": "string",
  "name": "string",
  "budgetAllocated": "number",
  "spent": "number (default: 0)",
  "remaining": "number",
  "color": "string",
  "icon": "string",
  "description": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Budget must be positive
- Category name must be unique within event
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 409 (duplicate name)

---

#### PUT /api/events/:eventId/budget/categories/:categoryId
**Purpose:** Update budget category
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "categoryId": "string",
  "name": "string",
  "budgetAllocated": "number",
  "spent": "number",
  "remaining": "number",
  "color": "string",
  "icon": "string",
  "description": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- If reducing budget, new amount must be >= spent amount
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/budget/categories/:categoryId
**Purpose:** Delete budget category
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "reassignExpensesTo": "string (optional, categoryId to move expenses to)"
}
```
**Response (200):**
```json
{
  "message": "Category deleted successfully",
  "categoryId": "string",
  "expensesReassigned": "number"
}
```
**Actions:**
- If category has expenses and no reassignment target, prevent deletion
- Reassign expenses if target category provided
**Authorization:** Only event creator
**Errors:** 400 (has expenses, no reassignment), 401, 403, 404

---

#### POST /api/events/:eventId/budget/expenses
**Purpose:** Add expense to budget
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "categoryId": "string (required)",
  "description": "string (required, max 200 chars)",
  "amount": "number (required, positive)",
  "vendorId": "string (optional, linked vendor)",
  "date": "date (required)",
  "dueDate": "date (optional, for unpaid expenses)",
  "isPaid": "boolean (default: false)",
  "paidDate": "date (optional, required if isPaid is true)",
  "paymentMethod": "string (optional)",
  "notes": "string (optional, max 500 chars)",
  "receipt": "string (optional, file URL)"
}
```
**Response (201):**
```json
{
  "expenseId": "string",
  "categoryId": "string",
  "categoryName": "string",
  "description": "string",
  "amount": "number",
  "vendorId": "string",
  "vendorName": "string",
  "date": "date",
  "dueDate": "date",
  "isPaid": "boolean",
  "paidDate": "date",
  "paymentMethod": "string",
  "notes": "string",
  "receipt": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Category must exist
- Amount must be positive
- If isPaid is true, paidDate is required
- Vendor must exist (if provided)
**Actions:**
- Update category spent amount
- Update event total spent
- Create payment reminder if unpaid
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404 (category/vendor not found)

---

#### PUT /api/events/:eventId/budget/expenses/:expenseId
**Purpose:** Update expense
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "expenseId": "string",
  "categoryId": "string",
  "categoryName": "string",
  "description": "string",
  "amount": "number",
  "vendorId": "string",
  "vendorName": "string",
  "date": "date",
  "dueDate": "date",
  "isPaid": "boolean",
  "paidDate": "date",
  "paymentMethod": "string",
  "notes": "string",
  "receipt": "string",
  "updatedAt": "timestamp"
}
```
**Actions:**
- Recalculate category and event totals if amount changed
- Clear payment reminder if marked as paid
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/budget/expenses/:expenseId
**Purpose:** Delete expense
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Expense deleted successfully",
  "expenseId": "string",
  "amountRefunded": "number"
}
```
**Actions:**
- Update category spent amount
- Update event total spent
- Delete payment reminder
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### GET /api/events/:eventId/budget/summary
**Purpose:** Get budget vs actual summary with analytics
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "overview": {
    "totalBudget": "number",
    "totalSpent": "number",
    "totalRemaining": "number",
    "percentageUsed": "number",
    "status": "enum ('under_budget' | 'on_track' | 'over_budget')"
  },
  "categoryBreakdown": [
    {
      "categoryId": "string",
      "name": "string",
      "budgeted": "number",
      "spent": "number",
      "variance": "number (budgeted - spent)",
      "percentageOfTotal": "number"
    }
  ],
  "spendingTrend": [
    {
      "month": "string",
      "amount": "number"
    }
  ],
  "topExpenses": [
    {
      "expenseId": "string",
      "description": "string",
      "amount": "number",
      "category": "string"
    }
  ],
  "recommendations": [
    "string (AI-generated cost-saving tips)"
  ]
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Seating Arrangement Endpoints

#### GET /api/events/:eventId/seating
**Purpose:** Get seating chart layout
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "eventId": "string",
  "layout": {
    "width": "number (canvas width)",
    "height": "number (canvas height)",
    "scale": "number"
  },
  "tables": [
    {
      "tableId": "string",
      "name": "string (e.g., 'Table 1', 'Head Table')",
      "type": "enum ('round' | 'rectangle' | 'square')",
      "capacity": "number",
      "position": {
        "x": "number",
        "y": "number"
      },
      "rotation": "number (degrees)",
      "seats": [
        {
          "seatId": "string",
          "position": "number (1-capacity)",
          "guestId": "string (null if unassigned)",
          "guestName": "string"
        }
      ],
      "assignedGuests": "number",
      "notes": "string"
    }
  ],
  "unassignedGuests": [
    {
      "guestId": "string",
      "firstName": "string",
      "lastName": "string",
      "segment": "string"
    }
  ],
  "statistics": {
    "totalTables": "number",
    "totalSeats": "number",
    "assignedSeats": "number",
    "unassignedGuests": "number"
  },
  "updatedAt": "timestamp"
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/seating/tables
**Purpose:** Create table in seating chart
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "name": "string (required, max 50 chars)",
  "type": "enum (required: 'round' | 'rectangle' | 'square')",
  "capacity": "number (required, 2-20)",
  "position": {
    "x": "number (required)",
    "y": "number (required)"
  },
  "rotation": "number (optional, default: 0)",
  "notes": "string (optional, max 200 chars)"
}
```
**Response (201):**
```json
{
  "tableId": "string",
  "name": "string",
  "type": "string",
  "capacity": "number",
  "position": "object",
  "rotation": "number",
  "seats": [
    {
      "seatId": "string",
      "position": "number",
      "guestId": null
    }
  ],
  "notes": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Capacity must be between 2 and 20
- Position must be within canvas bounds
**Actions:**
- Auto-generate seat positions based on table type
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403

---

#### PUT /api/events/:eventId/seating/tables/:tableId
**Purpose:** Update table properties
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "tableId": "string",
  "name": "string",
  "type": "string",
  "capacity": "number",
  "position": "object",
  "rotation": "number",
  "seats": "array",
  "assignedGuests": "number",
  "notes": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Cannot reduce capacity below number of assigned guests
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/seating/tables/:tableId
**Purpose:** Delete table from seating chart
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "unassignGuests": "boolean (optional, default: true)"
}
```
**Response (200):**
```json
{
  "message": "Table deleted successfully",
  "tableId": "string",
  "guestsUnassigned": "number"
}
```
**Actions:**
- Unassign all guests from table
- Update seating statistics
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/seating/assign
**Purpose:** Assign guest to seat
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "guestId": "string (required)",
  "tableId": "string (required)",
  "seatId": "string (optional, auto-assign if not provided)"
}
```
**Response (200):**
```json
{
  "guestId": "string",
  "guestName": "string",
  "tableId": "string",
  "tableName": "string",
  "seatId": "string",
  "seatPosition": "number"
}
```
**Validations:**
- Guest must exist and not already be assigned
- Table must have available seats
- Seat must be empty (if specified)
**Actions:**
- Update guest record with table assignment
- Mark seat as occupied
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404, 409 (seat taken)

---

#### GET /api/events/:eventId/seating/export
**Purpose:** Export seating chart as PDF
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `format` (enum: 'pdf', 'png', default: 'pdf')
- `includeNames` (boolean, default: true)
- `orientation` (enum: 'portrait', 'landscape', default: 'landscape')
**Response (200):**
- Content-Type: application/pdf or image/png
- Content-Disposition: attachment; filename="seating-chart-{eventId}.pdf"
**Actions:**
- Generate visual representation of seating chart
- Include table names and guest names
- Render to PDF or image
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Task Management Endpoints

#### GET /api/events/:eventId/tasks
**Purpose:** List all tasks for event
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `status` (enum: 'pending', 'completed', 'overdue', 'all')
- `category` (string: filter by category)
- `sortBy` (enum: 'dueDate', 'priority', 'createdAt')
- `sortOrder` (enum: 'asc', 'desc')
**Response (200):**
```json
{
  "tasks": [
    {
      "taskId": "string",
      "title": "string",
      "description": "string",
      "category": "string",
      "dueDate": "date",
      "priority": "enum ('low' | 'medium' | 'high')",
      "status": "enum ('pending' | 'completed')",
      "completedAt": "timestamp",
      "assignedTo": "string (userId, optional)",
      "createdBy": "string (userId)",
      "notes": "string",
      "isOverdue": "boolean",
      "createdAt": "timestamp"
    }
  ],
  "summary": {
    "total": "number",
    "completed": "number",
    "pending": "number",
    "overdue": "number"
  }
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/tasks
**Purpose:** Create new task
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "title": "string (required, max 200 chars)",
  "description": "string (optional, max 1000 chars)",
  "category": "string (optional, e.g., 'Venue', 'Catering')",
  "dueDate": "date (required)",
  "priority": "enum (optional, default: 'medium': 'low' | 'medium' | 'high')",
  "assignedTo": "string (optional, userId)",
  "notes": "string (optional, max 500 chars)"
}
```
**Response (201):**
```json
{
  "taskId": "string",
  "title": "string",
  "description": "string",
  "category": "string",
  "dueDate": "date",
  "priority": "string",
  "status": "string (default: 'pending')",
  "assignedTo": "string",
  "createdBy": "string",
  "notes": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Due date must be valid date
- Assigned user must exist (if provided)
**Actions:**
- Send notification to assigned user
- Create reminder for due date
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404 (assigned user not found)

---

#### PUT /api/events/:eventId/tasks/:taskId
**Purpose:** Update task
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional, plus:)
```json
{
  "status": "enum (optional: 'pending' | 'completed')"
}
```
**Response (200):**
```json
{
  "taskId": "string",
  "title": "string",
  "description": "string",
  "category": "string",
  "dueDate": "date",
  "priority": "string",
  "status": "string",
  "completedAt": "timestamp (if status changed to completed)",
  "assignedTo": "string",
  "notes": "string",
  "updatedAt": "timestamp"
}
```
**Actions:**
- If marked completed, record completion timestamp
- Send notification if reassigned
**Authorization:** Only event creator or assigned user
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/tasks/:taskId
**Purpose:** Delete task
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Task deleted successfully",
  "taskId": "string"
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### GET /api/events/:eventId/checklist-template
**Purpose:** Get pre-populated checklist template based on event type
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `eventType` (enum: uses event's type by default)
**Response (200):**
```json
{
  "eventType": "string",
  "templateName": "string",
  "categories": [
    {
      "name": "string",
      "tasks": [
        {
          "title": "string",
          "description": "string",
          "recommendedDaysBeforeEvent": "number",
          "priority": "string"
        }
      ]
    }
  ]
}
```
**Actions:**
- Returns template without creating tasks
- User can then choose which tasks to add
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Event Vendor Management Endpoints

#### GET /api/events/:eventId/vendors
**Purpose:** List vendors booked for event
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "vendors": [
    {
      "eventVendorId": "string",
      "vendorId": "string",
      "businessName": "string",
      "category": "string",
      "contactPerson": "string",
      "email": "string",
      "phone": "string",
      "status": "enum ('pending' | 'confirmed' | 'cancelled')",
      "contractAmount": "number",
      "depositPaid": "number",
      "balancedue": "number",
      "bookingDate": "date",
      "serviceDate": "date",
      "notes": "string",
      "rating": "number (null if event not completed)"
    }
  ],
  "summary": {
    "totalVendors": "number",
    "confirmed": "number",
    "pending": "number",
    "totalCost": "number",
    "totalPaid": "number",
    "totalOutstanding": "number"
  }
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/vendors
**Purpose:** Assign/book vendor to event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "vendorId": "string (required)",
  "contractAmount": "number (required, positive)",
  "depositAmount": "number (optional)",
  "serviceDate": "date (required)",
  "serviceTime": "string (optional, HH:MM)",
  "notes": "string (optional, max 1000 chars)",
  "contractUrl": "string (optional, PDF URL)"
}
```
**Response (201):**
```json
{
  "eventVendorId": "string",
  "vendorId": "string",
  "businessName": "string",
  "category": "string",
  "status": "string (default: 'pending')",
  "contractAmount": "number",
  "depositPaid": "number",
  "balanceDue": "number",
  "serviceDate": "date",
  "serviceTime": "string",
  "notes": "string",
  "contractUrl": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Vendor must exist
- Vendor cannot be booked twice for same event
- Service date should be on or before event date
- Deposit cannot exceed contract amount
**Actions:**
- Create expense in budget (if budget exists)
- Send confirmation to vendor
- Update vendor's booking calendar
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404, 409 (vendor already booked)

---

#### PUT /api/events/:eventId/vendors/:eventVendorId
**Purpose:** Update vendor booking details
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional, plus:)
```json
{
  "status": "enum (optional: 'pending' | 'confirmed' | 'cancelled')"
}
```
**Response (200):**
```json
{
  "eventVendorId": "string",
  "vendorId": "string",
  "businessName": "string",
  "status": "string",
  "contractAmount": "number",
  "depositPaid": "number",
  "balanceDue": "number",
  "serviceDate": "date",
  "serviceTime": "string",
  "notes": "string",
  "updatedAt": "timestamp"
}
```
**Actions:**
- If status changed to cancelled, notify vendor
- Update budget expense
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/vendors/:eventVendorId
**Purpose:** Remove vendor from event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "reason": "string (optional)",
  "refundAmount": "number (optional)"
}
```
**Response (200):**
```json
{
  "message": "Vendor removed from event",
  "eventVendorId": "string",
  "refundAmount": "number"
}
```
**Actions:**
- Update vendor's availability
- Update budget (remove expense or mark as refund)
- Notify vendor
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/vendors/:eventVendorId/payment
**Purpose:** Record payment to vendor
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "amount": "number (required, positive)",
  "paymentType": "enum (required: 'deposit' | 'partial' | 'final')",
  "paymentMethod": "string (optional)",
  "paymentDate": "date (required)",
  "transactionId": "string (optional)",
  "notes": "string (optional)"
}
```
**Response (200):**
```json
{
  "paymentId": "string",
  "eventVendorId": "string",
  "amount": "number",
  "paymentType": "string",
  "paymentMethod": "string",
  "paymentDate": "date",
  "depositPaid": "number (updated total)",
  "balanceDue": "number (updated balance)",
  "transactionId": "string",
  "notes": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Payment amount must not exceed balance due
- Payment date must be valid
**Actions:**
- Update vendor booking payment status
- Create/update budget expense
- Generate receipt (optional)
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

### Frontend Pages - Event Management

#### Page: /events
**Purpose:** List all user's events
**User Type:** Authenticated Event Planner
**Features:**
- Grid or list view of all events
- Filter by status (planning, confirmed, completed, cancelled)
- Filter by event type
- Search by event name
- Sort options (date, name, created date)
- Event cards showing: name, date, location, guest count, budget progress, completion percentage
- "Create New Event" button (prominent)
- Empty state with call-to-action if no events
- Pagination
**API Calls:**
- `GET /api/events` with query params for filtering/sorting
**Components:**
- Event card/list item (clickable to event detail)
- Filters sidebar/dropdown
- Search bar
- Pagination controls
**Navigation:**
- Click event card → `/events/:eventId/dashboard`
- Create button → `/events/new`

---

#### Page: /events/new
**Purpose:** Create new event form
**User Type:** Authenticated Event Planner
**Features:**
- Multi-step or single-page form
- Event basic info: name, type (dropdown), description
- Date and time pickers
- Location fields: venue name, address, city, state, country
- Guest count estimate (number input)
- Budget estimate (optional, currency input)
- Form validation (client and server-side)
- Save as draft option
- Cancel button (with unsaved changes warning)
- Submit button
**API Calls:**
- `POST /api/events`
**Validation:**
- Required fields: name, type, date, time, location
- Date must be in future
- Budget must be positive (if provided)
**Redirects:**
- On success → `/events/:eventId/dashboard` with success toast
- On cancel → `/events`

---

#### Page: /events/:eventId/dashboard
**Purpose:** Event overview and management hub
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Event header: name, date, countdown timer
- Quick stats widgets: guest count, RSVP status, budget usage, tasks completion
- Quick action buttons: Add Guest, Search Vendors, Create Task, Manage Budget
- Upcoming tasks list (next 5-10) with checkbox completion
- Recent activity feed
- Budget summary chart (pie/donut chart showing category breakdown)
- Vendor booking status
- Guest RSVP summary chart
- Event settings/edit button
- Navigation tabs/sidebar to: Guests, Budget, Vendors, Seating, Tasks, Website, Timeline
**API Calls:**
- `GET /api/events/:eventId/dashboard`
- `GET /api/events/:eventId`
- `PUT /api/events/:eventId/tasks/:taskId` (for task completion)
**Components:**
- Stats widgets with icons
- Progress bars
- Charts (using recharts or similar)
- Task checklist
- Activity timeline
**Real-time Updates:**
- Notifications for new RSVP, vendor responses, task deadlines

---

#### Page: /events/:eventId/guests
**Purpose:** Guest list management
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Guest list table with columns: name, email, RSVP status, plus ones, segment, table assignment, actions
- Add guest button (opens modal/drawer)
- Import CSV button
- Export CSV button
- Bulk actions: send invitations, delete selected, assign segment
- Filters: RSVP status, segment
- Search by name/email
- Sort by anystring (table assignment)",
      "invitationSent": "boolean",
      "invitationSentAt": "timestamp",
      "rsvpAt": "timestamp",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  },
  "summary": {
    "totalGuests": "number",
    "rsvpYes": "number",
    "rsvpNo": "number",
    "rsvpPending": "number",
    "totalAttending": "number (including plus ones)"
  }
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/guests
**Purpose:** Add single guest to event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "firstName": "string (required)",
  "lastName": "string (required)",
  "email": "string (optional, valid email)",
  "phone": "string (optional)",
  "segment": "string (optional, e.g., 'family', 'friends')",
  "plusOnes": "number (optional, default: 0)",
  "dietaryRestrictions": "string (optional)",
  "notes": "string (optional, max 500 chars)",
  "sendInvitation": "boolean (optional, default: false)"
}
```
**Response (201):**
```json
{
  "guestId": "string",
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "rsvpStatus": "string (default: 'pending')",
  "plusOnes": "number",
  "segment": "string",
  "dietaryRestrictions": "string",
  "notes": "string",
  "invitationSent": "boolean",
  "createdAt": "timestamp"
}
```
**Validations:**
- Email must be unique within event (if provided)
- Plus ones must be non-negative
**Actions:**
- If sendInvitation is true, send invitation email
- Update event guest count
**Errors:** 400 (validation), 401, 403, 409 (duplicate email)

---

#### POST /api/events/:eventId/guests/bulk
**Purpose:** Import multiple guests via CSV
**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`
**Request Body:** Form data with `file` (CSV file)
**CSV Format:**
```csv
firstName,lastName,email,phone,segment,plusOnes,dietaryRestrictions,notes
John,Doe,john@example.com,1234567890,family,1,vegetarian,Sits with bride's family
```
**Response (201):**
```json
{
  "imported": "number (successfully imported)",
  "failed": "number (failed to import)",
  "total": "number",
  "errors": [
    {
      "row": "number",
      "email": "string",
      "reason": "string"
    }
  ],
  "guests": [
    {
      "guestId": "string",
      "firstName": "string",
      "lastName": "string",
      "email": "string"
    }
  ]
}
```
**Validations:**
- CSV must have required headers
- Email validation per row
- Skip duplicate emails
- Max 1000 guests per upload
**Errors:** 400 (invalid CSV format), 413 (file too large)

---

#### GET /api/events/:eventId/guests/export
**Purpose:** Export guest list as CSV
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `format` (enum: 'csv', 'xlsx', default: 'csv')
- `rsvpStatus` (enum: filter by status)
- `includeNotes` (boolean, default: true)
**Response (200):**
- Content-Type: text/csv or application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
- Content-Disposition: attachment; filename="event-guests-{eventId}.csv"
**CSV Columns:**
- firstName, lastName, email, phone, rsvpStatus, plusOnes, segment, dietaryRestrictions, table, notes
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/guests/:guestId
**Purpose:** Update guest information
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "guestId": "string",
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "rsvpStatus": "string",
  "plusOnes": "number",
  "segment": "string",
  "dietaryRestrictions": "string",
  "notes": "string",
  "table": "


  # Ariya Platform - Complete API & Page Specifications

## Table of Contents
1. [Authentication & User Management](#1-authentication--user-management)
2. [Event Management](#2-event-management)
3. [Vendor & Venue Discovery](#3-vendor--venue-discovery)
4. [Inquiry, Quotes & Bookings](#4-inquiry-quotes--bookings)
5. [Messaging](#5-messaging)
6. [Event Website & Registry](#6-event-website--registry)
7. [AI Planning Assistant](#7-ai-planning-assistant)
8. [Payment & Monetization](#8-payment--monetization)
9. [Admin Management](#9-admin-management)
10. [Utility & System Services](#10-utility--system-services)

---

## 1. Authentication & User Management

### API Endpoints

#### POST /api/auth/register
**Purpose:** Register new user (Event Planner or Vendor)
**Request Body:**
```json
{
  "email": "string (required, valid email)",
  "password": "string (required, min 8 chars, must contain uppercase, lowercase, number, special char)",
  "firstName": "string (required)",
  "lastName": "string (required)",
  "userType": "enum (required: 'planner' | 'vendor')",
  "phone": "string (optional)",
  "agreeToTerms": "boolean (required, must be true)"
}
```
**Response (201):**
```json
{
  "userId": "string (UUID)",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "emailVerified": "boolean (false)",
  "createdAt": "timestamp"
}
```
**Validations:**
- Email must be unique in system
- Password strength validation
- Terms must be accepted
- Phone number format validation (if provided)
**Errors:** 400 (validation), 409 (email exists), 500 (server error)

---

#### POST /api/auth/login
**Purpose:** Authenticate user and return JWT token
**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)",
  "rememberMe": "boolean (optional, default: false)"
}
```
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "expiresIn": "number (seconds)",
  "profileComplete": "boolean"
}
```
**Validations:**
- Email and password required
- Rate limiting: max 5 attempts per 15 minutes
- Lock account after 10 failed attempts
**Errors:** 401 (invalid credentials), 423 (account locked), 429 (rate limit)

---

#### POST /api/auth/logout
**Purpose:** Invalidate current session/token
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Empty or `{ "refreshToken": "string" }`
**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```
**Actions:**
- Invalidate JWT token (add to blacklist)
- Clear refresh token from database
- Log logout event

---

#### POST /api/auth/refresh-token
**Purpose:** Get new access token using refresh token
**Request Body:**
```json
{
  "refreshToken": "string (required)"
}
```
**Response (200):**
```json
{
  "token": "string (new JWT)",
  "refreshToken": "string (new refresh token)",
  "expiresIn": "number"
}
```
**Validations:**
- Refresh token must be valid and not expired
- Refresh token must exist in database
**Errors:** 401 (invalid/expired token), 403 (token revoked)

---

#### POST /api/auth/social-login
**Purpose:** Authenticate using Google or Facebook OAuth
**Request Body:**
```json
{
  "provider": "enum (required: 'google' | 'facebook')",
  "accessToken": "string (required, from OAuth provider)",
  "userType": "enum (required for first-time: 'planner' | 'vendor')"
}
```
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "isNewUser": "boolean",
  "profilePicture": "string (URL)"
}
```
**Actions:**
- Verify OAuth token with provider
- Create user if doesn't exist
- Link social account to existing user if email matches
- Generate JWT token
**Errors:** 400 (invalid provider token), 409 (email conflict)

---

#### POST /api/auth/forgot-password
**Purpose:** Request password reset email
**Request Body:**
```json
{
  "email": "string (required)"
}
```
**Response (200):**
```json
{
  "message": "If the email exists, a reset link has been sent"
}
```
**Actions:**
- Generate reset token (expires in 1 hour)
- Store token in database
- Send email with reset link
- Rate limit: 1 request per 5 minutes per email
**Note:** Always return success to prevent email enumeration

---

#### POST /api/auth/reset-password
**Purpose:** Reset password using token from email
**Request Body:**
```json
{
  "token": "string (required, from email link)",
  "newPassword": "string (required, min 8 chars with complexity)"
}
```
**Response (200):**
```json
{
  "message": "Password reset successfully"
}
```
**Validations:**
- Token must be valid and not expired
- Password complexity requirements
**Actions:**
- Hash new password
- Invalidate reset token
- Invalidate all existing sessions
- Send confirmation email
**Errors:** 400 (invalid token/password), 410 (token expired)

---

#### POST /api/auth/verify-email
**Purpose:** Verify user email address
**Request Body:**
```json
{
  "token": "string (required, from verification email)"
}
```
**Response (200):**
```json
{
  "message": "Email verified successfully",
  "emailVerified": true
}
```
**Actions:**
- Mark email as verified in database
- Invalidate verification token
- Send welcome email
**Errors:** 400 (invalid token), 410 (token expired)

---

#### GET /api/users/:userId
**Purpose:** Get user profile details
**Headers:** `Authorization: Bearer {token}`
**Path Params:** `userId` (UUID)
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "phone": "string",
  "userType": "string",
  "profilePicture": "string (URL)",
  "emailVerified": "boolean",
  "createdAt": "timestamp",
  "updatedAt": "timestamp",
  "vendorProfile": {
    "businessName": "string",
    "categories": ["array of strings"],
    "rating": "number",
    "totalReviews": "number"
  }
}
```
**Authorization:** User can only access own profile or public vendor profiles
**Errors:** 403 (forbidden), 404 (user not found)

---

#### PUT /api/users/:userId
**Purpose:** Update user profile
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "firstName": "string (optional)",
  "lastName": "string (optional)",
  "phone": "string (optional)",
  "bio": "string (optional, max 500 chars)",
  "location": {
    "city": "string",
    "state": "string",
    "country": "string"
  }
}
```
**Response (200):**
```json
{
  "userId": "string",
  "firstName": "string",
  "lastName": "string",
  "phone": "string",
  "bio": "string",
  "location": "object",
  "updatedAt": "timestamp"
}
```
**Validations:**
- User can only update own profile
- Phone number format validation
**Errors:** 400 (validation error), 403 (forbidden)

---

#### DELETE /api/users/:userId
**Purpose:** Delete user account
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "password": "string (required for confirmation)",
  "reason": "string (optional)"
}
```
**Response (200):**
```json
{
  "message": "Account deleted successfully"
}
```
**Actions:**
- Verify password
- Soft delete user (mark as deleted)
- Anonymize personal data (GDPR compliance)
- Cancel active bookings
- Notify affected parties
- Delete after 30-day grace period
**Errors:** 401 (wrong password), 403 (forbidden)

---

#### POST /api/users/:userId/avatar
**Purpose:** Upload user profile picture
**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`
**Request Body:** Form data with `avatar` file
**File Requirements:**
- Max size: 5MB
- Allowed formats: JPEG, PNG, WebP
- Min dimensions: 200x200px
**Response (200):**
```json
{
  "profilePicture": "string (CDN URL)",
  "thumbnailUrl": "string (150x150 thumbnail URL)"
}
```
**Actions:**
- Validate file type and size
- Compress/optimize image
- Generate thumbnail
- Upload to cloud storage
- Delete old avatar
**Errors:** 400 (invalid file), 413 (file too large)

---

#### GET /api/users/:userId/notifications
**Purpose:** Get user notifications
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 20, max: 50)
- `unreadOnly` (boolean, default: false)
- `type` (enum: 'booking', 'message', 'payment', 'system')
**Response (200):**
```json
{
  "notifications": [
    {
      "notificationId": "string",
      "type": "string",
      "title": "string",
      "message": "string",
      "read": "boolean",
      "data": "object (context-specific)",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  },
  "unreadCount": "number"
}
```
**Errors:** 403 (forbidden)

---

#### PUT /api/users/:userId/notifications/:notificationId
**Purpose:** Mark notification as read
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "notificationId": "string",
  "read": true,
  "readAt": "timestamp"
}
```
**Errors:** 403 (forbidden), 404 (notification not found)

---

### Frontend Pages

#### Page: /register
**Purpose:** User registration page
**User Type:** Public (unauthenticated)
**Features:**
- Registration form with fields: email, password, confirm password, first name, last name, user type (planner/vendor)
- Password strength indicator
- Terms and conditions checkbox with link to terms page
- Social login buttons (Google, Facebook)
- Link to login page
- Form validation (client-side and server-side)
- Loading state during submission
- Error display for validation/server errors
- Success redirect to email verification notice or dashboard
**API Calls:**
- `POST /api/auth/register` on form submit
- `POST /api/auth/social-login` on social button click
**Validation Rules:**
- Email format validation
- Password: min 8 characters, must include uppercase, lowercase, number, special character
- Passwords must match
- All required fields filled
- Terms must be accepted
**Redirects:**
- On success → `/verify-email` or `/dashboard` (if email auto-verified with social login)
- If already logged in → redirect to dashboard

---

#### Page: /login
**Purpose:** User login page
**User Type:** Public (unauthenticated)
**Features:**
- Login form with email and password fields
- "Remember me" checkbox
- Social login buttons (Google, Facebook)
- "Forgot password?" link
- Link to registration page
- Form validation
- Loading state during authentication
- Error display for invalid credentials
- Rate limiting feedback (attempts remaining)
**API Calls:**
- `POST /api/auth/login` on form submit
- `POST /api/auth/social-login` on social button click
**Validation Rules:**
- Email format validation
- Password required
**Redirects:**
- On success → `/dashboard` or intended destination
- If already logged in → redirect to dashboard

---

#### Page: /forgot-password
**Purpose:** Request password reset
**User Type:** Public (unauthenticated)
**Features:**
- Email input field
- Submit button
- Success message display
- Link back to login
- Rate limiting feedback
**API Calls:**
- `POST /api/auth/forgot-password`
**Validation Rules:**
- Valid email format required
**UI States:**
- Initial form
- Loading state
- Success state with instructions
- Error state

---

#### Page: /reset-password?token={token}
**Purpose:** Reset password using token from email
**User Type:** Public (unauthenticated)
**Features:**
- New password field
- Confirm password field
- Password strength indicator
- Submit button
- Success message with redirect to login
- Invalid/expired token error handling
**API Calls:**
- `POST /api/auth/reset-password`
**Validation Rules:**
- Password complexity requirements
- Passwords must match
**Redirects:**
- On success → `/login` with success message

---

#### Page: /verify-email?token={token}
**Purpose:** Verify email address from link
**User Type:** Public (unauthenticated)
**Features:**
- Auto-verify on page load
- Loading indicator
- Success message
- Redirect countdown to dashboard or login
- Resend verification email button (if token expired)
**API Calls:**
- `POST /api/auth/verify-email` on mount
**States:**
- Verifying
- Success
- Already verified
- Token expired/invalid

---

#### Page: /dashboard (Event Planner)
**Purpose:** Event planner home dashboard
**User Type:** Authenticated Event Planner
**Features:**
- Overview statistics: total events, upcoming events, pending tasks, unread messages
- Quick action buttons: Create New Event, Search Vendors, View Messages
- Upcoming events list (next 5) with quick access
- Recent activity feed
- Pending tasks from all events
- Budget summary across all events
- Notifications panel
- Profile completion prompt (if incomplete)
**API Calls:**
- `GET /api/events?status=upcoming&limit=5`
- `GET /api/users/:userId/notifications?unreadOnly=true&limit=10`
- `GET /api/events/statistics` (custom endpoint for dashboard stats)
**Components:**
- Event cards (clickable to event detail)
- Task checklist (with completion toggle)
- Notification list
- Quick stats widgets
**Navigation:**
- Sidebar/header navigation to all major sections

---

#### Page: /dashboard (Vendor)
**Purpose:** Vendor home dashboard
**User Type:** Authenticated Vendor
**Features:**
- Overview statistics: total inquiries, pending responses, confirmed bookings, total revenue
- Profile completion status
- Pending inquiries requiring response
- Upcoming bookings calendar view
- Recent reviews
- Performance metrics: response time, booking rate, rating
- Subscription status widget
- Quick action buttons: Update Availability, Respond to Inquiry, View Analytics
**API Calls:**
- `GET /api/vendors/:vendorId`
- `GET /api/inquiries?status=pending`
- `GET /api/bookings?status=confirmed&upcoming=true`
- `GET /api/vendors/:vendorId/reviews?recent=true&limit=5`
- `GET /api/vendors/:vendorId/analytics`
**Components:**
- Stats dashboard widgets
- Inquiry cards
- Booking calendar
- Review cards
- Performance charts

---

#### Page: /profile
**Purpose:** User profile management
**User Type:** Authenticated (Any)
**Features:**
- Profile information display and edit form
- Profile picture upload with preview
- Email (read-only with verification status)
- Phone number
- Location (city, state, country)
- Bio/description
- Password change section
- Email notification preferences
- Account deletion option (with confirmation modal)
- Save button with loading state
**API Calls:**
- `GET /api/users/:userId`
- `PUT /api/users/:userId`
- `POST /api/users/:userId/avatar`
- `DELETE /api/users/:userId` (for account deletion)
**Validation:**
- Phone format validation
- Bio character limit (500)
**States:**
- View mode
- Edit mode
- Saving state
- Success/error feedback

---

## 2. Event Management

### API Endpoints

#### POST /api/events
**Purpose:** Create new event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "name": "string (required, max 200 chars)",
  "type": "enum (required: 'wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other')",
  "description": "string (optional, max 1000 chars)",
  "date": "date (required, ISO 8601 format)",
  "endDate": "date (optional, for multi-day events)",
  "time": "string (required, HH:MM format)",
  "location": {
    "venueName": "string (optional)",
    "address": "string (required)",
    "city": "string (required)",
    "state": "string (required)",
    "country": "string (required)",
    "zipCode": "string (optional)",
    "coordinates": {
      "lat": "number",
      "lng": "number"
    }
  },
  "guestCount": "number (optional, estimated)",
  "budget": "number (optional)",
  "status": "enum (default: 'planning': 'planning' | 'confirmed' | 'completed' | 'cancelled')"
}
```
**Response (201):**
```json
{
  "eventId": "string (UUID)",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "createdBy": "string (userId)",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Event date must be in the future
- End date must be after start date (if provided)
- Budget must be positive number
- User must be authenticated as event planner
**Actions:**
- Create default budget categories
- Generate event checklist template based on type
- Create event dashboard
**Errors:** 400 (validation), 401 (unauthorized), 403 (forbidden for vendors)

---

#### GET /api/events
**Purpose:** List all events for authenticated user
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 10, max: 50)
- `status` (enum: 'planning', 'confirmed', 'completed', 'cancelled', 'all')
- `type` (string: filter by event type)
- `sortBy` (enum: 'date', 'createdAt', 'name', default: 'date')
- `sortOrder` (enum: 'asc', 'desc', default: 'asc')
- `search` (string: search in event name/description)
**Response (200):**
```json
{
  "events": [
    {
      "eventId": "string",
      "name": "string",
      "type": "string",
      "date": "date",
      "location": {
        "city": "string",
        "state": "string"
      },
      "guestCount": "number",
      "budget": "number",
      "budgetSpent": "number",
      "status": "string",
      "tasksCompleted": "number",
      "tasksTotal": "number",
      "thumbnail": "string (URL)",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```
**Errors:** 401 (unauthorized)

---

#### GET /api/events/:eventId
**Purpose:** Get detailed event information
**Headers:** `Authorization: Bearer {token}`
**Path Params:** `eventId` (UUID)
**Response (200):**
```json
{
  "eventId": "string",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object (full location details)",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "createdBy": "string (userId)",
  "settings": {
    "isPublic": "boolean",
    "allowGuestPlusOnes": "boolean"
  },
  "statistics": {
    "totalGuests": "number",
    "rsvpYes": "number",
    "rsvpNo": "number",
    "rsvpPending": "number",
    "budgetSpent": "number",
    "budgetRemaining": "number",
    "tasksCompleted": "number",
    "tasksTotal": "number",
    "vendorsBooked": "number"
  },
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```
**Authorization:** Only event creator can access
**Errors:** 401 (unauthorized), 403 (forbidden), 404 (not found)

---

#### PUT /api/events/:eventId
**Purpose:** Update event details
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST /api/events (all fields optional)
**Response (200):**
```json
{
  "eventId": "string",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Same as create event
- Cannot change event type after creation
- Cannot set status to 'completed' if date is in future
**Authorization:** Only event creator
**Errors:** 400 (validation), 403 (forbidden), 404 (not found)

---

#### DELETE /api/events/:eventId
**Purpose:** Delete event (soft delete)
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "confirmDelete": "boolean (required, must be true)",
  "reason": "string (optional)"
}
```
**Response (200):**
```json
{
  "message": "Event deleted successfully",
  "eventId": "string"
}
```
**Actions:**
- Soft delete event (mark as deleted)
- Cancel all vendor bookings
- Notify booked vendors
- Archive event data
- Send confirmation email to event creator
**Authorization:** Only event creator
**Errors:** 400 (validation), 403 (forbidden), 404 (not found)

---

#### GET /api/events/:eventId/dashboard
**Purpose:** Get event dashboard overview data
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "event": {
    "eventId": "string",
    "name": "string",
    "date": "date",
    "daysUntilEvent": "number"
  },
  "summary": {
    "totalGuests": "number",
    "rsvpStatus": {
      "yes": "number",
      "no": "number",
      "pending": "number"
    },
    "budget": {
      "total": "number",
      "spent": "number",
      "remaining": "number",
      "percentageUsed": "number"
    },
    "vendors": {
      "total": "number",
      "confirmed": "number",
      "pending": "number"
    },
    "tasks": {
      "total": "number",
      "completed": "number",
      "overdue": "number",
      "dueSoon": "number"
    }
  },
  "upcomingTasks": [
    {
      "taskId": "string",
      "title": "string",
      "dueDate": "date",
      "priority": "string"
    }
  ],
  "recentActivity": [
    {
      "activityId": "string",
      "type": "string",
      "description": "string",
      "timestamp": "timestamp"
    }
  ]
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Guest Management Endpoints

#### GET /api/events/:eventId/guests
**Purpose:** List all guests for event
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 50, max: 200)
- `rsvpStatus` (enum: 'pending', 'yes', 'no', 'all')
- `segment` (string: filter by guest segment)
- `search` (string: search by name/email)
- `sortBy` (enum: 'name', 'rsvpStatus', 'createdAt')
**Response (200):**
```json
{
  "guests": [
    {
      "guestId": "string (UUID)",
      "firstName": "string",
      "lastName": "string",
      "email": "string",
      "phone": "string",
      "rsvpStatus": "enum ('pending' | 'yes' | 'no')",
      "plusOnes": "number",
      "segment": "string (e.g., 'family', 'friends', 'colleagues')",
      "dietaryRestrictions": "string",
      "notes": "string",
      "table": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Email must be unique within event (if changed)
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404, 409 (duplicate email)

---

#### DELETE /api/events/:eventId/guests/:guestId
**Purpose:** Remove guest from event
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Guest removed successfully",
  "guestId": "string"
}
```
**Actions:**
- Remove guest from seating chart (if assigned)
- Update event guest count
- Send notification to guest (optional)
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### GET /api/events/:eventId/guests/rsvp-status
**Purpose:** Get RSVP statistics and breakdown
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "summary": {
    "totalInvited": "number",
    "totalAttending": "number (including plus ones)",
    "rsvpYes": "number",
    "rsvpNo": "number",
    "rsvpPending": "number",
    "responseRate": "number (percentage)"
  },
  "bySegment": [
    {
      "segment": "string",
      "invited": "number",
      "yes": "number",
      "no": "number",
      "pending": "number"
    }
  ],
  "dietaryRestrictions": [
    {
      "restriction": "string",
      "count": "number"
    }
  ]
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/guests/:guestId/rsvp
**Purpose:** Update guest RSVP status
**Headers:** `Authorization: Bearer {token}` (optional for public RSVP)
**Request Body:**
```json
{
  "rsvpStatus": "enum (required: 'yes' | 'no')",
  "plusOnes": "number (optional, for yes responses)",
  "dietaryRestrictions": "string (optional)",
  "message": "string (optional, max 500 chars)"
}
```
**Response (200):**
```json
{
  "guestId": "string",
  "firstName": "string",
  "lastName": "string",
  "rsvpStatus": "string",
  "plusOnes": "number",
  "rsvpAt": "timestamp"
}
```
**Actions:**
- Update RSVP status
- Update event attendance count
- Send confirmation email to guest
- Notify event creator
**Authorization:** Guest (via RSVP link) or event creator
**Errors:** 400 (validation), 404

---

### Budget Management Endpoints

#### GET /api/events/:eventId/budget
**Purpose:** Get complete budget overview
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "eventId": "string",
  "totalBudget": "number",
  "totalSpent": "number",
  "totalRemaining": "number",
  "percentageUsed": "number",
  "categories": [
    {
      "categoryId": "string",
      "name": "string (e.g., 'Venue', 'Catering', 'Entertainment')",
      "budgetAllocated": "number",
      "spent": "number",
      "remaining": "number",
      "percentageUsed": "number",
      "expenses": [
        {
          "expenseId": "string",
          "description": "string",
          "amount": "number",
          "vendor": "string",
          "date": "date",
          "isPaid": "boolean"
        }
      ]
    }
  ],
  "upcomingPayments": [
    {
      "expenseId": "string",
      "description": "string",
      "amount": "number",
      "dueDate": "date",
      "vendor": "string"
    }
  ],
  "updatedAt": "timestamp"
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/budget/categories
**Purpose:** Create budget category
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "name": "string (required, max 100 chars)",
  "budgetAllocated": "number (required, positive)",
  "color": "string (optional, hex color code)",
  "icon": "string (optional)",
  "description": "string (optional, max 500 chars)"
}
```
**Response (201):**
```json
{
  "categoryId": "string",
  "name": "string",
  "budgetAllocated": "number",
  "spent": "number (default: 0)",
  "remaining": "number",
  "color": "string",
  "icon": "string",
  "description": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Budget must be positive
- Category name must be unique within event
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 409 (duplicate name)

---

#### PUT /api/events/:eventId/budget/categories/:categoryId
**Purpose:** Update budget category
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "categoryId": "string",
  "name": "string",
  "budgetAllocated": "number",
  "spent": "number",
  "remaining": "number",
  "color": "string",
  "icon": "string",
  "description": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- If reducing budget, new amount must be >= spent amount
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/budget/categories/:categoryId
**Purpose:** Delete budget category
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "reassignExpensesTo": "string (optional, categoryId to move expenses to)"
}
```
**Response (200):**
```json
{
  "message": "Category deleted successfully",
  "categoryId": "string",
  "expensesReassigned": "number"
}
```
**Actions:**
- If category has expenses and no reassignment target, prevent deletion
- Reassign expenses if target category provided
**Authorization:** Only event creator
**Errors:** 400 (has expenses, no reassignment), 401, 403, 404

---

#### POST /api/events/:eventId/budget/expenses
**Purpose:** Add expense to budget
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "categoryId": "string (required)",
  "description": "string (required, max 200 chars)",
  "amount": "number (required, positive)",
  "vendorId": "string (optional, linked vendor)",
  "date": "date (required)",
  "dueDate": "date (optional, for unpaid expenses)",
  "isPaid": "boolean (default: false)",
  "paidDate": "date (optional, required if isPaid is true)",
  "paymentMethod": "string (optional)",
  "notes": "string (optional, max 500 chars)",
  "receipt": "string (optional, file URL)"
}
```
**Response (201):**
```json
{
  "expenseId": "string",
  "categoryId": "string",
  "categoryName": "string",
  "description": "string",
  "amount": "number",
  "vendorId": "string",
  "vendorName": "string",
  "date": "date",
  "dueDate": "date",
  "isPaid": "boolean",
  "paidDate": "date",
  "paymentMethod": "string",
  "notes": "string",
  "receipt": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Category must exist
- Amount must be positive
- If isPaid is true, paidDate is required
- Vendor must exist (if provided)
**Actions:**
- Update category spent amount
- Update event total spent
- Create payment reminder if unpaid
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404 (category/vendor not found)

---

#### PUT /api/events/:eventId/budget/expenses/:expenseId
**Purpose:** Update expense
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "expenseId": "string",
  "categoryId": "string",
  "categoryName": "string",
  "description": "string",
  "amount": "number",
  "vendorId": "string",
  "vendorName": "string",
  "date": "date",
  "dueDate": "date",
  "isPaid": "boolean",
  "paidDate": "date",
  "paymentMethod": "string",
  "notes": "string",
  "receipt": "string",
  "updatedAt": "timestamp"
}
```
**Actions:**
- Recalculate category and event totals if amount changed
- Clear payment reminder if marked as paid
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/budget/expenses/:expenseId
**Purpose:** Delete expense
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Expense deleted successfully",
  "expenseId": "string",
  "amountRefunded": "number"
}
```
**Actions:**
- Update category spent amount
- Update event total spent
- Delete payment reminder
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### GET /api/events/:eventId/budget/summary
**Purpose:** Get budget vs actual summary with analytics
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "overview": {
    "totalBudget": "number",
    "totalSpent": "number",
    "totalRemaining": "number",
    "percentageUsed": "number",
    "status": "enum ('under_budget' | 'on_track' | 'over_budget')"
  },
  "categoryBreakdown": [
    {
      "categoryId": "string",
      "name": "string",
      "budgeted": "number",
      "spent": "number",
      "variance": "number (budgeted - spent)",
      "percentageOfTotal": "number"
    }
  ],
  "spendingTrend": [
    {
      "month": "string",
      "amount": "number"
    }
  ],
  "topExpenses": [
    {
      "expenseId": "string",
      "description": "string",
      "amount": "number",
      "category": "string"
    }
  ],
  "recommendations": [
    "string (AI-generated cost-saving tips)"
  ]
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Seating Arrangement Endpoints

#### GET /api/events/:eventId/seating
**Purpose:** Get seating chart layout
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "eventId": "string",
  "layout": {
    "width": "number (canvas width)",
    "height": "number (canvas height)",
    "scale": "number"
  },
  "tables": [
    {
      "tableId": "string",
      "name": "string (e.g., 'Table 1', 'Head Table')",
      "type": "enum ('round' | 'rectangle' | 'square')",
      "capacity": "number",
      "position": {
        "x": "number",
        "y": "number"
      },
      "rotation": "number (degrees)",
      "seats": [
        {
          "seatId": "string",
          "position": "number (1-capacity)",
          "guestId": "string (null if unassigned)",
          "guestName": "string"
        }
      ],
      "assignedGuests": "number",
      "notes": "string"
    }
  ],
  "unassignedGuests": [
    {
      "guestId": "string",
      "firstName": "string",
      "lastName": "string",
      "segment": "string"
    }
  ],
  "statistics": {
    "totalTables": "number",
    "totalSeats": "number",
    "assignedSeats": "number",
    "unassignedGuests": "number"
  },
  "updatedAt": "timestamp"
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/seating/tables
**Purpose:** Create table in seating chart
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "name": "string (required, max 50 chars)",
  "type": "enum (required: 'round' | 'rectangle' | 'square')",
  "capacity": "number (required, 2-20)",
  "position": {
    "x": "number (required)",
    "y": "number (required)"
  },
  "rotation": "number (optional, default: 0)",
  "notes": "string (optional, max 200 chars)"
}
```
**Response (201):**
```json
{
  "tableId": "string",
  "name": "string",
  "type": "string",
  "capacity": "number",
  "position": "object",
  "rotation": "number",
  "seats": [
    {
      "seatId": "string",
      "position": "number",
      "guestId": null
    }
  ],
  "notes": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Capacity must be between 2 and 20
- Position must be within canvas bounds
**Actions:**
- Auto-generate seat positions based on table type
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403

---

#### PUT /api/events/:eventId/seating/tables/:tableId
**Purpose:** Update table properties
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "tableId": "string",
  "name": "string",
  "type": "string",
  "capacity": "number",
  "position": "object",
  "rotation": "number",
  "seats": "array",
  "assignedGuests": "number",
  "notes": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Cannot reduce capacity below number of assigned guests
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/seating/tables/:tableId
**Purpose:** Delete table from seating chart
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "unassignGuests": "boolean (optional, default: true)"
}
```
**Response (200):**
```json
{
  "message": "Table deleted successfully",
  "tableId": "string",
  "guestsUnassigned": "number"
}
```
**Actions:**
- Unassign all guests from table
- Update seating statistics
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/seating/assign
**Purpose:** Assign guest to seat
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "guestId": "string (required)",
  "tableId": "string (required)",
  "seatId": "string (optional, auto-assign if not provided)"
}
```
**Response (200):**
```json
{
  "guestId": "string",
  "guestName": "string",
  "tableId": "string",
  "tableName": "string",
  "seatId": "string",
  "seatPosition": "number"
}
```
**Validations:**
- Guest must exist and not already be assigned
- Table must have available seats
- Seat must be empty (if specified)
**Actions:**
- Update guest record with table assignment
- Mark seat as occupied
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404, 409 (seat taken)

---

#### GET /api/events/:eventId/seating/export
**Purpose:** Export seating chart as PDF
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `format` (enum: 'pdf', 'png', default: 'pdf')
- `includeNames` (boolean, default: true)
- `orientation` (enum: 'portrait', 'landscape', default: 'landscape')
**Response (200):**
- Content-Type: application/pdf or image/png
- Content-Disposition: attachment; filename="seating-chart-{eventId}.pdf"
**Actions:**
- Generate visual representation of seating chart
- Include table names and guest names
- Render to PDF or image
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Task Management Endpoints

#### GET /api/events/:eventId/tasks
**Purpose:** List all tasks for event
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `status` (enum: 'pending', 'completed', 'overdue', 'all')
- `category` (string: filter by category)
- `sortBy` (enum: 'dueDate', 'priority', 'createdAt')
- `sortOrder` (enum: 'asc', 'desc')
**Response (200):**
```json
{
  "tasks": [
    {
      "taskId": "string",
      "title": "string",
      "description": "string",
      "category": "string",
      "dueDate": "date",
      "priority": "enum ('low' | 'medium' | 'high')",
      "status": "enum ('pending' | 'completed')",
      "completedAt": "timestamp",
      "assignedTo": "string (userId, optional)",
      "createdBy": "string (userId)",
      "notes": "string",
      "isOverdue": "boolean",
      "createdAt": "timestamp"
    }
  ],
  "summary": {
    "total": "number",
    "completed": "number",
    "pending": "number",
    "overdue": "number"
  }
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/tasks
**Purpose:** Create new task
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "title": "string (required, max 200 chars)",
  "description": "string (optional, max 1000 chars)",
  "category": "string (optional, e.g., 'Venue', 'Catering')",
  "dueDate": "date (required)",
  "priority": "enum (optional, default: 'medium': 'low' | 'medium' | 'high')",
  "assignedTo": "string (optional, userId)",
  "notes": "string (optional, max 500 chars)"
}
```
**Response (201):**
```json
{
  "taskId": "string",
  "title": "string",
  "description": "string",
  "category": "string",
  "dueDate": "date",
  "priority": "string",
  "status": "string (default: 'pending')",
  "assignedTo": "string",
  "createdBy": "string",
  "notes": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Due date must be valid date
- Assigned user must exist (if provided)
**Actions:**
- Send notification to assigned user
- Create reminder for due date
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404 (assigned user not found)

---

#### PUT /api/events/:eventId/tasks/:taskId
**Purpose:** Update task
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional, plus:)
```json
{
  "status": "enum (optional: 'pending' | 'completed')"
}
```
**Response (200):**
```json
{
  "taskId": "string",
  "title": "string",
  "description": "string",
  "category": "string",
  "dueDate": "date",
  "priority": "string",
  "status": "string",
  "completedAt": "timestamp (if status changed to completed)",
  "assignedTo": "string",
  "notes": "string",
  "updatedAt": "timestamp"
}
```
**Actions:**
- If marked completed, record completion timestamp
- Send notification if reassigned
**Authorization:** Only event creator or assigned user
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/tasks/:taskId
**Purpose:** Delete task
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Task deleted successfully",
  "taskId": "string"
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### GET /api/events/:eventId/checklist-template
**Purpose:** Get pre-populated checklist template based on event type
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `eventType` (enum: uses event's type by default)
**Response (200):**
```json
{
  "eventType": "string",
  "templateName": "string",
  "categories": [
    {
      "name": "string",
      "tasks": [
        {
          "title": "string",
          "description": "string",
          "recommendedDaysBeforeEvent": "number",
          "priority": "string"
        }
      ]
    }
  ]
}
```
**Actions:**
- Returns template without creating tasks
- User can then choose which tasks to add
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Event Vendor Management Endpoints

#### GET /api/events/:eventId/vendors
**Purpose:** List vendors booked for event
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "vendors": [
    {
      "eventVendorId": "string",
      "vendorId": "string",
      "businessName": "string",
      "category": "string",
      "contactPerson": "string",
      "email": "string",
      "phone": "string",
      "status": "enum ('pending' | 'confirmed' | 'cancelled')",
      "contractAmount": "number",
      "depositPaid": "number",
      "balancedue": "number",
      "bookingDate": "date",
      "serviceDate": "date",
      "notes": "string",
      "rating": "number (null if event not completed)"
    }
  ],
  "summary": {
    "totalVendors": "number",
    "confirmed": "number",
    "pending": "number",
    "totalCost": "number",
    "totalPaid": "number",
    "totalOutstanding": "number"
  }
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/vendors
**Purpose:** Assign/book vendor to event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "vendorId": "string (required)",
  "contractAmount": "number (required, positive)",
  "depositAmount": "number (optional)",
  "serviceDate": "date (required)",
  "serviceTime": "string (optional, HH:MM)",
  "notes": "string (optional, max 1000 chars)",
  "contractUrl": "string (optional, PDF URL)"
}
```
**Response (201):**
```json
{
  "eventVendorId": "string",
  "vendorId": "string",
  "businessName": "string",
  "category": "string",
  "status": "string (default: 'pending')",
  "contractAmount": "number",
  "depositPaid": "number",
  "balanceDue": "number",
  "serviceDate": "date",
  "serviceTime": "string",
  "notes": "string",
  "contractUrl": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Vendor must exist
- Vendor cannot be booked twice for same event
- Service date should be on or before event date
- Deposit cannot exceed contract amount
**Actions:**
- Create expense in budget (if budget exists)
- Send confirmation to vendor
- Update vendor's booking calendar
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404, 409 (vendor already booked)

---

#### PUT /api/events/:eventId/vendors/:eventVendorId
**Purpose:** Update vendor booking details
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional, plus:)
```json
{
  "status": "enum (optional: 'pending' | 'confirmed' | 'cancelled')"
}
```
**Response (200):**
```json
{
  "eventVendorId": "string",
  "vendorId": "string",
  "businessName": "string",
  "status": "string",
  "contractAmount": "number",
  "depositPaid": "number",
  "balanceDue": "number",
  "serviceDate": "date",
  "serviceTime": "string",
  "notes": "string",
  "updatedAt": "timestamp"
}
```
**Actions:**
- If status changed to cancelled, notify vendor
- Update budget expense
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/vendors/:eventVendorId
**Purpose:** Remove vendor from event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "reason": "string (optional)",
  "refundAmount": "number (optional)"
}
```
**Response (200):**
```json
{
  "message": "Vendor removed from event",
  "eventVendorId": "string",
  "refundAmount": "number"
}
```
**Actions:**
- Update vendor's availability
- Update budget (remove expense or mark as refund)
- Notify vendor
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/vendors/:eventVendorId/payment
**Purpose:** Record payment to vendor
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "amount": "number (required, positive)",
  "paymentType": "enum (required: 'deposit' | 'partial' | 'final')",
  "paymentMethod": "string (optional)",
  "paymentDate": "date (required)",
  "transactionId": "string (optional)",
  "notes": "string (optional)"
}
```
**Response (200):**
```json
{
  "paymentId": "string",
  "eventVendorId": "string",
  "amount": "number",
  "paymentType": "string",
  "paymentMethod": "string",
  "paymentDate": "date",
  "depositPaid": "number (updated total)",
  "balanceDue": "number (updated balance)",
  "transactionId": "string",
  "notes": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Payment amount must not exceed balance due
- Payment date must be valid
**Actions:**
- Update vendor booking payment status
- Create/update budget expense
- Generate receipt (optional)
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

### Frontend Pages - Event Management

#### Page: /events
**Purpose:** List all user's events
**User Type:** Authenticated Event Planner
**Features:**
- Grid or list view of all events
- Filter by status (planning, confirmed, completed, cancelled)
- Filter by event type
- Search by event name
- Sort options (date, name, created date)
- Event cards showing: name, date, location, guest count, budget progress, completion percentage
- "Create New Event" button (prominent)
- Empty state with call-to-action if no events
- Pagination
**API Calls:**
- `GET /api/events` with query params for filtering/sorting
**Components:**
- Event card/list item (clickable to event detail)
- Filters sidebar/dropdown
- Search bar
- Pagination controls
**Navigation:**
- Click event card → `/events/:eventId/dashboard`
- Create button → `/events/new`

---

#### Page: /events/new
**Purpose:** Create new event form
**User Type:** Authenticated Event Planner
**Features:**
- Multi-step or single-page form
- Event basic info: name, type (dropdown), description
- Date and time pickers
- Location fields: venue name, address, city, state, country
- Guest count estimate (number input)
- Budget estimate (optional, currency input)
- Form validation (client and server-side)
- Save as draft option
- Cancel button (with unsaved changes warning)
- Submit button
**API Calls:**
- `POST /api/events`
**Validation:**
- Required fields: name, type, date, time, location
- Date must be in future
- Budget must be positive (if provided)
**Redirects:**
- On success → `/events/:eventId/dashboard` with success toast
- On cancel → `/events`

---

#### Page: /events/:eventId/dashboard
**Purpose:** Event overview and management hub
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Event header: name, date, countdown timer
- Quick stats widgets: guest count, RSVP status, budget usage, tasks completion
- Quick action buttons: Add Guest, Search Vendors, Create Task, Manage Budget
- Upcoming tasks list (next 5-10) with checkbox completion
- Recent activity feed
- Budget summary chart (pie/donut chart showing category breakdown)
- Vendor booking status
- Guest RSVP summary chart
- Event settings/edit button
- Navigation tabs/sidebar to: Guests, Budget, Vendors, Seating, Tasks, Website, Timeline
**API Calls:**
- `GET /api/events/:eventId/dashboard`
- `GET /api/events/:eventId`
- `PUT /api/events/:eventId/tasks/:taskId` (for task completion)
**Components:**
- Stats widgets with icons
- Progress bars
- Charts (using recharts or similar)
- Task checklist
- Activity timeline
**Real-time Updates:**
- Notifications for new RSVP, vendor responses, task deadlines

---

#### Page: /events/:eventId/guests
**Purpose:** Guest list management
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Guest list table with columns: name, email, RSVP status, plus ones, segment, table assignment, actions
- Add guest button (opens modal/drawer)
- Import CSV button
- Export CSV button
- Bulk actions: send invitations, delete selected, assign segment
- Filters: RSVP status, segment
- Search by name/email
- Sort by any column
- RSVP status badges (color-coded)
- Guest detail view/edit (modal or inline)
- Pagination
- Summary stats: total guests, RSVP breakdown, total attending
- Dietary restrictions summary
**API Calls:**
- `GET /api/events/:eventId/guests` (with filters/search/sort params)
- `POST /api/events/:eventId/guests` (add guest)
- `POST /api/events/:eventId/guests/bulk` (import CSV)
- `GET /api/events/:eventId/guests/export` (export)
- `PUT /api/events/:eventId/guests/:guestId` (update)
- `DELETE /api/events/:eventId/guests/:guestId` (remove)
- `GET /api/events/:eventId/guests/rsvp-status` (summary)
**Components:**
- Data table with sorting/filtering
- Add/edit guest modal
- File upload modal (CSV import)
- Confirmation modals for delete
- Filter dropdowns
- Search input
**Interactions:**
- Click guest row → expand/open edit modal
- Select multiple → show bulk action bar
- Drag and drop CSV file for import

---

#### Page: /events/:eventId/budget
**Purpose:** Budget planning and expense tracking
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Budget overview section: total, spent, remaining with progress bar
- Budget allocation pie/donut chart by category
- Category cards showing: name, allocated, spent, remaining, percentage used
- Add category button
- Expense list per category (collapsible)
- Add expense button (per category or global)
- Filter expenses: by category, paid/unpaid, date range
- Search expenses
- Upcoming payments section (expenses with due dates)
- Budget vs actual comparison chart (bar chart)
- Export budget report (PDF/CSV)
- AI budget optimization suggestions (if AI feature enabled)
**API Calls:**
- `GET /api/events/:eventId/budget`
- `POST /api/events/:eventId/budget/categories`
- `PUT /api/events/:eventId/budget/categories/:categoryId`
- `DELETE /api/events/:eventId/budget/categories/:categoryId`
- `POST /api/events/:eventId/budget/expenses`
- `PUT /api/events/:eventId/budget/expenses/:expenseId`
- `DELETE /api/events/:eventId/budget/expenses/:expenseId`
- `GET /api/events/:eventId/budget/summary`
**Components:**
- Budget overview cards
- Category cards with progress bars
- Expense list/table
- Add/edit category modal
- Add/edit expense modal
- Charts (pie, bar)
- Payment reminder alerts
**Validation:**
- Amounts must be positive
- Cannot delete category with expenses (must reassign)
- Cannot reduce category budget below spent amount
**Interactions:**
- Click category card → expand to show expenses
- Toggle expense paid status with checkbox
- Visual indicators for over-budget categories (red)

---

#### Page: /events/:eventId/seating
**Purpose:** Interactive seating chart designer
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Canvas area for seating chart (drag-and-drop interface)
- Table palette: round, rectangle, square table options
- Drag table from palette to canvas
- Click table to edit: name, capacity, rotation
- Guest assignment panel (sidebar): list of unassigned guests
- Drag guest to table to assign
- Click seat to assign/unassign guest
- Table editor: change capacity, name, position, rotation
- Zoom in/out controls
- Grid/snap to grid option
- Undo/redo functionality
- Save button
- Export seating chart (PDF, PNG)
- Summary stats: total tables, total seats, assigned/unassigned guests
- Search guests
- Filter guests by segment
**API Calls:**
- `GET /api/events/:eventId/seating`
- `POST /api/events/:eventId/seating/tables`
- `PUT /api/events/:eventId/seating/tables/:tableId`
- `DELETE /api/events/:eventId/seating/tables/:tableId`
- `PUT /api/events/:eventId/seating/assign`
- `GET /api/events/:eventId/seating/export`
**Components:**
- Canvas with drag-and-drop (use HTML5 drag-drop or library like react-dnd)
- Table shapes (SVG or Canvas rendering)
- Guest list panel
- Table properties panel
- Toolbar with controls
**Interactions:**
- Drag tables from palette to canvas
- Drag guests to tables
- Click table to select/edit
- Double-click guest to auto-assign to nearest table with space
- Right-click table for context menu (edit, delete)
**State Management:**
- Track canvas state (tables, positions)
- Track guest assignments
- Undo/redo history
- Auto-save on changes (debounced)

---

#### Page: /events/:eventId/tasks
**Purpose:** Task and checklist management
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Task list with categories
- Filter by status: all, pending, completed, overdue
- Filter by category
- Filter by priority
- Sort by due date, priority, created date
- Add task button
- Load checklist template button (for event type)
- Task cards/rows showing: title, due date, priority, status, category, assignee
- Checkbox to mark complete
- Task detail view (modal or expanded row)
- Edit/delete task actions
- Overdue tasks highlighted in red
- Tasks due soon (within 7 days) highlighted in yellow
- Progress indicator: X of Y tasks completed
- Calendar view option (month/week view of tasks)
**API Calls:**
- `GET /api/events/:eventId/tasks` (with filters/sort)
- `POST /api/events/:eventId/tasks`
- `PUT /api/events/:eventId/tasks/:taskId`
- `DELETE /api/events/:eventId/tasks/:taskId`
- `GET /api/events/:eventId/checklist-template`
**Components:**
- Task list (grouped by category or flat)
- Add/edit task modal
- Task card with checkbox, labels, badges
- Calendar component (optional view)
- Checklist template selector
**Interactions:**
- Click checkbox to toggle completion
- Click task to view/edit details
- Drag to reorder tasks (optional)
- Click "Load Template" → show template modal → select tasks to import

---

#### Page: /events/:eventId/vendors
**Purpose:** Manage booked vendors for event
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- List of booked vendors by category
- Vendor cards showing: business name, category, contact, service date, contract amount, payment status
- Add vendor button → opens vendor search
- Payment tracking per vendor: deposit paid, balance due
- Payment history
- Record payment button
- Vendor status badges: pending, confirmed, cancelled
- Contact vendor button (opens messaging)
- View vendor profile link
- Contract upload/view
- Notes field per vendor
- Summary stats: total vendors, total cost, total paid, outstanding balance
- Filter by category, status
- Sort by service date, amount
**API Calls:**
- `GET /api/events/:eventId/vendors`
- `POST /api/events/:eventId/vendors` (assign vendor)
- `PUT /api/events/:eventId/vendors/:eventVendorId`
- `DELETE /api/events/:eventId/vendors/:eventVendorId`
- `PUT /api/events/:eventId/vendors/:eventVendorId/payment`
**Components:**
- Vendor cards (grouped by category or list)
- Add vendor search modal (integrates with vendor search)
- Payment modal
- Vendor detail view
- Payment history timeline
**Interactions:**
- Click "Add Vendor" → search vendors → select → book
- Click "Record Payment" → payment modal
- Click vendor card → expand details
- Status change dropdown

---

## 3. Vendor & Venue Discovery

### API Endpoints

#### GET /api/vendors
**Purpose:** Search and filter vendors/venues
**Headers:** `Authorization: Bearer {token}` (optional, better results if authenticated)
**Query Params:**
- `search` (string: keyword search in business name, description)
- `category` (string or array: filter by category)
- `location` (string: city, state, or coordinates)
- `radius` (number: search radius in km, default: 50)
- `minPrice` (number: minimum price range)
- `maxPrice` (number: maximum price range)
- `minRating` (number: minimum rating 1-5)
- `availableOn` (date: filter by availability)
- `features` (array: specific features, e.g., ["outdoor_space", "parking"])
- `sortBy` (enum: 'relevance', 'rating', 'price_low', 'price_high', 'distance', 'popularity')
- `page` (number, default: 1)
- `limit` (number, default: 20, max: 50)
**Response (200):**
```json
{
  "vendors": [
    {
      "vendorId": "string",
      "businessName": "string",
      "category": "string",
      "subCategories": ["array of strings"],
      "description": "string (truncated, max 200 chars)",
      "location": {
        "city": "string",
        "state": "string",
        "distance": "number (km from search location)"
      },
      "priceRange": {
        "min": "number",
        "max": "number",
        "currency": "string"
      },
      "rating": "number (1-5)",
      "reviewCount": "number",
      "thumbnailImage": "string (URL)",
      "isFeatured": "boolean",
      "isPremium": "boolean",
      "responseTime": "string (e.g., '< 2 hours')",
      "availability": "enum ('available' | 'limited' | 'booked')",
      "tags": ["array of strings"]
    }
  ],
  "filters": {
    "categories": [
      {
        "name": "string",
        "count": "number"
      }
    ],
    "priceRanges": [
      {
        "label": "string",
        "min": "number",
        "max": "number",
        "count": "number"
      }
    ],
    "ratings": [
      {
        "rating": "number",
        "count": "number"
      }
    ]
  },
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```
**Search Logic:**
- Full-text search in business name, description, tags
- Elasticsearch or similar for fast, relevant results
- Boost featured/premium vendors in results
- Location-based sorting if location provided
**Errors:** 400 (invalid params)

---

#### GET /api/vendors/:vendorId
**Purpose:** Get detailed vendor profile
**Headers:** `Authorization: Bearer {token}` (optional)
**Path Params:** `vendorId` (UUID)
**Response (200):**
```json
{
  "vendorId": "string",
  "businessName": "string",
  "category": "string",
  "subCategories": ["array of strings"],
  "description": "string (full)",
  "owner": {
    "userId": "string",
    "firstName": "string",
    "lastName": "string"
  },
  "contact": {
    "email": "string",
    "phone": "string",
    "website": "string",
    "socialMedia": {
      "facebook": "string",
      "instagram": "string",
      "twitter": "string"
    }
  },
  "location": {
    "address": "string",
    "city": "string",
    "state": "string",
    "country": "string",
    "zipCode": "string",
    "coordinates": {
      "lat": "number",
      "lng": "number"
    }
  },
  "pricing": {
    "packages": [
      {
        "packageId": "string",
        "name": "string",
        "description": "string",
        "price": "number",
        "duration": "string (e.g., '4 hours')",
        "includes": ["array of strings"]
      }
    ],
    "hourlyRate": "number (optional)",
    "currency": "string"
  },
  "portfolio": [
    {
      "mediaId": "string",
      "type": "enum ('image' | 'video')",
      "url": "string",
      "caption": "string",
      "order": "number"
    }
  ],
  "faqs": [
    {
      "question": "string",
      "answer": "string"
    }
  ],
  "features": ["array of strings (e.g., 'parking', 'outdoor_space')"],
  "rating": {
    "average": "number (1-5)",
    "total": "number (total reviews)",
    "breakdown": {
      "5": "number",
      "4": "number",
      "3": "number",
      "2": "number",
      "1": "number"
    }
  },
  "reviews": [
    {
      "reviewId": "string",
      "author": {
        "firstName": "string",
        "lastName": "string",
        "initial": "string"
      },
      "rating": "number",
      "comment": "string",
      "eventType": "string",
      "createdAt": "timestamp"
    }
  ],
  "isPremium": "boolean",
  "isFeatured": "boolean",
  "isVerified": "boolean",
  "responseTime": "string",
  "totalBookings": "number",
  "yearsInBusiness": "number",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```
**Actions:**
- Increment view count (for analytics)
- Track visitor if authenticated (for vendor analytics)
**Errors:** 404 (vendor not found)

---

#### GET /api/vendors/categories
**Purpose:** Get all vendor categories with counts
**Response (200):**
```json
{
  "categories": [
    {
      "slug": "string (e.g., 'venues')",
      "name": "string (e.g., 'Venues')",
      "description": "string",
      "icon": "string (icon name or URL)",
      "subCategories": [
        {
          "slug": "string",
          "name": "string"
        }
      ],
      "vendorCount": "number"
    }
  ]
}
```
**Categories List:**
- Venues, DJs & Bands, MCs & Hosts, Catering Services, Decorators, Florists, Car Hire, Photographers, Videographers, Event Planners, Equipment Rentals, Party Rentals, Hair & Makeup Artists, Wedding Dress & Attire, Stationery & Invitations, Security Services, Clean-up Crew, Travel & Accommodation

---

#### GET /api/vendors/featured
**Purpose:** Get featured/promoted vendors
**Query Params:**
- `category` (string: filter by category)
- `location` (string: filter by location)
- `limit` (number, default: 10, max: 20)
**Response (200):**
```json
{
  "vendors": [
    {
      "vendorId": "string",
      "businessName": "string",
      "category": "string",
      "description": "string",
      "thumbnailImage": "string",
      "rating": "number",
      "reviewCount": "number",
      "location": {
        "city": "string",
        "state": "string"
      },
      "featuredUntil": "timestamp"
    }
  ]
}
```

---

### Vendor Profile Management (Vendor User)

#### POST /api/vendors
**Purpose:** Create vendor profile
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "businessName": "string (required, max 200 chars)",
  "category": "string (required, from predefined list)",
  "subCategories": ["array of strings (optional)"],
  "description": "string (required, max 2000 chars)",
  "contact": {
    "email": "string (required)",
    "phone": "string (required)",
    "website": "string (optional, valid URL)",
    "socialMedia": {
      "facebook": "string (optional, URL)",
      "instagram": "string (optional, URL)",
      "twitter": "string (optional, URL)"
    }
  },
  "location": {
    "address": "string (required)",
    "city": "string (required)",
    "state": "string (required)",
    "country": "string (required)",
    "zipCode": "string (optional)",
    "coordinates": {
      "lat": "number (optional)",
      "lng": "number (optional)"
    }
  },
  "yearsInBusiness": "number (optional)"
}
```
**Response (201):**
```json
{
  "vendorId": "string",
  "businessName": "string",
  "category": "string",
  "description": "string",
  "contact": "object",
  "location": "object",
  "status": "enum ('pending_approval' | 'approved' | 'rejected')",
  "profileComplete": "number (percentage)",
  "createdAt": "timestamp"
}
```
**Validations:**
- User must be of type 'vendor'
- Business name must be unique
- Category must be valid
- Contact email and phone required
**Actions:**
- Submit for admin approval
- Send confirmation email
- Create default availability calendar
**Errors:** 400 (validation), 401 (unauthorized), 403 (not vendor), 409 (business name exists)

---

#### PUT /api/vendors/:vendorId
**Purpose:** Update vendor profile
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "vendorId": "string",
  "businessName": "string",
  "category": "string",
  "description": "string",
  "contact": "object",
  "location": "object",
  "profileComplete": "number (percentage)",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Cannot change category after approval
- Business name must remain unique
**Authorization:** Only vendor owner
**Errors:** 400 (validation), 401, 403 (forbidden), 404

---

#### DELETE /api/vendors/:vendorId
**Purpose:** Delete vendor profile
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "password": "string (required for confirmation)",
  "reason": "string (optional)"
}
```
**Response (200):**
```json
{
  "message": "Vendor profile deleted successfully",
  "vendorId": "string"
}
```
**Actions:**
- Cancel all pending inquiries/bookings
- Notify affected event planners
- Soft delete with 30-day grace period
- Archive portfolio and data
**Authorization:** Only vendor owner
**Errors:** 401, 403, 404

---

#### POST /api/vendors/:vendorId/portfolio
**Purpose:** Upload portfolio media (images/videos)
**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`
**Request Body:** Form data with:
- `file` (required): image or video file
- `caption` (optional): string
- `order` (optional): number for display order
**File Requirements:**
- Images: JPEG, PNG, WebP, max 10MB
- Videos: MP4, MOV, max 100MB
- Max 50 portfolio items per vendor
**Response (201):**
```json
{
  "mediaId": "string",
  "type": "string ('image' | 'video')",
  "url": "string (CDN URL)",
  "thumbnailUrl": "string (for videos)",
  "caption": "string",
  "order": "number",
  "uploadedAt": "timestamp"
}
```
**Actions:**
- Compress/optimize images
- Generate video thumbnail
- Upload to cloud storage
- Update profile completeness
**Authorization:** Only vendor owner
**Errors:** 400 (invalid file), 403, 413 (file too large), 422 (max items reached)

---

#### DELETE /api/vendors/:vendorId/portfolio/:mediaId
**Purpose:** Delete portfolio item
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Portfolio item deleted",
  "mediaId": "string"
}
```
**Actions:**
- Delete file from cloud storage
- Update profile completeness
**Authorization:** Only vendor owner
**Errors:** 401, 403, 404

---

#### PUT /api/vendors/:vendorId/pricing
**Purpose:** Update pricing information
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "packages": [
    {
      "packageId": "string (optional, for update)",
      "name": "string (required, max 100 chars)",
      "description": "string (optional, max 500 chars)",
      "price": "number (required, positive)",
      "duration": "string (optional, e.g., '4 hours')",
      "includes": ["array of strings"],
      "isPopular": "boolean (optional)"
    }
  ],
  "hourlyRate": "number (optional, positive)",
  "currency": "string (default: 'USD')"
}
```
**Response (200):**
```json
{
  "pricing": {
    "packages": "array",
    "hourlyRate": "number",
    "currency": "string"
  },
  "updatedAt": "timestamp"
}
```
**Validations:**
- At least one pricing option (packages or hourly rate)
- Prices must be positive
- Max 10 packages
**Authorization:** Only vendor owner
**Errors:** 400 (validation), 401, 403, 404

---

#### GET /api/vendors/:vendorId/analytics
**Purpose:** Get vendor performance analytics
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `startDate` (date: analytics start date, default: 30 days ago)
- `endDate` (date: analytics end date, default: today)
**Response (200):**
```json
{
  "period": {
    "startDate": "date",
    "endDate": "date"
  },
  "profileViews": {
    "total": "number",
    "trend": "number (percentage change from previous period)"
  },
  "inquiries": {
    "total": "number",
    "pending": "number",
    "responded": "number",
    "responseRate": "number (percentage)",
    "averageResponseTime": "string (e.g., '2 hours')"
  },
  "bookings": {
    "total": "number",
    "confirmed": "number",
    "cancelled": "number",
    "conversionRate": "number (bookings/inquiries %)"
  },
  "revenue": {
    "total": "number",
    "depositsReceived": "number",
    "outstanding": "number"
  },
  "rating": {
    "average": "number",
    "newReviews": "number"
  },
  "topEventTypes": [
    {
      "eventType": "string",
      "count": "number"
    }
  ],
  "viewsOverTime": [
    {
      "date": "date",
      "views": "number"
    }
  ],
  "inquiriesOverTime": [
    {
      "date": "date",
      "inquiries": "number"
    }
  ]
}
```
**Authorization:** Only vendor owner
**Errors:** 401, 403, 404

---

### Availability Calendar

#### GET /api/vendors/:vendorId/availability
**Purpose:** Get vendor availability calendar
**Headers:** `Authorization: Bearer {token}` (optional)
**Query Params:**
- `startDate` (date: required, start of date range)
- `endDate` (date: required, end of date range)
**Response (200):**
```json
{
  "vendorId": "string",
  "dates": [
    {
      "date": "date",
      "status": "enum ('available' | 'limited' | 'booked' | 'blocked')",
      "slots": [
        {
          "startTime": "string (HH:MM)",
          "endTime": "string (HH:MM)",
          "status": "string"
        }
      ],
      "notes": "string (if blocked by vendor)"
    }
  ]
}
```
**Authorization:** Public view (limited info), vendor owner (full info)
**Errors:** 400 (invalid date range), 404

---

#### PUT /api/vendors/:vendorId/availability
**Purpose:** Update availability calendar
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "dates": [
    {
      "date": "date (required)",
      "status": "enum (required: 'available' | 'blocked')",
      "slots": [
        {
          "startTime": "string (HH:MM)",
          "endTime": "string (HH:MM)",
          "status": "string"
        }
      ],
      "notes": "string (optional)"
    }
  ]
}
```
**Response (200):**
```json
{
  "updated": "number (dates updated)",
  "availability": "array (updated dates)"
}
```
**Validations:**
- Cannot mark booked dates as available
- Date must be in future
**Authorization:** Only vendor owner
**Errors:** 400 (validation), 401, 403, 404

---

#### POST /api/vendors/:vendorId/availability/block
**Purpose:** Block specific dates (vacation, maintenance, etc.)
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "startDate": "date (required)",
  "endDate": "date (required)",
  "reason": "string (optional)",
  "recurring": "enum (optional: 'weekly' | 'monthly')"
}
```
**Response (201):**
```json
{
  "blockedDates": "array of dates",
  "count": "number",
  "startDate": "date",
  "endDate": "date"
}
```
**Authorization:** Only vendor owner
**Errors:** 400 (validation), 401, 403

---

### Reviews & Ratings

#### GET /api/vendors/:vendorId/reviews
**Purpose:** Get vendor reviews
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 10, max: 50)
- `rating` (number: filter by specific rating)
- `sortBy` (enum: 'recent', 'highest', 'lowest', default: 'recent')
**Response (200):**
```json
{
  "reviews": [
    {
      "reviewId": "string",
      "author": {
        "userId": "string",
        "firstName": "string",
        "lastName": "string",
        "initial": "string (e.g., 'J.D.')"
      },
      "rating": "number (1-5)",
      "comment": "string",
      "eventType": "string",
      "eventDate": "date",
      "isVerifiedBooking": "boolean",
      "helpful": "number (helpful votes)",
      "vendorResponse": {
        "response": "string",
        "respondedAt": "timestamp"
      },
      "createdAt": "timestamp"
    }
  ],
  "summary": {
    "averageRating": "number",
    "totalReviews": "number",
    "breakdown": {
      "5": "number",
      "4": "number",
      "3": "number",
      "2": "number",
      "1": "number"
    }
  },
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```
**Errors:** 404

---

#### POST /api/vendors/:vendorId/reviews
**Purpose:** Submit review for vendor (post-event)
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "rating": "number (required, 1-5)",
  "comment": "string (required, min 50 chars, max 1000 chars)",
  "eventId": "string (required, must be completed event)",
  "wouldRecommend": "boolean (optional)"
}
```
**Response (201):**
```json
{
  "reviewId": "string",
  "vendorId": "string",
  "author": {
    "firstName": "string",
    "lastName": "string"
  },
  "rating": "number",
  "comment": "string",
  "eventType": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- User must have booked vendor for a completed event
- Cannot review same vendor twice for same event
- Event must be marked as completed
- Comment must meet minimum length
**Actions:**
- Update vendor average rating
- Send notification to vendor
- Mark review as verified booking
**Authorization:** Event planner who booked the vendor
**Errors:** 400 (validation), 401, 403 (not authorized), 404, 409 (already reviewed)

---

#### PUT /api/vendors/:vendorId/reviews/:reviewId
**Purpose:** Update own review
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "rating": "number (optional, 1-5)",
  "comment": "string (optional, min 50 chars, max 1000 chars)"
}
```
**Response (200):**
```json
{
  "reviewId": "string",
  "rating": "number",
  "comment": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Can only update within 30 days of posting
**Authorization:** Review author only
**Errors:** 400 (validation), 401, 403, 404, 410 (edit window expired)

---

#### DELETE /api/vendors/:vendorId/reviews/:reviewId
**Purpose:** Delete own review
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Review deleted successfully",
  "reviewId": "string"
}
```
**Actions:**
- Recalculate vendor average rating
**Authorization:** Review author or admin
**Errors:** 401, 403, 404

---

#### GET /api/vendors/:vendorId/rating-summary
**Purpose:** Get rating statistics summary
**Response (200):**
```json
{
  "vendorId": "string",
  "averageRating": "number (1-5, with decimals)",
  "totalReviews": "number",
  "breakdown": {
    "5": "number",
    "4": "number",
    "3": "number",
    "2": "number",
    "1": "number"
  },
  "percentRecommend": "number (percentage who would recommend)",
  "recentTrend": "enum ('improving' | 'stable' | 'declining')"
}
```

---

### Frontend Pages - Vendor Discovery

#### Page: /vendors
**Purpose:** Vendor search and discovery
**User Type:** Public or Authenticated
**Features:**
- Search bar (prominent, with autocomplete suggestions)
- Category grid/list (all vendor categories with icons)
- Featured vendors carousel/grid
- Filter sidebar:
  - Category (multi-select)
  - Location (city/radius selector)
  - Price range (slider)
  - Rating (star filter)
  - Availability (date picker)
  - Features/amenities (checkboxes)
- Sort dropdown: relevance, rating, price (low/high), distance
- Vendor result cards showing: business name, category, thumbnail, rating, review count, price range, location, "Featured" badge
- Pagination or infinite scroll
- Map view toggle (show vendors on map)
- Empty state if no results with suggestions
**API Calls:**
- `GET /api/vendors` with search/string (table assignment)",
      "invitationSent": "boolean",
      "invitationSentAt": "timestamp",
      "rsvpAt": "timestamp",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  },
  "summary": {
    "totalGuests": "number",
    "rsvpYes": "number",
    "rsvpNo": "number",
    "rsvpPending": "number",
    "totalAttending": "number (including plus ones)"
  }
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/guests
**Purpose:** Add single guest to event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "firstName": "string (required)",
  "lastName": "string (required)",
  "email": "string (optional, valid email)",
  "phone": "string (optional)",
  "segment": "string (optional, e.g., 'family', 'friends')",
  "plusOnes": "number (optional, default: 0)",
  "dietaryRestrictions": "string (optional)",
  "notes": "string (optional, max 500 chars)",
  "sendInvitation": "boolean (optional, default: false)"
}
```
**Response (201):**
```json
{
  "guestId": "string",
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "rsvpStatus": "string (default: 'pending')",
  "plusOnes": "number",
  "segment": "string",
  "dietaryRestrictions": "string",
  "notes": "string",
  "invitationSent": "boolean",
  "createdAt": "timestamp"
}
```
**Validations:**
- Email must be unique within event (if provided)
- Plus ones must be non-negative
**Actions:**
- If sendInvitation is true, send invitation email
- Update event guest count
**Errors:** 400 (validation), 401, 403, 409 (duplicate email)

---

#### POST /api/events/:eventId/guests/bulk
**Purpose:** Import multiple guests via CSV
**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`
**Request Body:** Form data with `file` (CSV file)
**CSV Format:**
```csv
firstName,lastName,email,phone,segment,plusOnes,dietaryRestrictions,notes
John,Doe,john@example.com,1234567890,family,1,vegetarian,Sits with bride's family
```
**Response (201):**
```json
{
  "imported": "number (successfully imported)",
  "failed": "number (failed to import)",
  "total": "number",
  "errors": [
    {
      "row": "number",
      "email": "string",
      "reason": "string"
    }
  ],
  "guests": [
    {
      "guestId": "string",
      "firstName": "string",
      "lastName": "string",
      "email": "string"
    }
  ]
}
```
**Validations:**
- CSV must have required headers
- Email validation per row
- Skip duplicate emails
- Max 1000 guests per upload
**Errors:** 400 (invalid CSV format), 413 (file too large)

---

#### GET /api/events/:eventId/guests/export
**Purpose:** Export guest list as CSV
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `format` (enum: 'csv', 'xlsx', default: 'csv')
- `rsvpStatus` (enum: filter by status)
- `includeNotes` (boolean, default: true)
**Response (200):**
- Content-Type: text/csv or application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
- Content-Disposition: attachment; filename="event-guests-{eventId}.csv"
**CSV Columns:**
- firstName, lastName, email, phone, rsvpStatus, plusOnes, segment, dietaryRestrictions, table, notes
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/guests/:guestId
**Purpose:** Update guest information
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "guestId": "string",
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "rsvpStatus": "string",
  "plusOnes": "number",
  "segment": "string",
  "dietaryRestrictions": "string",
  "notes": "string",
  "table": "


  **API Calls:**
- `GET /api/vendors` with search/filter params
- `GET /api/vendors/categories`
- `GET /api/vendors/featured`
**Components:**
- Search bar with autocomplete
- Category cards/buttons
- Filter sidebar
- Vendor cards (clickable to vendor profile)
- Map component (optional view)
- Sort dropdown
- Pagination
**Interactions:**
- Type in search → debounced API call with autocomplete
- Select category → filter results
- Adjust filters → update results
- Click vendor card → `/vendors/:vendorId`
- Toggle map view → show markers, click marker opens vendor card

---

#### Page: /vendors/:vendorId
**Purpose:** Detailed vendor profile page
**User Type:** Public or Authenticated
**Features:**
- Hero section: business name, category, rating, review count, location
- Cover/banner image
- Contact buttons: Send Inquiry, Request Quote, Message (if authenticated)
- Photo/video gallery (lightbox on click)
- About section: full description
- Pricing section: packages display, hourly rate
- Portfolio grid (filterable by event type if tagged)
- Reviews section: star rating summary, rating breakdown chart, review list with pagination
- FAQs accordion
- Features/amenities list
- Location map (embedded, clickable for directions)
- Availability calendar (quick view, limited dates)
- Similar vendors section (recommendations)
- Share button (social sharing)
- Report/flag button
- Vendor response time badge
- Verified badge (if applicable)
- Premium badge (if applicable)
**API Calls:**
- `GET /api/vendors/:vendorId`
- `GET /api/vendors/:vendorId/reviews`
- `GET /api/vendors/:vendorId/availability?startDate=...&endDate=...`
- `GET /api/vendors?category=...&exclude=:vendorId&limit=4` (for similar vendors)
**Components:**
- Image gallery with lightbox
- Rating display and breakdown chart
- Review cards with pagination
- Pricing package cards
- FAQ accordion
- Map embed
- Calendar widget
- Inquiry/quote modal
**Interactions:**
- Click "Send Inquiry" → open inquiry modal
- Click "Request Quote" → open quote request modal
- Click "Message" → navigate to messaging or open chat
- Click gallery image → open lightbox
- Click review "helpful" → vote (requires auth)
- Share button → social share options
**SEO:**
- Meta tags for vendor name, description, category
- Structured data for business, reviews, pricing

---

#### Page: /vendors/dashboard (Vendor)
**Purpose:** Vendor dashboard (already described earlier in user management section)

---

#### Page: /vendors/:vendorId/edit (Vendor)
**Purpose:** Edit vendor profile
**User Type:** Authenticated Vendor (owner only)
**Features:**
- Multi-tab or multi-section form:
  - Basic Info: business name, category, description, contact
  - Location: address, city, state, country, map pin
  - Pricing: packages CRUD, hourly rate
  - Portfolio: image/video upload, caption, reorder, delete
  - FAQs: add/edit/delete Q&A pairs
  - Features: select amenities/features checkboxes
  - Availability: calendar integration link
- Profile completeness indicator (percentage with checklist)
- Save button (per section or global)
- Preview button (see how profile looks to public)
- Cancel/discard changes confirmation
- Form validation
- Image upload with preview and crop
- Drag and drop for portfolio reordering
**API Calls:**
- `GET /api/vendors/:vendorId` (load current data)
- `PUT /api/vendors/:vendorId` (save basic info)
- `PUT /api/vendors/:vendorId/pricing`
- `POST /api/vendors/:vendorId/portfolio`
- `DELETE /api/vendors/:vendorId/portfolio/:mediaId`
**Validation:**
- Required fields per section
- Business name uniqueness
- URL format validation
- Image file size/type
**Interactions:**
- Autosave drafts (optional)
- Drag to reorder portfolio items
- Click preview → open profile in new tab
- Upload image → crop modal → save

---

## 4. Inquiry, Quotes & Bookings

### API Endpoints

#### POST /api/inquiries
**Purpose:** Send inquiry or quote request to vendor
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "vendorId": "string (required)",
  "eventId": "string (optional, link to specific event)",
  "eventType": "string (required if no eventId)",
  "eventDate": "date (required)",
  "eventLocation": {
    "city": "string",
    "state": "string"
  },
  "guestCount": "number (optional)",
  "budget": "number (optional)",
  "message": "string (required, min 50 chars, max 1000 chars)",
  "preferredContactMethod": "enum (optional: 'email' | 'phone' | 'message')",
  "requestType": "enum (required: 'inquiry' | 'quote')"
}
```
**Response (201):**
```json
{
  "inquiryId": "string",
  "vendorId": "string",
  "businessName": "string",
  "eventId": "string",
  "eventType": "string",
  "eventDate": "date",
  "status": "enum (default: 'pending': 'pending' | 'responded' | 'accepted' | 'declined' | 'expired')",
  "requestType": "string",
  "message": "string",
  "sentBy": {
    "userId": "string",
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "phone": "string"
  },
  "createdAt": "timestamp"
}
```
**Validations:**
- Event date must be in future
- Message must meet minimum length
- Budget must be positive (if provided)
**Actions:**
- Send notification to vendor (email + in-app)
- Create conversation thread
- Track inquiry for analytics
**Authorization:** Event planner only
**Errors:** 400 (validation), 401, 403 (not planner), 404 (vendor not found)

---

#### GET /api/inquiries
**Purpose:** List inquiries (planner sees sent, vendor sees received)
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `status` (enum: 'pending', 'responded', 'accepted', 'declined', 'expired', 'all')
- `eventId` (string: filter by event)
- `vendorId` (string: filter by vendor)
- `page` (number, default: 1)
- `limit` (number, default: 20, max: 50)
- `sortBy` (enum: 'date', 'status', default: 'date')
- `sortOrder` (enum: 'asc', 'desc', default: 'desc')
**Response (200):**
```json
{
  "inquiries": [
    {
      "inquiryId": "string",
      "vendor": {
        "vendorId": "string",
        "businessName": "string",
        "category": "string",
        "thumbnailImage": "string"
      },
      "event": {
        "eventId": "string",
        "name": "string",
        "date": "date"
      },
      "status": "string",
      "requestType": "string",
      "hasQuote": "boolean",
      "quoteAmount": "number (if quote provided)",
      "sentBy": "object (if vendor viewing)",
      "createdAt": "timestamp",
      "respondedAt": "timestamp (if responded)",
      "expiresAt": "timestamp"
    }
  ],
  "summary": {
    "total": "number",
    "pending": "number",
    "responded": "number",
    "accepted": "number",
    "declined": "number"
  },
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```
**Authorization:** User sees only their inquiries (sent or received)
**Errors:** 401

---

#### GET /api/inquiries/:inquiryId
**Purpose:** Get inquiry details
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "inquiryId": "string",
  "vendor": {
    "vendorId": "string",
    "businessName": "string",
    "category": "string",
    "contact": "object"
  },
  "event": {
    "eventId": "string",
    "name": "string",
    "type": "string",
    "date": "date",
    "location": "object",
    "guestCount": "number"
  },
  "sentBy": {
    "userId": "string",
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "phone": "string"
  },
  "status": "string",
  "requestType": "string",
  "message": "string",
  "budget": "number",
  "response": {
    "message": "string",
    "quote": {
      "amount": "number",
      "description": "string",
      "validUntil": "date",
      "includes": ["array of strings"],
      "terms": "string"
    },
    "respondedAt": "timestamp",
    "respondedBy": "object"
  },
  "conversation": {
    "conversationId": "string",
    "unreadCount": "number"
  },
  "createdAt": "timestamp",
  "expiresAt": "timestamp"
}
```
**Authorization:** Inquiry sender or vendor
**Errors:** 401, 403, 404

---

#### PUT /api/inquiries/:inquiryId/respond
**Purpose:** Vendor responds to inquiry with quote/message
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "message": "string (required, min 50 chars, max 2000 chars)",
  "quote": {
    "amount": "number (required, positive)",
    "description": "string (optional, max 1000 chars)",
    "validUntil": "date (optional, default: 30 days from now)",
    "includes": ["array of strings (optional)"],
    "terms": "string (optional, max 500 chars)"
  }
}
```
**Response (200):**
```json
{
  "inquiryId": "string",
  "status": "string ('responded')",
  "response": {
    "message": "string",
    "quote": "object",
    "respondedAt": "timestamp"
  }
}
```
**Validations:**
- Must be pending inquiry
- Quote amount must be positive
- Valid until date must be in future
**Actions:**
- Update inquiry status to 'responded'
- Send notification to event planner
- Create conversation thread if doesn't exist
- Track response time for analytics
**Authorization:** Vendor who received the inquiry
**Errors:** 400 (validation), 401, 403 (not your inquiry), 404, 409 (already responded)

---

#### PUT /api/inquiries/:inquiryId/status
**Purpose:** Update inquiry status (accept/decline)
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "status": "enum (required: 'accepted' | 'declined')",
  "reason": "string (optional, for declined)",
  "proceedToBooking": "boolean (optional, default: false for accepted)"
}
```
**Response (200):**
```json
{
  "inquiryId": "string",
  "status": "string",
  "updatedAt": "timestamp",
  "bookingId": "string (if proceedToBooking is true)"
}
```
**Actions:**
- If accepted + proceedToBooking, create booking
- Send notification to vendor
- Update analytics
**Authorization:** Event planner who sent inquiry
**Errors:** 400 (validation), 401, 403, 404

---

### Bookings

#### POST /api/bookings
**Purpose:** Create booking for vendor
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "vendorId": "string (required)",
  "eventId": "string (required)",
  "inquiryId": "string (optional, link to inquiry)",
  "serviceDate": "date (required)",
  "serviceTime": "string (optional, HH:MM)",
  "serviceEndTime": "string (optional, HH:MM)",
  "contractAmount": "number (required, positive)",
  "depositAmount": "number (optional)",
  "depositDueDate": "date (optional)",
  "notes": "string (optional, max 1000 chars)",
  "packageId": "string (optional, if booking specific package)"
}
```
**Response (201):**
```json
{
  "bookingId": "string",
  "vendorId": "string",
  "businessName": "string",
  "eventId": "string",
  "eventName": "string",
  "status": "enum (default: 'pending': 'pending' | 'confirmed' | 'cancelled' | 'completed')",
  "serviceDate": "date",
  "serviceTime": "string",
  "contractAmount": "number",
  "depositAmount": "number",
  "depositPaid": "number (default: 0)",
  "balanceDue": "number",
  "depositDueDate": "date",
  "confirmationCode": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Vendor must be available on service date
- Service date must be valid
- Contract amount must be positive
- Deposit cannot exceed contract amount
- Event must exist and belong to user
**Actions:**
- Block vendor's availability
- Create budget expense in event
- Send confirmation to both parties
- Generate confirmation code
- Create conversation thread
**Authorization:** Event planner (event owner)
**Errors:** 400 (validation), 401, 403, 404, 409 (vendor not available)

---

#### GET /api/bookings
**Purpose:** List bookings (planner sees made, vendor sees received)
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `status` (enum: 'pending', 'confirmed', 'cancelled', 'completed', 'all')
- `eventId` (string: filter by event)
- `vendorId` (string: filter by vendor)
- `upcoming` (boolean: only future bookings)
- `startDate` (date: filter by service date range)
- `endDate` (date)
- `page` (number, default: 1)
- `limit` (number, default: 20, max: 50)
- `sortBy` (enum: 'serviceDate', 'createdAt', 'amount')
- `sortOrder` (enum: 'asc', 'desc')
**Response (200):**
```json
{
  "bookings": [
    {
      "bookingId": "string",
      "vendor": {
        "vendorId": "string",
        "businessName": "string",
        "category": "string",
        "thumbnailImage": "string",
        "contact": "object"
      },
      "event": {
        "eventId": "string",
        "name": "string",
        "date": "date"
      },
      "status": "string",
      "serviceDate": "date",
      "serviceTime": "string",
      "contractAmount": "number",
      "depositPaid": "number",
      "balanceDue": "number",
      "paymentStatus": "enum ('pending' | 'partial' | 'paid')",
      "confirmationCode": "string",
      "daysUntilService": "number",
      "createdAt": "timestamp"
    }
  ],
  "summary": {
    "total": "number",
    "pending": "number",
    "confirmed": "number",
    "upcoming": "number",
    "totalRevenue": "number (for vendors)",
    "totalPaid": "number",
    "totalOutstanding": "number"
  },
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```
**Authorization:** User sees only their bookings
**Errors:** 401

---

#### GET /api/bookings/:bookingId
**Purpose:** Get booking details
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "bookingId": "string",
  "vendor": {
    "vendorId": "string",
    "businessName": "string",
    "category": "string",
    "contact": "object",
    "rating": "number"
  },
  "event": {
    "eventId": "string",
    "name": "string",
    "type": "string",
    "date": "date",
    "location": "object"
  },
  "bookedBy": {
    "userId": "string",
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "phone": "string"
  },
  "status": "string",
  "serviceDate": "date",
  "serviceTime": "string",
  "serviceEndTime": "string",
  "contractAmount": "number",
  "depositAmount": "number",
  "depositPaid": "number",
  "balanceDue": "number",
  "depositDueDate": "date",
  "paymentHistory": [
    {
      "paymentId": "string",
      "amount": "number",
      "paymentType": "string",
      "paymentDate": "date",
      "transactionId": "string"
    }
  ],
  "notes": "string",
  "contract": {
    "url": "string",
    "signedAt": "timestamp",
    "signedBy": "string"
  },
  "confirmationCode": "string",
  "conversation": {
    "conversationId": "string",
    "unreadCount": "number"
  },
  "canReview": "boolean",
  "createdAt": "timestamp",
  "confirmedAt": "timestamp",
  "completedAt": "timestamp",
  "cancelledAt": "timestamp"
}
```
**Authorization:** Booking creator or vendor
**Errors:** 401, 403, 404

---

#### PUT /api/bookings/:bookingId
**Purpose:** Update booking details
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "serviceDate": "date (optional)",
  "serviceTime": "string (optional)",
  "serviceEndTime": "string (optional)",
  "contractAmount": "number (optional)",
  "notes": "string (optional)"
}
```
**Response (200):**
```json
{
  "bookingId": "string",
  "status": "string",
  "serviceDate": "date",
  "serviceTime": "string",
  "contractAmount": "number",
  "notes": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Cannot update confirmed/completed bookings without mutual agreement
- Service date must be available
**Actions:**
- Send notification to other party
- Update vendor availability if date changed
**Authorization:** Booking creator or vendor
**Errors:** 400 (validation), 401, 403, 404, 409 (date not available)

---

#### PUT /api/bookings/:bookingId/confirm
**Purpose:** Confirm booking (vendor action)
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "confirmationMessage": "string (optional, max 500 chars)",
  "requiresContract": "boolean (optional, default: false)",
  "contractUrl": "string (optional, if requiresContract)"
}
```
**Response (200):**
```json
{
  "bookingId": "string",
  "status": "string ('confirmed')",
  "confirmationMessage": "string",
  "confirmedAt": "timestamp",
  "contract": {
    "url": "string",
    "requiresSignature": "boolean"
  }
}
```
**Actions:**
- Update status to confirmed
- Confirm vendor availability block
- Send confirmation to event planner
- Update analytics
**Authorization:** Vendor only
**Errors:** 400, 401, 403, 404, 409 (already confirmed)

---

#### PUT /api/bookings/:bookingId/cancel
**Purpose:** Cancel booking
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "reason": "string (required, max 500 chars)",
  "refundAmount": "number (optional)",
  "cancelledBy": "enum (auto-detected: 'planner' | 'vendor')"
}
```
**Response (200):**
```json
{
  "bookingId": "string",
  "status": "string ('cancelled')",
  "cancelledAt": "timestamp",
  "cancelledBy": "string",
  "reason": "string",
  "refundAmount": "number",
  "cancellationFee": "number"
}
```
**Actions:**
- Update status to cancelled
- Release vendor availability
- Process refund (if applicable)
- Send notification to other party
- Update budget (refund or cancellation fee)
- Apply cancellation policy
**Authorization:** Booking creator or vendor
**Errors:** 400, 401, 403, 404

---

#### GET /api/bookings/:bookingId/contract
**Purpose:** Get booking contract document
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
- Content-Type: application/pdf
- Content-Disposition: inline or attachment
**Authorization:** Booking creator or vendor
**Errors:** 401, 403, 404

---

### Frontend Pages - Inquiries & Bookings

#### Page: /inquiries
**Purpose:** List all inquiries (sent or received)
**User Type:** Authenticated (Event Planner or Vendor)
**Features:**
- Tab or filter toggle: Sent (planner) / Received (vendor)
- Status filter: pending, responded, accepted, declined, expired
- Search by vendor/planner name
- Inquiry cards showing: vendor/planner info, event details, status badge, date sent, quote amount (if provided)
- Quick actions: View Details, Message, Accept Quote (planner), Respond (vendor)
- Empty state with CTA
- Pagination
**API Calls:**
- `GET /api/inquiries` with filters
**Components:**
- Inquiry cards
- Status badges (color-coded)
- Filter tabs/dropdown
- Search bar
**Navigation:**
- Click inquiry → `/inquiries/:inquiryId`

---

#### Page: /inquiries/:inquiryId
**Purpose:** View inquiry details and respond
**User Type:** Authenticated (sender or receiver)
**Features:**
- Inquiry header: vendor name, event name, status, date
- Event planner info (for vendor view) / Vendor info (for planner view)
- Original inquiry message
- Event details: type, date, location, guest count, budget
- Vendor response section (if responded): message, quote details
- Quote card: amount, description, valid until, inclusions, terms
- Actions for vendor (if pending): Respond button → opens response form
- Actions for planner (if responded): Accept Quote, Decline, Message
- Conversation/message thread
- Timeline of inquiry activity
**API Calls:**
- `GET /api/inquiries/:inquiryId`
- `PUT /api/inquiries/:inquiryId/respond` (vendor)
- `PUT /api/inquiries/:inquiryId/status` (planner)
- Message integration
**Components:**
- Inquiry detail cards
- Quote display card
- Response form modal (vendor)
- Accept/decline confirmation modal (planner)
- Activity timeline
- Message thread
**Interactions:**
- Vendor clicks "Respond" → modal with message + quote form → submit
- Planner clicks "Accept Quote" → confirmation → proceed to booking or just accept
- Click "Message" → open conversation

---

#### Page: /bookings
**Purpose:** List all bookings
**User Type:** Authenticated (Event Planner or Vendor)
**Features:**
- Filter by status: all, pending, confirmed, upcoming, completed, cancelled
- Filter by event (planner) or by date range
- Search by vendor/planner name
- Sort by service date, booking date, amount
- Booking cards showing: vendor/event info, service date/time, status, payment status, amount, balance due
- Quick actions: View Details, Message Vendor, Record Payment (planner)
- Calendar view toggle (see bookings on calendar)
- Summary stats: total bookings, total spent/revenue, upcoming services
- Empty state with CTA
- Pagination
**API Calls:**
- `GET /api/bookings` with filters/sort
**Components:**
- Booking cards
- Status and payment badges
- Filter dropdowns
- Calendar view (optional)
- Summary widgets
**Navigation:**
- Click booking → `/bookings/:bookingId`

---

#### Page: /bookings/:bookingId
**Purpose:** View booking details
**User Type:** Authenticated (booking creator or vendor)
**Features:**
- Booking header: vendor/event name, confirmation code, status
- Service details: date, time, location
- Vendor info card (planner view) / Event planner info (vendor view)
- Contract amount, deposit, payments, balance due
- Payment history table
- Payment status indicator
- Actions for planner: Record Payment, Cancel Booking, Message Vendor, View Contract
- Actions for vendor: Confirm Booking (if pending), Cancel Booking, Message Planner, Upload Contract
- Notes section (editable)
- Activity timeline
- Message thread
- Review section (post-completion for planner)
**API Calls:**
- `GET /api/bookings/:bookingId`
- `PUT /api/bookings/:bookingId` (update)
- `PUT /api/bookings/:bookingId/confirm` (vendor)
- `PUT /api/bookings/:bookingId/cancel`
- Payment and message integrations
**Components:**
- Booking detail cards
- Payment tracker (visual progress)
- Payment history table
- Action buttons
- Confirmation modals
- Activity timeline
**Interactions:**
- Click "Record Payment" → payment modal → submit
- Click "Confirm Booking" (vendor) → confirmation modal → confirm
- Click "Cancel" → cancellation modal with reason → submit
- Post-event: "Leave Review" button appears

---

## 5. Messaging

### API Endpoints

#### GET /api/messages/conversations
**Purpose:** List all conversations
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `unreadOnly` (boolean, default: false)
- `page` (number, default: 1)
- `limit` (number, default: 20, max: 50)
- `search` (string: search by participant name)
**Response (200):**
```json
{
  "conversations": [
    {
      "conversationId": "string",
      "participants": [
        {
          "userId": "string",
          "firstName": "string",
          "lastName": "string",
          "profilePicture": "string",
          "userType": "string"
        }
      ],
      "relatedTo": {
        "type": "enum ('inquiry' | 'booking' | 'general')",
        "id": "string (inquiryId or bookingId)",
        "eventName": "string",
        "vendorName": "string"
      },
      "lastMessage": {
        "messageId": "string",
        "content": "string (truncated, max 100 chars)",
        "sentBy": "string (userId)",
        "sentAt": "timestamp",
        "isRead": "boolean"
      },
      "unreadCount": "number",
      "updatedAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  },
  "unreadTotal": "number"
}
```
**Authorization:** User sees only their conversations
**Errors:** 401

---

#### GET /api/messages/conversations/:conversationId
**Purpose:** Get conversation thread with messages
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 50, max: 100)
- `before` (timestamp: load messages before this timestamp for infinite scroll)
**Response (200):**
```json
{
  "conversationId": "string",
  "participants": [
    {
      "userId": "string",
      "firstName": "string",
      "lastName": "string",
      "profilePicture": "string",
      "userType": "string",
      "isOnline": "boolean"
    }
  ],
  "relatedTo": {
    "type": "string",
    "id": "string",
    "details": "object (event or booking details)"
  },
  "messages": [
    {
      "messageId": "string",
      "content": "string",
      "sentBy": {
        "userId": "string",
        "firstName": "string",
        "lastName": "string"
      },
      "sentAt": "timestamp",
      "isRead": "boolean",
      "readAt": "timestamp",
      "attachments": [
        {
          "attachmentId": "string",
          "type": "enum ('image' | 'document' | 'pdf')",
          "url": "string",
          "filename": "string",
          "size": "number"
        }
      ]
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "hasMore": "boolean"
  },
  "createdAt": "timestamp"
}
```
**Actions:**
- Mark messages as read on load
**Authorization:** Conversation participant only
**Errors:** 401, 403, 404

---

#### POST /api/messages/conversations
**Purpose:** Start new conversation
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "participantId": "string (required, userId of other party)",
  "relatedType": "enum (optional: 'inquiry' | 'booking' | 'general')",
  "relatedId": "string (optional, inquiryId or bookingId)",
  "initialMessage": "string (optional, max 2000 chars)"
}
```
**Response (201):**
```json
{
  "conversationId": "string",
  "participants": "array",
  "relatedTo": "object",
  "createdAt": "timestamp"
}
```
**Validations:**
- Participant must exist
- Cannot create duplicate conversation for same inquiry/booking
**Authorization:** Authenticated user
**Errors:** 400 (validation), 401, 404 (participant not found), 409 (conversation exists)

---

#### POST /api/messages/conversations/:conversationId/messages
**Purpose:** Send message in conversation
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "content": "string (required, max 2000 chars)",
  "attachments": [
    {
      "type": "string",
      "url": "string",
      "filename": "string"
    }
  ]
}
```
**Response (201):**
```json
{
  "messageId": "string",
  "conversationId": "string",
  "content": "string",
  "sentBy": {
    "userId": "string",
    "firstName": "string",
    "lastName": "string"
  },
  "sentAt": "timestamp",
  "isRead": "boolean",
  "attachments": "array"
}
```
**Validations:**
- Content or attachment required
- Max 5 attachments per message
**Actions:**
- Send push/email notification to other participant(s)
- Update conversation lastMessage and updatedAt
**Authorization:** Conversation participant only
**Errors:** 400 (validation), 401, 403, 404

---

#### PUT /api/messages/:messageId/read
**Purpose:** Mark message as read
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "messageId": "string",
  "isRead": true,
  "readAt":# Ariya Platform - Complete API & Page Specifications

## Table of Contents
1. [Authentication & User Management](#1-authentication--user-management)
2. [Event Management](#2-event-management)
3. [Vendor & Venue Discovery](#3-vendor--venue-discovery)
4. [Inquiry, Quotes & Bookings](#4-inquiry-quotes--bookings)
5. [Messaging](#5-messaging)
6. [Event Website & Registry](#6-event-website--registry)
7. [AI Planning Assistant](#7-ai-planning-assistant)
8. [Payment & Monetization](#8-payment--monetization)
9. [Admin Management](#9-admin-management)
10. [Utility & System Services](#10-utility--system-services)

---

## 1. Authentication & User Management

### API Endpoints

#### POST /api/auth/register
**Purpose:** Register new user (Event Planner or Vendor)
**Request Body:**
```json
{
  "email": "string (required, valid email)",
  "password": "string (required, min 8 chars, must contain uppercase, lowercase, number, special char)",
  "firstName": "string (required)",
  "lastName": "string (required)",
  "userType": "enum (required: 'planner' | 'vendor')",
  "phone": "string (optional)",
  "agreeToTerms": "boolean (required, must be true)"
}
```
**Response (201):**
```json
{
  "userId": "string (UUID)",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "emailVerified": "boolean (false)",
  "createdAt": "timestamp"
}
```
**Validations:**
- Email must be unique in system
- Password strength validation
- Terms must be accepted
- Phone number format validation (if provided)
**Errors:** 400 (validation), 409 (email exists), 500 (server error)

---

#### POST /api/auth/login
**Purpose:** Authenticate user and return JWT token
**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)",
  "rememberMe": "boolean (optional, default: false)"
}
```
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "expiresIn": "number (seconds)",
  "profileComplete": "boolean"
}
```
**Validations:**
- Email and password required
- Rate limiting: max 5 attempts per 15 minutes
- Lock account after 10 failed attempts
**Errors:** 401 (invalid credentials), 423 (account locked), 429 (rate limit)

---

#### POST /api/auth/logout
**Purpose:** Invalidate current session/token
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Empty or `{ "refreshToken": "string" }`
**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```
**Actions:**
- Invalidate JWT token (add to blacklist)
- Clear refresh token from database
- Log logout event

---

#### POST /api/auth/refresh-token
**Purpose:** Get new access token using refresh token
**Request Body:**
```json
{
  "refreshToken": "string (required)"
}
```
**Response (200):**
```json
{
  "token": "string (new JWT)",
  "refreshToken": "string (new refresh token)",
  "expiresIn": "number"
}
```
**Validations:**
- Refresh token must be valid and not expired
- Refresh token must exist in database
**Errors:** 401 (invalid/expired token), 403 (token revoked)

---

#### POST /api/auth/social-login
**Purpose:** Authenticate using Google or Facebook OAuth
**Request Body:**
```json
{
  "provider": "enum (required: 'google' | 'facebook')",
  "accessToken": "string (required, from OAuth provider)",
  "userType": "enum (required for first-time: 'planner' | 'vendor')"
}
```
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "userType": "string",
  "token": "string (JWT)",
  "refreshToken": "string",
  "isNewUser": "boolean",
  "profilePicture": "string (URL)"
}
```
**Actions:**
- Verify OAuth token with provider
- Create user if doesn't exist
- Link social account to existing user if email matches
- Generate JWT token
**Errors:** 400 (invalid provider token), 409 (email conflict)

---

#### POST /api/auth/forgot-password
**Purpose:** Request password reset email
**Request Body:**
```json
{
  "email": "string (required)"
}
```
**Response (200):**
```json
{
  "message": "If the email exists, a reset link has been sent"
}
```
**Actions:**
- Generate reset token (expires in 1 hour)
- Store token in database
- Send email with reset link
- Rate limit: 1 request per 5 minutes per email
**Note:** Always return success to prevent email enumeration

---

#### POST /api/auth/reset-password
**Purpose:** Reset password using token from email
**Request Body:**
```json
{
  "token": "string (required, from email link)",
  "newPassword": "string (required, min 8 chars with complexity)"
}
```
**Response (200):**
```json
{
  "message": "Password reset successfully"
}
```
**Validations:**
- Token must be valid and not expired
- Password complexity requirements
**Actions:**
- Hash new password
- Invalidate reset token
- Invalidate all existing sessions
- Send confirmation email
**Errors:** 400 (invalid token/password), 410 (token expired)

---

#### POST /api/auth/verify-email
**Purpose:** Verify user email address
**Request Body:**
```json
{
  "token": "string (required, from verification email)"
}
```
**Response (200):**
```json
{
  "message": "Email verified successfully",
  "emailVerified": true
}
```
**Actions:**
- Mark email as verified in database
- Invalidate verification token
- Send welcome email
**Errors:** 400 (invalid token), 410 (token expired)

---

#### GET /api/users/:userId
**Purpose:** Get user profile details
**Headers:** `Authorization: Bearer {token}`
**Path Params:** `userId` (UUID)
**Response (200):**
```json
{
  "userId": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "phone": "string",
  "userType": "string",
  "profilePicture": "string (URL)",
  "emailVerified": "boolean",
  "createdAt": "timestamp",
  "updatedAt": "timestamp",
  "vendorProfile": {
    "businessName": "string",
    "categories": ["array of strings"],
    "rating": "number",
    "totalReviews": "number"
  }
}
```
**Authorization:** User can only access own profile or public vendor profiles
**Errors:** 403 (forbidden), 404 (user not found)

---

#### PUT /api/users/:userId
**Purpose:** Update user profile
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "firstName": "string (optional)",
  "lastName": "string (optional)",
  "phone": "string (optional)",
  "bio": "string (optional, max 500 chars)",
  "location": {
    "city": "string",
    "state": "string",
    "country": "string"
  }
}
```
**Response (200):**
```json
{
  "userId": "string",
  "firstName": "string",
  "lastName": "string",
  "phone": "string",
  "bio": "string",
  "location": "object",
  "updatedAt": "timestamp"
}
```
**Validations:**
- User can only update own profile
- Phone number format validation
**Errors:** 400 (validation error), 403 (forbidden)

---

#### DELETE /api/users/:userId
**Purpose:** Delete user account
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "password": "string (required for confirmation)",
  "reason": "string (optional)"
}
```
**Response (200):**
```json
{
  "message": "Account deleted successfully"
}
```
**Actions:**
- Verify password
- Soft delete user (mark as deleted)
- Anonymize personal data (GDPR compliance)
- Cancel active bookings
- Notify affected parties
- Delete after 30-day grace period
**Errors:** 401 (wrong password), 403 (forbidden)

---

#### POST /api/users/:userId/avatar
**Purpose:** Upload user profile picture
**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`
**Request Body:** Form data with `avatar` file
**File Requirements:**
- Max size: 5MB
- Allowed formats: JPEG, PNG, WebP
- Min dimensions: 200x200px
**Response (200):**
```json
{
  "profilePicture": "string (CDN URL)",
  "thumbnailUrl": "string (150x150 thumbnail URL)"
}
```
**Actions:**
- Validate file type and size
- Compress/optimize image
- Generate thumbnail
- Upload to cloud storage
- Delete old avatar
**Errors:** 400 (invalid file), 413 (file too large)

---

#### GET /api/users/:userId/notifications
**Purpose:** Get user notifications
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 20, max: 50)
- `unreadOnly` (boolean, default: false)
- `type` (enum: 'booking', 'message', 'payment', 'system')
**Response (200):**
```json
{
  "notifications": [
    {
      "notificationId": "string",
      "type": "string",
      "title": "string",
      "message": "string",
      "read": "boolean",
      "data": "object (context-specific)",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  },
  "unreadCount": "number"
}
```
**Errors:** 403 (forbidden)

---

#### PUT /api/users/:userId/notifications/:notificationId
**Purpose:** Mark notification as read
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "notificationId": "string",
  "read": true,
  "readAt": "timestamp"
}
```
**Errors:** 403 (forbidden), 404 (notification not found)

---

### Frontend Pages

#### Page: /register
**Purpose:** User registration page
**User Type:** Public (unauthenticated)
**Features:**
- Registration form with fields: email, password, confirm password, first name, last name, user type (planner/vendor)
- Password strength indicator
- Terms and conditions checkbox with link to terms page
- Social login buttons (Google, Facebook)
- Link to login page
- Form validation (client-side and server-side)
- Loading state during submission
- Error display for validation/server errors
- Success redirect to email verification notice or dashboard
**API Calls:**
- `POST /api/auth/register` on form submit
- `POST /api/auth/social-login` on social button click
**Validation Rules:**
- Email format validation
- Password: min 8 characters, must include uppercase, lowercase, number, special character
- Passwords must match
- All required fields filled
- Terms must be accepted
**Redirects:**
- On success → `/verify-email` or `/dashboard` (if email auto-verified with social login)
- If already logged in → redirect to dashboard

---

#### Page: /login
**Purpose:** User login page
**User Type:** Public (unauthenticated)
**Features:**
- Login form with email and password fields
- "Remember me" checkbox
- Social login buttons (Google, Facebook)
- "Forgot password?" link
- Link to registration page
- Form validation
- Loading state during authentication
- Error display for invalid credentials
- Rate limiting feedback (attempts remaining)
**API Calls:**
- `POST /api/auth/login` on form submit
- `POST /api/auth/social-login` on social button click
**Validation Rules:**
- Email format validation
- Password required
**Redirects:**
- On success → `/dashboard` or intended destination
- If already logged in → redirect to dashboard

---

#### Page: /forgot-password
**Purpose:** Request password reset
**User Type:** Public (unauthenticated)
**Features:**
- Email input field
- Submit button
- Success message display
- Link back to login
- Rate limiting feedback
**API Calls:**
- `POST /api/auth/forgot-password`
**Validation Rules:**
- Valid email format required
**UI States:**
- Initial form
- Loading state
- Success state with instructions
- Error state

---

#### Page: /reset-password?token={token}
**Purpose:** Reset password using token from email
**User Type:** Public (unauthenticated)
**Features:**
- New password field
- Confirm password field
- Password strength indicator
- Submit button
- Success message with redirect to login
- Invalid/expired token error handling
**API Calls:**
- `POST /api/auth/reset-password`
**Validation Rules:**
- Password complexity requirements
- Passwords must match
**Redirects:**
- On success → `/login` with success message

---

#### Page: /verify-email?token={token}
**Purpose:** Verify email address from link
**User Type:** Public (unauthenticated)
**Features:**
- Auto-verify on page load
- Loading indicator
- Success message
- Redirect countdown to dashboard or login
- Resend verification email button (if token expired)
**API Calls:**
- `POST /api/auth/verify-email` on mount
**States:**
- Verifying
- Success
- Already verified
- Token expired/invalid

---

#### Page: /dashboard (Event Planner)
**Purpose:** Event planner home dashboard
**User Type:** Authenticated Event Planner
**Features:**
- Overview statistics: total events, upcoming events, pending tasks, unread messages
- Quick action buttons: Create New Event, Search Vendors, View Messages
- Upcoming events list (next 5) with quick access
- Recent activity feed
- Pending tasks from all events
- Budget summary across all events
- Notifications panel
- Profile completion prompt (if incomplete)
**API Calls:**
- `GET /api/events?status=upcoming&limit=5`
- `GET /api/users/:userId/notifications?unreadOnly=true&limit=10`
- `GET /api/events/statistics` (custom endpoint for dashboard stats)
**Components:**
- Event cards (clickable to event detail)
- Task checklist (with completion toggle)
- Notification list
- Quick stats widgets
**Navigation:**
- Sidebar/header navigation to all major sections

---

#### Page: /dashboard (Vendor)
**Purpose:** Vendor home dashboard
**User Type:** Authenticated Vendor
**Features:**
- Overview statistics: total inquiries, pending responses, confirmed bookings, total revenue
- Profile completion status
- Pending inquiries requiring response
- Upcoming bookings calendar view
- Recent reviews
- Performance metrics: response time, booking rate, rating
- Subscription status widget
- Quick action buttons: Update Availability, Respond to Inquiry, View Analytics
**API Calls:**
- `GET /api/vendors/:vendorId`
- `GET /api/inquiries?status=pending`
- `GET /api/bookings?status=confirmed&upcoming=true`
- `GET /api/vendors/:vendorId/reviews?recent=true&limit=5`
- `GET /api/vendors/:vendorId/analytics`
**Components:**
- Stats dashboard widgets
- Inquiry cards
- Booking calendar
- Review cards
- Performance charts

---

#### Page: /profile
**Purpose:** User profile management
**User Type:** Authenticated (Any)
**Features:**
- Profile information display and edit form
- Profile picture upload with preview
- Email (read-only with verification status)
- Phone number
- Location (city, state, country)
- Bio/description
- Password change section
- Email notification preferences
- Account deletion option (with confirmation modal)
- Save button with loading state
**API Calls:**
- `GET /api/users/:userId`
- `PUT /api/users/:userId`
- `POST /api/users/:userId/avatar`
- `DELETE /api/users/:userId` (for account deletion)
**Validation:**
- Phone format validation
- Bio character limit (500)
**States:**
- View mode
- Edit mode
- Saving state
- Success/error feedback

---

## 2. Event Management

### API Endpoints

#### POST /api/events
**Purpose:** Create new event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "name": "string (required, max 200 chars)",
  "type": "enum (required: 'wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other')",
  "description": "string (optional, max 1000 chars)",
  "date": "date (required, ISO 8601 format)",
  "endDate": "date (optional, for multi-day events)",
  "time": "string (required, HH:MM format)",
  "location": {
    "venueName": "string (optional)",
    "address": "string (required)",
    "city": "string (required)",
    "state": "string (required)",
    "country": "string (required)",
    "zipCode": "string (optional)",
    "coordinates": {
      "lat": "number",
      "lng": "number"
    }
  },
  "guestCount": "number (optional, estimated)",
  "budget": "number (optional)",
  "status": "enum (default: 'planning': 'planning' | 'confirmed' | 'completed' | 'cancelled')"
}
```
**Response (201):**
```json
{
  "eventId": "string (UUID)",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "createdBy": "string (userId)",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Event date must be in the future
- End date must be after start date (if provided)
- Budget must be positive number
- User must be authenticated as event planner
**Actions:**
- Create default budget categories
- Generate event checklist template based on type
- Create event dashboard
**Errors:** 400 (validation), 401 (unauthorized), 403 (forbidden for vendors)

---

#### GET /api/events
**Purpose:** List all events for authenticated user
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 10, max: 50)
- `status` (enum: 'planning', 'confirmed', 'completed', 'cancelled', 'all')
- `type` (string: filter by event type)
- `sortBy` (enum: 'date', 'createdAt', 'name', default: 'date')
- `sortOrder` (enum: 'asc', 'desc', default: 'asc')
- `search` (string: search in event name/description)
**Response (200):**
```json
{
  "events": [
    {
      "eventId": "string",
      "name": "string",
      "type": "string",
      "date": "date",
      "location": {
        "city": "string",
        "state": "string"
      },
      "guestCount": "number",
      "budget": "number",
      "budgetSpent": "number",
      "status": "string",
      "tasksCompleted": "number",
      "tasksTotal": "number",
      "thumbnail": "string (URL)",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```
**Errors:** 401 (unauthorized)

---

#### GET /api/events/:eventId
**Purpose:** Get detailed event information
**Headers:** `Authorization: Bearer {token}`
**Path Params:** `eventId` (UUID)
**Response (200):**
```json
{
  "eventId": "string",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object (full location details)",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "createdBy": "string (userId)",
  "settings": {
    "isPublic": "boolean",
    "allowGuestPlusOnes": "boolean"
  },
  "statistics": {
    "totalGuests": "number",
    "rsvpYes": "number",
    "rsvpNo": "number",
    "rsvpPending": "number",
    "budgetSpent": "number",
    "budgetRemaining": "number",
    "tasksCompleted": "number",
    "tasksTotal": "number",
    "vendorsBooked": "number"
  },
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```
**Authorization:** Only event creator can access
**Errors:** 401 (unauthorized), 403 (forbidden), 404 (not found)

---

#### PUT /api/events/:eventId
**Purpose:** Update event details
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST /api/events (all fields optional)
**Response (200):**
```json
{
  "eventId": "string",
  "name": "string",
  "type": "string",
  "description": "string",
  "date": "date",
  "endDate": "date",
  "time": "string",
  "location": "object",
  "guestCount": "number",
  "budget": "number",
  "status": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Same as create event
- Cannot change event type after creation
- Cannot set status to 'completed' if date is in future
**Authorization:** Only event creator
**Errors:** 400 (validation), 403 (forbidden), 404 (not found)

---

#### DELETE /api/events/:eventId
**Purpose:** Delete event (soft delete)
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "confirmDelete": "boolean (required, must be true)",
  "reason": "string (optional)"
}
```
**Response (200):**
```json
{
  "message": "Event deleted successfully",
  "eventId": "string"
}
```
**Actions:**
- Soft delete event (mark as deleted)
- Cancel all vendor bookings
- Notify booked vendors
- Archive event data
- Send confirmation email to event creator
**Authorization:** Only event creator
**Errors:** 400 (validation), 403 (forbidden), 404 (not found)

---

#### GET /api/events/:eventId/dashboard
**Purpose:** Get event dashboard overview data
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "event": {
    "eventId": "string",
    "name": "string",
    "date": "date",
    "daysUntilEvent": "number"
  },
  "summary": {
    "totalGuests": "number",
    "rsvpStatus": {
      "yes": "number",
      "no": "number",
      "pending": "number"
    },
    "budget": {
      "total": "number",
      "spent": "number",
      "remaining": "number",
      "percentageUsed": "number"
    },
    "vendors": {
      "total": "number",
      "confirmed": "number",
      "pending": "number"
    },
    "tasks": {
      "total": "number",
      "completed": "number",
      "overdue": "number",
      "dueSoon": "number"
    }
  },
  "upcomingTasks": [
    {
      "taskId": "string",
      "title": "string",
      "dueDate": "date",
      "priority": "string"
    }
  ],
  "recentActivity": [
    {
      "activityId": "string",
      "type": "string",
      "description": "string",
      "timestamp": "timestamp"
    }
  ]
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Guest Management Endpoints

#### GET /api/events/:eventId/guests
**Purpose:** List all guests for event
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 50, max: 200)
- `rsvpStatus` (enum: 'pending', 'yes', 'no', 'all')
- `segment` (string: filter by guest segment)
- `search` (string: search by name/email)
- `sortBy` (enum: 'name', 'rsvpStatus', 'createdAt')
**Response (200):**
```json
{
  "guests": [
    {
      "guestId": "string (UUID)",
      "firstName": "string",
      "lastName": "string",
      "email": "string",
      "phone": "string",
      "rsvpStatus": "enum ('pending' | 'yes' | 'no')",
      "plusOnes": "number",
      "segment": "string (e.g., 'family', 'friends', 'colleagues')",
      "dietaryRestrictions": "string",
      "notes": "string",
      "table": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Email must be unique within event (if changed)
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404, 409 (duplicate email)

---

#### DELETE /api/events/:eventId/guests/:guestId
**Purpose:** Remove guest from event
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Guest removed successfully",
  "guestId": "string"
}
```
**Actions:**
- Remove guest from seating chart (if assigned)
- Update event guest count
- Send notification to guest (optional)
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### GET /api/events/:eventId/guests/rsvp-status
**Purpose:** Get RSVP statistics and breakdown
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "summary": {
    "totalInvited": "number",
    "totalAttending": "number (including plus ones)",
    "rsvpYes": "number",
    "rsvpNo": "number",
    "rsvpPending": "number",
    "responseRate": "number (percentage)"
  },
  "bySegment": [
    {
      "segment": "string",
      "invited": "number",
      "yes": "number",
      "no": "number",
      "pending": "number"
    }
  ],
  "dietaryRestrictions": [
    {
      "restriction": "string",
      "count": "number"
    }
  ]
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/guests/:guestId/rsvp
**Purpose:** Update guest RSVP status
**Headers:** `Authorization: Bearer {token}` (optional for public RSVP)
**Request Body:**
```json
{
  "rsvpStatus": "enum (required: 'yes' | 'no')",
  "plusOnes": "number (optional, for yes responses)",
  "dietaryRestrictions": "string (optional)",
  "message": "string (optional, max 500 chars)"
}
```
**Response (200):**
```json
{
  "guestId": "string",
  "firstName": "string",
  "lastName": "string",
  "rsvpStatus": "string",
  "plusOnes": "number",
  "rsvpAt": "timestamp"
}
```
**Actions:**
- Update RSVP status
- Update event attendance count
- Send confirmation email to guest
- Notify event creator
**Authorization:** Guest (via RSVP link) or event creator
**Errors:** 400 (validation), 404

---

### Budget Management Endpoints

#### GET /api/events/:eventId/budget
**Purpose:** Get complete budget overview
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "eventId": "string",
  "totalBudget": "number",
  "totalSpent": "number",
  "totalRemaining": "number",
  "percentageUsed": "number",
  "categories": [
    {
      "categoryId": "string",
      "name": "string (e.g., 'Venue', 'Catering', 'Entertainment')",
      "budgetAllocated": "number",
      "spent": "number",
      "remaining": "number",
      "percentageUsed": "number",
      "expenses": [
        {
          "expenseId": "string",
          "description": "string",
          "amount": "number",
          "vendor": "string",
          "date": "date",
          "isPaid": "boolean"
        }
      ]
    }
  ],
  "upcomingPayments": [
    {
      "expenseId": "string",
      "description": "string",
      "amount": "number",
      "dueDate": "date",
      "vendor": "string"
    }
  ],
  "updatedAt": "timestamp"
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/budget/categories
**Purpose:** Create budget category
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "name": "string (required, max 100 chars)",
  "budgetAllocated": "number (required, positive)",
  "color": "string (optional, hex color code)",
  "icon": "string (optional)",
  "description": "string (optional, max 500 chars)"
}
```
**Response (201):**
```json
{
  "categoryId": "string",
  "name": "string",
  "budgetAllocated": "number",
  "spent": "number (default: 0)",
  "remaining": "number",
  "color": "string",
  "icon": "string",
  "description": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Budget must be positive
- Category name must be unique within event
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 409 (duplicate name)

---

#### PUT /api/events/:eventId/budget/categories/:categoryId
**Purpose:** Update budget category
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "categoryId": "string",
  "name": "string",
  "budgetAllocated": "number",
  "spent": "number",
  "remaining": "number",
  "color": "string",
  "icon": "string",
  "description": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- If reducing budget, new amount must be >= spent amount
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/budget/categories/:categoryId
**Purpose:** Delete budget category
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "reassignExpensesTo": "string (optional, categoryId to move expenses to)"
}
```
**Response (200):**
```json
{
  "message": "Category deleted successfully",
  "categoryId": "string",
  "expensesReassigned": "number"
}
```
**Actions:**
- If category has expenses and no reassignment target, prevent deletion
- Reassign expenses if target category provided
**Authorization:** Only event creator
**Errors:** 400 (has expenses, no reassignment), 401, 403, 404

---

#### POST /api/events/:eventId/budget/expenses
**Purpose:** Add expense to budget
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "categoryId": "string (required)",
  "description": "string (required, max 200 chars)",
  "amount": "number (required, positive)",
  "vendorId": "string (optional, linked vendor)",
  "date": "date (required)",
  "dueDate": "date (optional, for unpaid expenses)",
  "isPaid": "boolean (default: false)",
  "paidDate": "date (optional, required if isPaid is true)",
  "paymentMethod": "string (optional)",
  "notes": "string (optional, max 500 chars)",
  "receipt": "string (optional, file URL)"
}
```
**Response (201):**
```json
{
  "expenseId": "string",
  "categoryId": "string",
  "categoryName": "string",
  "description": "string",
  "amount": "number",
  "vendorId": "string",
  "vendorName": "string",
  "date": "date",
  "dueDate": "date",
  "isPaid": "boolean",
  "paidDate": "date",
  "paymentMethod": "string",
  "notes": "string",
  "receipt": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Category must exist
- Amount must be positive
- If isPaid is true, paidDate is required
- Vendor must exist (if provided)
**Actions:**
- Update category spent amount
- Update event total spent
- Create payment reminder if unpaid
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404 (category/vendor not found)

---

#### PUT /api/events/:eventId/budget/expenses/:expenseId
**Purpose:** Update expense
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "expenseId": "string",
  "categoryId": "string",
  "categoryName": "string",
  "description": "string",
  "amount": "number",
  "vendorId": "string",
  "vendorName": "string",
  "date": "date",
  "dueDate": "date",
  "isPaid": "boolean",
  "paidDate": "date",
  "paymentMethod": "string",
  "notes": "string",
  "receipt": "string",
  "updatedAt": "timestamp"
}
```
**Actions:**
- Recalculate category and event totals if amount changed
- Clear payment reminder if marked as paid
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/budget/expenses/:expenseId
**Purpose:** Delete expense
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Expense deleted successfully",
  "expenseId": "string",
  "amountRefunded": "number"
}
```
**Actions:**
- Update category spent amount
- Update event total spent
- Delete payment reminder
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### GET /api/events/:eventId/budget/summary
**Purpose:** Get budget vs actual summary with analytics
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "overview": {
    "totalBudget": "number",
    "totalSpent": "number",
    "totalRemaining": "number",
    "percentageUsed": "number",
    "status": "enum ('under_budget' | 'on_track' | 'over_budget')"
  },
  "categoryBreakdown": [
    {
      "categoryId": "string",
      "name": "string",
      "budgeted": "number",
      "spent": "number",
      "variance": "number (budgeted - spent)",
      "percentageOfTotal": "number"
    }
  ],
  "spendingTrend": [
    {
      "month": "string",
      "amount": "number"
    }
  ],
  "topExpenses": [
    {
      "expenseId": "string",
      "description": "string",
      "amount": "number",
      "category": "string"
    }
  ],
  "recommendations": [
    "string (AI-generated cost-saving tips)"
  ]
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Seating Arrangement Endpoints

#### GET /api/events/:eventId/seating
**Purpose:** Get seating chart layout
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "eventId": "string",
  "layout": {
    "width": "number (canvas width)",
    "height": "number (canvas height)",
    "scale": "number"
  },
  "tables": [
    {
      "tableId": "string",
      "name": "string (e.g., 'Table 1', 'Head Table')",
      "type": "enum ('round' | 'rectangle' | 'square')",
      "capacity": "number",
      "position": {
        "x": "number",
        "y": "number"
      },
      "rotation": "number (degrees)",
      "seats": [
        {
          "seatId": "string",
          "position": "number (1-capacity)",
          "guestId": "string (null if unassigned)",
          "guestName": "string"
        }
      ],
      "assignedGuests": "number",
      "notes": "string"
    }
  ],
  "unassignedGuests": [
    {
      "guestId": "string",
      "firstName": "string",
      "lastName": "string",
      "segment": "string"
    }
  ],
  "statistics": {
    "totalTables": "number",
    "totalSeats": "number",
    "assignedSeats": "number",
    "unassignedGuests": "number"
  },
  "updatedAt": "timestamp"
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/seating/tables
**Purpose:** Create table in seating chart
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "name": "string (required, max 50 chars)",
  "type": "enum (required: 'round' | 'rectangle' | 'square')",
  "capacity": "number (required, 2-20)",
  "position": {
    "x": "number (required)",
    "y": "number (required)"
  },
  "rotation": "number (optional, default: 0)",
  "notes": "string (optional, max 200 chars)"
}
```
**Response (201):**
```json
{
  "tableId": "string",
  "name": "string",
  "type": "string",
  "capacity": "number",
  "position": "object",
  "rotation": "number",
  "seats": [
    {
      "seatId": "string",
      "position": "number",
      "guestId": null
    }
  ],
  "notes": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Capacity must be between 2 and 20
- Position must be within canvas bounds
**Actions:**
- Auto-generate seat positions based on table type
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403

---

#### PUT /api/events/:eventId/seating/tables/:tableId
**Purpose:** Update table properties
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "tableId": "string",
  "name": "string",
  "type": "string",
  "capacity": "number",
  "position": "object",
  "rotation": "number",
  "seats": "array",
  "assignedGuests": "number",
  "notes": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Cannot reduce capacity below number of assigned guests
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/seating/tables/:tableId
**Purpose:** Delete table from seating chart
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "unassignGuests": "boolean (optional, default: true)"
}
```
**Response (200):**
```json
{
  "message": "Table deleted successfully",
  "tableId": "string",
  "guestsUnassigned": "number"
}
```
**Actions:**
- Unassign all guests from table
- Update seating statistics
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/seating/assign
**Purpose:** Assign guest to seat
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "guestId": "string (required)",
  "tableId": "string (required)",
  "seatId": "string (optional, auto-assign if not provided)"
}
```
**Response (200):**
```json
{
  "guestId": "string",
  "guestName": "string",
  "tableId": "string",
  "tableName": "string",
  "seatId": "string",
  "seatPosition": "number"
}
```
**Validations:**
- Guest must exist and not already be assigned
- Table must have available seats
- Seat must be empty (if specified)
**Actions:**
- Update guest record with table assignment
- Mark seat as occupied
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404, 409 (seat taken)

---

#### GET /api/events/:eventId/seating/export
**Purpose:** Export seating chart as PDF
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `format` (enum: 'pdf', 'png', default: 'pdf')
- `includeNames` (boolean, default: true)
- `orientation` (enum: 'portrait', 'landscape', default: 'landscape')
**Response (200):**
- Content-Type: application/pdf or image/png
- Content-Disposition: attachment; filename="seating-chart-{eventId}.pdf"
**Actions:**
- Generate visual representation of seating chart
- Include table names and guest names
- Render to PDF or image
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Task Management Endpoints

#### GET /api/events/:eventId/tasks
**Purpose:** List all tasks for event
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `status` (enum: 'pending', 'completed', 'overdue', 'all')
- `category` (string: filter by category)
- `sortBy` (enum: 'dueDate', 'priority', 'createdAt')
- `sortOrder` (enum: 'asc', 'desc')
**Response (200):**
```json
{
  "tasks": [
    {
      "taskId": "string",
      "title": "string",
      "description": "string",
      "category": "string",
      "dueDate": "date",
      "priority": "enum ('low' | 'medium' | 'high')",
      "status": "enum ('pending' | 'completed')",
      "completedAt": "timestamp",
      "assignedTo": "string (userId, optional)",
      "createdBy": "string (userId)",
      "notes": "string",
      "isOverdue": "boolean",
      "createdAt": "timestamp"
    }
  ],
  "summary": {
    "total": "number",
    "completed": "number",
    "pending": "number",
    "overdue": "number"
  }
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/tasks
**Purpose:** Create new task
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "title": "string (required, max 200 chars)",
  "description": "string (optional, max 1000 chars)",
  "category": "string (optional, e.g., 'Venue', 'Catering')",
  "dueDate": "date (required)",
  "priority": "enum (optional, default: 'medium': 'low' | 'medium' | 'high')",
  "assignedTo": "string (optional, userId)",
  "notes": "string (optional, max 500 chars)"
}
```
**Response (201):**
```json
{
  "taskId": "string",
  "title": "string",
  "description": "string",
  "category": "string",
  "dueDate": "date",
  "priority": "string",
  "status": "string (default: 'pending')",
  "assignedTo": "string",
  "createdBy": "string",
  "notes": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Due date must be valid date
- Assigned user must exist (if provided)
**Actions:**
- Send notification to assigned user
- Create reminder for due date
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404 (assigned user not found)

---

#### PUT /api/events/:eventId/tasks/:taskId
**Purpose:** Update task
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional, plus:)
```json
{
  "status": "enum (optional: 'pending' | 'completed')"
}
```
**Response (200):**
```json
{
  "taskId": "string",
  "title": "string",
  "description": "string",
  "category": "string",
  "dueDate": "date",
  "priority": "string",
  "status": "string",
  "completedAt": "timestamp (if status changed to completed)",
  "assignedTo": "string",
  "notes": "string",
  "updatedAt": "timestamp"
}
```
**Actions:**
- If marked completed, record completion timestamp
- Send notification if reassigned
**Authorization:** Only event creator or assigned user
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/tasks/:taskId
**Purpose:** Delete task
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Task deleted successfully",
  "taskId": "string"
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### GET /api/events/:eventId/checklist-template
**Purpose:** Get pre-populated checklist template based on event type
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `eventType` (enum: uses event's type by default)
**Response (200):**
```json
{
  "eventType": "string",
  "templateName": "string",
  "categories": [
    {
      "name": "string",
      "tasks": [
        {
          "title": "string",
          "description": "string",
          "recommendedDaysBeforeEvent": "number",
          "priority": "string"
        }
      ]
    }
  ]
}
```
**Actions:**
- Returns template without creating tasks
- User can then choose which tasks to add
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

### Event Vendor Management Endpoints

#### GET /api/events/:eventId/vendors
**Purpose:** List vendors booked for event
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "vendors": [
    {
      "eventVendorId": "string",
      "vendorId": "string",
      "businessName": "string",
      "category": "string",
      "contactPerson": "string",
      "email": "string",
      "phone": "string",
      "status": "enum ('pending' | 'confirmed' | 'cancelled')",
      "contractAmount": "number",
      "depositPaid": "number",
      "balancedue": "number",
      "bookingDate": "date",
      "serviceDate": "date",
      "notes": "string",
      "rating": "number (null if event not completed)"
    }
  ],
  "summary": {
    "totalVendors": "number",
    "confirmed": "number",
    "pending": "number",
    "totalCost": "number",
    "totalPaid": "number",
    "totalOutstanding": "number"
  }
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/vendors
**Purpose:** Assign/book vendor to event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "vendorId": "string (required)",
  "contractAmount": "number (required, positive)",
  "depositAmount": "number (optional)",
  "serviceDate": "date (required)",
  "serviceTime": "string (optional, HH:MM)",
  "notes": "string (optional, max 1000 chars)",
  "contractUrl": "string (optional, PDF URL)"
}
```
**Response (201):**
```json
{
  "eventVendorId": "string",
  "vendorId": "string",
  "businessName": "string",
  "category": "string",
  "status": "string (default: 'pending')",
  "contractAmount": "number",
  "depositPaid": "number",
  "balanceDue": "number",
  "serviceDate": "date",
  "serviceTime": "string",
  "notes": "string",
  "contractUrl": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Vendor must exist
- Vendor cannot be booked twice for same event
- Service date should be on or before event date
- Deposit cannot exceed contract amount
**Actions:**
- Create expense in budget (if budget exists)
- Send confirmation to vendor
- Update vendor's booking calendar
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404, 409 (vendor already booked)

---

#### PUT /api/events/:eventId/vendors/:eventVendorId
**Purpose:** Update vendor booking details
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional, plus:)
```json
{
  "status": "enum (optional: 'pending' | 'confirmed' | 'cancelled')"
}
```
**Response (200):**
```json
{
  "eventVendorId": "string",
  "vendorId": "string",
  "businessName": "string",
  "status": "string",
  "contractAmount": "number",
  "depositPaid": "number",
  "balanceDue": "number",
  "serviceDate": "date",
  "serviceTime": "string",
  "notes": "string",
  "updatedAt": "timestamp"
}
```
**Actions:**
- If status changed to cancelled, notify vendor
- Update budget expense
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

#### DELETE /api/events/:eventId/vendors/:eventVendorId
**Purpose:** Remove vendor from event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "reason": "string (optional)",
  "refundAmount": "number (optional)"
}
```
**Response (200):**
```json
{
  "message": "Vendor removed from event",
  "eventVendorId": "string",
  "refundAmount": "number"
}
```
**Actions:**
- Update vendor's availability
- Update budget (remove expense or mark as refund)
- Notify vendor
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/vendors/:eventVendorId/payment
**Purpose:** Record payment to vendor
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "amount": "number (required, positive)",
  "paymentType": "enum (required: 'deposit' | 'partial' | 'final')",
  "paymentMethod": "string (optional)",
  "paymentDate": "date (required)",
  "transactionId": "string (optional)",
  "notes": "string (optional)"
}
```
**Response (200):**
```json
{
  "paymentId": "string",
  "eventVendorId": "string",
  "amount": "number",
  "paymentType": "string",
  "paymentMethod": "string",
  "paymentDate": "date",
  "depositPaid": "number (updated total)",
  "balanceDue": "number (updated balance)",
  "transactionId": "string",
  "notes": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- Payment amount must not exceed balance due
- Payment date must be valid
**Actions:**
- Update vendor booking payment status
- Create/update budget expense
- Generate receipt (optional)
**Authorization:** Only event creator
**Errors:** 400 (validation), 401, 403, 404

---

### Frontend Pages - Event Management

#### Page: /events
**Purpose:** List all user's events
**User Type:** Authenticated Event Planner
**Features:**
- Grid or list view of all events
- Filter by status (planning, confirmed, completed, cancelled)
- Filter by event type
- Search by event name
- Sort options (date, name, created date)
- Event cards showing: name, date, location, guest count, budget progress, completion percentage
- "Create New Event" button (prominent)
- Empty state with call-to-action if no events
- Pagination
**API Calls:**
- `GET /api/events` with query params for filtering/sorting
**Components:**
- Event card/list item (clickable to event detail)
- Filters sidebar/dropdown
- Search bar
- Pagination controls
**Navigation:**
- Click event card → `/events/:eventId/dashboard`
- Create button → `/events/new`

---

#### Page: /events/new
**Purpose:** Create new event form
**User Type:** Authenticated Event Planner
**Features:**
- Multi-step or single-page form
- Event basic info: name, type (dropdown), description
- Date and time pickers
- Location fields: venue name, address, city, state, country
- Guest count estimate (number input)
- Budget estimate (optional, currency input)
- Form validation (client and server-side)
- Save as draft option
- Cancel button (with unsaved changes warning)
- Submit button
**API Calls:**
- `POST /api/events`
**Validation:**
- Required fields: name, type, date, time, location
- Date must be in future
- Budget must be positive (if provided)
**Redirects:**
- On success → `/events/:eventId/dashboard` with success toast
- On cancel → `/events`

---

#### Page: /events/:eventId/dashboard
**Purpose:** Event overview and management hub
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Event header: name, date, countdown timer
- Quick stats widgets: guest count, RSVP status, budget usage, tasks completion
- Quick action buttons: Add Guest, Search Vendors, Create Task, Manage Budget
- Upcoming tasks list (next 5-10) with checkbox completion
- Recent activity feed
- Budget summary chart (pie/donut chart showing category breakdown)
- Vendor booking status
- Guest RSVP summary chart
- Event settings/edit button
- Navigation tabs/sidebar to: Guests, Budget, Vendors, Seating, Tasks, Website, Timeline
**API Calls:**
- `GET /api/events/:eventId/dashboard`
- `GET /api/events/:eventId`
- `PUT /api/events/:eventId/tasks/:taskId` (for task completion)
**Components:**
- Stats widgets with icons
- Progress bars
- Charts (using recharts or similar)
- Task checklist
- Activity timeline
**Real-time Updates:**
- Notifications for new RSVP, vendor responses, task deadlines

---

#### Page: /events/:eventId/guests
**Purpose:** Guest list management
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Guest list table with columns: name, email, RSVP status, plus ones, segment, table assignment, actions
- Add guest button (opens modal/drawer)
- Import CSV button
- Export CSV button
- Bulk actions: send invitations, delete selected, assign segment
- Filters: RSVP status, segment
- Search by name/email
- Sort by any column
- RSVP status badges (color-coded)
- Guest detail view/edit (modal or inline)
- Pagination
- Summary stats: total guests, RSVP breakdown, total attending
- Dietary restrictions summary
**API Calls:**
- `GET /api/events/:eventId/guests` (with filters/search/sort params)
- `POST /api/events/:eventId/guests` (add guest)
- `POST /api/events/:eventId/guests/bulk` (import CSV)
- `GET /api/events/:eventId/guests/export` (export)
- `PUT /api/events/:eventId/guests/:guestId` (update)
- `DELETE /api/events/:eventId/guests/:guestId` (remove)
- `GET /api/events/:eventId/guests/rsvp-status` (summary)
**Components:**
- Data table with sorting/filtering
- Add/edit guest modal
- File upload modal (CSV import)
- Confirmation modals for delete
- Filter dropdowns
- Search input
**Interactions:**
- Click guest row → expand/open edit modal
- Select multiple → show bulk action bar
- Drag and drop CSV file for import

---

#### Page: /events/:eventId/budget
**Purpose:** Budget planning and expense tracking
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Budget overview section: total, spent, remaining with progress bar
- Budget allocation pie/donut chart by category
- Category cards showing: name, allocated, spent, remaining, percentage used
- Add category button
- Expense list per category (collapsible)
- Add expense button (per category or global)
- Filter expenses: by category, paid/unpaid, date range
- Search expenses
- Upcoming payments section (expenses with due dates)
- Budget vs actual comparison chart (bar chart)
- Export budget report (PDF/CSV)
- AI budget optimization suggestions (if AI feature enabled)
**API Calls:**
- `GET /api/events/:eventId/budget`
- `POST /api/events/:eventId/budget/categories`
- `PUT /api/events/:eventId/budget/categories/:categoryId`
- `DELETE /api/events/:eventId/budget/categories/:categoryId`
- `POST /api/events/:eventId/budget/expenses`
- `PUT /api/events/:eventId/budget/expenses/:expenseId`
- `DELETE /api/events/:eventId/budget/expenses/:expenseId`
- `GET /api/events/:eventId/budget/summary`
**Components:**
- Budget overview cards
- Category cards with progress bars
- Expense list/table
- Add/edit category modal
- Add/edit expense modal
- Charts (pie, bar)
- Payment reminder alerts
**Validation:**
- Amounts must be positive
- Cannot delete category with expenses (must reassign)
- Cannot reduce category budget below spent amount
**Interactions:**
- Click category card → expand to show expenses
- Toggle expense paid status with checkbox
- Visual indicators for over-budget categories (red)

---

#### Page: /events/:eventId/seating
**Purpose:** Interactive seating chart designer
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Canvas area for seating chart (drag-and-drop interface)
- Table palette: round, rectangle, square table options
- Drag table from palette to canvas
- Click table to edit: name, capacity, rotation
- Guest assignment panel (sidebar): list of unassigned guests
- Drag guest to table to assign
- Click seat to assign/unassign guest
- Table editor: change capacity, name, position, rotation
- Zoom in/out controls
- Grid/snap to grid option
- Undo/redo functionality
- Save button
- Export seating chart (PDF, PNG)
- Summary stats: total tables, total seats, assigned/unassigned guests
- Search guests
- Filter guests by segment
**API Calls:**
- `GET /api/events/:eventId/seating`
- `POST /api/events/:eventId/seating/tables`
- `PUT /api/events/:eventId/seating/tables/:tableId`
- `DELETE /api/events/:eventId/seating/tables/:tableId`
- `PUT /api/events/:eventId/seating/assign`
- `GET /api/events/:eventId/seating/export`
**Components:**
- Canvas with drag-and-drop (use HTML5 drag-drop or library like react-dnd)
- Table shapes (SVG or Canvas rendering)
- Guest list panel
- Table properties panel
- Toolbar with controls
**Interactions:**
- Drag tables from palette to canvas
- Drag guests to tables
- Click table to select/edit
- Double-click guest to auto-assign to nearest table with space
- Right-click table for context menu (edit, delete)
**State Management:**
- Track canvas state (tables, positions)
- Track guest assignments
- Undo/redo history
- Auto-save on changes (debounced)

---

#### Page: /events/:eventId/tasks
**Purpose:** Task and checklist management
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- Task list with categories
- Filter by status: all, pending, completed, overdue
- Filter by category
- Filter by priority
- Sort by due date, priority, created date
- Add task button
- Load checklist template button (for event type)
- Task cards/rows showing: title, due date, priority, status, category, assignee
- Checkbox to mark complete
- Task detail view (modal or expanded row)
- Edit/delete task actions
- Overdue tasks highlighted in red
- Tasks due soon (within 7 days) highlighted in yellow
- Progress indicator: X of Y tasks completed
- Calendar view option (month/week view of tasks)
**API Calls:**
- `GET /api/events/:eventId/tasks` (with filters/sort)
- `POST /api/events/:eventId/tasks`
- `PUT /api/events/:eventId/tasks/:taskId`
- `DELETE /api/events/:eventId/tasks/:taskId`
- `GET /api/events/:eventId/checklist-template`
**Components:**
- Task list (grouped by category or flat)
- Add/edit task modal
- Task card with checkbox, labels, badges
- Calendar component (optional view)
- Checklist template selector
**Interactions:**
- Click checkbox to toggle completion
- Click task to view/edit details
- Drag to reorder tasks (optional)
- Click "Load Template" → show template modal → select tasks to import

---

#### Page: /events/:eventId/vendors
**Purpose:** Manage booked vendors for event
**User Type:** Authenticated Event Planner (creator only)
**Features:**
- List of booked vendors by category
- Vendor cards showing: business name, category, contact, service date, contract amount, payment status
- Add vendor button → opens vendor search
- Payment tracking per vendor: deposit paid, balance due
- Payment history
- Record payment button
- Vendor status badges: pending, confirmed, cancelled
- Contact vendor button (opens messaging)
- View vendor profile link
- Contract upload/view
- Notes field per vendor
- Summary stats: total vendors, total cost, total paid, outstanding balance
- Filter by category, status
- Sort by service date, amount
**API Calls:**
- `GET /api/events/:eventId/vendors`
- `POST /api/events/:eventId/vendors` (assign vendor)
- `PUT /api/events/:eventId/vendors/:eventVendorId`
- `DELETE /api/events/:eventId/vendors/:eventVendorId`
- `PUT /api/events/:eventId/vendors/:eventVendorId/payment`
**Components:**
- Vendor cards (grouped by category or list)
- Add vendor search modal (integrates with vendor search)
- Payment modal
- Vendor detail view
- Payment history timeline
**Interactions:**
- Click "Add Vendor" → search vendors → select → book
- Click "Record Payment" → payment modal
- Click vendor card → expand details
- Status change dropdown

---

## 3. Vendor & Venue Discovery

### API Endpoints

#### GET /api/vendors
**Purpose:** Search and filter vendors/venues
**Headers:** `Authorization: Bearer {token}` (optional, better results if authenticated)
**Query Params:**
- `search` (string: keyword search in business name, description)
- `category` (string or array: filter by category)
- `location` (string: city, state, or coordinates)
- `radius` (number: search radius in km, default: 50)
- `minPrice` (number: minimum price range)
- `maxPrice` (number: maximum price range)
- `minRating` (number: minimum rating 1-5)
- `availableOn` (date: filter by availability)
- `features` (array: specific features, e.g., ["outdoor_space", "parking"])
- `sortBy` (enum: 'relevance', 'rating', 'price_low', 'price_high', 'distance', 'popularity')
- `page` (number, default: 1)
- `limit` (number, default: 20, max: 50)
**Response (200):**
```json
{
  "vendors": [
    {
      "vendorId": "string",
      "businessName": "string",
      "category": "string",
      "subCategories": ["array of strings"],
      "description": "string (truncated, max 200 chars)",
      "location": {
        "city": "string",
        "state": "string",
        "distance": "number (km from search location)"
      },
      "priceRange": {
        "min": "number",
        "max": "number",
        "currency": "string"
      },
      "rating": "number (1-5)",
      "reviewCount": "number",
      "thumbnailImage": "string (URL)",
      "isFeatured": "boolean",
      "isPremium": "boolean",
      "responseTime": "string (e.g., '< 2 hours')",
      "availability": "enum ('available' | 'limited' | 'booked')",
      "tags": ["array of strings"]
    }
  ],
  "filters": {
    "categories": [
      {
        "name": "string",
        "count": "number"
      }
    ],
    "priceRanges": [
      {
        "label": "string",
        "min": "number",
        "max": "number",
        "count": "number"
      }
    ],
    "ratings": [
      {
        "rating": "number",
        "count": "number"
      }
    ]
  },
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```
**Search Logic:**
- Full-text search in business name, description, tags
- Elasticsearch or similar for fast, relevant results
- Boost featured/premium vendors in results
- Location-based sorting if location provided
**Errors:** 400 (invalid params)

---

#### GET /api/vendors/:vendorId
**Purpose:** Get detailed vendor profile
**Headers:** `Authorization: Bearer {token}` (optional)
**Path Params:** `vendorId` (UUID)
**Response (200):**
```json
{
  "vendorId": "string",
  "businessName": "string",
  "category": "string",
  "subCategories": ["array of strings"],
  "description": "string (full)",
  "owner": {
    "userId": "string",
    "firstName": "string",
    "lastName": "string"
  },
  "contact": {
    "email": "string",
    "phone": "string",
    "website": "string",
    "socialMedia": {
      "facebook": "string",
      "instagram": "string",
      "twitter": "string"
    }
  },
  "location": {
    "address": "string",
    "city": "string",
    "state": "string",
    "country": "string",
    "zipCode": "string",
    "coordinates": {
      "lat": "number",
      "lng": "number"
    }
  },
  "pricing": {
    "packages": [
      {
        "packageId": "string",
        "name": "string",
        "description": "string",
        "price": "number",
        "duration": "string (e.g., '4 hours')",
        "includes": ["array of strings"]
      }
    ],
    "hourlyRate": "number (optional)",
    "currency": "string"
  },
  "portfolio": [
    {
      "mediaId": "string",
      "type": "enum ('image' | 'video')",
      "url": "string",
      "caption": "string",
      "order": "number"
    }
  ],
  "faqs": [
    {
      "question": "string",
      "answer": "string"
    }
  ],
  "features": ["array of strings (e.g., 'parking', 'outdoor_space')"],
  "rating": {
    "average": "number (1-5)",
    "total": "number (total reviews)",
    "breakdown": {
      "5": "number",
      "4": "number",
      "3": "number",
      "2": "number",
      "1": "number"
    }
  },
  "reviews": [
    {
      "reviewId": "string",
      "author": {
        "firstName": "string",
        "lastName": "string",
        "initial": "string"
      },
      "rating": "number",
      "comment": "string",
      "eventType": "string",
      "createdAt": "timestamp"
    }
  ],
  "isPremium": "boolean",
  "isFeatured": "boolean",
  "isVerified": "boolean",
  "responseTime": "string",
  "totalBookings": "number",
  "yearsInBusiness": "number",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```
**Actions:**
- Increment view count (for analytics)
- Track visitor if authenticated (for vendor analytics)
**Errors:** 404 (vendor not found)

---

#### GET /api/vendors/categories
**Purpose:** Get all vendor categories with counts
**Response (200):**
```json
{
  "categories": [
    {
      "slug": "string (e.g., 'venues')",
      "name": "string (e.g., 'Venues')",
      "description": "string",
      "icon": "string (icon name or URL)",
      "subCategories": [
        {
          "slug": "string",
          "name": "string"
        }
      ],
      "vendorCount": "number"
    }
  ]
}
```
**Categories List:**
- Venues, DJs & Bands, MCs & Hosts, Catering Services, Decorators, Florists, Car Hire, Photographers, Videographers, Event Planners, Equipment Rentals, Party Rentals, Hair & Makeup Artists, Wedding Dress & Attire, Stationery & Invitations, Security Services, Clean-up Crew, Travel & Accommodation

---

#### GET /api/vendors/featured
**Purpose:** Get featured/promoted vendors
**Query Params:**
- `category` (string: filter by category)
- `location` (string: filter by location)
- `limit` (number, default: 10, max: 20)
**Response (200):**
```json
{
  "vendors": [
    {
      "vendorId": "string",
      "businessName": "string",
      "category": "string",
      "description": "string",
      "thumbnailImage": "string",
      "rating": "number",
      "reviewCount": "number",
      "location": {
        "city": "string",
        "state": "string"
      },
      "featuredUntil": "timestamp"
    }
  ]
}
```

---

### Vendor Profile Management (Vendor User)

#### POST /api/vendors
**Purpose:** Create vendor profile
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "businessName": "string (required, max 200 chars)",
  "category": "string (required, from predefined list)",
  "subCategories": ["array of strings (optional)"],
  "description": "string (required, max 2000 chars)",
  "contact": {
    "email": "string (required)",
    "phone": "string (required)",
    "website": "string (optional, valid URL)",
    "socialMedia": {
      "facebook": "string (optional, URL)",
      "instagram": "string (optional, URL)",
      "twitter": "string (optional, URL)"
    }
  },
  "location": {
    "address": "string (required)",
    "city": "string (required)",
    "state": "string (required)",
    "country": "string (required)",
    "zipCode": "string (optional)",
    "coordinates": {
      "lat": "number (optional)",
      "lng": "number (optional)"
    }
  },
  "yearsInBusiness": "number (optional)"
}
```
**Response (201):**
```json
{
  "vendorId": "string",
  "businessName": "string",
  "category": "string",
  "description": "string",
  "contact": "object",
  "location": "object",
  "status": "enum ('pending_approval' | 'approved' | 'rejected')",
  "profileComplete": "number (percentage)",
  "createdAt": "timestamp"
}
```
**Validations:**
- User must be of type 'vendor'
- Business name must be unique
- Category must be valid
- Contact email and phone required
**Actions:**
- Submit for admin approval
- Send confirmation email
- Create default availability calendar
**Errors:** 400 (validation), 401 (unauthorized), 403 (not vendor), 409 (business name exists)

---

#### PUT /api/vendors/:vendorId
**Purpose:** Update vendor profile
**Headers:** `Authorization: Bearer {token}`
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "vendorId": "string",
  "businessName": "string",
  "category": "string",
  "description": "string",
  "contact": "object",
  "location": "object",
  "profileComplete": "number (percentage)",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Cannot change category after approval
- Business name must remain unique
**Authorization:** Only vendor owner
**Errors:** 400 (validation), 401, 403 (forbidden), 404

---

#### DELETE /api/vendors/:vendorId
**Purpose:** Delete vendor profile
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "password": "string (required for confirmation)",
  "reason": "string (optional)"
}
```
**Response (200):**
```json
{
  "message": "Vendor profile deleted successfully",
  "vendorId": "string"
}
```
**Actions:**
- Cancel all pending inquiries/bookings
- Notify affected event planners
- Soft delete with 30-day grace period
- Archive portfolio and data
**Authorization:** Only vendor owner
**Errors:** 401, 403, 404

---

#### POST /api/vendors/:vendorId/portfolio
**Purpose:** Upload portfolio media (images/videos)
**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`
**Request Body:** Form data with:
- `file` (required): image or video file
- `caption` (optional): string
- `order` (optional): number for display order
**File Requirements:**
- Images: JPEG, PNG, WebP, max 10MB
- Videos: MP4, MOV, max 100MB
- Max 50 portfolio items per vendor
**Response (201):**
```json
{
  "mediaId": "string",
  "type": "string ('image' | 'video')",
  "url": "string (CDN URL)",
  "thumbnailUrl": "string (for videos)",
  "caption": "string",
  "order": "number",
  "uploadedAt": "timestamp"
}
```
**Actions:**
- Compress/optimize images
- Generate video thumbnail
- Upload to cloud storage
- Update profile completeness
**Authorization:** Only vendor owner
**Errors:** 400 (invalid file), 403, 413 (file too large), 422 (max items reached)

---

#### DELETE /api/vendors/:vendorId/portfolio/:mediaId
**Purpose:** Delete portfolio item
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Portfolio item deleted",
  "mediaId": "string"
}
```
**Actions:**
- Delete file from cloud storage
- Update profile completeness
**Authorization:** Only vendor owner
**Errors:** 401, 403, 404

---

#### PUT /api/vendors/:vendorId/pricing
**Purpose:** Update pricing information
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "packages": [
    {
      "packageId": "string (optional, for update)",
      "name": "string (required, max 100 chars)",
      "description": "string (optional, max 500 chars)",
      "price": "number (required, positive)",
      "duration": "string (optional, e.g., '4 hours')",
      "includes": ["array of strings"],
      "isPopular": "boolean (optional)"
    }
  ],
  "hourlyRate": "number (optional, positive)",
  "currency": "string (default: 'USD')"
}
```
**Response (200):**
```json
{
  "pricing": {
    "packages": "array",
    "hourlyRate": "number",
    "currency": "string"
  },
  "updatedAt": "timestamp"
}
```
**Validations:**
- At least one pricing option (packages or hourly rate)
- Prices must be positive
- Max 10 packages
**Authorization:** Only vendor owner
**Errors:** 400 (validation), 401, 403, 404

---

#### GET /api/vendors/:vendorId/analytics
**Purpose:** Get vendor performance analytics
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `startDate` (date: analytics start date, default: 30 days ago)
- `endDate` (date: analytics end date, default: today)
**Response (200):**
```json
{
  "period": {
    "startDate": "date",
    "endDate": "date"
  },
  "profileViews": {
    "total": "number",
    "trend": "number (percentage change from previous period)"
  },
  "inquiries": {
    "total": "number",
    "pending": "number",
    "responded": "number",
    "responseRate": "number (percentage)",
    "averageResponseTime": "string (e.g., '2 hours')"
  },
  "bookings": {
    "total": "number",
    "confirmed": "number",
    "cancelled": "number",
    "conversionRate": "number (bookings/inquiries %)"
  },
  "revenue": {
    "total": "number",
    "depositsReceived": "number",
    "outstanding": "number"
  },
  "rating": {
    "average": "number",
    "newReviews": "number"
  },
  "topEventTypes": [
    {
      "eventType": "string",
      "count": "number"
    }
  ],
  "viewsOverTime": [
    {
      "date": "date",
      "views": "number"
    }
  ],
  "inquiriesOverTime": [
    {
      "date": "date",
      "inquiries": "number"
    }
  ]
}
```
**Authorization:** Only vendor owner
**Errors:** 401, 403, 404

---

### Availability Calendar

#### GET /api/vendors/:vendorId/availability
**Purpose:** Get vendor availability calendar
**Headers:** `Authorization: Bearer {token}` (optional)
**Query Params:**
- `startDate` (date: required, start of date range)
- `endDate` (date: required, end of date range)
**Response (200):**
```json
{
  "vendorId": "string",
  "dates": [
    {
      "date": "date",
      "status": "enum ('available' | 'limited' | 'booked' | 'blocked')",
      "slots": [
        {
          "startTime": "string (HH:MM)",
          "endTime": "string (HH:MM)",
          "status": "string"
        }
      ],
      "notes": "string (if blocked by vendor)"
    }
  ]
}
```
**Authorization:** Public view (limited info), vendor owner (full info)
**Errors:** 400 (invalid date range), 404

---

#### PUT /api/vendors/:vendorId/availability
**Purpose:** Update availability calendar
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "dates": [
    {
      "date": "date (required)",
      "status": "enum (required: 'available' | 'blocked')",
      "slots": [
        {
          "startTime": "string (HH:MM)",
          "endTime": "string (HH:MM)",
          "status": "string"
        }
      ],
      "notes": "string (optional)"
    }
  ]
}
```
**Response (200):**
```json
{
  "updated": "number (dates updated)",
  "availability": "array (updated dates)"
}
```
**Validations:**
- Cannot mark booked dates as available
- Date must be in future
**Authorization:** Only vendor owner
**Errors:** 400 (validation), 401, 403, 404

---

#### POST /api/vendors/:vendorId/availability/block
**Purpose:** Block specific dates (vacation, maintenance, etc.)
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "startDate": "date (required)",
  "endDate": "date (required)",
  "reason": "string (optional)",
  "recurring": "enum (optional: 'weekly' | 'monthly')"
}
```
**Response (201):**
```json
{
  "blockedDates": "array of dates",
  "count": "number",
  "startDate": "date",
  "endDate": "date"
}
```
**Authorization:** Only vendor owner
**Errors:** 400 (validation), 401, 403

---

### Reviews & Ratings

#### GET /api/vendors/:vendorId/reviews
**Purpose:** Get vendor reviews
**Query Params:**
- `page` (number, default: 1)
- `limit` (number, default: 10, max: 50)
- `rating` (number: filter by specific rating)
- `sortBy` (enum: 'recent', 'highest', 'lowest', default: 'recent')
**Response (200):**
```json
{
  "reviews": [
    {
      "reviewId": "string",
      "author": {
        "userId": "string",
        "firstName": "string",
        "lastName": "string",
        "initial": "string (e.g., 'J.D.')"
      },
      "rating": "number (1-5)",
      "comment": "string",
      "eventType": "string",
      "eventDate": "date",
      "isVerifiedBooking": "boolean",
      "helpful": "number (helpful votes)",
      "vendorResponse": {
        "response": "string",
        "respondedAt": "timestamp"
      },
      "createdAt": "timestamp"
    }
  ],
  "summary": {
    "averageRating": "number",
    "totalReviews": "number",
    "breakdown": {
      "5": "number",
      "4": "number",
      "3": "number",
      "2": "number",
      "1": "number"
    }
  },
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```
**Errors:** 404

---

#### POST /api/vendors/:vendorId/reviews
**Purpose:** Submit review for vendor (post-event)
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "rating": "number (required, 1-5)",
  "comment": "string (required, min 50 chars, max 1000 chars)",
  "eventId": "string (required, must be completed event)",
  "wouldRecommend": "boolean (optional)"
}
```
**Response (201):**
```json
{
  "reviewId": "string",
  "vendorId": "string",
  "author": {
    "firstName": "string",
    "lastName": "string"
  },
  "rating": "number",
  "comment": "string",
  "eventType": "string",
  "createdAt": "timestamp"
}
```
**Validations:**
- User must have booked vendor for a completed event
- Cannot review same vendor twice for same event
- Event must be marked as completed
- Comment must meet minimum length
**Actions:**
- Update vendor average rating
- Send notification to vendor
- Mark review as verified booking
**Authorization:** Event planner who booked the vendor
**Errors:** 400 (validation), 401, 403 (not authorized), 404, 409 (already reviewed)

---

#### PUT /api/vendors/:vendorId/reviews/:reviewId
**Purpose:** Update own review
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "rating": "number (optional, 1-5)",
  "comment": "string (optional, min 50 chars, max 1000 chars)"
}
```
**Response (200):**
```json
{
  "reviewId": "string",
  "rating": "number",
  "comment": "string",
  "updatedAt": "timestamp"
}
```
**Validations:**
- Can only update within 30 days of posting
**Authorization:** Review author only
**Errors:** 400 (validation), 401, 403, 404, 410 (edit window expired)

---

#### DELETE /api/vendors/:vendorId/reviews/:reviewId
**Purpose:** Delete own review
**Headers:** `Authorization: Bearer {token}`
**Response (200):**
```json
{
  "message": "Review deleted successfully",
  "reviewId": "string"
}
```
**Actions:**
- Recalculate vendor average rating
**Authorization:** Review author or admin
**Errors:** 401, 403, 404

---

#### GET /api/vendors/:vendorId/rating-summary
**Purpose:** Get rating statistics summary
**Response (200):**
```json
{
  "vendorId": "string",
  "averageRating": "number (1-5, with decimals)",
  "totalReviews": "number",
  "breakdown": {
    "5": "number",
    "4": "number",
    "3": "number",
    "2": "number",
    "1": "number"
  },
  "percentRecommend": "number (percentage who would recommend)",
  "recentTrend": "enum ('improving' | 'stable' | 'declining')"
}
```

---

### Frontend Pages - Vendor Discovery

#### Page: /vendors
**Purpose:** Vendor search and discovery
**User Type:** Public or Authenticated
**Features:**
- Search bar (prominent, with autocomplete suggestions)
- Category grid/list (all vendor categories with icons)
- Featured vendors carousel/grid
- Filter sidebar:
  - Category (multi-select)
  - Location (city/radius selector)
  - Price range (slider)
  - Rating (star filter)
  - Availability (date picker)
  - Features/amenities (checkboxes)
- Sort dropdown: relevance, rating, price (low/high), distance
- Vendor result cards showing: business name, category, thumbnail, rating, review count, price range, location, "Featured" badge
- Pagination or infinite scroll
- Map view toggle (show vendors on map)
- Empty state if no results with suggestions
**API Calls:**
- `GET /api/vendors` with search/string (table assignment)",
      "invitationSent": "boolean",
      "invitationSentAt": "timestamp",
      "rsvpAt": "timestamp",
      "createdAt": "timestamp"
    }
  ],
  "pagination": {
    "page": "number",
    "limit": "number",
    "total": "number",
    "totalPages": "number"
  },
  "summary": {
    "totalGuests": "number",
    "rsvpYes": "number",
    "rsvpNo": "number",
    "rsvpPending": "number",
    "totalAttending": "number (including plus ones)"
  }
}
```
**Authorization:** Only event creator
**Errors:** 401, 403, 404

---

#### POST /api/events/:eventId/guests
**Purpose:** Add single guest to event
**Headers:** `Authorization: Bearer {token}`
**Request Body:**
```json
{
  "firstName": "string (required)",
  "lastName": "string (required)",
  "email": "string (optional, valid email)",
  "phone": "string (optional)",
  "segment": "string (optional, e.g., 'family', 'friends')",
  "plusOnes": "number (optional, default: 0)",
  "dietaryRestrictions": "string (optional)",
  "notes": "string (optional, max 500 chars)",
  "sendInvitation": "boolean (optional, default: false)"
}
```
**Response (201):**
```json
{
  "guestId": "string",
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "rsvpStatus": "string (default: 'pending')",
  "plusOnes": "number",
  "segment": "string",
  "dietaryRestrictions": "string",
  "notes": "string",
  "invitationSent": "boolean",
  "createdAt": "timestamp"
}
```
**Validations:**
- Email must be unique within event (if provided)
- Plus ones must be non-negative
**Actions:**
- If sendInvitation is true, send invitation email
- Update event guest count
**Errors:** 400 (validation), 401, 403, 409 (duplicate email)

---

#### POST /api/events/:eventId/guests/bulk
**Purpose:** Import multiple guests via CSV
**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`
**Request Body:** Form data with `file` (CSV file)
**CSV Format:**
```csv
firstName,lastName,email,phone,segment,plusOnes,dietaryRestrictions,notes
John,Doe,john@example.com,1234567890,family,1,vegetarian,Sits with bride's family
```
**Response (201):**
```json
{
  "imported": "number (successfully imported)",
  "failed": "number (failed to import)",
  "total": "number",
  "errors": [
    {
      "row": "number",
      "email": "string",
      "reason": "string"
    }
  ],
  "guests": [
    {
      "guestId": "string",
      "firstName": "string",
      "lastName": "string",
      "email": "string"
    }
  ]
}
```
**Validations:**
- CSV must have required headers
- Email validation per row
- Skip duplicate emails
- Max 1000 guests per upload
**Errors:** 400 (invalid CSV format), 413 (file too large)

---

#### GET /api/events/:eventId/guests/export
**Purpose:** Export guest list as CSV
**Headers:** `Authorization: Bearer {token}`
**Query Params:**
- `format` (enum: 'csv', 'xlsx', default: 'csv')
- `rsvpStatus` (enum: filter by status)
- `includeNotes` (boolean, default: true)
**Response (200):**
- Content-Type: text/csv or application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
- Content-Disposition: attachment; filename="event-guests-{eventId}.csv"
**CSV Columns:**
- firstName, lastName, email, phone, rsvpStatus, plusOnes, segment, dietaryRestrictions, table, notes
**Errors:** 401, 403, 404

---

#### PUT /api/events/:eventId/guests/:guestId
**Purpose:** Update guest information
**Headers:** `Authorization: Bearer {token}`s
**Request Body:** Same as POST (all fields optional)
**Response (200):**
```json
{
  "guestId": "string",
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "rsvpStatus": "string",
  "plusOnes": "number",
  "segment": "string",
  "dietaryRestrictions": "string",
  "notes": "string",
  "table": "




