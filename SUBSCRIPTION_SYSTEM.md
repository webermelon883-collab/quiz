# Subscription & Payment System

## Features Implemented

### 1. **Three Subscription Packages**
- **7-Day Basic** - ৳99
- **15-Day Standard** - ৳199 (Popular)
- **30-Day Premium** - ৳349

### 2. **Device-Based Identification**
- No login required; device ID stored in localStorage
- Each device gets unique identifier for purchase tracking

### 3. **Nagad Payment Integration**
- Demo mode: Simulates Nagad payment gateway
- Phone number validation (11 digits, Bangladesh format)
- OTP verification interface
- Cross-window payment callback handling

### 4. **Purchase Tracking**
- Stored in `data/purchases.json`
- Tracks subscription expiration
- Prevents access until package is purchased
- Shows remaining days in navbar

## How It Works

### User Flow
1. User opens app → PricingView displayed
2. Enters phone number (01XXXXXXXXX format)
3. Selects a package (7d, 15d, or 30d)
4. Payment window opens with Nagad OTP interface
5. After successful payment → Full app access
6. Navbar shows "✓ X days left" indicator

### API Endpoints

#### `/api/packages` (GET)
Returns available subscription packages

#### `/api/purchases` (GET)
- Query: `deviceId`
- Returns active purchases for device

#### `/api/purchases` (POST)
- Creates purchase record after payment
- Body: `{ deviceId, packageId, amount, transactionId }`
- Auto-calculates expiration based on package duration

#### `/api/nagad/init` (POST)
- Initializes Nagad payment
- Returns payment ID and checkout URL
- Validates phone number

#### `/api/nagad/checkout` (GET)
- Demo payment interface
- Simulates OTP entry and payment processing
- Sends callback to parent window

## Production Setup

### Nagad Integration
For production, set environment variables:
```bash
NAGAD_MERCHANT_ID=your_merchant_id
NAGAD_API_KEY=your_api_key
```

The system currently uses demo mode. To switch to production:
1. Replace mock credentials with real Nagad API details
2. Update `app/api/nagad/init/route.ts` to call actual Nagad API
3. Implement server-side webhook handling for payment confirmation

## Data Structure

### Purchase Record
```typescript
{
  id: string;              // Unique purchase ID
  deviceId: string;        // Device identifier
  packageId: string;       // "pkg_7", "pkg_15", or "pkg_30"
  amount: number;          // Price in Taka (৳)
  transactionId: string;   // Nagad transaction ID
  status: "completed" | "pending" | "failed";
  purchasedAt: string;     // ISO timestamp
  expiresAt: string;       // ISO timestamp of expiration
}
```

## Testing

1. Open app in browser
2. Pricing page appears with three packages
3. Enter phone: `01700000000` (demo format)
4. Click any "Buy" button
5. Payment window opens
6. Enter any 6 digits as OTP
7. Click "Confirm Payment"
8. App unlocks with full access
9. Navbar shows subscription status

## Files Created

- `/app/api/packages/route.ts` - Package listing
- `/app/api/purchases/route.ts` - Purchase tracking
- `/app/api/nagad/init/route.ts` - Payment initialization
- `/app/api/nagad/checkout/route.ts` - Payment interface
- `/data/purchases.json` - Purchase records storage
- `PricingView` component in `app/page.tsx`

## Security Notes

- Device IDs are device-specific but not cryptographically unique
- For production, implement proper user authentication
- Validate all payment confirmations server-side
- Use HTTPS for all payment transactions
- Implement proper CORS policies for payment callbacks
