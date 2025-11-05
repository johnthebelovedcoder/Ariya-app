  Complete Ariya Backend API Endpoints

  1. Health Check
   - GET /api/health - Health check endpoint to verify system status

  2. API Documentation
   - GET /api/docs - Swagger API documentation

  3. Authentication & User Management (/api/v1/auth)
   - POST /api/v1/auth/login - User login
   - POST /api/v1/auth/register - User registration
   - POST /api/v1/auth/logout - User logout
   - POST /api/v1/auth/forgot-password - Request password reset
   - POST /api/v1/auth/reset-password - Reset password
   - POST /api/v1/auth/refresh-token - Refresh authentication token
   - POST /api/v1/auth/verify-email - Verify email

  4. User Management (/api/v1/users)
   - GET /api/v1/users - Get all users (Admin only) with pagination
   - POST /api/v1/users - Create a new user
   - GET /api/v1/users/:id - Get a specific user
   - PUT /api/v1/users/:id - Update a specific user
   - DELETE /api/v1/users/:id - Delete a specific user
   - PUT /api/v1/users/:id/avatar - Update user avatar
   - GET /api/v1/users/:id/notifications - Get user notifications
   - GET /api/v1/user/preferences - Get user preferences
   - PUT /api/v1/user/preferences - Update user preferences

  5. Event Management (/api/v1/events)
   - GET /api/v1/events - Get all events with pagination and filters
   - POST /api/v1/events - Create a new event
   - GET /api/v1/events/:id - Get a specific event
   - PUT /api/v1/events/:id - Update a specific event
   - DELETE /api/v1/events/:id - Delete a specific event
   - GET /api/v1/events/:id/budget - Get event budget
   - PUT /api/v1/events/:id/budget - Update event budget
   - GET /api/v1/events/:id/guests - Get event guests
   - POST /api/v1/events/:id/guests - Add event guest
   - GET /api/v1/events/:id/tasks - Get event tasks
   - POST /api/v1/events/:id/tasks - Create event task

  6. Vendor & Venue Discovery (/api/v1/vendors)
   - GET /api/v1/vendors - Get all vendors with pagination and filters
   - POST /api/v1/vendors - Create a new vendor
   - GET /api/v1/vendors/:id - Get a specific vendor
   - GET /api/v1/vendors/:id/reviews - Get vendor reviews
   - POST /api/v1/vendors/:id/reviews - Submit vendor review
   - PUT /api/v1/vendors/me/availability - Update current vendor's availability
   - GET /api/v1/vendors/:id/availability - Get vendor availability
   - POST /api/v1/vendors/bulk-availability - Bulk availability update

  7. Inquiry, Quotes & Bookings (/api/v1/bookings)
   - GET /api/v1/bookings - Get bookings with pagination
   - POST /api/v1/bookings - Create a new booking
   - GET /api/v1/bookings/:id - Get a specific booking
   - PUT /api/v1/bookings/:id - Update a specific booking
   - DELETE /api/v1/bookings/:id - Delete a specific booking
   - POST /api/v1/bookings/:id/cancel - Cancel a booking

  8. Payment System (/api/v1/payments)
   - POST /api/v1/payments/initialize - Initialize payment
   - POST /api/v1/payments/verify - Verify payment
   - GET /api/v1/payments/:id - Get payment by ID
   - POST /api/v1/payments/:id/refund - Process refund
   - GET /api/v1/payments/booking/:bookingId - Get payments for specific booking
   - POST /api/v1/webhooks/paystack - Paystack webhook endpoint

  9. Messaging System (/api/v1/messages)
   - GET /api/v1/messages - Get user messages
   - POST /api/v1/messages - Send a message
   - POST /api/v1/messages/:id/read - Mark message as read
   - GET /api/v1/messages/conversations - Get conversations

  10. Notification System (/api/v1/notifications)
   - POST /api/v1/notifications - Create notification
   - GET /api/v1/notifications - Get user notifications
   - PUT /api/v1/notifications/:id/read - Mark notification as read
   - GET /api/v1/notifications/unread-count - Get unread notification count

  11. Reviews & Ratings (/api/v1/reviews)
   - POST /api/v1/reviews - Submit a review
   - GET /api/v1/reviews - Get reviews
   - GET /api/v1/vendors/:id/reviews - Get vendor reviews
   - POST /api/v1/reviews/:id/response - Vendor response to review
   - POST /api/v1/reviews/:id/helpful - Mark review as helpful

  12. AI Services (/api/v1/ai)
   - POST /api/v1/ai/budget-estimate - AI budget estimation
   - POST /api/v1/ai/event-suggestions - AI event suggestions
   - POST /api/v1/ai/vendor-recommendations - AI vendor recommendations
   - POST /api/v1/ai/budget-optimization - AI budget optimization
   - POST /api/v1/ai/theme-suggestions - AI theme suggestions

  13. Utility & System Services (/api/v1/)
   - POST /api/v1/upload - File upload
   - GET /api/v1/location/countries - Get all countries
   - GET /api/v1/location/states/:countryCode - Get states for a country
   - GET /api/v1/location/cities/:stateCode - Get cities for a state
   - GET /api/v1/currency/rates - Get currency exchange rates
   - POST /api/v1/currency-convert - Convert currency

  14. Event Website & Registry (/api/v1/registry)
   - POST /api/v1/registry - Create event registry
   - GET /api/v1/registry/:id - Get event registry
   - PUT /api/v1/registry/:id - Update event registry
   - POST /api/v1/registry/:id/rsvp - RSVP to event
   - POST /api/v1/registry/:id/gift - Purchase gift from registry
   - GET /api/v1/registry/:id/guests - Get registry guests
   - POST /api/v1/registry/:id/guests - Add guest to registry

  15. Budget & Financial Management (/api/v1/budget)
   - GET /api/v1/budget/categories - Get budget categories
   - POST /api/v1/budget/categories - Create budget category
   - PUT /api/v1/budget/:budgetId/allocate - Allocate budget to category
   - POST /api/v1/budget/:budgetId/expense - Add expense to budget
   - GET /api/v1/budget/:budgetId/expense - Get budget expenses
   - GET /api/v1/budget/:budgetId/summary - Get budget summary

  16. Guest Management (/api/v1/guests)
   - GET /api/v1/guests - Get event guests
   - POST /api/v1/guests - Add guest to event
   - PUT /api/v1/guests/:id - Update guest information
   - DELETE /api/v1/guests/:id - Remove guest from event
   - POST /api/v1/guests/:id/invite - Send invitation to guest
   - POST /api/v1/guests/:id/rsvp - Update guest RSVP status

  17. Task Management (/api/v1/tasks)
   - GET /api/v1/tasks - Get event tasks
   - POST /api/v1/tasks - Create task for event
   - PUT /api/v1/tasks/:id - Update task
   - DELETE /api/v1/tasks/:id - Delete task
   - POST /api/v1/tasks/:id/complete - Mark task as complete
   - GET /api/v1/tasks/:id/assignee - Get task assignee

  18. Seating & Layout Management (/api/v1/seating)
   - GET /api/v1/seating/:eventId - Get seating layout
   - PUT /api/v1/seating/:eventId - Update seating layout
   - POST /api/v1/seating/:eventId/guests - Assign guest to seat
   - POST /api/v1/seating/:eventId/tables - Create/edit tables
   - GET /api/v1/seating/:eventId/guests - Get seating assignments

  19. Admin Management (/api/v1/admin)
   - GET /api/v1/admin/users - Get all users (admin)
   - GET /api/v1/admin/vendors - Get all vendors (admin)
   - GET /api/v1/admin/events - Get all events (admin)
   - PUT /api/v1/admin/users/:id/verify - Verify user (admin)
   - PUT /api/v1/admin/vendors/:id/verify - Verify vendor (admin)
   - POST /api/v1/admin/users/:id/suspend - Suspend user (admin)
   - GET /api/v1/admin/stats - Get platform statistics
   - GET /api/v1/admin/reports - Get reports
   - POST /api/v1/admin/broadcast - Send broadcast to users

  20. Search & Discovery (/api/v1/search)
   - GET /api/v1/search/vendors - Search vendors
   - GET /api/v1/search/events - Search events
   - GET /api/v1/search/categories - Search by category
   - POST /api/v1/search/suggestions - Get search suggestions

  21. Subscription & Monetization (/api/v1/subscriptions)
   - GET /api/v1/subscriptions/plans - Get available plans
   - POST /api/v1/subscriptions - Subscribe to plan
   - GET /api/v1/subscriptions/me - Get current subscription
   - PUT /api/v1/subscriptions/me - Update subscription
   - DELETE /api/v1/subscriptions/me - Cancel subscription
   - POST /api/v1/subscriptions/me/payment - Update payment method

  22. Vendor Marketplace (/api/v1/marketplace)
   - GET /api/v1/marketplace/vendors - Get marketplace vendors
   - GET /api/v1/marketplace/categories - Get vendor categories
   - GET /api/v1/marketplace/featured - Get featured vendors
   - GET /api/v1/marketplace/popular - Get popular vendors
   - POST /api/v1/marketplace/purchase - Purchase marketplace feature

  23. Event Website (/api/v1/event-website)
   - POST /api/v1/event-website - Create event website
   - GET /api/v1/event-website/:id - Get event website
   - PUT /api/v1/event-website/:id - Update event website
   - DELETE /api/v1/event-website/:id - Delete event website
   - POST /api/v1/event-website/:id/domain - Set custom domain
   - POST /api/v1/event-website/:id/template - Apply template

  24. Insights & Analytics (/api/v1/analytics)
   - GET /api/v1/analytics/dashboard - Get analytics dashboard
   - GET /api/v1/analytics/events - Get event analytics
   - GET /api/v1/analytics/vendors - Get vendor analytics
   - GET /api/v1/analytics/payments - Get payment analytics
   - GET /api/v1/analytics/users - Get user analytics
   - GET /api/v1/analytics/revenue - Get revenue analytics

  25. Moderation & Reporting (/api/v1/moderation)
   - POST /api/v1/moderation/reports - Submit report
   - GET /api/v1/moderation/reports - Get reports
   - POST /api/v1/moderation/reports/:id/action - Take action on report
   - GET /api/v1/moderation/content/:type/:id - Get content for moderation
   - POST /api/v1/moderation/content/:type/:id/action - Take action on content

  26. File & Media Management (/api/v1/files)
   - POST /api/v1/files/upload - Upload file
   - GET /api/v1/files/:id - Get file
   - DELETE /api/v1/files/:id - Delete file
   - GET /api/v1/files/:id/download - Download file
   - POST /api/v1/files/:id/share - Generate share link

  27. Calendar & Scheduling (/api/v1/calendar)
   - GET /api/v1/calendar/:id - Get calendar
   - POST /api/v1/calendar/events - Create calendar event
   - GET /api/v1/calendar/events - Get calendar events
   - PUT /api/v1/calendar/events/:id - Update calendar event
   - DELETE /api/v1/calendar/events/:id - Delete calendar event

  28. Integration APIs (/api/v1/integrations)
   - GET /api/v1/integrations - Get available integrations
   - POST /api/v1/integrations/:type/connect - Connect integration
   - DELETE /api/v1/integrations/:type/disconnect - Disconnect integration
   - GET /api/v1/integrations/:type/status - Get integration status

  29. Webhook Management (/api/v1/webhooks)
   - GET /api/v1/webhooks - Get webhooks
   - POST /api/v1/webhooks - Create webhook
   - PUT /api/v1/webhooks/:id - Update webhook
   - DELETE /api/v1/webhooks/:id - Delete webhook

  30. System Configuration (/api/v1/config)
   - GET /api/v1/config - Get system configuration
   - POST /api/v1/config - Update system configuration
   - GET /api/v1/config/regions - Get regions configuration
   - GET /api/v1/config/currencies - Get currencies configuration