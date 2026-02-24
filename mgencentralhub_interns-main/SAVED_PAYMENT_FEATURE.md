# Documentation: Saved Payment Methods Feature
**Author:** jerwin code
**Date:** January 21, 2026

## Overview
Implemented a "Saved Payment Method" feature that allows registered clients to save card snapshots (brand, last 4 digits, and expiry) for faster future checkouts. This fulfills the requirement to extend the system to support preferred payment methods.

## 1. Backend Implementation (Django)

### Database Model
*   **Model:** `SavedPaymentMethod` (in `marketplace/models.py`)
*   **Fields:**
    *   `client`: ForeignKey to the `Client` model.
    *   `payment_type`: Choices are `card` or `bank_transfer`.
    *   **Card Snapshots (Security Focus):**
        *   `brand`: e.g., "Visa", "Mastercard".
        *   `last_4`: Only the last 4 digits of the card.
        *   `expiry_month` / `expiry_year`: For validation snapshots.
    *   `provider_name`: Used for bank transfers or other provider details.
    *   `is_default`: Boolean flag for the preferred payment method.
    *   `created_at`, `updated_at`: Metadata timestamps.
*   **Security Policy:** The full card number and CVV are **NEVER** stored in the database.

### API Endpoints (in `marketplace/api/urls.py`)
*   `GET /api/marketplace/saved-payments/`: List saved methods for the client.
*   `POST /api/marketplace/saved-payments/create/`: Save a new payment snapshot.
*   `PATCH /api/marketplace/saved-payments/<id>/`: Update a payment method (e.g., set as default).
*   `DELETE /api/marketplace/saved-payments/<id>/delete/`: Remove a saved method.

## 2. Frontend Implementation (Next.js)

### Features Added to Checkout Page
*   **Saved Cards Selection**: In the Payment step, users see a list of their saved cards with brand icons and last 4 digits.
*   **Management Actions**:
    *   **Select**: Clicking a saved card highlights it and uses it for the order.
    *   **Delete**: Hovering over a card shows a trash icon to remove the method.
*   **Auto-Save on Checkout**:
    *   A "Save this payment method for future orders" checkbox was added to the new card form.
    *   If checked, the card snapshot is automatically sent to the backend upon successful order placement.
*   **Toggle "Use New Card"**: If a saved card is selected, the "Add New" form is dimmed but can be re-enabled by clicking "Use new card instead".

### UI/UX Refinements
*   **Visual Feedback**: Active payment methods are highlighted with blue borders and background.
*   **Theme Consistency**: Fully compatible with Dark Mode with optimized hover and selection states.
*   **Process flow**: Selection logic prevents users from accidentally entering new card data while a saved card is active.

---
*Note: All related code in the backend and frontend is marked with `jerwin code:`.*
