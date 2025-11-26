import { useEffect, useState } from "react";
import {
  Page,
  Card,
  Layout,
  Text,
  Spinner,
  Checkbox,
  Thumbnail,
  Button,
  Stack,
  Banner,
  Badge,
  Divider,
  Modal,
  TextField,
  EmptyState,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

export default function ProductBundlesPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState(new Map());
  const [modalActive, setModalActive] = useState(false);
  const [currentProductId, setCurrentProductId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // Fetch products
  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/products/list");
      const data = await response.json();

      if (data.success && data.products) {
        setProducts(data.products || []);
        await fetchExistingBundles(data.products);
      } else {
        setError(data.error || "Failed to fetch products");
      }
    } catch (err) {
      console.error("Error:", err);
      setError("Failed to connect to API");
    }
    setLoading(false);
  };

  // Fetch existing bundles from database
  const fetchExistingBundles = async (products) => {
    try {
      const response = await fetch("/api/bundles");
      const data = await response.json();

      if (data.success && data.bundles) {
        const bundleMap = new Map();
        data.bundles.forEach((bundle) => {
          bundleMap.set(bundle.productId, bundle.selectedProductIds || []);
        });
        setSelectedProducts(bundleMap);
      }
    } catch (err) {
      console.error("Error fetching bundles:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle checkbox selection for a product's bundle
  const handleProductSelect = (productId, selectedId) => {
    const currentSelections = selectedProducts.get(productId) || [];

    const updatedSelections = currentSelections.includes(selectedId)
      ? currentSelections.filter((id) => id !== selectedId)
      : [...currentSelections, selectedId];

    const newMap = new Map(selectedProducts);
    if (updatedSelections.length === 0) {
      newMap.delete(productId);
    } else {
      newMap.set(productId, updatedSelections);
    }
    setSelectedProducts(newMap);
  };

  // Open modal for product selection
  const openProductModal = (productId) => {
    setCurrentProductId(productId);
    setModalActive(true);
    setSearchQuery("");
  };

  // Close modal
  const closeModal = () => {
    setModalActive(false);
    setCurrentProductId(null);
    setSearchQuery("");
  };

  // Save bundle to database
  const handleSaveBundle = async (productId, productTitle) => {
    setSaving(true);
    setSaveMessage("");

    try {
      const selectedIds = selectedProducts.get(productId) || [];
      const response = await fetch("/api/bundles/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          productTitle,
          selectedProductIds: selectedIds,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setSaveMessage(`✅ Bundle saved for ${productTitle}`);
        setTimeout(() => setSaveMessage(""), 3000);
      } else {
        setSaveMessage(`❌ Error: ${data.error}`);
      }
    } catch (err) {
      setSaveMessage(`❌ Failed to save: ${err.message}`);
    }
    setSaving(false);
  };

  // Save all bundles at once
  const handleSaveAll = async () => {
    setSaving(true);
    setSaveMessage("");

    try {
      const bundlesToSave = Array.from(selectedProducts.entries()).map(
        ([productId, selectedIds]) => {
          const product = products.find((p) => p.id === productId);
          return {
            productId,
            productTitle: product?.title || productId,
            selectedProductIds: selectedIds,
          };
        }
      );

      const response = await fetch("/api/bundles/batch-save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bundles: bundlesToSave }),
      });

      const data = await response.json();
      if (data.success) {
        setSaveMessage(`✅ All bundles saved successfully (${bundlesToSave.length})`);
        setTimeout(() => setSaveMessage(""), 3000);
      } else {
        setSaveMessage(`❌ Error: ${data.error}`);
      }
    } catch (err) {
      setSaveMessage(`❌ Failed to save: ${err.message}`);
    }
    setSaving(false);
  };

  // Filter products based on search
  const getFilteredProducts = (excludeId) => {
    return products
      .filter((p) => p.id !== excludeId)
      .filter((p) => 
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
  };

  return (
    <Page title="Product Bundles">
      <TitleBar title="📦 Product Bundles Manager" />

      <Layout>
        <Layout.Section>
          <Stack vertical spacing="loose">
            {/* Info Banner */}
            <Banner status="info">
              <p>
                Click "Add Products to Bundle" to select multiple products. Choose items to bundle with each main product.
              </p>
            </Banner>

            {/* Error Banner */}
            {error && (
              <Banner status="critical">
                <p>{error}</p>
                <Button onClick={fetchProducts} plain>
                  Try again
                </Button>
              </Banner>
            )}

            {/* Success/Save Message */}
            {saveMessage && (
              <Banner status={saveMessage.startsWith("✅") ? "success" : "critical"}>
                <p>{saveMessage}</p>
              </Banner>
            )}

            {/* Action Buttons */}
            <div style={{ display: "flex", gap: "12px" }}>
              <Button
                primary
                onClick={handleSaveAll}
                disabled={selectedProducts.size === 0 || saving}
                loading={saving}
              >
                💾 Save All Bundles ({selectedProducts.size})
              </Button>
              <Button onClick={fetchProducts} disabled={loading}>
                🔄 Refresh
              </Button>
            </div>

            {/* Loading State */}
            {loading && (
              <Card>
                <div style={{ padding: "60px", textAlign: "center" }}>
                  <Spinner size="large" />
                  <div style={{ marginTop: "16px" }}>
                    <Text color="subdued">Loading products...</Text>
                  </div>
                </div>
              </Card>
            )}

            {/* No Products */}
            {!loading && products.length === 0 && (
              <Card>
                <div style={{ padding: "60px", textAlign: "center" }}>
                  <Text variant="headingMd" color="subdued">No products found</Text>
                </div>
              </Card>
            )}

            {/* Products List */}
            {!loading && products.length > 0 && (
              <div>
                {products.map((product) => {
                  const selectedCount = selectedProducts.get(product.id)?.length || 0;
                  const selectedIds = selectedProducts.get(product.id) || [];

                  return (
                    <Card key={product.id} sectioned>
                      <div style={{ 
                        display: "grid", 
                        gridTemplateColumns: "1fr 1fr", 
                        gap: "24px",
                        alignItems: "start"
                      }}>
                        
                        {/* LEFT SIDE - Main Product */}
                        <div style={{
                          padding: "20px",
                          backgroundColor: "#f9fafb",
                          borderRadius: "8px",
                          border: "1px solid #e5e7eb"
                        }}>
                          <Text variant="headingSm" fontWeight="semibold" as="h3">
                            Main Product
                          </Text>
                          
                          <div style={{ 
                            marginTop: "16px",
                            display: "flex",
                            gap: "16px",
                            alignItems: "center"
                          }}>
                            {product.featuredImage?.src ? (
                              <Thumbnail 
                                source={product.featuredImage.src} 
                                alt={product.title}
                                size="large"
                              />
                            ) : (
                              <div style={{ 
                                width: "80px", 
                                height: "80px", 
                                background: "#e5e7eb", 
                                borderRadius: "8px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "12px",
                                color: "#6b7280"
                              }}>
                                No Image
                              </div>
                            )}
                            
                            <div style={{ flex: 1 }}>
                              <Text variant="headingMd" fontWeight="semibold">
                                {product.title}
                              </Text>
                              <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "4px" }}>
                                <Text variant="bodySm" color="subdued">
                                  Price: ₹{product.variantPrice}
                                </Text>
                                <Text variant="bodySm" color="subdued">
                                  ID: {product.id}
                                </Text>
                              </div>
                              {selectedCount > 0 && (
                                <div style={{ marginTop: "12px" }}>
                                  <Badge status="success">{selectedCount} items bundled</Badge>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* RIGHT SIDE - Bundle Selection */}
                        <div style={{
                          padding: "20px",
                          backgroundColor: "#fffbeb",
                          borderRadius: "8px",
                          border: "1px solid #fbbf24"
                        }}>
                          <Text variant="headingSm" fontWeight="semibold" as="h3">
                            Bundle Products
                          </Text>
                          
                          {/* Add Products Button */}
                          <div style={{ marginTop: "16px" }}>
                            <Button 
                              primary
                              fullWidth
                              onClick={() => openProductModal(product.id)}
                            >
                              ➕ Add Products to Bundle
                            </Button>
                          </div>

                          {/* Selected Products List */}
                          {selectedCount > 0 ? (
                            <div style={{ marginTop: "20px" }}>
                              <Divider />
                              <div style={{ marginTop: "16px" }}>
                                <Text variant="bodySm" fontWeight="medium">
                                  Selected Products ({selectedCount}):
                                </Text>
                                
                                <div style={{
                                  marginTop: "12px",
                                  maxHeight: "350px",
                                  overflowY: "auto",
                                  backgroundColor: "white",
                                  borderRadius: "6px",
                                  border: "1px solid #e5e7eb",
                                  padding: "8px"
                                }}>
                                  {selectedIds.map((selectedId) => {
                                    const bundleProduct = products.find(p => p.id === selectedId);
                                    if (!bundleProduct) return null;
                                    
                                    return (
                                      <div
                                        key={selectedId}
                                        style={{
                                          padding: "12px",
                                          borderBottom: "1px solid #f3f4f6",
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "12px",
                                          backgroundColor: "#f0fdf4",
                                          borderRadius: "6px",
                                          marginBottom: "8px"
                                        }}
                                      >
                                        {bundleProduct.featuredImage?.src ? (
                                          <Thumbnail 
                                            source={bundleProduct.featuredImage.src} 
                                            alt={bundleProduct.title}
                                            size="small"
                                          />
                                        ) : (
                                          <div style={{ 
                                            width: "40px", 
                                            height: "40px", 
                                            background: "#e5e7eb", 
                                            borderRadius: "4px" 
                                          }} />
                                        )}
                                        
                                        <div style={{ flex: 1 }}>
                                          <Text variant="bodySm" fontWeight="medium">
                                            {bundleProduct.title}
                                          </Text>
                                          <Text variant="bodySm" color="subdued">
                                            ₹{bundleProduct.variantPrice}
                                          </Text>
                                        </div>

                                        <Button
                                          plain
                                          destructive
                                          onClick={() => handleProductSelect(product.id, selectedId)}
                                        >
                                          Remove
                                        </Button>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Save Button */}
                              <div style={{ marginTop: "16px" }}>
                                <Button
                                  primary
                                  fullWidth
                                  onClick={() => handleSaveBundle(product.id, product.title)}
                                  disabled={saving}
                                  loading={saving}
                                >
                                  💾 Save Bundle ({selectedCount} selected)
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div style={{
                              marginTop: "24px",
                              padding: "40px 20px",
                              textAlign: "center",
                              color: "#6b7280",
                              backgroundColor: "white",
                              borderRadius: "6px",
                              border: "1px dashed #d1d5db"
                            }}>
                              <Text variant="bodySm" color="subdued">
                                👆 Click "Add Products to Bundle" to start selecting products
                              </Text>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </Stack>
        </Layout.Section>
      </Layout>

      {/* Product Selection Modal */}
      <Modal
        open={modalActive}
        onClose={closeModal}
        title="Select Products for Bundle"
        primaryAction={{
          content: 'Done',
          onAction: closeModal,
        }}
        large
      >
        <Modal.Section>
          <Stack vertical spacing="loose">
            {/* Search */}
            <TextField
              placeholder="Search products by name or ID..."
              value={searchQuery}
              onChange={setSearchQuery}
              autoComplete="off"
              clearButton
              onClearButtonClick={() => setSearchQuery("")}
            />

            {/* Products Grid */}
            <div style={{
              maxHeight: "500px",
              overflowY: "auto",
              padding: "4px"
            }}>
              {getFilteredProducts(currentProductId).length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>
                  <Text variant="bodySm" color="subdued">
                    No products found
                  </Text>
                </div>
              ) : (
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                  gap: "12px"
                }}>
                  {getFilteredProducts(currentProductId).map((bundleProduct) => {
                    const isSelected = selectedProducts.get(currentProductId)?.includes(bundleProduct.id) || false;
                    
                    return (
                      <div
                        key={bundleProduct.id}
                        onClick={() => handleProductSelect(currentProductId, bundleProduct.id)}
                        style={{
                          backgroundColor: isSelected ? "#f0fdf4" : "white",
                          border: isSelected ? "2px solid #10b981" : "1px solid #e5e7eb",
                          borderRadius: "8px",
                          padding: "16px",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          display: "flex",
                          alignItems: "center",
                          gap: "12px"
                        }}
                      >
                        <Checkbox
                          checked={isSelected}
                          onChange={() => handleProductSelect(currentProductId, bundleProduct.id)}
                        />
                        
                        {bundleProduct.featuredImage?.src ? (
                          <Thumbnail 
                            source={bundleProduct.featuredImage.src} 
                            alt={bundleProduct.title}
                            size="medium"
                          />
                        ) : (
                          <div style={{ 
                            width: "60px", 
                            height: "60px", 
                            background: "#f3f4f6", 
                            borderRadius: "6px",
                            flexShrink: 0
                          }} />
                        )}
                        
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ 
                            fontWeight: 500, 
                            fontSize: "14px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap"
                          }}>
                            {bundleProduct.title}
                          </div>
                          <div style={{ 
                            color: "#6b7280", 
                            fontSize: "12px",
                            marginTop: "4px"
                          }}>
                            ₹{bundleProduct.variantPrice}
                          </div>
                          <div style={{ 
                            color: "#9ca3af", 
                            fontSize: "11px",
                            marginTop: "2px"
                          }}>
                            ID: {bundleProduct.id}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Count */}
            {currentProductId && selectedProducts.get(currentProductId)?.length > 0 && (
              <div style={{
                padding: "12px",
                backgroundColor: "#f0fdf4",
                borderRadius: "6px",
                textAlign: "center"
              }}>
                <Text variant="bodySm" fontWeight="medium" color="success">
                  ✅ {selectedProducts.get(currentProductId).length} product(s) selected
                </Text>
              </div>
            )}
          </Stack>
        </Modal.Section>
      </Modal>
    </Page>
  );
}