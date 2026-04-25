# Dynamic Pricing Management UI

Angular 19 application for managing Ruffian Embroidery pricing configuration.

## Features

- **Category-based Pricing**: Manage pricing for different product styles (fr, fancy, hi_vis, default, inserts, etc.)
- **Dynamic Columns**: Add/remove quantity columns dynamically
- **Price Management**: Edit prices for each quantity tier
- **Discount Field**: Set discount percentages per category
- **Additional Charges**: Configure extra charges (blunt corners, square corners, irregular shape, etc.)
- **Multiple Values**: Dropdown for charges with multiple values, input for single values
- **Export**: Export modified JSON data
- **Signal-based State**: Uses Angular signals for reactive state management

## JSON Data Structure

```json
{
  "data": {
    "embroidered_specials": {
      "rui": {
        "default": {
          "price": [4.52, 4.52, 2.89, ...],
          "discount": 6.0,
          "item_tier": [1, 5, 6, 12, 25, ...],
          "additional_charge": {
            "blunt_corners": { "price": 0.14 },
            "square_corners": { "price": 0.14 },
            "irregular_shape": { "percentage": 20 }
          }
        }
      }
    }
  }
}
```

### Data Fields
- `item_tier`: Array of quantity thresholds (columns)
- `price`: Array of prices corresponding to each quantity
- `discount`: Discount percentage
- `additional_charge`: Extra charges (price or percentage)
- `size_tier`: Size-based pricing (for fr category)

## Setup

### Prerequisites
- Node.js 18+
- Bun or npm

### Installation

```bash
# Install dependencies
bun install
# or
npm install
```

### Development Server

```bash
# Start development server
bun run start
# or
npx ng serve
```

Open http://localhost:4200

### Production Build

```bash
bun run build
# or
npx ng build
```

Output: `dist/dynamic-pricing`

## Project Structure

```
src/
├── app/
│   ├── components/pricing/
│   │   └── pricing.component.ts    # Main UI component
│   ├── models/
│   │   └── pricing.model.ts        # TypeScript interfaces
│   └── services/
│       └── pricing.service.ts      # Data service with signals
├── assets/
│   └── pricing.json                # Pricing data
└── index.html
```

## UI Features

- Left sidebar with category navigation
- Main pricing table with quantity columns
- Add column button and scroll navigation
- Collapsible sections (INSERTS, FR, ADDITIONAL CHARGE)
- Horizontal scrolling with arrow buttons
- Export JSON functionality

## Tech Stack

- Angular 19 (standalone components)
- TypeScript
- Angular Signals for state management
- CSS (no framework)