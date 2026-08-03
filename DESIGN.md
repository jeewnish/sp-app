# SmartPresence Design System

## Academic Gold

# Brand & Style

SmartPresence is designed for academic institutions that value professionalism, reliability, and modern efficiency. The design language combines traditional academic elegance with contemporary usability, creating an experience that feels premium without becoming intimidating.

The visual identity follows a **Minimal Academic Corporate** style, emphasizing generous whitespace, strong typography, subtle depth, and restrained use of gold accents.

The application should never feel crowded, overly colorful, or aggressively modern. Instead, it should communicate trust, prestige, and clarity.

# Design Principles

### 1. Academic Elegance

Use serif typography selectively to create hierarchy and establish a distinguished academic identity.

### 2. Functional Simplicity

Prioritize readability and efficient task completion over visual decoration.

### 3. Gold Must Be Earned

Accent colors are reserved for achievements, actions, active states, and important metrics.

### 4. Typography Creates Hierarchy

Use typography before color to establish information hierarchy.

### 5. Whitespace Is a Feature

Maintain generous spacing throughout the interface. Empty space contributes to the premium feel.

# Color System

## Core Palette

| **Purpose**        | **Color** | **Notes / Accessibility**                                     |
| ------------------ | --------- | ------------------------------------------------------------- |
| Primary Background | #FDFDFD   |                                                               |
| Elevated Surface   | #FFFFFF   |                                                               |
| Secondary Surface  | #E8E8E7   | For structural containers and recessed backgrounds            |
| Border / Divider   | #BAC0BE   | Used strictly for structural lines and borders                |
| Primary Text       | #3C3D48   | Passes WCAG AAA contrast on all surfaces                      |
| Secondary Text     | #595E5C   | Darkened from #BAC0BE to pass WCAG AA (4.5:1) for legibility  |
| Primary Accent     | #F6A242   |                                                               |
| Secondary Accent   | #E6C18B   |                                                               |
| Present Green      | #4E8D63   | Live system execution indicator & bottom boundary anchor rule |

## Surface Hierarchy

### Tier 0 — Background

Background Color: `#FDFDFD`

Used for all screen backgrounds.

### Tier 1 — Standard Surface

Surface Color: `#FFFFFF`

Border: `#E8E8E7`

Used for:

- Cards

- Panels

- Statistics widgets

- Navigation containers

### Tier 2 — Recessed Surface

Surface Color: `#E8E8E7`

Used for:

- Secondary containers

- Search bars

- Filter panels

## Text Colors

### Primary Text

`#3C3D48`

Used for:

- Headings

- Navigation

- Body text

- Labels

- Dashboard content

### Secondary Text

`#595E5C`

Used for:

- Captions

- Metadata

- Placeholder text

- Helper text
  
  *Note: Maintained at a minimum of 4.5:1 contrast ratio against light backgrounds.*

### Accent Text

`#F6A242`

Used sparingly for:

- Attendance percentages

- Key metrics

- Active states

- Achievements

# Attendance Status System

To prevent overuse of the gold palette, attendance states use dedicated semantic colors.

### Rendering Rules

- **Summary Views & Profiles:** Use solid pill badges (`#FFFFFF` text on the status color).

- **Dense Data Lists & Tables:** To preserve the **70% Whitespace** rule, do not use large solid color blocks. Instead, display status using text color alone, or place a small colored indicator dot next to standard dark text.

## Present

Color: `#4E8D63`

Purpose: Successful attendance records.

## Absent

Color: `#C05A5A`

Purpose: Missed attendance records.

## Late

Color: `#D89A3C`

Purpose: Late attendance records.

## Excused

Color: `#6B84A6`

Purpose: Approved absences and exemptions.

# Typography

The design system follows a Dual-Typeface Strategy.

## Playfair Display

Used exclusively for:

- Welcome screens

- Dashboard titles

- Main page titles

- Screen titles

- Hero sections

- **Metric Values** (Must be rendered using `lining-nums` and `tabular-nums` CSS properties to ensure uniform baseline alignment and standard width spacing).

Playfair should never be used for operational data tables.

### Allowed Usage

✓ Welcome Back

✓ Attendance Overview

✓ Dashboard

✓ Course Summary

✓ 92% *(Large metric widget)*

### Forbidden Usage

✗ Timetables

✗ Forms

✗ Tables

✗ Attendance lists

✗ Analytics data grids

✗ Reports

All functional information must use Lato.

## Lato

Used for:

- Body text

- Navigation

- Forms

- Tables

- Timetables

- Attendance lists

- Dashboard metrics labels

- Analytics

- Buttons

- Labels

Lato is the primary functional typeface of the system.

# Typography Scale

## H1

Font: Playfair Display

Weight: 700

Size: 36px

Color: `#3C3D48`

Purpose: Main dashboard and welcome titles.

## H2

Font: Playfair Display

Weight: 600

Size: 24px

Color: `#3C3D48`

Purpose: Screen titles and major sections.

## H3

Font: Lato

Weight: 700

Size: 18px

Color: `#3C3D48`

Purpose: Card titles and content sections.

## Body Large

Font: Lato

Size: 16px

Weight: 400

Color: `#3C3D48`

## Body Medium

Font: Lato

Size: 14px

Weight: 400

Color: `#3C3D48`

## Labels

Font: Lato

Weight: 500

Color: `#3C3D48`

## Captions

Font: Lato

Weight: 500

Size: 12px

Color: `#595E5C`

# Dashboard Metrics

Dashboard metrics receive a dedicated visual treatment.

## Metric Value

Font: Playfair Display

Weight: 700

Color: `#F6A242`

*Developer Note: Implement code styling to enforce baseline numerical alignments for trailing characters like `%` symbols.*

Examples: `92%`, `87%`, `120`

Purpose: Draw immediate attention to important statistics.

## Metric Label

Font: Lato

Weight: 500

Color: `#595E5C`

Examples: Attendance Rate, Present Days, Classes Attended

Purpose: Provide context while maintaining focus on the value.

# Navigation

## Navigation Bar

Background: `#FDFDFD`

## Active Item

Icon: `#F6A242`

Text: `#F6A242`

Indicator: `#F6A242`

## Inactive Item

Icon: `#595E5C`

Text: `#595E5C`

# Header Architecture (Cross-Screen Unified Layout)

To maintain semantic workspace consistency across both Student and Lecturer viewports, all primary screens utilize an elevated header system:

- **Background Canvas:** `#FFFFFF` (Elevated Standard Surface)

- **Active State Boundary Strip:** A fixed, horizontal accent line exactly `3px` in height using `#4E8D63` (Present Green) running full edge-to-edge directly underneath the header zone element.

- **Design Rule:** This serves as a passive systemic anchor indicating a live network connection state while cleanly separating branding or profile items from lower content containers.

# Buttons

## Primary Button

Background: `#F6A242`

Text: `#FDFDFD`

Font: Lato SemiBold

Purpose: Primary actions.

Examples: Sign In, Sign Up, Mark Attendance

## Secondary Button

Background: Transparent

Border: 2px solid `#F6A242`

Text: `#F6A242`

## Tertiary Button

Background: Transparent

Text: `#3C3D48`

Hover: Underline

## Disabled Button

Background: `#BAC0BE`

Text: `#FFFFFF` *(Ensures minimal readable structural contrast)*

# Input Fields

## Default (On Tier 0 or Tier 1 Surfaces)

Background: `#E8E8E7`

Border: 1px solid `#BAC0BE`

Text: `#3C3D48`

Focus State: Border color changes to `#F6A242`

## Nesting Rule (On Tier 2 Recessed Surfaces)

When an input field is embedded inside a Tier 2 Container (e.g., inside a recessed filter panel), the input background must flip to `#FFFFFF` to ensure form fields maintain immediate edge boundaries and clear visual depth against the container surface.

# Cards

## Standard Card

Background: `#FFFFFF`

Border: 1px solid `#E8E8E7`

Radius: 8px

## Highlight Card

Background: Very light tint of `#E6C18B`

Metric Value: `#F6A242`

Used for:

- Attendance percentage

- Achievements

- Important statistics

# Progress Indicators

## Progress Bar Semantic Threshold Fills

- **Track Base Color:** `#E8E8E7` (Secondary Recessed Surface) with a full-radius pill shape (`border-radius: 9999px`) at a fixed height of `~6px`.

- **Dynamic Fill Evaluation Metrics:**
  
  - **Healthy State (≥75% Student / ≥90% Lecturer):** `#4E8D63` (Present Green)
  
  - **Warning Threshold (75% – 89% Lecturer Only):** `#F6A242` (Primary Accent Gold)
  
  - **Critical / Drop-off Risk (<75% Student & Lecturer):** `#C05A5A` (Absent Red)

# Layout & Spacing

## Grid System

### Mobile

Single column

20px side margins

### Tablet

8-column grid

16px gutters

### Desktop

12-column grid

Maximum width: 1200px

Centered layout

## Spacing Rhythm

Base Unit: 8px

Use multiples of 8px throughout the application.

## Whitespace Ratio

70% White Space

20% Typography

10% Accent Colors

This ratio must guide every screen design decision to keep layouts uncluttered and authoritative.

# Elevation & Structural Layering

Depth should be achieved through layering rather than shadows.

### Base Layer

`#FDFDFD`

### Card & Header Layer

`#FFFFFF` (Standard Elevated Surface)

### Profile Squircle Frame Container

- **Shape Layout:** Continuous smooth squircle (squared circle layout frame) measuring `~52px` diameter.

- **Border Metrics:** `2px` solid `#E6C18B` (Secondary Accent Gold).

- **Inner Content Fill:** Very light background tint of `#E6C18B` with a centered `#3C3D48` vector asset.

### Interactive Layer

Soft shadow: `0px 4px 12px` with a 5% opacity of `#3C3D48`

Avoid heavy shadows and gradients.

# Shapes

## Standard Radius

8px

Used for:

- Buttons

- Inputs

- Standard cards

## Large Radius

16px

Used for:

- Modals

- Dashboard containers

## Full Radius

9999px

Used for:

- Avatars

- Pills

- Status badges
