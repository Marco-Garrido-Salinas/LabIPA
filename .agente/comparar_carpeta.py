"""Compara la carpeta Laboratorio IPA con la última revisión. El repositorio es público, así que las rutas se guardan
como huellas (sha256) y no como nombres.
Uso: python3 .agente/comparar_carpeta.py listado.json            muestra lo nuevo y lo que cambió
     python3 .agente/comparar_carpeta.py listado.json --guardar  además deja el listado como nueva base
listado.json es el resultado de listar la carpeta completa (entries con name, type y mtimeMs)."""
import datetime, hashlib, json, sys

BASE = ".agente/archivos_revisados.json"
IGNORAR = {"REGISTRO_Laboratorio_IPA.md"}  # el agente lo edita en cada corrida
huella = lambda ruta: hashlib.sha256(ruta.encode("utf-8")).hexdigest()[:20]

d = json.load(open(sys.argv[1], encoding="utf-8"))
if isinstance(d, list): d = json.loads(d[0]["text"])
if d.get("truncated"): print("AVISO: el listado viene incompleto; listar también las subcarpetas.")
ahora = {e["name"]: int(e["mtimeMs"]) for e in d["entries"] if e["type"] == "file" and e["name"] not in IGNORAR}
base = json.load(open(BASE, encoding="utf-8"))
antes = base["archivos"]
for ruta, t in sorted(ahora.items()):
    h = huella(ruta)
    if h not in antes: print("NUEVO  ", ruta)
    elif abs(antes[h] - t) > 2000: print("CAMBIÓ ", ruta)
faltan = len(set(antes) - {huella(r) for r in ahora})
print(f"{len(ahora)} archivos; {faltan} de la revisión anterior ya no están o cambiaron de lugar.")
if "--guardar" in sys.argv:
    base = {"_nota": "Archivos ya revisados: huella de la ruta -> fecha de modificación (ms). Ver comparar_carpeta.py.",
            "revisado": datetime.date.today().isoformat(), "archivos": dict(sorted((huella(r), t) for r, t in ahora.items()))}
    json.dump(base, open(BASE, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
