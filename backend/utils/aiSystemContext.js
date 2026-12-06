import Branding from "../models/admin/Branding.js";
import Location from "../models/admin/Location.js";
import PaymentMethod from "../models/admin/PaymentMethod.js";
import SystemSetting from "../models/admin/SystemSetting.js";

export const loadAiSystemContext = async () => {
  const [branding, general, locations, paymentMethods] = await Promise.all([
    Branding.findOne().select("metaTitle metaDescription").lean(),
    SystemSetting.findOne({ key: "general" }).select("value").lean(),
    Location.find({
      isOperational: true,
      type: { $in: ["town", "city", "area"] },
    })
      .select("name county type")
      .sort({ name: 1 })
      .lean(),
    PaymentMethod.find({ enabled: true })
      .select("name label usedFor")
      .sort({ name: 1 })
      .lean(),
  ]);

  const settings = general?.value || {};

  return {
    name: settings.appName || branding?.metaTitle || "Digital Safaris",
    tagline: settings.tagline || branding?.metaDescription || null,
    currency: settings.currency || "KES",
    timezone: settings.timezone || "Africa/Nairobi",
    websiteUrl: settings.websiteUrl || null,
    customerAppUrl: settings.clientUrl || null,
    partnerPortalUrl: settings.partnerUrl || null,
    supportEmail: settings.supportEmail || null,
    supportPhone: settings.supportPhone || null,
    locations,
    paymentMethods,
  };
};

export const formatAiSystemContext = (context) => {
  const parts = [
    "PUBLIC PLATFORM DETAILS:",
    `- Platform: ${context.name}`,
    context.tagline && `- Tagline: ${context.tagline}`,
    `- Currency: ${context.currency}`,
    `- Time zone: ${context.timezone}`,
    context.websiteUrl && `- Website: ${context.websiteUrl}`,
    context.customerAppUrl && `- Customer app: ${context.customerAppUrl}`,
    context.partnerPortalUrl && `- Partner portal: ${context.partnerPortalUrl}`,
    context.supportEmail && `- Support email: ${context.supportEmail}`,
    context.supportPhone && `- Support phone: ${context.supportPhone}`,
  ].filter(Boolean);

  if (context.paymentMethods.length) {
    parts.push(
      "",
      "ENABLED PAYMENT METHODS:",
      ...context.paymentMethods.map(
        (method) =>
          `- ${method.label || method.name}${method.usedFor?.length ? ` (${method.usedFor.join(", ")})` : ""}`
      )
    );
  } else {
    parts.push("", "ENABLED PAYMENT METHODS: none listed.");
  }

  if (context.locations.length) {
    parts.push(
      "",
      "OPERATIONAL LOCATIONS:",
      ...context.locations.map(
        (location) =>
          `- ${location.name}${location.county ? ` (${location.county})` : ""}`
      )
    );
  } else {
    parts.push("", "OPERATIONAL LOCATIONS: none listed.");
  }

  return parts.join("\n");
};
