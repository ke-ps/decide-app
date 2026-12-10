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
const BLOQUES = ["Fundamentos y leer código", "Cómo funciona la web", "POO aplicada", "Patrones de diseño", "Bases de datos", "Arquitectura y móvil", "Ciclo de vida y despliegue", "Seguridad y testing", "Trabajar con IA", "Entrevistas"].map((t, i) => ({ id: i + 1, t }));

const LECCIONES = [
{ id: "fund-leer", b: 1, t: "Leer código: variables y bucles",
  teoria: [
    { t: "Leer código es ejecutarlo en tu cabeza", txt: "Para entender código no hace falta saber escribirlo de memoria. Hace falta seguirlo **línea a línea** y saber **qué vale cada variable** en cada momento.", ent: "«Cuando reviso código generado por IA, lo recorro línea a línea siguiendo el valor de las variables.»" },
    { t: "Las piezas básicas", txt: "**Variable**: caja con nombre (`let` cambia, `const` no).\n**Array**: lista `[a, b, c]`.\n**Objeto**: ficha `{ importe: 750 }` que se lee con `m.importe`.\n**if / else**: hace una cosa u otra.\n**for**: repite el bloque por cada elemento." }
  ],
  guiada: { code: ["const importes = [1800, -750, -120];", "let saldo = 0;", "for (const i of importes) {", "  saldo = saldo + i;", "}", "const alerta = saldo < 1000;"],
    pasos: [
      { l: [0], v: { importes: "[1800, -750, -120]" }, x: "Se crea un **array** con 3 números. Es `const`: la variable no se reasignará." },
      { l: [1], v: { saldo: "0" }, x: "`saldo` empieza en 0. Es `let` porque **va a cambiar**." },
      { l: [2], v: { i: "1800" }, x: "Empieza el **bucle**. En la primera vuelta, `i` vale 1800." },
      { l: [3], v: { saldo: "1800" }, x: "`saldo + i` = 0 + 1800. El `=` **guarda** el resultado en `saldo`." },
      { l: [2, 3], v: { i: "-750", saldo: "1050" }, x: "Segunda vuelta: `i` = −750 y `saldo` = 1800 − 750 = **1050**." },
      { l: [2, 3], v: { i: "-120", saldo: "930" }, x: "Tercera y última: `saldo` = 1050 − 120 = **930**. No quedan elementos: el bucle termina." },
      { l: [5], v: { alerta: "true" }, x: "`saldo < 1000` **compara** y da un boolean: 930 < 1000 es **true**." }
    ] },
  ex: [
    { k: "Predice", q: "¿Cuánto vale total al final?", code: "let total = 0;\nconst gastos = [20, 30, 50];\nfor (const g of gastos) {\n  total = total + g;\n}", o: ["50", "100", "0"], a: 1, x: "20 + 30 + 50 = 100. El bucle suma cada gasto." },
    { k: "Predice", q: "¿Qué vale caro?", code: "const importe = 80;\nconst caro = importe > 100;", o: ["true", "false", "80"], a: 1, x: "80 > 100 es falso: la comparación da false." },
    { k: "Concepto", q: "¿Por qué saldo usa let y no const?", o: ["Porque es un número", "Porque su valor va a cambiar", "Es igual"], a: 1, x: "const no se puede reasignar; let sí." },
    { k: "Predice", q: "¿Qué devuelve total([12.5, 30])?", code: "function total(lista) {\n  let t = 0;\n  for (const x of lista) t += x;\n  return t;\n}", o: ["42.5", "2", "undefined"], a: 0, x: "Suma todos: 12.5 + 30. += es t = t + x." },
    { k: "Predice", q: "¿Qué se guarda en n?", code: "const movs = [\n  { tipo: 'gasto' },\n  { tipo: 'ingreso' },\n  { tipo: 'gasto' }\n];\nlet n = 0;\nfor (const m of movs) {\n  if (m.tipo === 'gasto') n++;\n}", o: ["3", "2", "1"], a: 1, x: "Solo cuenta los de tipo 'gasto': 2. n++ suma 1." }
  ] },
{ id: "fund-bugs", b: 1, t: "Encuentra el fallo",
  teoria: [
    { t: "Los 3 fallos que más verás", txt: "**const reasignada**: `const x = 0; x = 5;` da error.\n**= en vez de ===**: `if (a = 0)` guarda, no compara.\n**Pasarse por uno** (off-by-one): con `<=` en un bucle de índices se da una vuelta de más.", ent: "«Lo primero que miro en un bucle es dónde empieza y dónde acaba el índice.»" }
  ],
  ex: [
    { k: "Bug", q: "¿Qué falla?", code: "const saldo = 0;\nsaldo = saldo + 50;", o: ["const no se puede reasignar", "Falta un ;", "50 no es número"], a: 0, x: "Debería ser let." },
    { k: "Bug", q: "¿Qué falla?", code: "if (m.importe = 0) {\n  avisar();\n}", o: ["= guarda, === compara", "avisar no existe", "Nada"], a: 0, x: "Con = asigna 0 en vez de comparar, y además modifica el dato." },
    { k: "Bug", q: "¿Qué falla?", code: "for (let i = 0; i <= movs.length; i++) {\n  log(movs[i].importe);\n}", o: ["<= da una vuelta de más", "i empieza en 0", "length no existe"], a: 0, x: "El último índice es length − 1. Con <= se pasa uno." },
    { k: "Bug", q: "Debería sumar solo gastos. ¿Qué falla?", code: "let total = 0;\nfor (const m of movs) {\n  if (m.tipo === 'gasto') {\n    total = m.importe;\n  }\n}", o: ["Usa = en vez de += y pierde los anteriores", "El if está mal", "total debería ser const"], a: 0, x: "total = m.importe sustituye el valor en cada vuelta: al final solo queda el último gasto." }
  ] },
{ id: "web-viaje", b: 2, t: "El viaje de una petición",
  teoria: [
    { t: "Frontend y backend hablan por HTTP", txt: "El **frontend** (tu app en el móvil) nunca toca la base de datos. Le pide las cosas al **backend** a través de su **API**, con **peticiones HTTP**.\nEl backend valida, guarda y responde.", ent: "«El frontend muestra y recoge datos; el backend valida, aplica la lógica y persiste. Se comunican por una API REST sobre HTTP.»" }
  ],
  ex: [
    { k: "Concepto", q: "Pulsas «Guardar gasto». ¿Qué sale primero de tu móvil?", o: ["Una consulta SQL", "Una petición HTTP a la API", "El nuevo saldo"], a: 1, x: "El frontend le pide las cosas a la API con una petición HTTP." },
    { k: "Concepto", q: "¿Dónde se comprueba que el usuario es quien dice ser?", o: ["En el componente de Angular", "En la API, con el token", "En la base de datos"], a: 1, x: "La API comprueba el token: eso es la autenticación." },
    { k: "Concepto", q: "El JSON con importe y concepto que viaja en la petición se llama…", o: ["Payload (cuerpo)", "Endpoint", "Cabecera"], a: 0, x: "Payload o cuerpo. El endpoint es método + ruta." },
    { k: "Concepto", q: "Guardar el dato para que siga ahí aunque cierres la app es…", o: ["Renderizar", "Persistir", "Validar"], a: 1, x: "Persistir: queda en la base de datos." },
    { k: "Concepto", q: "Llega la respuesta y Angular vuelve a pintar la lista. Eso es…", o: ["Renderizar", "Compilar", "Desplegar"], a: 0, x: "Al cambiar el estado, la vista se renderiza de nuevo." }
  ] },
{ id: "web-http", b: 2, t: "Métodos vs códigos HTTP",
  teoria: [
    { t: "Dos cosas que viajan en direcciones opuestas", txt: "El **método** va en la **petición** y dice qué quieres: GET leer, POST crear, PATCH modificar, DELETE borrar.\nEl **código de estado** va en la **respuesta** y dice cómo ha ido: **2xx** bien, **4xx** culpa del cliente, **5xx** culpa del servidor.", ent: "«Con un 401 el frontend manda al login; con un 422 marca los campos del formulario.»" },
    { t: "Los códigos que tienes que saber", txt: "**200** OK · **201** creado\n**400** petición mal formada · **401** no sé quién eres (token) · **403** sé quién eres pero no puedes · **404** no existe · **422** datos no válidos\n**500** error interno del servidor" }
  ],
  ex: [
    { k: "Concepto", q: "¿Dónde va el código de estado (200, 404…)?", o: ["En la petición", "En la respuesta", "En las dos"], a: 1, x: "El método va en la petición; el código, en la respuesta." },
    { k: "Concepto", q: "Tu token ha caducado. El servidor responde…", o: ["400", "401", "404", "500"], a: 1, x: "401: no sabe quién eres." },
    { k: "Concepto", q: "Envías un importe de −5 € y FastAPI lo rechaza con…", o: ["422", "500", "201"], a: 0, x: "422: los datos no son válidos." },
    { k: "Decide", q: "Ver mis movimientos de noviembre:", o: ["POST /api/movimientos", "GET /api/movimientos?mes=2026-11", "GET /api/movimientos/noviembre/borrar"], a: 1, x: "Leer es GET; el filtro va después del ?." },
    { k: "Decide", q: "Corregir solo el importe de un gasto:", o: ["PATCH /api/movimientos/{id}", "POST /api/movimientos", "DELETE /api/movimientos/{id}"], a: 0, x: "PATCH cambia algunos campos de un elemento concreto." }
  ] },
{ id: "web-front-back", b: 2, t: "¿Frontend o backend? Y asincronía",
  teoria: [
    { t: "La pregunta clave", txt: "¿Es para **mostrar** o tiene que ser **verdad y seguro**?\nMostrar, ordenar o recordar un filtro → **frontend**.\nPermisos, cálculos oficiales o contraseñas → **backend**.\nValidar datos → **los dos** (comodidad y seguridad)." },
    { t: "Asíncrono: el código no espera", txt: "Una petición HTTP tarda. Mientras tanto, el código **sigue con la siguiente línea**. Lo que pusiste en `.then()` o `subscribe()` se ejecuta **cuando llega la respuesta**.", ent: "«La petición se lanza sin bloquear; cuando responde el servidor se ejecuta el callback y se pinta el dato.»" }
  ],
  guiada: { code: ["console.log('A');", "fetch('/api/movimientos')", "  .then(() => console.log('B'));", "console.log('C');"], titulo: "Consola",
    pasos: [
      { l: [0], v: { consola: "A" }, x: "Se imprime **A**." },
      { l: [1, 2], v: { consola: "A", petición: "esperando…" }, x: "Se lanza la petición. El `.then` **queda apuntado para luego**: no se ejecuta todavía." },
      { l: [3], v: { consola: "A C", petición: "esperando…" }, x: "El código **no espera**: sigue y se imprime **C**." },
      { l: [2], v: { consola: "A C B", petición: "200 OK" }, x: "Llega la respuesta y ahora sí se ejecuta el `.then`: **B**. Orden final: **A · C · B**." }
    ] },
  ex: [
    { k: "Decide", q: "Dibujar el gráfico de gastos del mes", o: ["Frontend", "Backend", "Los dos"], a: 0, x: "Es para mostrar: frontend." },
    { k: "Decide", q: "Impedir que veas los gastos de otro usuario", o: ["Frontend", "Backend", "Los dos"], a: 1, x: "Autorización: tiene que ser segura, backend." },
    { k: "Decide", q: "Comprobar que el importe es positivo", o: ["Frontend", "Backend", "Los dos"], a: 2, x: "Frontend por comodidad, backend por seguridad." },
    { k: "Predice", q: "¿En qué orden se imprime?", code: "console.log('1');\nhttp.get(url).subscribe(() => {\n  console.log('2');\n});\nconsole.log('3');", o: ["1 2 3", "1 3 2", "3 1 2"], a: 1, x: "El subscribe espera a la respuesta; mientras, se imprime 3." },
    { k: "Predice", q: "¿Qué muestra la pantalla justo después de pulsar?", code: "cargando = true;\nhttp.get(url).subscribe(datos => {\n  lista = datos;\n  cargando = false;\n});\n// ← aquí", o: ["La lista", "El indicador de «cargando»", "Un error"], a: 1, x: "La respuesta aún no ha llegado: cargando sigue en true." }
  ] }
];
// Ids y categorías de cada ejercicio
const CAT = { Predice: "Leer código", Bug: "Leer código", Decide: "Decidir", Concepto: "Conceptos" };
LECCIONES.forEach(l => l.ex.forEach((e, j) => { e.id = l.id + "#" + j; e.cat = e.code ? "Leer código" : CAT[e.k] || "Conceptos"; }));
const EX = Object.fromEntries(LECCIONES.flatMap(l => l.ex.map(e => [e.id, e])));

const CHULETA = [
  { g: "Código", w: "Variable", d: "Caja con nombre que guarda un valor. let puede cambiar, const no.", e: "let saldo = 0;" },
  { g: "Código", w: "Tipos de datos", d: "number (número), string (texto), boolean (true/false).", e: "1800 · 'Nómina' · true" },
  { g: "Código", w: "Array", d: "Lista ordenada. El primer elemento es el 0.", e: "movs[0]" },
  { g: "Código", w: "Objeto", d: "Ficha con propiedades; se leen con punto.", e: "m.importe" },
  { g: "Código", w: "if / else", d: "Hace una cosa u otra según una condición.", e: "if (m.tipo === 'gasto') { … }" },
  { g: "Código", w: "=  vs  ===", d: "= guarda un valor. === compara y da true o false.", e: "saldo = 0  ·  a === b" },
  { g: "Código", w: "Bucle for…of", d: "Repite el bloque una vez por cada elemento.", e: "for (const m of movs) { … }" },
  { g: "Código", w: "Función", d: "Código con nombre: recibe parámetros y devuelve con return.", e: "function total(lista) { return … }" },
  { g: "Código", w: "Off-by-one", d: "Pasarse o quedarse corto por uno en un bucle.", e: "i <= length  →  una vuelta de más" },
  { g: "Web", w: "Método HTTP", d: "Va en la petición: GET leer, POST crear, PATCH modificar, DELETE borrar.", e: "GET /api/movimientos" },
  { g: "Web", w: "Código de estado", d: "Va en la respuesta: 2xx bien, 4xx cliente, 5xx servidor.", e: "201 · 401 · 404 · 422 · 500" },
  { g: "Web", w: "Endpoint", d: "Método + ruta: una operación concreta de la API.", e: "DELETE /api/movimientos/{id}" },
  { g: "Web", w: "Payload / cuerpo", d: "Los datos que viajan en la petición o respuesta.", e: "{ \"importe\": 12.5 }" },
  { g: "Web", w: "Cabecera (header)", d: "Información sobre la petición, no el contenido.", e: "Authorization: Bearer …" },
  { g: "Web", w: "Query param", d: "Filtros después del ? de la URL.", e: "?mes=2026-11" },
  { g: "Web", w: "Asíncrono", d: "Se lanza, el código sigue, y el resultado se gestiona al llegar.", e: "A · C · B" },
  { g: "Web", w: "Estado", d: "Los datos que tiene la app ahora y deciden lo que ves.", e: "lista, cargando, filtro" },
  { g: "Web", w: "Renderizar", d: "Pintar la interfaz a partir de los datos.", e: "Angular repinta la lista" },
  { g: "Web", w: "Persistir", d: "Guardar un dato para que sobreviva al cerrar la app.", e: "INSERT en la base de datos" },
  { g: "Web", w: "Autenticación vs autorización", d: "Quién eres (401) vs qué puedes hacer (403).", e: "Token · permisos" }
];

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

pintar();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
