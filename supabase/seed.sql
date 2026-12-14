-- ==============================================================================
-- NEXORA — Initial Demo Catalog Seed for Supabase
-- Run this AFTER supabase/schema.sql in Supabase SQL Editor
-- Note: All sample products are flagged is_demo = true until replaced in Admin
-- ==============================================================================

insert into public.categories (slug, name, description, icon) values
  ('business-software', 'Business Software', 'CRM suites, ERP workflows, client portals, and operations platforms built to scale companies.', 'Briefcase'),
  ('productivity-tools', 'Productivity Tools', 'Project workspaces, async docs, time tracking, and high-velocity team collaboration apps.', 'Zap'),
  ('ai-software', 'AI Software', 'Enterprise copilots, document intelligence, workflow automation, and voice synthesis.', 'Sparkles'),
  ('marketing-tools', 'Marketing Tools', 'Lifecycle email engines, SEO intelligence, attribution analytics, and conversion suites.', 'Megaphone'),
  ('design-software', 'Design Software', 'Vector UI studios, interactive prototyping systems, asset managers, and brand kits.', 'Palette'),
  ('development-tools', 'Development Tools', 'API observability, local database clients, CI/CD accelerators, and cloud deployment tools.', 'Code2'),
  ('security-software', 'Security Software', 'Zero-trust password vaults, endpoint protection, compliance monitoring, and VPN gateways.', 'ShieldCheck'),
  ('accounting-software', 'Accounting Software', 'Automated GST & tax invoicing, payroll ledgers, expense reconciliation, and cashflow forecasting.', 'Calculator')
on conflict (slug) do nothing;

insert into public.products (
  slug, name, tagline, short_description, description, category_slug, category_name,
  developer, version, original_price_inr, discounted_price_inr, original_price_usd, discounted_price_usd,
  rating, review_count, sales_count, is_featured, is_best_selling, is_demo, availability,
  image_url, gallery_urls, features, system_requirements, license_info, faqs, download_url
) values
  (
    'nexaflow-crm-enterprise',
    'NexaFlow CRM Pro',
    'Unified revenue pipeline & B2B customer operations',
    'Manage leads, deal stages, automated follow-ups, and team quotas in one clean workspace.',
    'NexaFlow CRM Pro is a modern customer relationship platform engineered for startups, agencies, and mid-market sales teams.',
    'business-software', 'Business Software', 'Nexora Labs', '4.2.0',
    12999, 7999, 159, 99, 4.9, 142, 1280, true, true, true, 'instant_delivery',
    '/images/products/nexaflow-crm.svg',
    '["/images/products/nexaflow-crm.svg"]'::jsonb,
    '["Unlimited custom deal pipelines","Two-way Gmail & Microsoft 365 sync","Role-based permissions for 10 seats","Real-time revenue forecasting"]'::jsonb,
    '{"os":"Windows 10/11, macOS 13+, Linux, Web","processor":"Dual-core 1.8 GHz","memory":"4 GB RAM","storage":"500 MB","internet":"Broadband required"}'::jsonb,
    '{"type":"Annual Business License (10 Seats)","duration":"12 Months","devices":"Up to 10 team members","delivery":"Instant License Key","updates":"All v4.x updates included"}'::jsonb,
    '[{"question":"Can I import contacts from HubSpot or Zoho?","answer":"Yes, guided CSV and API import is built in."}]'::jsonb,
    'https://downloads.nexora.io/demo/nexaflow-crm-v4.2.zip'
  ),
  (
    'pulseboard-workspace',
    'PulseBoard Workspace',
    'High-speed issue tracking, sprints & team documentation',
    'Keyboard-first project tracking, cycle planning, and company wikis built for focused teams.',
    'PulseBoard Workspace brings Linear-grade speed to everyday project management with offline-capable sync.',
    'productivity-tools', 'Productivity Tools', 'Pulse Systems Inc.', '3.8.1',
    7999, 4499, 99, 55, 4.9, 198, 1840, true, true, true, 'instant_delivery',
    '/images/products/pulseboard.svg',
    '["/images/products/pulseboard.svg"]'::jsonb,
    '["Sub-50ms local-first performance","Automated sprint cycles","Collaborative markdown docs","GitHub & Slack integrations"]'::jsonb,
    '{"os":"Windows 10+, macOS 12+, Ubuntu 20.04+","processor":"64-bit x86 or ARM64","memory":"4 GB RAM","storage":"350 MB","internet":"Offline-capable"}'::jsonb,
    '{"type":"Annual Pro Team License","duration":"12 Months","devices":"Up to 5 team members","delivery":"Instant Digital Key","updates":"Continuous releases included"}'::jsonb,
    '[]'::jsonb,
    'https://downloads.nexora.io/demo/pulseboard-v3.8.zip'
  ),
  (
    'synthai-copilot-suite',
    'SynthAI Copilot Suite',
    'Private AI document analysis, writing & workflow automation',
    'Summarize contracts, draft proposals, and automate repetitive knowledge work with zero data training.',
    'SynthAI Copilot Suite equips professionals and companies with private, SOC2-aligned AI workflows.',
    'ai-software', 'AI Software', 'SynthAI Research', '2.5.0',
    14999, 8999, 179, 109, 4.8, 164, 1510, true, true, true, 'instant_delivery',
    '/images/products/synthai.svg',
    '["/images/products/synthai.svg"]'::jsonb,
    '["Zero data retention","Batch PDF/DOCX/XLSX processing","Reusable prompt templates","REST API & webhooks"]'::jsonb,
    '{"os":"Windows 11, macOS 13+, Web","processor":"Modern multi-core CPU","memory":"8 GB RAM","storage":"1 GB","internet":"Required"}'::jsonb,
    '{"type":"Annual Commercial License","duration":"12 Months","devices":"3 workstations per seat","delivery":"Instant Activation Token","updates":"All upgrades included"}'::jsonb,
    '[]'::jsonb,
    'https://downloads.nexora.io/demo/synthai-suite-v2.5.zip'
  ),
  (
    'vectra-ui-studio',
    'Vectra UI Studio',
    'Precision vector interface design & token handoff',
    'Design responsive SaaS interfaces, interactive prototypes, and export production Tailwind tokens.',
    'Vectra UI Studio gives solo designers and product squads a perpetual desktop and cloud design environment.',
    'design-software', 'Design Software', 'Vectra Creative Software', '5.1.2',
    9999, 5999, 119, 69, 4.8, 112, 940, true, false, true, 'instant_delivery',
    '/images/products/vectra-ui.svg',
    '["/images/products/vectra-ui.svg"]'::jsonb,
    '["GPU vector canvas","Tailwind CSS token sync","Interactive animation timeline","Offline desktop editor"]'::jsonb,
    '{"os":"Windows 10/11, macOS 13+","processor":"Intel i5 / Apple M1","memory":"8 GB RAM","storage":"1.5 GB","internet":"Activation only"}'::jsonb,
    '{"type":"Lifetime Perpetual License","duration":"Lifetime","devices":"2 machines","delivery":"Instant Serial Key","updates":"All v5.x updates"}'::jsonb,
    '[]'::jsonb,
    'https://downloads.nexora.io/demo/vectra-ui-v5.1.zip'
  )
on conflict (slug) do nothing;
