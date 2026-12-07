import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  GitBranch,
  Image as ImageIcon,
  Layers,
  Link2,
  Route,
  ScrollText,
  Wallet,
} from "lucide-react";
import { AnalyticsView } from "@/components/analytics-view";
import { AuditView } from "@/components/audit-view";
import { BrandKit } from "@/components/brand-kit";
import { Campaigns } from "@/components/campaigns";
import { Connections } from "@/components/connections";
import { DesignStudio } from "@/components/design-studio";
import { Payments } from "@/components/payments";
import { Planner } from "@/components/planner";
import { StudioActions, type Tab } from "@/components/studio-context";
import { Banner, cx } from "@/components/ui";
import { Workflows } from "@/components/workflows";
import { useHydrated, useStudio } from "@/lib/store";
import { NAIROBI } from "@/lib/time";

const NAV: Array<{ id: Tab; label: string; icon: typeof CalendarDays }> = [
  { id: "planner", label: "Planner", icon: CalendarDays },
  { id: "brandkit", label: "Brand kit", icon: Layers },
  { id: "campaigns", label: "Campaigns", icon: Route },
  { id: "studio", label: "Studio", icon: ImageIcon },
  { id: "workflows", label: "Workflows", icon: GitBranch },
  { id: "connections", label: "Connections", icon: Link2 },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "audit", label: "Audit", icon: ScrollText },
  { id: "payments", label: "Payments", icon: Wallet },
];

export function StudioApp() {
  const ready = useHydrated();
  const [tab, setTab] = useState<Tab>("planner");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [prefill, setPrefill] = useState("");
  const busyRef = useRef(false);

  useEffect(() => {
    if (!ready) return;
    useStudio.getState().sweepDue();
    const timer = window.setInterval(() => useStudio.getState().sweepDue(), 15000);
    return () => window.clearInterval(timer);
  }, [ready]);

  async function run(work: () => Promise<void>) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      await work();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Request failed");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <StudioActions.Provider
      value={{
        busy,
        run,
        note: setMsg,
        go: (next) => {
          setErr("");
          setTab(next);
        },
        prefill,
        setPrefill,
      }}
    >
      <div className="min-h-screen bg-bg text-ink lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="border-b border-line bg-surface lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0">
          <div className="flex items-center gap-2 px-4 py-4">
            <GrowthMark />
            <div>
              <p className="font-display text-xl leading-none">MobiGrowth</p>
              <p className="mt-1 text-xs text-muted">Content studio</p>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible" aria-label="Sections">
            {NAV.map((item) => {
              const Icon = item.icon;
              const on = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={cx(
                    "inline-flex h-11 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium",
                    on ? "bg-accent text-accent-fg" : "text-muted hover:text-ink",
                  )}
                  aria-current={on ? "page" : undefined}
                  onClick={() => {
                    setErr("");
                    setTab(item.id);
                  }}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <Clock />
        </aside>
        <main className="min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <Header />
          {err && <Banner tone="danger">{err}</Banner>}
          {msg && <Banner tone="ok">{msg}</Banner>}
          {busy && <p className="mt-3 text-sm text-muted">Working…</p>}
          <div className="mt-6">
            {!ready ? (
              <p className="text-sm text-muted">Restoring your drafts…</p>
            ) : tab === "planner" ? (
              <Planner />
            ) : tab === "brandkit" ? (
              <BrandKit />
            ) : tab === "campaigns" ? (
              <Campaigns />
            ) : tab === "studio" ? (
              <DesignStudio />
            ) : tab === "workflows" ? (
              <Workflows />
            ) : tab === "connections" ? (
              <Connections />
            ) : tab === "analytics" ? (
              <AnalyticsView />
            ) : tab === "audit" ? (
              <AuditView />
            ) : (
              <Payments />
            )}
          </div>
        </main>
      </div>
    </StudioActions.Provider>
  );
}

function Header() {
  const brands = useStudio((state) => state.brands);
  const activeId = useStudio((state) => state.activeBrandId);
  const setActiveBrand = useStudio((state) => state.setActiveBrand);
  const credits = useStudio((state) => state.credits);
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-xs text-muted">Approve first. Publish is a dry run.</p>
        <h1 className="font-display text-2xl">MobiGrowth</h1>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {brands.length > 0 && (
          <label className="grid gap-1 text-xs text-muted">
            Brand
            <select
              className="h-11 min-w-40 rounded-md border border-line bg-surface px-3 text-sm text-ink"
              aria-label="Active brand"
              value={activeId ?? ""}
              onChange={(event) => setActiveBrand(event.target.value)}
            >
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <p className="text-xs text-muted tabular-nums">
          Credits {credits.toLocaleString("en-KE")} / 5,000
        </p>
      </div>
    </header>
  );
}

function Clock() {
  const [label, setLabel] = useState("");
  useEffect(() => {
    const tick = () => {
      setLabel(
        new Date().toLocaleTimeString("en-KE", {
          timeZone: NAIROBI,
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    };
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <p className="hidden px-4 pb-4 text-xs text-muted tabular-nums lg:block">
      Nairobi {label}
    </p>
  );
}

function GrowthMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-ink" aria-hidden="true">
      <rect x="2" y="14" width="4" height="8" fill="currentColor" />
      <rect x="10" y="8" width="4" height="14" fill="currentColor" />
      <rect x="18" y="2" width="4" height="20" fill="currentColor" />
    </svg>
  );
}
