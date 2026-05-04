# Sokogate AI - Design System Architecture

## 1. Visual Identity

### Color Palette
```
Primary System:
- Navy Foundation: #1A2B47 (Trust, Professionalism)
- Charcoal Depth: #0F1419 (Dark Mode Base)
- Slate Surface: #1E293B (Card Backgrounds)

African Vitality Accents:
- Savanna Gold: #F2A920 (Warmth, Premium Quality)
- Acacia Green: #2D8A5E (Growth, Sustainability)
- Sunset Orange: #E85D2A (Energy, Action)

Neutral Spectrum:
- Clay White: #F8F9FA (Light Backgrounds)
- Stone Gray: #94A3B8 (Secondary Text)
- Mist Gray: #E2E8F0 (Borders, Dividers)

Semantic Colors:
- Success: #10B981 (Lead Qualified, Revenue)
- Warning: #F59E0B (Pending Actions)
- Error: #EF4444 (Failed Outreach)
- Info: #3B82F6 (Notifications, Tips)
```

### Typography Scale
```
Font Family: Inter (Google Fonts)
- Weights: 300 (Light), 400 (Regular), 500 (Medium), 600 (SemiBold), 700 (Bold)

Type Scale (rem units for accessibility):
Display: 3.5rem / 56px (Hero Headlines)
H1: 2.5rem / 40px (Page Titles)
H2: 2rem / 32px (Section Headers)
H3: 1.5rem / 24px (Card Titles, Subtitles)
H4: 1.25rem / 20px (Component Headers)
Body: 1rem / 16px (Primary Text)
Small: 0.875rem / 14px (Metadata, Captions)
Tiny: 0.75rem / 12px (Labels, Badges)

Line Heights:
- Tight: 1.2 (Headlines)
- Normal: 1.5 (Body Text)
- Relaxed: 1.75 (Long-form content)

Letter Spacing:
- Headlines: -0.02em (tight for impact)
- Body: 0em (default)
- Uppercase: 0.05em (labels, badges)
```

### Spacing & Layout Grid
```
4px Base Unit System:
- xs: 0.25rem (4px)
- sm: 0.5rem (8px)
- md: 1rem (16px)
- lg: 1.5rem (24px)
- xl: 2rem (32px)
- 2xl: 3rem (48px)
- 3xl: 4rem (64px)
- 4xl: 6rem (96px)

Container Widths:
- Mobile: 100% with 16px padding
- Tablet: 768px max-width
- Desktop: 1280px max-width
- Wide: 1440px max-width (analytics views)
```

### Iconography & Components

**Icon Style**: Lucide Icons (consistent stroke width, 24px base)
- Outlined for navigation
- Filled for active states
- Duotone for premium features

**Component Design Language**: "Modern Glassmorphism"
- Base cards: White/Charcoal with subtle shadow
- Elevation: 4-8px depth with layered shadows
- Border radius: 8px (small), 12px (medium), 16px (large)
- Glass effects: 60% opacity with backdrop blur for overlays

## 2. Component Library Architecture

### Buttons
```
Primary Filled: Gradient Navy→Gold, white text, 8px radius, 48px height
Secondary Outlined: 2px border (Navy/Gold), transparent bg, 8px radius
Ghost Minimal: Transparent bg, hover state (surface color), 8px radius
Icon Button: Circular, 40x40px, centered icon

States:
- Default (opacity 100%)
- Hover (opacity 90%, slight elevation)
- Active (scale 0.98, deeper shadow)
- Disabled (opacity 50%, no interactions)

Mobile Touch Target: Minimum 44x44px
```

### Cards & Containers
```
Standard Card: 16px padding, 12px radius, subtle border
Elevated Card: 8px shadow, 12px radius
Glass Card: rgba(255,255,255,0.05) with backdrop blur
Feature Card: Icon + Title + Description (vertical stack)
Stat Card: Large number + label + trend indicator
```

### Inputs & Forms
```
Text Input: 12px radius, 1px border (stone), 16px padding
Focus State: 2px ring (Savanna Gold), border color change
Select & Dropdown: Same as text input with chevron icon
Toggle Switch: Pill shape, green when active
Checkbox/Radio: Custom styling with brand accent
```

### Navigation Components
```
Sidebar: 280px width (desktop), icons + labels, collapsed state 80px
Topbar: 64px height, logo + user profile + notifications
Breadcrumbs: Small text + chevron separators
Tabs: Pill shape, active indicator at bottom
```

## 3. Layout Patterns

### Mobile-First Responsive Breakpoints
```
Default (Mobile): 320px - 767px
Tablet: 768px - 1023px
Desktop: 1024px - 1279px
Wide: 1280px+

Fluid typography clamp() for headlines
Container padding: 16px mobile → 24px desktop
Grid columns: 1 (mobile) → 2 (tablet) → 3-4 (desktop)
```

### Dashboard Grid System
```
Sidebar + Main Content Layout:
- Mobile: Bottom nav (fixed), full-width content
- Tablet: Sidebar (collapsed), 768px content
- Desktop: Sidebar (expanded), 1024px content + 280px sidebar

Card Grid:
- Mobile: 1 column
- Tablet: 2 columns
- Desktop: 3 columns (dashboard widgets)
```

## 4. UX Interaction Patterns

### Loading & Empty States
```
Skeleton Loader: Shimmer animation, gray gradients
Spinner: Brand color, 40px diameter
Empty State: Icon + headline + optional CTA

Transitions:
- Page transitions: 250ms ease-out
- Modal fade: 200ms ease-in-out
- Hover states: 150ms ease
```

### Micro-interactions
```
Button press: Scale 0.98 → 1.02 (bounce)
Card hover: Elevate +2px shadow, slight lift
Chat bubble: Slide from bottom + fade in
Data update: Number counts up with easing
```

### Dark Mode Ready
```
Color tokens for both light and dark themes
Dark mode uses:
- Background: #0F1419 (deep charcoal)
- Cards: #1E293B (slate)
- Text: #F1F5F9 (off-white)
- Accents: Same saturation, adjusted brightness

Auto-detect system preference + manual toggle
```

## 5. Accessibility Standards

### WCAG 2.1 AA Compliance
- Contrast ratios: Minimum 4.5:1 (text), 3:1 (large text)
- Focus indicators: Visible ring, 2px minimum
- Touch targets: Minimum 44x44px with 8px spacing
- Semantic HTML: Proper heading hierarchy
- Alt text for images, ARIA labels for icons

### Internationalization
- Font family supports Extended Latin, Swahili characters
- Line-height accommodates longer translated text (factor 1.2)
- RTL-ready CSS structure (future expansion)
- Currency formatting: TZS, KES, USD display options

## 6. Implementation Files

### File Structure
```
sokobot-ai/
├── public/
│   ├── index.html              (Marketing Landing)
│   ├── dashboard.html          (Sales Dashboard)
│   ├── sokoBot.html           (AI Interface)
│   └── assets/
│       └── images/
├── css/
│   ├── design-tokens.css      (CSS variables)
│   ├── base.css               (Reset, typography)
│   ├── components.css         (Buttons, cards, forms)
│   ├── layout.css             (Grid, spacing utilities)
│   ├── utilities.css          (Helper classes)
│   └── themes/
│       ├── light.css
│       └── dark.css
├── js/
│   ├── design-system.js       (Theme switching, tokens)
│   ├── components.js          (UI component logic)
│   ├── chat.js               (SokoBot chat functionality)
│   └── dashboard.js          (Dashboard interactions)
└── assets/
    └── icons/                (SVG icon files)
```

---
*Design System delivered: Comprehensive, culturally resonant, mobile-first, production-ready.*
