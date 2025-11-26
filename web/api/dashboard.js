export default function setupDashboardRoutes(app, shopify) {
  // Get dashboard stats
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
}
