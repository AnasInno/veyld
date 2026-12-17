"use client";

import { useState, useEffect } from "react";
import { useSimulation, type SimulationData } from "@/hooks/use-simulation";
import OverviewSection from "@/components/dashboard/overview-section";
import PopulationSection from "@/components/dashboard/population-section";
import IntelligenceSection from "@/components/dashboard/intelligence-section";
import ResourcesSection from "@/components/dashboard/resources-section";
import CommunicationSection from "@/components/dashboard/communication-section";
import AgentsSection from "@/components/dashboard/agents-section";
import EvolutionSection from "@/components/dashboard/evolution-section";
import BrainSection from "@/components/dashboard/brain-section";
import EcologySection from "@/components/dashboard/ecology-section";
import StorySection from "@/components/dashboard/story-section";
import WorldMapSection from "@/components/dashboard/world-map-section";
import WelcomeSection from "@/components/dashboard/welcome-section";
import MethodsSection from "@/components/dashboard/methods-section";
import {
  LayoutDashboard,
  Users,
  Brain,
  Zap,
  Radio,
  Activity,
  Dna,
  Network,
  TreePine,
  BookOpen,
  Globe,
  Home,
  FlaskConical,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Navigation ───────────────────────────────────────────────────────────

type Section =
  | "live"
  | "welcome"
  | "methods"
  | "overview"
  | "story"
  | "world"
  | "population"
  | "evolution"
  | "brain"
  | "intelligence"
  | "ecology"
  | "resources"
  | "communication"
  | "agents";

const NAV_ITEMS: {
  id: Section;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  separator?: boolean;
}[] = [
  { id: "live", label: "Live globe", icon: Globe },
  { id: "welcome", label: "Welcome", icon: Home },
  { id: "methods", label: "Methods", icon: FlaskConical, separator: true },
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "story", label: "Story", icon: BookOpen },
  { id: "world", label: "World Map", icon: Globe, separator: true },
  { id: "population", label: "Population", icon: Users },
  { id: "evolution", label: "Evolution", icon: Dna },
  { id: "brain", label: "Brain", icon: Network },
  { id: "intelligence", label: "Intelligence", icon: Brain },
  { id: "ecology", label: "Ecology", icon: TreePine },
  { id: "resources", label: "Resources", icon: Zap },
  { id: "communication", label: "Comms", icon: Radio },
  { id: "agents", label: "Agents", icon: Activity },
];

// ── Page ─────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const [section, setSection] = useState<Section>("live");
  useEffect(() => { if (location.hash === "#story") setSection("story") }, []);
  const { data, error, loading } = useSimulation(6000);
  const [now,clock]=useState(Date.now);
  useEffect(()=>{const id=setInterval(()=>clock(Date.now()),5000);return ()=>clearInterval(id)},[]);
  const fresh=data && !error && now-data.timestamp<35000;

  useEffect(()=>{
    const send=()=>document.querySelector("iframe")?.contentWindow?.postMessage(data,location.origin);
    send();window.addEventListener("message",send);return ()=>window.removeEventListener("message",send)
  },[data,section])
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="text-lg font-medium text-foreground">
            Loading simulation data…
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Connecting to database
          </p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md">
          <div className="text-lg font-medium text-red-600">
            Connection Error
          </div>
          <p className="text-sm text-muted-foreground mt-1">{error}</p>
          <p className="text-xs text-muted-foreground/60 mt-4">
            Ensure the simulation is running and <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">../data/simulation.db</code> exists.
          </p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* ── Sidebar ─────────────────────────────────────────── */}
      <aside className="w-52 border-r border-border bg-card flex flex-col shrink-0">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-border">
          <h1 className="text-[13px] font-semibold tracking-[0.08em] text-foreground uppercase">
            Veyld
          </h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            First run · 26 Jul 2026
          </p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <div key={item.id}>
              <button
                aria-current={section===item.id?"page":undefined} onClick={() => {setSection(item.id);document.querySelector("main")?.scrollTo(0,0)}}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-[7px] rounded-lg text-[13px] transition-colors cursor-pointer",
                  section === item.id
                    ? "bg-foreground/[0.05] text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-foreground/[0.03]"
                )}
              >
                <item.icon className="w-[15px] h-[15px]" />
                {item.label}
              </button>
              {item.separator && (
                <div className="my-2 border-t border-border/50" />
              )}
            </div>
          ))}
        </nav>
        <a className="px-5 py-3 text-xs text-teal-700" href="https://github.com/AnasInno/veyld">Source on GitHub ↗</a>

        {/* Status */}
        <div className="px-4 py-4 border-t border-border">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400 animate-ping" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
            </span>
            {fresh?"Live":"Last snapshot"}
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-foreground tabular-nums">
            Tick {data.overview.currentTick.toLocaleString()}
          </div>
          <div className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {data.overview.population} agents
          </div>
          {fresh && <UptimeTimer startTime={data.simulationStartTime} />}
        </div>
      </aside>

      {/* ── Main content ────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-[1440px] mx-auto px-6 py-6">
          <div className="mb-3 text-xs text-slate-600">{fresh?"● Live":"Last snapshot"} · Tick {data.overview.currentTick.toLocaleString()} · {data.overview.population} agents · Updated {new Date(data.timestamp).toLocaleString()}</div>
          <ContractBar />
          {section==="live"?<iframe title="Live globe" src="/globe.html" style={{width:"100%",height:"max(820px,92vh)",border:0}}/>:<SectionRenderer section={section} data={data} />}
        </div>
      </main>
    </div>
  );
}

// ── Uptime timer ─────────────────────────────────────────────────────────

function UptimeTimer({ startTime }: { startTime: string | null }) {
  const [elapsed, setElapsed] = useState("");

  useEffect(() => {
    if (!startTime) {
      setElapsed("—");
      return;
    }

    const start = new Date(startTime).getTime();

    function update() {
      const diff = Date.now() - start;
      if (diff < 0) {
        setElapsed("—");
        return;
      }
      const secs = Math.floor(diff / 1000);
      const days = Math.floor(secs / 86400);
      const hrs = Math.floor((secs % 86400) / 3600);
      const mins = Math.floor((secs % 3600) / 60);
      const s = secs % 60;

      if (days > 0) {
        setElapsed(`${days}d ${hrs}h ${mins}m`);
      } else if (hrs > 0) {
        setElapsed(`${hrs}h ${mins}m ${s}s`);
      } else {
        setElapsed(`${mins}m ${s}s`);
      }
    }

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  return (
    <div className="mt-2 font-mono text-[11px] text-muted-foreground tabular-nums">
      Session {elapsed}
    </div>
  );
}

// ── Section router ───────────────────────────────────────────────────────

function SectionRenderer({
  section,
  data,
}: {
  section: Section;
  data: SimulationData;
}) {
  switch (section) {
    case "welcome":
      return <WelcomeSection />;
    case "methods":
      return <MethodsSection />;
    case "overview":
      return <OverviewSection data={data} />;
    case "story":
      return <StorySection data={data} />;
    case "world":
      return <WorldMapSection data={data} />;
    case "population":
      return <PopulationSection data={data} />;
    case "evolution":
      return <EvolutionSection data={data} />;
    case "brain":
      return <BrainSection data={data} />;
    case "intelligence":
      return <IntelligenceSection data={data} />;
    case "ecology":
      return <EcologySection data={data} />;
    case "resources":
      return <ResourcesSection data={data} />;
    case "communication":
      return <CommunicationSection data={data} />;
    case "agents":
      return <AgentsSection data={data} />;
  }
}

const address = "2oeBFNJd4ZejavpW3AvGMaC6gAYWtomwhYfbCJcbpump";

function ContractBar() {
  const [label, setLabel] = useState("Copy CA");
  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setLabel("Copied");
    } catch {
      setLabel("Select address to copy");
    }
    setTimeout(() => setLabel("Copy CA"), 2500);
  }
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-teal-100 bg-white px-4 py-3 text-xs">
      <span className="font-semibold text-teal-800">Solana CA</span>
      <code className="min-w-0 select-all break-all text-slate-700">{address}</code>
      <button type="button" className="cursor-pointer rounded-lg bg-teal-50 px-3 py-2 font-medium text-teal-800 hover:bg-teal-100" onClick={copy} aria-live="polite">{label}</button>
      <a href={`https://pump.fun/coin/${address}`} target="_blank" rel="noopener noreferrer" className="ml-auto rounded-lg bg-teal-800 px-4 py-2 font-medium text-white hover:bg-teal-900">View on Pump.fun ↗</a>
    </div>
  );
}
