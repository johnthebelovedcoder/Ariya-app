# Complete Ariya Backend API Endpoints

## 1. Health Check
- GET /api/health - Health check endpoint to verify system status

## 2. API Documentation
- GET /api/docs - Swagger API documentation

## 3. Authentication & User Management (/api/v1/auth)
- POST /api/v1/auth/login - User login
- POST /api/v1/auth/register - User registration
- POST /api/v1/auth/logout - User logout
- POST /api/v1/auth/forgot-password - Request password reset
- POST /api/v1/auth/reset-password - Reset password
- POST /api/v1/auth/refresh-token - Refresh authentication token
- POST /api/v1/auth/verify-email - Verify email

## 4. User Management (/api/v1/users)
- GET /api/v1/users - Get all users (Admin only) with pagination
- POST /api/v1/users - Create a new user
- GET /api/v1/users/:id - Get a specific user
- PUT /api/v1/users/:id - Update a specific user
- DELETE /api/v1/users/:id - Delete a specific user
- PUT /api/v1/users/:id/avatar - Update user avatar
- GET /api/v1/users/:id/notifications - Get user notifications
- GET /api/v1/users/:id/events - Get events for a specific user
- GET /api/v1/user/preferences - Get user preferences
- PUT /api/v1/user/preferences - Update user preferences
- GET /api/v1/user/profile - Get current user profile
- PUT /api/v1/user/profile - Update current user profile
- PUT /api/v1/user/password - Update user password
- DELETE /api/v1/user - Delete current user account

## 5. Event Management (/api/v1/events)
- GET /api/v1/events - Get all events with pagination and filters
- POST /api/v1/events - Create a new event
- GET /api/v1/events/:id - Get a specific event
- PUT /api/v1/events/:id - Update a specific event
- DELETE /api/v1/events/:id - Delete a specific event
- GET /api/v1/events/:id/budget - Get event budget
- PUT /api/v1/events/:id/budget - Update event budget
- GET /api/v1/events/:id/guests - Get event guests
- POST /api/v1/events/:id/guests - Add event guest
- DELETE /api/v1/events/:id/guests/:guestId - Remove guest from event
- PUT /api/v1/events/:id/guests/:guestId - Update guest details in event
- GET /api/v1/events/:id/tasks - Get event tasks
- POST /api/v1/events/:id/tasks - Create event task
- GET /api/v1/events/:id/categories - Get event categories
- POST /api/v1/events/:id/categories - Add category to event
- DELETE /api/v1/events/:id/categories/:categoryId - Remove category from event
- GET /api/v1/events/:id/media - Get event media/files
- POST /api/v1/events/:id/media - Upload event media
- GET /api/v1/events/:id/inventory - Get event inventory
- POST /api/v1/events/:id/inventory - Add to event inventory
- GET /api/v1/events/:id/statistics - Get event statistics
- GET /api/v1/events/:id/attendance - Get attendance information
- POST /api/v1/events/:id/attendance - Mark attendance

## 6. Vendor & Venue Discovery (/api/v1/vendors)
- GET /api/v1/vendors - Get all vendors with pagination and filters
- POST /api/v1/vendors - Create a new vendor
- GET /api/v1/vendors/:id - Get a specific vendor
- PUT /api/v1/vendors/:id - Update vendor details
- DELETE /api/v1/vendors/:id - Delete vendor
- GET /api/v1/vendors/:id/reviews - Get vendor reviews
- POST /api/v1/vendors/:id/reviews - Submit vendor review
- PUT /api/v1/vendors/me/availability - Update current vendor's availability
- GET /api/v1/vendors/:id/availability - Get vendor availability
- POST /api/v1/vendors/bulk-availability - Bulk availability update
- GET /api/v1/vendors/:id/services - Get vendor services
- POST /api/v1/vendors/:id/services - Add vendor service
- PUT /api/v1/vendors/:id/services/:serviceId - Update vendor service
- DELETE /api/v1/vendors/:id/services/:serviceId - Delete vendor service
- GET /api/v1/vendors/:id/portfolio - Get vendor portfolio
- POST /api/v1/vendors/:id/portfolio - Add to vendor portfolio
- GET /api/v1/vendors/:id/documents - Get vendor documents
- POST /api/v1/vendors/:id/documents - Upload vendor document
- GET /api/v1/vendors/:id/contact - Get vendor contact information
- PUT /api/v1/vendors/:id/contact - Update vendor contact information
- GET /api/v1/vendors/me - Get current vendor profile
- PUT /api/v1/vendors/me - Update current vendor profile

## 7. Inquiry, Quotes & Bookings (/api/v1/bookings)
- GET /api/v1/bookings - Get bookings with pagination
- POST /api/v1/bookings - Create a new booking
- GET /api/v1/bookings/:id - Get a specific booking
- PUT /api/v1/bookings/:id - Update a specific booking
- DELETE /api/v1/bookings/:id - Delete a specific booking
- POST /api/v1/bookings/:id/cancel - Cancel a booking
- GET /api/v1/bookings/user/:userId - Get bookings for specific user
- GET /api/v1/bookings/vendor/:vendorId - Get bookings for specific vendor
- POST /api/v1/bookings/:id/reschedule - Reschedule booking

## 8. Payment System (/api/v1/payments)
- POST /api/v1/payments/initialize - Initialize payment
- POST /api/v1/payments/verify - Verify payment
- GET /api/v1/payments/:id - Get payment by ID
- POST /api/v1/payments/:id/refund - Process refund
- GET /api/v1/payments/booking/:bookingId - Get payments for specific booking
- POST /api/v1/webhooks/paystack - Paystack webhook endpoint
- GET /api/v1/payments/user/:userId - Get payments for specific user
- GET /api/v1/payments/vendor/:vendorId - Get payments for specific vendor
- GET /api/v1/payments - Get all payments (admin)
- POST /api/v1/payments/initiate-refund - Initiate refund process
- GET /api/v1/payments/:id/invoice - Get payment invoice
- POST /api/v1/payments/:id/dispute - File payment dispute

## 9. Messaging System (/api/v1/messages)
- GET /api/v1/messages - Get user messages
- POST /api/v1/messages - Send a message
- POST /api/v1/messages/:id/read - Mark message as read
- GET /api/v1/messages/conversations - Get conversations

## 10. Notification System (/api/v1/notifications)
- POST /api/v1/notifications - Create notification
- GET /api/v1/notifications - Get user notifications
- PUT /api/v1/notifications/:id/read - Mark notification as read
- GET /api/v1/notifications/unread-count - Get unread notification count

## 11. Reviews & Ratings (/api/v1/reviews)
- POST /api/v1/reviews - Submit a review
- GET /api/v1/reviews - Get reviews
- GET /api/v1/vendors/:id/reviews - Get vendor reviews
- POST /api/v1/reviews/:id/response - Vendor response to review
- POST /api/v1/reviews/:id/helpful - Mark review as helpful
- PUT /api/v1/reviews/:id - Update review
- DELETE /api/v1/reviews/:id - Delete review
- GET /api/v1/reviews/user/:userId - Get reviews by specific user
- GET /api/v1/reviews/event/:eventId - Get reviews for specific event
- GET /api/v1/reviews/my-reviews - Get reviews written by current user

## 12. AI Services (/api/v1/ai)
- POST /api/v1/ai/budget-estimate - AI budget estimation
- POST /api/v1/ai/event-suggestions - AI event suggestions
- POST /api/v1/ai/vendor-recommendations - AI vendor recommendations
- POST /api/v1/ai/budget-optimization - AI budget optimization
- POST /api/v1/ai/theme-suggestions - AI theme suggestions

## 13. Utility & System Services (/api/v1/)
- POST /api/v1/upload - File upload
- GET /api/v1/location/countries - Get all countries
- GET /api/v1/location/states/:countryCode - Get states for a country
- GET /api/v1/location/cities/:stateCode - Get cities for a state
- GET /api/v1/currency/rates - Get currency exchange rates
- POST /api/v1/currency-convert - Convert currency

## 14. Event Website & Registry (/api/v1/registry)
- POST /api/v1/registry - Create event registry
- GET /api/v1/registry/:id - Get event registry
- PUT /api/v1/registry/:id - Update event registry
- DELETE /api/v1/registry/:id - Delete registry
- POST /api/v1/registry/:id/rsvp - RSVP to event
- POST /api/v1/registry/:id/gift - Purchase gift from registry
- GET /api/v1/registry/:id/guests - Get registry guests
- POST /api/v1/registry/:id/guests - Add guest to registry
- GET /api/v1/registry/:id/gifts - Get registry gifts
- POST /api/v1/registry/:id/gifts - Add gift to registry
- PUT /api/v1/registry/:id/gifts/:giftId - Update gift
- DELETE /api/v1/registry/:id/gifts/:giftId - Remove gift from registry
- GET /api/v1/registry/:id/invitations - Get registry invitations
- POST /api/v1/registry/:id/invitations - Send registry invitation

## 15. Budget & Financial Management (/api/v1/budget)
- GET /api/v1/budget/categories - Get budget categories
- POST /api/v1/budget/categories - Create budget category
- PUT /api/v1/budget/:budgetId/allocate - Allocate budget to category
- POST /api/v1/budget/:budgetId/expense - Add expense to budget
- GET /api/v1/budget/:budgetId/expense - Get budget expenses
- GET /api/v1/budget/:budgetId/summary - Get budget summary
- GET /api/v1/budget/:id - Get budget by ID
- PUT /api/v1/budget/:id - Update budget
- DELETE /api/v1/budget/:id - Delete budget
- GET /api/v1/budget/:budgetId/categories - Get budget categories
- PUT /api/v1/budget/:budgetId/expense/:expenseId - Update expense
- DELETE /api/v1/budget/:budgetId/expense/:expenseId - Delete expense
- GET /api/v1/budget/:budgetId/categories/:categoryId - Get specific category
- PUT /api/v1/budget/:budgetId/categories/:categoryId - Update category
- DELETE /api/v1/budget/:budgetId/categories/:categoryId - Delete category

## 16. Guest Management (/api/v1/guests)
- GET /api/v1/guests - Get event guests
- POST /api/v1/guests - Add guest to event
- PUT /api/v1/guests/:id - Update guest information
- DELETE /api/v1/guests/:id - Remove guest from event
- POST /api/v1/guests/:id/invite - Send invitation to guest
- POST /api/v1/guests/:id/rsvp - Update guest RSVP status
- GET /api/v1/guests/:id - Get specific guest
- GET /api/v1/guests/:id/events - Get events guest is invited to
- GET /api/v1/guests/:id/invitations - Get guest invitations
- POST /api/v1/guests/bulk - Add multiple guests at once
- DELETE /api/v1/guests/bulk - Remove multiple guests
- GET /api/v1/guests/export - Export guest list
- POST /api/v1/guests/import - Import guest list

## 17. Task Management (/api/v1/tasks)
- GET /api/v1/tasks - Get event tasks
- POST /api/v1/tasks - Create task for event
- PUT /api/v1/tasks/:id - Update task
- DELETE /api/v1/tasks/:id - Delete task
- POST /api/v1/tasks/:id/complete - Mark task as complete
- GET /api/v1/tasks/:id/assignee - Get task assignee
- GET /api/v1/tasks/:id - Get specific task
- GET /api/v1/tasks/:id/subtasks - Get task subtasks
- POST /api/v1/tasks/:id/subtasks - Add subtask
- PUT /api/v1/tasks/:id/subtasks/:subtaskId - Update subtask
- DELETE /api/v1/tasks/:id/subtasks/:subtaskId - Delete subtask
- GET /api/v1/tasks/event/:eventId - Get all tasks for specific event
- POST /api/v1/tasks/:id/assign - Assign task to user
- POST /api/v1/tasks/:id/unassign - Unassign task

## 18. Seating & Layout Management (/api/v1/seating)
- GET /api/v1/seating/:eventId - Get seating layout
- PUT /api/v1/seating/:eventId - Update seating layout
- POST /api/v1/seating/:eventId/guests - Assign guest to seat
- POST /api/v1/seating/:eventId/tables - Create/edit tables
- GET /api/v1/seating/:eventId/guests - Get seating assignments
- POST /api/v1/seating/:eventId/layout - Upload seating layout
- GET /api/v1/seating/:eventId/tables - Get tables information
- PUT /api/v1/seating/:eventId/tables/:tableId - Update table information
- DELETE /api/v1/seating/:eventId/tables/:tableId - Delete table
- GET /api/v1/seating/:eventId/layout - Get seating layout image/config

## 19. Admin Management (/api/v1/admin)
- GET /api/v1/admin/users - Get all users (admin)
- GET /api/v1/admin/vendors - Get all vendors (admin)
- GET /api/v1/admin/events - Get all events (admin)
- PUT /api/v1/admin/users/:id/verify - Verify user (admin)
- PUT /api/v1/admin/vendors/:id/verify - Verify vendor (admin)
- POST /api/v1/admin/users/:id/suspend - Suspend user (admin)
- GET /api/v1/admin/stats - Get platform statistics
- GET /api/v1/admin/reports - Get reports
- POST /api/v1/admin/broadcast - Send broadcast to users
- POST /api/v1/admin/vendors/:id/approve - Approve vendor
- POST /api/v1/admin/vendors/:id/reject - Reject vendor
- GET /api/v1/admin/payments - Get all payments (admin)
- POST /api/v1/admin/payments/:id/approve - Approve payment (admin)
- GET /api/v1/admin/reports/financial - Get financial reports
- GET /api/v1/admin/reports/user-engagement - Get user engagement reports
- GET /api/v1/admin/reports/vendor-performance - Get vendor performance reports
- GET /api/v1/admin/users/:id/activity - Get user activity log
- GET /api/v1/admin/vendors/:id/activity - Get vendor activity log

## 20. Search & Discovery (/api/v1/search)
- GET /api/v1/search/vendors - Search vendors
- GET /api/v1/search/events - Search events
- GET /api/v1/search/categories - Search by category
- POST /api/v1/search/suggestions - Get search suggestions
- GET /api/v1/search/tags - Search by tags
- GET /api/v1/search/price-range - Search by price range
- GET /api/v1/search/rating - Search by rating
- GET /api/v1/search/location - Search by location

## 21. Subscription & Monetization (/api/v1/subscriptions)
- GET /api/v1/subscriptions/plans - Get available plans
- POST /api/v1/subscriptions - Subscribe to plan
- GET /api/v1/subscriptions/me - Get current subscription
- PUT /api/v1/subscriptions/me - Update subscription
- DELETE /api/v1/subscriptions/me - Cancel subscription
- POST /api/v1/subscriptions/me/payment - Update payment method
- GET /api/v1/subscriptions/history - Get subscription history
- POST /api/v1/subscriptions/plans/:planId - Activate specific plan
- GET /api/v1/subscriptions/:id - Get specific subscription
- GET /api/v1/subscriptions/plans/:planId - Get specific plan details
- POST /api/v1/subscriptions/upgrade - Upgrade subscription
- POST /api/v1/subscriptions/downgrade - Downgrade subscription

## 22. Vendor Marketplace (/api/v1/marketplace)
- GET /api/v1/marketplace/vendors - Get marketplace vendors
- GET /api/v1/marketplace/categories - Get vendor categories
- GET /api/v1/marketplace/featured - Get featured vendors
- GET /api/v1/marketplace/popular - Get popular vendors
- POST /api/v1/marketplace/purchase - Purchase marketplace feature

## 23. Event Website (/api/v1/event-website)
- POST /api/v1/event-website - Create event website
- GET /api/v1/event-website/:id - Get event website
- PUT /api/v1/event-website/:id - Update event website
- DELETE /api/v1/event-website/:id - Delete event website
- POST /api/v1/event-website/:id/domain - Set custom domain
- POST /api/v1/event-website/:id/template - Apply template
- GET /api/v1/event-website/:id/pages - Get website pages
- POST /api/v1/event-website/:id/pages - Create website page
- PUT /api/v1/event-website/:id/pages/:pageId - Update website page
- DELETE /api/v1/event-website/:id/pages/:pageId - Delete website page
- GET /api/v1/event-website/:id/themes - Get available themes
- GET /api/v1/event-website/:id/analytics - Get website analytics

## 24. Insights & Analytics (/api/v1/analytics)
- GET /api/v1/analytics/dashboard - Get analytics dashboard
- GET /api/v1/analytics/events - Get event analytics
- GET /api/v1/analytics/vendors - Get vendor analytics
- GET /api/v1/analytics/payments - Get payment analytics
- GET /api/v1/analytics/users - Get user analytics
- GET /api/v1/analytics/revenue - Get revenue analytics
- GET /api/v1/analytics/users/growth - Get user growth analytics
- GET /api/v1/analytics/events/trends - Get event trends
- GET /api/v1/analytics/financial - Get financial analytics
- GET /api/v1/analytics/performance - Get platform performance analytics
- GET /api/v1/analytics/export - Export analytics data

## 25. Moderation & Reporting (/api/v1/moderation)
- POST /api/v1/moderation/reports - Submit report
- GET /api/v1/moderation/reports - Get reports
- POST /api/v1/moderation/reports/:id/action - Take action on report
- GET /api/v1/moderation/content/:type/:id - Get content for moderation
- POST /api/v1/moderation/content/:type/:id/action - Take action on content
- GET /api/v1/moderation/reports/:id - Get specific report
- PUT /api/v1/moderation/reports/:id - Update report status
- GET /api/v1/moderation/reports/types - Get report types
- GET /api/v1/moderation/reports/escalated - Get escalated reports
- POST /api/v1/moderation/reports/:id/escalate - Escalate report
- POST /api/v1/moderation/reports/:id/close - Close report

## 26. File & Media Management (/api/v1/files)
- POST /api/v1/files/upload - Upload file
- GET /api/v1/files/:id - Get file
- DELETE /api/v1/files/:id - Delete file
- GET /api/v1/files/:id/download - Download file
- POST /api/v1/files/:id/share - Generate share link

## 27. Calendar & Scheduling (/api/v1/calendar)
- GET /api/v1/calendar/:id - Get calendar
- POST /api/v1/calendar/events - Create calendar event
- GET /api/v1/calendar/events - Get calendar events
- PUT /api/v1/calendar/events/:id - Update calendar event
- DELETE /api/v1/calendar/events/:id - Delete calendar event
- POST /api/v1/calendar/:id/sync - Sync calendar with external service
- GET /api/v1/calendar/:id/export - Export calendar
- POST /api/v1/calendar/:id/import - Import calendar events
- POST /api/v1/calendar/availability - Set availability times
- GET /api/v1/calendar/availability - Get availability times
- GET /api/v1/calendar/:id/reminders - Get calendar reminders

## 28. Integration APIs (/api/v1/integrations)
- GET /api/v1/integrations - Get available integrations
- POST /api/v1/integrations/:type/connect - Connect integration
- DELETE /api/v1/integrations/:type/disconnect - Disconnect integration
- GET /api/v1/integrations/:type/status - Get integration status
- GET /api/v1/integrations/:type - Get specific integration details
- PUT /api/v1/integrations/:type - Update integration settings
- GET /api/v1/integrations/:type/data - Get data from integration
- POST /api/v1/integrations/:type/webhook - Handle integration webhook

## 29. Webhook Management (/api/v1/webhooks)
- GET /api/v1/webhooks - Get webhooks
- POST /api/v1/webhooks - Create webhook
- PUT /api/v1/webhooks/:id - Update webhook
- DELETE /api/v1/webhooks/:id - Delete webhook
- POST /api/v1/webhooks/:id/test - Test webhook
- GET /api/v1/webhooks/history - Get webhook history
- POST /api/v1/webhooks/history/:id/resend - Resend webhook

## 30. System Configuration (/api/v1/config)
- GET /api/v1/config - Get system configuration
- POST /api/v1/config - Update system configuration
- GET /api/v1/config/regions - Get regions configuration
- GET /api/v1/config/currencies - Get currencies configuration