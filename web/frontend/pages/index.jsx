import { useEffect, useState } from "react";
import {
  Page,
  Card,
  Layout,
  Text,
  Stack,
  Badge,
  Button,
  Banner,
  List,
  Divider,
  SkeletonBodyText,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

export default function HomePage() {
  const [apiData, setApiData] = useState(null);
  const [productCount, setProductCount] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch all dashboard data
  const fetchData = async () => {
    setLoading(true);
    try {
      // Home Status API
      const homeRes = await fetch("/api/home");
      const homeData = await homeRes.json();
      setApiData(homeData);

      // Product Count
      const countRes = await fetch("/api/products/count");
      const countData = await countRes.json();
      setProductCount(countData.count);

      // Dashboard Stats
      const statsRes = await fetch("/api/dashboard/stats");
      const statsData = await statsRes.json();
      setStats(statsData);

    } catch (error) {
      console.error("Error fetching dashboard:", error);
      setApiData({ message: "API connection failed", status: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Create Product Button
  const handleCreateProduct = async () => {
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      if (data.success) {
        alert("Product created successfully!");
        fetchData(); // Refresh dashboard
      } else {
        alert("Failed: " + data.error);
      }
    } catch (error) {
      console.error("Product create error:", error);
    }
  };

  return (
    <Page title="Nivara Commerce LLP - Dashboard">
      <TitleBar title="Nivara Commerce LLP" />

      <Layout>
        <Layout.Section>
          <Stack vertical spacing="loose">

            {/* Home Welcome Banner */}
            <Banner status="info">
              <p>
                Welcome to Nivara Commerce LLP Dashboard.{" "}
                {productCount === 0
                  ? "Start by creating your first product!"
                  : "Everything is running smoothly."}
              </p>
            </Banner>

            {/* Stats Row */}
            <Layout>
              {/* Products Card */}
              <Layout.Section oneThird>
                <Card sectioned>
                  <Stack vertical spacing="tight">
                    <Text variant="headingMd">Total Products</Text>
                    {loading ? (
                      <SkeletonBodyText lines={1} />
                    ) : (
                      <Text variant="heading2xl">{productCount || 0}</Text>
                    )}
                    <Badge status="success">Active</Badge>
                  </Stack>
                </Card>
              </Layout.Section>

              {/* Orders Card */}
              <Layout.Section oneThird>
                <Card sectioned>
                  <Stack vertical spacing="tight">
                    <Text variant="headingMd">Orders Today</Text>
                    {loading ? (
                      <SkeletonBodyText lines={1} />
                    ) : (
                      <Text variant="heading2xl">{stats?.ordersToday || 0}</Text>
                    )}
                    <Badge status="info">Updated</Badge>
                  </Stack>
                </Card>
              </Layout.Section>

              {/* Revenue Card */}
              <Layout.Section oneThird>
                <Card sectioned>
                  <Stack vertical spacing="tight">
                    <Text variant="headingMd">Revenue (MTD)</Text>
                    {loading ? (
                      <SkeletonBodyText lines={1} />
                    ) : (
                      <Text variant="heading2xl">
                        ₹{stats?.revenue || "0.00"}
                      </Text>
                    )}
                    <Badge status={stats?.revenue > 0 ? "success" : "attention"}>
                      {stats?.revenue > 0 ? "+12.5%" : "No sales yet"}
                    </Badge>
                  </Stack>
                </Card>
              </Layout.Section>

              <Layout.Section>
            {/* Quick Actions */}
            <Card title="Quick Actions" sectioned>
              <Stack distribution="fillEvenly">
                <Button primary onClick={handleCreateProduct}>
                  🛍️ Create Product
                </Button>
                <Button onClick={fetchData}>🔄 Refresh Data</Button>
              </Stack>
            </Card>

            {/* Getting Started (Only when empty store) */}
            {productCount === 0 && !loading && (
              <Banner status="warning">
                <Text fontWeight="semibold">🚀 Getting Started</Text>
                <List type="bullet">
                  <List.Item>0 Products — Create your first product.</List.Item>
                  <List.Item>0 Orders — No orders placed today.</List.Item>
                  <List.Item>₹0 Revenue — Revenue updates automatically.</List.Item>
                </List>
              </Banner>
            )}
              </Layout.Section>
                            </Layout>
            {/* Main Section */}
            <Layout>

              {/* System Status */}
              <Layout.Section>
                <Card title="System Status" sectioned>
                  <Stack vertical>
                    <Stack distribution="equalSpacing">
                      <Text>API Connection:</Text>
                      <Badge
                        status={
                          apiData?.status === "ok" ? "success" : "critical"
                        }
                      >
                        {apiData?.status === "ok"
                          ? "Connected"
                          : "Disconnected"}
                      </Badge>
                    </Stack>
                    <Divider />
                    <Text color="subdued">
                      {apiData?.message || "Connecting..."}
                    </Text>
                    {apiData?.timestamp && (
                      <Text color="subdued">
                        Last updated:{" "}
                        {new Date(apiData.timestamp).toLocaleTimeString()}
                      </Text>
                    )}
                  </Stack>
                </Card>
              </Layout.Section>

              {/* Sidebar */}
              <Layout.Section secondary>
                <Card title="Nivara Commerce LLP" sectioned>
                  <List>
                    <List.Item>Product Management</List.Item>
                    <List.Item>Order Processing</List.Item>
                    <List.Item>Inventory Control</List.Item>
                    <List.Item>Analytics & Reporting</List.Item>
                  </List>
                </Card>

                {/* Recent Activity */}
                <div style={{ marginTop: 16 }}>
                  <Card title="Recent Activity" sectioned>
                    <Stack vertical>
                      {loading ? (
                        <SkeletonBodyText lines={3} />
                      ) : stats?.recentActivity ? (
                        stats.recentActivity.map((a, i) => (
                          <Text key={i} color="subdued">• {a}</Text>
                        ))
                      ) : (
                        <>
                          <Text color="subdued">• Dashboard loaded</Text>
                          <Text color="subdued">• System online</Text>
                        </>
                      )}
                    </Stack>
                  </Card>
                </div>
              </Layout.Section>

            </Layout>
          </Stack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
