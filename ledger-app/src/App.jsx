import { useState, useMemo } from "react";
import { Lock, User, Plus, X, Check, ChevronDown, ChevronUp, Phone, Trash2, LogOut } from "lucide-react";

const uid = () => Math.random().toString(36).slice(2, 10);

const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const daysUntil = (iso) => {
  const today = new Date(); today.setHours(0,0,0,0);
  return Math.round((new Date(iso + "T00:00:00") - today) / 86400000);
};

const statusOf = (inst) => {
  if (inst.paid) return "paid";
  const d = daysUntil(inst.dueDate);
  if (d < 0) return "overdue";
  if (d <= 3) return "soon";
  return "upcoming";
};

const STATUS = {
  paid:     { bg: "#7A9B76", text: "#fff",    label: "Paid" },
  overdue:  { bg: "#C1502E", text: "#fff",    label: "Overdue" },
  soon:     { bg: "#E8A33D", text: "#1C1B1A", label: "Due soon" },
  upcoming: { bg: "#3A3836", text: "#A8A39C", label: "Upcoming" },
};

// ─── Styles ────────────────────────────────────────────────────────────────
const s = {
  page:     { minHeight:"100vh", background:"#1C1B1A", color:"#F7F3EC", fontFamily:"system-ui,sans-serif" },
  center:   { display:"flex", alignItems:"center", justifyContent:"center", minHeight:"100vh", padding:20 },
  card:     { width:"100%", maxWidth:380, background:"#23211F", border:"1px solid #34312D", borderRadius:14, padding:"32px 28px" },
  logo:     { display:"flex", alignItems:"center", gap:12, marginBottom:24 },
  diamond:  { width:40, height:40, borderRadius:10, background:"#E8A33D", color:"#1C1B1A", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:900 },
  logoText: { fontSize:20, fontWeight:800, letterSpacing:2, fontFamily:"monospace" },
  logoSub:  { fontSize:11, color:"#7A756C", letterSpacing:1 },
  hint:     { fontSize:13, color:"#A8A39C", marginBottom:20, lineHeight:1.6 },
  col:      { display:"flex", flexDirection:"column", gap:12 },
  field:    { position:"relative" },
  ficon:    { position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#7A756C", pointerEvents:"none" },
  inp:      { width:"100%", padding:"12px 12px 12px 38px", background:"#161514", border:"1px solid #34312D", borderRadius:9, color:"#F7F3EC", fontSize:14, outline:"none", boxSizing:"border-box" },
  inpPlain: { width:"100%", padding:"10px 12px", background:"#161514", border:"1px solid #34312D", borderRadius:8, color:"#F7F3EC", fontSize:13.5, outline:"none", boxSizing:"border-box" },
  btn:      { padding:"12px", background:"#E8A33D", color:"#1C1B1A", border:"none", borderRadius:9, fontWeight:800, fontSize:14, cursor:"pointer", width:"100%" },
  err:      { fontSize:13, color:"#E8866B", background:"rgba(193,80,46,.15)", padding:"10px 12px", borderRadius:8 },
  ok:       { fontSize:13, color:"#9CC197", background:"rgba(122,155,118,.15)", padding:"10px 12px", borderRadius:8 },
  header:   { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 20px", borderBottom:"1px solid #2A2826" },
  hL:       { display:"flex", alignItems:"center", gap:10 },
  hR:       { display:"flex", alignItems:"center", gap:8 },
  hDiamond: { width:28, height:28, borderRadius:7, background:"#E8A33D", color:"#1C1B1A", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:900 },
  hTitle:   { fontSize:15, fontWeight:800, letterSpacing:1.5, fontFamily:"monospace" },
  userTag:  { fontSize:12, color:"#A8A39C", fontFamily:"monospace" },
  adminTag: { fontSize:10, fontWeight:700, padding:"3px 8px", borderRadius:20, background:"#E8A33D", color:"#1C1B1A", textTransform:"uppercase" },
  empTag:   { fontSize:10, fontWeight:700, padding:"3px 8px", borderRadius:20, background:"#23211F", color:"#7A756C", border:"1px solid #34312D", textTransform:"uppercase" },
  icoBtn:   { width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center", background:"#23211F", border:"1px solid #34312D", borderRadius:8, color:"#A8A39C", cursor:"pointer" },
  main:     { maxWidth:720, margin:"0 auto", padding:"22px 16px 60px" },
  secHead:  { display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 },
  secTitle: { fontSize:14, fontWeight:700, margin:0 },
  badge:    { fontSize:12, fontFamily:"monospace", color:"#E8A33D", background:"rgba(232,163,61,.12)", padding:"2px 9px", borderRadius:20 },
  dueSec:   { marginBottom:32 },
  emptyTxt: { color:"#7A756C", fontSize:13, padding:"14px 0" },
  dueList:  { display:"flex", flexDirection:"column", gap:8 },
  dueCard:  { display:"flex", alignItems:"center", gap:10, background:"#23211F", border:"1px solid #2A2826", borderRadius:10, padding:"10px 12px" },
  dueDot:   { width:8, height:8, borderRadius:"50%", flexShrink:0 },
  dueInfo:  { flex:1 },
  dueName:  { fontSize:13.5, fontWeight:600 },
  dueMeta:  { fontSize:11.5, color:"#7A756C", marginTop:2 },
  dueAmt:   { fontSize:13.5, fontWeight:700, fontFamily:"monospace", textAlign:"right" },
  dueWhen:  { fontSize:10.5, fontWeight:700, textAlign:"right", marginTop:2 },
  markBtn:  { width:28, height:28, borderRadius:7, border:"1px solid #34312D", background:"transparent", color:"#7A9B76", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" },
  filters:  { display:"flex", gap:7, marginBottom:16 },
  chip:     { padding:"6px 13px", borderRadius:20, fontSize:12, fontWeight:600, border:"1px solid #34312D", background:"transparent", color:"#A8A39C", cursor:"pointer" },
  chipOn:   { background:"#34312D", color:"#F7F3EC", border:"1px solid #34312D" },
  addBtn:   { display:"flex", alignItems:"center", gap:6, padding:"8px 14px", background:"#E8A33D", color:"#1C1B1A", border:"none", borderRadius:8, fontWeight:700, fontSize:13, cursor:"pointer" },
  cList:    { display:"flex", flexDirection:"column", gap:10 },
  cCard:    { background:"#23211F", border:"1px solid #2A2826", borderRadius:12, overflow:"hidden" },
  cTop:     { display:"flex", alignItems:"flex-start", gap:10, padding:"13px 13px 8px", cursor:"pointer" },
  cBar:     { width:4, borderRadius:3, alignSelf:"stretch", flexShrink:0 },
  cMain:    { flex:1 },
  cRow:     { display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" },
  cName:    { fontSize:14.5, fontWeight:700 },
  cPill:    { fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:20, textTransform:"uppercase" },
  cSub:     { fontSize:12, color:"#A8A39C", marginTop:3 },
  cPhone:   { fontSize:11.5, color:"#7A756C", marginTop:2, display:"flex", alignItems:"center", gap:4 },
  chevBtn:  { background:"transparent", border:"none", color:"#7A756C", cursor:"pointer", padding:4, flexShrink:0 },
  timeline: { display:"flex", gap:4, padding:"0 13px 12px" },
  tPill:    { height:5, flex:1, borderRadius:3 },
  panel:    { borderTop:"1px solid #2A2826", padding:"10px 13px 13px", display:"flex", flexDirection:"column", gap:2 },
  iRow:     { display:"flex", alignItems:"center", gap:10, padding:"7px 0", borderBottom:"1px solid #1E1C1A" },
  iDot:     { width:7, height:7, borderRadius:"50%", flexShrink:0 },
  iInfo:    { flex:1 },
  iLabel:   { fontSize:12, fontWeight:600 },
  iDate:    { fontSize:11, color:"#7A756C" },
  iAmt:     { fontSize:12.5, fontFamily:"monospace", color:"#A8A39C", marginRight:6 },
  iBtn:     { fontSize:11, fontWeight:600, padding:"4px 9px", borderRadius:7, border:"1px solid #34312D", background:"transparent", color:"#A8A39C", cursor:"pointer", whiteSpace:"nowrap", display:"flex", alignItems:"center", gap:4 },
  iBtnOn:   { background:"#7A9B76", color:"#1C1B1A", border:"1px solid #7A9B76" },
  delBtn:   { display:"flex", alignItems:"center", gap:5, marginTop:8, fontSize:12, color:"#C1502E", background:"transparent", border:"none", cursor:"pointer" },
  overlay:  { position:"fixed", inset:0, background:"rgba(0,0,0,.65)", display:"flex", alignItems:"center", justifyContent:"center", padding:16, zIndex:100 },
  modal:    { width:"100%", maxWidth:440, maxHeight:"90vh", overflowY:"auto", background:"#23211F", border:"1px solid #34312D", borderRadius:14, padding:22 },
  mSm:      { width:"100%", maxWidth:380, background:"#23211F", border:"1px solid #34312D", borderRadius:14, padding:22 },
  mHead:    { display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 },
  mTitle:   { fontSize:15, fontWeight:700, margin:0 },
  xBtn:     { background:"transparent", border:"none", color:"#7A756C", cursor:"pointer" },
  mForm:    { display:"flex", flexDirection:"column", gap:8 },
  lbl:      { fontSize:11, fontWeight:700, color:"#A8A39C", textTransform:"uppercase", letterSpacing:.5, marginBottom:2 },
  cntRow:   { display:"flex", alignItems:"center", gap:12 },
  cntBtn:   { width:32, height:32, borderRadius:7, border:"1px solid #34312D", background:"#161514", color:"#F7F3EC", fontSize:18, cursor:"pointer" },
  cntVal:   { fontSize:16, fontWeight:700, fontFamily:"monospace", minWidth:24, textAlign:"center" },
  each:     { fontSize:12, color:"#7A756C" },
  dGrid:    { display:"flex", flexDirection:"column", gap:6, maxHeight:200, overflowY:"auto" },
  dRow:     { display:"flex", alignItems:"center", gap:8 },
  dNum:     { fontSize:11.5, color:"#7A756C", width:22, fontFamily:"monospace", flexShrink:0 },
  dInput:   { flex:1, padding:"8px 10px", background:"#161514", border:"1px solid #34312D", borderRadius:7, color:"#F7F3EC", fontSize:13, outline:"none", boxSizing:"border-box", colorScheme:"dark" },
  divider:  { height:1, background:"#2A2826", margin:"14px 0" },
  empList:  { display:"flex", flexDirection:"column", gap:6, marginBottom:4, maxHeight:160, overflowY:"auto" },
  empRow:   { display:"flex", alignItems:"center", justifyContent:"space-between", background:"#161514", border:"1px solid #2A2826", borderRadius:8, padding:"8px 10px" },
  empName:  { fontSize:13, fontWeight:600, fontFamily:"monospace" },
  empDel:   { width:26, height:26, display:"flex", alignItems:"center", justifyContent:"center", background:"transparent", border:"1px solid #34312D", borderRadius:6, color:"#C1502E", cursor:"pointer" },
};



// ─── Setup ─────────────────────────────────────────────────────────────────
function Setup({ onDone }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");

  function submit(e) {
    e.preventDefault();
    if (!u.trim() || !p.trim()) return setErr("Please fill in both fields.");
    onDone(u.trim(), p.trim());
  }

  return (
    <div style={{...s.page, ...s.center}}>
      <div style={s.card}>
        <div style={s.logo}>
          <div style={s.diamond}>◆</div>
          <div>
            <div style={s.logoText}>LEDGER</div>
            <div style={s.logoSub}>INSTALLMENT TRACKER</div>
          </div>
        </div>
        <p style={s.hint}>Welcome! Create your admin account. Only admins can add or remove employee logins.</p>
        <div style={s.col}>
          <div style={s.field}>
            <User size={15} style={s.ficon} />
            <input style={s.inp} placeholder="Choose a username" value={u} onChange={e => setU(e.target.value)} />
          </div>
          <div style={s.field}>
            <Lock size={15} style={s.ficon} />
            <input style={s.inp} placeholder="Choose a password" value={p} onChange={e => setP(e.target.value)} />
          </div>
          {err && <div style={s.err}>{err}</div>}
          <button onClick={submit} style={s.btn}>Create admin account →</button>
        </div>
      </div>
    </div>
  );
}

// ─── Login ─────────────────────────────────────────────────────────────────
function Login({ users, onLogin }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");

  function submit(e) {
    e.preventDefault();
    const found = users[u.trim()];
    if (found && found.password === p.trim()) {
      onLogin(u.trim());
    } else {
      setErr("Incorrect username or password.");
    }
  }

  return (
    <div style={{...s.page, ...s.center}}>
      <div style={s.card}>
        <div style={s.logo}>
          <div style={s.diamond}>◆</div>
          <div>
            <div style={s.logoText}>LEDGER</div>
            <div style={s.logoSub}>INSTALLMENT TRACKER</div>
          </div>
        </div>
        <p style={s.hint}>Log in with your username and password.</p>
        <div style={s.col}>
          <div style={s.field}>
            <User size={15} style={s.ficon} />
            <input style={s.inp} placeholder="Username" value={u} onChange={e => setU(e.target.value)} />
          </div>
          <div style={s.field}>
            <Lock size={15} style={s.ficon} />
            <input style={s.inp} placeholder="Password" value={p} onChange={e => setP(e.target.value)} />
          </div>
          {err && <div style={s.err}>{err}</div>}
          <button onClick={submit} style={s.btn}>Log in →</button>
        </div>
      </div>
    </div>
  );
}

// ─── Client Card ───────────────────────────────────────────────────────────
function ClientCard({ cl, open, onToggle, onTogglePaid, onDelete }) {
  const unpaid = cl.installments.filter(i => !i.paid);
  const worst = unpaid.length === 0 ? "paid"
    : unpaid.some(i => statusOf(i) === "overdue") ? "overdue"
    : unpaid.some(i => statusOf(i) === "soon") ? "soon"
    : "upcoming";
  const st = STATUS[worst];
  const paidCount = cl.installments.filter(i => i.paid).length;

  return (
    <div style={s.cCard}>
      <div style={s.cTop} onClick={onToggle}>
        <div style={{...s.cBar, background: st.bg}} />
        <div style={s.cMain}>
          <div style={s.cRow}>
            <span style={s.cName}>{cl.name}</span>
            <span style={{...s.cPill, background: st.bg, color: st.text}}>{st.label}</span>
          </div>
          <div style={s.cSub}>{cl.article} · ${cl.total} total · {paidCount}/{cl.installments.length} paid</div>
          {cl.phone && <div style={s.cPhone}><Phone size={10}/> {cl.phone}</div>}
        </div>
        <button style={s.chevBtn}>{open ? <ChevronUp size={15}/> : <ChevronDown size={15}/>}</button>
      </div>

      <div style={s.timeline}>
        {cl.installments.map((inst, i) => (
          <div key={i} style={{...s.tPill, background: STATUS[statusOf(inst)].bg}}
            title={`#${i+1} · $${inst.amount} · ${fmtDate(inst.dueDate)}`} />
        ))}
      </div>

      {open && (
        <div style={s.panel}>
          {cl.installments.map((inst, i) => {
            const ist = STATUS[statusOf(inst)];
            return (
              <div key={i} style={s.iRow}>
                <div style={{...s.iDot, background: ist.bg}} />
                <div style={s.iInfo}>
                  <div style={s.iLabel}>Payment {i+1}</div>
                  <div style={s.iDate}>{fmtDate(inst.dueDate)}</div>
                </div>
                <span style={s.iAmt}>${inst.amount}</span>
                <button onClick={() => onTogglePaid(i)} style={{...s.iBtn, ...(inst.paid ? s.iBtnOn : {})}}>
                  {inst.paid ? <><Check size={11}/> Paid</> : "Mark paid"}
                </button>
              </div>
            );
          })}
          <button onClick={onDelete} style={s.delBtn}><Trash2 size={12}/> Remove client</button>
        </div>
      )}
    </div>
  );
}

// ─── New Sale Modal ─────────────────────────────────────────────────────────
function NewSaleModal({ onClose, onSave }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [article, setArticle] = useState("");
  const [total, setTotal] = useState("");
  const [n, setN] = useState(3);
  const [dates, setDates] = useState(["", "", ""]);
  const [err, setErr] = useState("");

  function changeN(val) {
    val = Math.max(1, Math.min(24, val));
    setN(val);
    setDates(prev => {
      const d = [...prev];
      while (d.length < val) d.push("");
      return d.slice(0, val);
    });
  }

  const each = total && n ? (parseFloat(total) / n).toFixed(2) : null;

  function submit(e) {
    e.preventDefault();
    if (!name.trim() || !article.trim() || !total) return setErr("Fill in client name, article and total price.");
    if (dates.some(d => !d)) return setErr("Set a due date for every payment.");
    const sorted = [...dates].sort();
    onSave({
      id: uid(),
      name: name.trim(),
      phone: phone.trim(),
      article: article.trim(),
      total: parseFloat(total),
      installments: sorted.map(d => ({ dueDate: d, amount: parseFloat(each), paid: false }))
    });
  }

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>
        <div style={s.mHead}>
          <h3 style={s.mTitle}>New sale</h3>
          <button onClick={onClose} style={s.xBtn}><X size={18}/></button>
        </div>
        <form onSubmit={submit} style={s.mForm}>
          <div style={s.lbl}>Client name</div>
          <input style={s.inpPlain} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Carlos Mendes" />
          <div style={s.lbl}>Phone (optional)</div>
          <input style={s.inpPlain} value={phone} onChange={e => setPhone(e.target.value)} placeholder="e.g. +1 555 000 1234" />
          <div style={s.lbl}>Article sold</div>
          <input style={s.inpPlain} value={article} onChange={e => setArticle(e.target.value)} placeholder="e.g. iPhone 16 Pro 256GB" />
          <div style={s.lbl}>Total price ($)</div>
          <input style={s.inpPlain} type="number" min="0" step="0.01" value={total} onChange={e => setTotal(e.target.value)} placeholder="900" />
          <div style={s.lbl}>Number of payments</div>
          <div style={s.cntRow}>
            <button type="button" onClick={() => changeN(n - 1)} style={s.cntBtn}>−</button>
            <span style={s.cntVal}>{n}</span>
            <button type="button" onClick={() => changeN(n + 1)} style={s.cntBtn}>+</button>
            {each && <span style={s.each}>≈ ${each} each</span>}
          </div>
          <div style={s.lbl}>Due date for each payment</div>
          <div style={s.dGrid}>
            {dates.map((d, i) => (
              <div key={i} style={s.dRow}>
                <span style={s.dNum}>#{i+1}</span>
                <input type="date" style={s.dInput} value={d}
                  onChange={e => { const nd = [...dates]; nd[i] = e.target.value; setDates(nd); }} />
              </div>
            ))}
          </div>
          {err && <div style={s.err}>{err}</div>}
          <button type="submit" style={{...s.btn, marginTop:8}}>Save sale</button>
        </form>
      </div>
    </div>
  );
}

// ─── Manage Users Modal ────────────────────────────────────────────────────
function ManageUsersModal({ users, currentUser, onAdd, onRemove, onClose }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const employees = Object.entries(users).filter(([, v]) => v.role === "employee");

  function add(e) {
    e.preventDefault();
    setErr(""); setOk("");
    const name = u.trim();
    if (!name || !p) return setErr("Fill in both fields.");
    if (users[name]) return setErr("That username already exists.");
    onAdd(name, p);
    setU(""); setP("");
    setOk(`Employee "${name}" added successfully.`);
  }

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.mSm} onClick={e => e.stopPropagation()}>
        <div style={s.mHead}>
          <h3 style={s.mTitle}>Manage employees</h3>
          <button onClick={onClose} style={s.xBtn}><X size={18}/></button>
        </div>

        <div style={s.lbl}>Current employees</div>
        <div style={s.empList}>
          {employees.length === 0
            ? <div style={{fontSize:13, color:"#7A756C", padding:"8px 0"}}>No employees yet.</div>
            : employees.map(([name]) => (
                <div key={name} style={s.empRow}>
                  <span style={s.empName}>{name}</span>
                  <button onClick={() => { onRemove(name); setOk(`"${name}" removed.`); }} style={s.empDel}>
                    <Trash2 size={12}/>
                  </button>
                </div>
              ))
          }
        </div>

        <div style={s.divider} />
        <div style={s.lbl}>Add new employee</div>
        <form onSubmit={add} style={s.mForm}>
          <input style={s.inpPlain} value={u} onChange={e => setU(e.target.value)} placeholder="Username" />
          <input style={s.inpPlain} type="text" value={p} onChange={e => setP(e.target.value)} placeholder="Set a password" />
          {err && <div style={s.err}>{err}</div>}
          {ok  && <div style={s.ok}>{ok}</div>}
          <button type="submit" style={{...s.btn, marginTop:4}}>Add employee</button>
        </form>
      </div>
    </div>
  );
}

// ─── Dashboard ─────────────────────────────────────────────────────────────
function Dashboard({ me, users, clients, onTogglePaid, onAddClient, onDeleteClient, onAddUser, onDeleteUser, onLogout }) {
  const [showSale, setShowSale] = useState(false);
  const [showUsers, setShowUsers] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter] = useState("all");
  const isAdmin = me.role === "admin";

  const allInst = useMemo(() => {
    const rows = [];
    clients.forEach(cl => cl.installments.forEach((inst, i) =>
      rows.push({...inst, cid: cl.id, cname: cl.name, art: cl.article, idx: i, tot: cl.installments.length})
    ));
    return rows;
  }, [clients]);

  const dueSoon = allInst
    .filter(x => !x.paid && daysUntil(x.dueDate) <= 5)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  const filtered = clients.filter(cl => {
    if (filter === "all") return true;
    const sts = cl.installments.filter(i => !i.paid).map(statusOf);
    if (filter === "overdue") return sts.includes("overdue");
    if (filter === "soon") return sts.includes("soon");
    return true;
  });

  return (
    <div style={s.page}>
      <header style={s.header}>
        <div style={s.hL}>
          <div style={s.hDiamond}>◆</div>
          <div style={s.hTitle}>LEDGER</div>
        </div>
        <div style={s.hR}>
          <span style={s.userTag}>{me.username}</span>
          <span style={isAdmin ? s.adminTag : s.empTag}>{isAdmin ? "Admin" : "Employee"}</span>
          {isAdmin && (
            <button onClick={() => setShowUsers(true)} style={s.icoBtn} title="Manage employees">
              <User size={15}/>
            </button>
          )}
          <button onClick={onLogout} style={s.icoBtn} title="Log out"><LogOut size={15}/></button>
        </div>
      </header>

      <main style={s.main}>
        {/* Due Soon */}
        <section style={s.dueSec}>
          <div style={s.secHead}>
            <h2 style={s.secTitle}>Due soon</h2>
            <span style={s.badge}>{dueSoon.length}</span>
          </div>
          {dueSoon.length === 0
            ? <div style={s.emptyTxt}>Nothing due in the next 5 days.</div>
            : <div style={s.dueList}>
                {dueSoon.map(x => {
                  const st = STATUS[statusOf(x)]; const d = daysUntil(x.dueDate);
                  return (
                    <div key={x.cid + x.idx} style={s.dueCard}>
                      <div style={{...s.dueDot, background: st.bg}}/>
                      <div style={s.dueInfo}>
                        <div style={s.dueName}>{x.cname}</div>
                        <div style={s.dueMeta}>{x.art} — payment {x.idx+1}/{x.tot}</div>
                      </div>
                      <div>
                        <div style={s.dueAmt}>${x.amount}</div>
                        <div style={{...s.dueWhen, color: st.bg}}>
                          {d < 0 ? `${Math.abs(d)}d overdue` : d === 0 ? "Today" : `in ${d}d`}
                        </div>
                      </div>
                      <button onClick={() => onTogglePaid(x.cid, x.idx)} style={s.markBtn} title="Mark paid">
                        <Check size={13}/>
                      </button>
                    </div>
                  );
                })}
              </div>
          }
        </section>

        {/* Clients */}
        <section>
          <div style={s.secHead}>
            <h2 style={s.secTitle}>Clients</h2>
            <button onClick={() => setShowSale(true)} style={s.addBtn}><Plus size={14}/> New sale</button>
          </div>
          <div style={s.filters}>
            {[["all","All"],["overdue","Overdue"],["soon","Due soon"]].map(([f, l]) => (
              <button key={f} onClick={() => setFilter(f)} style={{...s.chip, ...(filter===f ? s.chipOn : {})}}>{l}</button>
            ))}
          </div>
          {filtered.length === 0
            ? <div style={{...s.emptyTxt, textAlign:"center", paddingTop:40}}>No clients yet. Add a new sale to get started.</div>
            : <div style={s.cList}>
                {filtered.map(cl => (
                  <ClientCard key={cl.id} cl={cl}
                    open={expanded === cl.id}
                    onToggle={() => setExpanded(expanded === cl.id ? null : cl.id)}
                    onTogglePaid={i => onTogglePaid(cl.id, i)}
                    onDelete={() => onDeleteClient(cl.id)} />
                ))}
              </div>
          }
        </section>
      </main>

      {showSale && <NewSaleModal onClose={() => setShowSale(false)} onSave={cl => { onAddClient(cl); setShowSale(false); }} />}
      {showUsers && <ManageUsersModal users={users} currentUser={me.username} onAdd={onAddUser} onRemove={onDeleteUser} onClose={() => setShowUsers(false)} />}
    </div>
  );
}

// ─── Root ──────────────────────────────────────────────────────────────────
export default function App() {
  const [users, setUsers] = useState(null); // null = first run
  const [session, setSession] = useState(null);
  const [clients, setClients] = useState([]);

  // First run: no users yet
  if (!users) {
    return (
      <Setup onDone={(username, password) => {
        setUsers({ [username]: { password, role: "admin" } });
        setSession(username);
      }} />
    );
  }

  // Not logged in
  if (!session) {
    return <Login users={users} onLogin={username => setSession(username)} />;
  }

  const me = { username: session, ...users[session] };

  return (
    <Dashboard
      me={me}
      users={users}
      clients={clients}
      onTogglePaid={(cid, idx) =>
        setClients(cs => cs.map(cl => cl.id !== cid ? cl : {
          ...cl,
          installments: cl.installments.map((inst, i) => i !== idx ? inst : {...inst, paid: !inst.paid})
        }))
      }
      onAddClient={cl => setClients(cs => [...cs, cl])}
      onDeleteClient={cid => setClients(cs => cs.filter(cl => cl.id !== cid))}
      onAddUser={(u, p) => setUsers(prev => ({...prev, [u]: { password: p, role: "employee" }}))}
      onDeleteUser={u => setUsers(prev => { const next = {...prev}; delete next[u]; return next; })}
      onLogout={() => setSession(null)}
    />
  );
}
