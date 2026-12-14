export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "NEXORA",
  legalName: "Nexora Digital Solutions Pvt. Ltd.",
  tagline: "Discover the Right Software to Grow Your Business.",
  description:
    "International digital software marketplace delivering genuine SaaS tools, productivity applications, and verified enterprise licenses with instant delivery.",
  supportEmail: "support@nexora.io",
  salesEmail: "sales@nexora.io",
  phone: "+91 80 4129 8840",
  address: "Level 9, Prestige Trade Tower, Bengaluru 560001, India",
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  copyrightYear: new Date().getFullYear(),
  social: {
    twitter: "https://x.com",
    linkedin: "https://linkedin.com",
    github: "https://github.com",
  },
} as const;
