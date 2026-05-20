import { useState, useEffect, useRef } from "react";
import {
  Zap, Leaf, Wallet, MapPin, Cpu, TrendingUp, Battery,
  ToggleLeft, ToggleRight, ChevronRight, Activity, Radio,
  ShoppingCart, Lock, Unlock, ArrowUpRight, Circle,
  CheckCircle2, Clock, Navigation, Star, Shield, BarChart3,
  Waves, X, Menu
} from "lucide-react";

// ─── MOCK DATA ───────────────────────────────────────────────────────────────
const MOCK_ADDRESS = "0x7a3F...4e2b";
const MOCK_SESSIONS = [
  { id: 1, date: "May 19, 2026", location: "Green Hub — Downtown", kwh: 34.2, val: 68.4, duration: "1h 12m" },
  { id: 2, date: "May 17, 2026", location: "EcoStation — Midtown", kwh: 22.0, val: 44.0, duration: "0h 48m" },
  { id: 3, date: "May 14, 2026", location: "SolarDock — Eastside", kwh: 48.7, val: 97.4, duration: "1h 55m" },
  { id: 4, date: "May 11, 2026", location: "Valence Hub #07", kwh: 18.5, val: 37.0, duration: "0h 32m" },
];

const MAP_NODES = [
  { id: 1, name: "Green Hub — Downtown", status: "available", price: "2.1 $VAL/kWh", distance: "0.3 mi", power: "22 kW", lat: 38, lng: 25 },
  { id: 2, name: "EcoStation — Midtown", status: "busy", price: "1.8 $VAL/kWh", distance: "1.1 mi", power: "11 kW", lat: 62, lng: 48 },
  { id: 3, name: "SolarDock — Eastside", status: "available", price: "2.4 $VAL/kWh", distance: "2.4 mi", power: "50 kW", lat: 28, lng: 68 },
  { id: 4, name: "Valence Hub #07", status: "available", price: "1.9 $VAL/kWh", distance: "3.0 mi", power: "22 kW", lat: 72, lng: 80 },
];

// ─── ANIMATED COUNTER ────────────────────────────────────────────────────────
function AnimatedNumber({ value, decimals = 0, prefix = "", suffix = "" }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = parseFloat(value);
    const duration = 1200;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplay(end); clearInterval(timer); }
      else setDisplay(start);
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <span>{prefix}{display.toFixed(decimals)}{suffix}</span>;
}

// ─── PULSE DOT ───────────────────────────────────────────────────────────────
function PulseDot({ color = "#22c55e" }) {
  return (
    <span className="relative inline-flex h-2.5 w-2.5">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: color }} />
      <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ backgroundColor: color }} />
    </span>
  );
}

// ─── MAP NODE CARD ────────────────────────────────────────────────────────────
function MapNodeCard({ node, selected, onClick }) {
  const isAvailable = node.status === "available";
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-3 rounded-xl border transition-all duration-200 ${
        selected
          ? "border-emerald-400 bg-emerald-400/10"
          : "border-white/10 bg-white/5 hover:border-emerald-400/40 hover:bg-white/8"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{node.name}</p>
          <p className="text-xs text-slate-400 mt-0.5">{node.distance} · {node.power}</p>
        </div>
        <span className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${
          isAvailable ? "bg-emerald-400/20 text-emerald-400" : "bg-orange-400/20 text-orange-400"
        }`}>
          {isAvailable ? "Free" : "Busy"}
        </span>
      </div>
      <p className="mt-2 text-xs text-emerald-300 font-mono">{node.price}</p>
    </button>
  );
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, accent = "emerald", decimals = 0, prefix = "", suffix = "" }) {
  const colors = {
    emerald: { bg: "from-emerald-500/10 to-emerald-500/5", border: "border-emerald-500/30", icon: "text-emerald-400", badge: "bg-emerald-400/15 text-emerald-300" },
    cyan: { bg: "from-cyan-500/10 to-cyan-500/5", border: "border-cyan-500/30", icon: "text-cyan-400", badge: "bg-cyan-400/15 text-cyan-300" },
    violet: { bg: "from-violet-500/10 to-violet-500/5", border: "border-violet-500/30", icon: "text-violet-400", badge: "bg-violet-400/15 text-violet-300" },
  };
  const c = colors[accent];
  return (
    <div className={`relative overflow-hidden rounded-2xl border ${c.border} bg-gradient-to-br ${c.bg} p-5 backdrop-blur-sm`}>
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.03) 0%, transparent 60%)" }} />
      <div className="flex items-center justify-between mb-3">
        <span className={`text-xs font-semibold tracking-widest uppercase ${c.icon} opacity-70`}>{label}</span>
        <div className={`w-8 h-8 rounded-lg ${c.badge} flex items-center justify-center`}>
          <Icon size={15} className={c.icon} />
        </div>
      </div>
      <div className="text-2xl font-black text-white tracking-tight">
        <AnimatedNumber value={parseFloat(value) || 0} decimals={decimals} prefix={prefix} suffix={suffix} />
      </div>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function ValenceApp() {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [dashTab, setDashTab] = useState("driver"); // driver | host
  const [stationActive, setStationActive] = useState(true);
  const [stakeAmount, setStakeAmount] = useState("");
  const [totalStaked, setTotalStaked] = useState(1200);
  const [stakeTier, setStakeTier] = useState("Silver");
  const [stakeSuccess, setStakeSuccess] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [buySuccess, setBuySuccess] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const dashRef = useRef(null);
  const mapRef = useRef(null);
  const marketRef = useRef(null);

  const handleConnect = () => {
    if (connected) return;
    setConnecting(true);
    setTimeout(() => { setConnecting(false); setConnected(true); }, 1800);
  };

  const handleStake = () => {
    const amt = parseFloat(stakeAmount);
    if (!amt || amt <= 0) return;
    const newTotal = totalStaked + amt;
    setTotalStaked(newTotal);
    setStakeAmount("");
    if (newTotal >= 5000) setStakeTier("Gold");
    else if (newTotal >= 2000) setStakeTier("Silver");
    else setStakeTier("Bronze");
    setStakeSuccess(true);
    setTimeout(() => setStakeSuccess(false), 3000);
  };

  const scrollTo = (ref) => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
    setMobileMenuOpen(false);
  };

  const tierConfig = {
    Bronze: { color: "text-orange-400", bg: "bg-orange-400/20", next: 2000, label: "2,000 $VAL for Silver" },
    Silver: { color: "text-slate-300", bg: "bg-slate-400/20", next: 5000, label: "5,000 $VAL for Gold" },
    Gold: { color: "text-yellow-400", bg: "bg-yellow-400/20", next: null, label: "Max tier reached!" },
  };
  const tier = tierConfig[stakeTier];

  return (
    <div className="min-h-screen bg-[#060a0f] text-white font-sans" style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>

      {/* ── GLOBAL STYLES ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800;900&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #060a0f; }
        ::-webkit-scrollbar-thumb { background: #1a2e1a; border-radius: 4px; }
        .font-mono { font-family: 'Space Mono', monospace; }
        .glow-emerald { box-shadow: 0 0 30px rgba(52,211,153,0.15), 0 0 80px rgba(52,211,153,0.05); }
        .glow-text { text-shadow: 0 0 40px rgba(52,211,153,0.4); }
        .grid-bg {
          background-image:
            linear-gradient(rgba(52,211,153,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(52,211,153,0.04) 1px, transparent 1px);
          background-size: 40px 40px;
        }
        .hex-pattern {
          background-color: #060a0f;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='49' viewBox='0 0 28 49'%3E%3Cg fill-rule='evenodd'%3E%3Cg id='hexagons' fill='%2334d399' fill-opacity='0.03'%3E%3Cpath d='M13.99 9.25l13 7.5v15l-13 7.5L1 31.75v-15l12.99-7.5zM3 17.9v12.7l10.99 6.34 11-6.35V17.9l-11-6.34L3 17.9zM0 15l12.98-7.5V0h-2v6.35L0 12.69v2.3zm0 18.5L12.98 41v8h-2v-6.85L0 35.81v-2.3zM15 0v7.5L27.99 15H28v-2.31h-.01L17 6.35V0h-2zm0 49v-8l12.99-7.5H28v2.31h-.01L17 42.15V49h-2z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
        }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes scan { 0%{top:-100%} 100%{top:200%} }
        @keyframes fadeSlideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .animate-float { animation: float 4s ease-in-out infinite; }
        .animate-scan::after {
          content:''; position:absolute; left:0; right:0; height:2px;
          background:linear-gradient(90deg,transparent,rgba(52,211,153,0.6),transparent);
          animation: scan 3s linear infinite;
        }
        .fade-up { animation: fadeSlideUp 0.6s ease forwards; }
        .map-node-pulse { animation: float 3s ease-in-out infinite; }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#060a0f]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-400 flex items-center justify-center">
              <Zap size={14} className="text-black" fill="black" />
            </div>
            <span className="font-black text-lg tracking-tight text-white">Valence</span>
            <span className="ml-1 text-[10px] font-mono text-emerald-400 border border-emerald-400/30 rounded px-1.5 py-0.5 hidden sm:inline">MAINNET BETA</span>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
            <button onClick={() => scrollTo(dashRef)} className="hover:text-emerald-400 transition-colors">Dashboard</button>
            <button onClick={() => scrollTo(mapRef)} className="hover:text-emerald-400 transition-colors">Network Map</button>
            <button onClick={() => scrollTo(marketRef)} className="hover:text-emerald-400 transition-colors">Marketplace</button>
          </div>

          <div className="flex items-center gap-3">
            {connected && (
              <div className="hidden sm:flex items-center gap-1.5 bg-emerald-400/10 border border-emerald-400/30 rounded-full px-3 py-1">
                <PulseDot />
                <span className="text-xs font-mono text-emerald-400">{MOCK_ADDRESS}</span>
              </div>
            )}
            <button
              onClick={handleConnect}
              disabled={connecting || connected}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold transition-all duration-300 ${
                connected
                  ? "bg-emerald-400/20 text-emerald-400 border border-emerald-400/40 cursor-default"
                  : connecting
                  ? "bg-slate-700 text-slate-400 cursor-wait"
                  : "bg-emerald-400 text-black hover:bg-emerald-300 active:scale-95"
              }`}
            >
              <Wallet size={13} />
              {connected ? "Connected" : connecting ? "Connecting…" : "Connect Wallet"}
            </button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden text-slate-400 hover:text-white">
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/5 bg-[#060a0f] px-4 py-3 space-y-2">
            {[["Dashboard", dashRef], ["Network Map", mapRef], ["Marketplace", marketRef]].map(([label, ref]) => (
              <button key={label} onClick={() => scrollTo(ref)} className="block w-full text-left text-sm text-slate-300 py-2 hover:text-emerald-400">{label}</button>
            ))}
          </div>
        )}
      </nav>

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center hex-pattern overflow-hidden pt-14">
        {/* Radial glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[600px] rounded-full" style={{ background: "radial-gradient(circle, rgba(52,211,153,0.08) 0%, transparent 70%)" }} />
        </div>

        {/* Floating orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full opacity-5 bg-emerald-400 blur-3xl animate-float" />
        <div className="absolute bottom-1/3 right-1/4 w-48 h-48 rounded-full opacity-5 bg-cyan-400 blur-3xl" style={{ animationDelay: "2s" }} />

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto fade-up">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 bg-emerald-400/10 border border-emerald-400/25 rounded-full px-4 py-1.5 mb-8">
            <PulseDot />
            <span className="text-xs font-semibold text-emerald-300 tracking-wider uppercase">DePIN Network · 4,217 Active Nodes</span>
          </div>

          {/* Title */}
          <h1 className="text-6xl sm:text-8xl font-black leading-none tracking-tighter mb-4">
            <span className="text-white">Val</span>
            <span className="text-emerald-400 glow-text">ence</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-400 mb-3 font-light max-w-xl mx-auto leading-relaxed">
            The Green DePIN network for EV charging infrastructure. <br className="hidden sm:block" />
            Earn <span className="text-emerald-400 font-semibold">$VAL</span> tokens while driving or hosting.
          </p>

          {/* Token badge */}
          <div className="inline-flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 mb-10">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
              <span className="text-xs font-black text-black">V</span>
            </div>
            <div className="text-left">
              <p className="text-xs text-slate-500">Native Utility Token</p>
              <p className="text-sm font-bold font-mono text-emerald-400">$VAL · Valence Protocol</p>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-left">
              <p className="text-xs text-slate-500">Token Price</p>
              <p className="text-sm font-bold text-white">$0.82 <span className="text-emerald-400 text-xs">+12.4%</span></p>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <button
              onClick={() => { handleConnect(); setTimeout(() => scrollTo(dashRef), 2000); }}
              className="group flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-black font-bold px-8 py-3.5 rounded-2xl transition-all duration-200 active:scale-95 glow-emerald text-base"
            >
              <Zap size={17} fill="black" />
              Launch App
              <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button onClick={() => scrollTo(mapRef)} className="flex items-center gap-2 border border-white/15 text-slate-300 hover:border-emerald-400/50 hover:text-white font-semibold px-8 py-3.5 rounded-2xl transition-all duration-200 text-base">
              <Navigation size={16} />
              Explore Map
            </button>
          </div>

          {/* Stats strip */}
          <div className="mt-16 grid grid-cols-3 gap-4 max-w-lg mx-auto">
            {[
              { val: "4,217", label: "Active Nodes" },
              { val: "12.4M", label: "kWh Shared" },
              { val: "8.2M", label: "$VAL Minted" },
            ].map(({ val, label }) => (
              <div key={label} className="text-center">
                <p className="text-2xl font-black text-white">{val}</p>
                <p className="text-xs text-slate-500 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-slate-600">
          <span className="text-xs">scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-slate-600 to-transparent" />
        </div>
      </section>

      {/* ── DASHBOARD ── */}
      <section ref={dashRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        {/* Section header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-emerald-400 tracking-widest uppercase mb-1">User Dashboard</p>
            <h2 className="text-3xl font-black text-white">Your Valence Portal</h2>
          </div>
          {connected ? (
            <div className="flex items-center gap-1.5 bg-emerald-400/10 border border-emerald-400/30 rounded-full px-3 py-1.5">
              <PulseDot />
              <span className="text-xs font-mono text-emerald-400">{MOCK_ADDRESS}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-orange-400/10 border border-orange-400/30 rounded-xl px-4 py-2">
              <Wallet size={14} className="text-orange-400" />
              <span className="text-xs text-orange-300">Connect wallet to activate dashboard</span>
            </div>
          )}
        </div>

        {/* Tab switcher */}
        <div className="flex gap-1 p-1 bg-white/5 border border-white/10 rounded-2xl w-fit mb-8">
          {[["driver", "EV Driver", Zap], ["host", "Charging Host", Radio]].map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => setDashTab(key)}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
                dashTab === key
                  ? "bg-emerald-400 text-black shadow-lg"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {/* ── DRIVER VIEW ── */}
        {dashTab === "driver" && (
          <div className={`space-y-6 ${!connected ? "opacity-50 pointer-events-none select-none" : ""}`}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard icon={TrendingUp} label="Total $VAL Earned" value="248.6" decimals={1} suffix=" $VAL" accent="emerald" sub="↑ 18.3 this week" />
              <StatCard icon={Leaf} label="CO₂ Saved" value="127" suffix=" kg" accent="cyan" sub="≈ 12 trees planted" />
              <StatCard icon={Battery} label="Battery Level" value="78" suffix="%" accent="violet" sub="Last synced 4m ago" />
            </div>

            {/* Session table */}
            <div className="rounded-2xl border border-white/10 bg-white/3 backdrop-blur-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-white/8 flex items-center justify-between">
                <h3 className="font-bold text-white">Recent Charging Sessions</h3>
                <span className="text-xs text-slate-500 font-mono">4 sessions</span>
              </div>
              <div className="divide-y divide-white/5">
                {MOCK_SESSIONS.map((s) => (
                  <div key={s.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 hover:bg-white/3 transition-colors">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-emerald-400/15 flex items-center justify-center shrink-0">
                        <Zap size={14} className="text-emerald-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{s.location}</p>
                        <p className="text-xs text-slate-500">{s.date} · {s.duration}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 ml-11 sm:ml-0">
                      <div>
                        <p className="text-xs text-slate-500">Energy</p>
                        <p className="text-sm font-bold text-white">{s.kwh} kWh</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Earned</p>
                        <p className="text-sm font-bold text-emerald-400 font-mono">+{s.val} $VAL</p>
                      </div>
                      <CheckCircle2 size={16} className="text-emerald-400 ml-auto sm:ml-0" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── HOST VIEW ── */}
        {dashTab === "host" && (
          <div className={`space-y-6 ${!connected ? "opacity-50 pointer-events-none select-none" : ""}`}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className={`relative overflow-hidden rounded-2xl border p-5 backdrop-blur-sm transition-all duration-300 ${
                stationActive ? "border-emerald-500/40 bg-emerald-500/8" : "border-slate-600/40 bg-slate-600/8"
              }`}>
                <p className="text-xs font-semibold tracking-widest uppercase text-slate-400 mb-3">Station Status</p>
                <div className="flex items-center gap-3 mb-4">
                  <PulseDot color={stationActive ? "#34d399" : "#94a3b8"} />
                  <span className={`text-2xl font-black ${stationActive ? "text-emerald-400" : "text-slate-400"}`}>
                    {stationActive ? "Active" : "Idle"}
                  </span>
                </div>
                <button
                  onClick={() => setStationActive(!stationActive)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
                    stationActive ? "bg-red-500/20 text-red-400 hover:bg-red-500/30" : "bg-emerald-400/20 text-emerald-400 hover:bg-emerald-400/30"
                  }`}
                >
                  {stationActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                  {stationActive ? "Deactivate" : "Activate"} Station
                </button>
              </div>
              <StatCard icon={Waves} label="Total Energy Shared" value="892" suffix=" kWh" accent="cyan" sub="↑ 47 kWh today" />
              <StatCard icon={TrendingUp} label="Passive Income" value="1784" suffix=" $VAL" accent="emerald" sub="≈ $1,462 USD" />
            </div>

            {/* Host analytics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/3 p-5">
                <h4 className="font-bold text-white mb-4 flex items-center gap-2"><BarChart3 size={15} className="text-emerald-400" /> Monthly Overview</h4>
                <div className="space-y-3">
                  {[["Sessions Hosted", "143", "↑ 12%"], ["Avg. Session", "6.2 kWh", "stable"], ["Peak Hour", "6–8pm", "weekdays"], ["Uptime", "97.4%", "↑ 0.8%"]].map(([label, val, change]) => (
                    <div key={label} className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">{label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{val}</span>
                        <span className="text-xs text-emerald-400">{change}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/3 p-5">
                <h4 className="font-bold text-white mb-4 flex items-center gap-2"><Activity size={15} className="text-cyan-400" /> Live Station Feed</h4>
                <div className="space-y-2.5 animate-scan relative overflow-hidden">
                  {[
                    { t: "2m ago", msg: "Session ended · 8.4 kWh · +16.8 $VAL" },
                    { t: "38m ago", msg: "Session started · Driver verified" },
                    { t: "1h ago", msg: "Station came online" },
                    { t: "2h ago", msg: "Firmware updated · v2.4.1" },
                  ].map(({ t, msg }) => (
                    <div key={t} className="flex items-start gap-2">
                      <span className="text-[10px] font-mono text-slate-600 w-12 shrink-0 mt-0.5">{t}</span>
                      <span className="text-xs text-slate-300">{msg}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ── MAP ── */}
      <section ref={mapRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-8">
          <p className="text-xs font-semibold text-emerald-400 tracking-widest uppercase mb-1">Network Map</p>
          <h2 className="text-3xl font-black text-white">Live Valence Grid</h2>
          <p className="text-sm text-slate-500 mt-1">Simulated DePIN node positions — real data synced via IoT</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Map visual */}
          <div className="lg:col-span-2 relative rounded-2xl border border-white/10 overflow-hidden bg-[#070d07] min-h-[380px]">
            {/* Grid bg */}
            <div className="absolute inset-0 grid-bg opacity-60" />
            {/* Glow center */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-64 h-64 rounded-full" style={{ background: "radial-gradient(circle, rgba(52,211,153,0.06) 0%, transparent 70%)" }} />
            </div>
            {/* Connection lines (decorative SVG) */}
            <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
              <line x1="38%" y1="28%" x2="62%" y2="48%" stroke="#34d399" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="62%" y1="48%" x2="28%" y2="68%" stroke="#34d399" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="62%" y1="48%" x2="80%" y2="80%" stroke="#34d399" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="38%" y1="28%" x2="80%" y2="80%" stroke="#34d399" strokeWidth="0.5" strokeDasharray="6 6" />
            </svg>
            {/* Nodes */}
            {MAP_NODES.map((node) => (
              <button
                key={node.id}
                onClick={() => setSelectedNode(selectedNode?.id === node.id ? null : node)}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
                style={{ left: `${node.lng}%`, top: `${node.lat}%` }}
              >
                <div className={`relative w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-200 map-node-pulse ${
                  node.status === "available"
                    ? "border-emerald-400 bg-emerald-400/20 group-hover:bg-emerald-400/40"
                    : "border-orange-400 bg-orange-400/20 group-hover:bg-orange-400/30"
                } ${selectedNode?.id === node.id ? "scale-125" : ""}`}>
                  <Zap size={13} className={node.status === "available" ? "text-emerald-400" : "text-orange-400"} />
                  {node.status === "available" && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-[#070d07]" />
                  )}
                </div>
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 whitespace-nowrap">
                  <div className="bg-[#0d1a0d] border border-emerald-400/30 rounded-lg px-3 py-1.5 text-xs">
                    <p className="font-semibold text-white">{node.name}</p>
                    <p className="text-emerald-400 font-mono">{node.price}</p>
                  </div>
                </div>
              </button>
            ))}
            {/* Legend */}
            <div className="absolute bottom-4 left-4 flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Available</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-400 inline-block" /> Busy</span>
            </div>
            <div className="absolute top-4 right-4 text-xs font-mono text-slate-600 bg-black/40 px-2 py-1 rounded">SIMULATED · VALENCE v1.0</div>
          </div>

          {/* Node list */}
          <div className="space-y-2 flex flex-col justify-start">
            <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider mb-1">Nearby Stations</p>
            {MAP_NODES.map((node) => (
              <MapNodeCard
                key={node.id}
                node={node}
                selected={selectedNode?.id === node.id}
                onClick={() => setSelectedNode(selectedNode?.id === node.id ? null : node)}
              />
            ))}
          </div>
        </div>

        {/* Selected node detail */}
        {selectedNode && (
          <div className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-5 fade-up">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">Station Details</p>
                <h4 className="text-lg font-black text-white">{selectedNode.name}</h4>
              </div>
              <button onClick={() => setSelectedNode(null)} className="text-slate-500 hover:text-white">
                <X size={16} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                ["Status", selectedNode.status === "available" ? "✅ Available" : "🟠 Busy"],
                ["Price", selectedNode.price],
                ["Max Power", selectedNode.power],
                ["Distance", selectedNode.distance],
              ].map(([label, val]) => (
                <div key={label} className="bg-black/20 rounded-xl p-3">
                  <p className="text-xs text-slate-500 mb-1">{label}</p>
                  <p className="text-sm font-bold text-white">{val}</p>
                </div>
              ))}
            </div>
            {connected && selectedNode.status === "available" && (
              <button className="mt-4 flex items-center gap-2 bg-emerald-400 text-black font-bold px-5 py-2.5 rounded-xl hover:bg-emerald-300 transition-colors text-sm">
                <Navigation size={14} /> Navigate & Reserve
              </button>
            )}
          </div>
        )}
      </section>

      {/* ── MARKETPLACE & STAKING ── */}
      <section ref={marketRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-8">
          <p className="text-xs font-semibold text-emerald-400 tracking-widest uppercase mb-1">IoT Marketplace & Staking</p>
          <h2 className="text-3xl font-black text-white">Build Your Node</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* IoT Node Product Card */}
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/2 overflow-hidden">
            {/* Product image area */}
            <div className="relative h-52 bg-gradient-to-br from-[#0a1f0a] to-[#070d14] flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at 50% 50%, rgba(52,211,153,0.12) 0%, transparent 70%)" }} />
              {/* Abstract node visualizer */}
              <div className="relative">
                <div className="w-28 h-28 rounded-2xl border-2 border-emerald-400/50 bg-emerald-400/10 flex items-center justify-center animate-float">
                  <Cpu size={52} className="text-emerald-400" />
                </div>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="absolute w-2 h-2 rounded-full bg-emerald-400"
                    style={{
                      top: `${[10, 10, 80, 80][i]}%`, left: `${[10, 80, 10, 80][i]}%`,
                      boxShadow: "0 0 8px #34d399",
                      animationDelay: `${i * 0.4}s`,
                    }}
                  />
                ))}
                <div className="absolute -top-3 -right-3 bg-emerald-400 text-black text-xs font-black px-2 py-0.5 rounded-full">NEW</div>
              </div>
            </div>

            <div className="p-6">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-xl font-black text-white">Valence IoT Node</h3>
                  <p className="text-sm text-slate-400">Gen 2 · Smart Charging Plug</p>
                </div>
                <div className="flex items-center gap-1 text-yellow-400 text-xs">
                  {[...Array(5)].map((_, i) => <Star key={i} size={11} fill="currentColor" />)}
                  <span className="text-slate-400 ml-1">(248)</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 my-4">
                {[["22 kW", "Max Output"], ["WiFi + BLE", "Connectivity"], ["IP67", "Weatherproof"]].map(([val, label]) => (
                  <div key={label} className="bg-white/5 rounded-xl p-2.5 text-center">
                    <p className="text-xs font-bold text-white">{val}</p>
                    <p className="text-[10px] text-slate-500">{label}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-slate-500">Node Price</p>
                  <p className="text-2xl font-black text-white">0.45 <span className="text-emerald-400">ETH</span></p>
                  <p className="text-xs text-slate-500 font-mono">≈ 890 $VAL · $369 USD</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Est. Monthly Yield</p>
                  <p className="text-lg font-black text-emerald-400">+240 $VAL</p>
                  <p className="text-xs text-slate-500">≈ $197/month</p>
                </div>
              </div>

              <button
                onClick={() => { setBuySuccess(true); setTimeout(() => setBuySuccess(false), 3000); }}
                className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all duration-200 ${
                  buySuccess
                    ? "bg-emerald-400/20 text-emerald-400 border border-emerald-400/40"
                    : "bg-emerald-400 text-black hover:bg-emerald-300 active:scale-[0.98]"
                }`}
              >
                {buySuccess ? <><CheckCircle2 size={16} /> Order Confirmed!</> : <><ShoppingCart size={16} /> Buy Node — 0.45 ETH</>}
              </button>
            </div>
          </div>

          {/* Staking Section */}
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/2 p-6">
            <div className="flex items-center gap-2 mb-1">
              <Lock size={16} className="text-violet-400" />
              <h3 className="text-xl font-black text-white">Stake $VAL</h3>
            </div>
            <p className="text-sm text-slate-400 mb-6">Stake tokens to upgrade your station tier and unlock higher earnings.</p>

            {/* Tier display */}
            <div className={`rounded-xl ${tier.bg} border border-white/10 p-4 mb-6`}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Current Tier</p>
                  <p className={`text-2xl font-black ${tier.color}`}>{stakeTier}</p>
                </div>
                <Shield size={36} className={tier.color} />
              </div>
              <div className="text-xs text-slate-400 mb-2 flex justify-between">
                <span>Staked: <span className="text-white font-bold font-mono">{totalStaked.toLocaleString()} $VAL</span></span>
                {tier.next && <span>Next: {tier.next.toLocaleString()} $VAL</span>}
              </div>
              {tier.next && (
                <div className="w-full bg-black/30 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(100, (totalStaked / tier.next) * 100)}%` }}
                  />
                </div>
              )}
              <p className="text-xs text-slate-500 mt-1">{tier.label}</p>
            </div>

            {/* Tier comparison */}
            <div className="grid grid-cols-3 gap-2 mb-6">
              {[
                { name: "Bronze", req: "0+", earn: "1x", color: "text-orange-400" },
                { name: "Silver", req: "2,000+", earn: "1.5x", color: "text-slate-300" },
                { name: "Gold", req: "5,000+", earn: "2x", color: "text-yellow-400" },
              ].map(({ name, req, earn, color }) => (
                <div key={name} className={`rounded-xl bg-white/5 p-3 text-center border ${stakeTier === name ? "border-white/30" : "border-transparent"}`}>
                  <p className={`text-sm font-black ${color}`}>{name}</p>
                  <p className="text-[10px] text-slate-500">{req} $VAL</p>
                  <p className="text-[10px] text-emerald-400 font-bold">{earn} Yield</p>
                </div>
              ))}
            </div>

            {/* Stake input */}
            <div className="space-y-3">
              <div className="relative">
                <input
                  type="number"
                  value={stakeAmount}
                  onChange={(e) => setStakeAmount(e.target.value)}
                  placeholder="Amount to stake…"
                  className="w-full bg-black/30 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm font-mono focus:outline-none focus:border-emerald-400/60 pr-20 transition-colors"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-emerald-400 font-bold">$VAL</span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[100, 500, 1000, 2000].map((amt) => (
                  <button key={amt} onClick={() => setStakeAmount(amt.toString())}
                    className="text-xs py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:border-emerald-400/40 transition-colors font-mono">
                    {amt}
                  </button>
                ))}
              </div>

              <button
                onClick={handleStake}
                disabled={!stakeAmount || parseFloat(stakeAmount) <= 0}
                className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all duration-200 ${
                  stakeSuccess
                    ? "bg-emerald-400/20 text-emerald-400 border border-emerald-400/40"
                    : !stakeAmount || parseFloat(stakeAmount) <= 0
                    ? "bg-white/5 text-slate-600 cursor-not-allowed"
                    : "bg-violet-500 hover:bg-violet-400 text-white active:scale-[0.98]"
                }`}
              >
                {stakeSuccess
                  ? <><CheckCircle2 size={16} /> Staked Successfully!</>
                  : <><Lock size={15} /> Stake {stakeAmount ? `${parseFloat(stakeAmount).toLocaleString()} $VAL` : "$VAL Tokens"}</>
                }
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-emerald-400 flex items-center justify-center">
              <Zap size={12} className="text-black" fill="black" />
            </div>
            <span className="font-black text-white">Valence</span>
            <span className="text-slate-600 text-xs">· Green DePIN Protocol</span>
          </div>
          <p className="text-xs text-slate-600 text-center">
            Simulated MVP interface. All data is mocked for demonstration purposes. © 2026 Valence Protocol.
          </p>
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
            All systems nominal
          </div>
        </div>
      </footer>

    </div>
  );
}
