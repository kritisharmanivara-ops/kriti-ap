export default function setupMetafieldRoutes(app, shopify) {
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
}
