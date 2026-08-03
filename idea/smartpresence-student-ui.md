# SmartPresence — Student Side UI Documentation

> Design system reference: **Academic Gold / Minimal Academic Corporate (Updated)**
> 
> Typefaces: **Playfair Display** (titles & key metrics with tabular alignment) · **Lato** (all functional content)
> 
> Core Accent: `#F6A242` · Background: `#FDFDFD` · Surface: `#FFFFFF` · Secondary Text: `#595E5C`

icon path - assets\icons

font path - assets\font

animated icon for radar page - assets\animated-icons

## Navigation Bar

The student app uses a persistent bottom navigation bar present on every screen.

**Visual Treatment**

- Background: `#FDFDFD` (Primary Background)

- Active item icon + label: `#F6A242` (Primary Accent gold)

- Inactive item icon + label: `#595E5C` (Secondary Text — updated for WCAG AA compliance)

- Font: Lato, Caption weight (500), 12px

- Height: standard mobile nav height (~56px); elevated above content by a subtle interactive layer shadow (`0px 4px 12px`, 5% opacity of `#3C3D48`)

**Tab Items (left → right)**

| **Tab** | **Icon** | **Label**                    |
| ------- | -------- | ---------------------------- |
| 1       | home     | Home                         |
| 2       | Book-alt | Courses                      |
| 3       | Radar    | *(active check — icon only)* |
| 4       | Bell     | Alerts                       |
| 5       | Settings | Settings                     |

## Screen 1 — Home

*Note: All data must be fed dynamically from the backend services.*

### Purpose

The primary dashboard for students. Gives an immediate view of today's lecture schedule and current attendance percentages per course.

### Layout Structure

**Header Zone**

- **Background Surface:** `#FFFFFF` (Elevated Surface) providing a clean, spacious academic corporate layout.

- **Left Column Layout:**
  
  - **Top Row (Branding Block):**
    
    - Institution Monogram: `"SUSL • FOC"` — Lato SemiBold, 12px, `#F6A242` (Primary Accent Gold).
    
    - Separation Divider: Vertical hairline divider (1px width), color `#BAC0BE`.
    
    - Product Title: `"SMARTPRESENCE"` — Lato Bold, 10px, letter-spacing / tracking: 0.15em, color `#595E5C` (Secondary Text).
  
  - **Main Greeting Stack:**
    
    - Greeting Prefix: `"Welcome Back,"` — Playfair Display, H1 (700, 36px), color `#3C3D48`.
    
    - User Identity: `"Nadun!"` (or dynamic name) — Rendered on a fresh baseline directly underneath, Playfair Display, H1 (700, 36px), color `#F6A242` (Primary Accent Gold).

- **Right Column Layout:**
  
  - Profile Avatar Container: Continuous smooth squircle (squared circle) layout frame, ~52px diameter, border-radius: 12px.
  
  - Container Background: Very light background tint of `#E6C18B` (Secondary Accent Gold).
  
  - Container Border: 2px solid `#E6C18B`.
  
  - Inner Asset: Centered dark grey user icon silhouette (`#3C3D48`).

- **Bottom Boundary Anchor:**
  
  - Active State Rule: A clean, horizontal accent strip (3px height) using `#4E8D63` (Present Green) running edge-to-edge underneath the header element. This anchors the workspace layout while serving as a passive indicator of a live, active application state.

**Section 1 — Today's Lectures**

- Section heading: `"Today's lectures"` — Playfair Display, H2 (600, 24px), `#3C3D48`

- Right-aligned date: `"2026/05/05"` — Lato, Body Medium (14px), `#595E5C` (Secondary Text)

- Container: Standard Card — `#FFFFFF` background, `1px solid #E8E8E7` border, `8px` standard radius, 20px side margins

- Each lecture row (Two Columns):
  
  - Left: Course code + name (e.g., `IS31000 Web application`) — Lato, Body Medium (14px), `#3C3D48`
  
  - Right: Time (e.g., `08:00 A.M.`) — Lato, Body Medium (14px), `#3C3D48`

- Row rhythm: 16px vertical spacing (2 × 8px base grid)

**Section 2 — Attendance of Today's Lectures**

- Section heading: `"Attendance of Today's lectures"` — Playfair Display, H2 (600, 24px), `#3C3D48`

- Each course appears as an individual **Highlight Card**:
  
  - Background: Very light tint of `#E6C18B` (Secondary Accent)
  
  - Border: `1px solid #E8E8E7`, `8px` standard radius
  
  - Course label: `IS31000 WEB APPLICATION` — Lato, Labels (500), `#3C3D48`, uppercase
  
  - Percentage value: e.g., `95%`, `45%` — Playfair Display, Metric Value (700), `#F6A242`, right-aligned. Enforce `font-variant-numeric: lining-nums tabular-nums` in CSS for alignment stability
  
  - Progress bar:
    
    - Track: `#E8E8E7` (Secondary Surface)
    
    - Fill: Dynamic color mapping based on threshold:
      
      - Healthy (≥75%): `#4E8D63` (Present Green)
      
      - At Risk (<75%): `#C05A5A` (Absent Red)
    
    - Bar height: ~6px, full-radius pill shape (`border-radius: 9999px`)

- Card spacing: 8px vertical gap

## Screen 2 — Courses (Attendance of Lectures — Full List)

### Purpose

A dedicated full-screen view of the student's cumulative attendance across all enrolled courses.

### Layout Structure

**Navigation Header**

- Background Surface: `#FFFFFF` (Elevated Surface)

- Layout Components:
  
  - Back arrow (`←`) — Playfair Display, H2 (600, 24px), `#3C3D48`
  
  - Page title: `"Attendance of lectures"` — Playfair Display H1 (700, 36px), `#3C3D48`

- **Bottom Boundary Anchor:**
  
  - Active State Rule: A clean, horizontal accent strip (3px height) using `#4E8D63` (Present Green) running edge-to-edge underneath the header element to anchor the workspace layout uniformly.

**Course Attendance List**

- Background: `#FDFDFD` (Primary Background)

- Each course entry is presented as a **Highlight Card**:
  
  - Background: Light `#E6C18B` tint, `1px solid #E8E8E7` border, `8px` standard radius
  
  - Course label: `IS31000 WEB APPLICATION` — Lato, Labels (500, uppercase), `#3C3D48`
  
  - Percentage: Right-aligned, Playfair Display Metric Value (700), `#F6A242` (`lining-nums tabular-nums` styling enabled)
  
  - Progress bar: `#E8E8E7` track. Fill scales dynamically to `#4E8D63` (Green) or `#C05A5A` (Red) according to the 75% system standard

- Card spacing: 8px vertical gap

## Screen 3 — Radar (BLE Scanning / Mark Attendance)

### Purpose

The student's active attendance marking interface mapping localized hardware handshakes via Bluetooth.

### Layout Structure

**Header Strip**

- Background Surface: `#FFFFFF` (Elevated Surface)

- Layout Components:
  
  - Back arrow (`←`)
  
  - Page title: `"Scanning..."` — Playfair Display H1 (700, 36px), `#3C3D48`

- **Bottom Boundary Anchor:**
  
  - Active State Rule: A clean, horizontal accent strip (3px height) using `#4E8D63` (Present Green) running edge-to-edge underneath the header element to anchor the workspace layout uniformly.

**Scanning Animation Area**

- White background zone occupying ~55% of screen height

- Central Bluetooth icon rendered in deep green (`#4E8D63`), ~48px

- Concentric ring animation expanding outward from the icon using `#4E8D63` with decreasing opacity steps

- Bottom-right corner: Current overarching context rate metric (e.g., `95%`) — Playfair Display Metric Value (700), `#F6A242`

**Session Info Card** (Slides up smoothly via animation from base layer)

- Standard Card: `#FFFFFF` background, `1px solid #E8E8E7`, `8px` standard radius, 16px inner padding

- Info rows with icons:
  
  - 👤 `Prof. Shantha Bandara` — Lato, Body Medium (14px), `#3C3D48`
  
  - 📖 `IS31000 Web application` — Lato, Body Medium (14px), `#3C3D48`
  
  - 🏛 `Z9 Hall` — Lato, Body Medium (14px), `#3C3D48`

- **Check Attendance Button**
  
  - Style: **Secondary Button** — Transparent background, border `2px solid #F6A242`, text `#F6A242`, Lato SemiBold, `8px` radius
  
  - Action: Tapping requests secure localized biometrics validation (Face ID or Fingerprint API) before submitting payload verification.

## Screen 4 — Notifications

### Purpose

Chronological record ledger logging verification timestamps and absence tracking warnings.

### Layout Structure

**Header Strip**

- Background Surface: `#FFFFFF` (Elevated Surface)

- Layout Components:
  
  - Back arrow (`←`)
  
  - Page title: `"Notifications"` — Playfair Display H1 (700, 36px), `#3C3D48`

- **Bottom Boundary Anchor:**
  
  - Active State Rule: A clean, horizontal accent strip (3px height) using `#4E8D63` (Present Green) running edge-to-edge underneath the header element to anchor the workspace layout uniformly.

**Notification List Data**

- Background: `#FDFDFD`

- To preserve the strict **70% Whitespace / 10% Accent Color** rules and avoid list-view visual exhaustion, rows utilize subtle status-colored indicators rather than full colored background matrices.

- Each entry uses a Standard Card: `#FFFFFF`, `1px solid #E8E8E7`, `8px` radius, 12px inner padding

**Item Substructures**

- Date stamp: e.g., `2026/02/02` — Lato, Caption (500, 12px), `#595E5C`

- Course text: `IS31000 WEB APPLICATION` — Lato, Labels (500), `#3C3D48`, uppercase

- Status layout treatment:
  
  - **Attended State:** Text reads `● ATTENDED`. Muted structural representation where the status text and leading indicator dot use the semantic green color `#4E8D63`.
  
  - **Absent State:** Text reads `● NOT ATTENDED`. The text and leading status indicator dot use semantic red `#C05A5A`.

- Sub-text description: Uses Lato, Body Medium (14px). Colored matches text status hierarchy to distinctly pull anomalies without clouding general dashboard focus

## Screen 5 — Settings

### Purpose

Profile status view, validation configuration, and platform escape actions.

### Layout Structure

**Header Strip**

- Background Surface: `#FFFFFF` (Elevated Surface)

- Layout Components:
  
  - Back arrow (`←`)
  
  - Page title: `"Settings"` — Playfair Display H1 (700, 36px), `#3C3D48`

- **Bottom Boundary Anchor:**
  
  - Active State Rule: A clean, horizontal accent strip (3px height) using `#4E8D63` (Present Green) running edge-to-edge underneath the header element to anchor the workspace layout uniformly.

**Profile Card Zone**

- Avatar: Circular element, `border-radius: 9999px`, ~80px diameter with an integrated editing badge overlay clipped bottom-right using `#F6A242`.

- Name title: `"Nadun Perera"` — Lato, H3 (700, 18px), `#3C3D48`

- Student ID meta: `"22CIS0200"` — Lato, Body Medium (14px), `#595E5C`

**Form Field Cluster Container**

- Standard Card background structure: `#FFFFFF`, `1px solid #E8E8E7`, `8px` radius.

- **Nesting UI Depth Rule:** Because this card container uses standard surface parameters, nested input containers must adjust dynamically to ensure clarity against structural baselines.
  
  - **Inputs:** Background uses Tier 2 Recessed Surface `#E8E8E7` with a `1px solid #BAC0BE` border. (*If embedded filters or nested panels dictate depth changes later, background flips to `#FFFFFF` to ensure boundary edges are clean.*)
  
  - Fields present: **Student ID** (Placeholder: `STU-2024-XXXX`), **Email Address** (Masked values). Right-anchored icons utilize functional identifier tone `#4E8D63`.

**Action Hierarchy Platform Links**

- **Change Settings CTA:** Primary Button — Full width, background `#F6A242`, text `#FDFDFD`, Lato SemiBold, `8px` radius. Placed with a 24px top margin grid rhythm.

- **Reset Password Link:** Inline Tertiary Button style — Transparent background, `#3C3D48` text, hover/active states utilize underline decoration rules.

- **Logout Action:** Text Button element rendered in contrasting error red (`#C05A5A`) to prevent unintended accidental destructive taps.

## Cross-Screen Design Checklist

| **Token Element**      | **Value Assignment**      | **Accessibility & Core Rules**                                                           |
| ---------------------- | ------------------------- | ---------------------------------------------------------------------------------------- |
| **Primary Text**       | `#3C3D48`                 | Minimum contrast verified across all primary views.                                      |
| **Secondary Text**     | `#595E5C`                 | Corrected to guarantee structural compliance over white/light surfaces.                  |
| **Structural Borders** | `#BAC0BE` / `#E8E8E7`     | Restricted to lines and non-interactive framing nodes.                                   |
| **Data Matrices**      | Playfair Display          | Numbers locked via `lining-nums` and `tabular-nums` formatting.                          |
| **Dense Status Feeds** | Dot indicators            | Solid high-contrast block badges minimized in tables to protect the 70% space threshold. |
| **Radius Settings**    | `8px` / `16px` / `9999px` | Unified structural radii constraints enforced systematically.                            |
