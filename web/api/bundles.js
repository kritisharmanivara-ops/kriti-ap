import { getBundlesCollection } from "../db.js";
import { ObjectId } from "mongodb";

export default function setupBundleRoutes(app, shopify) {
  /* ==================== GET ALL BUNDLES ==================== */
  app.get("/api/bundles", async (_req, res) => {
    try {
      const collection = await getBundlesCollection();
      const bundles = await collection.find({}).toArray();
      res.json({ success: true, bundles });
    } catch (err) {
      console.error("Get Bundles Error:", err);
      res.status(500).json({ error: "Failed to fetch bundles" });
    }
  });

  /* ==================== GET BUNDLE BY ID ==================== */
  app.get("/api/bundles/:productId", async (req, res) => {
    try {
      const { productId } = req.params;
      const collection = await getBundlesCollection();

      const bundle = await collection.findOne({ productId });
      res.json({ success: true, bundle: bundle || null });
    } catch (err) {
      console.error("Get Bundle Error:", err);
      res.status(500).json({ error: "Failed to fetch bundle" });
    }
  });

  /* ==================== CREATE/UPDATE BUNDLE ==================== */
  app.post("/api/bundles/save", async (req, res) => {
    try {
      const { productId, productTitle, selectedProductIds } = req.body;

      if (!productId || !productTitle) {
        return res.status(400).json({ error: "Missing productId or productTitle" });
      }

      const collection = await getBundlesCollection();

      const bundleData = {
        productId,
        productTitle,
        selectedProductIds: selectedProductIds || [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Use updateOne with upsert to create or update
      const result = await collection.updateOne(
        { productId },
        { $set: bundleData },
        { upsert: true }
      );

      res.json({
        success: true,
        message: "Bundle saved successfully",
        bundle: bundleData,
        matched: result.matchedCount,
        modified: result.modifiedCount,
        upserted: result.upsertedId,
      });
    } catch (err) {
      console.error("Save Bundle Error:", err);
      res.status(500).json({ error: "Failed to save bundle", details: err.message });
    }
  });

  /* ==================== DELETE BUNDLE ==================== */
  app.delete("/api/bundles/:productId", async (req, res) => {
    try {
      const { productId } = req.params;
      const collection = await getBundlesCollection();

      const result = await collection.deleteOne({ productId });

      if (result.deletedCount === 0) {
        return res.status(404).json({ error: "Bundle not found" });
      }

      res.json({ success: true, message: "Bundle deleted successfully" });
    } catch (err) {
      console.error("Delete Bundle Error:", err);
      res.status(500).json({ error: "Failed to delete bundle" });
    }
  });

  /* ==================== BATCH SAVE BUNDLES ==================== */
  app.post("/api/bundles/batch-save", async (req, res) => {
    try {
      const { bundles } = req.body;

      if (!Array.isArray(bundles)) {
        return res.status(400).json({ error: "bundles must be an array" });
      }

      const collection = await getBundlesCollection();
      const results = [];

      for (const bundle of bundles) {
        const { productId, productTitle, selectedProductIds } = bundle;

        if (!productId) {
          results.push({ productId, success: false, error: "Missing productId" });
          continue;
        }

        const bundleData = {
          productId,
          productTitle,
          selectedProductIds: selectedProductIds || [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const result = await collection.updateOne(
          { productId },
          { $set: bundleData },
          { upsert: true }
        );

        results.push({
          productId,
          success: true,
          matched: result.matchedCount,
          modified: result.modifiedCount,
        });
      }

      res.json({
        success: true,
        message: "Batch save completed",
        results,
      });
    } catch (err) {
      console.error("Batch Save Error:", err);
      res.status(500).json({ error: "Failed to batch save bundles" });
    }
  });
}
