/*
 * DESIGN PHILOSOPHY: Premium Minimalist Dark
 * - Background #111, white primary, muted gray secondary
 * - Single accent: electric blue for active states & profit
 * - Inter for UI; JetBrains Mono for all dollar values
 * - Generous padding, collapsed symptoms behind (i) icon, no decorative noise
 */

import { useMemo, useState, useCallback, useRef, useEffect } from "react";
import { Info, Wrench } from "lucide-react";

// ─── Data ─────────────────────────────────────────────────────────────────────

interface InspectionItem {
  id: string;
  category: string;
  item: string;
  symptoms: string;
  diyCostDefault: number;
  shopCostDefault: number;
}

const INSPECTION_DATA: InspectionItem[] = [
  {
    id: "timing_system",
    category: "Standard Truck",
    item: "Timing System (Belt/Chain)",
    symptoms:
      "Listen for front-engine rattle on cold start; check for timing-related misfire codes.",
    diyCostDefault: 800,
    shopCostDefault: 2350,
  },
  {
    id: "water_pump",
    category: "Standard Truck",
    item: "Cooling System / Water Pump",
    symptoms:
      "Inspect weep hole for coolant crust; check for bearing play/whining.",
    diyCostDefault: 150,
    shopCostDefault: 575,
  },
  {
    id: "brakes",
    category: "Standard Truck",
    item: "Brakes (Pads & Rotors)",
    symptoms:
      "Measure rotor thickness; check for pulsation during hard braking.",
    diyCostDefault: 350,
    shopCostDefault: 750,
  },
  {
    id: "electrical",
    category: "Standard Truck",
    item: "Alternator & Charging",
    symptoms:
      "Test voltage output (should be ~14V running); listen for bearing whine.",
    diyCostDefault: 225,
    shopCostDefault: 525,
  },
  {
    id: "suspension",
    category: "Standard Truck",
    item: "Suspension (Struts/Shocks)",
    symptoms:
      "Bounce test; inspect for leaking hydraulic fluid on the shock body.",
    diyCostDefault: 450,
    shopCostDefault: 1000,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCurrency(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  return (
    sign +
    "$" +
    abs.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })
  );
}

function parseDollar(raw: string): number {
  const n = parseFloat(raw.replace(/[^0-9.]/g, ""));
  return isNaN(n) ? 0 : n;
}

// ─── Toggle Switch ─────────────────────────────────────────────────────────────

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`mm-toggle${checked ? " on" : ""}`}
    >
      <span className="mm-toggle-thumb" />
    </button>
  );
}

// ─── Animated Profit Number ────────────────────────────────────────────────────

function ProfitDisplay({ value }: { value: number }) {
  const [animKey, setAnimKey] = useState(0);
  const prev = useRef(value);

  useEffect(() => {
    if (prev.current !== value) {
      setAnimKey((k) => k + 1);
      prev.current = value;
    }
  }, [value]);

  const isPositive = value >= 0;

  return (
    <span
      key={animKey}
      className="mono font-bold profit-pulse"
      style={{
        fontSize: "clamp(1.6rem, 5.5vw, 2.4rem)",
        lineHeight: 1,
        color: isPositive
          ? "oklch(0.723 0.219 142.5)"
          : "oklch(0.637 0.237 25.33)",
        transition: "color 200ms",
      }}
    >
      {formatCurrency(value)}
    </span>
  );
}

// ─── Compact Price Input ───────────────────────────────────────────────────────

function PriceInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  const [raw, setRaw] = useState(value === 0 ? "" : String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setRaw(value === 0 ? "" : String(value));
  }, [value, focused]);

  return (
    <div className="flex flex-col gap-1">
      <label
        style={{
          fontSize: 10,
          fontWeight: 500,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "oklch(0.45 0.008 264)",
        }}
      >
        {label}
      </label>
      <div className="flex items-center gap-1">
        <span
          className="mono font-medium"
          style={{ fontSize: 14, color: "oklch(0.55 0.01 264)" }}
        >
          $
        </span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="0"
          value={focused ? raw : value === 0 ? "" : String(value)}
          onFocus={() => {
            setFocused(true);
            setRaw(value === 0 ? "" : String(value));
          }}
          onBlur={() => {
            setFocused(false);
            onChange(parseDollar(raw));
          }}
          onChange={(e) => {
            setRaw(e.target.value);
            onChange(parseDollar(e.target.value));
          }}
          style={{
            background: "transparent",
            border: "none",
            outline: "none",
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 600,
            fontSize: 16,
            color: "oklch(0.96 0.003 264)",
            caretColor: "oklch(0.623 0.214 259.8)",
            width: 90,
          }}
        />
      </div>
    </div>
  );
}

// ─── Sticky Header ─────────────────────────────────────────────────────────────

function Header({
  purchasePrice,
  targetSalePrice,
  totalRepairCost,
  onPurchaseChange,
  onTargetChange,
}: {
  purchasePrice: number;
  targetSalePrice: number;
  totalRepairCost: number;
  onPurchaseChange: (v: number) => void;
  onTargetChange: (v: number) => void;
}) {
  const profit = targetSalePrice - purchasePrice - totalRepairCost;

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "oklch(0.12 0.005 264)",
        borderBottom: "1px solid oklch(1 0 0 / 0.08)",
        backdropFilter: "blur(12px)",
      }}
    >
      {/* Top row: brand + inputs */}
      <div
        className="container"
        style={{
          paddingTop: 14,
          paddingBottom: 14,
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        {/* Brand mark */}
        <div
          className="flex items-center gap-2 flex-shrink-0"
          style={{ marginRight: 4 }}
        >
          <Wrench
            size={15}
            style={{ color: "oklch(0.623 0.214 259.8)" }}
          />
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 600,
              fontSize: 12,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "oklch(0.623 0.214 259.8)",
            }}
          >
            MM
          </span>
        </div>

        {/* Divider */}
        <div
          style={{
            width: 1,
            height: 28,
            background: "oklch(1 0 0 / 0.08)",
            flexShrink: 0,
          }}
        />

        {/* Purchase input */}
        <PriceInput
          label="Purchase"
          value={purchasePrice}
          onChange={onPurchaseChange}
        />

        {/* Divider */}
        <div
          style={{
            width: 1,
            height: 28,
            background: "oklch(1 0 0 / 0.08)",
            flexShrink: 0,
          }}
        />

        {/* Target sale input */}
        <PriceInput
          label="Target Sale"
          value={targetSalePrice}
          onChange={onTargetChange}
        />

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Profit */}
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <span
            style={{
              fontSize: 10,
              fontWeight: 500,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "oklch(0.45 0.008 264)",
            }}
          >
            Profit
          </span>
          <ProfitDisplay value={profit} />
        </div>
      </div>

      {/* Repair cost sub-bar */}
      {totalRepairCost > 0 && (
        <div
          className="container"
          style={{
            paddingTop: 6,
            paddingBottom: 8,
            borderTop: "1px solid oklch(1 0 0 / 0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 6,
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: "oklch(0.45 0.008 264)",
              letterSpacing: "0.06em",
            }}
          >
            Repair costs
          </span>
          <span
            className="mono"
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "oklch(0.623 0.214 259.8)",
            }}
          >
            {formatCurrency(totalRepairCost)}
          </span>
        </div>
      )}
    </header>
  );
}

// ─── Inspection Card ───────────────────────────────────────────────────────────

interface CardState {
  needsRepair: boolean;
  overrideCost: string;
  showSymptoms: boolean;
}

function InspectionCard({
  item,
  state,
  onToggle,
  onOverrideChange,
  onToggleSymptoms,
}: {
  item: InspectionItem;
  state: CardState;
  onToggle: () => void;
  onOverrideChange: (val: string) => void;
  onToggleSymptoms: () => void;
}) {
  const effectiveCost = state.needsRepair
    ? parseDollar(state.overrideCost) || item.diyCostDefault
    : 0;

  return (
    <div className={`mm-card${state.needsRepair ? " active" : ""}`}>
      <div style={{ padding: "18px 20px" }}>
        {/* Title row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          {/* Left: title + info icon */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
            <span
              style={{
                fontWeight: 600,
                fontSize: 15,
                color: "oklch(0.96 0.003 264)",
                lineHeight: 1.3,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {item.item}
            </span>
            <button
              onClick={onToggleSymptoms}
              aria-label="Show inspection tips"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 20,
                height: 20,
                borderRadius: "50%",
                border: "1px solid oklch(1 0 0 / 0.12)",
                background: "transparent",
                flexShrink: 0,
                color: state.showSymptoms
                  ? "oklch(0.623 0.214 259.8)"
                  : "oklch(0.45 0.008 264)",
                transition: "color 150ms, border-color 150ms",
              }}
            >
              <Info size={11} />
            </button>
          </div>

          {/* Right: toggle */}
          <Toggle checked={state.needsRepair} onChange={onToggle} />
        </div>

        {/* Symptoms (collapsed by default) */}
        {state.showSymptoms && (
          <p
            className="symptoms-reveal"
            style={{
              marginTop: 10,
              fontSize: 13,
              lineHeight: 1.6,
              color: "oklch(0.55 0.01 264)",
            }}
          >
            {item.symptoms}
          </p>
        )}

        {/* Bottom row: cost display OR override input */}
        <div style={{ marginTop: 14 }}>
          {!state.needsRepair ? (
            /* OFF state: muted cost display */
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <CostLabel label="DIY" value={item.diyCostDefault} />
              <span style={{ color: "oklch(0.28 0.005 264)", fontSize: 12 }}>|</span>
              <CostLabel label="Shop" value={item.shopCostDefault} />
            </div>
          ) : (
            /* ON state: override input */
            <div className="override-panel">
              <label
                style={{
                  display: "block",
                  fontSize: 11,
                  fontWeight: 500,
                  letterSpacing: "0.10em",
                  textTransform: "uppercase",
                  color: "oklch(0.45 0.008 264)",
                  marginBottom: 6,
                }}
              >
                Estimated DIY Cost
              </label>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  background: "oklch(0.10 0.004 264)",
                  border: "1px solid oklch(0.623 0.214 259.8 / 0.35)",
                  borderRadius: 6,
                  padding: "8px 12px",
                }}
              >
                <span
                  className="mono"
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: "oklch(0.623 0.214 259.8)",
                  }}
                >
                  $
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={state.overrideCost}
                  onChange={(e) => onOverrideChange(e.target.value)}
                  style={{
                    flex: 1,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 600,
                    fontSize: 18,
                    color: "oklch(0.96 0.003 264)",
                    caretColor: "oklch(0.623 0.214 259.8)",
                  }}
                />
                {/* Effective cost hint */}
                <span
                  className="mono"
                  style={{
                    fontSize: 12,
                    color: "oklch(0.45 0.008 264)",
                    whiteSpace: "nowrap",
                  }}
                >
                  adding {formatCurrency(effectiveCost)}
                </span>
              </div>
              {/* Baseline reference */}
              <p
                style={{
                  marginTop: 6,
                  fontSize: 12,
                  color: "oklch(0.40 0.008 264)",
                }}
              >
                Baseline: DIY {formatCurrency(item.diyCostDefault)} · Shop{" "}
                {formatCurrency(item.shopCostDefault)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CostLabel({ label, value }: { label: string; value: number }) {
  return (
    <span style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
      <span
        style={{
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "oklch(0.40 0.008 264)",
        }}
      >
        {label}
      </span>
      <span
        className="mono"
        style={{ fontSize: 13, fontWeight: 500, color: "oklch(0.55 0.01 264)" }}
      >
        {formatCurrency(value)}
      </span>
    </span>
  );
}

// ─── Summary Strip ─────────────────────────────────────────────────────────────

function SummaryStrip({
  activeCount,
  totalRepairCost,
  projectedProfit,
}: {
  activeCount: number;
  totalRepairCost: number;
  projectedProfit: number;
}) {
  const isPositive = projectedProfit >= 0;

  return (
    <div
      style={{
        marginTop: 8,
        marginBottom: 40,
        padding: "20px 24px",
        background: "oklch(0.14 0.005 264)",
        border: "1px solid oklch(1 0 0 / 0.07)",
        borderRadius: 8,
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: 16,
      }}
    >
      <SummaryCell label="Items Flagged" value={`${activeCount} / ${INSPECTION_DATA.length}`} />
      <SummaryCell label="Total Repairs" value={formatCurrency(totalRepairCost)} mono />
      <SummaryCell
        label="Net Profit"
        value={formatCurrency(projectedProfit)}
        mono
        color={
          isPositive ? "oklch(0.723 0.219 142.5)" : "oklch(0.637 0.237 25.33)"
        }
      />
    </div>
  );
}

function SummaryCell({
  label,
  value,
  mono,
  color,
}: {
  label: string;
  value: string;
  mono?: boolean;
  color?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <span
        style={{
          fontSize: 10,
          fontWeight: 500,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "oklch(0.40 0.008 264)",
        }}
      >
        {label}
      </span>
      <span
        className={mono ? "mono" : ""}
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: color ?? "oklch(0.96 0.003 264)",
        }}
      >
        {value}
      </span>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function Home() {
  const [purchasePrice, setPurchasePrice] = useState(0);
  const [targetSalePrice, setTargetSalePrice] = useState(0);

  const [cardStates, setCardStates] = useState<Record<string, CardState>>(
    () =>
      Object.fromEntries(
        INSPECTION_DATA.map((item) => [
          item.id,
          {
            needsRepair: false,
            overrideCost: String(item.diyCostDefault),
            showSymptoms: false,
          },
        ])
      )
  );

  const handleToggle = useCallback((id: string) => {
    setCardStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], needsRepair: !prev[id].needsRepair },
    }));
  }, []);

  const handleOverride = useCallback((id: string, val: string) => {
    setCardStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], overrideCost: val },
    }));
  }, []);

  const handleToggleSymptoms = useCallback((id: string) => {
    setCardStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], showSymptoms: !prev[id].showSymptoms },
    }));
  }, []);

  const totalRepairCost = useMemo(
    () =>
      INSPECTION_DATA.reduce((sum, item) => {
        const s = cardStates[item.id];
        if (!s.needsRepair) return sum;
        return sum + (parseDollar(s.overrideCost) || item.diyCostDefault);
      }, 0),
    [cardStates]
  );

  const projectedProfit = targetSalePrice - purchasePrice - totalRepairCost;
  const activeCount = Object.values(cardStates).filter((s) => s.needsRepair).length;

  return (
    <div style={{ minHeight: "100vh", background: "oklch(0.10 0.004 264)" }}>
      <Header
        purchasePrice={purchasePrice}
        targetSalePrice={targetSalePrice}
        totalRepairCost={totalRepairCost}
        onPurchaseChange={setPurchasePrice}
        onTargetChange={setTargetSalePrice}
      />

      <main className="container" style={{ paddingTop: 28, paddingBottom: 16 }}>
        {/* Section heading */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "oklch(0.40 0.008 264)",
            }}
          >
            Inspection Checklist · Standard Truck
          </span>
          {activeCount > 0 && (
            <span
              className="mono"
              style={{
                fontSize: 11,
                color: "oklch(0.623 0.214 259.8)",
              }}
            >
              {activeCount} flagged
            </span>
          )}
        </div>

        {/* Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {INSPECTION_DATA.map((item) => (
            <InspectionCard
              key={item.id}
              item={item}
              state={cardStates[item.id]}
              onToggle={() => handleToggle(item.id)}
              onOverrideChange={(val) => handleOverride(item.id, val)}
              onToggleSymptoms={() => handleToggleSymptoms(item.id)}
            />
          ))}
        </div>

        {/* Summary */}
        <div style={{ marginTop: 24 }}>
          <SummaryStrip
            activeCount={activeCount}
            totalRepairCost={totalRepairCost}
            projectedProfit={projectedProfit}
          />
        </div>
      </main>
    </div>
  );
}
