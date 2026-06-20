# Lecturer UI Revisions (Apply to V2)

## Global Page Title Rule

Replace all page title specifications.

### Old

```text
Playfair Display
36px
```

### New

```text
Playfair Display
24px
Weight: 700
Color: #3C3D48
Alignment: Left
```

Apply to:

```text
Home
Roster
Broadcasting
Notifications
Settings
```

All page titles throughout the Lecturer application must be left-aligned.

---

# Home Screen Header Redesign

## Remove Header Icon

Remove any icon displayed near:

```text
Sabaragamuwa University of Sri Lanka
Faculty of Computing
```

No university icon.

No home icon.

No decorative icon.

The institution name should appear as text only.

---

## Institution Label Position

Move institution information to the top-right corner.

### Content

```text
Sabaragamuwa University
of Sri Lanka
Faculty of Computing
```

### Typography

```text
Font Family: Lato
Size: 12px
Weight: 500
Color: #FDFDFD
Alignment: Right
```

---

## Lecturer Profile Layout

The profile image and greeting must appear together in the same horizontal row.

### Layout

```text
○ Avatar      Hello,
              Dr. Shantha!
```

### Avatar

```text
Size: 56px × 56px
Border Radius: 9999px
```

### Greeting Typography

Hello

```text
Font: Lato
Size: 16px
Weight: 400
```

Dr. Shantha!

```text
Font: Playfair Display
Size: 24px
Weight: 700
```

### Alignment

```text
Horizontal Layout
Vertically Centered
```

---

## Home Screen Avatar Navigation

The lecturer avatar becomes interactive.

### Behaviour

```text
Tap Avatar
→ Navigate to Settings
```

Implementation reference:

```javascript
router.push("/settings")
```

or equivalent navigation method.

---

## Updated Home Header Wireframe

```text
┌─────────────────────────────────────────┐

                Sabaragamuwa University
                of Sri Lanka
                Faculty of Computing

○ Avatar      Hello,
              Dr. Shantha!

└─────────────────────────────────────────┘
```

### Layout Rules

Top Area

```text
Institution Information
Right Aligned
```

Bottom Area

```text
Avatar + Greeting
Left Aligned
```

The avatar and greeting must be treated as one profile component.

---

# Settings Screen Profile Section

Replace the centered profile section.

### Old

```text
Centered Avatar

Dr. Shantha Bandara

LECTURER
```

### New

```text
○ Avatar

Dr. Shantha Bandara
LECTURER
```

### Alignment

```text
Left Aligned
```

### Typography

Name

```text
Font: Lato
Size: 18px
Weight: 700
Color: #3C3D48
```

Role

```text
Font: Lato
Size: 12px
Weight: 500
Color: #BAC0BE
```

### Spacing

```text
Avatar → Name = 16px

Name → Role = 4px
```

---

# Typography Summary Update

Replace:

```text
Page Titles → Playfair Display 36px
```

With:

```text
Page Titles → Playfair Display 24px
Weight 700
Left Aligned
```

Updated Typography Table

| Usage          | Typeface         | Size    |
| -------------- | ---------------- | ------- |
| Page Titles    | Playfair Display | 24px    |
| Section Titles | Playfair Display | 24px    |
| Metrics        | Playfair Display | 36–48px |
| Body Text      | Lato             | 14–16px |
| Labels         | Lato             | 12–14px |
| Buttons        | Lato SemiBold    | 14–16px |

---

# Navigation Shortcut Rule

The lecturer profile avatar on the Home screen must always support navigation to Settings.

### Interaction

```text
Avatar
↓
Settings Screen
```

This behaviour is required across all future Lecturer UI versions.
