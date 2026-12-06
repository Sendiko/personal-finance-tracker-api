# API Response & Request Changes (Transaction `merchant` & `description`)

This document lists the API request and response changes introduced by renaming `Transaction.name` to `Transaction.merchant` and adding `Transaction.description`, so the mobile app can be updated accordingly.

---

## Summary of `Transaction` Object Changes

| Field | Change | Type | Notes |
| --- | --- | --- | --- |
| `name` | **Removed** (renamed) | — | Replaced by `merchant`. |
| `merchant` | **Added** (replaces `name`) | `string` | Required, non-empty trimmed string. |
| `description` | **Added** | `string \| null` | Optional note/details for the transaction; defaults to `null`. |

### Before
```json
{
  "id": "uuid",
  "name": "Starbucks",
  "amount": 5.5,
  "type": "expense",
  "isTransfer": false,
  "transferId": null,
  "categoryId": "uuid",
  "walletId": "uuid",
  "userId": "uuid",
  "createdAt": "2026-12-06T12:00:00.000Z",
  "updatedAt": "2026-12-06T12:00:00.000Z",
  "deletedAt": null
}
```

### After
```json
{
  "id": "uuid",
  "merchant": "Starbucks",
  "description": "Iced latte",
  "amount": 5.5,
  "type": "expense",
  "isTransfer": false,
  "transferId": null,
  "categoryId": "uuid",
  "walletId": "uuid",
  "userId": "uuid",
  "createdAt": "2026-12-06T12:00:00.000Z",
  "updatedAt": "2026-12-06T12:00:00.000Z",
  "deletedAt": null
}
```

---

## Request Body Changes

### `POST /api/transactions`
- **Replace** `name` with `merchant` (required `string`).
- **Optional** `description` (`string | null`).

```json
{
  "merchant": "Starbucks",
  "description": "Iced latte",
  "amount": 5.5,
  "type": "expense",
  "categoryId": "uuid",
  "walletId": "uuid",
  "date": "2026-12-06T12:00:00.000Z"
}
```

### `PUT /api/transactions/:id`
- **Replace** `name` with `merchant` (optional `string`; if provided, must be non-empty).
- **Optional** `description` (`string | null`; omit to keep existing value, pass `null` to clear).

```json
{
  "merchant": "Blue Bottle",
  "description": "Updated note",
  "amount": 6.0
}
```

> **Note:** Validation errors for missing/empty `merchant` now return `"Transaction merchant is required."` (HTTP `400`).

---

## Affected Response Endpoints

Every endpoint that returns a `Transaction` object (directly or nested) now uses `merchant` and `description` instead of `name`:

### 1. Transaction Endpoints
- `GET /api/transactions` → `transactions[]`
- `GET /api/transactions/:id` → `transaction`
- `POST /api/transactions` → `transaction`
- `PUT /api/transactions/:id` → `transaction`

### 2. Transfer Endpoints
- `GET /api/transfers` → `transfers[]`
- `GET /api/transfers/:id` → `transfer`
- `POST /api/transfers` → `transfer`
- `PUT /api/transfers/:id` → `transfer`

> Top-level `transfer.name` is **unchanged** (it still returns the transfer label, sourced from `source.merchant`).  
> However, the nested `transfer.sourceTransaction` and `transfer.destinationTransaction` objects now return `merchant` and `description` instead of `name`.

### 3. Wallet Endpoints
- `GET /api/wallets` → `wallets[].transactions[]`
- `GET /api/wallets/:id` → `wallet.transactions[]`

### 4. Category Endpoints
- `GET /api/categories` → `categories[].transactions[]`
- `GET /api/categories/:id` → `category.transactions[]`

### 5. User Statistics Endpoint
- `GET /api/users/:id/statistics` → `statistics.transactions.rows[]`

---

## Mobile App Update Checklist
1. Update the `Transaction` model / JSON decoder & encoder: rename `name` → `merchant` and add nullable `description`.
2. Update `POST /api/transactions` and `PUT /api/transactions/:id` request payloads to send `merchant` (and optional `description`) instead of `name`.
3. Verify UI components reading nested transactions in Wallets, Categories, Transfers (`sourceTransaction` / `destinationTransaction`), and User Statistics use `merchant` (and optionally display `description`).
