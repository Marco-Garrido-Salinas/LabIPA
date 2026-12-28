# Agente semanal del sitio del Laboratorio IPA

Procedimiento que sigue Claude cada viernes a las 14:00 (America/Santiago) para llevar al sitio lo nuevo de la carpeta del laboratorio. Lo acordó Marco Garrido-Salinas el 11-12-2026. Cualquier cambio a este procedimiento se hace con un pull request, como el resto del sitio.

## Principios

1. **Nada se publica sin aprobación.** El agente trabaja en una rama nueva y abre un pull request (PR) hacia `main`. Nunca hace push a `main`, nunca fusiona y nunca borra ramas ni archivos de la carpeta.
2. **Si hay dudas, se pregunta.** Lo que no esté claro (fechas, autorizaciones, pies de foto, nombres) no se publica: queda como pregunta en la descripción del PR y en los pendientes del registro.
3. **Privacidad.** Nadie aparece sin formulario y solo con lo que autorizó (nombre y línea, foto, enlace). Nunca se publican correos ni teléfonos personales. El único teléfono del sitio es el de la oficina. El repositorio es público: ningún archivo, mensaje de commit ni PR nombra a personas sin formulario ni copia documentos de la carpeta; esas preguntas van en el resumen para Marco y en el registro.
4. **Fuentes verificables.** Las publicaciones llevan DOI comprobado en doi.org o Crossref. Las noticias se redactan solo con lo que dicen los archivos de la carpeta.

## Dónde está cada cosa

- **Carpeta del laboratorio** (en el computador de Marco, se lee con las herramientas del computador vinculado): `C:\Users\mgarr\OneDrive - Universidad de La Serena\Laboratorio IPA`. Si no está conectada, pedir acceso a esa ruta (`~/OneDrive - Universidad de La Serena/Laboratorio IPA`).
- **Registro del proyecto**: `REGISTRO_Laboratorio_IPA.md` en la raíz de esa carpeta y en el proyecto "Laboratorio IPA" de claude.ai (`claude/REGISTRO_Laboratorio_IPA.md`). Leerlo al empezar: trae decisiones, reglas de estilo y pendientes.
- **Repositorio**: `Marco-Garrido-Salinas/LabIPA` (este). La tarea requiere el computador de Marco y por eso no puede llevar el repositorio fijo: en cada corrida se adjunta con la herramienta para agregar repositorios, con permiso de escritura (push), y se clona. Si no se puede adjuntar, no seguir a medias: informar a Marco qué error dio.
- **Estado de la revisión anterior**: `.agente/archivos_revisados.json` en este repositorio (huella de la ruta de cada archivo revisado y su fecha de modificación). Se usa con `.agente/comparar_carpeta.py`.

Los archivos de OneDrive pueden no estar descargados en el equipo: para leerlos hay que traerlos al espacio de trabajo (staging), que los descarga. No leerlos con la terminal del computador si dan "Invalid argument".

## De la carpeta al sitio

| En la carpeta | En el sitio | Cómo |
| --- | --- | --- |
| `Materiales web/01_Integrantes/Activos/<Apellido_Nombre>/ficha.txt` | `datos/equipo.json` → `integrantes` | Una entrada por ficha con `formulario` distinto de `pendiente`. Campos: nombre, grupo (Investigación, Estudiantes o Practicantes), rol, institucion, linea_de_trabajo, orden. `foto` solo si `autoriza_foto: sí`; `enlace` solo si `autoriza_enlace: sí` |
| `Materiales web/01_Integrantes/Alumni/<Apellido_Nombre>/ficha.txt` | `datos/equipo.json` → `alumni` | Igual, más `inicio`, `termino` y `ocupacion_actual`. Si una persona pasó de Activos a Alumni, se mueve su entrada y su foto se mantiene |
| Fichas con `grupo: Practicantes` | `datos/equipo.json` → `integrantes` | Igual que las demás, con `inicio` y `termino` en formato AAAA-MM-DD (en la ficha pueden venir como DD-MM-AAAA). El sitio muestra al practicante solo entre esas fechas, sin esperar otra actualización. Si faltan fechas, preguntar en el PR. Cuando `termino` ya pasó: si la carpeta sigue en `Activos`, quitar la entrada de `integrantes`; si Marco la movió a `Alumni`, pasarla a `alumni` |
| Foto dentro de la carpeta de cada persona | `assets/img/equipo/Apellido_Nombre.jpg` | Recorte cuadrado centrado en el rostro, 240 × 240 px, JPG calidad 80 |
| `Materiales web/01_Integrantes/Responsable/` | `assets/img/equipo/Garrido_Marco.jpg` | 4:5, 480 × 600 px |
| `Materiales web/02_Fotos_web/Portada`, `Investigacion` (L1, L2, L3, L4 = eje), `Servicios_y_equipos` | `assets/img/fotos/` y el `alt` de cada foto en `index.html` y `en/index.html` | Ancho máximo 1000 px (portada) o 800 px (resto), JPG calidad 70–75. Cada foto lleva al lado un `.txt` con el mismo nombre (ver "Descripciones en .txt"). Reemplazar una foto solo si Marco dejó una nueva o cambió `publicar` |
| `Materiales web/02_Fotos_web/Vinculacion` | `datos/fotos.json` → `vinculacion` y `assets/img/fotos/` | Una entrada por foto con `publicar: sí`, según `orden`: imagen, origen (nombre del archivo en la carpeta), pie y alt, con su versión en inglés. 800 px de ancho |
| `Materiales web/03_Docencia_y_tesis/Asignaturas/*.txt` | `datos/docencia.json` | Un archivo por asignatura con `publicar: sí`: nombre, carrera, descripcion y orden. Sin descripción, la tarjeta muestra solo el nombre. Si se agrega o quita una asignatura, actualizar también la frase del perfil completo en ambos idiomas |
| `Materiales web/05_Vinculacion_y_noticias/` (subcarpeta por actividad), `Vinculación con el medio/Notas de prensa/`, `Vinculación con el medio/Apariciones en prensa y redes institucionales/Indice_apariciones_prensa_VcM.xlsx` | `datos/noticias.json` y `assets/img/noticias/` | Una noticia por actividad nueva: id `AAAA-MM-tema`, fecha (AAAA-MM-DD), fecha_texto, tipo, título, texto de 2 a 4 oraciones, imagen 720 px de ancho, alt y enlaces. Si falta la fecha, preguntar en el PR y no publicar la noticia |
| `Artículos-Investigación/` (PDF nuevos) | `datos/publicaciones.json` → `articulos` | Año, autores (formato del archivo), título completo con nombres científicos en `<i>`, revista, volumen, DOI verificado y líneas (1, 2, 3, eje u otras). Si la línea no es evidente, preguntar. No subir los PDF |
| Proyectos nuevos o terminados (registro, documento de identidad) | `datos/proyectos.json` | Solo proyectos en curso en la ULS; sin montos ni socios |
| `Materiales web/07_Formulario_contacto/enlaces.txt` | `datos/contacto.json` | formulario, servicio y postular |
| Nueva versión de `Identidad_Laboratorio_IPA_ES_vN.docx` o cambios de texto que Marco pida en el registro | `index.html` y `en/index.html` | Cambiar solo los textos afectados, en los dos idiomas, manteniendo estructura y diseño. Explicar cada cambio en el PR |
| `Logos Postgrado/` y cambios de programas | `datos/programas.json` y `assets/img/logos/` | Versión clara y oscura de cada logo, sin fondo blanco detrás |

## Descripciones en .txt

- Cada foto de `02_Fotos_web` tiene un `.txt` con el mismo nombre en la misma carpeta (`f6135808.jpg` → `f6135808.txt`), con los campos `pie`, `descripcion`, `publicar`, `orden`, `pie_en` y `descripcion_en`. Las líneas que empiezan con `#` son ayuda y no se leen. Los archivos están en UTF-8.
- `pie` es el texto visible bajo la foto; `descripcion` es el texto alternativo (`alt`). Si Marco cambia uno de los dos, el sitio se cambia igual, aunque la foto no haya cambiado. Se publican como él los escribió, corrigiendo solo erratas evidentes.
- Si llega una foto sin `.txt`, crear el archivo desde `_PLANTILLA_foto.txt` con una propuesta de `descripcion`, `publicar: no`, y preguntar en el PR por el pie. No inventar lugares, fechas ni actividades.
- Los campos `_en` son opcionales: si están vacíos, traducir el español; si Marco los llenó, usar los suyos.

## Versión en inglés

- El sitio tiene dos páginas con la misma estructura: `index.html` (español) y `en/index.html` (inglés). Comparten `assets/` y `datos/`. En los datos, el inglés va en el mismo registro con el sufijo `_en`.
- **Todo cambio de texto o de datos se hace en los dos idiomas, en el mismo PR.** El español es el original; la traducción es equivalente, no literal, y explica lo local cuando hace falta.
- Nombre en inglés: Plant–Environment Interaction Laboratory (IPA Lab); nunca "IPA" sola en títulos. Ortografía británica (programme, modelling). Los nombres de instituciones chilenas se dejan en español (Universidad de La Serena), y las unidades se traducen (Department of Agronomy, Faculty of Science).
- Términos fijos: línea = line; eje transversal = cross-cutting theme; huerto = orchard; territorio = region; vinculación con el medio = outreach; pasantía = research stay; práctica = internship; tesista = thesis student; practicante = intern; claustro = core faculty; fuente–sumidero = source–sink.
- Los títulos de artículos y libros quedan en su idioma original. Si un enlace lleva a una página en español, agregar "(in Spanish)".
- Comprobar con `python3 .agente/comparar_idiomas.py`.

## Estilo

- Primera persona plural ("estudiamos", "presentamos"); español de Chile; oraciones directas.
- Nombre científico en cursiva la primera vez que aparece una especie.
- Citas con autor y año entre paréntesis junto a la frase, por ejemplo (Garrido-Salinas et al., 2026).
- El apellido del responsable es Garrido-Salinas (Garrido es el paterno).
- No cambiar paleta, tipografías ni diseño sin que Marco lo pida.

## Paso a paso

1. Leer el registro y este archivo. Adjuntar el repositorio con push, clonarlo y crear la rama `actualizacion/AAAA-MM-DD`. Si ya hay un PR del agente abierto y sin fusionar, trabajar sobre esa rama y agregar commits, en vez de abrir otro.
2. Listar la carpeta completa, guardar el listado fuera del repositorio y compararlo con `python3 .agente/comparar_carpeta.py listado.json` para saber qué es nuevo o cambió.
3. Traer solo los archivos necesarios, aplicar la tabla de arriba y actualizar la base con `--guardar`.
4. Revisar antes de publicar:
   - JSON válidos, `node --check assets/js/sitio.js` y `python3 .agente/comparar_idiomas.py`.
   - Servir el sitio (`python3 -m http.server`) y abrirlo con Playwright en escritorio (1360 px) y celular (400 px), en modo claro y oscuro, en español y en inglés: sin desborde horizontal, sin errores de JavaScript, cada sección con su contenido (integrantes, alumni, asignaturas, galería, noticias, programas, publicaciones).
   - Mirar al menos una captura de cada sección que cambió.
   - Comprobar que ninguna persona aparezca sin formulario y que no haya correos ni teléfonos personales.
   - Imágenes nuevas de 300 KB como máximo.
5. Commit con un mensaje claro en español y push de la rama. Abrir el PR con título `Actualización semanal AAAA-MM-DD` y esta descripción:
   - **Cambios**: lista por sección.
   - **Preguntas para Marco**: lo que quedó fuera por dudas.
   - **Revisión hecha**: qué se comprobó.
6. Agregar una línea en la bitácora del registro (en la carpeta y en el proyecto de claude.ai) y actualizar sus pendientes. Antes de escribir el registro, volver a leerlo: otros chats también lo editan.
7. Terminar con un resumen breve para Marco: enlace al PR, cambios y preguntas.

Si no hay nada nuevo, no abrir PR: solo informar "Sin cambios esta semana" y anotarlo en la bitácora.

Si el computador no responde (apagado, sin internet o con la app de Claude cerrada), no hacer cambios: informar a Marco que la revisión no se pudo hacer y que se repetirá el viernes siguiente, o antes si él lo pide.
