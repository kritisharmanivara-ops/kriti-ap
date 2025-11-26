# MongoDB & Bundle Management Setup

## Quick Start Guide

### 1. Install Dependencies

```bash
cd web
npm install
```

This will install MongoDB driver and dotenv.

### 2. Setup MongoDB

#### Option A: Local MongoDB (Development)

**Install MongoDB Community Server:**
- Download from: https://www.mongodb.com/try/download/community
- Install and start the MongoDB service

**Verify MongoDB is running:**
```bash
mongosh
> exit
```

#### Option B: MongoDB Atlas (Cloud - Recommended)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster
4. Get your connection string (looks like):
   ```
   mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
   ```

### 3. Configure Environment

Create a `.env` file in the `web` folder:

```env
MONGODB_URI=mongodb://localhost:27017
# OR for Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
```

### 4. Run the App

```bash
npm run dev
```

The app will automatically connect to MongoDB on startup.

---

## How It Works

### Product Bundles Page (`/product-bundles`)

1. **Left Side:** Shows all products with their title and price
2. **Right Side:** Multi-select checkboxes to choose which products to bundle together
3. **Save Options:**
   - Individual "Save Bundle" button per product
   - "Save All Bundles" button to save all at once

### API Endpoints

#### Get all bundles
```
GET /api/bundles
```
Response:
```json
{
  "success": true,
  "bundles": [
    {
      "productId": "gid://...",
      "productTitle": "Product Name",
      "selectedProductIds": ["id1", "id2"],
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    }
  ]
}
```

#### Get specific product's bundle
```
GET /api/bundles/:productId
```

#### Save bundle
```
POST /api/bundles/save
Body:
{
  "productId": "gid://...",
  "productTitle": "Product Name",
  "selectedProductIds": ["id1", "id2"]
}
```

#### Batch save multiple bundles
```
POST /api/bundles/batch-save
Body:
{
  "bundles": [
    {
      "productId": "gid://...",
      "productTitle": "Product Name",
      "selectedProductIds": ["id1", "id2"]
    }
  ]
}
```

#### Delete bundle
```
DELETE /api/bundles/:productId
```

---

## MongoDB Database Schema

**Collection:** `product_bundles`

```javascript
{
  _id: ObjectId,
  productId: String,              // Shopify product ID
  productTitle: String,            // Product name
  selectedProductIds: [String],    // Array of bundled product IDs
  createdAt: Date,
  updatedAt: Date
}
```

---

## Displaying Bundles in Theme

To show bundles on the storefront theme:

1. Create a liquid theme block in your extensions
2. Use Shopify's GraphQL Admin API to fetch bundle data via a proxy

Example (in theme extension):
```liquid
{% assign product = product %}
{% assign bundle_data = product.metafields.custom.product_bundle %}

<!-- Display bundled products -->
```

---

## Troubleshooting

### MongoDB Connection Error
- Check if MongoDB is running: `mongosh`
- Verify MONGODB_URI in .env file
- Check firewall rules if using Atlas

### Bundle not saving
- Check browser console for errors
- Verify MongoDB is connected (check server logs)
- Ensure product IDs are correct

### Products not loading
- Verify Shopify API is connected
- Check /api/products/list endpoint
- Check server logs for GraphQL errors

---

## Next Steps

1. Update theme extensions to fetch and display bundles
2. Add bundle validation (e.g., max items per bundle)
3. Create admin UI for managing bundles
4. Add bundle analytics/tracking
