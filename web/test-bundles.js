#!/usr/bin/env node

/**
 * Test Script for Bundle API
 * Run with: node test-bundles.js
 * Or: npm run test-bundles (after adding script to package.json)
 */

const http = require("http");

// API Configuration
const API_HOST = "localhost";
const API_PORT = 3000;

// Helper function to make API calls
function apiCall(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: API_HOST,
      port: API_PORT,
      path: path,
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    const req = http.request(options, (res) => {
      let data = "";

      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        try {
          resolve({
            status: res.statusCode,
            data: data ? JSON.parse(data) : null,
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: data,
          });
        }
      });
    });

    req.on("error", reject);

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

// Test Suite
async function runTests() {
  console.log("🧪 Bundle API Test Suite\n");
  console.log("================================\n");

  try {
    // Test 1: Get all bundles
    console.log("📌 Test 1: GET /api/bundles");
    const bundles = await apiCall("GET", "/api/bundles");
    console.log(`Status: ${bundles.status}`);
    console.log(`Response:`, JSON.stringify(bundles.data, null, 2));
    console.log("\n");

    // Test 2: Save a bundle
    console.log("📌 Test 2: POST /api/bundles/save");
    const bundleData = {
      productId: "gid://shopify/Product/12345",
      productTitle: "Test T-Shirt",
      selectedProductIds: [
        "gid://shopify/Product/67890",
        "gid://shopify/Product/11111",
      ],
    };
    const saveResult = await apiCall("POST", "/api/bundles/save", bundleData);
    console.log(`Status: ${saveResult.status}`);
    console.log(`Response:`, JSON.stringify(saveResult.data, null, 2));
    console.log("\n");

    // Test 3: Get specific bundle
    console.log("📌 Test 3: GET /api/bundles/:productId");
    const specificBundle = await apiCall(
      "GET",
      "/api/bundles/gid://shopify/Product/12345"
    );
    console.log(`Status: ${specificBundle.status}`);
    console.log(`Response:`, JSON.stringify(specificBundle.data, null, 2));
    console.log("\n");

    // Test 4: Batch save bundles
    console.log("📌 Test 4: POST /api/bundles/batch-save");
    const batchData = {
      bundles: [
        {
          productId: "gid://shopify/Product/22222",
          productTitle: "Product A",
          selectedProductIds: ["gid://shopify/Product/33333"],
        },
        {
          productId: "gid://shopify/Product/44444",
          productTitle: "Product B",
          selectedProductIds: [
            "gid://shopify/Product/55555",
            "gid://shopify/Product/66666",
          ],
        },
      ],
    };
    const batchResult = await apiCall(
      "POST",
      "/api/bundles/batch-save",
      batchData
    );
    console.log(`Status: ${batchResult.status}`);
    console.log(`Response:`, JSON.stringify(batchResult.data, null, 2));
    console.log("\n");

    // Test 5: Get updated bundles list
    console.log("📌 Test 5: GET /api/bundles (after saves)");
    const finalBundles = await apiCall("GET", "/api/bundles");
    console.log(`Status: ${finalBundles.status}`);
    console.log(
      `Total bundles: ${finalBundles.data?.bundles?.length || 0}`
    );
    console.log(`Response:`, JSON.stringify(finalBundles.data, null, 2));
    console.log("\n");

    // Test 6: Delete a bundle
    console.log("📌 Test 6: DELETE /api/bundles/:productId");
    const deleteResult = await apiCall(
      "DELETE",
      "/api/bundles/gid://shopify/Product/12345"
    );
    console.log(`Status: ${deleteResult.status}`);
    console.log(`Response:`, JSON.stringify(deleteResult.data, null, 2));
    console.log("\n");

    console.log("================================");
    console.log("✅ All tests completed!\n");
  } catch (error) {
    console.error("❌ Test Error:", error);
  }
}

// Run tests
runTests();
