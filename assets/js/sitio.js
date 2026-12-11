/* Sitio del Laboratorio de Interacción Planta-Ambiente (IPA)
   Los contenidos que cambian (equipo, noticias, publicaciones, proyectos, programas y enlaces de contacto)
   están en la carpeta datos/. Este archivo los lee y arma las secciones. */
(function () {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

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

  /* ---------- Idioma (por ahora solo el menú) ---------- */
  function setLang(l) {
    document.documentElement.lang = l;
    $("#langEs").setAttribute("aria-pressed", l === "es"); $("#langEn").setAttribute("aria-pressed", l === "en");
    $$("#nav a").forEach(a => a.textContent = a.dataset[l]);
    $("#enBanner").hidden = (l !== "en");
  }
  $("#langEs").addEventListener("click", () => setLang("es"));
  $("#langEn").addEventListener("click", () => setLang("en"));

  /* ---------- Datos ---------- */
  const LNAME = { "1": "Línea 1", "2": "Línea 2", "3": "Línea 3", "eje": "Eje transversal", "otras": "Otras" };
  const LCLS = { "1": "c1", "2": "c2", "3": "c3", "eje": "ce", "otras": "co" };
  const cargar = n => (window.__DATOS && window.__DATOS[n]) ? Promise.resolve(window.__DATOS[n])
    : fetch("datos/" + n + ".json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(n); return r.json(); });
  const ext = ' target="_blank" rel="noopener"';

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
        .map(p => `<li><a href="https://doi.org/${p.doi}"${ext}>${p.titulo}</a> <span class="who">(${p.cita_corta})</span></li>`);
      (P.en_preparacion || []).filter(x => x.lineas.includes(k)).forEach(x => items.push(`<li>${x.texto}</li>`));
      ul.innerHTML = items.join("");
    });
    const anios = [...new Set(A.map(p => p.anio))].sort((a, b) => b - a);
    const recientes = anios.filter(a => a >= 2020);
    const YEARS = [["todos", "Todos"], ...recientes.map(a => [String(a), String(a)]), ["old", "2013–2019"]];
    const LINES = [["todas", "Todas", ""], ["1", "Línea 1", "c1"], ["2", "Línea 2", "c2"], ["3", "Línea 3", "c3"], ["eje", "Eje transversal", "ce"], ["otras", "Otras", "co"]];
    let fy = "todos", fl = "todas";
    $("#fAnio").insertAdjacentHTML("beforeend", YEARS.map(([v, t]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="${v === fy}">${t}</button>`).join(""));
    $("#fLinea").insertAdjacentHTML("beforeend", LINES.map(([v, t, c]) => `<button type="button" class="chip ${c}" data-v="${v}" aria-pressed="${v === fl}">${c ? '<span class="dot"></span>' : ""}${t}</button>`).join(""));
    function render() {
      const list = A.filter(p => (fy === "todos" || (fy === "old" ? p.anio < 2020 : String(p.anio) === fy)) && (fl === "todas" || p.lineas.includes(fl)));
      $("#pubsTodas").innerHTML = list.map(pubItem).join("") || `<li class="pub"><span></span><span class="muted">No hay artículos con esta combinación de filtros.</span></li>`;
      $("#pubCount").textContent = `Mostrando ${list.length} de ${A.length} artículos`;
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
    $("#tProyectos").innerHTML = P.proyectos.map(p => `<tr><td><strong>${p.titulo}</strong></td><td>${p.fuente}</td><td>${p.rol}</td><td class="num">${p.periodo}</td><td><span class="tag ${LCLS[p.linea]}">${LNAME[p.linea]}</span></td></tr>`).join("");
    $("#perfilProyectos").innerHTML = P.proyectos.map(p => `<li>${p.titulo} (${p.fuente}), ${p.rol.toLowerCase()}, ${p.periodo}.</li>`).join("");
  }

  const ini = n => n.split(" ").filter(w => /^[A-ZÁÉÍÓÚÑ]/.test(w)).map(w => w[0]).slice(0, 2).join("");
  function tarjeta(m) {
    const foto = m.foto ? `<div class="avatar foto"><img src="${m.foto}" alt="Retrato de ${m.nombre}" loading="lazy"></div>` : `<div class="avatar" aria-hidden="true">${ini(m.nombre)}</div>`;
    const periodo = (m.inicio || m.termino) ? `<span class="inst">${[m.inicio, m.termino].filter(Boolean).join(" – ")}</span>` : "";
    return `<div class="miembro">${foto}<h4>${m.nombre}</h4><span class="rol">${m.rol}</span>${m.institucion ? `<span class="inst">${m.institucion}</span>` : ""}${m.linea_de_trabajo ? `<span class="linea-trab">${m.linea_de_trabajo}</span>` : ""}${periodo}${m.ocupacion_actual ? `<span class="linea-trab muted">Hoy: ${m.ocupacion_actual}</span>` : ""}${m.enlace ? `<a class="enlace" href="${m.enlace}"${ext}>Perfil profesional →</a>` : ""}</div>`;
  }
  function equipo(E) {
    const orden = (a, b) => (a.orden || 99) - (b.orden || 99);
    $("#equipo").innerHTML = [["Investigación", "Investigadores y profesionales"], ["Estudiantes", "Estudiantes y tesistas"]]
      .map(([g, t]) => {
        const xs = E.integrantes.filter(m => m.grupo === g).sort(orden);
        return xs.length ? `<div class="grupo-t">${t}</div><div class="equipo">${xs.map(tarjeta).join("")}</div>` : "";
      }).join("");
    $("#alumniLista").innerHTML = E.alumni.length ? `<div class="equipo">${E.alumni.sort(orden).map(tarjeta).join("")}</div>`
      : `<p class="vacio">Pronto publicaremos aquí a nuestros alumni.</p>`;
  }

  function noticias(N) {
    const xs = N.noticias.slice().sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 3);
    $("#noticias").innerHTML = xs.map(n => `<article class="noticia">${n.imagen ? `<img src="${n.imagen}" alt="${n.alt || ""}" loading="lazy">` : ""}<span class="meta">${n.fecha_texto} · ${n.tipo}</span><h3>${n.titulo}</h3><p>${n.texto}</p>${(n.enlaces || []).map(l => `<a class="linkmore" href="${l.url}"${ext}>${l.texto} →</a>`).join("")}</article>`).join("");
  }

  function programas(P) {
    $("#programas").innerHTML = P.programas.map(p => `<article class="prog"><div class="logo"><img class="logo-claro" src="${p.logo_claro}" alt="${p.alt}"><img class="logo-oscuro" src="${p.logo_oscuro}" alt="${p.alt}"></div><span class="rolp">${p.participacion}</span><h3>${p.nombre}</h3><span class="inst">${p.institucion}</span><a class="btn ghost" href="${p.url}"${ext}>Ver programa <span class="arr">→</span></a></article>`).join("");
  }

  function contacto(C) {
    $$('a[data-forms="servicio"]').forEach(a => a.href = C.servicio);
    $$('a[data-forms="postular"]').forEach(a => a.href = C.postular);
    $("#formsLink").href = C.formulario;
    if (window.__VISTA_PREVIA) { $("#formsFrame").hidden = true; $("#formsAlt").innerHTML = `El formulario se ve insertado en el sitio publicado. <a href="${C.formulario}"${ext}>Abrir el formulario →</a>`; }
    else $("#formsFrame").src = C.insertar;
  }

  const tareas = { publicaciones, proyectos, equipo, noticias, programas, contacto };
  Object.entries(tareas).forEach(([n, f]) => cargar(n).then(f).catch(err => console.error("No se pudo cargar datos/" + n + ".json", err)));
})();
