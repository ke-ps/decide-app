// Decide · prototipo de app para aprender a decidir y entender programación
// Cada lección: teoría breve → lectura guiada (si hay código) → ejercicios.
// Los fallos vuelven en «Repasar fallos» hasta acertarlos en 2 días distintos (repaso espaciado).
// El progreso se guarda en el propio dispositivo (localStorage).
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Texto propio con **negrita** y `código` (el contenido es nuestro; se escapa igualmente)
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>");

/* ================= contenido ================= */
// El contenido (bloques, lecciones, chuleta) vive en contenido.json: datos separados de la lógica.
let BLOQUES = [], LECCIONES = [], CHULETA = [], EX = {};
const CAT = { Predice: "Leer código", Bug: "Leer código", Decide: "Decidir", Concepto: "Conceptos" };
const prepararContenido = c => {
  BLOQUES = c.bloques.map((t, i) => ({ id: i + 1, t }));
  LECCIONES = c.lecciones; CHULETA = c.chuleta;
  LECCIONES.forEach(l => l.ex.forEach((e, j) => { e.id = l.id + "#" + j; e.cat = e.code ? "Leer código" : CAT[e.k] || "Conceptos"; }));
  EX = Object.fromEntries(LECCIONES.flatMap(l => l.ex.map(e => [e.id, e])));
};

/* ================= estado ================= */
const KEY = "decide.v2";
const hoyStr = (d = new Date()) => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
const nuevo = () => ({ dias: [], lecciones: {}, fallos: {}, cats: {} });
let S = nuevo();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(nuevo(), JSON.parse(raw)); } catch (e) {}
const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

const racha = () => { const set = new Set(S.dias); let n = 0; const d = new Date(); if (!set.has(hoyStr(d))) d.setDate(d.getDate() - 1); while (set.has(hoyStr(d))) { n++; d.setDate(d.getDate() - 1); } return n; };
// Repaso espaciado: un fallo sale de la lista al acertarlo en 2 días distintos
const pendientes = () => Object.entries(S.fallos).filter(([id, f]) => EX[id] && (f.ok || []).length < 2).map(([id]) => id);
const registrar = (e, ok) => {
  const c = S.cats[e.cat] || (S.cats[e.cat] = { ok: 0, total: 0 }); c.total++; if (ok) c.ok++;
  const f = S.fallos[e.id];
  if (!ok) S.fallos[e.id] = { veces: (f?.veces || 0) + 1, ok: [] };
  else if (f && !(f.ok || []).includes(hoyStr())) f.ok = [...(f.ok || []), hoyStr()];
};
const puntoDebil = () => { const c = Object.entries(S.cats).filter(([, v]) => v.total >= 4).map(([k, v]) => [k, v.ok / v.total]).sort((a, b) => a[1] - b[1])[0]; return c && c[1] < 0.6 ? c : null; };
const estadoBloque = b => { const ls = LECCIONES.filter(l => l.b === b); if (!ls.length) return "pendiente"; const h = ls.filter(l => S.lecciones[l.id]).length; if (h === ls.length && ls.every(l => S.lecciones[l.id].mejor >= 0.8)) return "dominado"; return "en curso"; };
const siguiente = () => LECCIONES.find(l => !S.lecciones[l.id]) || LECCIONES.slice().sort((a, b) => S.lecciones[a.id].mejor - S.lecciones[b.id].mejor)[0];

/* ================= pantallas ================= */
const FLAME = '<svg class="flame" viewBox="0 0 24 24" fill="#ff4a1c"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 0-9z"/></svg>';
let filtro = "";
const vistas = {
  hoy() {
    const l = siguiente(), dSet = new Set(S.dias), hoy = new Date(), dow = (hoy.getDay() + 6) % 7, pend = pendientes(), deb = puntoDebil();
    const semana = ["L", "M", "X", "J", "V", "S", "D"].map((n, i) => { const d = new Date(hoy); d.setDate(hoy.getDate() - dow + i); return `<div class="day${dSet.has(hoyStr(d)) ? " on" : ""}${i === dow ? " today" : ""}">${n}<i></i></div>`; }).join("");
    return `<div class="top"><div><h1>Hoy</h1><p class="sub">Decide, no piques código.</p></div><div class="streak">${FLAME}${racha()}</div></div>
      <div class="card"><b>Esta semana</b><div class="week">${semana}</div></div>
      ${pend.length ? `<h2>Repasar fallos</h2><div class="card rev"><div class="tx"><b>${pend.length} ${pend.length === 1 ? "ejercicio" : "ejercicios"} pendientes</b><span>Cada uno sale de aquí cuando lo aciertas en 2 días distintos.</span></div><button class="btn" data-open="repaso">Repasar</button></div>` : ""}
      ${deb ? `<div class="card weak"><b>Tu punto débil: ${esc(deb[0])}</b><span>${Math.round(deb[1] * 100)} % de aciertos. Practica solo ese tipo de ejercicio.</span><button class="btn ghost" data-open="cat:${esc(deb[0])}">Practicar ${esc(deb[0]).toLowerCase()}</button></div>` : ""}
      <h2>Tu lección</h2>
      <div class="card hero"><div class="k">${esc(BLOQUES[l.b - 1].t)} · teoría + ${l.ex.length} ejercicios</div><div class="t">${esc(l.t)}</div>
      <div class="d">${S.lecciones[l.id] ? "Repaso: es la que peor llevas." : "Nueva."}</div><button class="btn light" data-open="${l.id}">Empezar</button></div>
      <p class="note">Prototipo · el progreso se guarda en este dispositivo</p>`;
  },
  temario() {
    return `<div class="top"><div><h1>Temario</h1><p class="sub">10 bloques, de los fundamentos a la entrevista.</p></div></div><div class="card">` +
      BLOQUES.map(b => { const st = estadoBloque(b.id), ls = LECCIONES.filter(l => l.b === b.id), cls = st === "dominado" ? "done" : st === "en curso" ? "cur" : "";
        return `<div class="row"><div class="n ${cls}">${b.id}</div><div class="tx"><b>${esc(b.t)}</b><span>${ls.length ? ls.length + " lecciones" : "Próximamente"}</span></div><span class="pill ${cls}">${st}</span></div>` +
          (ls.length ? `<div class="lessons">${ls.map(l => `<button data-open="${l.id}"><span>${esc(l.t)}</span><span>${S.lecciones[l.id] ? Math.round(S.lecciones[l.id].mejor * 100) + "%" : "›"}</span></button>`).join("")}</div>` : "");
      }).join("") + `</div>`;
  },
  chuleta() {
    const f = filtro.trim().toLowerCase(), items = CHULETA.filter(c => !f || (c.w + " " + c.d).toLowerCase().includes(f));
    const grupos = [...new Set(items.map(c => c.g))];
    return `<div class="top"><div><h1>Chuleta</h1><p class="sub">Los conceptos clave, para consultar cuando quieras.</p></div></div>
      <input class="search" id="q" type="search" placeholder="Buscar: bucle, 401, endpoint…" value="${esc(filtro)}" autocomplete="off">
      ${grupos.map(g => `<h2>${esc(g)}</h2>${items.filter(c => c.g === g).map(c => `<div class="card cc"><b>${esc(c.w)}</b><p>${esc(c.d)}</p><code>${esc(c.e)}</code></div>`).join("")}`).join("") || `<p class="sub" style="margin-top:16px">Nada con «${esc(filtro)}».</p>`}`;
  },
  progreso() {
    const hechas = Object.keys(S.lecciones).length, tot = Object.values(S.cats).reduce((a, c) => a + c.total, 0), ok = Object.values(S.cats).reduce((a, c) => a + c.ok, 0);
    const cats = ["Leer código", "Decidir", "Conceptos"].map(k => { const c = S.cats[k]; const v = c && c.total ? c.ok / c.total : null; return `<div style="margin-top:12px"><div style="display:flex;justify-content:space-between"><b style="font-size:15px">${k}</b><span class="sub">${v === null ? "sin datos" : Math.round(v * 100) + " % · " + c.total + " intentos"}</span></div><div class="bar"><i style="width:${v === null ? 0 : Math.round(v * 100)}%;${v !== null && v < 0.6 ? "background:var(--bad)" : ""}"></i></div></div>`; }).join("");
    const porBloque = BLOQUES.filter(b => LECCIONES.some(l => l.b === b.id)).map(b => { const ls = LECCIONES.filter(l => l.b === b.id); const v = ls.reduce((a, l) => a + (S.lecciones[l.id]?.mejor || 0), 0) / ls.length; return `<div style="margin-top:12px"><div style="display:flex;justify-content:space-between"><b style="font-size:15px">${esc(b.t)}</b><span class="sub">${Math.round(v * 100)} %</span></div><div class="bar"><i style="width:${Math.round(v * 100)}%"></i></div></div>`; }).join("");
    const pend = pendientes();
    return `<div class="top"><div><h1>Progreso</h1></div></div>
      <div class="stat"><div><b>${racha()}</b><span>días de racha</span></div><div><b>${hechas}</b><span>lecciones</span></div><div><b>${tot ? Math.round(ok / tot * 100) : 0}%</b><span>aciertos</span></div></div>
      <h2>Por tipo de ejercicio</h2><div class="card">${cats}</div>
      <h2>Por bloque</h2><div class="card">${porBloque}</div>
      <h2>Fallos por repasar</h2>${pend.length ? `<div class="card">${pend.map(id => { const e = EX[id], f = S.fallos[id]; return `<div class="row"><div class="tx"><b>${esc(e.q)}</b><span>${esc(e.cat)} · fallado ${f.veces} ${f.veces === 1 ? "vez" : "veces"} · ${(f.ok || []).length}/2 días acertado</span></div></div>`; }).join("")}</div><button class="btn" data-open="repaso">Repasar ahora</button>` : `<p class="sub">No tienes fallos pendientes.</p>`}
      <button class="btn ghost" id="reset">Borrar progreso</button>`;
  }
};
let tab = "hoy";
const pintar = () => { $("screen").innerHTML = vistas[tab](); document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.t === tab)); };
$("tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { tab = b.dataset.t; pintar(); $("screen").scrollTop = 0; } });
$("screen").addEventListener("click", e => {
  const o = e.target.closest("[data-open]"); if (o) abrir(o.dataset.open);
  if (e.target.id === "reset") { S = nuevo(); guardar(); pintar(); }
});
$("screen").addEventListener("input", e => { if (e.target.id === "q") { filtro = e.target.value; const pos = e.target.selectionStart; pintar(); const q = $("q"); q.focus(); q.setSelectionRange(pos, pos); } });

/* ================= lección ================= */
// Una sesión es una lista de pasos: {tipo:"teoria"} | {tipo:"guiada"} | {tipo:"ej"}
let ses = null, i = 0, sel = null, comprobado = false, aciertos = 0, paso = 0;
const mezclar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const abrir = id => {
  let pasos, titulo, leccion = null;
  if (id === "repaso") { const ids = mezclar(pendientes()).slice(0, 8); if (!ids.length) return; pasos = ids.map(x => ({ tipo: "ej", e: EX[x] })); titulo = "Repaso de fallos"; }
  else if (id.startsWith("cat:")) { const c = id.slice(4); pasos = mezclar(Object.values(EX).filter(e => e.cat === c)).slice(0, 6).map(e => ({ tipo: "ej", e })); titulo = "Práctica: " + c; }
  else {
    leccion = LECCIONES.find(l => l.id === id); titulo = leccion.t;
    pasos = [...(leccion.teoria || []).map(t => ({ tipo: "teoria", t })), ...(leccion.guiada ? [{ tipo: "guiada", g: leccion.guiada }] : []), ...leccion.ex.map(e => ({ tipo: "ej", e }))];
  }
  ses = { pasos, titulo, leccion, nEj: pasos.filter(p => p.tipo === "ej").length };
  i = 0; aciertos = 0; mostrar(); $("lesson").classList.add("open");
};
const cerrar = () => { $("lesson").classList.remove("open"); ses = null; pintar(); };
$("close").addEventListener("click", cerrar);
const foot = (cls, html, txt, dis) => { $("lfoot").className = "lfoot " + (cls || ""); $("vbox").innerHTML = html || ""; $("act").textContent = txt; $("act").disabled = !!dis; };

const mostrar = () => {
  const p = ses.pasos[i]; sel = null; comprobado = false; paso = 0;
  $("pbar").style.width = (i / ses.pasos.length * 100) + "%";
  const yaHecha = ses.leccion && S.lecciones[ses.leccion.id];
  if (p.tipo === "teoria") {
    const t = p.t;
    $("lbody").innerHTML = `<div class="kind">Teoría · ${esc(ses.titulo)}</div><p class="q">${esc(t.t)}</p><div class="theory">${t.txt.split("\n").map(x => `<p>${md(x)}</p>`).join("")}</div>${t.ent ? `<div class="say"><b>En una entrevista</b><p>${md(t.ent)}</p></div>` : ""}${yaHecha ? `<button class="skip" id="skip">Ya la conozco: ir a los ejercicios</button>` : ""}`;
    foot("", "", "Siguiente");
  } else if (p.tipo === "guiada") {
    pintarGuiada(); foot("", "", "Siguiente línea");
  } else {
    const e = p.e;
    $("lbody").innerHTML = `<div class="kind">${esc(e.k)} · ${esc(e.cat)}</div><p class="q">${esc(e.q)}</p>${e.code ? `<pre>${esc(e.code)}</pre>` : ""}<div class="opts">${e.o.map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join("")}</div>`;
    foot("", "", "Comprobar", true);
  }
  $("lbody").scrollTop = 0;
};
const pintarGuiada = () => {
  const g = ses.pasos[i].g, st = g.pasos[paso], mem = {};
  for (let k = 0; k <= paso; k++) Object.assign(mem, g.pasos[k].v);
  $("lbody").innerHTML = `<div class="kind">Lectura guiada · paso ${paso + 1} de ${g.pasos.length}</div><p class="q">Sigue el código línea a línea</p>
    <div class="src">${g.code.map((l, n) => `<div class="${st.l.includes(n) ? "on" : ""}"><i>${n + 1}</i>${esc(l) || " "}</div>`).join("")}</div>
    <div class="memt">${esc(g.titulo || "Memoria")}</div><div class="mem">${Object.entries(mem).map(([k, v]) => `<div class="${k in st.v ? "ch" : ""}"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("")}</div>
    <div class="theory"><p>${md(st.x)}</p></div>`;
};
$("lbody").addEventListener("click", ev => {
  if (ev.target.id === "skip") { i = ses.pasos.findIndex(p => p.tipo === "ej"); mostrar(); return; }
  const b = ev.target.closest(".opt"); if (!b || comprobado) return;
  sel = +b.dataset.j; document.querySelectorAll(".opt").forEach(x => x.classList.toggle("sel", x === b)); $("act").disabled = false;
});
$("act").addEventListener("click", () => {
  if (!ses) return;
  if (i >= ses.pasos.length) { cerrar(); return; }
  const p = ses.pasos[i];
  if (p.tipo === "guiada" && paso < p.g.pasos.length - 1) { paso++; pintarGuiada(); if (paso === p.g.pasos.length - 1) $("act").textContent = "A los ejercicios"; return; }
  if (p.tipo === "ej" && !comprobado) {
    comprobado = true; const e = p.e, ok = sel === e.a; if (ok) aciertos++; registrar(e, ok);
    document.querySelectorAll(".opt").forEach((x, j) => { x.classList.remove("sel"); if (j === e.a) x.classList.add("good"); else if (j === sel) x.classList.add("badc"); });
    const f = S.fallos[e.id], extra = ok && f ? ` (${(f.ok || []).length}/2 días)` : !ok ? " Volverá en tu repaso." : "";
    foot(ok ? "ok" : "ko", `<div class="verdict">${ok ? "¡Bien!" : "No exactamente"}</div><div class="expl">${esc(e.x + extra)}</div>`, i === ses.pasos.length - 1 ? "Terminar" : "Continuar");
    guardar(); return;
  }
  i++;
  if (i < ses.pasos.length) { mostrar(); return; }
  // fin
  const pct = ses.nEj ? aciertos / ses.nEj : 1;
  if (ses.leccion) { const prev = S.lecciones[ses.leccion.id]; S.lecciones[ses.leccion.id] = { ultimo: aciertos, total: ses.nEj, mejor: Math.max(pct, prev?.mejor || 0), fecha: hoyStr() }; }
  if (!S.dias.includes(hoyStr())) S.dias.push(hoyStr());
  guardar();
  const pend = pendientes().length;
  $("pbar").style.width = "100%";
  $("lbody").innerHTML = `<div class="done-scr"><div class="big">${aciertos}/${ses.nEj}</div><p class="q" style="margin-top:12px">${pct >= 0.8 ? "¡Superado!" : "Hay que repasarlo"}</p><div class="streak" style="display:inline-flex">${FLAME}${racha()} ${racha() === 1 ? "día" : "días"} de racha</div><p class="sub" style="margin-top:14px">${pend ? pend + " fallos pendientes de repaso" : "Sin fallos pendientes"}</p></div>`;
  foot("", "", "Volver");
});

// Arranque: primero se carga el contenido y luego se pinta la app
const arrancar = async () => {
  $("screen").innerHTML = '<p class="sub" style="margin-top:40vh;text-align:center">Cargando…</p>';
  try {
    const c = window.CONTENIDO || await fetch("contenido.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    prepararContenido(c);
    pintar();
  } catch (e) {
    $("screen").innerHTML = `<div class="card" style="margin-top:30vh"><b>No se ha podido cargar el contenido</b><p class="sub">Comprueba que contenido.json está subido en el repo y que no tiene errores. (${esc(e.message)})</p><button class="btn" onclick="location.reload()">Reintentar</button></div>`;
  }
};
arrancar();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
