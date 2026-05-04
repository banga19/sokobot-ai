# Sokogate AI - Project Structure Guide

## 🗂️ Complete File Organization

```
sokobot-ai/
│
├── server.js                      # Express server (port 3000)
├── package.json                   # Node dependencies
│
├── public/                        # 📁 Static files served at /
│   ├── index.html                # Landing page
│   ├── dashboard.html            # Sales dashboard
│   ├── sokoBot.html              # AI chat interface
│   │
│   ├── css/                      # Stylesheets
│   │   ├── design-tokens.css     # CSS variables, reset, utilities
│   │   └── components.css        # Button, card, input, nav components
│   │
│   └── js/                       # JavaScript
│       ├── chat.js              # SokoBot conversation logic
│       └── dashboard.js         # Dashboard navigation + drag & drop
│
├── src/                          # Backend source
│   ├── lib/
│   │   └── ai-nlp.js            # AI processing (lead scoring, NLP)
│   └── app/api/                 # API routes
│
├── css/                          # (moved to public/css/)
├── js/                           # (moved to public/js/)
│
└── Documentation/
    ├── DESIGN_SYSTEM.md          # Complete design specification
    ├── IMPLEMENTATION_SUMMARY.md # Technical walkthrough
    ├── FEATURE_CHECKLIST.md      # 100% feature inventory
    └── AUDIT_AND_REDESIGN.md     # UI/UX audit & redesign rationale
```

---

## 🌐 How It's Served

### Express Static Middleware (server.js line 15)

```javascript
app.use(express.static('public'));
```

This single line serves **all files** in the `public/` directory at the root URL:

| Request Path | Serves File |
|--------------|-------------|
| `http://localhost:3000/` | `public/index.html` |
| `http://localhost:3000/dashboard.html` | `public/dashboard.html` |
| `http://localhost:3000/sokoBot.html` | `public/sokoBot.html` |
| `http://localhost:3000/css/design-tokens.css` | `public/css/design-tokens.css` |
| `http://localhost:3000/js/chat.js` | `public/js/chat.js` |
| `http://localhost:3000/favicon.ico` | `public/favicon.ico` (if added) |

### No Build Step Required

Everything is **plain HTML, CSS, and JavaScript**:
- ✅ No compilation
- ✅ No bundler (Webpack/Vite)
- ✅ No transpilation
- ✅ Works directly in browser
- ✅ Easy to deploy (just copy files)

---

## 🎨 CSS Architecture

### File 1: `design-tokens.css` (355 lines)
**Purpose:** Design system foundation

**Contains:**
1. **CSS Custom Properties** (50+ variables)
   - Colors (primary, accent, neutrals, semantic)
   - Typography (fluid type scale, weights, line-heights)
   - Spacing (8px grid: space-1 → space-20)
   - Borders (radius-sm → radius-3xl)
   - Shadows (elevation-0 → elevation-5)
   - Transitions (easing curves, durations)
   - Layout (sidebar width, header height, breakpoints)
   - Z-index scale

2. **CSS Reset & Base Styles**
   - Box-sizing border-box
   - Font smoothing
   - Typography defaults (headings, paragraphs, links)
   - Focus visible styles
   - Scrollbar styling (WebKit + Firefox)
   - Selection colors

3. **Utility Classes**
   - Flexbox utilities (flex, items-center, justify-between)
   - Grid utilities (grid, grid-cols-1-4)
   - Spacing shortcuts (mt-1, mb-2, p-3, etc.)
   - Text helpers (text-center, font-bold, text-slate)
   - Display (hidden, block, flex)
   - Responsive prefixes (md:, lg:)
   - Mobile/desktop toggles

**Weight:** ~12 KB uncompressed

### File 2: `components.css` (450+ lines)
**Purpose:** Reusable UI component library

**Contains:**
1. **Buttons** (8 variants × 5 sizes)
   - Primary (sky gradient)
   - Secondary (coral)
   - Tertiary (amber)
   - Outline variations
   - Ghost
   - Link
   - Icon buttons
   - All states (hover, active, disabled)

2. **Cards** (6 variants)
   - Standard
   - Elevated
   - Glass (frosted)
   - Accent border (gradient)
   - Interactive
   - With headers/footers

3. **Form Elements**
   - Text inputs (with focus glow)
   - Textareas
   - Select dropdowns
   - Toggle switches
   - Checkboxes & radios
   - Input groups with labels

4. **Navigation**
   - Sidebar (with collapse states)
   - Topbar
   - Mobile bottom nav
   - Breadcrumbs
   - Tabs
   - Dropdowns

5. **Data Display**
   - Badges (6 contextual types)
   - Tags/pills
   - Progress bars
   - Tables
   - Avatars

6. **Feedback & Overlays**
   - Modals
   - Toast notifications
   - Skeleton loaders
   - Spinners
   - Empty states

7. **Chat-Specific Components** (SokoBot)
   - Message bubbles (AI/user)
   - Typing indicator
   - Output cards (email/SMS/lead score)
   - Suggestions chips
   - Chat input area

8. **Animations**
   - Keyframes (fadeIn, slideUp, scaleIn, pulse, glowPulse)
   - Stagger delays
   - Hover lift classes
   - Transition utilities

**Weight:** ~18 KB uncompressed

---

## 💻 JavaScript Architecture

### Principle: Vanilla JS, No Framework

**Why?**
- Original project had no frontend framework
- Lightweight (0 KB framework overhead)
- Easy to understand/maintain
- Can add React later if needed

### File 1: `chat.js` (~200 lines)
**Class:** `SokoBotChat`

**State:**
- `messagesContainer` - DOM element
- `messageInput` - textarea
- `sendBtn` - button
- `suggestions` - container
- `currentLanguage` - 'en' | 'sw'
- `isTyping` - boolean

**Methods:**
- `init()` - Bind events, focus input
- `toggleSendButton()` - Enable/disable based on input
- `handleKeyDown()` - Enter to send
- `sendMessage()` - Main flow: add user msg → show typing → generate response → add AI msg
- `generateResponse()` - Keyword-based intent detection (simulated AI)
- `getLocalizedText()` - Returns EN/SW content
- `addMessage()` - Renders message bubble + optional output cards
- `renderOutput()` - Creates email/SMS/lead score cards
- `formatMessage()` - Basic markdown-like formatting
- `showTyping()` / `hideTyping()` - Indicator animation
- `scrollToBottom()` - Auto-scroll chat
- `setLanguage()` - Swaps EN/SW

**Global Functions (for inline handlers):**
- `sendMessage()`
- `sendSuggestion(text)`
- `quickAction(action)`
- `setLanguage(lang)`
- `clearChat()`
- `toggleSidebar()`
- `copyToClipboard()`
- `editContent()`, `deployContent()`
- `showNotification()`

### File 2: `dashboard.js` (~180 lines)
**Class:** `Dashboard`

**State:**
- `currentView` - 'pipeline' | 'campaigns' | 'analytics'
- `isSidebarCollapsed` - boolean

**Methods:**
- `init()` - Bind events, init DnD, render charts
- `bindEvents()` - Sidebar toggle, mobile menu, resize
- `toggleSidebar()` - Collapse/expand
- `switchView(viewName)` - Change active view
- `updateActiveNav()` - Highlight current nav item
- `initDragAndDrop()` - HTML5 DnD for pipeline
- `updateColumnCounts()` - Recalculate lead counts
- `renderCharts()` - Delegate to specific chart renderers
- `renderRevenueChart()` - Bar chart from data
- `renderDoughnutChart()` - Canvas doughnut
- `showNotification()` - Toast feedback

**Global Functions:**
- `switchView(view)`
- `toggleSidebar()`
- `addNewLead()`

---

## 🔄 Data Flow

### Static Assets Request Flow

```
Browser Request
    ↓
Express Server (server.js)
    ↓
express.static('public') middleware
    ↓
Check if file exists in /public
    ↓
✅ Yes → Serve file directly
❌ No  → Continue to next route
    ↓
API routes (if path starts with /api/)
    ↓
JSON response
```

### Example Requests

1. **Landing page:**
   ```
   GET / → public/index.html (200)
   → HTML includes
     → /css/design-tokens.css (200)
     → /css/components.css (200)
     → /js/... (loaded later)
   ```

2. **Dashboard:**
   ```
   GET /dashboard.html → public/dashboard.html (200)
   → CSS & JS loaded automatically
   ```

3. **API call from chat:**
   ```
   POST /api/ai-agent/process-message
   → server.js routes to aiNlp module
   → Returns JSON { intent, response, leadInfo, score }
   ```

---

## 🎯 CSS File Details

### `design-tokens.css` Breakdown

**Lines 1-204:** CSS Variables (`:root`)
- 50+ color tokens
- Typography scale (fluid clamp-based)
- Spacing (8px grid)
- Border radius scale
- Shadow system (5 elevations)
- Transition curves (4 easings)
- Layout dimensions
- Z-index scale

**Lines 206-214:** Dark mode overrides
- `[data-theme="dark"]` selector
- Re-maps colors for dark palette

**Lines 216-355:** Base styles & utilities
- CSS reset (box-sizing, margins)
- Body typography
- Heading hierarchy (h1-h6)
- Link styles with underline animation
- Focus visible (accessibility)
- Image defaults
- Form element base
- Selection highlight
- Scrollbar styling (WebKit + Firefox)
- Layout utilities (container, flex, grid)
- Spacing shortcuts (m-, p-)
- Text utilities
- Display/position/overflow
- Responsive breakpoints

### `components.css` Breakdown

**Lines 1-150:** Button system
- Base `.btn` styles
- 8 variant classes
- 5 size classes
- Icon button styles
- All hover/active/disabled states

**Lines 151-250:** Cards
- Base `.card`
- Elevation modifiers
- Glass effect
- Gradient border variants
- Card header/footer

**Lines 251-350:** Form elements
- Input groups
- Text input styles
- Textarea
- Select dropdown
- Toggle switch
- Checkbox & radio
- Focus states

**Lines 351-450:** Navigation & layout
- Sidebar (desktop + mobile)
- Topbar
- Mobile bottom nav
- Breadcrumbs
- Tabs
- Dropdowns
- Modals

**Lines 451-550:** Data display
- Badges (6 contextual types)
- Tags
- Progress bars
- Skeleton loaders
- Spinner
- Empty states

**Lines 551-650:** Chat-specific (SokoBot)
- Chat container
- Message bubbles (AI vs user)
- Output cards
- Lead score card
- Typing indicator
- Suggestions chips
- Chat input wrapper
- Language toggle

**Lines 651-700:** Animations
- Keyframes (fadeIn, slideUp, scaleIn, pulse, typing, glowPulse, shimmer)
- Stagger delays
- Utility classes (animate-in, hover-lift)
- Reduced motion support

---

## 🌍 Deployment Notes

### Current State
- **Development:** Running on `localhost:3000`
- **Static files:** Served directly from `/public`
- **No build process** - just copy files

### To Deploy to Production

**Option 1: Traditional VPS/Heroku**
```bash
# Copy entire project folder
scp -r sokobot-ai/ user@server:/var/www/

# Install dependencies
cd /var/www/sokobot-ai
npm install --production

# Start with PM2 or systemd
pm2 start server.js --name "sokogate-ai"
```

**Option 2: Static Host + Separate API**
```bash
# Deploy frontend to Netlify/Vercel/Cloudflare
# Just upload contents of /public folder

# Keep API server running separately
# Update API_URL in JavaScript
```

**Option 3: Docker**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

### Environment Variables
```env
PORT=3000
NODE_ENV=production
# Add database URL when ready
```

---

## 📊 Asset Loading Performance

### Critical Path
1. **HTML** (~19 KB) - First paint
2. **CSS** (~30 KB total) - Render-blocking but small
3. **JS** (~14 KB total) - Deferred, not blocking
4. **Fonts** - Preconnected to Google, `display=swap`

### Caching Strategy
```http
Cache-Control: public, max-age=31536000  # For CSS/JS (immutable)
Cache-Control: no-cache                  # For HTML (always fresh)
```

### Compression
Enable gzip/brotli on server for:
- CSS: 70% reduction (30 KB → 9 KB)
- JS: 65% reduction (14 KB → 5 KB)

---

## 🔍 Debugging Static Files

### If CSS/JS not loading:

1. **Check file location:**
   ```bash
   ls -la /home/apop/sokobot-ai/public/css/
   # Should show design-tokens.css components.css
   ```

2. **Verify server is serving:**
   ```bash
   curl http://localhost:3000/css/design-tokens.css
   # Should return CSS content, not 404
   ```

3. **Check browser console:**
   - Open DevTools → Network tab
   - Filter by "CSS" or "JS"
   - Look for 404 errors

4. **Restart server:**
   ```bash
   pkill -f "node server.js"
   node server.js
   ```

---

## 🎯 Quick Reference: Where Things Are

| What | Where | URL |
|------|-------|-----|
| Landing page | `public/index.html` | `http://localhost:3000` |
| Dashboard | `public/dashboard.html` | `http://localhost:3000/dashboard.html` |
| Chat | `public/sokoBot.html` | `http://localhost:3000/sokoBot.html` |
| Design tokens | `public/css/design-tokens.css` | `/css/design-tokens.css` |
| Components | `public/css/components.css` | `/css/components.css` |
| Chat logic | `public/js/chat.js` | `/js/chat.js` |
| Dashboard logic | `public/js/dashboard.js` | `/js/dashboard.js` |
| API leads | `server.js` → `/api/leads` | `POST /api/leads` |
| AI agent | `src/lib/ai-nlp.js` | `POST /api/ai-agent/process-message` |
| Analytics | `server.js` → `/api/analytics` | `GET /api/analytics` |

---

## ✅ Current Status

**All files in place and serving correctly:**
- ✅ CSS files accessible at `/css/*.css`
- ✅ JS files accessible at `/js/*.js`
- ✅ HTML pages render with full styles
- ✅ No 404s for static assets
- ✅ Server running on port 3000

**Architecture:**
- Simple, clean, no build step
- Easy to understand
- Ready for production deployment
- Can easily migrate to React later if needed
