/* Sitio del Laboratorio de Interacción Planta-Ambiente (IPA)
   Los contenidos que cambian (equipo, noticias, publicaciones, proyectos, programas, enlaces de contacto,
   docencia y fotos están en la carpeta datos/. Este archivo los lee y arma las secciones.
   Lo usan las dos versiones del sitio: index.html (español) y en/index.html (inglés). En los datos, el texto en
   inglés va en el mismo registro con el sufijo _en (por ejemplo, titulo y titulo_en); si falta, se muestra el español. */
(function () {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  /* ---------- Idioma ---------- */
  const EN = document.documentElement.lang === "en";
  const RAIZ = EN ? "../" : "";
  const t = (o, campo) => (EN && o[campo + "_en"]) || o[campo] || "";
  const T = EN ? {
    linea: "Line", eje: "Cross-cutting theme", otras: "Other", todos: "All", todas: "All",
    sinArticulos: "No articles match this combination of filters.",
    mostrando: (n, m) => `Showing ${n} of ${m} articles`,
    retrato: "Portrait of", perfil: "Professional profile", hoy: "Now:", programa: "View programme",
    grupos: { "Investigación": "Researchers and professional staff", "Estudiantes": "Students", "Practicantes": "Interns" },
    sinAlumni: "Our alumni will appear here soon.", mapa: "The map is shown on the published site."
  } : {
    linea: "Línea", eje: "Eje transversal", otras: "Otras", todos: "Todos", todas: "Todas",
    sinArticulos: "No hay artículos con esta combinación de filtros.",
    mostrando: (n, m) => `Mostrando ${n} de ${m} artículos`,
    retrato: "Retrato de", perfil: "Perfil profesional", hoy: "Hoy:", programa: "Ver programa",
    grupos: { "Investigación": "Investigadores y profesionales", "Estudiantes": "Estudiantes y tesistas", "Practicantes": "Practicantes" },
    sinAlumni: "Pronto publicaremos aquí a nuestros alumni.", mapa: "El mapa se ve en el sitio publicado."
  };

  /* ---------- Navegación entre secciones ---------- */
  const PAGES = ["inicio", "investigacion", "equipo", "servicios", "tesis", "contacto", "publicaciones", "perfil"];
  const SUB = { "linea-1": "investigacion", "linea-2": "investigacion", "linea-3": "investigacion", "eje": "investigacion",
    "proyectos": "investigacion", "lineas": "investigacion", "alumni": "equipo", "postgrado": "tesis" };
  const NAVPARENT = { publicaciones: "investigacion", perfil: "equipo" };
  function go(id) {
    const page = PAGES.includes(id) ? id : (SUB[id] || "inicio");
    PAGES.forEach(p => { $("#p-" + p).hidden = (p !== page); });
    $$("#nav a").forEach(a => {
      const cur = a.dataset.go === (NAVPARENT[page] || page);
      cur ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
    $("#nav").classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded", "false");
    const target = (id !== page) ? document.getElementById(id) : null;
    if (target) { if (target.tagName === "DETAILS") target.open = true; requestAnimationFrame(() => target.scrollIntoView({ block: "start" })); }
    else window.scrollTo(0, 0);
    try { history.replaceState(null, "", "#" + id); } catch (e) {}
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[data-go]"); if (!a) return;
    e.preventDefault(); go(a.dataset.go);
  });
  $("#menuBtn").addEventListener("click", () => {
    const o = $("#nav").classList.toggle("open"); $("#menuBtn").setAttribute("aria-expanded", o);
  });
  const h0 = (location.hash || "").slice(1);
  go(h0 && (PAGES.includes(h0) || SUB[h0]) ? h0 : "inicio");

  /* El cambio de idioma mantiene la sección que se está mirando */
  $$("a[data-idioma]").forEach(a => a.addEventListener("click", () => { a.href = a.href.split("#")[0] + location.hash; }));
  $("#anio").textContent = Math.max(2026, new Date().getFullYear());

  /* ---------- Datos ---------- */
  const LNAME = { "1": T.linea + " 1", "2": T.linea + " 2", "3": T.linea + " 3", "eje": T.eje, "otras": T.otras };
  const LCLS = { "1": "c1", "2": "c2", "3": "c3", "eje": "ce", "otras": "co" };
  const cargar = n => (window.__DATOS && window.__DATOS[n]) ? Promise.resolve(window.__DATOS[n])
    : fetch(RAIZ + "datos/" + n + ".json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(n); return r.json(); });
  const ext = ' target="_blank" rel="noopener"';
  const img = src => /^(data|blob|https?):/.test(src) ? src : RAIZ + src;
  /* "2027-01-14" → 14 de enero de 2027; "2026-12" → diciembre de 2026; otro texto queda igual */
  function fecha(f) {
    const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(f || ""); if (!m) return f || "";
    const d = new Date(+m[1], +m[2] - 1, +(m[3] || 1));
    return d.toLocaleDateString(EN ? "en-GB" : "es-CL", m[3] ? { day: "numeric", month: "long", year: "numeric" } : { month: "long", year: "numeric" });
  }

  function pubItem(p) {
    const tags = (p.lineas || []).map(k => `<span class="tag ${LCLS[k]}">${LNAME[k]}</span>`).join("");
    const doi = p.doi ? `<a href="https://doi.org/${p.doi}"${ext}>doi:${p.doi}</a>` : "";
    const ti = p.doi ? `<a href="https://doi.org/${p.doi}"${ext} style="color:inherit;text-decoration:none">${p.titulo}</a>` : p.titulo;
    const fuente = p.revista ? `<em>${p.revista}</em>${p.volumen ? " " + p.volumen : ""}` : (p.editorial || "");
    return `<li class="pub"><span class="yr">${p.anio}</span><span class="ti">${ti}</span><span class="au">${p.autores}</span><span class="src"><span>${fuente}</span>${doi}${tags ? `<span class="tags">${tags}</span>` : ""}</span></li>`;
  }

  function publicaciones(P) {
    const A = P.articulos;
    $("#pubsRecientes").innerHTML = A.filter(p => p.anio === Math.max(...A.map(x => x.anio))).map(pubItem).join("");
    $("#libros").innerHTML = P.libros.map(pubItem).join("");
    $$("ul.rel").forEach(ul => {
      const k = ul.dataset.rel === "e" ? "eje" : ul.dataset.rel;
      const items = A.filter(p => p.cita_corta && p.lineas.includes(k))
        .map(p => `<li><a href="https://doi.org/${p.doi}"${ext}>${p.titulo}</a> <span class="who">(${EN ? p.cita_corta.replace(" y ", " and ") : p.cita_corta})</span></li>`);
      (P.en_preparacion || []).filter(x => x.lineas.includes(k)).forEach(x => items.push(`<li>${t(x, "texto")}</li>`));
      ul.innerHTML = items.join("");
    });
    const anios = [...new Set(A.map(p => p.anio))].sort((a, b) => b - a);
    const recientes = anios.filter(a => a >= 2020);
    const YEARS = [["todos", T.todos], ...recientes.map(a => [String(a), String(a)]), ["old", "2013–2019"]];
    const LINES = [["todas", T.todas, ""]].concat(["1", "2", "3", "eje", "otras"].map(k => [k, LNAME[k], LCLS[k]]));
    let fy = "todos", fl = "todas";
    $("#fAnio").insertAdjacentHTML("beforeend", YEARS.map(([v, n]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="${v === fy}">${n}</button>`).join(""));
    $("#fLinea").insertAdjacentHTML("beforeend", LINES.map(([v, n, c]) => `<button type="button" class="chip ${c}" data-v="${v}" aria-pressed="${v === fl}">${c ? '<span class="dot"></span>' : ""}${n}</button>`).join(""));
    function render() {
      const list = A.filter(p => (fy === "todos" || (fy === "old" ? p.anio < 2020 : String(p.anio) === fy)) && (fl === "todas" || p.lineas.includes(fl)));
      $("#pubsTodas").innerHTML = list.map(pubItem).join("") || `<li class="pub"><span></span><span class="muted">${T.sinArticulos}</span></li>`;
      $("#pubCount").textContent = T.mostrando(list.length, A.length);
    }
    function bind(sel, set) {
      $(sel).addEventListener("click", e => {
        const b = e.target.closest(".chip"); if (!b) return;
        set(b.dataset.v); $$(sel + " .chip").forEach(x => x.setAttribute("aria-pressed", x === b)); render();
      });
    }
    bind("#fAnio", v => fy = v); bind("#fLinea", v => fl = v); render();
  }

  function proyectos(P) {
    $("#tProyectos").innerHTML = P.proyectos.map(p => `<tr><td><strong>${t(p, "titulo")}</strong></td><td>${t(p, "fuente")}</td><td>${t(p, "rol")}</td><td class="num">${p.periodo}</td><td><span class="tag ${LCLS[p.linea]}">${LNAME[p.linea]}</span></td></tr>`).join("");
    $("#perfilProyectos").innerHTML = P.proyectos.map(p => `<li>${t(p, "titulo")} (${t(p, "fuente")}), ${t(p, "rol").toLowerCase()}, ${p.periodo}.</li>`).join("");
  }

  const ini = n => n.split(" ").filter(w => /^[A-ZÁÉÍÓÚÑ]/.test(w)).map(w => w[0]).slice(0, 2).join("");
  function tarjeta(m) {
    const foto = m.foto ? `<div class="avatar foto"><img src="${img(m.foto)}" alt="${T.retrato} ${m.nombre}" loading="lazy"></div>` : `<div class="avatar" aria-hidden="true">${ini(m.nombre)}</div>`;
    const linea = t(m, "linea_de_trabajo"), hoy = t(m, "ocupacion_actual");
    const periodo = (m.inicio || m.termino) ? `<span class="inst">${[m.inicio, m.termino].filter(Boolean).map(fecha).join(" – ")}</span>` : "";
    return `<div class="miembro">${foto}<h4>${m.nombre}</h4><span class="rol">${t(m, "rol")}</span>${m.institucion ? `<span class="inst">${t(m, "institucion")}</span>` : ""}${linea ? `<span class="linea-trab">${linea}</span>` : ""}${periodo}${hoy ? `<span class="linea-trab muted">${T.hoy} ${hoy}</span>` : ""}${m.enlace ? `<a class="enlace" href="${m.enlace}"${ext}>${T.perfil} →</a>` : ""}</div>`;
  }
  /* Los practicantes entran y salen solos: se muestran entre "inicio" y "termino" (AAAA-MM-DD o AAAA-MM) */
  function vigente(m) {
    if (m.grupo !== "Practicantes") return true;
    const d = new Date(), hoy = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    return (!m.inicio || hoy.slice(0, m.inicio.length) >= m.inicio) && (!m.termino || hoy.slice(0, m.termino.length) <= m.termino);
  }
  function equipo(E) {
    const orden = (a, b) => (a.orden || 99) - (b.orden || 99);
    $("#equipo").innerHTML = Object.entries(T.grupos).map(([g, titulo]) => {
      const xs = E.integrantes.filter(m => m.grupo === g && vigente(m)).sort(orden);
      return xs.length ? `<div class="grupo-t">${titulo}</div><div class="equipo">${xs.map(tarjeta).join("")}</div>` : "";
    }).join("");
    $("#alumniLista").innerHTML = E.alumni.length ? `<div class="equipo">${E.alumni.sort(orden).map(tarjeta).join("")}</div>` : `<p class="vacio">${T.sinAlumni}</p>`;
  }

  function docencia(D) {
    $("#asignaturas").innerHTML = D.asignaturas.slice().sort((a, b) => a.orden - b.orden).map(a => `<div>${t(a, "nombre")}<small>${t(a, "carrera")}</small>${t(a, "descripcion") ? `<p>${t(a, "descripcion")}</p>` : ""}</div>`).join("");
  }

  function fotos(F) {
    $("#galeria").innerHTML = F.vinculacion.map(f => `<figure><img src="${img(f.imagen)}" alt="${t(f, "alt")}" loading="lazy"><figcaption>${t(f, "pie")}</figcaption></figure>`).join("");
  }

  function noticias(N) {
    const xs = N.noticias.slice().sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 3);
    $("#noticias").innerHTML = xs.map(n => `<article class="noticia">${n.imagen ? `<img src="${img(n.imagen)}" alt="${t(n, "alt")}" loading="lazy">` : ""}<span class="meta">${t(n, "fecha_texto")} · ${t(n, "tipo")}</span><h3>${t(n, "titulo")}</h3><p>${t(n, "texto")}</p>${(n.enlaces || []).map(l => `<a class="linkmore" href="${l.url}"${ext}>${t(l, "texto")} →</a>`).join("")}</article>`).join("");
  }

  function programas(P) {
    $("#programas").innerHTML = P.programas.map(p => `<article class="prog"><div class="logo"><img class="logo-claro" src="${img(p.logo_claro)}" alt="${t(p, "alt")}"><img class="logo-oscuro" src="${img(p.logo_oscuro)}" alt="${t(p, "alt")}"></div><span class="rolp">${t(p, "participacion")}</span><h3>${t(p, "nombre")}</h3><span class="inst">${t(p, "institucion")}</span><a class="btn ghost" href="${p.url}"${ext}>${T.programa} <span class="arr">→</span></a></article>`).join("");
  }

  /* data-forms="formulario | servicio | postular" en cada enlace */
  function contacto(C) {
    $$("a[data-forms]").forEach(a => { a.href = C[a.dataset.forms]; });
    if (window.__VISTA_PREVIA) $("#mapa").outerHTML = `<p class="vacio">${T.mapa}</p>`;
  }

  const tareas = { publicaciones, proyectos, equipo, docencia, fotos, noticias, programas, contacto };
  Object.entries(tareas).forEach(([n, f]) => cargar(n).then(f).catch(err => console.error("No se pudo cargar datos/" + n + ".json", err)));
})();
