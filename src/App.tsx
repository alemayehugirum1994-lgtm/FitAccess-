// src/App.tsx — FitAccess Admin Portal v3 (Minimalist)
import { useState, useEffect, useRef, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// ── Types ─────────────────────────────────────────────────────────────────────
type Page = "dashboard" | "members" | "partners" | "subscriptions" | "checkins" | "payouts" | "notifications" | "analytics";

// ── SVG Icons (no emojis) ─────────────────────────────────────────────────────
const Icons = {
  logo: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>,
  dashboard: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
  members: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path strokeLinecap="round" strokeLinejoin="round" d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
  partners: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline strokeLinecap="round" strokeLinejoin="round" points="9 22 9 12 15 12 15 22"/></svg>,
  subscriptions: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="2" y="5" width="20" height="14" rx="2"/><path strokeLinecap="round" strokeLinejoin="round" d="M2 10h20"/></svg>,
  checkins: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline strokeLinecap="round" strokeLinejoin="round" points="20 6 9 17 4 12"/></svg>,
  payouts: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 2v20M17 5H9.5a3.5 3.5 0 100 7h5a3.5 3.5 0 110 7H6"/></svg>,
  notifications: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/></svg>,
  analytics: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline strokeLinecap="round" strokeLinejoin="round" points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  chevronLeft: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline strokeLinecap="round" strokeLinejoin="round" points="15 18 9 12 15 6"/></svg>,
  chevronRight: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline strokeLinecap="round" strokeLinejoin="round" points="9 18 15 12 9 6"/></svg>,
  search: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="8"/><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35"/></svg>,
  logout: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>,
  plus: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline strokeLinecap="round" strokeLinejoin="round" points="3 6 5 6 21 6"/><path strokeLinecap="round" strokeLinejoin="round" d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
  close: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  send: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  bell: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/></svg>,
  eye: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const tierLabel: Record<string, string> = { basic: "Basic", basic_plus: "Basic Plus", platinum: "Platinum" };
const tierBadge = (tier: string) => {
  const cls = tier === "platinum" ? "badge-amber" : tier === "basic_plus" ? "badge-green" : "badge-grey";
  return <span className={`badge ${cls}`}>{tierLabel[tier] ?? tier}</span>;
};
const statusBadge = (s: string) => {
  const cls: Record<string, string> = { active: "badge-green", pending: "badge-amber", inactive: "badge-grey", suspended: "badge-red", expired: "badge-red", cancelled: "badge-grey", processed: "badge-green" };
  return <span className={`badge ${cls[s] ?? "badge-grey"}`}>{s}</span>;
};
const catLabel: Record<string, string> = { gym: "Gym", pool: "Pool", spa: "Spa", cinema: "Cinema", theatre: "Theatre" };

// ── Toast ─────────────────────────────────────────────────────────────────────
let _toast: (m: string, t?: "success" | "error") => void = () => {};
const toast = (m: string, t: "success" | "error" = "success") => _toast(m, t);

const Toasts = () => {
  const [list, setList] = useState<{ id: number; msg: string; type: string }[]>([]);
  useEffect(() => {
    _toast = (msg, type = "success") => {
      const id = Date.now();
      setList(l => [...l, { id, msg, type }]);
      setTimeout(() => setList(l => l.filter(x => x.id !== id)), 3000);
    };
  }, []);
  return (
    <div className="toast-container">
      {list.map(t => <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>)}
    </div>
  );
};

// ── Confirm ───────────────────────────────────────────────────────────────────
const Confirm = ({ open, title, msg, onOk, onCancel, danger = false }: any) => {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="modal" style={{ maxWidth: 380 }}>
        <div className="modal-header">
          <div><div className="modal-title">{title}</div><div className="modal-sub">{msg}</div></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary btn-sm" onClick={onCancel}>Cancel</button>
          <button className={`btn btn-sm ${danger ? "btn-danger" : "btn-primary"}`} onClick={onOk}>Confirm</button>
        </div>
      </div>
    </div>
  );
};

// ── Login ─────────────────────────────────────────────────────────────────────
const Login = ({ onLogin }: { onLogin: (s: any) => void }) => {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: pw });
    if (error) setError(error.message);
    else onLogin(data.session);
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 360 }}>
        <div style={{ marginBottom: 28, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, background: "var(--accent)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>{Icons.logo}</div>
          <span style={{ fontSize: 15, fontWeight: 600, color: "var(--text-1)" }}>FitAccess Admin</span>
        </div>
        <div style={{ fontSize: 18, fontWeight: 600, color: "var(--text-1)", marginBottom: 4 }}>Sign in</div>
        <div style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 24 }}>Enter your credentials to access the dashboard</div>

        {error && <div style={{ background: "var(--red-bg)", border: "1px solid #FECACA", borderRadius: "var(--radius)", padding: "9px 12px", fontSize: 13, color: "var(--red)", marginBottom: 16 }}>{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@fitaccess.et" required />
          </div>
          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="••••••••" required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center", padding: "9px 14px" }}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
};

// ── Sidebar ───────────────────────────────────────────────────────────────────
const Sidebar = ({ page, setPage, onSignOut, collapsed, setCollapsed }: any) => {
  const groups = [
    { label: "Overview", items: [{ key: "dashboard", label: "Dashboard", icon: Icons.dashboard }] },
    { label: "Management", items: [
      { key: "members", label: "Members", icon: Icons.members },
      { key: "partners", label: "Partners", icon: Icons.partners },
    ]},
    { label: "Finance", items: [
      { key: "subscriptions", label: "Subscriptions", icon: Icons.subscriptions },
      { key: "payouts", label: "Payouts", icon: Icons.payouts },
    ]},
    { label: "Operations", items: [
      { key: "checkins", label: "Check-ins", icon: Icons.checkins },
      { key: "notifications", label: "Notifications", icon: Icons.notifications },
      { key: "analytics", label: "Analytics", icon: Icons.analytics },
    ]},
  ];

  return (
    <div className={`sidebar${collapsed ? " collapsed" : ""}`}>
      <div className="sidebar-header">
        {!collapsed && (
          <>
            <div className="sidebar-mark">{Icons.logo}</div>
            <span className="sidebar-brand">FitAccess</span>
          </>
        )}
        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed((c: boolean) => !c)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? Icons.chevronRight : Icons.chevronLeft}
        </button>
      </div>

      <nav className="sidebar-nav">
        {groups.map(group => (
          <div key={group.label}>
            <div className="nav-section">{group.label}</div>
            {group.items.map(item => (
              <div
                key={item.key}
                className={`nav-item${page === item.key ? " active" : ""}`}
                onClick={() => setPage(item.key as Page)}
                data-label={item.label}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user" onClick={onSignOut} title={collapsed ? "Sign out" : undefined}>
          <div className="user-dot">A</div>
          <div className="user-info">
            <div className="user-name">Admin</div>
            <div className="user-role">Sign out</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Topbar ────────────────────────────────────────────────────────────────────
const pageMeta: Record<Page, string> = {
  dashboard: "Dashboard", members: "Members", partners: "Partners",
  subscriptions: "Subscriptions", checkins: "Check-ins",
  payouts: "Payouts", notifications: "Notifications", analytics: "Analytics",
};

const Topbar = ({ page }: { page: Page }) => (
  <div className="topbar">
    <span className="topbar-title">{pageMeta[page]}</span>
    <span className="topbar-date">{dayjs().format("ddd DD MMM YYYY")}</span>
    <button className="topbar-btn" title="Notifications">{Icons.bell}</button>
  </div>
);

// ── Dashboard ─────────────────────────────────────────────────────────────────
const Dashboard = ({ setPage }: { setPage: (p: Page) => void }) => {
  const [stats, setStats] = useState({ members: 0, subs: 0, partners: 0, revenue: 0 });
  const [checkins, setCheckins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const bars = [35, 52, 41, 68, 57, 73, 61];

  useEffect(() => {
    (async () => {
      const [m, s, p, c, rev] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "member"),
        supabase.from("subscriptions").select("*", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("partners").select("*", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("checkins").select("*, partners(name,category), profiles!checkins_member_id_fkey(full_name,member_code)"),
        //supabase.from("checkins").select("*, partners(name,category), profiles(full_name,member_code)").order("checked_in_at", { ascending: false }).limit(6),
        supabase.from("subscriptions").select("amount_paid").eq("status", "active"),
      ]);
      const revenue = (rev.data ?? []).reduce((sum: number, s: any) => sum + (s.amount_paid ?? 0), 0);
      setStats({ members: m.count ?? 0, subs: s.count ?? 0, partners: p.count ?? 0, revenue });
      setCheckins(c.data ?? []);
      setLoading(false);
    })();
  }, []);

  const statCards = [
    { label: "Total Members", value: stats.members, change: "Registered" },
    { label: "Active Plans", value: stats.subs, change: "Subscriptions", up: true },
    { label: "Active Partners", value: stats.partners, change: "Facilities" },
    { label: "Revenue (ETB)", value: `${stats.revenue.toLocaleString()}`, change: "From active plans", up: true },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Good {dayjs().hour() < 12 ? "morning" : dayjs().hour() < 17 ? "afternoon" : "evening"}</div>
        <div className="page-subtitle">Here is what is happening with FitAccess today.</div>
      </div>

      <div className="stat-grid mb-20">
        {statCards.map(c => (
          <div key={c.label} className="stat-card">
            <div className="stat-label">{c.label}</div>
            <div className="stat-value">{c.value}</div>
            <div className={`stat-change${c.up ? " up" : ""}`}>{c.change}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Weekly Check-ins</div><div className="card-sub">Last 7 days</div></div>
          </div>
          <div style={{ padding: "16px 18px 12px" }}>
            <div className="bar-chart">
              {bars.map((h, i) => <div key={i} className="bar" style={{ height: `${h}%` }} />)}
            </div>
            <div className="bar-labels">
              {["M","T","W","T","F","S","S"].map((d, i) => <span key={i} className="bar-label">{d}</span>)}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Plan Mix</div><div className="card-sub">By active subscriptions</div></div>
          </div>
          <div style={{ padding: "16px 18px" }}>
            {[{ label: "Basic", pct: 45, color: "var(--border-strong)" }, { label: "Basic Plus", pct: 38, color: "var(--accent)" }, { label: "Platinum", pct: 17, color: "var(--amber)" }].map(t => (
              <div key={t.label} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 12.5, color: "var(--text-2)" }}>{t.label}</span>
                  <span style={{ fontSize: 12, color: "var(--text-3)", fontFamily: "DM Mono, monospace" }}>{t.pct}%</span>
                </div>
                <div className="progress"><div className="progress-bar" style={{ width: `${t.pct}%`, background: t.color }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div><div className="card-title">Recent Check-ins</div></div>
          <button className="btn btn-ghost btn-sm" onClick={() => setPage("checkins")}>View all</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Member</th><th>Facility</th><th>Time</th><th>Status</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={4}><div className="loading"><div className="spinner" /></div></td></tr>
              : checkins.length === 0 ? <tr><td colSpan={4}><div className="empty-state"><div className="empty-title">No check-ins yet</div></div></td></tr>
              : checkins.map(c => (
                <tr key={c.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div className="avatar avatar-sm">{c.profiles?.full_name?.[0]?.toUpperCase()}</div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{c.profiles?.full_name}</div>
                        <div className="mono">{c.profiles?.member_code}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: "var(--text-2)" }}>{c.partners?.name}</td>
                  <td><span className="mono" style={{ color: "var(--text-3)" }}>{dayjs(c.checked_in_at).fromNow()}</span></td>
                  <td>{c.is_offline_sync ? <span className="badge badge-amber">Offline</span> : <span className="badge badge-green">Live</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ── Members ───────────────────────────────────────────────────────────────────
const Members = () => {
  const [members, setMembers] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [subs, setSubs] = useState<any[]>([]);
  const [checkins, setCheckins] = useState<any[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [packages, setPackages] = useState<any[]>([]);
  const [confirm, setConfirm] = useState<any>(null);
  const [addSubModal, setAddSubModal] = useState<any>(null);
  const [subForm, setSubForm] = useState({ package_id: "", billing_cycle: "monthly", amount_paid: "" });

  const load = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("role", "member").order("created_at", { ascending: false });
    setMembers(data ?? []); setFiltered(data ?? []); setLoading(false);
  };

  useEffect(() => { load(); supabase.from("packages").select("*").then(({ data }) => setPackages(data ?? [])); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(members.filter(m => !q || m.full_name?.toLowerCase().includes(q) || m.phone?.includes(q) || m.email?.toLowerCase().includes(q) || m.member_code?.includes(q)));
  }, [search, members]);

  const openDetail = async (m: any) => {
    setSelected(m); setDetailLoading(true);
    const [s, c] = await Promise.all([
      supabase.from("subscriptions").select("*, packages(name,tier)").eq("member_id", m.id).order("created_at", { ascending: false }),
      supabase.from("checkins").select("*, partners(name)").eq("member_id", m.id).order("checked_in_at", { ascending: false }).limit(8),
    ]);
    setSubs(s.data ?? []); setCheckins(c.data ?? []); setDetailLoading(false);
  };

  const toggleStatus = async () => {
    if (!confirm) return;
    const newVal = !confirm.is_active;
    await supabase.from("profiles").update({ is_active: newVal }).eq("id", confirm.id);
    toast(newVal ? "Member activated" : "Member suspended");
    load();
    if (selected?.id === confirm.id) setSelected({ ...selected, is_active: newVal });
    setConfirm(null);
  };

  const addSub = async () => {
    if (!addSubModal || !subForm.package_id) return;
    const end = subForm.billing_cycle === "annual" ? dayjs().add(1, "year").format("YYYY-MM-DD") : dayjs().add(1, "month").format("YYYY-MM-DD");
    const { error } = await supabase.from("subscriptions").insert({ member_id: addSubModal.id, package_id: subForm.package_id, status: "active", billing_cycle: subForm.billing_cycle, amount_paid: parseFloat(subForm.amount_paid) || 0, start_date: dayjs().format("YYYY-MM-DD"), end_date: end });
    if (!error) { await supabase.rpc("generate_qr_token", { p_member_id: addSubModal.id }); toast("Subscription activated"); setAddSubModal(null); if (selected?.id === addSubModal.id) openDetail(addSubModal); }
    else toast(error.message, "error");
  };

  return (
    <div className="page" style={{ padding: 0, display: "flex", height: "100%", overflow: "hidden" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexShrink: 0 }}>
          <div>
            <div className="page-title">Members</div>
            <div className="page-subtitle">{members.length} registered</div>
          </div>
          <div className="search-wrap">
            <span style={{ position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)", width: 13, height: 13, color: "var(--text-3)", pointerEvents: "none" }}>{Icons.search}</span>
            <input className="form-input search-input" placeholder="Search members..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 220 }} />
          </div>
        </div>

        <div className="table-wrap" style={{ flex: 1, overflowY: "auto" }}>
          <table>
            <thead><tr><th>Name</th><th>Code</th><th>Phone</th><th>Status</th><th>Joined</th><th></th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={6}><div className="loading"><div className="spinner" /></div></td></tr>
              : filtered.map(m => (
                <tr key={m.id} style={{ cursor: "pointer", background: selected?.id === m.id ? "var(--accent-bg)" : undefined }} onClick={() => openDetail(m)}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div className="avatar avatar-sm">{m.full_name?.[0]?.toUpperCase()}</div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{m.full_name}</div>
                        <div style={{ fontSize: 12, color: "var(--text-3)" }}>{m.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="mono">{m.member_code}</span></td>
                  <td style={{ color: "var(--text-2)" }}>{m.phone || "—"}</td>
                  <td>{m.is_active ? <span className="badge badge-green">Active</span> : <span className="badge badge-red">Suspended</span>}</td>
                  <td style={{ color: "var(--text-3)" }}><span className="mono">{dayjs(m.created_at).format("MMM D, YYYY")}</span></td>
                  <td onClick={e => e.stopPropagation()}>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => { setAddSubModal(m); setSubForm({ package_id: packages[0]?.id ?? "", billing_cycle: "monthly", amount_paid: String(packages[0]?.monthly_price ?? "") }); }}>+ Plan</button>
                      <button className={`btn btn-sm ${m.is_active ? "btn-danger" : "btn-secondary"}`} onClick={() => setConfirm(m)}>{m.is_active ? "Suspend" : "Activate"}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="detail-panel" style={{ width: 320, flexShrink: 0, padding: 20, overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <span style={{ fontWeight: 600, fontSize: 13 }}>Member detail</span>
            <button className="btn btn-ghost btn-sm" style={{ padding: 4 }} onClick={() => setSelected(null)}>{Icons.close}</button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
            <div className="avatar avatar-md">{selected.full_name?.[0]?.toUpperCase()}</div>
            <div>
              <div style={{ fontWeight: 600 }}>{selected.full_name}</div>
              <div style={{ fontSize: 12, color: "var(--text-3)" }}>{selected.email}</div>
            </div>
          </div>

          {[["Code", <span className="mono">{selected.member_code}</span>], ["Phone", selected.phone || "—"], ["Status", selected.is_active ? <span className="badge badge-green">Active</span> : <span className="badge badge-red">Suspended</span>], ["Joined", dayjs(selected.created_at).format("MMM D, YYYY")]].map(([k, v]: any) => (
            <div key={k} className="detail-row"><span className="detail-key">{k}</span><span className="detail-val">{v}</span></div>
          ))}

          <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
            <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => { setAddSubModal(selected); setSubForm({ package_id: packages[0]?.id ?? "", billing_cycle: "monthly", amount_paid: String(packages[0]?.monthly_price ?? "") }); }}>Add plan</button>
            <button className={`btn btn-sm ${selected.is_active ? "btn-danger" : "btn-secondary"}`} onClick={() => setConfirm(selected)}>{selected.is_active ? "Suspend" : "Activate"}</button>
          </div>

          {detailLoading ? <div className="loading" style={{ padding: 24 }}><div className="spinner" /></div> : (
            <>
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-3)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.4 }}>Subscriptions ({subs.length})</div>
                {subs.length === 0 ? <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>No subscriptions</div>
                : subs.map(s => (
                  <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--bg)", fontSize: 12.5 }}>
                    <div><div style={{ fontWeight: 500 }}>{s.packages?.name}</div><div style={{ color: "var(--text-3)" }}>{s.billing_cycle}</div></div>
                    <div style={{ textAlign: "right" }}>{statusBadge(s.status)}<div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 2 }}>{s.end_date ? dayjs(s.end_date).format("MMM D") : ""}</div></div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-3)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.4 }}>Recent check-ins</div>
                {checkins.length === 0 ? <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>No check-ins</div>
                : checkins.map(c => (
                  <div key={c.id} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--bg)", fontSize: 12.5 }}>
                    <span style={{ color: "var(--text-2)" }}>{c.partners?.name}</span>
                    <span className="mono" style={{ color: "var(--text-3)" }}>{dayjs(c.checked_in_at).format("MMM D HH:mm")}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <Confirm open={!!confirm} danger={confirm?.is_active} title={confirm?.is_active ? "Suspend member" : "Activate member"} msg={`${confirm?.full_name} will ${confirm?.is_active ? "lose" : "regain"} access to all facilities.`} onOk={toggleStatus} onCancel={() => setConfirm(null)} />

      {addSubModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setAddSubModal(null)}>
          <div className="modal">
            <div className="modal-header"><div><div className="modal-title">Add subscription</div><div className="modal-sub">Manually activate a plan for {addSubModal.full_name}</div></div><button className="modal-close" onClick={() => setAddSubModal(null)}>{Icons.close}</button></div>
            <div className="modal-body">
              <div className="form-group"><label className="form-label">Package</label>
                <select className="form-input form-select" value={subForm.package_id} onChange={e => { const pkg = packages.find((p: any) => p.id === e.target.value); setSubForm({ ...subForm, package_id: e.target.value, amount_paid: pkg ? String(pkg.monthly_price) : "" }); }}>
                  {packages.map((p: any) => <option key={p.id} value={p.id}>{p.name} — Br {p.monthly_price}/mo</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Billing cycle</label>
                <select className="form-input form-select" value={subForm.billing_cycle} onChange={e => { const pkg = packages.find((p: any) => p.id === subForm.package_id); setSubForm({ ...subForm, billing_cycle: e.target.value, amount_paid: String(e.target.value === "annual" ? pkg?.annual_price : pkg?.monthly_price) }); }}>
                  <option value="monthly">Monthly</option><option value="annual">Annual</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">Amount paid (ETB)</label><input className="form-input" type="number" value={subForm.amount_paid} onChange={e => setSubForm({ ...subForm, amount_paid: e.target.value })} /></div>
              <div className="infobox">This will activate the subscription immediately and generate a QR token for the member.</div>
            </div>
            <div className="modal-footer"><button className="btn btn-secondary btn-sm" onClick={() => setAddSubModal(null)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={addSub}>Activate</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Partners ──────────────────────────────────────────────────────────────────
// ── PartnerField — defined OUTSIDE Partners to prevent remount on each keystroke ──
// If defined inside, React recreates it on every render causing focus loss
const PartnerField = ({ label, name, type = "text", select, form, setForm }: any) => (
  <div className="form-group">
    <label className="form-label">{label}</label>
    {select ? (
      <select className="form-input form-select" value={form[name]} onChange={e => setForm((f: any) => ({ ...f, [name]: e.target.value }))}>
        {select.map(([v, l]: any) => <option key={v} value={v}>{l}</option>)}
      </select>
    ) : (
      <input
        className="form-input"
        type={type}
        value={form[name]}
        onChange={e => setForm((f: any) => ({ ...f, [name]: e.target.value }))}
      />
    )}
  </div>
);

const Partners = () => {
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [editing, setEditing] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const emptyForm = { name: "", category: "gym", tier: "basic", address: "", description: "", per_visit_rate: "", quality_score: "", phone: "", email: "", monthly_flat_fee: "", max_monthly_visits_per_member: "20", status: "pending" };
  const [form, setForm] = useState<any>(emptyForm);

  const load = async () => {
    const { data } = await supabase.from("partners").select("*").order("name");
    setPartners(data ?? []); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openEdit = (p: any) => { setEditing(p); setForm({ name: p.name, category: p.category, tier: p.tier, address: p.address, description: p.description ?? "", per_visit_rate: String(p.per_visit_rate), quality_score: String(p.quality_score ?? ""), phone: p.phone ?? "", email: p.email ?? "", monthly_flat_fee: String(p.monthly_flat_fee ?? ""), max_monthly_visits_per_member: String(p.max_monthly_visits_per_member ?? 20), status: p.status }); setModal("edit"); };

  const save = async () => {
    if (!form.name || !form.address || !form.per_visit_rate) { toast("Fill required fields", "error"); return; }
    setSaving(true);
    const payload = { ...form, per_visit_rate: parseFloat(form.per_visit_rate), quality_score: parseInt(form.quality_score) || 50, monthly_flat_fee: parseFloat(form.monthly_flat_fee) || 0, max_monthly_visits_per_member: parseInt(form.max_monthly_visits_per_member) || 20, city: "Addis Ababa" };
    const { error } = modal === "edit" ? await supabase.from("partners").update(payload).eq("id", editing.id) : await supabase.from("partners").insert(payload);
    if (!error) { toast(modal === "edit" ? "Partner updated" : "Partner added"); setModal(null); setEditing(null); setForm(emptyForm); load(); }
    else toast(error.message, "error");
    setSaving(false);
  };

  const handleDelete = async () => {
    const { error } = await supabase.from("partners").delete().eq("id", deleteConfirm.id);
    if (!error) { toast("Partner removed"); load(); }
    else toast(error.message, "error");
    setDeleteConfirm(null);
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("partners").update({ status }).eq("id", id);
    load();
  };



  return (
    <div className="page">
      <div className="page-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div><div className="page-title">Partners</div><div className="page-subtitle">{partners.length} facilities</div></div>
        <button className="btn btn-primary btn-sm" onClick={() => { setForm(emptyForm); setModal("add"); }}><span>{Icons.plus}</span>Add partner</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Facility</th><th>Category</th><th>Tier</th><th>Score</th><th>Rate/visit</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7}><div className="loading"><div className="spinner" /></div></td></tr>
              : partners.length === 0 ? <tr><td colSpan={7}><div className="empty-state"><div className="empty-title">No partners yet</div><div className="empty-sub">Add your first facility</div></div></td></tr>
              : partners.map(p => (
                <tr key={p.id}>
                  <td><div style={{ fontWeight: 500 }}>{p.name}</div><div style={{ fontSize: 12, color: "var(--text-3)" }}>{p.address}</div></td>
                  <td style={{ color: "var(--text-2)" }}>{catLabel[p.category] ?? p.category}</td>
                  <td>{tierBadge(p.tier)}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div className="progress" style={{ width: 48 }}><div className="progress-bar" style={{ width: `${p.quality_score ?? 0}%`, background: "var(--accent)" }} /></div>
                      <span className="mono" style={{ color: "var(--text-3)" }}>{p.quality_score ?? 0}</span>
                    </div>
                  </td>
                  <td><span className="mono" style={{ fontWeight: 500 }}>Br {p.per_visit_rate}</span></td>
                  <td>
                    <select className="form-input form-select" value={p.status} onChange={e => updateStatus(p.id, e.target.value)} style={{ padding: "4px 28px 4px 8px", fontSize: 12, width: "auto" }}>
                      {["active","pending","inactive","suspended"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn btn-ghost btn-sm" style={{ padding: 6 }} onClick={() => openEdit(p)}>{Icons.edit}</button>
                      <button className="btn btn-ghost btn-sm" style={{ padding: 6, color: "var(--red)" }} onClick={() => setDeleteConfirm(p)}>{Icons.trash}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {(modal === "add" || modal === "edit") && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal" style={{ maxWidth: 520 }}>
            <div className="modal-header"><div><div className="modal-title">{modal === "edit" ? "Edit partner" : "Add partner"}</div></div><button className="modal-close" onClick={() => setModal(null)}>{Icons.close}</button></div>
            <div className="modal-body">
              <div className="form-grid"><PartnerField label="Facility name *" name="name"  form={form} setForm={setForm} /><PartnerField label="Category" name="category" select={[["gym","Gym"],["pool","Pool"],["spa","Spa"],["cinema","Cinema"],["theatre","Theatre"]]}  form={form} setForm={setForm} /></div>
              <div className="form-grid"><PartnerField label="Tier" name="tier" select={[["basic","Basic"],["basic_plus","Basic Plus"],["platinum","Platinum"]]}  form={form} setForm={setForm} /><PartnerField label="Quality score (0–100)" name="quality_score" type="number"  form={form} setForm={setForm} /></div>
              <PartnerField label="Address *" name="address"  form={form} setForm={setForm} />
              <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
              <div className="form-grid"><PartnerField label="Per-visit rate (ETB) *" name="per_visit_rate" type="number"  form={form} setForm={setForm} /><PartnerField label="Monthly flat fee (ETB)" name="monthly_flat_fee" type="number"  form={form} setForm={setForm} /></div>
              <div className="form-grid"><PartnerField label="Phone" name="phone"  form={form} setForm={setForm} /><PartnerField label="Email" name="email"  form={form} setForm={setForm} /></div>
              <div className="form-grid"><PartnerField label="Max visits/member/month" name="max_monthly_visits_per_member" type="number"  form={form} setForm={setForm} /><PartnerField label="Status" name="status" select={[["pending","Pending"],["active","Active"],["inactive","Inactive"]]}  form={form} setForm={setForm} /></div>
            </div>
            <div className="modal-footer"><button className="btn btn-secondary btn-sm" onClick={() => setModal(null)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</button></div>
          </div>
        </div>
      )}

      <Confirm open={!!deleteConfirm} danger title="Remove partner" msg={`Remove ${deleteConfirm?.name} from FitAccess? This cannot be undone.`} onOk={handleDelete} onCancel={() => setDeleteConfirm(null)} />
    </div>
  );
};

// ── Subscriptions ─────────────────────────────────────────────────────────────
const Subscriptions = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [cancelTarget, setCancelTarget] = useState<any>(null);
  const [reactivateTarget, setReactivateTarget] = useState<any>(null);

  const load = async () => {
    const { data } = await supabase
      .from("subscriptions")
      .select("*, packages(name,tier), profiles(full_name,member_code,phone)")
      .order("created_at", { ascending: false });
    setData(data ?? []); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const handleCancel = async () => {
    await supabase
      .from("subscriptions")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
      .eq("id", cancelTarget.id);
    toast("Subscription cancelled"); load(); setCancelTarget(null);
  };

  const handleReactivate = async () => {
    const endDate = reactivateTarget.billing_cycle === "annual"
      ? dayjs().add(1, "year").format("YYYY-MM-DD")
      : dayjs().add(1, "month").format("YYYY-MM-DD");

    const { error } = await supabase
      .from("subscriptions")
      .update({
        status: "active",
        start_date: dayjs().format("YYYY-MM-DD"),
        end_date: endDate,
        cancelled_at: null,
      })
      .eq("id", reactivateTarget.id);

    if (!error) {
      // Regenerate QR token so member can check in immediately
      await supabase.rpc("generate_qr_token", {
        p_member_id: reactivateTarget.member_id,
      });
      toast("Subscription reactivated");
      load();
    } else {
      toast(error.message, "error");
    }
    setReactivateTarget(null);
  };

  const filtered = filter === "all" ? data : data.filter(s => s.status === filter);

  return (
    <div className="page">
      <div className="page-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div className="page-title">Subscriptions</div>
          <div className="page-subtitle">{data.filter(s => s.status === "active").length} active · {data.length} total</div>
        </div>
        <div className="filter-tabs">
          {["all","active","expired","cancelled"].map(f => (
            <button key={f} className={`filter-tab${filter === f ? " active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Member</th><th>Plan</th><th>Billing</th><th>Amount</th><th>Expires</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {loading
                ? <tr><td colSpan={7}><div className="loading"><div className="spinner" /></div></td></tr>
                : filtered.map(s => {
                  const days = dayjs(s.end_date).diff(dayjs(), "day");
                  return (
                    <tr key={s.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div className="avatar avatar-sm">{s.profiles?.full_name?.[0]?.toUpperCase()}</div>
                          <div>
                            <div style={{ fontWeight: 500 }}>{s.profiles?.full_name}</div>
                            <div className="mono">{s.profiles?.member_code}</div>
                          </div>
                        </div>
                      </td>
                      <td>{tierBadge(s.packages?.tier)}</td>
                      <td style={{ color: "var(--text-2)" }}>{s.billing_cycle}</td>
                      <td><span className="mono" style={{ fontWeight: 500 }}>Br {s.amount_paid?.toLocaleString()}</span></td>
                      <td>
                        <div className="mono" style={{ color: "var(--text-2)" }}>
                          {s.end_date ? dayjs(s.end_date).format("MMM D, YYYY") : "—"}
                        </div>
                        {s.end_date && s.status === "active" && (
                          <div style={{ fontSize: 11, color: days < 14 ? "var(--red)" : "var(--text-3)" }}>
                            {days > 0 ? `${days}d left` : "Expired"}
                          </div>
                        )}
                      </td>
                      <td>{statusBadge(s.status)}</td>
                      <td>
                        {s.status === "active" && (
                          <button className="btn btn-danger btn-sm" onClick={() => setCancelTarget(s)}>
                            Cancel
                          </button>
                        )}
                        {(s.status === "cancelled" || s.status === "expired") && (
                          <button className="btn btn-mint btn-sm" onClick={() => setReactivateTarget(s)}>
                            Reactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              }
            </tbody>
          </table>
        </div>
      </div>

      <Confirm
        open={!!cancelTarget}
        danger
        title="Cancel subscription"
        msg={`Cancel ${cancelTarget?.profiles?.full_name}'s plan? They will lose access immediately.`}
        onOk={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />

      <Confirm
        open={!!reactivateTarget}
        title="Reactivate subscription"
        msg={`Reactivate ${reactivateTarget?.profiles?.full_name}'s ${reactivateTarget?.packages?.name} plan? A new ${reactivateTarget?.billing_cycle} period will start from today.`}
        onOk={handleReactivate}
        onCancel={() => setReactivateTarget(null)}
      />
    </div>
  );
};

// ── Checkins ──────────────────────────────────────────────────────────────────
const Checkins = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
     supabase.from("checkins").select("*, partners(name,category), profiles!checkins_member_id_fkey(full_name,member_code)").order("checked_in_at", { ascending: false }).limit(200)
       .then(({ data }) => { setData(data ?? []); setLoading(false); });
    
  }, []);

  const filtered = data.filter(c => !search || c.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) || c.partners?.name?.toLowerCase().includes(search.toLowerCase()) || c.profiles?.member_code?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="page">
      <div className="page-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div><div className="page-title">Check-ins</div><div className="page-subtitle">{data.length} recorded</div></div>
        <div className="search-wrap">
          <span className="search-icon">{Icons.search}</span>
          <input className="form-input search-input" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 200 }} />
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Member</th><th>Facility</th><th>Category</th><th>Date & time</th><th>Type</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={5}><div className="loading"><div className="spinner" /></div></td></tr>
              : filtered.map(c => (
                <tr key={c.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div className="avatar avatar-sm">{c.profiles?.full_name?.[0]?.toUpperCase()}</div>
                      <div><div style={{ fontWeight: 500 }}>{c.profiles?.full_name}</div><div className="mono">{c.profiles?.member_code}</div></div>
                    </div>
                  </td>
                  <td style={{ color: "var(--text-2)" }}>{c.partners?.name}</td>
                  <td style={{ color: "var(--text-3)" }}>{catLabel[c.partners?.category] ?? c.partners?.category}</td>
                  <td><span className="mono" style={{ color: "var(--text-2)" }}>{dayjs(c.checked_in_at).format("MMM D, YYYY HH:mm")}</span></td>
                  <td>{c.is_offline_sync ? <span className="badge badge-amber">Offline</span> : <span className="badge badge-green">Live</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ── Payouts ───────────────────────────────────────────────────────────────────
const Payouts = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [paid, setPaid] = useState<Set<string>>(new Set());
  const [markTarget, setMarkTarget] = useState<any>(null);

  useEffect(() => { supabase.from("partner_payout_summary").select("*").then(({ data }) => { setData(data ?? []); setLoading(false); }); }, []);

  const markPaid = async () => {
    if (!markTarget) return;
    const { error } = await supabase.from("partner_payouts").insert({ partner_id: markTarget.partner_id, period_start: `${markTarget.month_year}-01`, period_end: dayjs(`${markTarget.month_year}-01`).endOf("month").format("YYYY-MM-DD"), total_checkins: markTarget.total_visits, per_visit_rate: markTarget.per_visit_rate, flat_fee: 0, total_amount: markTarget.amount_due, status: "processed", paid_at: new Date().toISOString() });
    if (!error) { toast(`Payment recorded for ${markTarget.partner_name}`); setPaid(p => new Set([...p, `${markTarget.partner_id}-${markTarget.month_year}`])); }
    else toast(error.message, "error");
    setMarkTarget(null);
  };

  const totalDue = data.reduce((sum, p) => sum + (Number(p.amount_due) || 0), 0);

  return (
    <div className="page">
      <div className="page-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div><div className="page-title">Payouts</div><div className="page-subtitle">Total due: <span style={{ fontFamily: "DM Mono", color: "var(--text-1)" }}>Br {totalDue.toLocaleString()}</span></div></div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Partner</th><th>Period</th><th>Visits</th><th>Rate</th><th>Amount due</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7}><div className="loading"><div className="spinner" /></div></td></tr>
              : data.length === 0 ? <tr><td colSpan={7}><div className="empty-state"><div className="empty-title">No payout data</div><div className="empty-sub">Calculated from partner check-ins</div></div></td></tr>
              : data.map((p, i) => {
                const isPaid = paid.has(`${p.partner_id}-${p.month_year}`);
                return (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{p.partner_name}</td>
                    <td><span className="mono" style={{ color: "var(--text-3)" }}>{p.month_year}</span></td>
                    <td><span className="mono">{p.total_visits ?? 0}</span></td>
                    <td><span className="mono" style={{ color: "var(--text-2)" }}>Br {p.per_visit_rate}</span></td>
                    <td><span className="mono" style={{ fontWeight: 600, color: isPaid ? "var(--text-3)" : "var(--accent)", textDecoration: isPaid ? "line-through" : "none" }}>Br {Number(p.amount_due).toLocaleString()}</span></td>
                    <td>{isPaid ? <span className="badge badge-green">Paid</span> : <span className="badge badge-amber">Pending</span>}</td>
                    <td>{!isPaid && <button className="btn btn-primary btn-sm" onClick={() => setMarkTarget(p)}>Mark paid</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <Confirm open={!!markTarget} title="Record payment" msg={`Record Br ${Number(markTarget?.amount_due).toLocaleString()} payment to ${markTarget?.partner_name}?`} onOk={markPaid} onCancel={() => setMarkTarget(null)} />
    </div>
  );
};

// ── Notifications ─────────────────────────────────────────────────────────────
const Notifications = () => {
  const [members, setMembers] = useState<any[]>([]);
  const [form, setForm] = useState({ target: "all", member_id: "", title: "", body: "", type: "general" });
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const loadHistory = async () => { const { data } = await supabase.from("notifications").select("*, profiles(full_name)").order("created_at", { ascending: false }).limit(40); setHistory(data ?? []); setLoadingHistory(false); };
  useEffect(() => { supabase.from("profiles").select("id,full_name,member_code").eq("role", "member").then(({ data }) => setMembers(data ?? [])); loadHistory(); }, []);

  const send = async () => {
    if (!form.title || !form.body) { toast("Fill title and message", "error"); return; }
    setSending(true);
    let targets: string[] = [];
    if (form.target === "all") { const { data } = await supabase.from("profiles").select("id").eq("role", "member").eq("is_active", true); targets = (data ?? []).map((m: any) => m.id); }
    else if (form.target === "active") { const { data } = await supabase.from("subscriptions").select("member_id").eq("status", "active"); targets = [...new Set((data ?? []).map((s: any) => s.member_id))]; }
    else if (form.target === "single" && form.member_id) targets = [form.member_id];

    if (!targets.length) { toast("No recipients found", "error"); setSending(false); return; }
    const { error } = await supabase.from("notifications").insert(targets.map(id => ({ member_id: id, title: form.title, body: form.body, type: form.type })));
    if (!error) { toast(`Sent to ${targets.length} member${targets.length > 1 ? "s" : ""}`); setForm({ target: "all", member_id: "", title: "", body: "", type: "general" }); loadHistory(); }
    else toast(error.message, "error");
    setSending(false);
  };

  return (
    <div className="page">
      <div className="page-header"><div className="page-title">Notifications</div><div className="page-subtitle">Send in-app messages to members</div></div>
      <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 16, alignItems: "start" }}>
        <div className="card" style={{ padding: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>Compose</div>
          <div className="form-group"><label className="form-label">Send to</label>
            <select className="form-input form-select" value={form.target} onChange={e => setForm({ ...form, target: e.target.value, member_id: "" })}>
              <option value="all">All members</option><option value="active">Active subscribers only</option><option value="single">Specific member</option>
            </select>
          </div>
          {form.target === "single" && <div className="form-group"><label className="form-label">Member</label>
            <select className="form-input form-select" value={form.member_id} onChange={e => setForm({ ...form, member_id: e.target.value })}>
              <option value="">Choose...</option>{members.map(m => <option key={m.id} value={m.id}>{m.full_name} ({m.member_code})</option>)}
            </select>
          </div>}
          <div className="form-group"><label className="form-label">Type</label>
            <select className="form-input form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              {["general","promo","renewal","payment","checkin"].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Title</label><input className="form-input" placeholder="Notification title..." value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Message</label><textarea className="form-input" rows={4} placeholder="Write your message..." value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} /></div>
          <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={send} disabled={sending}>
            <span>{Icons.send}</span>{sending ? "Sending..." : "Send notification"}
          </button>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">History</div></div>
          {loadingHistory ? <div className="loading"><div className="spinner" /></div>
          : history.length === 0 ? <div className="empty-state"><div className="empty-title">No notifications sent</div></div>
          : history.map(n => (
            <div key={n.id} style={{ padding: "12px 18px", borderBottom: "1px solid var(--bg)", display: "flex", gap: 12, alignItems: "flex-start" }}>
              <span className={`badge badge-${({ general: "grey", promo: "blue", renewal: "amber", payment: "green", checkin: "green" } as any)[n.type] ?? "grey"}`} style={{ marginTop: 2 }}>{n.type}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 1 }}>{n.title}</div>
                <div style={{ fontSize: 12, color: "var(--text-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.body}</div>
                <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 3 }}>→ {n.profiles?.full_name ?? "Member"} · {dayjs(n.created_at).fromNow()}</div>
              </div>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: n.is_read ? "var(--border)" : "var(--accent)", marginTop: 5, flexShrink: 0 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── Analytics ─────────────────────────────────────────────────────────────────
const Analytics = () => {
  const [data, setData] = useState<any>({ checkins: 0, avgPerMember: 0, topPartners: [], revenueByTier: [], members: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [ci, m, subs, partnerCi] = await Promise.all([
        supabase.from("checkins").select("*", { count: "exact", head: true }),
        supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "member"),
        supabase.from("subscriptions").select("amount_paid, packages(tier)").eq("status", "active"),
        supabase.from("checkins").select("partner_id, partners(name)").limit(2000),
      ]);
      const total = ci.count ?? 0;
      const memberCount = m.count ?? 0;
      const tierRev: Record<string, number> = {};
      (subs.data ?? []).forEach((s: any) => { const t = s.packages?.tier ?? "basic"; tierRev[t] = (tierRev[t] ?? 0) + (s.amount_paid ?? 0); });
      const partnerCounts: Record<string, { name: string; count: number }> = {};
      (partnerCi.data ?? []).forEach((c: any) => { const id = c.partner_id; if (!partnerCounts[id]) partnerCounts[id] = { name: c.partners?.name ?? "Unknown", count: 0 }; partnerCounts[id].count++; });
      const topPartners = Object.values(partnerCounts).sort((a, b) => b.count - a.count).slice(0, 5);
      const revenueByTier = Object.entries(tierRev).map(([tier, amount]) => ({ tier, amount })).sort((a, b) => b.amount - a.amount);
      setData({ checkins: total, avgPerMember: memberCount > 0 ? (total / memberCount).toFixed(1) : 0, topPartners, revenueByTier, members: memberCount });
      setLoading(false);
    })();
  }, []);

  const maxRev = Math.max(...data.revenueByTier.map((t: any) => t.amount), 1);
  const maxVisits = Math.max(...data.topPartners.map((p: any) => p.count), 1);

  return (
    <div className="page">
      <div className="page-header"><div className="page-title">Analytics</div><div className="page-subtitle">Platform performance overview</div></div>

      {loading ? <div className="loading" style={{ height: 200 }}><div className="spinner" /></div> : (
        <>
          <div className="stat-grid mb-20">
            {[
              { label: "Total check-ins", value: data.checkins },
              { label: "Avg visits / member", value: data.avgPerMember },
              { label: "Top facility", value: data.topPartners[0]?.name ?? "—" },
              { label: "Top tier by revenue", value: tierLabel[data.revenueByTier[0]?.tier] ?? "—" },
            ].map(c => (
              <div key={c.label} className="stat-card">
                <div className="stat-label">{c.label}</div>
                <div className="stat-value" style={{ fontSize: typeof c.value === "string" && c.value.length > 10 ? 16 : 26 }}>{c.value}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="card">
              <div className="card-header"><div className="card-title">Revenue by plan</div></div>
              <div style={{ padding: "16px 18px" }}>
                {data.revenueByTier.length === 0 ? <div className="empty-state"><div className="empty-title">No data yet</div></div>
                : data.revenueByTier.map((t: any) => (
                  <div key={t.tier} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ fontSize: 13, color: "var(--text-2)" }}>{tierLabel[t.tier] ?? t.tier}</span>
                      <span className="mono" style={{ color: "var(--text-1)", fontWeight: 500 }}>Br {t.amount.toLocaleString()}</span>
                    </div>
                    <div className="progress"><div className="progress-bar" style={{ width: `${(t.amount / maxRev) * 100}%`, background: "var(--accent)" }} /></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-header"><div className="card-title">Top facilities</div><div className="card-sub">By check-in count</div></div>
              <div style={{ padding: "16px 18px" }}>
                {data.topPartners.length === 0 ? <div className="empty-state"><div className="empty-title">No check-in data</div></div>
                : data.topPartners.map((p: any, i: number) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                    <span className="mono" style={{ color: "var(--text-3)", width: 16, fontSize: 11 }}>#{i + 1}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontSize: 13, color: "var(--text-1)", fontWeight: 500 }}>{p.name}</span>
                        <span className="mono" style={{ color: "var(--text-3)", fontSize: 12 }}>{p.count}</span>
                      </div>
                      <div className="progress"><div className="progress-bar" style={{ width: `${(p.count / maxVisits) * 100}%`, background: "var(--accent)" }} /></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<Page>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const inactivityRef = useRef<ReturnType<typeof setTimeout>>();

  const resetInactivity = useCallback(() => {
    clearTimeout(inactivityRef.current);
    inactivityRef.current = setTimeout(async () => {
      await supabase.auth.signOut();
      setSession(null);
    }, 8 * 60 * 60 * 1000); // 8 hours
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === "SIGNED_OUT") setSession(null);
    });

    const events = ["mousedown", "keypress", "scroll", "touchstart", "click"];
    events.forEach(e => document.addEventListener(e, resetInactivity, true));
    resetInactivity();

    return () => {
      subscription.unsubscribe();
      clearTimeout(inactivityRef.current);
      events.forEach(e => document.removeEventListener(e, resetInactivity, true));
    };
  }, [resetInactivity]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="spinner" />
    </div>
  );

  if (!session) return <Login onLogin={setSession} />;

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <Dashboard setPage={setPage} />;
      case "members": return <Members />;
      case "partners": return <Partners />;
      case "subscriptions": return <Subscriptions />;
      case "checkins": return <Checkins />;
      case "payouts": return <Payouts />;
      case "notifications": return <Notifications />;
      case "analytics": return <Analytics />;
    }
  };

  return (
    <>
      <div className="layout">
        <Sidebar page={page} setPage={setPage} onSignOut={signOut} collapsed={collapsed} setCollapsed={setCollapsed} />
        <div className="main">
          <Topbar page={page} />
          {renderPage()}
        </div>
      </div>
      <Toasts />
    </>
  );
}
