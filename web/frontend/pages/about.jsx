import { Card, Page, Layout, TextContainer, Text } from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

export default function AboutCompany() {
  return (
    <Page>
      <TitleBar title="About Nivara Commerce LLP" />

      <Layout>

        {/* LEFT SECTION – About + Mission + Vision + Values */}
        <Layout.Section>
          
          {/* About Company */}
          <Card sectioned>
            <Text variant="headingLg" as="h2">
              About Nivara Commerce LLP
            </Text>

            <TextContainer spacing="loose">
              <p>
                Nivara Commerce LLP is a leading eCommerce development agency 
                based in Mohali, India. We specialize in creating scalable Shopify stores, 
                custom apps, multi-vendor systems, and end-to-end digital commerce solutions.
              </p>
              <p>
                With years of experience and a strong technical team, we help businesses 
                launch, optimize, and grow their online presence through 
                high-performance and modern technology solutions.
              </p>
            </TextContainer>
          </Card>

          {/* Mission */}
          <Card sectioned>
            <Text variant="headingLg" as="h2">
              Our Mission
            </Text>

            <TextContainer>
              <p>
                To empower global businesses with innovative, reliable, and 
                future-ready digital solutions that accelerate growth and create value.
              </p>
            </TextContainer>
          </Card>

          {/* Vision */}
          <Card sectioned>
            <Text variant="headingLg" as="h2">
              Our Vision
            </Text>

            <TextContainer>
              <p>
                To become one of the most trusted global agencies for Shopify 
                and eCommerce development—delivering advanced, scalable, 
                and user-friendly solutions.
              </p>
            </TextContainer>
          </Card>

          {/* Core Values */}
          <Card sectioned>
            <Text variant="headingLg" as="h2">
              Our Core Values
            </Text>

            <TextContainer>
              <ul style={{ marginLeft: 20, lineHeight: "1.6" }}>
                <li>💡 Innovation & Creativity</li>
                <li>⚙️ Transparency & Reliability</li>
                <li>📈 Long-term Growth Mindset</li>
                <li>🛠️ Quality-driven Execution</li>
                <li>🌍 Client-first Approach</li>
              </ul>
            </TextContainer>
          </Card>

        </Layout.Section>

        {/* RIGHT SECTION – Services + Tech Stack + Why Choose Us + Contact */}
        <Layout.Section secondary>

          {/* Services */}
          <Card sectioned>
            <Text variant="headingMd" as="h2">
              What We Do
            </Text>

            <TextContainer>
              <ul style={{ marginLeft: 20, lineHeight: "1.6" }}>
                <li>🎨 Shopify Custom Websites</li>
                <li>🧩 Shopify Public & Custom App Development</li>
                <li>🏪 Multi-Vendor Marketplace Setup</li>
                <li>⚡ Performance Optimization & Speed Enhancements</li>
                <li>🔄 API Integrations & Automation</li>
                <li>🛒 WordPress / WooCommerce Development</li>
                <li>🛠️ Custom Theme Development</li>
              </ul>
            </TextContainer>
          </Card>

          {/* Technology Stack */}
          <Card sectioned>
            <Text variant="headingMd" as="h2">
              Our Technology Stack
            </Text>

            <TextContainer>
              <ul style={{ marginLeft: 20, lineHeight: "1.6" }}>
                <li>Shopify & Shopify Hydrogen</li>
                <li>Node.js & Express</li>
                <li>React & Next.js</li>
                <li>Liquid Template Engine</li>
                <li>MySQL, MongoDB, Firebase</li>
                <li>REST & GraphQL APIs</li>
              </ul>
            </TextContainer>
          </Card>

          {/* Why Choose Us */}
          <Card sectioned>
            <Text variant="headingMd" as="h2">
              Why Choose Us?
            </Text>

            <TextContainer>
              <ul style={{ marginLeft: 20, lineHeight: "1.6" }}>
                <li>✔ Skilled & experienced Shopify experts</li>
                <li>✔ Fast turnaround time</li>
                <li>✔ Affordable & transparent pricing</li>
                <li>✔ Premium quality & modern development standards</li>
                <li>✔ Dedicated support for all clients</li>
              </ul>
            </TextContainer>
          </Card>

          {/* Contact Info */}
          <Card sectioned>
            <Text variant="headingMd" as="h2">
              Contact Information
            </Text>

            <TextContainer>
              <p><strong>Company:</strong> Nivara Commerce LLP</p>
              <p><strong>Location:</strong> Mohali, Punjab, India</p>
              <p><strong>Email:</strong> support@nivaracommerce.com</p>
              <p><strong>Website:</strong> www.nivaracommerce.com</p>
            </TextContainer>
          </Card>

        </Layout.Section>

      </Layout>
    </Page>
  );
}
