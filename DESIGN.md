---
name: LockBox
colors:
  primary: "#6366F1"
  primary-hover: "#4F46E5"
  secondary: "#334155"
  surface: "#0B1120"
  card: "#151E2E"
  on-surface: "#F1F5F9"
  ink: "#94A3B8"
  accent: "#818CF8"
  success: "#34D399"
  error: "#F87171"
  warning: "#FBBF24"
  border: "#293548"
typography:
  heading-lg:
    fontFamily: Inter, sans-serif
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
  body-md:
    fontFamily: Inter, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
  label-md:
    fontFamily: Inter, sans-serif
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
  numeric-md:
    fontFamily: JetBrains Mono, monospace
    fontSize: 14px
    fontWeight: 500
    lineHeight: 22px
rounded:
  sm: 4px
  md: 8px
  lg: 12px
---

# Design System

## Overview

LockBox is a zero-knowledge password manager. Its interface follows secure minimalism: restrained visual hierarchy, high legibility, predictable interactions, and explicit privacy boundaries. Dark mode is the initial visual direction; light mode is not specified in this document.

## Design Principles

- **Security first:** Never expose secrets by default. Clearly distinguish locked and unlocked states.
- **Functional minimalism:** Prioritize retrieval, organization, and editing over decoration.
- **Predictability:** Keep actions, navigation, and feedback consistent across screens.
- **Privacy by default:** Avoid displaying sensitive information in lists, notifications, or previews.
- **Accessible interaction:** Support keyboard navigation, visible focus, and readable contrast.

## Color Usage

Use surface for the page, card for elevated content, border for separators, on-surface for primary text, and ink for secondary text. Primary is reserved for prominent actions; accent is used for active navigation and focus indicators. Use secondary for neutral controls. Success, warning, and error must communicate actual states and include text or icons, not color alone. Use white text on primary-hover for solid buttons where contrast is required; verify all rendered text/background pairs against WCAG AA. Do not use gradients, glassmorphism, or ornamental glow effects.

## Typography

Use Inter for UI text and JetBrains Mono for passwords, recovery codes, and generated secrets. Use system sans-serif and monospace fallbacks. Page titles are 28px, section headings 18–20px, body text 14px, and supporting labels 12–13px. Avoid uppercase headings except compact labels when appropriate. Use tabular numerals for counters and timestamps where alignment matters.

## Layout and Spacing

Use a 4px spacing base: 4, 8, 12, 16, 24, 32, and 48px. Desktop navigation is approximately 240px wide. The vault uses a list/detail layout when space permits, with an optional detail pane around 420px. Use 24px page padding on desktop and 16px on mobile. Prefer subtle borders over shadows. Use 8px default corner radius and 12px for dialogs.

## Components

### Buttons

Use solid primary buttons for Save and New Item, outlined or neutral buttons for secondary actions, and red treatments for destructive actions. Use a minimum 40px control height and prefer 44px touch targets on mobile. Provide loading and disabled states without shifting the layout.

### Inputs

Place labels above fields. Use inline validation messages, consistent focus rings, and descriptive placeholders. Password fields are masked by default and include an explicitly labeled reveal toggle when appropriate. Use monospace text for revealed secrets. Never use placeholder text as the sole label.

### Vault Items

Each row includes an item-type icon, title, optional non-sensitive secondary label, favorite indicator, and contextual menu. Never show plaintext passwords or secret notes in the list. Highlight the selected row with a subtle surface change. Distinguish empty, loading, error, and no-search-results states.

### Item Details

Group identity fields, credentials, notes, and metadata into clear sections. Provide field-level copy actions and explicit reveal controls. Use Edit as a secondary action and place deletion in a contextual menu. Do not use real credentials in demo data.

### Dialogs and Notifications

Use dialogs for destructive confirmations and important security decisions. Use short, non-sensitive toast messages for routine feedback, such as “Password copied.” Do not include secrets in notification bodies. Keep errors actionable without exposing internal cryptographic details.

### Icons

Use Lucide icons with consistent 1.5–2px strokes and 16px or 20px sizes. Pair unfamiliar icons with labels. Provide accessible names for icon-only controls.

## Security-Sensitive UX

- Mask passwords by default; reveal only on explicit action and reset visibility when leaving the item or locking the vault.
- Copy secrets only after an explicit user action. Clipboard clearing, if supported, is best effort and must not be described as guaranteed.
- On lock, remove decrypted content from the rendered interface and clear transient secret state according to the security architecture.
- Distinguish account authentication from vault unlocking if the implementation supports separate flows.
- Show password-strength feedback locally where supported; do not transmit secrets to external services for scoring.
- Never include plaintext secrets in telemetry, error messages, URLs, or console logs.
- Security indicators must reflect verified application state, not decorative assurances. UI conventions alone do not establish cryptographic security.

## Page Patterns

### Authentication and Unlock

Use a centered, restrained form with brand mark, clear heading, primary action, and contextual error feedback. Avoid distracting dashboard elements while the vault is locked.

### Vault Dashboard

Use persistent navigation, a page header, search, and New Item action. Display items in a compact, scannable list. Open selected items in a detail panel on wide screens or a dedicated view on narrow screens.

### Create and Edit Item

Use a structured form with item-type-specific fields, clear Save and Cancel actions, and unsaved-changes confirmation where needed.

### Password Generator

If supported, display generated output in monospace, length and character-set controls, regenerate, and copy actions. Distinguish generated-but-unsaved values from saved credentials.

### Settings

Separate account, appearance, and security preferences. Place sensitive changes, such as master password changes, in dedicated flows with clear explanations and appropriate verification.

## Responsive Behavior

- Desktop (1024px and above): persistent sidebar and list/detail layout where practical.
- Tablet (768–1023px): collapsible sidebar; prioritize one main content pane when space is limited.
- Mobile (below 768px): single-pane navigation, full-width forms, and dedicated item detail screens.
- Avoid horizontal scrolling and preserve access to lock, search, and primary actions.

## Accessibility and Motion

Target WCAG 2.2 AA. Verify contrast, logical tab order, accessible names, dialog focus management, and keyboard operation. Do not rely solely on color. Use short 120–200ms transitions for ordinary UI feedback and respect prefers-reduced-motion. Avoid animations that delay security actions or reveal sensitive content unintentionally.

## Implementation Guidance

Centralize semantic color, typography, spacing, and radius tokens in CSS variables. Map them to Tailwind utilities if Tailwind is used. Build reusable React components with TypeScript and accessible primitives (such as shadcn/ui where already adopted). Keep security logic separate from presentation. Prefer semantic tokens rather than hardcoded colors in individual components.

This document defines a proposed UI direction, not a feature specification or security audit. Existing application behavior and verified security requirements take precedence over suggested page patterns.
