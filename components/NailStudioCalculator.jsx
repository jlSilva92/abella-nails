"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ─── ADMIN PASSWORD (change this to your own) ─────────────────────────────────
const ADMIN_PASSWORD = "abella2024";
const STORAGE_KEY    = "abella_config_v1";

// ─── DEFAULT CONFIG (used on first load / reset) ──────────────────────────────
const DEFAULT_CONFIG = {
  services: [
    { key:"overlay", labelEn:"Natural Overlay", sublabelEn:"Reinforcement / Restructure", labelEs:"Overlay Natural",  sublabelEs:"Refuerzo / Reestructura",      duration:"1h 40min – 2h 30min", prices:{ short:90, medium:95,  long:100 } },
    { key:"refill",  labelEn:"Refill",          sublabelEn:"Maintenance",                 labelEs:"Relleno",          sublabelEs:"Mantenimiento",                 duration:"1h 40min – 2h 30min", prices:{ short:90, medium:95,  long:110 } },
    { key:"newset",  labelEn:"New Set",         sublabelEn:"Full Extensions",             labelEs:"Juego Nuevo",      sublabelEs:"Extensiones Completas",         duration:"1h 40min – 3h",       prices:{ short:110,medium:120, long:130 } },
  ],
  addons: [
    { key:"removal",       labelEn:"Full Removal",  labelEs:"Remoción Completa", sublabelEn:"",           sublabelEs:"",                type:"fixed",    price:30, priceMin:0,  priceMax:0,  noteEn:"",            noteEs:"",            active:true },
    { key:"repair",        labelEn:"Nail Repair",   labelEs:"Reparación de Uña", sublabelEn:"",           sublabelEs:"",                type:"quantity", price:0,  priceMin:5,  priceMax:10, noteEn:"$5–10/nail",  noteEs:"$5–10/uña",   active:true },
    { key:"chrome",        labelEn:"Chrome Effect", labelEs:"Efecto Chrome",     sublabelEn:"full set",   sublabelEs:"juego completo",  type:"range",    price:0,  priceMin:10, priceMax:15, noteEn:"$10–15",      noteEs:"$10–15",      active:true },
    { key:"cateye",        labelEn:"Cat Eye Effect",labelEs:"Efecto Cat Eye",    sublabelEn:"",           sublabelEs:"",                type:"range",    price:0,  priceMin:10, priceMax:15, noteEn:"$10–15",      noteEs:"$10–15",      active:true },
    { key:"french_gel",    labelEn:"French Tip",    labelEs:"French Tip",        sublabelEn:"gel color",  sublabelEs:"gel de color",    type:"fixed",    price:10, priceMin:0,  priceMax:0,  noteEn:"",            noteEs:"",            active:true },
    { key:"french_chrome", labelEn:"French Tip",    labelEs:"French Tip",        sublabelEn:"chrome",     sublabelEs:"chrome",          type:"fixed",    price:15, priceMin:0,  priceMax:0,  noteEn:"",            noteEs:"",            active:true },
    { key:"french_cateye", labelEn:"French Tip",    labelEs:"French Tip",        sublabelEn:"cat eye",    sublabelEs:"cat eye",         type:"fixed",    price:15, priceMin:0,  priceMax:0,  noteEn:"",            noteEs:"",            active:true },
  ],
  design: [
    { key:"simple",   labelEn:"Simple Design",   labelEs:"Diseño Simple",   price:0   },
    { key:"medium",   labelEn:"Medium Design",   labelEs:"Diseño Mediano",  price:2.5 },
    { key:"advanced", labelEn:"Advanced Design", labelEs:"Diseño Avanzado", price:5   },
  ],
  growthFee: 10,
};

// ─── STORAGE KEYS ────────────────────────────────────────────────────────────
const STATS_KEY     = "abella_stats_v1";
const TEMPLATES_KEY = "abella_templates_v1";

// ─── DEFAULT TEMPLATES ────────────────────────────────────────────────────────
const DEFAULT_TEMPLATES = {
  en: {
    header:  "\u2728 ALE ABELLA NAILS \u2014 Price Estimate \u2728",
    footer:  "Prices are estimates. Final quote confirmed at your appointment. \uD83D\uDCAC Reply to this message to book your visit.",
    contact: "",
    signature: "",
    totalEmoji: "\uD83D\uDCB5",
    durationEmoji: "\u23F1\uFE0F",
    addonsEmoji: "\u2795",
  },
  es: {
    header:  "\u2728 ALE ABELLA NAILS \u2014 Cotizaci\u00f3n de Precio \u2728",
    footer:  "Los precios son estimados. El precio final se confirma en tu cita. \uD83D\uDCAC Responde este mensaje para reservar tu visita.",
    contact: "",
    signature: "",
    totalEmoji: "\uD83D\uDCB5",
    durationEmoji: "\u23F1\uFE0F",
    addonsEmoji: "\u2795",
  },
};

// ─── LOAD / SAVE CONFIG ───────────────────────────────────────────────────────
function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
}
function saveConfig(cfg) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); } catch {}
}

// ─── STATS HELPERS ────────────────────────────────────────────────────────────
function loadStats() {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { total: 0, totalAmount: 0, services: {}, addons: {}, langs: { en: 0, es: 0 }, history: [] };
}
function saveStats(s) {
  try { localStorage.setItem(STATS_KEY, JSON.stringify(s)); } catch {}
}
function recordQuote(serviceKey, addonKeys, total, msgLang) {
  const s = loadStats();
  s.total += 1;
  s.totalAmount += total;
  s.services[serviceKey] = (s.services[serviceKey] || 0) + 1;
  addonKeys.forEach(k => { s.addons[k] = (s.addons[k] || 0) + 1; });
  s.langs[msgLang] = (s.langs[msgLang] || 0) + 1;
  s.history.unshift({ date: new Date().toISOString(), service: serviceKey, addons: addonKeys, total, lang: msgLang });
  if (s.history.length > 200) s.history = s.history.slice(0, 200);
  saveStats(s);
  return s;
}

// ─── TEMPLATE HELPERS ─────────────────────────────────────────────────────────
function loadTemplates() {
  try {
    const raw = localStorage.getItem(TEMPLATES_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return JSON.parse(JSON.stringify(DEFAULT_TEMPLATES));
}
function saveTemplates(t) {
  try { localStorage.setItem(TEMPLATES_KEY, JSON.stringify(t)); } catch {}
}

// ─── TRANSLATIONS (UI labels only — prices come from config) ──────────────────
const UI = {
  en: {
    tagline:"Instant Pricing · Premium Experience",
    buildTitle:"Build Your Service", buildSub:"Customize and see transparent pricing instantly.",
    s1:"Service Type", s2:"Nail Length", s3:"Add-Ons", s4:"Design Complexity", s5:"Extra Conditions",
    lengths:[{key:"short",label:"Short",sub:"1–2"},{key:"medium",label:"Medium",sub:"3–4"},{key:"long",label:"Long",sub:"5–6"}],
    designNailsLabel:"Nails with design:", included:"Included", perNail:"/nail",
    over4weeks:"More than 4 weeks since last visit", reconLabel:"Nails needing reconstruction:",
    reconWarn:(n)=>`With ${n} nails to reconstruct, a New Set may be more suitable.`,
    switchNewSet:"Switch to New Set →",
    estimatedTotal:"Estimated Total", totalLabel:"Total",
    viewBreakdown:"View Price Breakdown", hideBreakdown:"Hide Price Breakdown",
    saveQuote:"Save My Quote", quoteSaved:"✓ Saved!",
    disclaimer:"Estimates only. Final price confirmed at consultation.",
    footer:"Ale Abella Nails · Premium Nail Artistry", fromPrice:"from",
    waHeader:"\u2728 ALE ABELLA NAILS \u2014 Price Estimate \u2728",
    waService:"Service", waLength:"Length", waBase:"Base Price",
    waAddons:"\u2795 Add-ons & Extras:", waTotal:"\uD83D\uDCB5 ESTIMATED TOTAL:",
    waDuration:"\u23F1\uFE0F Est. Duration:", waRecon:(n)=>`\u26A0\uFE0F Note: ${n} nails need reconstruction. A New Set may be more suitable.`,
    waFooter:"Prices are estimates. Final quote confirmed at your appointment. \uD83D\uDCAC Reply to this message to book your visit.",
    adminBtn:"Admin", adminTitle:"Admin Panel", adminLogout:"Exit Admin",
    adminSave:"Save Changes", adminReset:"Reset to Defaults", adminExport:"Export Config",
    adminImport:"Import Config", adminPassword:"Password", adminUnlock:"Unlock",
    adminWrongPw:"Incorrect password", adminServices:"Services & Prices",
    adminAddons:"Add-Ons", adminDesign:"Design Pricing", adminGrowth:"Growth Fee (4+ weeks)",
    adminShort:"Short", adminMedium:"Medium", adminLong:"Long",
    adminPriceMin:"Min $", adminPriceMax:"Max $", adminFixedPrice:"Price $",
    adminActive:"Active", adminSaved:"✓ Saved!",
    adminNewAddon:"+ Add Extra", adminDeleteConfirm:"Delete this item?",
    adminNewService:"+ Add Service", adminDuration:"Duration",
    adminLabelEn:"Name (EN)", adminLabelEs:"Name (ES)",
    adminSubEn:"Subtitle (EN)", adminSubEs:"Subtitle (ES)",
    adminStats:"Statistics", adminTemplates:"Templates",
    statQuotes:"Quotes Sent", statTotal:"Total Estimated", statAvg:"Average Quote",
    statTopService:"Top Service", statTopAddon:"Top Add-On", statLangs:"By Language",
    statNoData:"No quotes sent yet. Start using the app to see your stats!",
    statClear:"Clear Statistics",
    statClearConfirm:"Clear all statistics? This cannot be undone.",
    tplHeader:"Message Header", tplFooter:"Message Footer",
    tplContact:"Contact Info (optional)", tplSignature:"Personal Signature (optional)",
    tplTotalEmoji:"Total Emoji", tplDurationEmoji:"Duration Emoji", tplAddonsEmoji:"Add-Ons Emoji",
    tplPreview:"Message Preview", tplSaveTemplates:"Save Templates",
    tplReset:"Reset to Default", tplEnTab:"English Template", tplEsTab:"Spanish Template",
  },
  es: {
    tagline:"Precios Instantáneos · Experiencia Premium",
    buildTitle:"Diseña Tu Servicio", buildSub:"Personaliza y ve el precio al instante.",
    s1:"Tipo de Servicio", s2:"Largo de Uñas", s3:"Extras", s4:"Complejidad del Diseño", s5:"Condiciones Adicionales",
    lengths:[{key:"short",label:"Corta",sub:"1–2"},{key:"medium",label:"Mediana",sub:"3–4"},{key:"long",label:"Larga",sub:"5–6"}],
    designNailsLabel:"Uñas con diseño:", included:"Incluido", perNail:"/uña",
    over4weeks:"Más de 4 semanas desde la última visita", reconLabel:"Uñas que necesitan reconstrucción:",
    reconWarn:(n)=>`Con ${n} uñas para reconstruir, un Juego Nuevo puede ser más adecuado.`,
    switchNewSet:"Cambiar a Juego Nuevo →",
    estimatedTotal:"Total Estimado", totalLabel:"Total",
    viewBreakdown:"Ver Desglose de Precios", hideBreakdown:"Ocultar Desglose",
    saveQuote:"Guardar Cotización", quoteSaved:"✓ ¡Guardada!",
    disclaimer:"Solo estimados. Precio final confirmado en tu cita.",
    footer:"Ale Abella Nails · Arte en Uñas Premium", fromPrice:"desde",
    waHeader:"\u2728 ALE ABELLA NAILS \u2014 Cotización de Precio \u2728",
    waService:"Servicio", waLength:"Largo", waBase:"Precio Base",
    waAddons:"\u2795 Extras:", waTotal:"\uD83D\uDCB5 TOTAL ESTIMADO:",
    waDuration:"\u23F1\uFE0F Duración Est.:", waRecon:(n)=>`\u26A0\uFE0F Nota: ${n} uñas necesitan reconstrucción. Un Juego Nuevo puede ser más adecuado.`,
    waFooter:"Los precios son estimados. El precio final se confirma en tu cita. \uD83D\uDCAC Responde este mensaje para reservar tu visita.",
    adminBtn:"Admin", adminTitle:"Panel de Administración", adminLogout:"Salir",
    adminSave:"Guardar Cambios", adminReset:"Restablecer", adminExport:"Exportar Config",
    adminImport:"Importar Config", adminPassword:"Contraseña", adminUnlock:"Entrar",
    adminWrongPw:"Contraseña incorrecta", adminServices:"Servicios y Precios",
    adminAddons:"Extras", adminDesign:"Precios de Diseño", adminGrowth:"Cargo por Crecimiento (4+ semanas)",
    adminShort:"Corta", adminMedium:"Mediana", adminLong:"Larga",
    adminPriceMin:"Mín $", adminPriceMax:"Máx $", adminFixedPrice:"Precio $",
    adminActive:"Activo", adminSaved:"✓ ¡Guardado!",
    adminNewAddon:"+ Agregar Extra", adminDeleteConfirm:"¿Eliminar este elemento?",
    adminNewService:"+ Agregar Servicio", adminDuration:"Duración",
    adminLabelEn:"Nombre (EN)", adminLabelEs:"Nombre (ES)",
    adminSubEn:"Subtítulo (EN)", adminSubEs:"Subtítulo (ES)",
    adminStats:"Estadísticas", adminTemplates:"Plantillas",
    statQuotes:"Cotizaciones Enviadas", statTotal:"Total Estimado Acumulado", statAvg:"Cotización Promedio",
    statTopService:"Servicio Más Cotizado", statTopAddon:"Extra Más Solicitado", statLangs:"Por Idioma",
    statNoData:"Aún no hay cotizaciones. ¡Empieza a usar la app para ver tus estadísticas!",
    statClear:"Borrar Estadísticas",
    statClearConfirm:"¿Borrar todas las estadísticas? Esta acción no se puede deshacer.",
    tplHeader:"Encabezado del Mensaje", tplFooter:"Pie del Mensaje",
    tplContact:"Info de Contacto (opcional)", tplSignature:"Firma Personal (opcional)",
    tplTotalEmoji:"Emoji de Total", tplDurationEmoji:"Emoji de Duración", tplAddonsEmoji:"Emoji de Extras",
    tplPreview:"Vista Previa del Mensaje", tplSaveTemplates:"Guardar Plantillas",
    tplReset:"Restablecer", tplEnTab:"Plantilla en Inglés", tplEsTab:"Plantilla en Español",
  },
};

// ─── HOOKS ────────────────────────────────────────────────────────────────────
function useIsMobile() {
  const [m, setM] = useState(()=>window.innerWidth<=820);
  useEffect(()=>{ const h=()=>setM(window.innerWidth<=820); window.addEventListener("resize",h); return()=>window.removeEventListener("resize",h); },[]);
  return m;
}

// ─── ANIMATED PRICE ───────────────────────────────────────────────────────────
function AnimatedPrice({ value }) {
  const [display,setDisplay]=useState(value), [flash,setFlash]=useState(false);
  const prev=useRef(value), raf=useRef(null);
  useEffect(()=>{
    if(prev.current===value) return;
    setFlash(true);
    const s=prev.current,e=value,dur=380,t0=performance.now();
    const go=(now)=>{ const t=Math.min((now-t0)/dur,1),ea=t<.5?2*t*t:-1+(4-2*t)*t; setDisplay(Math.round(s+(e-s)*ea)); if(t<1){raf.current=requestAnimationFrame(go);}else{setDisplay(e);prev.current=e;} };
    raf.current=requestAnimationFrame(go);
    const timer=setTimeout(()=>setFlash(false),500);
    return()=>{ cancelAnimationFrame(raf.current); clearTimeout(timer); };
  },[value]);
  return <span style={{display:"inline-block",transition:"color 0.3s",color:flash?"#e8c47a":"inherit"}}>${display}</span>;
}

// ─── STEPPER ─────────────────────────────────────────────────────────────────
function Stepper({value,onChange,min=0,max=20}) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:12}}>
      <button onClick={()=>onChange(Math.max(min,value-1))} style={S.stepBtn}>−</button>
      <span style={{minWidth:28,textAlign:"center",fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:"#3d2b1f",fontWeight:600}}>{value}</span>
      <button onClick={()=>onChange(Math.min(max,value+1))} style={S.stepBtn}>+</button>
    </div>
  );
}

// ─── SECTION ─────────────────────────────────────────────────────────────────
function Section({number,title,children}) {
  return (
    <div style={S.section}>
      <div style={S.sectionHead}><span style={S.sectionNum}>{number}</span><h3 style={S.sectionTitle}>{title}</h3></div>
      {children}
    </div>
  );
}

// ─── LANG SELECTOR ───────────────────────────────────────────────────────────
function LangToggle({lang,setLang}) {
  const [open,setOpen]=useState(false); const ref=useRef(null);
  const opts=[{value:"en",flag:"🇺🇸",label:"English"},{value:"es",flag:"🇪🇸",label:"Español"}];
  const cur=opts.find(o=>o.value===lang);
  useEffect(()=>{ const h=(e)=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false);}; document.addEventListener("mousedown",h); document.addEventListener("touchstart",h); return()=>{document.removeEventListener("mousedown",h);document.removeEventListener("touchstart",h);}; },[]);
  return (
    <div ref={ref} style={{position:"relative",display:"inline-block",marginBottom:16}}>
      <button onClick={()=>setOpen(p=>!p)} style={S.langSelector}>
        <span style={{fontSize:16}}>{cur.flag}</span>
        <span style={{fontSize:12,fontWeight:500,letterSpacing:"0.08em",color:"#3d2b1f"}}>{cur.label}</span>
        <span style={{display:"inline-block",fontSize:9,color:"#c9a96e",marginLeft:2,transform:open?"rotate(180deg)":"rotate(0deg)",transition:"transform 0.25s"}}>▼</span>
      </button>
      {open&&(
        <div style={S.langDropdown}>
          {opts.map(o=>(
            <button key={o.value} onClick={()=>{setLang(o.value);setOpen(false);}} style={{...S.langOption,...(lang===o.value?S.langOptionOn:{})}}>
              <span style={{fontSize:15}}>{o.flag}</span>
              <span style={{fontSize:13,fontWeight:lang===o.value?600:400}}>{o.label}</span>
              {lang===o.value&&<span style={{marginLeft:"auto",color:"#c9a96e",fontSize:12}}>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── WHATSAPP ICON ───────────────────────────────────────────────────────────
function WhatsAppIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="white" style={{marginRight:8,flexShrink:0}}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>;
}

// ─── ADMIN INPUT ─────────────────────────────────────────────────────────────
function AInput({label,value,onChange,type="text",min,step}) {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:4,flex:1}}>
      <label style={{fontSize:11,color:"#9e8c82",letterSpacing:"0.06em",textTransform:"uppercase"}}>{label}</label>
      <input type={type} value={value} min={min} step={step} onChange={e=>onChange(type==="number"?parseFloat(e.target.value)||0:e.target.value)} style={S.adminInput}/>
    </div>
  );
}

// ─── COPY BUTTON (with visual feedback) ──────────────────────────────────────
function CopyButton({ text, lang }) {
  const [state, setState] = useState("idle"); // idle | copied | error

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        setState("copied");
      } else {
        // Fallback for older Safari / non-HTTPS
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity  = "0";
        document.body.appendChild(ta);
        ta.focus(); ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        setState("copied");
      }
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 2500);
  };

  const bg    = state === "copied" ? "#27ae60" : state === "error" ? "#c0392b" : "#c9a96e";
  const label = state === "copied"
    ? (lang === "en" ? "✓ Copied!" : "✓ ¡Copiado!")
    : state === "error"
    ? (lang === "en" ? "Select & copy manually" : "Selecciona y copia manualmente")
    : (lang === "en" ? "Copy to Clipboard" : "Copiar al portapapeles");

  return (
    <button onClick={handleCopy}
      style={{ width:"100%", padding:"11px", marginTop:12, borderRadius:10, border:"none",
               background:bg, color:"#fff", fontSize:13, fontWeight:600, cursor:"pointer",
               fontFamily:"'Jost',sans-serif", transition:"background 0.25s", letterSpacing:"0.04em" }}>
      {label}
    </button>
  );
}

// ─── STAT CARD ───────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{ background:"#fff", borderRadius:14, padding:"16px 18px", border:"1px solid #ede5dc", flex:1, minWidth:130 }}>
      <div style={{ fontSize:11, color:"#9e8c82", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:6 }}>{label}</div>
      <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:28, fontWeight:600, color: accent||"#2a1f16", lineHeight:1 }}>{value}</div>
      {sub && <div style={{ fontSize:12, color:"#9e8c82", marginTop:4 }}>{sub}</div>}
    </div>
  );
}

// ─── STATS PANEL TAB ─────────────────────────────────────────────────────────
function StatsTab({ lang, config }) {
  const t  = UI[lang];
  const [stats, setStats] = useState(()=>loadStats());

  const refresh = () => setStats(loadStats());

  const topService = Object.entries(stats.services).sort((a,b)=>b[1]-a[1])[0];
  const topAddon   = Object.entries(stats.addons).sort((a,b)=>b[1]-a[1])[0];
  const avg        = stats.total > 0 ? Math.round(stats.totalAmount / stats.total) : 0;

  const getServiceLabel = (key) => {
    const svc = config.services.find(s => s.key === key);
    return svc ? (lang === "en" ? svc.labelEn : svc.labelEs) : key;
  };
  const getAddonLabel = (key) => {
    const a = config.addons.find(a => a.key === key);
    return a ? (lang === "en" ? a.labelEn : a.labelEs) : key;
  };

  const handleClear = () => {
    if (!window.confirm(t.statClearConfirm)) return;
    const empty = { total:0, totalAmount:0, services:{}, addons:{}, langs:{en:0,es:0}, history:[] };
    saveStats(empty);
    setStats(empty);
  };

  // Service distribution bar
  const svcTotal = Object.values(stats.services).reduce((a,b)=>a+b,0) || 1;
  const colors   = ["#c9a96e","#a07850","#d4b896","#7a6040","#e8d0b0"];

  if (stats.total === 0) {
    return (
      <div style={{ textAlign:"center", padding:"40px 20px" }}>
        <div style={{ fontSize:40, marginBottom:16 }}>📊</div>
        <p style={{ color:"#9e8c82", fontSize:14, lineHeight:1.6 }}>{t.statNoData}</p>
      </div>
    );
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      {/* KPI row */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
        <StatCard label={t.statQuotes}  value={stats.total} accent="#c9a96e"/>
        <StatCard label={t.statTotal}   value={"$"+stats.totalAmount.toLocaleString()}/>
        <StatCard label={t.statAvg}     value={"$"+avg}/>
      </div>

      {/* Top service & addon */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
        {topService && (
          <StatCard label={t.statTopService} value={getServiceLabel(topService[0])} sub={topService[1]+" quotes"} accent="#c9a96e"/>
        )}
        {topAddon && (
          <StatCard label={t.statTopAddon} value={getAddonLabel(topAddon[0])} sub={topAddon[1]+" quotes"}/>
        )}
      </div>

      {/* Service distribution */}
      {Object.keys(stats.services).length > 0 && (
        <div style={{ background:"#fff", borderRadius:14, padding:"16px 18px", border:"1px solid #ede5dc" }}>
          <div style={{ fontSize:11, color:"#9e8c82", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:12 }}>
            {lang==="en"?"Service Distribution":"Distribución de Servicios"}
          </div>
          {Object.entries(stats.services).sort((a,b)=>b[1]-a[1]).map(([key, count], i) => {
            const pct = Math.round((count / svcTotal) * 100);
            return (
              <div key={key} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, color:"#3d2b1f", marginBottom:4 }}>
                  <span>{getServiceLabel(key)}</span>
                  <span style={{ color:"#9e8c82" }}>{count} ({pct}%)</span>
                </div>
                <div style={{ height:8, borderRadius:4, background:"#f0e8e0", overflow:"hidden" }}>
                  <div style={{ height:"100%", width:pct+"%", background:colors[i%colors.length], borderRadius:4, transition:"width 0.6s ease" }}/>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Language split */}
      <div style={{ background:"#fff", borderRadius:14, padding:"16px 18px", border:"1px solid #ede5dc" }}>
        <div style={{ fontSize:11, color:"#9e8c82", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:12 }}>{t.statLangs}</div>
        <div style={{ display:"flex", gap:16 }}>
          {[["en","🇺🇸 English"],["es","🇪🇸 Español"]].map(([l, label]) => (
            <div key={l} style={{ flex:1, textAlign:"center", padding:"10px", background:"#faf7f4", borderRadius:10 }}>
              <div style={{ fontSize:20, marginBottom:4 }}>{label.split(" ")[0]}</div>
              <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:22, fontWeight:600, color:"#c9a96e" }}>{stats.langs[l]||0}</div>
              <div style={{ fontSize:11, color:"#9e8c82" }}>{label.split(" ")[1]}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent history */}
      {stats.history.length > 0 && (
        <div style={{ background:"#fff", borderRadius:14, padding:"16px 18px", border:"1px solid #ede5dc" }}>
          <div style={{ fontSize:11, color:"#9e8c82", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:12 }}>
            {lang==="en"?"Recent Quotes":"Cotizaciones Recientes"}
          </div>
          {stats.history.slice(0,8).map((q,i) => (
            <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom: i<7?"1px solid #f5efea":"none" }}>
              <div>
                <div style={{ fontSize:13, color:"#3d2b1f", fontWeight:500 }}>{getServiceLabel(q.service)}</div>
                <div style={{ fontSize:11, color:"#9e8c82" }}>{new Date(q.date).toLocaleDateString(lang==="en"?"en-US":"es-ES",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})}</div>
              </div>
              <span style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:18, color:"#c9a96e", fontWeight:600 }}>${q.total}</span>
            </div>
          ))}
        </div>
      )}

      {/* Clear button */}
      <button onClick={handleClear} style={{ padding:"10px", borderRadius:10, border:"1px solid #f0c0c0", background:"transparent", color:"#c0392b", fontSize:12, cursor:"pointer", fontFamily:"'Jost',sans-serif" }}>
        {t.statClear}
      </button>
    </div>
  );
}

// ─── TEMPLATES TAB ────────────────────────────────────────────────────────────
function TemplatesTab({ lang, templates, setTemplates }) {
  const t   = UI[lang];
  const [local, setLocal]   = useState(()=>JSON.parse(JSON.stringify(templates)));
  const [tplLang, setTplLang] = useState("en");
  const [saved, setSaved]   = useState(false);

  const upd = (field, val) => {
    setLocal(p => ({ ...p, [tplLang]: { ...p[tplLang], [field]: val } }));
  };

  const handleSave = () => {
    setTemplates(local);
    saveTemplates(local);
    setSaved(true);
    setTimeout(()=>setSaved(false),2000);
  };

  const handleReset = () => {
    if(!window.confirm(lang==="en"?"Reset templates to default?":"¿Restablecer plantillas por defecto?")) return;
    const def = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES));
    setLocal(def); setTemplates(def); saveTemplates(def);
  };

  const tl = local[tplLang];

  // Build live preview
  const previewLines = [
    tl.header, "",
    `\u2022 ${tplLang==="en"?"Service":"Servicio"}: ${tplLang==="en"?"New Set":"Juego Nuevo"}`,
    `\u2022 ${tplLang==="en"?"Length":"Largo"}: ${tplLang==="en"?"Medium (3-4)":"Mediana (3-4)"}`,
    `\u2022 ${tplLang==="en"?"Base Price":"Precio Base"}: $120`,
    "", tl.addonsEmoji+" "+(tplLang==="en"?"Add-ons & Extras:":"Extras:"),
    `\u2022 ${tplLang==="en"?"Full Removal":"Remoción Completa"}: $30`,
    "", tl.totalEmoji+" "+(tplLang==="en"?"ESTIMATED TOTAL:":"TOTAL ESTIMADO:")+" $150",
    tl.durationEmoji+" "+(tplLang==="en"?"Est. Duration:":"Duración Est.")+" 1h 40min – 3h",
    "", tl.footer,
    ...(tl.contact ? ["", tl.contact] : []),
    ...(tl.signature ? ["", tl.signature] : []),
  ];

  const EMOJIS = ["💵","💰","💳","✨","🌟","💎","👑","💅","🎀","🌸","📋","🧾"];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      {/* Lang picker for templates */}
      <div style={{ display:"flex", gap:8 }}>
        {["en","es"].map(l=>(
          <button key={l} onClick={()=>setTplLang(l)}
            style={{ flex:1, padding:"9px", borderRadius:10, border:"1.5px solid "+(tplLang===l?"#c9a96e":"#e0ceba"),
                     background:tplLang===l?"#fff9f2":"transparent", color:tplLang===l?"#c9a96e":"#7a6560",
                     fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Jost',sans-serif" }}>
            {l==="en"?"🇺🇸 "+t.tplEnTab:"🇪🇸 "+t.tplEsTab}
          </button>
        ))}
      </div>

      {/* Fields */}
      <div style={S.adminCard}>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
            <label style={{ fontSize:11, color:"#9e8c82", letterSpacing:"0.06em", textTransform:"uppercase" }}>{t.tplHeader}</label>
            <input value={tl.header} onChange={e=>upd("header",e.target.value)} style={S.adminInput}/>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
            <label style={{ fontSize:11, color:"#9e8c82", letterSpacing:"0.06em", textTransform:"uppercase" }}>{t.tplFooter}</label>
            <textarea value={tl.footer} onChange={e=>upd("footer",e.target.value)} rows={3}
              style={{ ...S.adminInput, resize:"vertical", lineHeight:1.5 }}/>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
            <label style={{ fontSize:11, color:"#9e8c82", letterSpacing:"0.06em", textTransform:"uppercase" }}>{t.tplContact}</label>
            <input value={tl.contact} onChange={e=>upd("contact",e.target.value)} placeholder={lang==="en"?"e.g. 📍 Miami, FL | 📸 @abella.nails":"ej. 📍 Miami, FL | 📸 @abella.nails"} style={S.adminInput}/>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
            <label style={{ fontSize:11, color:"#9e8c82", letterSpacing:"0.06em", textTransform:"uppercase" }}>{t.tplSignature}</label>
            <input value={tl.signature} onChange={e=>upd("signature",e.target.value)} placeholder={lang==="en"?"e.g. With love, Ale 💅":"ej. Con amor, Ale 💅"} style={S.adminInput}/>
          </div>
          {/* Emoji pickers */}
          <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            {[["totalEmoji",t.tplTotalEmoji],["durationEmoji",t.tplDurationEmoji],["addonsEmoji",t.tplAddonsEmoji]].map(([field,label])=>(
              <div key={field} style={{ display:"flex", flexDirection:"column", gap:6, flex:1, minWidth:100 }}>
                <label style={{ fontSize:11, color:"#9e8c82", letterSpacing:"0.06em", textTransform:"uppercase" }}>{label}</label>
                <div style={{ display:"flex", flexWrap:"wrap", gap:4 }}>
                  {EMOJIS.map(em=>(
                    <button key={em} onClick={()=>upd(field,em)}
                      style={{ fontSize:18, padding:"4px 6px", borderRadius:6, border:"1.5px solid "+(tl[field]===em?"#c9a96e":"#ede5dc"),
                               background:tl[field]===em?"#fff9f2":"transparent", cursor:"pointer" }}>
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live preview */}
      <div style={{ background:"#fff", borderRadius:14, padding:"16px 18px", border:"1px solid #ede5dc" }}>
        <div style={{ fontSize:11, color:"#9e8c82", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:10 }}>{t.tplPreview}</div>
        <pre style={{ fontSize:12, color:"#3d2b1f", whiteSpace:"pre-wrap", fontFamily:"monospace", lineHeight:1.6, background:"#faf7f4", padding:"12px", borderRadius:8, margin:0 }}>
          {previewLines.join("\n")}
        </pre>
      </div>

      {/* Save / Reset */}
      <div style={{ display:"flex", gap:8 }}>
        <button onClick={handleSave} style={{ ...S.adminActBtn, flex:1, justifyContent:"center", background:saved?"#27ae60":"#c9a96e", color:"#fff", border:"none", textAlign:"center" }}>
          {saved ? "✓ "+t.adminSaved : t.tplSaveTemplates}
        </button>
        <button onClick={handleReset} style={{ ...S.adminActBtn, color:"#c0392b", borderColor:"#f0c0c0" }}>{t.tplReset}</button>
      </div>
    </div>
  );
}

// ─── ADMIN PANEL ─────────────────────────────────────────────────────────────
function AdminPanel({config,setConfig,lang,templates,setTemplates,onClose}) {
  const t   = UI[lang];
  const [local,setLocal]     = useState(()=>JSON.parse(JSON.stringify(config)));
  const [saved,setSaved]     = useState(false);
  const [tab,setTab]         = useState("services"); // services | addons | design | stats | templates
  const fileRef              = useRef(null);

  const persist = (next) => { setLocal(next); };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = () => {
    setConfig(local);
    saveConfig(local);
    setSaved(true);
    setTimeout(()=>setSaved(false),2000);
  };

  // ── Reset ─────────────────────────────────────────────────────────────────
  const handleReset = () => {
    if(!window.confirm(lang==="en"?"Reset all prices to defaults?":"¿Restablecer todos los precios?")) return;
    const def = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    setLocal(def); setConfig(def); saveConfig(def);
  };

  // ── Export — data URI works in iframes and iOS Safari ───────────────────
  const [showExportModal,setShowExportModal] = useState(false);
  const exportJson = JSON.stringify(local,null,2);

  const handleExport = () => {
    // When deployed as a standalone app (not inside an iframe/sandbox),
    // the Blob download works natively. Inside Claude's preview it is blocked,
    // so we always also show the copy-modal as a reliable universal fallback.
    try {
      const blob = new Blob([exportJson], { type: "application/json" });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = "abella_config.json";
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1000);
    } catch(_) {}
    // Always open the copy-modal — the only method that works in every environment
    setShowExportModal(true);
  };

  // ── Import ────────────────────────────────────────────────────────────────
  const [importError,setImportError] = useState("");
  const [importOk,setImportOk]       = useState(false);

  const handleImport = (e) => {
    const file = e.target.files[0];
    if(!file) return;
    setImportError(""); setImportOk(false);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if(!parsed.services || !parsed.addons) throw new Error("Invalid structure");
        setLocal(parsed); setConfig(parsed); saveConfig(parsed);
        setImportOk(true);
        setTimeout(()=>setImportOk(false),3000);
      } catch(err) {
        setImportError(lang==="en"?"Invalid config file. Please check the file and try again.":"Archivo inválido. Verifica el archivo e intenta de nuevo.");
        setTimeout(()=>setImportError(""),4000);
      }
    };
    reader.onerror = () => setImportError("File read error");
    reader.readAsText(file);
    e.target.value="";
  };

  // ── Service helpers ───────────────────────────────────────────────────────
  const updateService=(idx,field,val)=>{
    const next=JSON.parse(JSON.stringify(local));
    if(field.startsWith("prices.")){
      const len=field.split(".")[1];
      next.services[idx].prices[len]=parseFloat(val)||0;
    } else { next.services[idx][field]=val; }
    persist(next);
  };
  const addService=()=>{
    const next=JSON.parse(JSON.stringify(local));
    next.services.push({key:"new_"+Date.now(),labelEn:"New Service",sublabelEn:"",labelEs:"Nuevo Servicio",sublabelEs:"",duration:"1h – 2h",prices:{short:100,medium:110,long:120}});
    persist(next);
  };
  const removeService=(idx)=>{ if(!window.confirm(t.adminDeleteConfirm)) return; const next=JSON.parse(JSON.stringify(local)); next.services.splice(idx,1); persist(next); };

  // ── Addon helpers ─────────────────────────────────────────────────────────
  const updateAddon=(idx,field,val)=>{ const next=JSON.parse(JSON.stringify(local)); next.addons[idx][field]=val; persist(next); };
  const addAddon=()=>{
    const next=JSON.parse(JSON.stringify(local));
    next.addons.push({key:"addon_"+Date.now(),labelEn:"New Extra",labelEs:"Extra Nuevo",sublabelEn:"",sublabelEs:"",type:"fixed",price:10,priceMin:0,priceMax:0,noteEn:"",noteEs:"",active:true});
    persist(next);
  };
  const removeAddon=(idx)=>{ if(!window.confirm(t.adminDeleteConfirm)) return; const next=JSON.parse(JSON.stringify(local)); next.addons.splice(idx,1); persist(next); };

  // ── Design helpers ────────────────────────────────────────────────────────
  const updateDesign=(idx,field,val)=>{ const next=JSON.parse(JSON.stringify(local)); next.design[idx][field]=field==="price"?parseFloat(val)||0:val; persist(next); };

  const tabs=["services","addons","design","stats","templates"];

  return (
    <div style={S.adminOverlay}>
      <div style={S.adminPanel}>
        {/* Header */}
        <div style={S.adminHeader}>
          <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:600,color:"#2a1f16"}}>{t.adminTitle}</span>
          <button onClick={onClose} style={S.adminCloseBtn}>✕</button>
        </div>

        {/* Action bar */}
        <div style={S.adminActionBar}>
          <button onClick={handleSave} style={{...S.adminActBtn,background:saved?"#5a9a6a":"#c9a96e",color:"#fff",transition:"background 0.3s"}}>
            {saved ? "✓ " + t.adminSaved : t.adminSave}
          </button>
          <button onClick={handleExport} style={S.adminActBtn}>{t.adminExport}</button>
          {/* Import: visible label wrapping hidden input — works in all environments */}
          <label style={{...S.adminActBtn,cursor:"pointer",display:"inline-flex",alignItems:"center",color:importOk?"#27ae60":importError?"#c0392b":"#3d2b1f",borderColor:importOk?"#a8e6c0":importError?"#f0c0c0":"#e0ceba"}}>
            {importOk ? "✓ " + t.adminSaved : t.adminImport}
            <input type="file" accept=".json" style={{display:"none"}} onChange={handleImport}/>
          </label>
          <button onClick={handleReset} style={{...S.adminActBtn,color:"#c0392b",borderColor:"#f0c0c0"}}>{t.adminReset}</button>
        </div>
        {importError && <div style={{padding:"8px 24px",fontSize:12,color:"#c0392b",background:"#fff5f5"}}>{importError}</div>}

        {/* Export modal */}
        {showExportModal && (
          <div style={{position:"fixed",inset:0,background:"rgba(42,31,22,0.6)",zIndex:600,display:"flex",alignItems:"center",justifyContent:"center",padding:"20px"}}>
            <div style={{background:"#fff",borderRadius:18,padding:"24px",width:"100%",maxWidth:500,boxShadow:"0 20px 60px rgba(42,31,22,0.3)"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:18,color:"#2a1f16",fontWeight:600}}>
                  {lang==="en"?"Your Configuration":"Tu Configuración"}
                </span>
                <button onClick={()=>setShowExportModal(false)} style={S.adminCloseBtn}>✕</button>
              </div>
              <p style={{fontSize:12,color:"#7a6560",marginBottom:10}}>
                {lang==="en"
                  ? "Copy this text and save it as abella_config.json to back up your settings."
                  : "Copia este texto y guárdalo como abella_config.json para respaldar tu configuración."}
              </p>
              <textarea
                readOnly
                value={exportJson}
                style={{width:"100%",height:180,padding:"10px",borderRadius:10,border:"1.5px solid #e0ceba",fontSize:11,fontFamily:"monospace",background:"#faf7f4",color:"#3d2b1f",resize:"none"}}
                onFocus={e=>e.target.select()}
              />
              <CopyButton text={exportJson} lang={lang}/>
              <button onClick={()=>setShowExportModal(false)} style={{...S.adminActBtn,width:"100%",marginTop:8,justifyContent:"center",textAlign:"center"}}>
                {lang==="en"?"Close":"Cerrar"}
              </button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div style={S.adminTabs}>
          {tabs.map(tb=>(
            <button key={tb} onClick={()=>setTab(tb)} style={{...S.adminTab,...(tab===tb?S.adminTabOn:{})}}>
              {tb==="services"?t.adminServices:tb==="addons"?t.adminAddons:tb==="design"?t.adminDesign:tb==="stats"?t.adminStats:t.adminTemplates}
            </button>
          ))}
        </div>

        <div style={S.adminBody}>

          {/* ── SERVICES ── */}
          {tab==="services" && (
            <div style={{display:"flex",flexDirection:"column",gap:16}}>
              {local.services.map((svc,idx)=>(
                <div key={svc.key} style={S.adminCard}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                    <span style={S.adminCardTitle}>{svc.labelEn}</span>
                    <button onClick={()=>removeService(idx)} style={S.adminDeleteBtn}>✕</button>
                  </div>
                  <div style={S.adminRow}>
                    <AInput label={t.adminLabelEn}  value={svc.labelEn}    onChange={v=>updateService(idx,"labelEn",v)}/>
                    <AInput label={t.adminLabelEs}  value={svc.labelEs}    onChange={v=>updateService(idx,"labelEs",v)}/>
                  </div>
                  <div style={S.adminRow}>
                    <AInput label={t.adminSubEn}    value={svc.sublabelEn} onChange={v=>updateService(idx,"sublabelEn",v)}/>
                    <AInput label={t.adminSubEs}    value={svc.sublabelEs} onChange={v=>updateService(idx,"sublabelEs",v)}/>
                  </div>
                  <div style={S.adminRow}>
                    <AInput label={t.adminDuration} value={svc.duration}   onChange={v=>updateService(idx,"duration",v)}/>
                  </div>
                  <div style={{...S.adminRow,marginTop:8}}>
                    <div style={S.adminPriceBox}>
                      <span style={S.adminPriceLabel}>{t.adminShort}</span>
                      <input type="number" min="0" value={svc.prices.short}  onChange={e=>updateService(idx,"prices.short",e.target.value)}  style={S.adminPriceInput}/>
                    </div>
                    <div style={S.adminPriceBox}>
                      <span style={S.adminPriceLabel}>{t.adminMedium}</span>
                      <input type="number" min="0" value={svc.prices.medium} onChange={e=>updateService(idx,"prices.medium",e.target.value)} style={S.adminPriceInput}/>
                    </div>
                    <div style={S.adminPriceBox}>
                      <span style={S.adminPriceLabel}>{t.adminLong}</span>
                      <input type="number" min="0" value={svc.prices.long}   onChange={e=>updateService(idx,"prices.long",e.target.value)}   style={S.adminPriceInput}/>
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={addService} style={S.adminAddBtn}>{t.adminNewService}</button>
            </div>
          )}

          {/* ── ADDONS ── */}
          {tab==="addons" && (
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              {/* Growth fee */}
              <div style={S.adminCard}>
                <div style={S.adminRow}>
                  <AInput label={t.adminGrowth} type="number" min="0" value={local.growthFee} onChange={v=>{const next=JSON.parse(JSON.stringify(local));next.growthFee=v;persist(next);}}/>
                </div>
              </div>

              {local.addons.map((a,idx)=>(
                <div key={a.key} style={{...S.adminCard,...(!a.active?{opacity:0.55}:{})}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                    <span style={S.adminCardTitle}>{a.labelEn}{a.sublabelEn?` (${a.sublabelEn})`:""}</span>
                    <div style={{display:"flex",gap:8,alignItems:"center"}}>
                      {/* Active toggle */}
                      <label style={{display:"flex",alignItems:"center",gap:6,cursor:"pointer",fontSize:12,color:"#7a6560"}}>
                        <span>{t.adminActive}</span>
                        <div onClick={()=>updateAddon(idx,"active",!a.active)} style={{...S.toggle,...(a.active?S.toggleOn:{})}}>
                          <div style={{...S.toggleThumb,...(a.active?S.toggleThumbOn:{})}}/>
                        </div>
                      </label>
                      <button onClick={()=>removeAddon(idx)} style={S.adminDeleteBtn}>✕</button>
                    </div>
                  </div>
                  <div style={S.adminRow}>
                    <AInput label={t.adminLabelEn}  value={a.labelEn}    onChange={v=>updateAddon(idx,"labelEn",v)}/>
                    <AInput label={t.adminLabelEs}  value={a.labelEs}    onChange={v=>updateAddon(idx,"labelEs",v)}/>
                  </div>
                  <div style={S.adminRow}>
                    <AInput label={t.adminSubEn}    value={a.sublabelEn} onChange={v=>updateAddon(idx,"sublabelEn",v)}/>
                    <AInput label={t.adminSubEs}    value={a.sublabelEs} onChange={v=>updateAddon(idx,"sublabelEs",v)}/>
                  </div>
                  <div style={{...S.adminRow,marginTop:6}}>
                    {/* Type selector */}
                    <div style={{display:"flex",flexDirection:"column",gap:4,flex:1}}>
                      <label style={{fontSize:11,color:"#9e8c82",letterSpacing:"0.06em",textTransform:"uppercase"}}>Type</label>
                      <select value={a.type} onChange={e=>updateAddon(idx,"type",e.target.value)} style={S.adminSelect}>
                        <option value="fixed">Fixed price</option>
                        <option value="range">Range (min/max)</option>
                        <option value="quantity">Quantity × price</option>
                      </select>
                    </div>
                    {a.type==="fixed"    && <AInput label={t.adminFixedPrice} type="number" min="0" value={a.price}    onChange={v=>updateAddon(idx,"price",v)}/>}
                    {a.type==="range"    && <AInput label={t.adminPriceMin}   type="number" min="0" value={a.priceMin} onChange={v=>updateAddon(idx,"priceMin",v)}/>}
                    {a.type==="range"    && <AInput label={t.adminPriceMax}   type="number" min="0" value={a.priceMax} onChange={v=>updateAddon(idx,"priceMax",v)}/>}
                    {a.type==="quantity" && <AInput label={t.adminPriceMin}   type="number" min="0" value={a.priceMin} onChange={v=>updateAddon(idx,"priceMin",v)}/>}
                  </div>
                </div>
              ))}
              <button onClick={addAddon} style={S.adminAddBtn}>{t.adminNewAddon}</button>
            </div>
          )}

          {/* ── DESIGN ── */}
          {tab==="design" && (
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              {local.design.map((d,idx)=>(
                <div key={d.key} style={S.adminCard}>
                  <div style={S.adminRow}>
                    <AInput label={t.adminLabelEn} value={d.labelEn} onChange={v=>updateDesign(idx,"labelEn",v)}/>
                    <AInput label={t.adminLabelEs} value={d.labelEs} onChange={v=>updateDesign(idx,"labelEs",v)}/>
                    <AInput label={d.key==="simple"?"Price (0 = included)":"$/nail"} type="number" min="0" step="0.5" value={d.price} onChange={v=>updateDesign(idx,"price",v)}/>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── STATS ── */}
          {tab==="stats" && <StatsTab lang={lang} config={config}/>}

          {/* ── TEMPLATES ── */}
          {tab==="templates" && <TemplatesTab lang={lang} templates={templates} setTemplates={setTemplates}/>}
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN LOGIN ──────────────────────────────────────────────────────────────
function AdminLogin({lang,onSuccess,onClose}) {
  const t=UI[lang];
  const [pw,setPw]=useState(""), [err,setErr]=useState(false);
  const submit=()=>{ if(pw===ADMIN_PASSWORD){onSuccess();}else{setErr(true);setPw("");} };
  return (
    <div style={S.adminOverlay}>
      <div style={{...S.adminPanel,maxWidth:340,padding:32}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
          <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:"#2a1f16"}}>🔒 {t.adminTitle}</span>
          <button onClick={onClose} style={S.adminCloseBtn}>✕</button>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <input type="password" placeholder={t.adminPassword} value={pw}
            onChange={e=>{setPw(e.target.value);setErr(false);}}
            onKeyDown={e=>e.key==="Enter"&&submit()}
            style={{...S.adminInput,fontSize:16,padding:"12px 14px"}}/>
          {err&&<span style={{fontSize:12,color:"#c0392b"}}>{t.adminWrongPw}</span>}
          <button onClick={submit} style={{...S.adminActBtn,background:"#c9a96e",color:"#fff",padding:"12px"}}>{t.adminUnlock}</button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function NailStudioCalculator() {
  const isMobile = useIsMobile();
  const [lang,setLang]           = useState("en");
  const [config,setConfig]       = useState(()=>loadConfig());
  const [service,setService]     = useState(()=>loadConfig().services[0]?.key||"overlay");
  const [length,setLength]       = useState("short");
  const [addons,setAddons]       = useState({});
  const [addonRanges,setRanges]  = useState({});
  const [repairQty,setRepairQty] = useState(1);
  const [designType,setDesignT]  = useState("simple");
  const [designNails,setDesignN] = useState(5);
  const [over4weeks,setOver4]    = useState(false);
  const [recon,setRecon]         = useState(0);
  const [showBreak,setShowBreak] = useState(false);
  const [saved,setSaved]         = useState(false);
  const [showLogin,setShowLogin]       = useState(false);
  const [showAdmin,setShowAdmin]       = useState(false);
  const [templates,setTemplates]       = useState(()=>loadTemplates());

  const t   = UI[lang];
  const svcData = config.services.find(s=>s.key===service) || config.services[0];

  // ── Pricing ───────────────────────────────────────────────────────────────
  const basePrice  = svcData?.prices[length] || 0;
  const activeAddons = config.addons.filter(a=>a.active!==false);

  const addonTotal = activeAddons.reduce((sum,a)=>{
    if(!addons[a.key]) return sum;
    if(a.type==="fixed")    return sum+a.price;
    if(a.type==="quantity") return sum+a.priceMin*repairQty;
    if(a.type==="range")    return sum+(addonRanges[a.key]==="max"?a.priceMax:a.priceMin);
    return sum;
  },0);

  const designCfg  = config.design.find(d=>d.key===designType)||config.design[0];
  const designPrice= designType!=="simple"?(designCfg?.price||0)*designNails:0;
  const growthFee  = over4weeks?config.growthFee:0;
  const total      = basePrice+addonTotal+designPrice+growthFee;

  const svcLabel   = lang==="en"?svcData?.labelEn:svcData?.labelEs;
  const lenObj     = t.lengths.find(l=>l.key===length);

  const breakdown=[
    {label:`${svcLabel} · ${lenObj?.label}`, amount:basePrice},
    ...activeAddons.filter(a=>addons[a.key]).map(a=>{
      const lbl=(lang==="en"?a.labelEn:a.labelEs)+(((lang==="en"?a.sublabelEn:a.sublabelEs))?` (${lang==="en"?a.sublabelEn:a.sublabelEs})`:"")+(a.type==="quantity"?` ×${repairQty}`:"");
      const amt=a.type==="fixed"?a.price:a.type==="quantity"?a.priceMin*repairQty:addonRanges[a.key]==="max"?a.priceMax:a.priceMin;
      return {label:lbl,amount:amt};
    }),
    ...(designType!=="simple"?[{label:`${lang==="en"?designCfg?.labelEn:designCfg?.labelEs} ×${designNails}`,amount:designPrice}]:[]),
    ...(growthFee?[{label:lang==="en"?"4+ weeks growth":"+4 semanas",amount:growthFee}]:[]),
  ];

  // ── Build & send WhatsApp (uses custom templates) ────────────────────────
  const buildAndSend=(msgLang)=>{
    const mt  = UI[msgLang];
    const tpl = templates[msgLang] || DEFAULT_TEMPLATES[msgLang];
    const mSvc = config.services.find(s=>s.key===service);
    const mSvcLabel = msgLang==="en"?mSvc?.labelEn:mSvc?.labelEs;
    const mLen = mt.lengths.find(l=>l.key===length);
    const mLenLabel = `${mLen?.label} (${mLen?.sub})`;
    const mAddons = config.addons.filter(a=>a.active!==false&&addons[a.key]).map(a=>{
      const lbl=(msgLang==="en"?a.labelEn:a.labelEs)+((msgLang==="en"?a.sublabelEn:a.sublabelEs)?` (${msgLang==="en"?a.sublabelEn:a.sublabelEs})`:"")+(a.type==="quantity"?` \u00d7${repairQty}`:"");
      const amt=a.type==="fixed"?a.price:a.type==="quantity"?a.priceMin*repairQty:addonRanges[a.key]==="max"?a.priceMax:a.priceMin;
      return `\u2022 ${lbl}: $${amt}`;
    });
    const mDesign = designType!=="simple"?[`\u2022 ${msgLang==="en"?designCfg?.labelEn:designCfg?.labelEs} \u00d7${designNails}: $${designPrice}`]:[];
    const mGrowth = growthFee?[`\u2022 ${msgLang==="en"?"4+ Weeks Growth":"+4 Semanas"}: $${growthFee}`]:[];
    const itemLines = [...mAddons,...mDesign,...mGrowth];

    // Build message using custom template fields
    const lines=[
      tpl.header, "",
      `\u2022 ${mt.waService}: ${mSvcLabel}`,
      `\u2022 ${mt.waLength}: ${mLenLabel}`,
      `\u2022 ${mt.waBase}: $${basePrice}`,
      ...(itemLines.length>0?["", tpl.addonsEmoji+" "+(msgLang==="en"?"Add-ons & Extras:":"Extras:"), ...itemLines]:[]),
      "", `${tpl.totalEmoji} ${msgLang==="en"?"ESTIMATED TOTAL:":"TOTAL ESTIMADO:"} $${total}`,
      `${tpl.durationEmoji} ${msgLang==="en"?"Est. Duration:":"Duración Est."} ${svcData?.duration}`,
      ...(recon>4?["",mt.waRecon(recon)]:[]),
      "", tpl.footer,
      ...(tpl.contact   ? ["", tpl.contact]    : []),
      ...(tpl.signature ? ["", tpl.signature]  : []),
    ];

    // Record this quote in stats
    const activeAddonKeys = config.addons.filter(a=>a.active!==false&&addons[a.key]).map(a=>a.key);
    recordQuote(service, activeAddonKeys, total, msgLang);

    const url="https://api.whatsapp.com/send?text="+encodeURIComponent(lines.join("\n"));
    const a=document.createElement("a"); a.href=url; a.target="_blank"; a.rel="noopener noreferrer";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  const reconWarning = recon>4 && service!=="newset";

  // ── Summary card ──────────────────────────────────────────────────────────
  const SummaryCard=()=>(
    <div>
      <div style={S.totalBox}>
        <div style={S.totalLabel}>{t.estimatedTotal}</div>
        <div style={S.totalAmount}><AnimatedPrice value={total}/></div>
        <div style={S.durationBadge}>⏱ {svcData?.duration}</div>
      </div>
      <button onClick={()=>setShowBreak(p=>!p)} style={S.breakdownToggle}>
        {showBreak?t.hideBreakdown:t.viewBreakdown}
        <span style={{marginLeft:6,display:"inline-block",transform:showBreak?"rotate(180deg)":"none",transition:"transform 0.3s"}}>▾</span>
      </button>
      {showBreak&&(
        <div style={S.breakdownList}>
          {breakdown.map((b,i)=>(
            <div key={i} style={S.breakdownRow}>
              <span style={{color:"#7a6560",fontSize:13}}>{b.label}</span>
              <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:15,color:"#3d2b1f"}}>${b.amount}</span>
            </div>
          ))}
          <div style={{...S.breakdownRow,borderTop:"1px solid #e8ddd5",marginTop:8,paddingTop:10}}>
            <span style={{fontWeight:700,color:"#3d2b1f",fontSize:14}}>{t.totalLabel}</span>
            <span style={{fontFamily:"'Cormorant Garamond',serif",fontWeight:700,fontSize:20,color:"#c9a96e"}}>${total}</span>
          </div>
        </div>
      )}
      <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:14}}>
        <button onClick={()=>buildAndSend("en")} style={S.whatsappBtn}>
          <WhatsAppIcon/>{lang==="en"?"Send Quote via WhatsApp":"Enviar en Inglés"} 🇺🇸
        </button>
        <button onClick={()=>buildAndSend("es")} style={{...S.whatsappBtn,background:"#1ebe57"}}>
          <WhatsAppIcon/>{lang==="en"?"Enviar Cotización (WhatsApp)":"Enviar por WhatsApp"} 🇪🇸
        </button>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:8}}>
        <button onClick={()=>{setSaved(true);setTimeout(()=>setSaved(false),2500);}} style={{...S.saveBtn,...(saved?S.saveBtnOn:{})}}>
          {saved?t.quoteSaved:t.saveQuote}
        </button>
      </div>
      <p style={S.disclaimer}>{t.disclaimer}</p>
    </div>
  );

  return (
    <div style={S.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400&family=Jost:wght@300;400;500;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{-webkit-text-size-adjust:100%}
        body{background:#faf7f4;font-family:'Jost',sans-serif}
        button{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
        input,select{font-family:'Jost',sans-serif;}
        input:focus,select:focus{outline:2px solid #c9a96e;outline-offset:1px;}
      `}</style>

      <div style={S.bgGlow}/>

      {/* Modals */}
      {showLogin&&<AdminLogin lang={lang} onSuccess={()=>{setShowLogin(false);setShowAdmin(true);}} onClose={()=>setShowLogin(false)}/>}
      {showAdmin&&<AdminPanel config={config} setConfig={setConfig} lang={lang} templates={templates} setTemplates={setTemplates} onClose={()=>setShowAdmin(false)}/>}

      {/* HEADER */}
      <header style={S.header}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",maxWidth:1060,margin:"0 auto",padding:"0 14px"}}>
          <LangToggle lang={lang} setLang={setLang}/>
          <button onClick={()=>setShowLogin(true)} style={S.adminEntryBtn} title={t.adminBtn}>⚙️</button>
        </div>
        <div style={S.logoMark}>✦</div>
        <h1 style={S.logoText}>Ale Abella Nails</h1>
        <p style={S.tagline}>{t.tagline}</p>
      </header>

      {/* MAIN */}
      <main style={{...S.main,flexDirection:isMobile?"column":"row"}}>
        <div style={{flex:1,minWidth:0}}>
          <h2 style={S.panelTitle}>{t.buildTitle}</h2>
          <p style={S.panelSub}>{t.buildSub}</p>

          {/* 01 Service */}
          <Section number="01" title={t.s1}>
            <div style={{display:"grid",gridTemplateColumns:`repeat(${Math.min(config.services.length,3)},1fr)`,gap:8}}>
              {config.services.map(sv=>(
                <button key={sv.key} onClick={()=>setService(sv.key)} style={{...S.card,...(service===sv.key?S.cardOn:{})}}>
                  <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:isMobile?13:16,fontWeight:600,color:"#2a1f16",lineHeight:1.2}}>{lang==="en"?sv.labelEn:sv.labelEs}</span>
                  <span style={{fontSize:10,color:"#9e8c82",marginTop:3}}>{lang==="en"?sv.sublabelEn:sv.sublabelEs}</span>
                  <span style={{fontSize:12,color:"#c9a96e",marginTop:8,fontWeight:500}}>{t.fromPrice} ${sv.prices.short}</span>
                </button>
              ))}
            </div>
          </Section>

          {/* 02 Length */}
          <Section number="02" title={t.s2}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
              {t.lengths.map(l=>(
                <button key={l.key} onClick={()=>setLength(l.key)} style={{...S.lengthBtn,...(length===l.key?S.cardOn:{})}}>
                  <span style={{fontSize:15,fontWeight:600,color:"#2a1f16"}}>{l.label}</span>
                  <span style={{fontSize:10,color:length===l.key?"#c9a96e":"#9e8c82",marginTop:3}}>Size {l.sub}</span>
                  <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:16,color:"#3d2b1f",marginTop:6}}>${svcData?.prices[l.key]||0}</span>
                </button>
              ))}
            </div>
          </Section>

          {/* 03 Add-Ons */}
          <Section number="03" title={t.s3}>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {activeAddons.map(a=>{
                const checked=!!addons[a.key];
                const lbl=lang==="en"?a.labelEn:a.labelEs;
                const sub=lang==="en"?a.sublabelEn:a.sublabelEs;
                const note=lang==="en"?a.noteEn:a.noteEs;
                return (
                  <div key={a.key} style={S.addonWrap}>
                    <div onClick={()=>setAddons(p=>({...p,[a.key]:!p[a.key]}))} style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}}>
                      <span style={{...S.checkbox,...(checked?S.checkboxOn:{})}}>{checked&&"✓"}</span>
                      <span style={{flex:1,fontSize:14,color:"#3d2b1f"}}>{lbl}{sub&&<span style={{color:"#9e8c82",fontSize:12}}> · {sub}</span>}</span>
                      <span style={S.addonPrice}>{a.type==="fixed"?`+$${a.price}`:note?`+${note}`:""}</span>
                    </div>
                    {checked&&a.type==="range"&&(
                      <div style={{display:"flex",gap:6,marginTop:10}}>
                        {["min","max"].map(r=>(
                          <button key={r} onClick={()=>setRanges(p=>({...p,[a.key]:r}))} style={{...S.rangeBtn,...(addonRanges[a.key]===r?S.rangeBtnOn:{})}}>
                            ${r==="min"?a.priceMin:a.priceMax}
                          </button>
                        ))}
                      </div>
                    )}
                    {checked&&a.type==="quantity"&&(
                      <div style={{marginTop:10}}><Stepper value={repairQty} onChange={setRepairQty} min={1} max={10}/></div>
                    )}
                  </div>
                );
              })}
            </div>
          </Section>

          {/* 04 Design */}
          <Section number="04" title={t.s4}>
            {config.design.map(d=>(
              <div key={d.key} onClick={()=>setDesignT(d.key)} style={{...S.radioRow,...(designType===d.key?S.radioRowOn:{})}}>
                <span style={{...S.radio,...(designType===d.key?S.radioOn:{})}}/>
                <span style={{flex:1,fontSize:14,color:"#3d2b1f"}}>{lang==="en"?d.labelEn:d.labelEs}</span>
                <span style={S.addonPrice}>{d.price===0?t.included:`+$${d.price}${t.perNail}`}</span>
              </div>
            ))}
            {designType!=="simple"&&(
              <div style={S.nailRow}>
                <span style={{fontSize:13,color:"#7a6560"}}>{t.designNailsLabel}</span>
                <Stepper value={designNails} onChange={setDesignN} min={1} max={20}/>
              </div>
            )}
          </Section>

          {/* 05 Extra */}
          <Section number="05" title={t.s5}>
            <div onClick={()=>setOver4(p=>!p)} style={{...S.addonWrap,cursor:"pointer",marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{...S.checkbox,...(over4weeks?S.checkboxOn:{})}}>{over4weeks&&"✓"}</span>
                <span style={{flex:1,fontSize:14,color:"#3d2b1f"}}>{t.over4weeks}</span>
                <span style={S.addonPrice}>+${config.growthFee}</span>
              </div>
            </div>
            <div style={{fontSize:13,color:"#7a6560",marginBottom:10}}>{t.reconLabel}</div>
            <Stepper value={recon} onChange={setRecon} min={0} max={20}/>
            {reconWarning&&(
              <div style={S.warnBox}>
                {t.reconWarn(recon)}
                <button onClick={()=>setService(config.services.find(s=>s.key==="newset")?.key||config.services[config.services.length-1]?.key)} style={S.warnBtn}>{t.switchNewSet}</button>
              </div>
            )}
          </Section>

          {isMobile&&<div style={{marginBottom:110}}><SummaryCard/></div>}
        </div>

        {/* Desktop sidebar */}
        {!isMobile&&(
          <div style={{width:285,flexShrink:0}}>
            <div style={{position:"sticky",top:20}}><SummaryCard/></div>
          </div>
        )}
      </main>

      {/* Mobile fixed bar */}
      {isMobile&&(
        <div style={S.mobileBar}>
          <div style={{flex:1}}>
            <div style={{fontSize:10,letterSpacing:"0.15em",textTransform:"uppercase",color:"rgba(201,169,110,0.65)",marginBottom:2}}>{t.totalLabel}</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:32,color:"#fff",lineHeight:1}}><AnimatedPrice value={total}/></div>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>buildAndSend("en")} style={{...S.mobileWABtn,fontSize:12}}><WhatsAppIcon/>🇺🇸</button>
            <button onClick={()=>buildAndSend("es")} style={{...S.mobileWABtn,background:"#1ebe57",fontSize:12}}><WhatsAppIcon/>🇪🇸</button>
          </div>
        </div>
      )}

      <footer style={S.footer}>
        <span style={{color:"#c9a96e"}}>✦</span> {t.footer} · <span style={{color:"#c9a96e"}}>✦</span>
      </footer>
    </div>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const S = {
  app:             { minHeight:"100vh",background:"#faf7f4",position:"relative",overflowX:"hidden",fontFamily:"'Jost',sans-serif" },
  bgGlow:          { position:"fixed",top:-150,right:-150,width:500,height:500,borderRadius:"50%",background:"radial-gradient(circle,rgba(201,169,110,0.07) 0%,transparent 70%)",pointerEvents:"none",zIndex:0 },
  header:          { textAlign:"center",padding:"20px 0 28px",position:"relative",zIndex:1 },
  logoMark:        { fontSize:20,color:"#c9a96e",letterSpacing:4,marginBottom:10 },
  logoText:        { fontFamily:"'Cormorant Garamond',serif",fontWeight:300,fontSize:"clamp(26px,7vw,48px)",color:"#2a1f16",letterSpacing:"0.12em",textTransform:"uppercase" },
  tagline:         { fontSize:11,letterSpacing:"0.2em",textTransform:"uppercase",color:"#c9a96e",marginTop:8 },
  main:            { display:"flex",gap:22,maxWidth:1060,margin:"0 auto",padding:"0 14px 40px",position:"relative",zIndex:1,alignItems:"flex-start" },
  panelTitle:      { fontFamily:"'Cormorant Garamond',serif",fontSize:24,fontWeight:400,color:"#2a1f16",marginBottom:6 },
  panelSub:        { fontSize:13,color:"#9e8c82",marginBottom:20 },
  section:         { background:"#fff",borderRadius:16,padding:"20px 16px 22px",marginBottom:12,boxShadow:"0 1px 3px rgba(61,43,31,0.05),0 4px 14px rgba(61,43,31,0.04)",border:"1px solid rgba(201,169,110,0.10)" },
  sectionHead:     { display:"flex",alignItems:"center",gap:12,marginBottom:14 },
  sectionNum:      { fontFamily:"'Cormorant Garamond',serif",fontSize:13,color:"#c9a96e",letterSpacing:"0.1em",fontWeight:600 },
  sectionTitle:    { fontFamily:"'Jost',sans-serif",fontSize:12,fontWeight:600,color:"#2a1f16",letterSpacing:"0.08em",textTransform:"uppercase" },
  card:            { display:"flex",flexDirection:"column",alignItems:"flex-start",padding:"12px 10px 14px",borderRadius:12,border:"1.5px solid #ede5dc",background:"#faf7f4",cursor:"pointer",transition:"all 0.22s",textAlign:"left",gap:2,minHeight:76,width:"100%" },
  cardOn:          { border:"1.5px solid #c9a96e",background:"#fff9f2",boxShadow:"0 0 0 3px rgba(201,169,110,0.12)" },
  lengthBtn:       { display:"flex",flexDirection:"column",alignItems:"center",padding:"12px 6px",borderRadius:12,border:"1.5px solid #ede5dc",background:"#faf7f4",cursor:"pointer",transition:"all 0.22s",fontFamily:"'Jost',sans-serif",minHeight:76,width:"100%" },
  addonWrap:       { padding:"12px",borderRadius:10,border:"1px solid #f0e8e0",background:"#fdfcfb",display:"flex",flexDirection:"column" },
  checkbox:        { width:22,height:22,borderRadius:6,border:"1.5px solid #c9a96e",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:"#fff",background:"transparent",flexShrink:0,transition:"all 0.18s",fontWeight:700 },
  checkboxOn:      { background:"#c9a96e" },
  addonPrice:      { fontSize:12,color:"#c9a96e",fontWeight:600,whiteSpace:"nowrap",flexShrink:0,marginLeft:6 },
  rangeBtn:        { fontSize:12,padding:"5px 12px",borderRadius:6,border:"1px solid #ede5dc",background:"#faf7f4",cursor:"pointer",color:"#7a6560",transition:"all 0.18s",fontFamily:"'Jost',sans-serif" },
  rangeBtnOn:      { background:"#c9a96e",borderColor:"#c9a96e",color:"#fff" },
  radioRow:        { display:"flex",alignItems:"center",gap:12,cursor:"pointer",padding:"11px 10px",borderRadius:10,border:"1.5px solid transparent",transition:"all 0.18s",marginBottom:6 },
  radioRowOn:      { background:"#fff9f2",border:"1.5px solid #e0ceba" },
  radio:           { width:18,height:18,borderRadius:"50%",border:"1.5px solid #c9a96e",flexShrink:0,transition:"all 0.18s" },
  radioOn:         { background:"#c9a96e",boxShadow:"0 0 0 3px rgba(201,169,110,0.2)" },
  nailRow:         { display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:10,padding:"12px 14px",background:"#fff9f2",borderRadius:10,border:"1px dashed #e0ceba" },
  warnBox:         { marginTop:12,padding:"12px 14px",background:"#fff8ee",border:"1px solid #f0d9aa",borderRadius:10,fontSize:13,color:"#7a5c2a",lineHeight:1.6 },
  warnBtn:         { display:"block",marginTop:8,fontSize:12,color:"#c9a96e",background:"transparent",border:"1px solid #c9a96e",borderRadius:6,padding:"5px 14px",cursor:"pointer",fontFamily:"'Jost',sans-serif" },
  stepBtn:         { width:36,height:36,borderRadius:"50%",border:"1.5px solid #c9a96e",background:"transparent",color:"#c9a96e",fontSize:20,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.18s",fontFamily:"'Cormorant Garamond',serif",lineHeight:1,WebkitUserSelect:"none",userSelect:"none" },
  totalBox:        { background:"linear-gradient(140deg,#2a1f16 0%,#4a3020 100%)",borderRadius:18,padding:"26px 22px",textAlign:"center",boxShadow:"0 8px 30px rgba(42,31,22,0.22)" },
  totalLabel:      { fontSize:10,letterSpacing:"0.2em",textTransform:"uppercase",color:"rgba(201,169,110,0.65)",marginBottom:8 },
  totalAmount:     { fontFamily:"'Cormorant Garamond',serif",fontSize:52,fontWeight:300,color:"#fff",lineHeight:1,marginBottom:14 },
  durationBadge:   { display:"inline-block",background:"rgba(201,169,110,0.15)",borderRadius:20,padding:"5px 14px",fontSize:11,color:"#c9a96e",letterSpacing:"0.04em" },
  breakdownToggle: { width:"100%",marginTop:10,padding:"10px",background:"#fff",border:"1px solid #ede5dc",borderRadius:12,fontSize:12,color:"#7a6560",cursor:"pointer",fontFamily:"'Jost',sans-serif",letterSpacing:"0.04em" },
  breakdownList:   { background:"#fff",borderRadius:12,border:"1px solid #ede5dc",padding:"12px 14px",marginTop:8 },
  breakdownRow:    { display:"flex",justifyContent:"space-between",alignItems:"center",padding:"5px 0" },
  whatsappBtn:     { width:"100%",padding:"13px",background:"#25D366",color:"#fff",border:"none",borderRadius:12,fontSize:13,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Jost',sans-serif",letterSpacing:"0.03em",boxShadow:"0 4px 14px rgba(37,211,102,0.28)" },
  saveBtn:         { width:"100%",padding:"12px",background:"transparent",color:"#c9a96e",border:"1.5px solid #c9a96e",borderRadius:12,fontSize:12,fontWeight:500,cursor:"pointer",fontFamily:"'Jost',sans-serif",letterSpacing:"0.07em",textTransform:"uppercase",transition:"all 0.2s" },
  saveBtnOn:       { background:"#c9a96e",color:"#fff" },
  disclaimer:      { fontSize:11,color:"#b0a098",textAlign:"center",lineHeight:1.6,marginTop:12 },
  mobileBar:       { position:"fixed",bottom:0,left:0,right:0,zIndex:100,background:"linear-gradient(135deg,#2a1f16,#3d2b1f)",padding:"14px 18px calc(14px + env(safe-area-inset-bottom))",display:"flex",alignItems:"center",gap:14,boxShadow:"0 -4px 24px rgba(42,31,22,0.3)" },
  mobileWABtn:     { flexShrink:0,padding:"11px 14px",background:"#25D366",color:"#fff",border:"none",borderRadius:12,fontSize:14,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",fontFamily:"'Jost',sans-serif",boxShadow:"0 4px 14px rgba(37,211,102,0.3)" },
  footer:          { textAlign:"center",padding:"24px 20px",fontSize:10,letterSpacing:"0.14em",color:"#b0a098",textTransform:"uppercase",borderTop:"1px solid #ede5dc" },
  langSelector:    { display:"inline-flex",alignItems:"center",gap:8,padding:"8px 14px 8px 12px",borderRadius:24,border:"1.5px solid #e0ceba",background:"#fff",cursor:"pointer",fontFamily:"'Jost',sans-serif",boxShadow:"0 2px 8px rgba(61,43,31,0.07)",transition:"all 0.2s",outline:"none" },
  langDropdown:    { position:"absolute",top:"calc(100% + 6px)",left:"50%",transform:"translateX(-50%)",background:"#fff",borderRadius:14,border:"1.5px solid #e8ddd5",boxShadow:"0 8px 24px rgba(61,43,31,0.12)",overflow:"hidden",zIndex:200,minWidth:150 },
  langOption:      { display:"flex",alignItems:"center",gap:10,width:"100%",padding:"11px 16px",background:"transparent",border:"none",cursor:"pointer",fontFamily:"'Jost',sans-serif",color:"#3d2b1f",transition:"background 0.15s",textAlign:"left" },
  langOptionOn:    { background:"#fff9f2" },
  adminEntryBtn:   { background:"transparent",border:"none",cursor:"pointer",fontSize:20,padding:"4px 8px",opacity:0.5,transition:"opacity 0.2s" },
  // Admin panel
  adminOverlay:    { position:"fixed",inset:0,background:"rgba(42,31,22,0.55)",zIndex:500,display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"20px 14px",overflowY:"auto" },
  adminPanel:      { background:"#faf7f4",borderRadius:20,width:"100%",maxWidth:680,boxShadow:"0 20px 60px rgba(42,31,22,0.3)",overflow:"hidden",marginTop:"auto",marginBottom:"auto" },
  adminHeader:     { display:"flex",justifyContent:"space-between",alignItems:"center",padding:"22px 24px 18px",borderBottom:"1px solid #ede5dc",background:"#fff" },
  adminCloseBtn:   { background:"transparent",border:"none",fontSize:20,cursor:"pointer",color:"#9e8c82",padding:"4px 8px" },
  adminActionBar:  { display:"flex",gap:8,padding:"14px 24px",background:"#fff",borderBottom:"1px solid #ede5dc",flexWrap:"wrap" },
  adminActBtn:     { padding:"8px 14px",borderRadius:10,border:"1.5px solid #e0ceba",background:"transparent",color:"#3d2b1f",fontSize:12,fontWeight:500,cursor:"pointer",fontFamily:"'Jost',sans-serif",letterSpacing:"0.04em",transition:"all 0.18s" },
  adminTabs:       { display:"flex",borderBottom:"1px solid #ede5dc",background:"#fff",overflowX:"auto",WebkitOverflowScrolling:"touch" },
  adminTab:        { flexShrink:0,padding:"12px 10px",background:"transparent",border:"none",borderBottom:"2px solid transparent",cursor:"pointer",fontSize:11,fontWeight:500,color:"#9e8c82",fontFamily:"'Jost',sans-serif",letterSpacing:"0.04em",textTransform:"uppercase",transition:"all 0.2s",whiteSpace:"nowrap" },
  adminTabOn:      { color:"#c9a96e",borderBottomColor:"#c9a96e" },
  adminBody:       { padding:"20px 24px",maxHeight:"65vh",overflowY:"auto" },
  adminCard:       { background:"#fff",borderRadius:14,padding:"16px",border:"1px solid #ede5dc",boxShadow:"0 1px 4px rgba(61,43,31,0.04)" },
  adminCardTitle:  { fontSize:14,fontWeight:600,color:"#2a1f16",fontFamily:"'Cormorant Garamond',serif" },
  adminRow:        { display:"flex",gap:10,marginTop:10,flexWrap:"wrap" },
  adminInput:      { width:"100%",padding:"9px 12px",borderRadius:8,border:"1.5px solid #e0ceba",background:"#faf7f4",fontSize:13,color:"#2a1f16",transition:"border 0.18s" },
  adminSelect:     { width:"100%",padding:"9px 12px",borderRadius:8,border:"1.5px solid #e0ceba",background:"#faf7f4",fontSize:13,color:"#2a1f16",cursor:"pointer" },
  adminPriceBox:   { display:"flex",flexDirection:"column",alignItems:"center",gap:6,flex:1,background:"#faf7f4",borderRadius:10,padding:"10px 8px",border:"1px solid #ede5dc" },
  adminPriceLabel: { fontSize:11,color:"#9e8c82",letterSpacing:"0.08em",textTransform:"uppercase" },
  adminPriceInput: { width:"100%",textAlign:"center",padding:"8px 4px",borderRadius:8,border:"1.5px solid #e0ceba",background:"#fff",fontSize:16,fontFamily:"'Cormorant Garamond',serif",fontWeight:600,color:"#2a1f16" },
  adminDeleteBtn:  { background:"transparent",border:"1px solid #f0c0c0",borderRadius:8,color:"#c0392b",fontSize:12,padding:"4px 10px",cursor:"pointer",transition:"all 0.18s" },
  adminAddBtn:     { width:"100%",padding:"12px",borderRadius:12,border:"1.5px dashed #c9a96e",background:"transparent",color:"#c9a96e",fontSize:13,fontWeight:500,cursor:"pointer",fontFamily:"'Jost',sans-serif",letterSpacing:"0.04em",marginTop:4 },
  toggle:          { width:36,height:20,borderRadius:10,background:"#e0ceba",position:"relative",cursor:"pointer",transition:"background 0.2s",flexShrink:0 },
  toggleOn:        { background:"#c9a96e" },
  toggleThumb:     { position:"absolute",top:3,left:3,width:14,height:14,borderRadius:"50%",background:"#fff",transition:"left 0.2s",boxShadow:"0 1px 3px rgba(0,0,0,0.2)" },
  toggleThumbOn:   { left:19 },
};
