-- ============================================================
-- PS-30: Modular Component Showcase — PostgreSQL Schema
-- ============================================================

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
    id              BIGSERIAL PRIMARY KEY,
    username        VARCHAR(50)  UNIQUE NOT NULL,
    email           VARCHAR(100) UNIQUE NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    role            VARCHAR(20)  NOT NULL DEFAULT 'VIEWER',
    avatar_url      VARCHAR(500),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Categories
CREATE TABLE IF NOT EXISTS categories (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100) UNIQUE NOT NULL,
    slug            VARCHAR(100) UNIQUE NOT NULL,
    description     TEXT,
    icon            VARCHAR(50),
    display_order   INT DEFAULT 0,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Components
CREATE TABLE IF NOT EXISTS components (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(150) NOT NULL,
    slug            VARCHAR(150) UNIQUE NOT NULL,
    category_id     BIGINT REFERENCES categories(id) ON DELETE SET NULL,
    author_id       BIGINT REFERENCES users(id) ON DELETE SET NULL,
    framework       VARCHAR(50) NOT NULL DEFAULT 'React',
    code_snippet    TEXT NOT NULL,
    preview_html    TEXT,
    props_schema    JSONB,
    tags            TEXT[],
    version         VARCHAR(20) DEFAULT '1.0.0',
    status          VARCHAR(20) DEFAULT 'DRAFT',
    download_count  INT DEFAULT 0,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Component Ratings
CREATE TABLE IF NOT EXISTS component_ratings (
    id              BIGSERIAL PRIMARY KEY,
    component_id    BIGINT REFERENCES components(id) ON DELETE CASCADE,
    user_id         BIGINT REFERENCES users(id) ON DELETE CASCADE,
    rating          INT CHECK (rating >= 1 AND rating <= 5),
    review          TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(component_id, user_id)
);

-- Indexes
CREATE INDEX idx_components_category   ON components(category_id);
CREATE INDEX idx_components_author     ON components(author_id);
CREATE INDEX idx_components_status     ON components(status);
CREATE INDEX idx_components_framework  ON components(framework);
CREATE INDEX idx_components_tags       ON components USING GIN(tags);
CREATE INDEX idx_ratings_component     ON component_ratings(component_id);

-- ============================================================
-- Seed Data
-- ============================================================

-- Password: "admin123" (BCrypt hash)
INSERT INTO users (username, email, password_hash, role) VALUES
    ('admin',       'admin@showcase.dev',       '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN'),
    ('contributor1', 'contributor@showcase.dev', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'CONTRIBUTOR'),
    ('viewer1',     'viewer@showcase.dev',      '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'VIEWER');

INSERT INTO categories (name, slug, description, icon, display_order) VALUES
    ('Buttons',     'buttons',     'Interactive button components with animations',       'mouse-pointer', 1),
    ('Forms',       'forms',       'Input fields, selects, checkboxes, and form layouts', 'file-text',     2),
    ('Navigation',  'navigation',  'Navbars, sidebars, breadcrumbs, and tabs',           'menu',          3),
    ('Data Display','data-display','Tables, cards, lists, and data grids',                'table',         4),
    ('Feedback',    'feedback',    'Alerts, toasts, modals, and progress indicators',     'bell',          5),
    ('Layout',      'layout',      'Grids, containers, dividers, and spacing utilities',  'layout',        6),
    ('Charts',      'charts',      'Bar charts, line charts, pie charts, and dashboards', 'bar-chart',     7),
    ('Media',       'media',       'Image galleries, carousels, and video players',       'image',         8);

INSERT INTO components (name, slug, category_id, author_id, framework, code_snippet, preview_html, props_schema, tags, version, status, download_count) VALUES
(
    'Gradient Button', 'gradient-button', 1, 2, 'React',
    'import React from "react";

const GradientButton = ({ children, variant = "primary", size = "md", onClick }) => {
  const variants = {
    primary: "linear-gradient(135deg, #6C3CE1, #A855F7)",
    secondary: "linear-gradient(135deg, #3B82F6, #06B6D4)",
    danger: "linear-gradient(135deg, #EF4444, #F97316)"
  };
  const sizes = { sm: "8px 16px", md: "12px 24px", lg: "16px 32px" };

  return (
    <button
      onClick={onClick}
      style={{
        background: variants[variant],
        padding: sizes[size],
        border: "none",
        borderRadius: "12px",
        color: "#fff",
        fontWeight: 600,
        cursor: "pointer",
        transition: "transform 0.2s, box-shadow 0.2s",
      }}
      onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 25px rgba(108,60,225,0.4)"; }}
      onMouseLeave={e => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "none"; }}
    >
      {children}
    </button>
  );
};

export default GradientButton;',
    '<button style="background:linear-gradient(135deg,#6C3CE1,#A855F7);padding:12px 24px;border:none;border-radius:12px;color:#fff;font-weight:600;cursor:pointer;">Click Me</button>',
    '{"type":"object","properties":{"variant":{"type":"string","enum":["primary","secondary","danger"],"default":"primary"},"size":{"type":"string","enum":["sm","md","lg"],"default":"md"},"children":{"type":"string","default":"Click Me"}}}',
    ARRAY['button', 'gradient', 'animated', 'hover'],
    '1.0.0', 'PUBLISHED', 142
),
(
    'Glass Card', 'glass-card', 4, 2, 'React',
    'import React from "react";

const GlassCard = ({ title, description, icon, children }) => {
  return (
    <div style={{
      background: "rgba(255,255,255,0.05)",
      backdropFilter: "blur(20px)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "20px",
      padding: "28px",
      transition: "transform 0.3s, border-color 0.3s",
    }}
    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.borderColor = "rgba(108,60,225,0.5)"; }}
    onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}
    >
      {icon && <div style={{ fontSize: "2rem", marginBottom: "12px" }}>{icon}</div>}
      {title && <h3 style={{ color: "#fff", marginBottom: "8px" }}>{title}</h3>}
      {description && <p style={{ color: "rgba(255,255,255,0.6)", lineHeight: 1.6 }}>{description}</p>}
      {children}
    </div>
  );
};

export default GlassCard;',
    '<div style="background:rgba(255,255,255,0.05);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.1);border-radius:20px;padding:28px;"><h3 style="color:#fff;">Glass Card</h3><p style="color:rgba(255,255,255,0.6);">A beautiful glassmorphism card component.</p></div>',
    '{"type":"object","properties":{"title":{"type":"string","default":"Card Title"},"description":{"type":"string","default":"Card description text"},"icon":{"type":"string","default":"✨"}}}',
    ARRAY['card', 'glass', 'glassmorphism', 'display'],
    '1.0.0', 'PUBLISHED', 98
),
(
    'Animated Input', 'animated-input', 2, 2, 'React',
    'import React, { useState } from "react";

const AnimatedInput = ({ label, type = "text", placeholder, required }) => {
  const [focused, setFocused] = useState(false);
  const [value, setValue] = useState("");

  return (
    <div style={{ position: "relative", marginBottom: "20px" }}>
      <label style={{
        position: "absolute",
        left: "16px",
        top: focused || value ? "6px" : "50%",
        transform: focused || value ? "none" : "translateY(-50%)",
        fontSize: focused || value ? "11px" : "14px",
        color: focused ? "#6C3CE1" : "rgba(255,255,255,0.4)",
        transition: "all 0.2s ease",
        pointerEvents: "none",
      }}>
        {label} {required && "*"}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: "100%",
          padding: "20px 16px 8px",
          background: "rgba(255,255,255,0.05)",
          border: `2px solid ${focused ? "#6C3CE1" : "rgba(255,255,255,0.1)"}`,
          borderRadius: "12px",
          color: "#fff",
          fontSize: "14px",
          outline: "none",
          transition: "border-color 0.2s",
          boxSizing: "border-box",
        }}
      />
    </div>
  );
};

export default AnimatedInput;',
    '<div style="position:relative;"><input style="width:100%;padding:20px 16px 8px;background:rgba(255,255,255,0.05);border:2px solid rgba(255,255,255,0.1);border-radius:12px;color:#fff;font-size:14px;" placeholder="Enter text..." /></div>',
    '{"type":"object","properties":{"label":{"type":"string","default":"Email Address"},"type":{"type":"string","enum":["text","email","password","number"],"default":"text"},"required":{"type":"boolean","default":false}}}',
    ARRAY['input', 'form', 'animated', 'floating-label'],
    '1.0.0', 'PUBLISHED', 76
);
