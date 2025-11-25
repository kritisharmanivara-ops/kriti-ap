import { useState } from "react";
import { Page, Card, Button, Text } from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

export default function MetafieldApiPage() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [results, setResults] = useState([]);

  const createMetafieldDefinition = async () => {
    console.log("Button clicked!");
    setLoading(true);
    setMsg("Creating metafields...");
    setResults([]);

    try {
      const response = await fetch("/api/metafield/definition/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();
      console.log("Response:", data);

      if (data.success) {
        setMsg("✅ All metafields created successfully!");
        setResults(data.results || []);
      } else {
        setMsg("❌ Error: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Error:", err);
      setMsg("❌ Request failed: " + err.message); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      <TitleBar title="Create Metafields" />
      <Card sectioned>
          <Text variant="headingMd" as="h1">📋 Create Metafield Definitions</Text>
          <Text color="subdued">Click below to create all required metafields for your Shopify store</Text>
          
          <div style={{ marginTop: "1.5rem", marginBottom: "1.5rem" }}>
            <Text variant="headingSm">Metafields to be created:</Text>
            <ul style={{ marginTop: "0.5rem", paddingLeft: "2rem" }}>
              <li><Text>🛍️ <strong>product_bundle</strong> - List of products for BYOB feature</Text></li>
              <li><Text>🖼️ <strong>shop_the_look_main_image</strong> - Main image for Shop the Look</Text></li>
              <li><Text>📦 <strong>shop_the_look_product</strong> - Products for Shop the Look section</Text></li>
              <li><Text>⭐ <strong>avg_rating</strong> - Average product rating (0-5 stars)</Text></li>
            </ul>
          </div>
          
          <Button 
            primary 
            loading={loading} 
            onClick={createMetafieldDefinition}
            disabled={loading}
          >
            Create All Metafields
          </Button>

          {msg && (
            <div style={{ marginTop: "1.5rem" }}>
              <Text tone={msg.includes("❌") ? "critical" : "success"}>
                {msg}
              </Text>
              
              {results.length > 0 && (
                <Card sectioned style={{ marginTop: "1rem" }}>
                  {results.map((result, idx) => (
                    <div key={idx} style={{ marginBottom: "0.5rem" }}>
                      <Text tone={result.success ? "success" : "critical"}>
                        {result.success ? "✓" : "✗"} {result.key}: {result.success ? "Created" : result.errors?.[0]?.message || "Failed"}
                      </Text>
                    </div>
                  ))}
                </Card>
              )}
            </div>
          )}

      </Card>
    </Page>
  );
}
 