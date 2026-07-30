# Cargo Auctions SPA

Single Page Application for managing cargo auctions with filtering, pagination, and bet placement functionality.

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TanStack Router** - Routing
- **TanStack Query** - Data fetching and caching
- **React Hook Form + Zod** - Form validation
- **MSW** - API mocking
- **Feature-Sliced Design** - Architecture
- **Sonner** - Toast notifications
- **date-fns** - Date formatting

## Project Structure

```
src/
├── app/                  # App layer (providers, routing, styles)
│   ├── routes/          # TanStack Router routes
│   ├── styles/          # Global styles
│   └── providers.tsx    # App providers
├── pages/               # Pages layer
│   ├── auctions-list/   # Auction list page
│   ├── auction-detail/  # Auction detail page
│   ├── auction-bets/    # Bets list page
│   └── auction-bet/     # Bet placement page
├── entities/            # Business entities
│   └── auction/         # Auction-related components
├── shared/              # Shared code
│   └── api/             # API client, types, MSW
└── main.tsx            # Entry point
```

## Setup

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Generate TanStack Router route tree:
```bash
npm run gen:route
```

### Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Features

### Auction List Page (`/`)
- View paginated list of auctions
- Filter by:
  - Cargo number
  - Auction type (Request, Up, Down, FixPrice)
  - Trading status
  - Load/unload cities
  - Price range
  - Date range
  - Available auctions only
  - My bets only
- Sort and paginate results
- Skeleton loading state
- Empty state handling
- Error state with retry

### Auction Detail Page (`/auctions/:uuid`)
- View detailed auction information:
  - Organizer details
  - Trading parameters
  - Route information
  - Cargo details
  - Vehicle requirements
  - Payment conditions
  - Price information
  - Your bet status
- Navigation to bets list and bet placement
- Skeleton loading state
- Error state handling

### Bets List Page (`/auctions/:uuid/bets`)
- View all bets for an auction
- See bet ranking (1st, 2nd, 3rd, etc.)
- View bet details:
  - Transporter information
  - Price with/without VAT
  - Bet date
  - Bet status
- Winner highlighting
- Pagination support

### Bet Placement Page (`/auctions/:uuid/bet`)
- Place new bets with validation
- Real-time price suggestions
- Validation rules:
  - Price must be greater than 0
  - Price must be within min/max range
  - Price must be divisible by step
  - Price must be an integer
- Form validation with Zod
- Toast notifications for success/error
- Price information display

## API Mocking

The application uses MSW (Mock Service Worker) to mock API responses. The mock data is stored in `src/shared/api/msw/store.ts` and handlers are defined in `src/shared/api/msw/handlers.ts`.

### Mock Endpoints

- `POST /api/v1/auctions/list` - Get paginated auction list with filters
- `GET /api/v1/auctions/:uuid` - Get auction details
- `GET /api/v1/auctions/:uuid/bets` - Get bets for an auction
- `POST /api/v1/auctions/:uuid/bets` - Place a new bet

### Mock Data

The store is initialized with 3 mock auctions and sample bets. The mock data is stateful - placing bets updates the auction price and adds to the bets list.

## Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm test -- --watch
```

Run tests with coverage:
```bash
npm test -- --coverage
```

## Linting

Run ESLint:
```bash
npm run lint
```

## Architecture

### Feature-Sliced Design

The project follows Feature-Sliced Design principles:

- **app** - Application-level code (routing, providers, global styles)
- **pages** - Page components that combine entities and features
- **entities** - Business entities (auction, bet, etc.)
- **shared** - Reusable code (API client, types, utilities)
- **widgets** - Composed UI components (not currently used)
- **features** - Business features (not currently used)

### Type Safety

All API types are manually generated from the OpenAPI schema in `src/shared/api/schema.ts` to ensure strict type safety and contract adherence.

### State Management

- **Server State**: TanStack Query for API data
- **Form State**: React Hook Form for form handling
- **Mock State**: MSW store for API mocking
- **UI State**: Component state (can be extended with Zustand if needed)

## OpenAPI Contract

The application strictly follows the OpenAPI schema defined in `openapi.auctions.v0.json`. All API requests and responses match the schema definitions including:
- Request/response structures
- Enum values
- Nullable fields
- Error responses
- Validation rules

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Private
