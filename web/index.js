// @ts-check
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";

import shopify from "./shopify.js";
import productCreator from "./product-creator.js";
import PrivacyWebhookHandlers from "./privacy.js";

const PORT = parseInt(
  process.env.BACKEND_PORT || process.env.PORT || "3000",
  10
);

const STATIC_PATH =
  process.env.NODE_ENV === "production"
    ? `${process.cwd()}/frontend/dist`
    : `${process.cwd()}/frontend/`;

const app = express();

/* -----------------------------------
   Shopify Auth + Webhooks
------------------------------------*/
app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(),
  shopify.redirectToShopifyOrAppRoot()
);

app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers })
);

/* -----------------------------------
   Middleware
------------------------------------*/
app.use("/api/*", shopify.validateAuthenticatedSession());
app.use(express.json());

/* -----------------------------------
   API: Product Count (REST)
------------------------------------*/

// Home API (Required by Dashboard Frontend)
app.get("/api/home", async (_req, res) => {
  res.json({
    message: "API connected successfully",
    timestamp: new Date().toISOString(),
    status: "ok",
  });
});


app.get("/api/products/count", async (_req, res) => {
  try {
    const client = new shopify.api.clients.Rest({
      session: res.locals.shopify.session,
    });

    const result = await client.get({
      path: "products/count",
    });

    res.status(200).json({ count: result.body.count });
  } catch (err) {
    console.error("Product Count Error:", err);
    res.status(500).json({ error: "Failed to fetch product count" });
  }
});

/* -----------------------------------
   API: Create Product (Sample)
------------------------------------*/
app.post("/api/products", async (_req, res) => {
  try {
    await productCreator(res.locals.shopify.session);

    res.status(200).send({ success: true });
  } catch (e) {
    console.log(`Failed to process products/create: ${e.message}`);

    res.status(500).send({
      success: false,
      error: e.message,
    });
  }
});

/* -----------------------------------
   API: Create Metafield Definition
------------------------------------*/
app.post("/api/metafield/definition/create", async (req, res) => {
  try {
    const session = res.locals.shopify.session;

    const client = new shopify.api.clients.Graphql({ session });

    // Create multiple metafields at once
    const mutations = [
      // 1. Product Bundle metafield
      {
        name: "Product Bundle",
        namespace: "custom",
        key: "product_bundle",
        type: "list.product_reference",
        ownerType: "PRODUCT",
        description: "Products to bundle together for BYOB (Build Your Own Bundle) feature",
      },
      // 2. Shop the Look - Main Image
      {
        name: "Shop the Look Main Image",
        namespace: "custom",
        key: "shop_the_look_main_image",
        type: "file_reference",
        ownerType: "PRODUCT",
        description: "Main image for Shop the Look section",
      },
      // 3. Shop the Look - Products
      {
        name: "Shop the Look Products",
        namespace: "custom",
        key: "shop_the_look_product",
        type: "list.product_reference",
        ownerType: "PRODUCT",
        description: "Products to display in Shop the Look section",
      },
      // 4. Average Rating
      {
        name: "Average Rating",
        namespace: "demo",
        key: "avg_rating",
        type: "number_decimal",
        ownerType: "PRODUCT",
        description: "Average product rating (0-5 stars)",
      },
    ];

    const results = [];

    for (const definition of mutations) {
      const mutation = `
        mutation MetafieldDefinitionCreate($definition: MetafieldDefinitionInput!) {
          metafieldDefinitionCreate(definition: $definition) {
            createdDefinition {
              id
              name
              namespace
              key
              type {
                name
                category
              }
            }
            userErrors {
              field
              message
            }
          }
        }
      `;

      try {
        const response = await client.request(mutation, { variables: { definition } });
        const result = response.data.metafieldDefinitionCreate;

        if (result.userErrors?.length) {
          results.push({
            success: false,
            key: definition.key,
            errors: result.userErrors,
          });
        } else {
          results.push({
            success: true,
            key: definition.key,
            definition: result.createdDefinition,
          });
        }
      } catch (err) {
        results.push({
          success: false,
          key: definition.key,
          error: err.message,
        });
      }
    }

    res.json({
      success: true,
      message: "Metafield definitions creation process completed",
      results: results,
    });
  } catch (error) {
    console.error("Metafield Definition Error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});




/* -----------------------------------
   API: Dashboard Stats
------------------------------------*/
app.get("/api/dashboard/stats", async (_req, res) => {
  try {
    const client = new shopify.api.clients.Graphql({
      session: res.locals.shopify.session,
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const q = `
      query {
        orders(first: 50, query: "created_at:>=${today.toISOString()}") {
          edges {
            node {
              id
              name
              totalPriceSet {
                shopMoney {
                  amount
                }
              }
            }
          }
        }
      }
    `;

    const data = await client.request(q);

    const orders = data.data.orders.edges;

    const ordersToday = orders.length;
    const revenue = orders.reduce(
      (sum, o) => sum + Number(o.node.totalPriceSet.shopMoney.amount || 0),
      0
    );

    res.json({
      ordersToday,
      revenue,
      recentActivity: [
        `${ordersToday} orders today`,
        `Revenue: ₹${revenue.toFixed(2)}`,
      ],
      lastUpdated: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Dashboard Error:", err);

    res.json({
      ordersToday: 0,
      revenue: 0,
      recentActivity: ["Error fetching data"],
      lastUpdated: new Date().toISOString(),
    });
  }
});

/* -----------------------------------
   API: Products List
------------------------------------*/
app.get("/api/products/list", async (_req, res) => {
  try {
    const client = new shopify.api.clients.Graphql({
      session: res.locals.shopify.session,
    });

    const q = `
      query {
        products(first: 10) {
          edges {
            node {
              id
              title
              status
              createdAt
              variants(first: 1) {
                edges {
                  node {
                    id
                    price
                    availableForSale
                  }
                }
              }
            }
          }
        }
      }
    `;

    const result = await client.request(q);

    const products = result.data.products.edges.map((p) => {
      const variant = p.node.variants.edges[0]?.node || {};
      return {
        id: p.node.id,
        title: p.node.title,
        status: p.node.status,
        variantPrice: variant.price || "0.00",
        availableForSale: variant.availableForSale ?? false,
      };
    });

    res.json({ products });
  } catch (err) {
    console.error("Product List Error:", err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

/* -----------------------------------
   API: Company Info
------------------------------------*/
app.get("/api/company/info", (_req, res) => {
  res.json({
    name: "Nivara Commerce LLP",
    description: "E-commerce Management Platform",
    features: [
      "Product Management",
      "Order Processing",
      "Inventory Control",
      "Analytics & Reporting",
      "Multi-channel Integration",
    ],
    contact: {
      support: "support@nivaracommerce.com",
      website: "https://nivaracommerce.com",
    },
    established: "2024",
  });
});

/* -----------------------------------
   API: Health Check
------------------------------------*/
app.get("/api/health", (_req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    company: "Nivara Commerce LLP",
  });
});

/* -----------------------------------
   Serve Frontend (Shopify Embedded App)
------------------------------------*/
app.use(shopify.cspHeaders());
app.use(serveStatic(STATIC_PATH, { index: false }));

app.use("/*", shopify.ensureInstalledOnShop(), (_req, res) => {
  res
    .status(200)
    .set("Content-Type", "text/html")
    .send(
      readFileSync(join(STATIC_PATH, "index.html"))
        .toString()
        .replace("%VITE_SHOPIFY_API_KEY%", process.env.SHOPIFY_API_KEY || "")
    );
});

/* -----------------------------------
   Start Server
------------------------------------*/
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
