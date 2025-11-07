# Analytics Setup

This document describes the centralized Google Analytics implementation for the FindSurrogate frontend.

## Overview

Google Analytics is now implemented centrally in the root layout (`app/layout.tsx`) instead of being duplicated across individual pages. This approach provides several benefits:

- **Single source of truth**: All analytics configuration is centralized
- **Eliminates duplication**: No more repeated code across pages
- **Easier maintenance**: Update tracking ID or configuration in one place
- **Better performance**: Scripts load once and track all pages automatically
- **Consistent tracking**: All pages get the same tracking implementation

## Architecture

### Components

1. **`GoogleAnalytics`** (`components/common/GoogleAnalytics.tsx`)
   - Main component that loads Google Analytics scripts
   - Uses `usePageTracking` hook for automatic page view tracking
   - Configurable via centralized configuration

2. **`usePageTracking`** (`hooks/usePageTracking.ts`)
   - Custom hook that tracks page views automatically
   - Integrates with Next.js router for SPA navigation
   - Sends page view data to Google Analytics

### Configuration

- **`config/analytics.ts`**: Centralized configuration file
  - Contains Google Analytics Measurement ID
  - Easy to update for different environments (dev/staging/prod)

## Usage

### Adding to a New Page

No action required! Google Analytics automatically tracks all pages when included in the root layout.

### Custom Events

To track custom events, use the global `gtag` function:

```typescript
// Track a button click
window.gtag('event', 'button_click', {
  event_category: 'engagement',
  event_label: 'signup_button'
});

// Track form submissions
window.gtag('event', 'form_submit', {
  event_category: 'engagement',
  event_label: 'contact_form'
});
```

### Environment-Specific Configuration

Update the `config/analytics.ts` file for different environments:

```typescript
export const ANALYTICS_CONFIG = {
  GOOGLE_ANALYTICS_ID: process.env.NODE_ENV === 'production' 
    ? "G-T7H2SN04EE" 
    : "G-DEVELOPMENT-ID",
} as const;
```

## Migration from Old Implementation

The following pages had duplicate Google Analytics code that has been removed:

- `app/surrogates/page.tsx`
- `app/parents/page.tsx`
- `app/agencies/page.tsx`
- `app/(home)/page.tsx`

All analytics tracking now happens automatically through the root layout.

## Best Practices

1. **Never add Google Analytics to individual pages** - it's already handled centrally
2. **Use the configuration file** for any analytics-related settings
3. **Track custom events** using the global `gtag` function
4. **Test in development** to ensure events are firing correctly
5. **Monitor analytics data** to verify tracking is working as expected

## Troubleshooting

### Analytics Not Loading

1. Check that `GoogleAnalytics` component is included in `app/layout.tsx`
2. Verify the Measurement ID in `config/analytics.ts`
3. Check browser console for any JavaScript errors

### Page Views Not Tracking

1. Ensure `usePageTracking` hook is working correctly
2. Check that Next.js router navigation is functioning
3. Verify Google Analytics is receiving data in the GA dashboard

### Custom Events Not Working

1. Confirm `window.gtag` is available (wait for scripts to load)
2. Check event parameters match Google Analytics requirements
3. Verify events appear in GA real-time reports
