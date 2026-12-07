/* ============================================================
   Escritorio interactivo — lógica principal
   ============================================================ */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const isDesk = () => matchMedia("(min-width: 992px)").matches;

  /* ---------- Datos del sitio ---------- */
  $$("[data-site]").forEach(el => { el.textContent = SITE[el.dataset.site] ?? ""; });
  // Contacto visible pero dibujado con CSS (no seleccionable ni arrastrable): el HTML nunca trae la dirección completa
  const partir = (el, a, sep, b) => { el.dataset.a = a; el.dataset.s = sep; el.dataset.b = b; };
  const mail = $("#mailLink"), tel = $("#telLink");
  partir(mail, SITE.emailU, "@", SITE.emailD);
  partir(tel, SITE.telefono.slice(0, 9), "", SITE.telefono.slice(9));
  const activar = (el, fn) => {
    el.addEventListener("click", fn);
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
    el.addEventListener("dragstart", e => e.preventDefault());
  };
  activar(mail, () => { location.href = "mailto:" + SITE.email; });
  activar(tel, () => { location.href = "tel:" + SITE.telefonoLink; });
  $$(".copy-mini").forEach(b => b.addEventListener("click", async () => {
    const esMail = b.dataset.copy === "mail";
    const txt = esMail ? SITE.email : SITE.telefono;
    let ok = false;
    try {
      if (!navigator.clipboard) throw 0;
      await Promise.race([navigator.clipboard.writeText(txt), new Promise((_, no) => setTimeout(no, 1200))]);
      ok = true;
    }
    catch {                                   // respaldo para navegadores o contextos sin Clipboard API
      const ta = document.createElement("textarea");
      ta.value = txt; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      ta.remove();
    }
    if (!ok) { aviso("No se pudo copiar automáticamente"); return; }
    aviso(esMail ? "Correo copiado" : "Teléfono copiado"); b.textContent = "¡Copiado!";
    setTimeout(() => { b.textContent = "Copiar"; }, 1600);
  }));
  $$("[data-link]").forEach(a => { a.href = SITE[a.dataset.link]; });
  $("#year").textContent = new Date().getFullYear();
  const pal = SITE.nombre.replace(/"[^"]*"/g, "").trim().split(/\s+/);
  $(".avatar").textContent = (pal[0][0] + pal[pal.length - 1][0]).toUpperCase();
  $("#marcas").innerHTML = MARCAS.map(m => `<span class="marca">${m}</span>`).join("");
  $("#sobreP1").textContent = CV.perfil;
  $("#sobreP2").textContent = CV.sobre2;

  /* ---------- Reloj y tema ---------- */
  const clock = $("#clock");
  const tick = () => { clock.textContent = new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }); };
  tick(); setInterval(tick, 20000);

  const root = document.documentElement;
  root.dataset.bsTheme = localStorage.getItem("tema") || "dark";
  $("#themeBtn").addEventListener("click", () => {
    root.dataset.bsTheme = root.dataset.bsTheme === "dark" ? "light" : "dark";
    localStorage.setItem("tema", root.dataset.bsTheme);
  });

  /* ---------- Aviso ---------- */
  const toast = new bootstrap.Toast($("#toast"), { delay: 1800 });
  const aviso = msg => { $("#toastMsg").textContent = msg; toast.show(); };

  /* ============================================================
     GESTOR DE VENTANAS
     ============================================================ */
  let zTop = 100, abiertas = 0;
  const wins = {};
  $$(".win").forEach(el => {
    const id = el.id.replace("win-", "");
    wins[id] = { el, abierta: false, min: false, max: false };
  });

  function foco(id) {
    Object.entries(wins).forEach(([k, w]) => w.el.classList.toggle("focus", k === id));
    wins[id].el.style.zIndex = ++zTop;
  }

  function actualizarDock() {
    $$("#dock [data-dock]").forEach(b => {
      const w = wins[b.dataset.dock];
      b.classList.toggle("on", w.abierta);
      b.classList.toggle("min", w.abierta && w.min);
    });
  }

  function abrir(id) {
    const w = wins[id]; if (!w) return;
    if (!w.abierta) {
      w.abierta = true; w.min = false;
      w.el.hidden = false;
      if (isDesk()) {
        const n = abiertas++ % 5;
        w.el.style.left = Math.min(innerWidth - 400, 90 + n * 34) + "px";
        w.el.style.top = (84 + n * 30) + "px";
      }
      w.el.classList.remove("closing");
      w.el.classList.add("opening");
      setTimeout(() => w.el.classList.remove("opening"), 300);
    } else if (w.min) {
      w.min = false; w.el.classList.remove("is-min");
    }
    foco(id); actualizarDock();
  }

  function cerrar(id) {
    const w = wins[id];
    w.el.classList.add("closing");
    setTimeout(() => {
      w.el.hidden = true; w.abierta = false; w.min = false; w.max = false;
      w.el.classList.remove("closing", "is-min", "is-max");
      actualizarDock();
    }, 180);
  }

  function minimizar(id) {
    const w = wins[id]; w.min = true; w.el.classList.add("is-min");
    w.el.classList.remove("focus"); actualizarDock();
  }

  function maximizar(id) {
    const w = wins[id]; w.max = !w.max; w.el.classList.toggle("is-max", w.max); foco(id);
  }

  document.addEventListener("click", e => {
    const op = e.target.closest("[data-open]");
    if (op) { abrir(op.dataset.open); return; }

    const dk = e.target.closest("[data-dock]");
    if (dk) {
      const id = dk.dataset.dock, w = wins[id];
      if (!w.abierta || w.min) abrir(id);
      else if (w.el.classList.contains("focus")) minimizar(id);
      else foco(id);
      return;
    }

    const act = e.target.closest("[data-act]");
    if (act) {
      const id = act.closest(".win").id.replace("win-", "");
      ({ close: cerrar, min: minimizar, max: maximizar })[act.dataset.act](id);
    }
  });

  // Enfocar al tocar una ventana
  $$(".win").forEach(el => el.addEventListener("pointerdown", () => {
    const id = el.id.replace("win-", ""); if (!wins[id].min) foco(id);
  }));

  // Esc cierra la ventana con foco
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || document.body.classList.contains("modal-open")) return;
    const id = Object.keys(wins).find(k => wins[k].el.classList.contains("focus"));
    if (id) cerrar(id);
  });

  // Arrastrar (solo escritorio)
  $$(".win-bar").forEach(bar => {
    const el = bar.parentElement;
    let dx = 0, dy = 0, ancho = 0, arrastrando = false, raf = 0, px = 0, py = 0;
    bar.addEventListener("pointerdown", e => {
      if (!isDesk() || e.target.closest("button") || el.classList.contains("is-max")) return;
      arrastrando = true;
      const r = el.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; ancho = r.width;   // lecturas una sola vez
      bar.setPointerCapture(e.pointerId); el.classList.add("dragging");
    });
    bar.addEventListener("pointermove", e => {
      if (!arrastrando) return;
      px = e.clientX; py = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {                // solo escrituras dentro del frame
        raf = 0;
        el.style.left = Math.min(Math.max(px - dx, -ancho + 120), innerWidth - 120) + "px";
        el.style.top = Math.min(Math.max(py - dy, 50), innerHeight - 80) + "px";
      });
    });
    const fin = () => { arrastrando = false; el.classList.remove("dragging"); };
    bar.addEventListener("pointerup", fin);
    bar.addEventListener("pointercancel", fin);
    bar.addEventListener("dblclick", e => { if (isDesk() && !e.target.closest("button")) maximizar(el.id.replace("win-", "")); });
  });

  /* ============================================================
     PROYECTOS (web + diseño gráfico) — datos en js/proyectos.js
     ============================================================ */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const th = src => src.replace("img/web/", "img/web/thumbs/");   // miniaturas 800px para tarjetas; el original queda para el modal
  const grid = $("#projGrid"), disGrid = $("#disGrid");
  const totalDis = DESIGN_GROUPS.reduce((n, g) => n + g.images.length, 0);
  $("#cntWeb").textContent = WEB_PROJECTS.length;
  $("#cntDis").textContent = totalDis;

  grid.innerHTML = WEB_PROJECTS.map((p, i) => `
    <div class="col-6 col-xl-4">
      <button class="proj-card" data-proj="${i}">
        <div class="proj-art"><img src="${esc(th(p.img))}" alt="Captura de ${esc(p.name)}" width="800" height="578" loading="lazy" decoding="async"></div>
        <div class="proj-info"><b>${esc(p.name)}</b><small>${p.tags.slice(0, 3).map(esc).join(" · ")}</small></div>
      </button>
    </div>`).join("");

  disGrid.innerHTML = DESIGN_GROUPS.map((g, gi) => `
    <h3 class="h6 mt-3 mb-2">${esc(g.label)} <span class="text-body-secondary fw-normal">· ${g.images.length}</span></h3>
    <div class="row g-2">${g.images.map((im, ii) => `
      <div class="col-4 col-xl-3"><button class="thumb" data-g="${gi}" data-i="${ii}" aria-label="${esc(im.title)}"><img src="${esc(im.src)}" alt="${esc(im.title)}" width="${im.w}" height="${im.h}" loading="lazy" decoding="async"></button></div>`).join("")}
    </div>`).join("");

  $("#projFilters").addEventListener("click", e => {
    const b = e.target.closest("[data-filter]"); if (!b) return;
    $$("#projFilters .btn").forEach(x => { x.classList.toggle("btn-primary", x === b); x.classList.toggle("btn-outline-secondary", x !== b); });
    const dis = b.dataset.filter === "diseno";
    grid.classList.toggle("d-none", dis); disGrid.classList.toggle("d-none", !dis);
    $(".win-body", wins.proyectos.el).scrollTop = 0;
  });

  // Detalle de proyecto web
  const modal = new bootstrap.Modal($("#projModal"));
  grid.addEventListener("click", e => {
    const c = e.target.closest("[data-proj]"); if (!c) return;
    const p = WEB_PROJECTS[c.dataset.proj];
    $("#pmTitle").textContent = p.name;
    $("#pmImg").src = p.img; $("#pmImg").alt = "Captura de " + p.name;
    $("#pmTags").innerHTML = p.tags.map(t => `<span class="badge text-bg-primary me-1">${esc(t)}</span>`).join("");
    $("#pmDesc").textContent = p.desc;
    const l = $("#pmLink"); l.hidden = !p.url || p.url === "#"; l.href = p.url;
    modal.show();
  });

  // Visor de diseño gráfico con navegación dentro de cada grupo
  const lightEl = $("#lightModal"), light = new bootstrap.Modal(lightEl);
  let lg = 0, li = 0;
  function verLight() {
    const g = DESIGN_GROUPS[lg], im = g.images[li];
    $("#lbTitle").textContent = `${g.label} — ${im.title}`;
    $("#lbImg").src = im.src; $("#lbImg").alt = im.title;
    $("#lbCap").textContent = im.caption;
    $("#lbCount").textContent = `${li + 1} / ${g.images.length}`;
  }
  const mover = d => { const n = DESIGN_GROUPS[lg].images.length; li = (li + d + n) % n; verLight(); };
  disGrid.addEventListener("click", e => {
    const t = e.target.closest("[data-g]"); if (!t) return;
    lg = +t.dataset.g; li = +t.dataset.i; verLight(); light.show();
  });
  $("#lbPrev").addEventListener("click", () => mover(-1));
  $("#lbNext").addEventListener("click", () => mover(1));
  lightEl.addEventListener("keydown", e => { if (e.key === "ArrowLeft") mover(-1); if (e.key === "ArrowRight") mover(1); });

  /* ============================================================
     CV
     ============================================================ */
  const linea = x => `<div class="tl-item"><div class="d-flex justify-content-between flex-wrap gap-1"><b>${esc(x.cargo)}</b><span class="text-body-secondary small">${esc(x.periodo)}</span></div><div class="small text-primary-emphasis">${esc(x.lugar)}</div><p class="mb-0 small">${esc(x.texto)}</p></div>`;
  $("#cvExp").innerHTML = `<div class="tl">${CV.experiencia.map(linea).join("")}</div>`;
  $("#cvEdu").innerHTML = `<div class="tl">${CV.estudios.map(linea).join("")}</div>`;
  $("#cvSkills").innerHTML = CV.stack.map(s => `
    <div class="mb-3"><div class="small text-body-secondary mb-1">${esc(s.grupo)}</div>
    <div class="d-flex flex-wrap gap-2">${s.items.map(i => `<span class="chip">${esc(i)}</span>`).join("")}</div></div>`).join("")
    + `<p class="small text-body-secondary mb-0">✦ en aprendizaje activo</p>`;

  /* ============================================================
     LABORATORIO: color + tipografía
     ============================================================ */
  const FUENTES = {
    "Moderna (sans)": "system-ui, 'Segoe UI', Roboto, sans-serif",
    "Clásica (serif)": "Georgia, 'Times New Roman', serif",
    "Técnica (mono)": "'Cascadia Code', Consolas, monospace",
    "Geométrica": "'Trebuchet MS', 'Gill Sans', sans-serif",
    "Impacto": "Impact, 'Arial Narrow Bold', sans-serif",
    "Humanista": "'Palatino Linotype', Palatino, serif"
  };
  ["labHead", "labBody"].forEach((id, i) => {
    $("#" + id).innerHTML = Object.keys(FUENTES).map(k => `<option>${k}</option>`).join("");
    $("#" + id).selectedIndex = i === 0 ? 1 : 0;
  });

  const hsl2hex = (h, s, l) => {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
    return "#" + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, "0")).join("");
  };
  const textoSobre = hex => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#111" : "#fff";
  };

  const paleta = (h, tipo) => {
    switch (tipo) {
      case "complementaria": return [[h, 70, 45], [h, 60, 70], [h + 180, 70, 50], [h + 180, 55, 78], [h, 15, 12]];
      case "triada": return [[h, 70, 50], [h + 120, 65, 52], [h + 240, 65, 55], [h, 30, 85], [h, 20, 12]];
      case "mono": return [[h, 70, 28], [h, 65, 45], [h, 60, 62], [h, 55, 80], [h, 40, 94]];
      default: return [[h, 72, 48], [h + 30, 70, 55], [h - 30, 68, 58], [h + 15, 45, 82], [h, 25, 12]];
    }
  };

  let colores = [];
  function labRender() {
    const h = +$("#labHue").value;
    $("#labHueOut").textContent = h;
    colores = paleta(h, $("#labHarm").value).map(c => hsl2hex(...c));
    $("#labSwatches").innerHTML = colores.map(c => `<button class="swatch" style="background:${c};color:${textoSobre(c)}" data-hex="${c}" title="Copiar ${c}">${c}</button>`).join("");
    const p = $("#labPreview").style;
    p.setProperty("--c1", colores[0]); p.setProperty("--c2", colores[1]);
    p.setProperty("--c3", colores[2]); p.setProperty("--c4", colores[3]);
    p.setProperty("--c5", colores[4]);
    p.setProperty("--on1", textoSobre(colores[0]));
    p.setProperty("--fh", FUENTES[$("#labHead").value]);
    p.setProperty("--fb", FUENTES[$("#labBody").value]);
    p.setProperty("--fs", $("#labScale").value + "px");
  }
  ["labHue", "labHarm", "labHead", "labBody", "labScale"].forEach(id => $("#" + id).addEventListener("input", labRender));
  $("#labRandom").addEventListener("click", () => {
    $("#labHue").value = Math.floor(Math.random() * 360);
    $("#labHarm").selectedIndex = Math.floor(Math.random() * 4);
    $("#labHead").selectedIndex = Math.floor(Math.random() * 6);
    $("#labBody").selectedIndex = Math.floor(Math.random() * 6);
    labRender();
  });
  const copiar = async (txt, msg) => {
    try { await navigator.clipboard.writeText(txt); aviso(msg); }
    catch { aviso("No se pudo copiar automáticamente"); }
  };
  $("#labSwatches").addEventListener("click", e => {
    const b = e.target.closest("[data-hex]"); if (b) copiar(b.dataset.hex, "Copiado " + b.dataset.hex);
  });
  $("#labCopy").addEventListener("click", () => {
    copiar(`:root {\n${colores.map((c, i) => `  --color-${i + 1}: ${c};`).join("\n")}\n  --fuente-titulos: ${FUENTES[$("#labHead").value]};\n  --fuente-texto: ${FUENTES[$("#labBody").value]};\n}`, "CSS copiado");
  });
  labRender();

  /* ============================================================
     CONTACTO
     ============================================================ */
  $("#contactForm").addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.target, btn = $("#cBtn");
    if (!f.checkValidity()) { f.classList.add("was-validated"); return; }
    btn.disabled = true; btn.textContent = "Enviando…";
    try {
      const r = await fetch(SITE.formspree, { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(r.status);
      f.reset(); f.classList.remove("was-validated");
      aviso("¡Mensaje enviado! Te responderé pronto.");
    } catch {
      // Sin conexión o bloqueado: caer a correo
      const cuerpo = encodeURIComponent(`${$("#cMsg").value}\n\n— ${$("#cNombre").value} (${$("#cMail").value})`);
      location.href = `mailto:${SITE.email}?subject=${encodeURIComponent("Contacto desde el portafolio")}&body=${cuerpo}`;
      aviso("No se pudo enviar; abriendo tu correo…");
    } finally { btn.disabled = false; btn.textContent = "Enviar mensaje"; }
  });

  /* ============================================================
     HERO: revelador código ↔ diseño
     ============================================================ */
  const tpl = $("#stageTpl");
  const rev = $("#reveal"), rng = $("#revealRange");
  $(".layer-design", rev).appendChild(tpl.content.cloneNode(true));
  const wire = $(".layer-code", rev);
  wire.appendChild(tpl.content.cloneNode(true));
  wire.firstElementChild.classList.add("wire");

  const setPos = v => { v = Math.max(0, Math.min(100, v)); rev.style.setProperty("--pos", v + "%"); rng.value = v; };
  let revR = null, revRaf = 0, revX = 0;                 // rect en caché: se mide al entrar, no en cada movimiento
  const medirRev = () => { revR = rev.getBoundingClientRect(); };
  const desdeX = x => {
    revX = x; if (revRaf) return;
    revRaf = requestAnimationFrame(() => { revRaf = 0; if (!revR) medirRev(); setPos((revX - revR.left) / revR.width * 100); });
  };
  rev.addEventListener("pointerenter", medirRev);
  addEventListener("resize", () => { revR = null; }, { passive: true });
  rev.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || e.buttons) desdeX(e.clientX); });
  rev.addEventListener("pointerdown", e => { medirRev(); if (e.target !== rng) desdeX(e.clientX); });
  rng.addEventListener("input", () => setPos(+rng.value));
  // Pequeña animación de entrada
  let t0 = null;
  const intro = ts => { t0 ??= ts; const k = Math.min((ts - t0) / 1400, 1); setPos(90 - 40 * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(intro); };
  requestAnimationFrame(intro);

  /* ============================================================
     SECCIONES DE VENTA
     ============================================================ */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // WhatsApp y correo
  const waURL = "https://wa.me/" + SITE.telefonoLink.replace(/\D/g, "") + "?text=" + encodeURIComponent(WA_MENSAJE);
  $$("[data-wa]").forEach(a => { a.href = waURL; });
  $("#mailBtn").addEventListener("click", e => { e.preventDefault(); location.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent("Consulta desde tu portafolio"); });

  // Ir a una sección
  document.addEventListener("click", e => {
    const g = e.target.closest("[data-goto]"); if (!g) return;
    Object.keys(wins).forEach(k => { if (wins[k].abierta && !wins[k].min) minimizar(k); });
    document.getElementById(g.dataset.goto)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });

  // Servicios
  $("#servGrid").innerHTML = SERVICIOS.map(s => `
    <div class="col-md-6 col-lg-4 rv"><article class="serv tilt h-100">
      <i class="ic ic-a">${s.ic}</i><h3 class="h5">${esc(s.titulo)}</h3><p class="text-body-secondary">${esc(s.texto)}</p>
      <ul class="ticks">${s.puntos.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
    </article></div>`).join("") + `
    <div class="col-md-6 col-lg-4 rv"><article class="serv serv-cta h-100">
      <h3 class="h4">¿No ves lo que buscas?</h3><p>Cuéntame tu idea: si se puede diseñar o programar, lo resolvemos.</p>
      <a class="btn btn-light px-4 magnetic" data-wa target="_blank" rel="noopener" href="${waURL}">Hablemos →</a>
    </article></div>`;

  // Casos
  $("#casosGrid").innerHTML = CASOS.map((c, i) => {
    const p = WEB_PROJECTS.find(x => x.name === c.nombre) || {};
    return `<div class="col-lg-6 rv"><article class="caso tilt h-100">
      <div class="caso-img">${p.img ? `<img src="${esc(th(p.img))}" alt="Captura de ${esc(p.name)}" width="800" height="578" loading="lazy" decoding="async">` : ""}<span class="badge text-bg-primary">${esc(c.etiqueta)}</span></div>
      <div class="caso-body">
        <h3 class="h5">${esc(p.name || c.nombre)}</h3>
        <p class="mb-1"><b class="lab">Desafío</b> ${esc(c.reto)}</p>
        <p class="mb-1"><b class="lab">Solución</b> ${esc(c.solucion)}</p>
        <p class="mb-3"><b class="lab ok">Resultado</b> ${esc(c.resultado)}</p>
        ${p.url && p.url !== "#" ? `<a class="small fw-semibold" href="${esc(p.url)}" target="_blank" rel="noopener">Visitar el sitio →</a>` : ""}
      </div></article></div>`;
  }).join("");

  // Comparativa + evidencia medida
  const col = COMPARATIVA.columnas;
  $("#compTabla").innerHTML = `
    <div class="comp-row comp-head" role="row"><div role="columnheader"></div><div role="columnheader">${esc(col[0])}</div><div role="columnheader">${esc(col[1])}</div><div role="columnheader" class="me">${esc(col[2])}</div></div>`
    + COMPARATIVA.filas.map(f => `
    <div class="comp-row" role="row"><div class="comp-c" role="rowheader">${esc(f.c)}</div>
      <div data-l="${esc(col[0])}" role="cell"><span class="x">✕</span>${esc(f.a)}</div>
      <div data-l="${esc(col[1])}" role="cell"><span class="x">–</span>${esc(f.b)}</div>
      <div class="me" data-l="${esc(col[2])}" role="cell"><span class="v">✓</span>${esc(f.y)}</div></div>`).join("");
  $("#evidencia").innerHTML = `
    <div class="evid-in"><div class="evid-txt"><b>Medido, no prometido.</b><br><span class="text-body-secondary small">${esc(EVIDENCIA.nota)} · <a href="${esc(EVIDENCIA.url)}" target="_blank" rel="noopener">${esc(EVIDENCIA.sitio)}</a> · ${esc(EVIDENCIA.fecha)}</span></div>
    <div class="evid-nums">${EVIDENCIA.items.map(i => `<div class="ring" style="--p:${i.v}"><b data-n="${i.v}">${i.v}</b><span>${esc(i.t)}</span></div>`).join("")}</div></div>`;

  // Testimonios (solo si hay)
  if (TESTIMONIOS.length) {
    $("#testimonios").hidden = false;
    $("#testGrid").innerHTML = TESTIMONIOS.map(t => `<div class="col-md-6 col-lg-4 rv"><figure class="serv h-100 mb-0"><blockquote class="mb-3">“${esc(t.texto)}”</blockquote><figcaption class="small"><b>${esc(t.nombre)}</b><br><span class="text-body-secondary">${esc(t.cargo)}</span></figcaption></figure></div>`).join("");
  }

  // Garantías
  $("#garGrid").innerHTML = GARANTIAS.map(g => `<div class="col-sm-6 col-lg-3 rv"><div class="step gar h-100"><i class="ic ic-a">${g.ic}</i><h3 class="h5">${esc(g.t)}</h3><p class="mb-0 text-body-secondary">${esc(g.d)}</p></div></div>`).join("");

  // Por qué yo, proceso, FAQ
  $("#porqueGrid").innerHTML = POR_QUE.map((p, i) => `<div class="col-md-6 rv"><div class="why h-100"><span class="why-n">${i + 1}</span><div><h3 class="h5 mb-1">${esc(p.t)}</h3><p class="mb-0 text-body-secondary">${esc(p.d)}</p></div></div></div>`).join("");
  $("#procGrid").innerHTML = PROCESO.map(p => `<div class="col-sm-6 col-lg-3 rv"><div class="step h-100"><span class="step-n">${p.n}</span><h3 class="h5">${esc(p.t)}</h3><p class="mb-0 text-body-secondary">${esc(p.d)}</p></div></div>`).join("");
  $("#faqAcc").innerHTML = FAQ.map((f, i) => `<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button ${i ? "collapsed" : ""}" type="button" data-bs-toggle="collapse" data-bs-target="#fq${i}" aria-expanded="${i ? "false" : "true"}">${esc(f.q)}</button></h3><div id="fq${i}" class="accordion-collapse collapse ${i ? "" : "show"}" data-bs-parent="#faqAcc"><div class="accordion-body">${esc(f.a)}</div></div></div>`).join("");

  // Inclinación 3D suave en tarjetas
  // Solo con ratón real. El rect se mide una vez al entrar (no en cada movimiento) y la escritura va en requestAnimationFrame.
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const seguir = (el, aplicar) => {
      let r = null, raf = 0, cx = 0, cy = 0;
      el.addEventListener("pointerenter", () => { r = el.getBoundingClientRect(); });
      el.addEventListener("pointermove", e => {
        cx = e.clientX; cy = e.clientY;
        if (raf) return;
        raf = requestAnimationFrame(() => { raf = 0; if (!r) r = el.getBoundingClientRect(); aplicar(el, r, cx, cy); });
      });
      el.addEventListener("pointerleave", () => { cancelAnimationFrame(raf); raf = 0; r = null; el.style.transform = ""; });
    };
    $$(".tilt").forEach(el => seguir(el, (el, r, cx, cy) => {
      const x = (cx - r.left) / r.width - .5, y = (cy - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
    }));
    // Botones "magnéticos"
    $$(".magnetic").forEach(b => seguir(b, (b, r, cx, cy) => {
      b.style.transform = `translate(${(cx - r.left - r.width / 2) * .15}px, ${(cy - r.top - r.height / 2) * .25}px)`;
    }));
  }

  // Entrada del hero y contadores: van de inmediato (son lo primero que se ve; si se retrasaran, parpadearían).
  if (window.gsap && !reduce) {
    const movil = matchMedia("(max-width: 767px)").matches;
    gsap.from(".hero .col-lg-6:first-child > *", { y: movil ? 16 : 28, opacity: 0, duration: .8, stagger: .08, ease: "power3.out", delay: .1 });
    $$(".stat-n").forEach(el => {
      const m = el.textContent.match(/^(\d+)(.*)$/); if (!m) return;
      const o = { v: 0 };
      gsap.to(o, { v: +m[1], duration: 1.6, ease: "power2.out", delay: .5, onUpdate: () => { el.textContent = Math.round(o.v) + m[2]; } });
    });
  }

  // Animaciones al hacer scroll (GSAP).
  // Se inician tras "load" y en un momento libre del hilo principal; gsap.matchMedia las ajusta por dispositivo.
  const iniciarAnim = () => {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();

    // Sin animaciones si el usuario pidió menos movimiento (no se crea nada)
    mm.add({ ok: "(prefers-reduced-motion: no-preference)", movil: "(max-width: 767px)" }, ctx => {
      const { ok, movil } = ctx.conditions;
      if (!ok) return;

      // Lectura de todos los rects primero, escrituras después (un solo reflow)
      const rvs = $$(".rv");
      const vh = innerHeight;
      const visibles = rvs.map(el => el.getBoundingClientRect().top < vh * .9);
      const futuros = rvs.filter((_, i) => !visibles[i]);

      if (movil) {
        // Móvil: un único ScrollTrigger por lotes, sin scrub ni pin
        gsap.set(futuros, { y: 20, opacity: 0 });
        ScrollTrigger.batch(futuros, {
          start: "top 92%", once: true,
          onEnter: lote => gsap.to(lote, { y: 0, opacity: 1, duration: .5, ease: "power2.out", stagger: .06, overwrite: true })
        });
      } else {
        // Escritorio: igual que antes
        rvs.forEach((el, i) => {
          if (visibles[i]) return;                       // ya está en pantalla: no se reanima (evita parpadeo)
          gsap.from(el, { y: 36, opacity: 0, duration: .8, ease: "power3.out", delay: (i % 3) * .08, scrollTrigger: { trigger: el, start: "top 90%", once: true } });
        });
      }

    });

    ScrollTrigger.refresh();                              // una sola vez, al final
  };
  const alCargar = () => ("requestIdleCallback" in window ? requestIdleCallback(iniciarAnim, { timeout: 1500 }) : setTimeout(iniciarAnim, 200));
  if (document.readyState === "complete") alCargar(); else addEventListener("load", alCargar, { once: true });

  // Enlace directo: index.html#cv abre esa ventana (proyectos, sobre, cv, lab)
  const hash = location.hash.slice(1);
  if (wins[hash]) abrir(hash);
})();
