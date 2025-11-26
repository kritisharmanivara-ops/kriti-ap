export default function setupCompanyRoutes(app) {
  // Company info endpoint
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

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      company: "Nivara Commerce LLP",
    });
  });

  // Home API endpoint
  app.get("/api/home", async (_req, res) => {
    res.json({
      message: "API connected successfully",
      timestamp: new Date().toISOString(),
      status: "ok",
    });
  });
}
