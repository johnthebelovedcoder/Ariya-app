// This file has been moved to role-permission.entity.ts
// Keeping this file for backward compatibility if needed elsewhere
export enum Permission {
  // User permissions
  USER_READ = 'user:read',
  USER_UPDATE = 'user:update',
  USER_DELETE = 'user:delete',
  
  // Event permissions
  EVENT_CREATE = 'event:create',
  EVENT_READ = 'event:read',
  EVENT_UPDATE = 'event:update',
  EVENT_DELETE = 'event:delete',
  
  // Booking permissions
  BOOKING_CREATE = 'booking:create',
  BOOKING_READ = 'booking:read',
  BOOKING_UPDATE = 'booking:update',
  BOOKING_DELETE = 'booking:delete',
  
  // Vendor permissions
  VENDOR_CREATE = 'vendor:create',
  VENDOR_READ = 'vendor:read',
  VENDOR_UPDATE = 'vendor:update',
  VENDOR_DELETE = 'vendor:delete',
  
  // Payment permissions
  PAYMENT_PROCESS = 'payment:process',
  PAYMENT_READ = 'payment:read',
  
  // Review permissions
  REVIEW_CREATE = 'review:create',
  REVIEW_READ = 'review:read',
  REVIEW_UPDATE = 'review:update',
  REVIEW_DELETE = 'review:delete',
  
  // Admin permissions
  ADMIN_DASHBOARD = 'admin:dashboard',
  ADMIN_USER_MANAGEMENT = 'admin:user_management',
  ADMIN_VENDOR_MANAGEMENT = 'admin:vendor_management',
  ADMIN_CONTENT_MODERATION = 'admin:content_moderation',
  ADMIN_ANALYTICS = 'admin:analytics',
  
  // Guest permissions (limited)
  GUEST_BROWSE = 'guest:browse',
  GUEST_REGISTER = 'guest:register',
  
  // Notification permissions
  NOTIFICATION_READ = 'notification:read',
  NOTIFICATION_SEND = 'notification:send',
}