/*
 * DESIGN PHILOSOPHY: "Garage Terminal" — Industrial Brutalism meets Terminal Aesthetics
 * - Near-black background, amber accent (#F59E0B / oklch amber)
 * - JetBrains Mono for all dollar amounts; Barlow Condensed for labels
 * - Hard edges, no border-radius — steel panel aesthetic
 * - Amber left-border stripe activates when "Needs Repair" is toggled
 */

import { useMemo, useState, useCallback, useRef, useEffect } from "react";
import { Wrench, DollarSign, TrendingUp, AlertTriangle, CheckCircle2, ChevronDown } from "lucide-react";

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
    symptoms: "Listen for front-engine rattle on cold start; check for timing-related misfire codes.",
    diyCostDefault: 800,
    shopCostDefault: 2350,
  },
  {
    id: "water_pump",
    category: "Standard Truck",
    item: "Cooling System / Water Pump",
    symptoms: "Inspect weep hole for coolant crust; check for bearing play/whining.",
    diyCostDefault: 150,
    shopCostDefault: 575,
  },
  {
    id: "brakes",
    category: "Standard Truck",
    item: "Brakes (Pads & Rotors)",
    symptoms: "Measure rotor thickness; check for pulsation during hard braking.",
    diyCostDefault: 350,
    shopCostDefault: 750,
  },
  {
    id: "electrical",
    category: "Standard Truck",
    item: "Alternator & Charging",
    symptoms: "Test voltage output (should be ~14V running); listen for bearing whine.",
    diyCostDefault: 225,
    shopCostDefault: 525,
  },
  {
    id: "suspension",
    category: "Standard Truck",
    item: "Suspension (Struts/Shocks)",
    symptoms: "Bounce test; inspect for leaking hydraulic fluid on the shock body.",
    diyCostDefault: 450,
    shopCostDefault: 1000,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCurrency(value: number): string {
  const abs = Math.abs(value);
  return (value < 0 ? "-$" : "$") + abs.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function parseDollar(raw: string): number {
  const n = parseFloat(raw.replace(/[^0-9.]/g, ""));
  return isNaN(n) ? 0 : n;
}

// ─── Circuit Switch ────────────────────────────────────────────────────────────

function CircuitSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`circuit-switch${checked ? " on" : ""}`}
      style={{ minWidth: 48 }}
    >
      <span className="circuit-switch-thumb" />
    </button>
  );
}

// ─── Animated Profit Number ────────────────────────────────────────────────────

function ProfitDisplay({ value }: { value: number }) {
  const [key, setKey] = useState(0);
  const prevValue = useRef(value);

  useEffect(() => {
    if (prevValue.current !== value) {
      setKey((k) => k + 1);
      prevValue.current = value;
    }
  }, [value]);

  const isPositive = value >= 0;
  const colorClass = isPositive ? "text-[oklch(0.723_0.219_142.5)]" : "text-[oklch(0.637_0.237_25.33)]";

  return (
    <span
      key={key}
      className={`mono font-bold profit-pulse ${colorClass}`}
      style={{ fontSize: "clamp(1.75rem, 6vw, 2.75rem)", lineHeight: 1 }}
    >
      {formatCurrency(value)}
    </span>
  );
}

// ─── Dashboard Header ──────────────────────────────────────────────────────────

interface DashboardProps {
  purchasePrice: number;
  targetSalePrice: number;
  totalRepairCost: number;
  onPurchaseChange: (v: number) => void;
  onTargetChange: (v: number) => void;
}

function DashboardHeader({ purchasePrice, targetSalePrice, totalRepairCost, onPurchaseChange, onTargetChange }: DashboardProps) {
  const projectedProfit = targetSalePrice - purchasePrice - totalRepairCost;

  // Budget bar: what % of the spread is consumed by repairs
  const spread = targetSalePrice - purchasePrice;
  const budgetPct = spread > 0 ? Math.min(100, (totalRepairCost / spread) * 100) : 0;
  const budgetOver = totalRepairCost > spread;

  return (
    <header
      className="sticky top-0 z-50 grain-overlay"
      style={{
        background: "oklch(0.11 0.006 285)",
        borderBottom: "1px solid oklch(1 0 0 / 0.1)",
        boxShadow: "0 4px 24px oklch(0 0 0 / 0.5)",
      }}
    >
      <div className="relative z-10">
        {/* App title bar */}
        <div
          className="flex items-center gap-2 px-4 pt-3 pb-2"
          style={{ borderBottom: "1px solid oklch(1 0 0 / 0.06)" }}
        >
          <Wrench size={16} className="text-[oklch(0.769_0.188_70.08)]" />
          <span
            className="mono font-semibold tracking-widest uppercase text-xs"
            style={{ color: "oklch(0.769 0.188 70.08)", letterSpacing: "0.18em" }}
          >
            Margin Mechanic
          </span>
          <span
            className="ml-auto mono text-xs"
            style={{ color: "oklch(0.45 0.01 285)" }}
          >
            Standard Truck
          </span>
        </div>

        {/* Three gauge columns */}
        <div className="grid grid-cols-3" style={{ borderBottom: "1px solid oklch(1 0 0 / 0.06)" }}>
          {/* Purchase Price */}
          <GaugeInput
            label="Purchase"
            icon={<DollarSign size={12} />}
            value={purchasePrice}
            onChange={onPurchaseChange}
            borderRight
          />
          {/* Target Sale Price */}
          <GaugeInput
            label="Target Sale"
            icon={<TrendingUp size={12} />}
            value={targetSalePrice}
            onChange={onTargetChange}
            borderRight
          />
          {/* Projected Profit — read-only */}
          <div className="flex flex-col items-center justify-center px-3 py-3 gap-1">
            <span
              className="mono uppercase tracking-widest text-[10px] flex items-center gap-1"
              style={{ color: "oklch(0.55 0.01 285)" }}
            >
              <CheckCircle2 size={10} />
              Profit
            </span>
            <ProfitDisplay value={projectedProfit} />
          </div>
        </div>

        {/* Repair cost summary row */}
        <div className="flex items-center justify-between px-4 py-2 gap-4">
          <div className="flex items-center gap-2">
            <span className="mono text-xs" style={{ color: "oklch(0.55 0.01 285)" }}>
              TOTAL REPAIR COST
            </span>
            <span
              className="mono font-semibold text-sm"
              style={{ color: totalRepairCost > 0 ? "oklch(0.769 0.188 70.08)" : "oklch(0.55 0.01 285)" }}
            >
              {formatCurrency(totalRepairCost)}
            </span>
          </div>
          {budgetOver && (
            <span className="flex items-center gap-1 mono text-[10px]" style={{ color: "oklch(0.637 0.237 25.33)" }}>
              <AlertTriangle size={10} />
              OVER BUDGET
            </span>
          )}
        </div>

        {/* Budget consumption bar */}
        <div style={{ height: 3, background: "oklch(1 0 0 / 0.06)" }}>
          <div
            className="budget-bar-fill h-full"
            style={{
              width: `${budgetPct}%`,
              background: budgetOver
                ? "oklch(0.637 0.237 25.33)"
                : budgetPct > 70
                ? "oklch(0.769 0.188 70.08)"
                : "oklch(0.723 0.219 142.5)",
            }}
          />
        </div>
      </div>
    </header>
  );
}

function GaugeInput({
  label,
  icon,
  value,
  onChange,
  borderRight,
}: {
  label: string;
  icon: React.ReactNode;
  value: number;
  onChange: (v: number) => void;
  borderRight?: boolean;
}) {
  const [raw, setRaw] = useState(value === 0 ? "" : String(value));
  const [focused, setFocused] = useState(false);

  // Keep raw in sync when value changes externally
  useEffect(() => {
    if (!focused) {
      setRaw(value === 0 ? "" : String(value));
    }
  }, [value, focused]);

  return (
    <div
      className="flex flex-col items-center justify-center px-3 py-3 gap-1"
      style={borderRight ? { borderRight: "1px solid oklch(1 0 0 / 0.08)" } : {}}
    >
      <span
        className="mono uppercase tracking-widest text-[10px] flex items-center gap-1"
        style={{ color: "oklch(0.55 0.01 285)" }}
      >
        {icon}
        {label}
      </span>
      <div className="relative flex items-center">
        <span
          className="absolute left-0 mono font-semibold text-base pointer-events-none select-none"
          style={{ color: "oklch(0.769 0.188 70.08)" }}
        >
          $
        </span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={focused ? raw : (value === 0 ? "" : String(value))}
          placeholder="0"
          onFocus={() => { setFocused(true); setRaw(value === 0 ? "" : String(value)); }}
          onBlur={() => { setFocused(false); onChange(parseDollar(raw)); }}
          onChange={(e) => {
            setRaw(e.target.value);
            const n = parseDollar(e.target.value);
            onChange(n);
          }}
          className="mono font-semibold text-base bg-transparent border-none outline-none w-24 pl-4 text-center"
          style={{
            color: "oklch(0.92 0.005 65)",
            caretColor: "oklch(0.769 0.188 70.08)",
          }}
        />
      </div>
    </div>
  );
}

// ─── Inspection Card ───────────────────────────────────────────────────────────

interface CardState {
  needsRepair: boolean;
  overrideCost: string; // raw string for controlled input
}

function InspectionCard({
  item,
  state,
  onToggle,
  onOverrideChange,
}: {
  item: InspectionItem;
  state: CardState;
  onToggle: () => void;
  onOverrideChange: (val: string) => void;
}) {
  const effectiveCost = state.needsRepair
    ? parseDollar(state.overrideCost) || item.diyCostDefault
    : 0;

  const savings = item.shopCostDefault - item.diyCostDefault;

  return (
    <div className={`garage-card${state.needsRepair ? " active" : ""} p-4`}>
      {/* Card header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3
            className="font-semibold text-base leading-tight"
            style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              color: state.needsRepair ? "oklch(0.92 0.005 65)" : "oklch(0.75 0.005 65)",
              transition: "color 150ms",
            }}
          >
            {item.item}
          </h3>
          <p
            className="text-xs mt-1 leading-snug"
            style={{ color: "oklch(0.50 0.01 285)", fontFamily: "'Barlow Condensed', sans-serif" }}
          >
            {item.symptoms}
          </p>
        </div>

        {/* Circuit switch */}
        <div className="flex flex-col items-center gap-1 flex-shrink-0">
          <CircuitSwitch checked={state.needsRepair} onChange={onToggle} />
          <span
            className="mono text-[9px] uppercase tracking-wider"
            style={{ color: state.needsRepair ? "oklch(0.769 0.188 70.08)" : "oklch(0.40 0.01 285)" }}
          >
            {state.needsRepair ? "REPAIR" : "SKIP"}
          </span>
        </div>
      </div>

      {/* Cost row */}
      <div
        className="flex items-center justify-between mt-3 pt-3"
        style={{ borderTop: "1px solid oklch(1 0 0 / 0.07)" }}
      >
        <div className="flex gap-4">
          <CostBadge label="DIY" value={item.diyCostDefault} highlight={state.needsRepair} />
          <CostBadge label="SHOP" value={item.shopCostDefault} />
        </div>
        <div className="flex items-center gap-1">
          <span className="mono text-[10px]" style={{ color: "oklch(0.723 0.219 142.5)" }}>
            DIY SAVES
          </span>
          <span className="mono font-semibold text-xs" style={{ color: "oklch(0.723 0.219 142.5)" }}>
            {formatCurrency(savings)}
          </span>
        </div>
      </div>

      {/* Override panel */}
      {state.needsRepair && (
        <div className="override-panel mt-3">
          <div
            className="flex items-center gap-3 p-3"
            style={{
              background: "oklch(0.769 0.188 70.08 / 0.06)",
              border: "1px solid oklch(0.769 0.188 70.08 / 0.2)",
            }}
          >
            <ChevronDown size={14} style={{ color: "oklch(0.769 0.188 70.08)", flexShrink: 0 }} />
            <div className="flex flex-col gap-0.5 flex-1">
              <span
                className="mono text-[10px] uppercase tracking-widest"
                style={{ color: "oklch(0.769 0.188 70.08)" }}
              >
                Override DIY Cost
              </span>
              <span className="text-[11px]" style={{ color: "oklch(0.50 0.01 285)", fontFamily: "'Barlow Condensed', sans-serif" }}>
                Found a better price? Enter your actual cost.
              </span>
            </div>
            <div
              className="flex items-center gap-1"
              style={{
                background: "oklch(0.09 0.005 285)",
                border: "1px solid oklch(0.769 0.188 70.08 / 0.4)",
                padding: "4px 8px",
              }}
            >
              <span className="mono text-sm font-semibold" style={{ color: "oklch(0.769 0.188 70.08)" }}>
                $
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={state.overrideCost}
                onChange={(e) => onOverrideChange(e.target.value)}
                className="mono font-semibold text-sm bg-transparent border-none outline-none w-20"
                style={{
                  color: "oklch(0.92 0.005 65)",
                  caretColor: "oklch(0.769 0.188 70.08)",
                }}
              />
            </div>
          </div>
          {/* Effective cost line */}
          <div className="flex items-center justify-between px-3 pt-2">
            <span className="mono text-[10px] uppercase" style={{ color: "oklch(0.55 0.01 285)" }}>
              Adding to total
            </span>
            <span className="mono font-bold text-sm" style={{ color: "oklch(0.769 0.188 70.08)" }}>
              {formatCurrency(effectiveCost)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function CostBadge({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="mono text-[9px] uppercase tracking-widest" style={{ color: "oklch(0.40 0.01 285)" }}>
        {label}
      </span>
      <span
        className="mono font-semibold text-sm"
        style={{
          color: highlight ? "oklch(0.769 0.188 70.08)" : "oklch(0.60 0.01 285)",
        }}
      >
        {formatCurrency(value)}
      </span>
    </div>
  );
}

// ─── Summary Footer ────────────────────────────────────────────────────────────

function SummaryFooter({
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
      className="mx-0 mt-6 mb-8 p-4"
      style={{
        background: "oklch(0.13 0.005 285)",
        border: "1px solid oklch(1 0 0 / 0.1)",
        borderLeft: `3px solid ${isPositive ? "oklch(0.723 0.219 142.5)" : "oklch(0.637 0.237 25.33)"}`,
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        {isPositive ? (
          <CheckCircle2 size={14} style={{ color: "oklch(0.723 0.219 142.5)" }} />
        ) : (
          <AlertTriangle size={14} style={{ color: "oklch(0.637 0.237 25.33)" }} />
        )}
        <span
          className="mono uppercase tracking-widest text-xs"
          style={{ color: isPositive ? "oklch(0.723 0.219 142.5)" : "oklch(0.637 0.237 25.33)" }}
        >
          {isPositive ? "Deal Summary" : "Deal Warning"}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <SummaryLine label="Items Flagged" value={String(activeCount)} unit="items" />
        <SummaryLine label="Total Repairs" value={formatCurrency(totalRepairCost)} />
        <SummaryLine label="Net Profit" value={formatCurrency(projectedProfit)} highlight={isPositive} />
      </div>
    </div>
  );
}

function SummaryLine({ label, value, unit, highlight }: { label: string; value: string; unit?: string; highlight?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="mono text-[10px] uppercase tracking-widest" style={{ color: "oklch(0.40 0.01 285)" }}>
        {label}
      </span>
      <span
        className="mono font-bold text-base"
        style={{
          color: highlight === true
            ? "oklch(0.723 0.219 142.5)"
            : highlight === false
            ? "oklch(0.637 0.237 25.33)"
            : "oklch(0.92 0.005 65)",
        }}
      >
        {value}
        {unit && (
          <span className="mono font-normal text-xs ml-1" style={{ color: "oklch(0.55 0.01 285)" }}>
            {unit}
          </span>
        )}
      </span>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function Home() {
  const [purchasePrice, setPurchasePrice] = useState(0);
  const [targetSalePrice, setTargetSalePrice] = useState(0);

  // Per-item state: needsRepair + overrideCost
  const [cardStates, setCardStates] = useState<Record<string, CardState>>(() =>
    Object.fromEntries(
      INSPECTION_DATA.map((item) => [
        item.id,
        { needsRepair: false, overrideCost: String(item.diyCostDefault) },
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

  const totalRepairCost = useMemo(() => {
    return INSPECTION_DATA.reduce((sum, item) => {
      const state = cardStates[item.id];
      if (!state.needsRepair) return sum;
      const cost = parseDollar(state.overrideCost) || item.diyCostDefault;
      return sum + cost;
    }, 0);
  }, [cardStates]);

  const projectedProfit = targetSalePrice - purchasePrice - totalRepairCost;
  const activeCount = Object.values(cardStates).filter((s) => s.needsRepair).length;

  return (
    <div className="min-h-screen" style={{ background: "oklch(0.09 0.005 285)" }}>
      <DashboardHeader
        purchasePrice={purchasePrice}
        targetSalePrice={targetSalePrice}
        totalRepairCost={totalRepairCost}
        onPurchaseChange={setPurchasePrice}
        onTargetChange={setTargetSalePrice}
      />

      <main className="container py-4 flex flex-col gap-3">
        {/* Section label */}
        <div className="flex items-center gap-3 mt-2 mb-1">
          <span
            className="mono uppercase tracking-widest text-xs"
            style={{ color: "oklch(0.55 0.01 285)" }}
          >
            Inspection Checklist
          </span>
          <div className="flex-1" style={{ height: 1, background: "oklch(1 0 0 / 0.07)" }} />
          <span
            className="mono text-xs"
            style={{ color: activeCount > 0 ? "oklch(0.769 0.188 70.08)" : "oklch(0.40 0.01 285)" }}
          >
            {activeCount}/{INSPECTION_DATA.length} flagged
          </span>
        </div>

        {/* Inspection cards */}
        {INSPECTION_DATA.map((item) => (
          <InspectionCard
            key={item.id}
            item={item}
            state={cardStates[item.id]}
            onToggle={() => handleToggle(item.id)}
            onOverrideChange={(val) => handleOverride(item.id, val)}
          />
        ))}

        {/* Summary */}
        <SummaryFooter
          activeCount={activeCount}
          totalRepairCost={totalRepairCost}
          projectedProfit={projectedProfit}
        />
      </main>
    </div>
  );
}
