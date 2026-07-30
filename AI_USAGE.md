# AI Usage Documentation

This document describes how AI was used in the development of the Cargo Auctions SPA project.

## Project Overview

The Cargo Auctions SPA is a Single Page Application built with React, TypeScript, Vite, TanStack Router, TanStack Query, React Hook Form with Zod, MSW for mocking, and Feature-Sliced Design architecture.

## AI-Assisted Development

### Initial Project Setup

AI was used to:
- Create the project structure following Feature-Sliced Design principles
- Set up Vite + React + TypeScript configuration
- Configure path aliases in `tsconfig.json` and `vite.config.ts`
- Create `package.json` with all required dependencies
- Set up ESLint configuration

### TypeScript Type Generation

AI manually converted the OpenAPI schema (`openapi.auctions.v0.json`) to TypeScript types in `src/shared/api/schema.ts`. This was done instead of using automated tools to ensure:
- Strict type safety matching the schema exactly
- Proper handling of nullable fields
- Correct enum definitions
- All request/response structures from the OpenAPI spec

### API Client Implementation

AI created a typed API client in `src/shared/api/client.ts` that:
- Wraps fetch with proper error handling
- Provides typed methods for each endpoint
- Matches the OpenAPI contract exactly
- Handles JSON serialization/deserialization

### MSW Mocking Setup

AI implemented comprehensive MSW mocking:

**Store (`src/shared/api/msw/store.ts`)**:
- Created an in-memory store for auctions and bets
- Initialized with 3 mock auctions with realistic data
- Added sample bets for testing
- Provided helper functions for state updates

**Handlers (`src/shared/api/msw/handlers.ts`)**:
- Implemented handlers for all 4 API endpoints
- Added filtering logic for the auctions list endpoint
- Implemented validation for bet placement (min/max/step validation)
- Returns proper error responses matching the OpenAPI schema
- Updates store state on mutations (placing bets updates auction price and adds to bets list)

**Browser Setup (`src/shared/api/msw/browser.ts`)**:
- Configured MSW for browser environment
- Exports worker for initialization in development

### Component Implementation

AI created all page and entity components:

**Pages**:
- `auction-list.component.tsx` - List with filters, pagination, skeleton/empty/error states
- `auction-detail.component.tsx` - Detailed auction view with all information sections
- `auction-bets.component.tsx` - Bets list table with ranking and status
- `auction-bet.component.tsx` - Bet placement form with React Hook Form + Zod validation

**Entities**:
- `auction-card.component.tsx` - Card component for auction list
- `auction-filters.component.tsx` - Filter form with all filter options
- `auction-list-skeleton.component.tsx` - Skeleton loading state

### Routing Setup

AI configured TanStack Router:
- Created root route with layout and Toaster
- Set up file-based routes for all pages
- Used proper TypeScript types for route parameters

### Form Validation

AI implemented form validation using:
- React Hook Form for form state management
- Zod for schema validation
- `@hookform/resolvers/zod` for integration
- Validation rules matching the OpenAPI schema constraints

### UI/UX Decisions

AI made the following UI/UX decisions:
- Used Tailwind-like utility classes in inline styles (for simplicity without Tailwind setup)
- Implemented skeleton loading states for better perceived performance
- Added empty states with helpful messages
- Error states with retry functionality
- Toast notifications for user feedback
- Responsive grid layouts for auction cards
- Color-coded status badges for visual clarity
- Date formatting with Russian locale using date-fns

### Architecture Decisions

AI followed Feature-Sliced Design:
- `app/` - Application-level code (routing, providers, styles)
- `pages/` - Page components
- `entities/` - Business entity components
- `shared/` - Shared utilities (API, types)
- Component files named with `*.component.tsx` suffix as requested

### Code Quality

AI ensured:
- TypeScript strict mode enabled
- Proper type annotations throughout
- Error handling in all async operations
- Null safety checks
- Consistent code style
- Russian language in UI text as per OpenAPI schema

### Documentation

AI created:
- `README.md` with comprehensive setup, development, and feature documentation
- This `AI_USAGE.md` documenting AI-assisted development

## Decisions Made by AI

1. **Manual Type Generation**: Chose to manually convert OpenAPI to TypeScript types instead of using automated tools for better control and accuracy.

2. **Stateful MSW Store**: Implemented an in-memory store for MSW to maintain state across requests, allowing bet placement to actually update auction data.

3. **Inline Styling**: Used inline CSS classes instead of setting up Tailwind CSS to keep the project simpler and reduce dependencies, while still maintaining a clean UI.

4. **No Zustand for UI State**: Kept UI state in component state since the application doesn't have complex global UI state needs. Zustand is included in dependencies but not currently used.

5. **Russian Locale**: Used Russian locale for date formatting and UI text to match the OpenAPI schema's Russian language content.

6. **File Naming**: Used `*.component.tsx` suffix for React components as requested by the user.

## Limitations

- No backend implementation (as per requirements)
- MSW mocks are in-memory (data resets on page refresh)
- No actual authentication/authorization
- No real-time updates
- No persistence layer

## Future Enhancements (Not Implemented)

The following could be added in the future:
- Real API integration
- Persistent storage (localStorage for filters)
- WebSocket for real-time bid updates
- More comprehensive error handling
- E2E tests with Playwright
- Component library (shadcn/ui) for better UI components
- Zustand for global UI state if needed
- URL search params sync for filters
- Prefetching on hover/intent for detail pages
