---
name: KRAMIK — Lavender Classroom
description: A warm, colorful educator workspace that keeps each learner’s next intervention step clear.
colors:
  plum: "#4b3275"
  plum-hover: "#39245f"
  violet: "#7953df"
  blush-canvas: "#fff6f8"
  paper: "#fffdfd"
  ink: "#211b35"
  muted-ink: "#716981"
  blush-border: "#f0e3eb"
  blush-soft: "#fbf0f5"
  lavender-tint: "#eee4ff"
  success: "#168a72"
  danger: "#bb5364"
  warning: "#c26737"
  emerging: "#dc874f"
  story-ink: "#2c2038"
  story-ink-soft: "#51465a"
  story-paper: "#f5f1e9"
  story-paper-light: "#fcfaf5"
  story-line: "#d9d1c5"
  story-lavender: "#b5a2c8"
  story-plum: "#4b345b"
  story-moss: "#687968"
  story-clay: "#b86d4f"
  story-cta-text: "#fffaf3"
typography:
  display:
    fontFamily: "Public Sans, Segoe UI, sans-serif"
    fontSize: "clamp(42px, 5.5vw, 69px)"
    fontWeight: 680
    lineHeight: 1.02
    letterSpacing: "-0.055em"
  landing-display:
    fontFamily: "Fraunces, Georgia, Times New Roman, serif"
    fontSize: "clamp(53px, 5.2vw, 72px)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  landing-headline:
    fontFamily: "Fraunces, Georgia, Times New Roman, serif"
    fontSize: "clamp(37px, 4.1vw, 58px)"
    fontWeight: 400
    lineHeight: 1.05
  landing-body:
    fontFamily: "Public Sans, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  landing-action:
    fontFamily: "Public Sans, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 650
    lineHeight: 1
  headline:
    fontFamily: "Public Sans, Segoe UI, sans-serif"
    fontSize: "clamp(26px, 3vw, 34px)"
    fontWeight: 680
    lineHeight: 1.15
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Public Sans, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 670
    lineHeight: 1.35
  body:
    fontFamily: "Public Sans, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Public Sans, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 650
    lineHeight: 1.4
    letterSpacing: "0.035em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
spacing:
  control: "8px"
  compact: "13px"
  section: "21px"
  page: "34px"
components:
  landing-cta:
    backgroundColor: "{colors.story-plum}"
    textColor: "{colors.story-cta-text}"
    typography: "{typography.landing-action}"
    rounded: "3px"
    padding: "0 18px"
    height: "48px"
  button-primary:
    backgroundColor: "{colors.plum}"
    textColor: "#ffffff"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "0 15px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.plum-hover}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 15px"
    height: "40px"
  card:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "0"
    padding: "0"
  metric-card:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "0"
    padding: "16px 0"
  input:
    backgroundColor: "{colors.blush-canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 11px"
    height: "40px"
---

# Design System: KRAMIK — Lavender Classroom

## Overview

**Creative North Star: “Lavender Classroom”**

Lavender Classroom makes an educator’s next useful intervention step feel visible, encouraging, and manageable. A deep plum navigation rail anchors the workspace while a blush-tinted canvas and nearly white paper cards create a warm, calm place to work. Bright violet highlights interactive moments; small mint, coral, and peach cues distinguish progress and state.

The signature is the connected intervention journey: learner profile, goals, session planning, delivery, observation, progress review, and adaptation. A compact greeting and hero introduce this cycle; real workload metrics and clear next actions support the daily workflow. The interface keeps educators in control and keeps actual learner evidence close to planning.

**Key Characteristics:**
- Deep aubergine navigation against a soft blush canvas.
- Bright violet action cues, with restrained mint and warm status accents.
- Open layouts use spacing, alignment, and hairline dividers for structure.
- Contained surfaces are reserved for meaningful forms, choices, and focused data.
- A labeled intervention cycle connects learner context to the next action.
- The authenticated workspace keeps the educator’s real workflow and records central.

### Public landing extension: Editorial Learning Atlas

The public landing page uses a separate editorial system scoped to `.kramik-story`; it does not retheme login or authenticated surfaces. Fraunces display lettering, warm ivory paper, aubergine anchors, and fine lavender, clay, and moss paths frame the educator-first intervention story. An original branching-path diagram leads into a sequence of asymmetrical editorial sections, a labeled illustrative workspace, and an educator-controlled explanation of the intended Quantum Engine.

The landing page demonstrates KRAMIK’s product flow without making effectiveness claims: fragmented learner context, a connected intervention ecosystem, the six-stage cycle, a sample workspace, the intended adaptive intelligence layer, and supporting family and institutional roles. Existing route behavior remains the source of truth for sign-in and resources.

## Colors

The light palette pairs plum structure with blush paper tones and violet actions; semantic colors remain labeled and secondary.

### Primary
- **Deep classroom plum** ({colors.plum}): Persistent authenticated navigation and primary text-led actions.
- **Plum hover** ({colors.plum-hover}): Hover state for primary controls.
- **Bright lavender violet** ({colors.violet}): Accent color for focus, icons, progress cues, and selected visual details.

### Secondary
- **Steady mint** ({colors.success}): Positive progress and recorded-session cues.
- **Warm coral** ({colors.danger}): Errors and negative states.
- **Peach signal** ({colors.warning}): Caution and warm status labels.
- **Soft apricot** ({colors.emerging}): Emerging or developing progress states.

### Neutral
- **Blush canvas** ({colors.blush-canvas}): Main light-mode page background.
- **Warm paper** ({colors.paper}): Cards, top bars, and input surfaces.
- **Plum ink** ({colors.ink}): Main text on light surfaces.
- **Muted mauve ink** ({colors.muted-ink}): Supporting copy and metadata.
- **Blush divider** ({colors.blush-border}): Quiet boundaries between surfaces and rows.
- **Powder blush** ({colors.blush-soft}): Subtle surface tint for secondary grouping.
- **Lavender mist** ({colors.lavender-tint}): Violet-tinted selection, avatar, and progress backgrounds.

### Public landing palette
- **Aubergine ink** ({colors.story-ink}) and **soft plum** ({colors.story-plum}): Landing text, anchors, and primary action.
- **Warm ivory** ({colors.story-paper}) and **paper light** ({colors.story-paper-light}): Public story canvas and readable sections.
- **Muted lavender** ({colors.story-lavender}): Connective path field and product-story surface.
- **Clay signal** ({colors.story-clay}) and **quiet moss** ({colors.story-moss}): Sparse path nodes and supporting visual cues.

**The Labeled-State Rule.** Color reinforces labeled status; never make progress, caution, or errors identifiable by color alone.

## Typography

**Display Font:** Public Sans (with Segoe UI, sans-serif fallback)  
**Body Font:** Public Sans (with Segoe UI, sans-serif fallback)  
**Label/Mono Font:** IBM Plex Mono (with ui-monospace, monospace fallback where a compact data label calls for it)

**Character:** A contemporary, friendly sans-serif keeps the product approachable while compact labels and strong numeric figures make classroom records quick to scan.

### Hierarchy
- **Display** (weight 680, clamp 42–69px, line-height 1.02): Authenticated educator dashboard hero and workspace heading.
- **Headline** (weight 680, clamp 26–34px, line-height 1.15): Authenticated page titles and greeting.
- **Title** (weight 670, 16px, line-height 1.35): Card and section headings.
- **Body** (weight 400, 14px, line-height 1.55): Explanatory content and learner context.
- **Label** (weight 650, 11px, letter-spacing 0.035em): Compact metric labels and field labels.

### Public landing hierarchy
- **Landing display** (Fraunces 400, clamp 53–72px, line-height 1.02): Main hero.
- **Landing headline** (Fraunces 400, clamp 37–58px, line-height 1.05): Editorial section headings.
- **Landing body** (Public Sans 400, 15px, line-height 1.6): Public story copy. Supporting text uses 11–13px with 1.7–1.85 leading where observed.

**The Scan-First Type Rule.** Use size and weight to establish hierarchy; keep labels short and supporting copy visibly quieter.

## Layout

The authenticated desktop shell uses a fixed 244px navigation rail beside a fluid main column capped at 1500px. The top bar stays visible while the page scrolls; workspace content uses responsive side padding and a 34px top inset. The overview moves from a concise welcome and primary action to a connected intervention-stage row, divider-separated caseload measures, then the active learner and next actions. Route pages use open content groups and fine dividers; reserve contained surfaces for forms, choices, and focused data where the boundary clarifies a task.

At 850px the rail narrows to 216px. At 680px, navigation becomes a slide-in panel, the top bar gains a menu control, page sections stack, and metric cards use a single column. Landing content collapses to a single column by 1050px. Preserve the compact navigation, learner context, readable labels, and reachable actions at narrow widths.

The public landing uses its own width system: full-width editorial bands, content insets of `clamp(30px, 8.3vw, 132px)`, and asymmetric desktop grids. Role, challenge, cycle, resource, and FAQ content uses open rows, dividers, and clear type hierarchy instead of repeated cards. At 1040px the challenge, cycle, and workspace compositions compress; at 760px the menu and all major sections stack; at 480px the path diagram, sample workspace, and role area tighten for narrow phones. Keep the public page horizontally contained and keep the action before the illustration on phones.

**The Context-Then-Action Rule.** Keep learner identity, current goal, intervention stage, evidence, and next action close enough to read as one working unit.

## Elevation & Depth

Spacing, alignment, and one-pixel dividers carry routine structure; avoid stacked borders and shadows on information groups. Reserve elevation for transient overlays and genuinely focused controls. Focus is a clearly visible violet-mixed outline with a 3px stroke and 3px offset. Controls transition over 150ms; honor reduced-motion preferences for animated progress.

The public story relies on tonal fields, fine path geometry, paper layers, and restrained shadows for its preview scene. The preview window uses a 0 25px 54px aubergine shadow; the small connected-context note uses 0 12px 27px. Public actions and navigation transition over 150–180ms, and the surface honors reduced motion.

## Shapes

The interface uses gently rounded controls and purposeful selection states, while routine information remains on open surfaces. Inputs and buttons use clear borders or fills, rather than ornamental outlines. Avatar marks and cycle nodes are circular; the connected cycle is a labeled path rather than a decorative ring or set of tiles.

Landing elements use mostly square paper planes and 3px actions, with circular journey nodes and the learner-path center as the signature geometry. Preserve the asymmetric typography and avoid converting the narrative into a uniform card grid.

## Components

### Buttons
- **Shape:** Compact rounded rectangles (8px), at least 40px high.
- **Primary:** Plum fill with white text, 13px semibold type, and 15px horizontal padding.
- **Hover / Focus:** Primary shifts to deeper plum and lifts by 1px; global focus uses the visible violet-mixed outline.
- **Secondary / Quiet:** Paper fill and blush border for secondary actions; quiet actions use plum text on transparent background.

### Chips
- **Style:** Small tinted fills with compact, bold labels; warm review states use a peach field and deep warm text.
- **State:** Always pair semantic color with an explicit status label.

### Cards / Containers
- **Default:** Do not wrap routine copy or metrics in cards; use spacing and fine dividers.
- **Contained surfaces:** Keep a boundary only when it clarifies an active form, selectable choice, focused data view, or media preview.
- **Elevation:** No routine card shadows. Use depth only for overlays and controls that need separation.
- **Padding:** Let open content align to the page grid; use compact padding only inside a purposeful container.

### Inputs / Fields
- **Style:** Paper or canvas fill, 1px blush divider, 8px radius, and a minimum 40px control height.
- **Focus:** Visible 3px outline with a 3px offset; the login field also shifts its border and adds a faint violet halo.
- **Error / Disabled:** Keep message text and explicit state labels alongside semantic colors; disabled controls use disabled cursor and opacity treatment.

### Navigation
- **Style:** Fixed plum rail on desktop with labeled icons, 43px destinations, and 10px active-item rounding. The active destination uses a brighter violet pill with white text and a subtle inset highlight.
- **Typography:** Compact 13px medium-weight labels; group headings are 10px uppercase with expanded tracking.
- **Mobile:** Rail becomes a compact menu trigger and overlay panel below 680px.

### Intervention cycle
Seven labeled stages—Profile, Goal, Plan, Deliver, Observe, Review, Adapt—form a connected path. Completed and current markers use the primary plum; the current step also uses a stronger text weight. The dashboard hero repeats the journey in a circular diagram.

### Metric cards
Caseload measures sit in a shared row with fine separators, tabular values, and short labels. Avoid an individual tile or colored icon field for each measure.

### Public landing CTA
- **Primary action:** Aubergine fill and light text, 3px corners, 48px minimum height, generous 18px horizontal padding. Secondary story links remain text-led with clear underlines on hover.

### Learning path illustration
- Fine SVG route lines, varied muted path colors, and a small number of outlined nodes organize the individual-learning story. The diagram is geometry, not a learner outcome graphic; keep paths illustrative and do not attach fabricated measures or claims.

### Sample workspace preview
- A clearly labeled illustrative desktop workspace is embedded in a deep plum editorial field. Keep its learner and session content identified as sample; it is a marketing preview, not a data source or additional interactive app route.

## Do's and Don'ts

### Do:
- **Do** retain learner, goal, cycle stage, evidence, and next step as connected context.
- **Do** keep primary actions at least 40px high and preserve visible keyboard focus.
- **Do** use semantic success, danger, warning, and emerging roles with readable labels.
- **Do** honor reduced-motion preferences for animated progress.
- **Do** preserve both light and dark theme role mapping.
- **Do** use real workspace values and clearly identify sample workspace data.
- **Do** keep the editorial learning-atlas system scoped to the public landing surface.
- **Do** state that the Quantum Engine is intended support and keep educator judgment explicit.

### Don't:
- **Don't** rely on color alone to communicate intervention state or errors.
- **Don't** add decorative gradients, dense ornament, or large shadows to routine record surfaces.
- **Don't** imply sample telemetry is validated evidence or that a recommendation replaces educator judgment.
- **Don't** copy sample names, counts, schedules, awards, or claims from the dashboard reference into product records.
- **Don't** apply the landing palette or type system to authenticated workflows without a separately approved system change.
- **Don't** present the illustrative workspace, path nodes, or engine graphic as measured learner impact.

