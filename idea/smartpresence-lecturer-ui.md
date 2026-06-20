# SmartPresence — Lecturer Side UI Documentation (V2)

> Design system reference: **Academic Gold / Minimal Academic Corporate**
>
> This version aligns the Lecturer experience with the Student experience to ensure both applications feel like one cohesive product.
>
> Typefaces: **Playfair Display** (titles & metrics) · **Lato** (functional content)
>
> Core Accent: `#F6A242`
>
> Success / Active: `#4E8D63`
>
> Background: `#FDFDFD`
>
> Surface: `#FFFFFF`

---

# Assets

```text
icons          → assets/icons
fonts          → assets/font
animated icons → assets/animated-icons
```

---

# Navigation Bar

The lecturer application uses the exact same navigation system as the student application.

## Visual Treatment

* Background: `#FDFDFD`
* Active icon + label: `#F6A242`
* Inactive icon + label: `#BAC0BE`
* Font: Lato 500, 12px
* Height: Standard mobile navigation height (~56px)
* Shadow: `0px 4px 12px` with 5% opacity

## Tabs

| Tab | Icon     | Label     |
| --- | -------- | --------- |
| 1   | Home     | Home      |
| 2   | Roster   | Roster    |
| 3   | Radar    | Broadcast |
| 4   | Bell     | Alerts    |
| 5   | Settings | Settings  |

---

# Screen 1 — Home

## Purpose

Provides lecturers with an overview of today's lectures and attendance performance.

---

## Header Zone

Uses the same institutional header style as the Student Home screen.

### Layout

Background:

```text
#4E8D63
```

Left section:

```text
Faculty of Computing
Sabaragamuwa University of Sri Lanka
```

Typography:

* Institution label: Lato 12px
* Color: `#FDFDFD`

Greeting:

```text
Hello
Dr. Shantha!
```

Typography:

* Hello → Lato 16px
* Lecturer Name → Playfair Display 36px

Right section:

* Circular Avatar
* Diameter: 56px
* Border Radius: 9999px

---

## Section 1 — Today's Lectures

### Heading

```text
Today's Lectures
```

Playfair Display

24px

### Lecture Card

Each lecture appears inside a Standard Card.

Card Style:

```text
Background: #FFFFFF
Border: 1px solid #E8E8E7
Radius: 12px
```

Content:

```text
IS31000 Web Application
08:00 A.M.
Hall Z9
58 Students
```

Layout:

Left:

* Course Name
* Hall

Right:

* Time
* Student Count

---

## Section 2 — Attendance Overview

### Heading

```text
Attendance Overview
```

Playfair Display

24px

### Attendance Cards

Uses the exact same card pattern used in Student Attendance Cards.

Card Content:

```text
IS31000 WEB APPLICATION

92%

██████████████████░░
```

### Progress Bar

Track:

```text
#E8E8E7
```

Fill Colours:

| Attendance | Colour  |
| ---------- | ------- |
| 90%+       | #4E8D63 |
| 75–89%     | #F6A242 |
| Below 75%  | #C05A5A |

Metric Typography:

* Playfair Display
* 700 Weight
* Gold `#F6A242`

---

# Screen 2 — Roster

## Purpose

Displays attendance records for all students in a selected lecture.

---

## Header

Green header identical to Home.

Page Title:

```text
Roster
```

Playfair Display

36px

---

## Session Selector

Dropdown Field

```text
IS31000 Web Application
```

Style:

```text
Background: #FFFFFF
Border: 1px solid #E8E8E7
Radius: 12px
```

---

## Session Summary Card

Highlight Card

Content:

```text
Present        54

Absent         03

Attendance     95%
```

Attendance value:

* Playfair Display
* Gold Accent

---

## Student Attendance List

Each student appears as a card.

### Student Card

```text
Nadun Perera

Attendance: 95%

██████████████████░░
```

Card Style:

```text
Background: #FFFFFF
Border: 1px solid #E8E8E7
Radius: 12px
```

Progress Bar Rules:

* Same as Student App
* Green / Gold / Red based on percentage

---

## Add Manual Attendance

Secondary Button

```text
Add Attendance Manually
```

Style:

```text
Transparent Background

Border: 2px solid #F6A242

Text: #F6A242
```

---

# Screen 3 — Broadcasting

## Purpose

Allows lecturers to start and manage Bluetooth attendance broadcasts.

---

## Header Strip

Background:

```text
#4E8D63
```

Title:

```text
Broadcasting...
```

Playfair Display

36px

---

## Radar Animation Area

Uses:

```text
assets/animated-icons/radar.gif
```

Position:

* Center Screen
* Approximately 55% screen height

---

## Live Session Metric

Displayed below animation.

```text
Connected Students

54
```

Typography:

Value:

* Playfair Display
* 48px
* Gold Accent

Label:

* Lato
* 14px

---

## Animated Session Bottom Sheet

Animation:

```text
Slide Up From Bottom
```

Card Style:

```text
Background: #FFFFFF

Border Radius: 24px 24px 0px 0px
```

---

### Session Details

```text
Course

IS31000 Web Application

Hall

Z9 Hall

Duration

08:00 A.M. – 10:00 A.M.

Current Attendance

54 Students
```

---

## Action Button

### Before Broadcast

Primary Button

```text
Start Broadcast
```

Background:

```text
#F6A242
```

Text:

```text
#FDFDFD
```

---

### During Broadcast

Button switches to:

```text
Stop Broadcast
```

Background:

```text
#C05A5A
```

---

# Screen 4 — Notifications

## Purpose

Provides attendance-related events and system alerts.

---

## Header

Green header consistent with Student App.

Title:

```text
Notifications
```

---

## Notification Cards

Each notification appears inside a card.

Card Style:

```text
Background: #FFFFFF

Border: 1px solid #E8E8E7

Radius: 12px
```

---

### Session Completed

```text
2026/06/21

IS31000 WEB APPLICATION

● SESSION COMPLETED

54 Students Marked Attendance
```

Status Colour:

```text
#4E8D63
```

---

### Warning

```text
● LOW ATTENDANCE
```

Colour:

```text
#D89A3C
```

---

### Failed Session

```text
● BROADCAST FAILED
```

Colour:

```text
#C05A5A
```

---

## Status System

| Status    | Colour  |
| --------- | ------- |
| Completed | #4E8D63 |
| Warning   | #D89A3C |
| Failed    | #C05A5A |

---

# Screen 5 — Settings

## Purpose

Lecturer profile management.

---

## Header

Green institutional header.

Title:

```text
Settings
```

---

## Profile Section

Centered Avatar

Diameter:

```text
80px
```

Below Avatar:

```text
Dr. Shantha Bandara
```

Typography:

* Lato 18px Bold

Role Label:

```text
LECTURER
```

Color:

```text
#BAC0BE
```

---

## Information Card

Read-only information.

Fields:

```text
Name

Email

Department

Staff ID
```

Card Style:

```text
Background: #FFFFFF

Border: 1px solid #E8E8E7

Radius: 12px
```

---

## Actions

### Reset Password

Primary Button

```text
Reset Password
```

Background:

```text
#F6A242
```

---

### Logout

Text Button

```text
Logout
```

Color:

```text
#C05A5A
```

---

# Colour Summary

| Element            | Colour  |
| ------------------ | ------- |
| Primary Background | #FDFDFD |
| Surface            | #FFFFFF |
| Border             | #E8E8E7 |
| Primary Text       | #3C3D48 |
| Secondary Text     | #BAC0BE |
| Gold Accent        | #F6A242 |
| Success            | #4E8D63 |
| Warning            | #D89A3C |
| Error              | #C05A5A |

---

# Typography Summary

| Usage          | Typeface         | Size    |
| -------------- | ---------------- | ------- |
| Page Titles    | Playfair Display | 36px    |
| Section Titles | Playfair Display | 24px    |
| Metrics        | Playfair Display | 36–48px |
| Body Text      | Lato             | 14–16px |
| Labels         | Lato             | 12–14px |
| Buttons        | Lato SemiBold    | 14–16px |

---

# Design Consistency Rule

The Lecturer UI must visually feel like the Student UI.

Shared Components:

* Green Institutional Header
* Attendance Cards
* Progress Bars
* Notification Cards
* Bottom Sheet Animations
* Playfair + Lato Typography
* Navigation Bar
* Status Colour System

Only the workflow differs:

```text
Student  → Scan Bluetooth Signal

Lecturer → Broadcast Bluetooth Signal

Student  → View Personal Attendance

Lecturer → Manage Class Attendance
```

Everything else follows a single SmartPresence design language.
