(() => {
  "use strict";

  const STORAGE_KEY = "karlsc.cv.v1";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let data = null;
  let original = null;           // copia de karlsc.json para "Restablecer"
  const openItems = new Set();   // ítems desplegados en el editor ("lista-indice")

  /* ------------------------------------------------------------------
     Esquema del editor: define qué campos tiene cada sección.
     ------------------------------------------------------------------ */
  const LISTAS = {
    formacion: {
      titulo: "II. Formación académica",
      nuevo: "+ Agregar estudio",
      campos: [
        { k: "titulo", label: "Grado / Título / Programa", wide: true },
        { k: "institucion", label: "Institución", wide: true },
        { k: "grado", label: "Condición (Egresado, Licenciado…)" },
        { k: "fecha", label: "Año / Fecha" },
      ],
      etiqueta: (x) => [x.titulo || "Nuevo estudio", x.fecha],
    },
    experiencia: {
      titulo: "III. Experiencia profesional",
      nuevo: "+ Agregar experiencia",
      campos: [
        { k: "cargo", label: "Cargo" },
        { k: "entidad", label: "Entidad / Empresa" },
        { k: "desde", label: "Desde (dd/mm/aaaa)" },
        { k: "hasta", label: "Hasta (o «Presente»)" },
        { k: "sector", label: "Sector" },
        {
          k: "funciones", label: "Funciones principales", area: true, lines: true, wide: true, rows: 8,
          ayuda: "Una función por línea. Si empieza con «Título: descripción», el título se resalta en negrita.",
        },
      ],
      etiqueta: (x) => [x.cargo || "Nueva experiencia", [x.entidad, x.desde].filter(Boolean).join(" · ")],
    },
    capacitaciones: {
      titulo: "IV. Capacitaciones y certificaciones",
      nuevo: "+ Agregar capacitación",
      campos: [
        { k: "curso", label: "Nombre del curso", wide: true },
        { k: "institucion", label: "Institución", wide: true },
        { k: "tipo", label: "Tipo (Certificado, Constancia…)" },
        { k: "horas", label: "Horas (solo número)" },
        { k: "desde", label: "Desde" },
        { k: "hasta", label: "Hasta" },
      ],
      etiqueta: (x) => [x.curso || "Nueva capacitación", x.horas ? x.horas + " hrs" : ""],
    },
  };

  /* ------------------------------------------------------------------
     Carga de datos: localStorage → karlsc.json → karlsc.data.js
     ------------------------------------------------------------------ */
  async function cargarOriginal() {
    try {
      const r = await fetch("karlsc.json", { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } catch (e) {
      // Abierto con doble clic (file://) el navegador bloquea fetch: usamos la copia karlsc.data.js
      if (window.KARLSC_DATA) return JSON.parse(JSON.stringify(window.KARLSC_DATA));
      throw e;
    }
  }

  async function iniciar() {
    try {
      original = await cargarOriginal();
    } catch (e) {
      original = { perfil: {}, resumen: "", formacion: [], experiencia: [], capacitaciones: [], complementarios: [] };
      toast("No se pudo leer karlsc.json; empieza con un CV vacío");
    }
    try {
      const guardado = localStorage.getItem(STORAGE_KEY);
      data = guardado ? normalizar(JSON.parse(guardado)) : clonar(original);
    } catch (e) {
      data = clonar(original);
    }
    construirEditor();
    renderCV();
  }

  const clonar = (o) => JSON.parse(JSON.stringify(o));
  function normalizar(d) {
    d = d || {};
    d.perfil = d.perfil || {};
    d.resumen = d.resumen || "";
    ["formacion", "experiencia", "capacitaciones", "complementarios"].forEach((k) => {
      if (!Array.isArray(d[k])) d[k] = [];
    });
    d.experiencia.forEach((x) => { if (!Array.isArray(x.funciones)) x.funciones = []; });
    return d;
  }
  function guardar() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* foto muy grande */
      toast("No se pudo guardar en el navegador (¿foto muy pesada?). Usa Exportar JSON.");
    }
  }

  /* ------------------------------------------------------------------
     Editor
     ------------------------------------------------------------------ */
  function campoHTML(f, valor, ruta) {
    const v = f.lines ? (valor || []).join("\n") : (valor ?? "");
    const attrs = `data-path="${ruta}"${f.lines ? ' data-lines="1"' : ""}`;
    const control = f.area
      ? `<textarea ${attrs} rows="${f.rows || 3}">${esc(v)}</textarea>`
      : `<input type="text" ${attrs} value="${esc(v)}">`;
    return `<div class="field${f.wide ? " wide" : ""}"><label>${esc(f.label)}</label>${control}${f.ayuda ? `<p class="help">${esc(f.ayuda)}</p>` : ""}</div>`;
  }

  function itemHTML(lista, i, x, total) {
    const cfg = LISTAS[lista];
    const [t, sub] = cfg.etiqueta(x);
    const abierto = openItems.has(`${lista}-${i}`) ? " open" : "";
    const campos = cfg.campos.map((f) => campoHTML(f, x[f.k], `${lista}.${i}.${f.k}`)).join("");
    return `
      <details class="item" data-key="${lista}-${i}"${abierto}>
        <summary>
          <span class="t">${esc(t)}<small>${esc(sub || "")}</small></span>
          <span class="item-tools">
            <button type="button" class="mini" data-act="up" data-list="${lista}" data-i="${i}" title="Subir" ${i === 0 ? "disabled" : ""}>↑</button>
            <button type="button" class="mini" data-act="down" data-list="${lista}" data-i="${i}" title="Bajar" ${i === total - 1 ? "disabled" : ""}>↓</button>
            <button type="button" class="mini del" data-act="del" data-list="${lista}" data-i="${i}" title="Eliminar">✕</button>
          </span>
        </summary>
        <div class="item-body"><div class="grid">${campos}</div></div>
      </details>`;
  }

  function construirEditor() {
    const p = data.perfil;
    const perfilCampos = [
      ["nombres", "Nombres"], ["apellidos", "Apellidos"],
      ["titulo", "Título profesional / subtítulo", true],
      ["dni", "DNI"], ["ruc", "RUC"], ["celular", "Celular"], ["correo", "Correo"],
      ["distrito", "Distrito"], ["colegiatura", "Colegiatura", true],
    ].map(([k, label, wide]) => campoHTML({ label, wide }, p[k], `perfil.${k}`)).join("");

    const listas = Object.keys(LISTAS).map((l) => `
      <section class="card" id="sec-${l}">
        <h2>${LISTAS[l].titulo}</h2>
        <div class="card-body">
          ${data[l].map((x, i) => itemHTML(l, i, x, data[l].length)).join("")}
          <button type="button" class="add" data-act="add" data-list="${l}">${LISTAS[l].nuevo}</button>
        </div>
      </section>`).join("");

    $("#editor").innerHTML = `
      <section class="card" id="sec-perfil">
        <h2>Datos personales</h2>
        <div class="card-body"><div class="grid">
          <div class="foto-row">
            <img id="fotoPrev" alt="Foto" src="${esc(p.foto || "")}">
            <div>
              <label class="btn primary" style="cursor:pointer">Cambiar foto
                <input type="file" id="fileFoto" accept="image/*" hidden>
              </label>
              <button type="button" class="btn" id="btnQuitarFoto" style="color:var(--navy);border-color:var(--line)">Quitar</button>
              <p class="help">Se recorta en círculo en el CV.</p>
            </div>
          </div>
          ${perfilCampos}
        </div></div>
      </section>

      <section class="card" id="sec-resumen">
        <h2>I. Resumen</h2>
        <div class="card-body"><div class="field">
          <textarea data-path="resumen" rows="5">${esc(data.resumen)}</textarea>
        </div></div>
      </section>

      ${listas.replace(/(<section class="card" id="sec-capacitaciones">)/, "$1")}

      <section class="card" id="sec-complementarios">
        <h2>V. Estudios complementarios</h2>
        <div class="card-body"><div class="field">
          <textarea data-path="complementarios" data-lines="1" rows="4">${esc(data.complementarios.join("\n"))}</textarea>
          <p class="help">Un estudio por línea. Si queda vacío, la sección no aparece en el CV.</p>
        </div></div>
      </section>`;

    $("#editorNav").innerHTML = [
      ["perfil", "Datos personales"], ["resumen", "I. Resumen"], ["formacion", "II. Formación"],
      ["experiencia", "III. Experiencia"], ["capacitaciones", "IV. Capacitaciones"], ["complementarios", "V. Complementarios"],
    ].map(([id, t]) => `<a href="#sec-${id}" data-go="sec-${id}">${t}</a>`).join("");
  }

  function setPath(ruta, valor) {
    const partes = ruta.split(".");
    let o = data;
    for (let i = 0; i < partes.length - 1; i++) o = o[partes[i]];
    o[partes[partes.length - 1]] = valor;
  }

  /* Escritura en el editor → actualiza datos y vista previa sin perder el foco */
  $("#editor").addEventListener("input", (e) => {
    const el = e.target.closest("[data-path]");
    if (!el) return;
    const valor = el.dataset.lines
      ? el.value.split("\n").map((s) => s.trim()).filter(Boolean)
      : el.value;
    setPath(el.dataset.path, valor);
    // refresca el título del ítem desplegable
    const item = el.closest(".item");
    if (item) {
      const [lista, i] = item.dataset.key.split("-");
      const [t, sub] = LISTAS[lista].etiqueta(data[lista][+i]);
      $(".t", item).innerHTML = `${esc(t)}<small>${esc(sub || "")}</small>`;
    }
    guardar();
    renderCV();
  });

  /* Botones: agregar / eliminar / mover */
  $("#editor").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    e.preventDefault();
    const { act, list } = b.dataset;
    const i = +b.dataset.i;
    const arr = data[list];
    recordarAbiertos();
    if (act === "add") {
      const nuevo = {};
      LISTAS[list].campos.forEach((f) => { nuevo[f.k] = f.lines ? [] : ""; });
      arr.push(nuevo);
      openItems.add(`${list}-${arr.length - 1}`);
    } else if (act === "del") {
      if (!confirm("¿Eliminar este elemento?")) return;
      arr.splice(i, 1);
      reindexarAbiertos(list, (n) => (n === i ? null : n > i ? n - 1 : n));
    } else if (act === "up" || act === "down") {
      const j = act === "up" ? i - 1 : i + 1;
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      reindexarAbiertos(list, (n) => (n === i ? j : n === j ? i : n));
    }
    guardar();
    reconstruir();
  });

  function recordarAbiertos() {
    openItems.clear();
    $$(".item[open]").forEach((d) => openItems.add(d.dataset.key));
  }
  function reindexarAbiertos(lista, fn) {
    const nuevos = new Set();
    openItems.forEach((k) => {
      const [l, n] = k.split("-");
      if (l !== lista) return nuevos.add(k);
      const m = fn(+n);
      if (m !== null) nuevos.add(`${l}-${m}`);
    });
    openItems.clear();
    nuevos.forEach((k) => openItems.add(k));
  }
  function reconstruir() {
    const y = window.scrollY;
    construirEditor();
    renderCV();
    window.scrollTo(0, y);
  }

  /* Navegación lateral */
  $("#editorNav").addEventListener("click", (e) => {
    const a = e.target.closest("[data-go]");
    if (!a) return;
    e.preventDefault();
    document.getElementById(a.dataset.go).scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* Foto */
  $("#editor").addEventListener("change", (e) => {
    if (e.target.id !== "fileFoto" || !e.target.files[0]) return;
    const lector = new FileReader();
    lector.onload = () => {
      // reduce la imagen para que quepa en el almacenamiento del navegador
      const img = new Image();
      img.onload = () => {
        const lado = Math.min(img.width, img.height), max = 400;
        const c = document.createElement("canvas");
        c.width = c.height = Math.min(max, lado);
        c.getContext("2d").drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, c.width, c.height);
        data.perfil.foto = c.toDataURL("image/jpeg", 0.9);
        $("#fotoPrev").src = data.perfil.foto;
        guardar(); renderCV();
      };
      img.src = lector.result;
    };
    lector.readAsDataURL(e.target.files[0]);
  });
  $("#editor").addEventListener("click", (e) => {
    if (e.target.id !== "btnQuitarFoto") return;
    data.perfil.foto = "";
    $("#fotoPrev").removeAttribute("src");
    guardar(); renderCV();
  });

  /* ------------------------------------------------------------------
     Vista CV
     ------------------------------------------------------------------ */
  function funcionHTML(txt) {
    const i = txt.indexOf(":");
    if (i > 0 && i < 70) return `<li><b>${esc(txt.slice(0, i))}:</b>${esc(txt.slice(i + 1))}</li>`;
    return `<li>${esc(txt)}</li>`;
  }
  const unir = (arr, sep = '<span class="sep">|</span>') => arr.filter(Boolean).join(sep);

  function renderCV() {
    const p = data.perfil;
    const contacto = [
      ["DNI", p.dni], ["RUC", p.ruc], ["Celular", p.celular], ["Correo", p.correo], ["Distrito", p.distrito],
    ].filter(([, v]) => v).map(([k, v]) => `<span><b>${k}:</b>${esc(v)}</span>`).join("");

    const formacion = data.formacion.map((x) => `
      <div class="cv-item">
        <div class="cv-item-head"><h3>${esc(x.titulo)}</h3><span class="cv-fecha">${esc(x.fecha)}</span></div>
        <div class="cv-sub">${unir([esc(x.institucion), esc(x.grado)])}</div>
      </div>`).join("");

    const experiencia = data.experiencia.map((x) => `
      <div class="cv-item">
        <div class="cv-item-head">
          <h3>${esc(x.cargo)}</h3>
          <span class="cv-fecha">${esc(unirFechas(x.desde, x.hasta))}</span>
        </div>
        <div class="cv-sub">${unir([esc(x.entidad), esc(x.sector)])}</div>
        ${x.funciones.length ? `<ul>${x.funciones.map(funcionHTML).join("")}</ul>` : ""}
      </div>`).join("");

    const cursos = data.capacitaciones.map((x) => {
      const fechas = [x.desde, x.hasta].filter(Boolean).join(" – ");
      const tipo = [x.tipo, x.horas ? x.horas + " hrs" : ""].filter(Boolean).join(" · ");
      return `
      <div class="cv-curso">
        <b>${esc(x.curso)}</b>
        <span>${esc(x.institucion)}</span>
        <span><em>${esc(tipo)}</em>${fechas ? " · " + esc(fechas) : ""}</span>
      </div>`;
    }).join("");

    const sec = (titulo, html) => (html ? `<section class="cv-sec"><h2>${titulo}</h2>${html}</section>` : "");

    $("#cv").innerHTML = `
      <header class="cv-head">
        ${p.foto ? `<img class="cv-foto" src="${esc(p.foto)}" alt="Foto">` : ""}
        <div class="cv-id">
          <h1 class="cv-nombre">${esc(p.nombres)}</h1>
          <p class="cv-apellidos">${esc(p.apellidos)}</p>
          ${p.titulo ? `<p class="cv-titulo">${esc(p.titulo)}</p>` : ""}
        </div>
      </header>
      ${contacto ? `<div class="cv-contacto">${contacto}</div>` : ""}
      ${p.colegiatura ? `<div class="cv-colegiatura"><b>Colegiatura:</b> ${esc(p.colegiatura)}</div>` : ""}
      <div class="cv-body">
        ${sec("I. Resumen", data.resumen ? `<p class="cv-resumen">${esc(data.resumen)}</p>` : "")}
        ${sec("II. Formación académica", formacion)}
        ${sec("III. Experiencia profesional", experiencia)}
        ${sec("IV. Capacitaciones y certificaciones", cursos ? `<div class="cv-cursos">${cursos}</div>` : "")}
        ${sec("V. Estudios complementarios", data.complementarios.length ? `<ul class="cv-lista">${data.complementarios.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : "")}
      </div>`;
  }
  function unirFechas(d, h) {
    return [d, h].filter(Boolean).join(" – ");
  }

  /* ------------------------------------------------------------------
     Barra superior
     ------------------------------------------------------------------ */
  function mostrar(vista) {
    $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.vista === vista));
    $("#vista-editor").classList.toggle("active", vista === "editor");
    $("#vista-cv").classList.toggle("active", vista === "cv");
    window.scrollTo(0, 0);
  }
  $$(".tab").forEach((t) => t.addEventListener("click", () => mostrar(t.dataset.vista)));

  $("#btnImprimir").addEventListener("click", () => {
    mostrar("cv");
    setTimeout(() => window.print(), 150);
  });

  $("#btnExportar").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "karlsc.json";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("JSON descargado");
  });

  $("#fileImportar").addEventListener("change", (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        data = normalizar(JSON.parse(r.result));
        guardar(); openItems.clear(); reconstruir();
        toast("Datos importados");
      } catch (err) { toast("El archivo no es un JSON válido"); }
    };
    r.readAsText(f);
    e.target.value = "";
  });

  $("#btnReset").addEventListener("click", () => {
    if (!confirm("Se perderán los cambios y se volverá a los datos de karlsc.json. ¿Continuar?")) return;
    localStorage.removeItem(STORAGE_KEY);
    data = clonar(original);
    openItems.clear();
    reconstruir();
    toast("Datos restablecidos");
  });

  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }

  iniciar().then(() => { if (location.hash === "#cv") mostrar("cv"); });
})();
