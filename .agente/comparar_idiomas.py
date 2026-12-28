"""Comprueba que index.html y en/index.html tengan la misma estructura y que los datos traigan su versión en inglés.
Uso, desde la raíz del repositorio: python3 .agente/comparar_idiomas.py"""
import json, re, sys
from html.parser import HTMLParser

class Estructura(HTMLParser):
    def __init__(self):
        super().__init__(); self.x = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html" or "data-idioma" in a: return
        self.x.append((tag, a.get("id"), a.get("class"), a.get("data-go"), a.get("data-forms"), (a.get("src") or "").replace("../", "")))

def leer(p):
    e = Estructura(); e.feed(open(p, encoding="utf-8").read()); return e.x

fallas = []
es, en = leer("index.html"), leer("en/index.html")
for i, (a, b) in enumerate(zip(es, en)):
    if a != b: fallas.append(f"Elemento {i}: {a} / {b}"); break
if len(es) != len(en): fallas.append(f"Distinta cantidad de elementos: {len(es)} / {len(en)}")

CAMPOS = {"equipo": ("rol", "linea_de_trabajo", "ocupacion_actual"), "docencia": ("nombre", "carrera", "descripcion"), "fotos": ("pie", "alt"),
          "noticias": ("titulo", "texto", "tipo", "fecha_texto", "alt"), "proyectos": ("titulo", "rol"), "programas": ("nombre", "participacion", "alt")}
for archivo, campos in CAMPOS.items():
    d = json.load(open(f"datos/{archivo}.json", encoding="utf-8"))
    for lista in (v for v in d.values() if isinstance(v, list)):
        for r in lista:
            for c in campos:
                if r.get(c) and not r.get(c + "_en"):
                    fallas.append(f"{archivo}.json: falta {c}_en en «{r.get('nombre') or r.get('titulo') or r.get('pie')}»")
print("\n".join(fallas) if fallas else "Las dos versiones coinciden.")
sys.exit(bool(fallas))
