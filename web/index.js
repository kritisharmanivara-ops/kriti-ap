// @ts-check
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";

import shopify from "./shopify.js";
import PrivacyWebhookHandlers from "./privacy.js";

// Import API route handlers
import setupProductRoutes from "./api/products.js";
import setupDashboardRoutes from "./api/dashboard.js";
import setupMetafieldRoutes from "./api/metafields.js";
import setupCompanyRoutes from "./api/company.js";
import setupBundleRoutes from "./api/bundles.js";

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
   Setup API Routes
------------------------------------*/
setupProductRoutes(app, shopify);
setupDashboardRoutes(app, shopify);
setupMetafieldRoutes(app, shopify);
setupCompanyRoutes(app);
setupBundleRoutes(app, shopify);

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
