import productCreator from "../product-creator.js";

export default function setupProductRoutes(app, shopify) {
  
  /* ------------------ 1. PRODUCT COUNT ------------------ */
  app.get("/api/products/count", async (_req, res) => {
    try {
      const client = new shopify.api.clients.Rest({
        session: res.locals.shopify.session,
      });

      const result = await client.get({ path: "products/count" });

      res.status(200).json({ count: result.body.count });
    } catch (err) {
      console.error("Product Count Error:", err);
      res.status(500).json({ error: "Failed to fetch product count" });
    }
  });

  /* ------------------ 2. CREATE SAMPLE PRODUCTS ------------------ */
  app.post("/api/products", async (_req, res) => {
    try {
      await productCreator(res.locals.shopify.session);
      res.status(200).json({ success: true });
    } catch (e) {
      console.error("Products Create Error:", e.message);
      res.status(500).json({ success: false, error: e.message });
    }
  });

  /* ------------------ 3. PRODUCT LIST (BASIC) ------------------ */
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

      res.json({ success: true, products });
    } catch (err) {
      console.error("Product List Error:", err);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  /* ------------------ 4. PRODUCTS WITH BUNDLES ------------------ */
  app.get("/api/products/with-bundles", async (_req, res) => {
    try {
      const client = new shopify.api.clients.Graphql({
        session: res.locals.shopify.session,
      });

      const q = `
        query {
          products(first: 50) {
            edges {
              node {
                id
                title
                handle
                status
                createdAt
                vendor
                metafield(namespace: "custom", key: "product_bundle") {
                  value
                }
                variants(first: 3) {
                  edges {
                    node {
                      id
                      title
                      price
                      availableForSale
                      sku
                    }
                  }
                }
                image {
                  url
                  altText
                }
              }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      `;

      const result = await client.request(q);

      const products = result.data.products.edges.map((p) => {
        const metafieldValue = p.node.metafield?.value;
        let bundleProducts = [];

        try {
          if (metafieldValue) {
            bundleProducts = JSON.parse(metafieldValue);
          }
        } catch (e) {
          console.warn("Invalid bundle metafield JSON:", e.message);
        }

        return {
          id: p.node.id,
          title: p.node.title,
          handle: p.node.handle,
          status: p.node.status,
          vendor: p.node.vendor,
          createdAt: p.node.createdAt,
          image: p.node.image?.url || "",
          imageAlt: p.node.image?.altText || p.node.title,
          bundleProducts,
          bundleCount: bundleProducts.length,
          variants: p.node.variants.edges.map((v) => ({
            id: v.node.id,
            title: v.node.title,
            price: v.node.price,
            availableForSale: v.node.availableForSale,
            sku: v.node.sku,
          })),
          firstVariantPrice: p.node.variants.edges[0]?.node.price || "0.00",
          availableForSale:
            p.node.variants.edges[0]?.node.availableForSale ?? false,
        };
      });
 
      res.json({
        success: true,
        total: products.length,
        hasNextPage: result.data.products.pageInfo.hasNextPage,
        products,
      });
    } catch (err) {
      console.error("Products with Bundles Error:", err);
      res.status(500).json({
        error: "Failed to fetch products with bundles",
        details: err.message,
      });
    }
  });
}
