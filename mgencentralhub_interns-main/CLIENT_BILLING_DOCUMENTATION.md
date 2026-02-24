# Client Profile Billing Section Documentation

This document details the implementation of the **Billing Section** within the Client Profile page, allowing users to manage their saved shipping and payment information directly.

## Overview
The Billing Section is a sub-tab within the Account Settings page of the Client Portal. It provides a centralized hub for managing persistent data used during the checkout process.

## Changes and Features

### 1. Persistent Data Management (CRUD)
- **Shipping Addresses**:
    - **List**: Fetches and displays all saved addresses for the authenticated client.
    - **Add/Edit**: Interactive dialog for entering/updating full address details (Name, Company, Street, City, State, ZIP, Country, Phone, Email).
    - **Default Status**: Ability to set an address as the primary (default) delivery location.
    - **Delete**: Quick removal of old or unused addresses via hover-action buttons.
- **Payment Methods**:
    - **List**: Displays saved credit/debit cards and bank transfer details.
    - **Security**: Masks sensitive card numbers, showing only the brand (Visa/Mastercard) and the last 4 digits.
    - **Add**: Secure dialog for storing new payment methods with CVC/expiry validation placeholders.
    - **Delete**: Ability to remove saved cards securely.

### 2. UI/UX Enhancements
- **Tab Integration**: Unified the Billing section into the existing Account Settings tabs for a cohesive user experience.
- **Micro-interactions**:
    - **Hover Actions**: Edit and Delete icons appear only when hovering over an address or payment card, maintaining a clean interface.
    - **Loading States**: Integrated `Loader2` spinners for real-time API feedback.
    - **Success Feedback**: Immediate visual confirmation ("Address updated successfully!") upon saving changes.
- **Mobile Responsive**: Fully adaptive grid layout for both desktop and mobile viewports.

### 3. Technical Implementation
- **Frontend**: Next.js (React), Lucide-React icons, Shadcn UI (Dialog, Card, Button, Input, Tabs).
- **Backend Integration**: 
    - `GET /marketplace/saved-addresses/`: Fetching list.
    - `POST /marketplace/saved-addresses/create/`: Adding new.
    - `PATCH /marketplace/saved-addresses/{id}/`: Updating existing.
    - `DELETE /marketplace/saved-addresses/{id}/delete/`: Removing record.
    - (Same patterns applied for `/marketplace/saved-payments/`)
- **Jerwin Code Markers**: Key sections in `src/app/client/profile/page.tsx` are marked with `// jerwin code:` comments for easy identification and future maintenance.

## Security
- All operations are protected by `MultiUserJWTAuthentication` and `IsClient` permissions.
- Sensitive payment data (full card number, CVV) is **never** stored in the database or displayed back to the user after initial entry.

---
*Created as part of the Checkout Persistence & Billing Management feature set.*
