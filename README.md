# Laboratorio de Interacción Planta-Ambiente (IPA)

Sitio web del Laboratorio de Interacción Planta-Ambiente, Departamento de Agronomía, Facultad de Ciencias, Universidad de La Serena (Campus Limarí, Ovalle). Responsable: Dr. Marco Garrido-Salinas.

Dirección prevista: https://marco-garrido-salinas.github.io/LabIPA/

## Cómo está armado

Es un sitio estático, sin compilación: GitHub Pages publica los archivos tal como están.

| Ruta | Contenido |
| --- | --- |
| `index.html` | Textos y estructura de las 6 secciones (Inicio, Investigación, Equipo, Servicios y vinculación, Oferta de tesis y trabajos, Contacto) y de las subpáginas Publicaciones completas y Perfil completo |
| `assets/css/sitio.css` | Diseño: paleta del laboratorio, tipografías Figtree y Source Serif 4, modo claro y oscuro |
| `assets/js/sitio.js` | Navegación y lectura de los datos |
| `assets/img/` | Logos, fotos, retratos e imágenes de noticias (optimizadas para la web) |
| `datos/equipo.json` | Integrantes y alumni (solo con autorización firmada) |
| `datos/noticias.json` | Noticias; la portada muestra las tres más recientes |
| `datos/publicaciones.json` | Artículos, libros y manuscritos en preparación |
| `datos/proyectos.json` | Proyectos en curso en la ULS |
| `datos/programas.json` | Programas de postgrado |
| `datos/contacto.json` | Enlaces del formulario de Microsoft Forms |
| `AGENTE.md` | Procedimiento del agente que actualiza el sitio cada viernes |

## Cómo se actualiza

Cada viernes a las 14:00 (hora de Chile) un agente de Claude revisa la carpeta "Laboratorio IPA" en OneDrive, prepara los cambios en una rama nueva y abre un pull request. Nada se publica hasta que Marco lo aprueba y lo fusiona (merge) con `main`. El procedimiento completo está en `AGENTE.md`.

## Activar GitHub Pages (una vez)

Después de fusionar el primer pull request: Settings → Pages → Build and deployment → Source: "Deploy from a branch" → Branch: `main`, carpeta `/ (root)` → Save. En uno o dos minutos el sitio queda en la dirección de arriba.

## Ver el sitio en el computador

Los datos se leen con `fetch`, así que abrir `index.html` con doble clic no muestra el equipo ni las noticias. Desde la carpeta del repositorio: `python -m http.server` y luego abrir http://localhost:8000.
