import { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabase";

const ADMIN_PASSWORD = process.env.REACT_APP_ADMIN_PASSWORD || "mobilmusic2024";

const DATES = ["Apr 25", "May 9", "May 16", "May 30", "Jun 6", "Jun 13", "Jun 20"];

const DEFAULT_PERFORMERS = [
  { id: 1, name: "Matt", piece: "Haydn Cello Concerto in C major, Mvt. 1", accompaniment: "TBD (leaning yes — Tamana)", availability: ["Apr 25","May 9","May 16","May 30","Jun 6","Jun 13","Jun 20"], preference: "Prefers June", status: "confirmed", notes: "Piece ready by May 22" },
  { id: 2, name: "Tamana", piece: "The Lark (Glinka/Balakirev)", accompaniment: "None (she is the accompanist)", availability: ["Apr 25","May 9","May 30","Jun 13","Jun 20"], preference: "", status: "confirmed", notes: "Available to accompany others" },
  { id: 3, name: "Marc", piece: "Cello Suite No. 5 in C minor, Prelude", accompaniment: "None", availability: ["May 16","May 30","Jun 6","Jun 13","Jun 20"], preference: "", status: "confirmed", notes: "Unaccompanied" },
  { id: 4, name: "Arya", piece: "—", accompaniment: "—", availability: [], preference: "", status: "pending", notes: "Awaiting Google Form response" },
  { id: 5, name: "Jacob", piece: "—", accompaniment: "—", availability: [], preference: "", status: "pending", notes: "Awaiting Google Form response" },
];

const DEFAULT_CHAPTERS = [
  { id: 1, city: "New Haven, CT", status: "Active", lead: "Matt", notes: "First recital in planning" },
];

// ─── Styles ───────────────────────────────────────────────────────────────────

const colors = {
  brown: "#3d2b1f",
  brownMid: "#6b4226",
  brownLight: "#7c5c3e",
  tan: "#c4a882",
  tanLight: "#e8e0d4",
  cream: "#f5f0ea",
  creamDark: "#ede6dc",
  white: "#fff",
  green: "#22c55e",
  greenDark: "#166534",
  greenBg: "#d4f4e2",
  amber: "#f59e0b",
  amberBg: "#fef3c7",
  amberDark: "#92400e",
  red: "#e57373",
};

const inputStyle = {
  width: "100%",
  padding: "8px 10px",
  border: `1px solid ${colors.tanLight}`,
  borderRadius: 6,
  fontSize: 13,
  background: "#fffdf9",
  color: colors.brown,
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "'Lora', serif",
};

const btnPrimary = {
  background: colors.brownLight,
  color: colors.white,
  border: "none",
  borderRadius: 6,
  padding: "8px 18px",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
  letterSpacing: 0.3,
  fontFamily: "'Lora', serif",
};

const btnSecondary = {
  background: "transparent",
  color: colors.brownLight,
  border: `1px solid ${colors.tan}`,
  borderRadius: 6,
  padding: "8px 18px",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: "'Lora', serif",
};

// ─── Login Screen ─────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);

  function handleSubmit() {
    if (password === ADMIN_PASSWORD) {
      onLogin();
    } else {
      setError(true);
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: `linear-gradient(135deg, ${colors.brown} 0%, ${colors.brownMid} 100%)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Lora', serif",
    }}>
      <style>{`
        @keyframes shake {
          0%,100%{transform:translateX(0)}
          20%{transform:translateX(-8px)}
          40%{transform:translateX(8px)}
          60%{transform:translateX(-6px)}
          80%{transform:translateX(6px)}
        }
        .shake { animation: shake 0.5s ease; }
      `}</style>
      <div className={shaking ? "shake" : ""} style={{
        background: colors.white,
        borderRadius: 16,
        padding: "48px 40px",
        width: 360,
        boxShadow: "0 24px 60px rgba(0,0,0,0.3)",
        textAlign: "center",
      }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>🎼</div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: colors.brown, marginBottom: 4 }}>
          Mobil Music Salon
        </div>
        <div style={{ fontSize: 12, color: colors.tan, letterSpacing: 2, textTransform: "uppercase", marginBottom: 32 }}>
          Admin Dashboard
        </div>
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={e => { setPassword(e.target.value); setError(false); }}
          onKeyDown={e => e.key === "Enter" && handleSubmit()}
          style={{
            ...inputStyle,
            textAlign: "center",
            fontSize: 15,
            padding: "12px",
            border: `1.5px solid ${error ? colors.red : colors.tanLight}`,
            marginBottom: 8,
          }}
        />
        {error && <div style={{ color: colors.red, fontSize: 12, marginBottom: 8 }}>Incorrect password. Try again.</div>}
        <button style={{ ...btnPrimary, width: "100%", padding: "12px", fontSize: 14, marginTop: 8 }} onClick={handleSubmit}>
          Sign In
        </button>
        <div style={{ marginTop: 20, fontSize: 11, color: colors.tan }}>
          Benefiting Yale New Haven Children's Hospital
        </div>
      </div>
    </div>
  );
}

// ─── Availability Grid ────────────────────────────────────────────────────────

function AvailabilityGrid({ performers }) {
  const confirmed = performers.filter(p => p.status === "confirmed");
  const countAvailable = d => confirmed.filter(p => p.availability.includes(d)).length;
  const allAvailable = d => confirmed.length > 0 && confirmed.every(p => p.availability.includes(d));

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: "8px 12px", color: "#8b7355", fontWeight: 600, fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>Performer</th>
            {DATES.map(d => (
              <th key={d} style={{ padding: "8px 6px", color: "#8b7355", fontWeight: 600, fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, textAlign: "center" }}>{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {performers.map(p => (
            <tr key={p.id} style={{ borderTop: `1px solid ${colors.tanLight}` }}>
              <td style={{ padding: "10px 12px", fontWeight: 600, color: p.status === "pending" ? "#aaa" : colors.brown, fontFamily: "'Playfair Display', serif", fontSize: 14 }}>
                {p.name}
                {p.status === "pending" && <span style={{ marginLeft: 6, fontSize: 10, background: colors.amberBg, color: colors.amberDark, borderRadius: 4, padding: "1px 6px" }}>pending</span>}
              </td>
              {DATES.map(d => (
                <td key={d} style={{ textAlign: "center", padding: "10px 6px" }}>
                  {p.status === "pending" ? <span style={{ color: "#ddd" }}>—</span>
                    : p.availability.includes(d) ? <span style={{ color: colors.green, fontSize: 18 }}>✓</span>
                    : <span style={{ color: colors.tanLight, fontSize: 16 }}>✕</span>}
                </td>
              ))}
            </tr>
          ))}
          <tr style={{ borderTop: `2px solid ${colors.tan}`, background: "#faf6f0" }}>
            <td style={{ padding: "10px 12px", fontWeight: 700, color: colors.brown, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 }}>Overlap</td>
            {DATES.map(d => (
              <td key={d} style={{ textAlign: "center", padding: "10px 6px" }}>
                <span style={{
                  display: "inline-block", minWidth: 24, height: 24, borderRadius: "50%",
                  background: allAvailable(d) ? colors.green : countAvailable(d) >= 2 ? colors.amber : colors.tanLight,
                  color: countAvailable(d) >= 2 ? colors.white : "#aaa",
                  fontSize: 12, fontWeight: 700, lineHeight: "24px",
                }}>{countAvailable(d)}</span>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p style={{ marginTop: 10, fontSize: 11, color: "#a0907a" }}>🟢 All confirmed available &nbsp;🟡 Partial &nbsp;⬜ None</p>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

const tabs = ["Recital", "Tickets", "Chapters"];

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => sessionStorage.getItem("mms_auth") === "true");
  const [activeTab, setActiveTab] = useState("Recital");
  const [performers, setPerformers] = useState(DEFAULT_PERFORMERS);
  const [tickets, setTickets] = useState([]);
  const [chapters, setChapters] = useState(DEFAULT_CHAPTERS);
  const [ticketPrice, setTicketPrice] = useState(20);
  const [editingPrice, setEditingPrice] = useState(false);
  const [tempPrice, setTempPrice] = useState(20);
  const [showAddTicket, setShowAddTicket] = useState(false);
  const [showAddChapter, setShowAddChapter] = useState(false);
  const [newTicket, setNewTicket] = useState({ buyerName: "", quantity: 1, amountPaid: "", date: "", notes: "" });
  const [newChapter, setNewChapter] = useState({ city: "", status: "Planning", lead: "", notes: "" });
  const [editingPerformer, setEditingPerformer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load data from Supabase
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("app_data")
        .select("*")
        .eq("key", "main")
        .single();

      if (data && !error) {
        const d = data.value;
        if (d.performers) setPerformers(d.performers);
        if (d.tickets) setTickets(d.tickets);
        if (d.chapters) setChapters(d.chapters);
        if (d.ticketPrice) setTicketPrice(d.ticketPrice);
      }
    } catch (e) {
      console.log("No saved data yet, using defaults");
    }
    setLoading(false);
  }, []);

  // Save data to Supabase
  const saveData = useCallback(async (updates) => {
    setSaving(true);
    try {
      await supabase.from("app_data").upsert({
        key: "main",
        value: updates,
        updated_at: new Date().toISOString(),
      });
    } catch (e) {
      console.error("Save failed", e);
    }
    setSaving(false);
  }, []);

  useEffect(() => {
    if (loggedIn) loadData();
  }, [loggedIn, loadData]);

  // Auto-save whenever data changes
  useEffect(() => {
    if (!loading && loggedIn) {
      saveData({ performers, tickets, chapters, ticketPrice });
    }
  }, [performers, tickets, chapters, ticketPrice, loading, loggedIn, saveData]);

  function handleLogin() {
    sessionStorage.setItem("mms_auth", "true");
    setLoggedIn(true);
  }

  function handleLogout() {
    sessionStorage.removeItem("mms_auth");
    setLoggedIn(false);
  }

  function updatePerformer(id, field, value) {
    setPerformers(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  }

  function addTicket() {
    if (!newTicket.buyerName) return;
    setTickets(prev => [...prev, { ...newTicket, id: Date.now() }]);
    setNewTicket({ buyerName: "", quantity: 1, amountPaid: "", date: "", notes: "" });
    setShowAddTicket(false);
  }

  function removeTicket(id) {
    setTickets(prev => prev.filter(t => t.id !== id));
  }

  function addChapter() {
    if (!newChapter.city) return;
    setChapters(prev => [...prev, { ...newChapter, id: Date.now() }]);
    setNewChapter({ city: "", status: "Planning", lead: "", notes: "" });
    setShowAddChapter(false);
  }

  const totalRaised = tickets.reduce((sum, t) => sum + Number(t.amountPaid || 0), 0);
  const totalTickets = tickets.reduce((sum, t) => sum + Number(t.quantity || 0), 0);

  if (!loggedIn) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div style={{ minHeight: "100vh", background: colors.cream, fontFamily: "'Lora', serif", color: colors.brown }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${colors.brown} 0%, ${colors.brownMid} 100%)`,
        padding: "28px 32px 20px",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 3, color: colors.tan, textTransform: "uppercase", marginBottom: 4 }}>Nonprofit · Yale New Haven Children's Hospital</div>
            <div style={{ fontSize: 26, fontFamily: "'Playfair Display', serif", color: colors.white, fontWeight: 700, marginBottom: 2 }}>Mobil Music Salon</div>
            <div style={{ fontSize: 12, color: colors.tan }}>mobilmusicsalon.org · Admin Dashboard {saving && <span style={{ marginLeft: 8, opacity: 0.7 }}>saving…</span>}</div>
          </div>
          <button onClick={handleLogout} style={{ ...btnSecondary, color: colors.tan, borderColor: "rgba(196,168,130,0.4)", fontSize: 12 }}>Sign Out</button>
        </div>

        <div style={{ display: "flex", gap: 14, marginTop: 20, flexWrap: "wrap" }}>
          {[
            { label: "Confirmed Performers", value: `${performers.filter(p => p.status === "confirmed").length}/5` },
            { label: "Tickets Sold", value: totalTickets },
            { label: "Raised for Hospital", value: `$${totalRaised}` },
          ].map(stat => (
            <div key={stat.label} style={{ background: "rgba(255,255,255,0.08)", borderRadius: 10, padding: "12px 20px", minWidth: 110 }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: colors.white, fontFamily: "'Playfair Display', serif" }}>{stat.value}</div>
              <div style={{ fontSize: 11, color: colors.tan, marginTop: 2, letterSpacing: 0.5 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", background: colors.creamDark, borderBottom: `1px solid ${colors.tanLight}` }}>
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            padding: "14px 28px", border: "none",
            background: activeTab === tab ? colors.cream : "transparent",
            color: activeTab === tab ? colors.brown : "#8b7355",
            fontWeight: activeTab === tab ? 700 : 400,
            fontSize: 14, cursor: "pointer",
            borderBottom: activeTab === tab ? `2px solid ${colors.brownLight}` : "2px solid transparent",
            fontFamily: "'Lora', serif", letterSpacing: 0.3, transition: "all 0.15s",
          }}>{tab}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: "#a0907a", fontSize: 15 }}>Loading your data…</div>
      ) : (
        <div style={{ padding: "28px 32px", maxWidth: 960, margin: "0 auto" }}>

          {/* ── RECITAL TAB ── */}
          {activeTab === "Recital" && (
            <div>
              <div style={{ background: colors.white, borderRadius: 12, padding: 24, marginBottom: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: "#8b7355", marginBottom: 16 }}>Availability Overview</div>
                <AvailabilityGrid performers={performers} />
                <div style={{ marginTop: 16, padding: "12px 16px", background: "#f0f9f4", borderRadius: 8, border: "1px solid #bbf7d0" }}>
                  <span style={{ fontWeight: 700, color: colors.greenDark }}>Best dates (confirmed performers): </span>
                  <span style={{ color: colors.greenDark }}>June 13 & June 20 — all confirmed performers available</span>
                </div>
              </div>

              <div style={{ background: colors.white, borderRadius: 12, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: "#8b7355", marginBottom: 16 }}>Performers</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {performers.map(p => {
                    const sc = p.status === "confirmed"
                      ? { bg: colors.greenBg, text: colors.greenDark }
                      : { bg: colors.amberBg, text: colors.amberDark };
                    const isEditing = editingPerformer === p.id;
                    return (
                      <div key={p.id} style={{ border: `1px solid ${colors.tanLight}`, borderRadius: 10, padding: "16px 20px", background: p.status === "pending" ? "#fdfcfa" : colors.white }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                              <span style={{ fontSize: 17, fontFamily: "'Playfair Display', serif", fontWeight: 700 }}>{p.name}</span>
                              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 10, background: sc.bg, color: sc.text, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{p.status}</span>
                            </div>
                            {isEditing ? (
                              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                <input style={inputStyle} placeholder="Piece" value={p.piece} onChange={e => updatePerformer(p.id, "piece", e.target.value)} />
                                <input style={inputStyle} placeholder="Accompaniment" value={p.accompaniment} onChange={e => updatePerformer(p.id, "accompaniment", e.target.value)} />
                                <input style={inputStyle} placeholder="Notes" value={p.notes} onChange={e => updatePerformer(p.id, "notes", e.target.value)} />
                                <input style={inputStyle} placeholder="Preference (e.g. Prefers June)" value={p.preference} onChange={e => updatePerformer(p.id, "preference", e.target.value)} />
                                <div>
                                  <div style={{ fontSize: 11, color: "#8b7355", marginBottom: 6 }}>Availability:</div>
                                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                                    {DATES.map(d => (
                                      <label key={d} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, cursor: "pointer" }}>
                                        <input type="checkbox" checked={p.availability.includes(d)}
                                          onChange={e => updatePerformer(p.id, "availability", e.target.checked ? [...p.availability, d] : p.availability.filter(x => x !== d))} />
                                        {d}
                                      </label>
                                    ))}
                                  </div>
                                </div>
                                <div style={{ display: "flex", gap: 8 }}>
                                  <button style={btnPrimary} onClick={() => { updatePerformer(p.id, "status", "confirmed"); setEditingPerformer(null); }}>Save & Confirm</button>
                                  <button style={btnSecondary} onClick={() => setEditingPerformer(null)}>Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div style={{ fontSize: 13, color: "#5a3e28", fontStyle: "italic", marginBottom: 4 }}>{p.piece}</div>
                                <div style={{ fontSize: 12, color: "#8b7355" }}>Accompaniment: {p.accompaniment}</div>
                                {p.notes && <div style={{ fontSize: 12, color: "#a09080", marginTop: 4 }}>📝 {p.notes}</div>}
                                {p.preference && <div style={{ fontSize: 12, color: "#a09080" }}>⭐ {p.preference}</div>}
                              </>
                            )}
                          </div>
                          {!isEditing && (
                            <button onClick={() => setEditingPerformer(p.id)} style={{ background: "transparent", border: `1px solid ${colors.tanLight}`, borderRadius: 6, padding: "4px 12px", fontSize: 12, color: "#8b7355", cursor: "pointer" }}>Edit</button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── TICKETS TAB ── */}
          {activeTab === "Tickets" && (
            <div>
              <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
                {[
                  { label: "Tickets Sold", value: totalTickets, icon: "🎟" },
                  { label: "Total Raised", value: `$${totalRaised}`, icon: "💰" },
                ].map(s => (
                  <div key={s.label} style={{ flex: 1, minWidth: 120, background: colors.white, borderRadius: 12, padding: "20px 24px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                    <div style={{ fontSize: 22 }}>{s.icon}</div>
                    <div style={{ fontSize: 24, fontWeight: 700, fontFamily: "'Playfair Display', serif", color: colors.brown, marginTop: 4 }}>{s.value}</div>
                    <div style={{ fontSize: 12, color: "#8b7355", marginTop: 2 }}>{s.label}</div>
                  </div>
                ))}
                {/* Editable price card */}
                <div style={{ flex: 1, minWidth: 120, background: colors.white, borderRadius: 12, padding: "20px 24px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                  <div style={{ fontSize: 22 }}>🏷</div>
                  {editingPrice ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                      <span style={{ fontSize: 20, fontWeight: 700 }}>$</span>
                      <input type="number" value={tempPrice} onChange={e => setTempPrice(e.target.value)}
                        style={{ ...inputStyle, width: 70, fontSize: 18, fontWeight: 700, padding: "2px 6px" }} autoFocus />
                      <button style={{ ...btnPrimary, padding: "4px 10px", fontSize: 12 }} onClick={() => { setTicketPrice(Number(tempPrice)); setEditingPrice(false); }}>✓</button>
                      <button style={{ ...btnSecondary, padding: "4px 10px", fontSize: 12 }} onClick={() => setEditingPrice(false)}>✕</button>
                    </div>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                      <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "'Playfair Display', serif", color: colors.brown }}>${ticketPrice}/ticket</div>
                      <button onClick={() => { setTempPrice(ticketPrice); setEditingPrice(true); }} style={{ background: "none", border: `1px solid ${colors.tanLight}`, borderRadius: 6, padding: "2px 8px", fontSize: 11, color: "#8b7355", cursor: "pointer" }}>Edit</button>
                    </div>
                  )}
                  <div style={{ fontSize: 12, color: "#8b7355", marginTop: 2 }}>Ticket Price</div>
                </div>
              </div>

              <div style={{ background: colors.white, borderRadius: 12, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: "#8b7355" }}>Cash Ticket Sales</div>
                  <button style={btnPrimary} onClick={() => setShowAddTicket(true)}>+ Log Sale</button>
                </div>

                {showAddTicket && (
                  <div style={{ background: "#faf6f0", border: `1px solid ${colors.tanLight}`, borderRadius: 10, padding: 16, marginBottom: 16 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 10 }}>
                      <input style={inputStyle} placeholder="Buyer name" value={newTicket.buyerName} onChange={e => setNewTicket({ ...newTicket, buyerName: e.target.value })} />
                      <input style={inputStyle} placeholder="# of tickets" type="number" value={newTicket.quantity} onChange={e => setNewTicket({ ...newTicket, quantity: e.target.value })} />
                      <input style={inputStyle} placeholder="Amount paid ($)" type="number" value={newTicket.amountPaid} onChange={e => setNewTicket({ ...newTicket, amountPaid: e.target.value })} />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                      <input style={inputStyle} type="date" value={newTicket.date} onChange={e => setNewTicket({ ...newTicket, date: e.target.value })} />
                      <input style={inputStyle} placeholder="Notes (optional)" value={newTicket.notes} onChange={e => setNewTicket({ ...newTicket, notes: e.target.value })} />
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button style={btnPrimary} onClick={addTicket}>Save</button>
                      <button style={btnSecondary} onClick={() => setShowAddTicket(false)}>Cancel</button>
                    </div>
                  </div>
                )}

                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: `2px solid ${colors.tanLight}` }}>
                      {["Buyer", "Tickets", "Amount", "Date", "Notes", ""].map(h => (
                        <th key={h} style={{ textAlign: "left", padding: "8px 10px", fontSize: 11, color: "#8b7355", textTransform: "uppercase", letterSpacing: 0.8, fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map(t => (
                      <tr key={t.id} style={{ borderBottom: `1px solid #f0ebe3` }}>
                        <td style={{ padding: "10px 10px", fontWeight: 600 }}>{t.buyerName}</td>
                        <td style={{ padding: "10px 10px", color: "#5a3e28" }}>{t.quantity}</td>
                        <td style={{ padding: "10px 10px", color: colors.greenDark, fontWeight: 700 }}>${t.amountPaid}</td>
                        <td style={{ padding: "10px 10px", color: "#8b7355" }}>{t.date}</td>
                        <td style={{ padding: "10px 10px", color: "#a09080", fontStyle: "italic" }}>{t.notes}</td>
                        <td style={{ padding: "10px 10px" }}>
                          <button onClick={() => removeTicket(t.id)} style={{ background: "none", border: "none", color: colors.red, cursor: "pointer", fontSize: 16 }}>✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {tickets.length === 0 && <div style={{ textAlign: "center", color: "#c4b8a8", padding: 32, fontSize: 14 }}>No ticket sales logged yet.</div>}
              </div>
            </div>
          )}

          {/* ── CHAPTERS TAB ── */}
          {activeTab === "Chapters" && (
            <div>
              <div style={{ background: colors.white, borderRadius: 12, padding: 24, marginBottom: 20, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: "#8b7355", marginBottom: 6 }}>Expansion Vision</div>
                <div style={{ fontSize: 15, color: colors.brown, lineHeight: 1.7 }}>
                  Each chapter runs the same recital template — performers sign up via Google Form, ticket sales go to a designated children's hospital, and events are tracked here.
                </div>
              </div>

              <div style={{ background: colors.white, borderRadius: 12, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: "#8b7355" }}>Chapters</div>
                  <button style={btnPrimary} onClick={() => setShowAddChapter(true)}>+ Add Chapter</button>
                </div>

                {showAddChapter && (
                  <div style={{ background: "#faf6f0", border: `1px solid ${colors.tanLight}`, borderRadius: 10, padding: 16, marginBottom: 16 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 10 }}>
                      <input style={inputStyle} placeholder="City, State" value={newChapter.city} onChange={e => setNewChapter({ ...newChapter, city: e.target.value })} />
                      <input style={inputStyle} placeholder="Chapter lead name" value={newChapter.lead} onChange={e => setNewChapter({ ...newChapter, lead: e.target.value })} />
                      <select style={inputStyle} value={newChapter.status} onChange={e => setNewChapter({ ...newChapter, status: e.target.value })}>
                        <option>Planning</option>
                        <option>Active</option>
                        <option>On Hold</option>
                      </select>
                    </div>
                    <input style={{ ...inputStyle, marginBottom: 10 }} placeholder="Notes" value={newChapter.notes} onChange={e => setNewChapter({ ...newChapter, notes: e.target.value })} />
                    <div style={{ display: "flex", gap: 8 }}>
                      <button style={btnPrimary} onClick={addChapter}>Save</button>
                      <button style={btnSecondary} onClick={() => setShowAddChapter(false)}>Cancel</button>
                    </div>
                  </div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {chapters.map(c => {
                    const sc = c.status === "Active" ? { bg: colors.greenBg, text: colors.greenDark }
                      : c.status === "Planning" ? { bg: colors.amberBg, text: colors.amberDark }
                      : { bg: "#f3f4f6", text: "#6b7280" };
                    return (
                      <div key={c.id} style={{ border: `1px solid ${colors.tanLight}`, borderRadius: 10, padding: "16px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                          <span style={{ fontSize: 16, fontFamily: "'Playfair Display', serif", fontWeight: 700 }}>{c.city}</span>
                          <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 10, background: sc.bg, color: sc.text, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{c.status}</span>
                        </div>
                        <div style={{ fontSize: 12, color: "#8b7355" }}>Lead: {c.lead}</div>
                        {c.notes && <div style={{ fontSize: 12, color: "#a09080", marginTop: 3 }}>📝 {c.notes}</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
