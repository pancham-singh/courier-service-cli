# Welcome to Courier Service CLI

comprehensive command-line application for estimating delivery costs and times for a courier service. Built with TypeScript, featuring interactive cli.

## Architecture
```
src/
├── types/       # TypeScript interfaces and types
├── entities/         # Core domain models (Package, Vehicle, Shipment)
├── offers/         # Extensible offer system
│   ├── OfferCriteria.ts    # Abstract base class
│   ├── RangeOffer.ts       # Range-based offers
│   └── OfferManager.ts     # Offer management
├── utils/    # Cost and time calculation
│   ├── DeliveryCostCalculator.ts
│   └── TimeEstimator.ts
├── providers/     # Shipment,Delivery and OfferProviders
├── validator/        # Input Validation
│   ├── Input.validtor..ts
├── cli/    # Interactive CLI
│   └── index.ts
└── index.ts        # Main application
```

## 🎯 Examples

🚚 COURIER SERVICE DELIVERY ESTIMATOR 🚚
Please choose an option:
1 - Estimate Delivery Cost
2 - Estimate Delivery Time
3 - Exit
Enter your choice: 1

### Example 1: Cost Estimation

**Interactive Mode:**
```
📦 ESTIMATE DELIVERY COST 📦
Enter base delivery cost and number of packages: 100 3
Enter package details:
Package 1: PKG1 5 5 OFR001
Package 2: PKG2 15 5 OFR002
Package 3: PKG3 10 100 OFR003
📊 DELIVERY COST RESULTS 📊
┌─────────┬──────────┬────────────┐
│ Package │ Discount │ Total Cost │
├─────────┼──────────┼────────────┤
│ PKG1    │        0 │        175 │
│ PKG2    │        0 │        275 │
│ PKG3    │       35 │        665 │
└─────────┴──────────┴────────────┘
```

packages used
prompt --> for cli input and parsing
chalk --> for cli cosmetics
```
# Build the project
npm run build

# Run in development mode (with auto-reload)
npm run dev

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```