# ViajesAI User Flow Guide

## Application Architecture

```
Landing Page (page.tsx)
  ├─ Navbar
  │  ├─ "Inicio" → Landing
  │  ├─ "Planificar" → Trip Wizard
  │  ├─ "Viaje sorpresa" → Surprise Trip [NEW]
  │  └─ "Crear mi viaje ✨" → Trip Wizard
  │
  └─ Hero + Feature Sections
     ├─ Planificar seccion
     └─ Viaje Sorpresa section [NEW]
```

## Feature Flows

### Traditional Trip Planning Flow
```
1. Landing Page
2. Click "Crear mi viaje" → Trip Wizard
3. Enter Trip Details (dates, travelers, budget, interests)
4. AI generates itinerary → Itinerary View (tabbed)
5. Export/Share results
```

### NEW: Surprise Trip Flow
```
1. Landing Page
2. Click "Viaje sorpresa" or Compass button → Surprise Trip Component
   
   STEP 1: INPUT
   - Enter Budget (translated to local currency)
   - Select number of travelers/days
   - Optional origin city filter
   - Real-time per-person calculation
   
   STEP 2: DISCOVERING (Loading)
   - Animated spinner + progress dots
   - "IA está buscando tus destinos perfectos..."
   - Calls /api/discover endpoint
   
   STEP 3: RESULTS (6 Destination Cards)
   - Each card shows: image, vibe tag, name, country, price estimate, duration
   - Hover → "Explorar" button appears
   - Click → Routes to Trip Wizard with destination pre-filled
   
3. Trip Wizard (destination pre-filled)
4. Generate full itinerary
5. Itinerary View (tabbed interface)
```

## Component Hierarchy

```
planner-experience.tsx (Root State Manager)
├─ navbar.tsx
│  └─ onStartSurpriseTrip callback
├─ trip-wizard.tsx (View: "wizard")
├─ surprise-trip.tsx (View: "surprise-trip") [NEW]
│  ├─ InputStep
│  ├─ DiscoveringStep (ai-progress.tsx)
│  └─ ResultsStep (6x DestinationCard)
│      └─ onSelectDestination → routes to wizard with destination
└─ itinerary-view.tsx (View: "itinerary")
   ├─ Itinerary Tab
   ├─ Flights Tab
   ├─ Hotels Tab
   ├─ Restaurants Tab
   └─ Budget Tab
```

## API Integration

### POST `/api/discover`
```json
REQUEST:
{
  "budget": 3000,
  "currency": "USD",
  "travelers": 2,
  "days": 7,
  "origin": "Mexico City",
  "adults": 2,
  "kids": 0
}

RESPONSE:
{
  "destinations": [
    {
      "name": "Lisbon",
      "country": "Portugal",
      "estimatedCost": {
        "budget": 3000,
        "currency": "USD",
        "perPerson": 1500,
        "breakdown": {
          "flights": 400,
          "hotels": 70,
          "food": 25,
          "activities": 35
        }
      },
      "highlights": ["Historic tiles", "Pastéis de Nata", "Fado music"],
      "vibeTag": "Historic & Vibrant",
      "unsplashKeyword": "Lisbon Portugal"
    },
    ... 5 more destinations
  ]
}
```

### POST `/api/plan` (Existing)
```json
REQUEST:
{
  "destination": "Lisbon",
  "adults": 2,
  "kids": 0,
  "budget": 3000,
  "currency": "USD",
  "travelDate": "2024-06-15",
  "days": 7,
  "interests": ["history", "food", "culture"],
  "startCity": "Mexico City"
}

RESPONSE:
GeneratedTripPlan with:
- Day-by-day itinerary
- Flight recommendations
- Hotel options
- Restaurant suggestions
- Budget breakdown
```

## State Management

### planner-experience.tsx State
```typescript
- appView: "landing" | "wizard" | "surprise-trip" | "itinerary"
- tripRequest: TripRequest (from wizard or surprise trip)
- generatedPlan: GeneratedTripPlan | null
- isGenerating: boolean
- error: string | null
```

### surprise-trip.tsx State
```typescript
- step: "input" | "discovering" | "results"
- input: SurpriseTripInput
- destinations: DiscoveredDestination[]
- loading: boolean
- error: string | null
```

## Mobile Responsive Design

### Desktop (md: 768px+)
- Sidebar nav hidden
- Navbar shows all options inline
- Destination grid: 3 columns
- Full tabbed itinerary view

### Tablet (sm: 640px+)
- Hamburger menu appears
- Desktop nav options move to menu
- Destination grid: 2 columns
- Tabbed itinerary responsive

### Mobile (< 640px)
- Full hamburger menu
- Destination grid: 1 column (full width)
- Tabbed itinerary stacked vertically
- Bottom action sheets for forms

## Design Tokens

### Colors
- **Coral**: #ff6b47 (primary actions)
- **Sea**: #0ea5e9 (secondary/vibes)
- **Emerald**: #10b981 (highlights)
- **Amber**: #f59e0b (alerts/info)

### Typography
- **Headings**: Playfair Display (serif, professional)
- **Body**: Plus Jakarta Sans (sans-serif, clean)
- **Sizes**: 12px (caption) → 48px (hero)

### Shadows
- **soft**: 0 1px 2px rgba(0,0,0,0.05)
- **card**: 0 4px 6px rgba(0,0,0,0.1)
- **card-hover**: 0 20px 25px rgba(0,0,0,0.1)
- **glow**: 0 0 20px rgba(15,23,42,0.1)

## Environment Variables

```env
# Required for production
OPENAI_API_KEY=sk-xxxx...

# Optional
REQUIRE_OPENAI=false  # If true, no demo mode fallback
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Known Limitations & TODOs

1. **Image Loading**: Destination cards using placeholder - can integrate Unsplash API
2. **Destination Details**: No individual destination detail page yet
3. **User Auth**: No authentication implemented
4. **Booking Integration**: Links to external booking not implemented
5. **PDF Export**: Export itinerary feature not yet enabled
6. **Reviews/Ratings**: User reviews system not implemented
7. **Saved Trips**: No trip saving/history functionality

## Performance Optimization

- Static page generation for landing page
- Dynamic API routes with caching headers
- Lazy-loaded destination images
- Framer Motion optimized animations (GPU acceleration)
- Tailwind CSS production build (minimal CSS)

## Accessibility Features

- Semantic HTML structure
- ARIA labels on interactive elements
- Keyboard navigation support
- Color contrast compliant (WCAG AA)
- Focus indicators on all buttons
- Screen reader friendly

---

**Last Updated**: After complete redesign with Surprise Trip feature
**Status**: Ready for user testing and deployment
