# Margin Mechanic — Design Brainstorm

<response>
<text>
## Idea A — "Garage Terminal" (Industrial Dark UI)

**Design Movement:** Industrial Brutalism meets Terminal Aesthetics

**Core Principles:**
1. Raw, high-contrast monochrome base with a single electric accent (amber/orange)
2. Monospaced type for numbers; condensed sans-serif for labels — data feels "live"
3. Hard edges, no border-radius — cards feel like steel panels on a workbench
4. Noise/grain texture overlay on the header to evoke a weathered metal surface

**Color Philosophy:**
- Background: near-black `#0D0D0D`
- Surface: `#1A1A1A` (card panels)
- Accent: Amber `#F59E0B` — the glow of a diagnostic readout
- Positive profit: Lime `#84CC16`; negative: Red `#EF4444`
- Muted text: `#6B7280`

**Layout Paradigm:**
- Sticky header spans full width, divided into three equal columns — each column is a "gauge"
- Inspection list is a single-column feed of "diagnostic cards"
- Cards have a left-border accent stripe (amber when toggled on)

**Signature Elements:**
1. Monospaced dollar amounts that tick/animate when values change
2. Toggle switches styled as industrial circuit breakers
3. A thin amber progress bar below the header showing "total repair budget consumed"

**Interaction Philosophy:**
Toggling a repair item "activates" the card — it glows amber and the override input slides in from the left like a drawer opening

**Animation:**
- Card activation: 150ms ease-out border-color + background shift
- Profit number: CSS counter animation on value change (200ms)
- Override input: 180ms slide-in from left with opacity fade

**Typography System:**
- Display/numbers: `JetBrains Mono` (monospaced, technical)
- Labels/body: `Barlow Condensed` (industrial, compact)
- Hierarchy: Large 3xl mono for profit, sm condensed for symptoms
</text>
<probability>0.07</probability>
</response>

<response>
<text>
## Idea B — "Dealer's Ledger" (Dark Financial Dashboard)

**Design Movement:** Bloomberg Terminal meets Modern Fintech

**Core Principles:**
1. Deep navy background — authority and precision, not just "dark mode"
2. Tabular data discipline: numbers right-aligned, labels left-aligned
3. Subtle card elevation via layered dark surfaces (not borders)
4. Color is reserved exclusively for data meaning (green = profit, red = loss, yellow = caution)

**Color Philosophy:**
- Background: `#0A0F1E` (deep navy)
- Surface L1: `#111827`; Surface L2: `#1F2937`
- Accent: Electric teal `#06B6D4`
- Profit positive: `#10B981`; negative: `#F87171`
- Text primary: `#F9FAFB`; secondary: `#9CA3AF`

**Layout Paradigm:**
- Sticky header: three-column grid with a vertical divider rule between each metric
- Inspection cards: two-column layout on tablet+, single-column on mobile
- Each card has a compact "cost comparison bar" (DIY vs Shop) rendered as a small inline bar chart

**Signature Elements:**
1. Inline mini bar chart comparing DIY vs Shop cost per card
2. A running "Repair Budget" progress ring in the header
3. Subtle row-striping on the inspection list for scannability

**Interaction Philosophy:**
Toggling a card reveals a cost override panel that slides down smoothly, with the card border transitioning from neutral to teal

**Animation:**
- Toggle on: 200ms card border teal transition + panel slide-down
- Profit value: smooth number morph (framer-motion layout animation)
- Card hover: 2px lift shadow transition, 120ms

**Typography System:**
- Numbers: `IBM Plex Mono`
- UI/Labels: `IBM Plex Sans` (cohesive IBM Plex family)
- Hierarchy: 4xl bold mono for profit, xs uppercase tracking-widest for section labels
</text>
<probability>0.09</probability>
</response>

<response>
<text>
## Idea C — "Wrench & Ledger" (Rugged Utility Dark)

**Design Movement:** Rugged Utility Tool — think Snap-on tool catalog meets a mobile diagnostic app

**Core Principles:**
1. Charcoal-black base with a bold orange-red accent — the color of a warning light
2. Chunky, touch-friendly targets (min 48px) — this is used with greasy hands
3. Cards use a subtle top-border accent stripe as the primary visual differentiator
4. Typography is bold and legible at a glance — no decorative flourishes

**Color Philosophy:**
- Background: `#111111`
- Card surface: `#1C1C1E` (iOS dark gray, familiar and clean)
- Accent: `#FF4500` (OBD warning orange-red)
- Profit positive: `#30D158`; negative: `#FF453A`
- Muted: `#636366`

**Layout Paradigm:**
- Sticky header: stacked vertically on mobile (purchase → sale → profit), horizontal on desktop
- Profit is the largest element — always dominant
- Inspection list: full-width single column, cards separated by a thin rule

**Signature Elements:**
1. Profit display uses a large, bold, colored number that pulses briefly on change
2. Each card has a top-border stripe that turns orange-red when "Needs Repair" is toggled
3. The override input is styled like a physical dial readout — monospaced, bordered

**Interaction Philosophy:**
Direct and immediate — no unnecessary animations. Toggling a switch immediately reveals the override input. The profit number responds instantly.

**Animation:**
- Toggle: 150ms ease-out card border + background tint
- Profit number: brief scale pulse (1.0 → 1.04 → 1.0) over 200ms on value change
- Override input: 160ms height expand from 0

**Typography System:**
- Numbers/amounts: `Space Mono` (technical, readable)
- Labels/body: `Inter` used sparingly, only for body text (not the primary display font)
- Primary display: `Bebas Neue` for the "Projected Profit" label
- Hierarchy: 5xl bold for profit value, xs uppercase for card metadata
</text>
<probability>0.08</probability>
</response>

---

## Selected Design: **Idea A — "Garage Terminal"**

Industrial Brutalism meets Terminal Aesthetics. Amber accent on near-black. Monospaced numbers. Hard-edged cards. The UI should feel like a diagnostic readout in a garage bay.
