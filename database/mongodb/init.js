// ============================================================
// PS-30: Modular Component Showcase — MongoDB Initialization
// ============================================================

// Switch to the showcase database
db = db.getSiblingDB('showcase');

// ============================================================
// 1. component_descriptions
// ============================================================
db.createCollection('component_descriptions');

db.component_descriptions.createIndex({ component_id: 1 }, { unique: true });
db.component_descriptions.createIndex({ keywords: 1 });
db.component_descriptions.createIndex({ "$**": "text" });  // Full-text search index

db.component_descriptions.insertMany([
  {
    component_id: 1,
    title: "Gradient Button",
    description: "A fully customizable button component featuring smooth gradient backgrounds with hover lift animations. Supports multiple variants (primary, secondary, danger) and sizes (sm, md, lg). Perfect for call-to-action sections, forms, and interactive UI elements.",
    usage_guide: "## Installation\n\n```jsx\nimport GradientButton from './components/GradientButton';\n```\n\n## Basic Usage\n\n```jsx\n<GradientButton variant=\"primary\" size=\"md\" onClick={handleClick}>\n  Click Me\n</GradientButton>\n```\n\n## Variants\n\n- **primary** — Purple gradient (default)\n- **secondary** — Blue gradient\n- **danger** — Red-orange gradient\n\n## Sizes\n\n- **sm** — Small padding\n- **md** — Medium padding (default)\n- **lg** — Large padding",
    api_reference: "| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| variant | string | 'primary' | Color variant: primary, secondary, danger |\n| size | string | 'md' | Button size: sm, md, lg |\n| children | ReactNode | — | Button content |\n| onClick | function | — | Click handler |",
    examples: [
      { title: "Primary Button", code: "<GradientButton variant=\"primary\">Submit</GradientButton>" },
      { title: "Danger Button", code: "<GradientButton variant=\"danger\" size=\"lg\">Delete</GradientButton>" },
      { title: "Small Secondary", code: "<GradientButton variant=\"secondary\" size=\"sm\">Learn More</GradientButton>" }
    ],
    keywords: ["button", "gradient", "animated", "hover", "click", "cta", "interactive", "primary", "form"],
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    component_id: 2,
    title: "Glass Card",
    description: "A modern glassmorphism card component with frosted-glass effect using backdrop-filter blur. Features smooth hover animations with lift effect and purple border glow. Ideal for displaying content blocks, feature highlights, and dashboard widgets in dark-themed UIs.",
    usage_guide: "## Installation\n\n```jsx\nimport GlassCard from './components/GlassCard';\n```\n\n## Basic Usage\n\n```jsx\n<GlassCard title=\"Feature\" description=\"Description text\" icon=\"✨\">\n  <p>Additional content</p>\n</GlassCard>\n```\n\n## Tips\n\n- Works best on dark backgrounds\n- Nest other components inside for rich layouts\n- Combine with grid for dashboard layouts",
    api_reference: "| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| title | string | — | Card heading |\n| description | string | — | Card body text |\n| icon | ReactNode | — | Icon/emoji displayed at top |\n| children | ReactNode | — | Additional content |",
    examples: [
      { title: "Feature Card", code: "<GlassCard title=\"Fast\" description=\"Lightning quick performance\" icon=\"⚡\" />" },
      { title: "With Children", code: "<GlassCard title=\"Stats\"><p>1,234 users</p></GlassCard>" }
    ],
    keywords: ["card", "glass", "glassmorphism", "blur", "display", "container", "widget", "dashboard", "dark"],
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    component_id: 3,
    title: "Animated Input",
    description: "A sleek floating-label input component with smooth CSS transitions. The label animates from placeholder position to a floating position on focus or when the field has a value. Features a purple focus border that matches the design system. Suitable for modern forms and authentication pages.",
    usage_guide: "## Installation\n\n```jsx\nimport AnimatedInput from './components/AnimatedInput';\n```\n\n## Basic Usage\n\n```jsx\n<AnimatedInput label=\"Email Address\" type=\"email\" required />\n```\n\n## Supported Types\n\n- text, email, password, number\n\n## Form Integration\n\n```jsx\n<form>\n  <AnimatedInput label=\"Username\" required />\n  <AnimatedInput label=\"Password\" type=\"password\" required />\n  <GradientButton>Sign In</GradientButton>\n</form>\n```",
    api_reference: "| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| label | string | — | Floating label text |\n| type | string | 'text' | Input type |\n| placeholder | string | — | Fallback placeholder |\n| required | boolean | false | Show required asterisk |",
    examples: [
      { title: "Email Field", code: "<AnimatedInput label=\"Email\" type=\"email\" required />" },
      { title: "Password Field", code: "<AnimatedInput label=\"Password\" type=\"password\" />" }
    ],
    keywords: ["input", "form", "animated", "floating-label", "text-field", "focus", "validation", "auth", "login"],
    created_at: new Date(),
    updated_at: new Date()
  }
]);

// ============================================================
// 2. component_embeddings (for vector search)
// ============================================================
db.createCollection('component_embeddings');

db.component_embeddings.createIndex({ component_id: 1 }, { unique: true });

// Placeholder embeddings (384-dim would be generated by sentence-transformers in production)
db.component_embeddings.insertMany([
  {
    component_id: 1,
    text_content: "Gradient button with hover animations for forms and call-to-action sections. Supports primary, secondary, and danger color variants with smooth lift effect on hover.",
    embedding: [],  // Will be populated by the search service
    created_at: new Date()
  },
  {
    component_id: 2,
    text_content: "Glassmorphism card with frosted blur effect for displaying content blocks, feature highlights, and dashboard widgets. Dark theme optimized with hover glow animation.",
    embedding: [],
    created_at: new Date()
  },
  {
    component_id: 3,
    text_content: "Animated floating label input field for modern forms and authentication pages. Smooth CSS transitions on focus with purple accent border.",
    embedding: [],
    created_at: new Date()
  }
]);

// ============================================================
// 3. usage_logs (analytics)
// ============================================================
db.createCollection('usage_logs');

db.usage_logs.createIndex({ component_id: 1 });
db.usage_logs.createIndex({ user_id: 1 });
db.usage_logs.createIndex({ action: 1 });
db.usage_logs.createIndex({ timestamp: -1 });
// TTL index: auto-delete logs older than 90 days
db.usage_logs.createIndex({ timestamp: 1 }, { expireAfterSeconds: 7776000 });

db.usage_logs.insertMany([
  { component_id: 1, user_id: 3, action: "VIEW",      metadata: { source: "explore" },   timestamp: new Date() },
  { component_id: 1, user_id: 3, action: "COPY_CODE",  metadata: { source: "detail" },    timestamp: new Date() },
  { component_id: 2, user_id: 3, action: "VIEW",      metadata: { source: "search", query: "glass card" }, timestamp: new Date() },
  { component_id: 2, user_id: 3, action: "PREVIEW",   metadata: { source: "detail" },     timestamp: new Date() },
  { component_id: 3, user_id: 3, action: "VIEW",      metadata: { source: "explore" },   timestamp: new Date() }
]);

print("✅ MongoDB initialized: showcase database with 3 collections and seed data.");
