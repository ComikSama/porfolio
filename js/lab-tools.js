/* ============================================================
   Laboratorio — herramientas que le sirven al visitante
   1) Imágenes → WebP   2) Medidas de impresión
   Todo corre en el navegador; no se sube nada.
   ============================================================ */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (n, d = 0) => Number(n).toLocaleString("es-CL", { maximumFractionDigits: d });
  const aviso = msg => {
    $("#toastMsg").textContent = msg;
    bootstrap.Toast.getOrCreateInstance($("#toast"), { delay: 1800 }).show();
  };
  const copiar = async (txt, msg) => {
    try { await navigator.clipboard.writeText(txt); aviso(msg); }
    catch { aviso("No se pudo copiar automáticamente"); }
  };
  const kb = b => b >= 1048576 ? fmt(b / 1048576, 2) + " MB" : fmt(b / 1024, 0) + " KB";

  /* ---------------- 1) Imágenes → WebP ---------------- */
  const items = [];            // { name, bitmap, size, blob, url }
  let run = 0, timer;

  const drop = $("#imgDrop"), input = $("#imgFiles"), list = $("#imgList"), allBtn = $("#imgAll");

  function cargar(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => { URL.revokeObjectURL(url); res(im); };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error("imagen no válida")); };
      im.src = url;
    });
  }

  async function agregar(files) {
    const ok = [...files].filter(f => /^image\/(png|jpeg|webp)$/.test(f.type));
    if (!ok.length) { aviso("Usa imágenes PNG, JPG o WebP"); return; }
    for (const f of ok) {
      try { items.push({ name: f.name, size: f.size, bitmap: await cargar(f) }); }
      catch { aviso("No pude leer " + f.name); }
    }
    procesar();
  }

  function codificar(bm, tipo, q, maxW) {
    let w = bm.naturalWidth, h = bm.naturalHeight;
    if (maxW && w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d");
    if (tipo === "image/jpeg") { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); }
    x.drawImage(bm, 0, 0, w, h);
    return new Promise(r => c.toBlob(b => r({ blob: b, w, h }), tipo, q));
  }

  async function procesar() {
    const id = ++run;
    const tipo = $("#imgFmt").value, q = +$("#imgQ").value / 100, maxW = +$("#imgW").value;
    for (const it of items) {
      const r = await codificar(it.bitmap, tipo, q, maxW);
      if (id !== run) return;                       // llegó un cambio más reciente
      if (it.url) URL.revokeObjectURL(it.url);
      Object.assign(it, r, { url: URL.createObjectURL(r.blob) });
    }
    pintar();
  }

  const nombreSalida = it => it.name.replace(/\.[^.]+$/, "") + (it.blob.type === "image/webp" ? ".webp" : it.blob.type === "image/jpeg" ? ".jpg" : ".png");

  function pintar() {
    allBtn.hidden = items.length < 2;
    list.innerHTML = items.map((it, i) => {
      const ahorro = Math.round((1 - it.blob.size / it.size) * 100);
      const peor = it.blob.size >= it.size;
      return `<div class="img-row">
        <img src="${it.url}" alt="" width="44" height="44">
        <div class="img-meta"><b title="${esc(it.name)}">${esc(it.name)}</b>
          <small>${kb(it.size)} → <b>${kb(it.blob.size)}</b> · ${it.w}×${it.h}px</small></div>
        <span class="badge ${peor ? "text-bg-secondary" : "text-bg-success"}">${peor ? "ya estaba optimizada" : "−" + ahorro + "%"}</span>
        <a class="btn btn-sm btn-outline-secondary" href="${it.url}" download="${esc(nombreSalida(it))}">Descargar</a>
        <button class="btn btn-sm btn-ghost" data-rm="${i}" aria-label="Quitar ${esc(it.name)}">✕</button>
      </div>`;
    }).join("");
  }

  list.addEventListener("click", e => {
    const b = e.target.closest("[data-rm]"); if (!b) return;
    const [it] = items.splice(+b.dataset.rm, 1);
    if (it.url) URL.revokeObjectURL(it.url);
    pintar();
  });
  allBtn.addEventListener("click", () => {
    items.forEach((it, i) => setTimeout(() => {
      const a = document.createElement("a"); a.href = it.url; a.download = nombreSalida(it); a.click();
    }, i * 250));
  });
  input.addEventListener("change", () => { agregar(input.files); input.value = ""; });
  ["dragenter", "dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", e => agregar(e.dataTransfer.files));
  ["imgFmt", "imgW", "imgQ"].forEach(id => $("#" + id).addEventListener("input", () => {
    $("#imgQOut").textContent = $("#imgQ").value;
    clearTimeout(timer); timer = setTimeout(() => items.length && procesar(), 180);
  }));

  /* ---------------- 2) Medidas de impresión ---------------- */
  const PRESETS = [
    { n: "Tarjeta", w: 9, h: 5, d: 0.3 }, { n: "Flyer A5", w: 14.8, h: 21, d: 0.4 },
    { n: "Afiche A3", w: 29.7, h: 42, d: 1.5 }, { n: "Letrero 1 × 0,7 m", w: 100, h: 70, d: 2 },
    { n: "Gigantografía 3 × 2 m", w: 300, h: 200, d: 5 }
  ];
  $("#prPresets").innerHTML = PRESETS.map((p, i) => `<button class="btn btn-sm btn-outline-secondary" data-pr="${i}">${p.n}</button>`).join("");
  $("#prPresets").addEventListener("click", e => {
    const b = e.target.closest("[data-pr]"); if (!b) return;
    const p = PRESETS[b.dataset.pr];
    $("#prW").value = p.w; $("#prH").value = p.h; $("#prD").value = p.d; imp();
  });

  let ultimo = "";
  function imp() {
    const w = +$("#prW").value, h = +$("#prH").value, d = +$("#prD").value;
    if (!(w > 0 && h > 0 && d > 0)) { $("#prOut").innerHTML = `<p class="text-body-secondary mb-0">Ingresa medidas válidas.</p>`; ultimo = ""; return; }
    const sang = $("#prBleed").checked ? 0.6 : 0;           // 3 mm por lado = 0,6 cm
    // El ojo distingue ~1 minuto de arco: a mayor distancia, menos dpi bastan.
    const dpiVista = Math.round(1 / ((d / 0.0254) * Math.tan(Math.PI / 10800)));
    const dpiOjo = Math.min(300, Math.max(10, dpiVista));   // lo que el ojo distingue a esa distancia
    const dpiArch = Math.max(72, dpiOjo);                   // lo que se pide en el archivo: 72 dpi mínimo
    const W = w + sang, H = h + sang;
    const px = (cm, r) => Math.round(cm / 2.54 * r);
    const pw = px(W, dpiArch), ph = px(H, dpiArch), mp = pw * ph / 1e6;
    const p300 = `${fmt(px(W, 300))} × ${fmt(px(H, 300))} px`;
    ultimo = `Impresión ${fmt(w, 1)} × ${fmt(h, 1)} cm, visto desde ${fmt(d, 1)} m${sang ? " (con sangrado de 3 mm)" : ""}: resolución suficiente ${dpiOjo} dpi; archivo a mínimo ${dpiArch} dpi → ${fmt(pw)} × ${fmt(ph)} px.`;
    $("#prOut").innerHTML = `
      <div class="pr-grid">
        <div><small>Resolución suficiente</small><b>${dpiOjo} dpi</b></div>
        <div><small>Tu archivo a ${dpiArch} dpi${sang ? " (con sangrado)" : ""}</small><b>${fmt(pw)} × ${fmt(ph)} px</b></div>
        <div><small>Equivale a</small><b>${fmt(mp, 1)} megapíxeles</b></div>
      </div>
      <div class="pr-note" role="note">
        <span class="pr-note-ic" aria-hidden="true">⚠</span>
        <div><b>Importante:</b> aunque a esa distancia el ojo no note más detalle, <b>siempre es recomendable trabajar a un mínimo de 72 dpi</b>. Es lo que piden las imprentas y, además, te da margen para reencuadrar, ampliar o corregir sin que se pixele: un buen trabajo se entrega con respaldo.</div>
      </div>
      <p class="small text-body-secondary mt-2 mb-0">${dpiVista >= 300 ? "Se ve de muy cerca: usa 300 dpi." : `A ${fmt(d, 1)} m el ojo distingue hasta ~${dpiOjo} dpi; subir a 300 dpi (${p300}) solo haría el archivo más pesado.`}
      Trabaja en <b>CMYK</b> y deja los textos en curvas o vectores.</p>`;
  }
  ["prW", "prH", "prD", "prBleed"].forEach(id => $("#" + id).addEventListener("input", imp));
  $("#prCopy").addEventListener("click", () => ultimo ? copiar(ultimo, "Medidas copiadas") : aviso("Ingresa medidas válidas"));
  imp();
})();
