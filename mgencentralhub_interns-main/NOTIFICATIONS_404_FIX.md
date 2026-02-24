# Notifications Page 404 Fix

## Issue
Clicking the logo in the navbar from the notifications page led to a 404 | Page Not Found error.

## Root Cause
The notifications page was located at `/notifications` (without a role parameter), but the navbar logo link was trying to navigate to `/{role}`. Since the notifications page wasn't under a role-specific route, the `role` parameter was undefined, causing the navigation to fail.

## Solution
Restructured the notifications page to follow the same pattern as other role-specific pages (like profile):

### Changes Made:

1. **Created role-specific notification pages** under each role directory:
   - `src/app/admin/notifications/page.tsx`
   - `src/app/employee/notifications/page.tsx`
   - `src/app/hr_employee/notifications/page.tsx`
   - `src/app/it_employee/notifications/page.tsx`

2. **Created a shared NotificationsPage component**:
   - Moved the main notifications logic to `components/notifications/NotificationsPage.tsx`
   - Modified it to accept `role` as a direct prop instead of extracting from route params
   - Each role-specific page now imports and wraps this shared component with the appropriate role

3. **Fixed the NotificationPanel "View All" link**:
   - Changed from `href="/notifications"` to `href={`/${role}/notifications`}`
   - This ensures the link includes the role parameter

4. **Removed the old notifications directory**:
   - Deleted `src/app/notifications/` as it's no longer needed

## How It Works Now:
- When a user clicks "View All" in the notification dropdown, they navigate to `/{role}/notifications` (e.g., `/admin/notifications`)
- The role-specific page renders the shared `NotificationsPage` component with the correct role
- When clicking the logo in the navbar, it correctly navigates to `/{role}` (e.g., `/admin`)
- No more 404 errors!

## Testing:
1. Navigate to any role's dashboard (e.g., `/admin`)
2. Click the notification bell icon
3. Click "View All" in the notification panel
4. Verify you're on the notifications page (e.g., `/admin/notifications`)
5. Click the logo in the navbar
6. Verify you're back on the dashboard (e.g., `/admin`) without any 404 errors

## Files Modified:
- `components/NotificationPanel.tsx` - Updated "View All" link
- Created `components/notifications/NotificationsPage.tsx` - Shared component
- Created `src/app/admin/notifications/page.tsx`
- Created `src/app/employee/notifications/page.tsx`
- Created `src/app/hr_employee/notifications/page.tsx`
- Created `src/app/it_employee/notifications/page.tsx`
- Deleted `src/app/notifications/` directory
