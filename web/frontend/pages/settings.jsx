import { Page, Layout, Card, Text, TextField, Button, Form, FormLayout } from "@shopify/polaris";
import { useState, useCallback } from "react";
import { TitleBar } from "@shopify/app-bridge-react";

export default function Settings() {
  const [enabled, setEnabled] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [widgetText, setWidgetText] = useState("Nivara Commerce LLP Extension Active");

  const handleEnabledChange = useCallback((value) => setEnabled(value), []);
  const handleApiKeyChange = useCallback((value) => setApiKey(value), []);
  const handleWidgetTextChange = useCallback((value) => setWidgetText(value), []);

  const handleSave = () => {
    console.log("Settings Saved", { enabled, apiKey, widgetText });
  };

  return (
    <Page>
      <TitleBar title="Theme App Extension Settings" />

      <Layout>
        <Layout.Section>
          <Card sectioned>
            <Text variant="headingMd" as="h2">Enable Theme Extension</Text>
            <Form>
              <FormLayout>
                <div className="flex items-center gap-4 mt-4">
                  <Text>Extension Status:</Text>
                  <Button
                    onClick={() => handleEnabledChange(!enabled)}
                    variant={enabled ? "primary" : "secondary"}
                  >
                    {enabled ? "Enabled" : "Disabled"}
                  </Button>
                </div>

                <TextField
                  label="API Key"
                  value={apiKey}
                  onChange={handleApiKeyChange}
                  autoComplete="off"
                />

                <TextField
                  label="Widget Text (shown on storefront)"
                  value={widgetText}
                  onChange={handleWidgetTextChange}
                />

                <Button onClick={handleSave} variant="primary">
                  Save Settings
                </Button>
              </FormLayout>
            </Form>
          </Card>
        </Layout.Section>

        <Layout.Section secondary>
          <Card sectioned>
            <Text variant="headingMd" as="h2">About This Extension</Text>
            <p className="mt-2">
              This Theme App Extension is developed by <strong>Nivara Commerce LLP</strong>,
              a Shopify development agency based in Mohali. Using this settings panel,
              you can enable or disable storefront features, manage API connectivity,
              and control the custom widget text displayed on your theme.
            </p>
            <p className="mt-4">
              If you need custom features, performance optimization, or Shopify public app
              development, our team can build scalable and reliable solutions.
            </p>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}