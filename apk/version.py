#!/usr/bin/env python3
"""La version del juego sale de un solo lugar: el VER= de index.html.

De ese numero salen las tres cosas:
  - el version.txt que va dentro del APK (lo escribe apk/build.sh)
  - el campo "ver" del manifiesto
  - el numero del tag del release (v<VER>-apk, lo arma apk.yml)

Nada mas es fuente de la version: ni un contador, ni un numero tecleado a mano,
ni el propio manifiesto.

Uso:
  python3 apk/version.py --ver        <repo>   imprime el numero, nada mas
  python3 apk/version.py --revisar    <repo>   se detiene si el manifiesto no coincide
  python3 apk/version.py --regenerar  <repo>   reescribe "ver" y "apk" del manifiesto
"""

import collections
import json
import os
import re
import sys

# La misma forma que usa index.html para releer su propia version.
PATRON = re.compile(r"const\s+VER\s*=\s*(\d+)\s*;")
MANIFIESTO = "manifiesto-mundos2.json"
URL_APK = ("https://github.com/sam675805-netizen/mundo-cubos/releases/download/"
           "v{ver}-apk/MundoCubos.apk")


def ver_de_index(repo):
    ruta = os.path.join(repo, "index.html")
    try:
        with open(ruta, encoding="utf-8") as f:
            texto = f.read()
    except OSError as e:
        sys.exit("FALLA: no pude leer %s (%s)" % (ruta, e))
    m = PATRON.search(texto)
    if not m:
        sys.exit("FALLA: no encontre 'const VER=<numero>;' en %s. "
                 "Esa es la unica fuente de la version." % ruta)
    return int(m.group(1))


def leer_manifiesto(repo):
    ruta = os.path.join(repo, MANIFIESTO)
    try:
        with open(ruta, encoding="utf-8") as f:
            return ruta, json.load(f, object_pairs_hook=collections.OrderedDict)
    except OSError as e:
        sys.exit("FALLA: no pude leer %s (%s)" % (ruta, e))
    except ValueError as e:
        sys.exit("FALLA: %s no es JSON valido (%s)" % (ruta, e))


def main():
    modo = "--revisar"
    args = [a for a in sys.argv[1:]]
    if args and args[0].startswith("--"):
        modo = args.pop(0)
    if modo not in ("--ver", "--revisar", "--regenerar"):
        sys.exit("FALLA: no conozco la opcion %s (usa --ver, --revisar o --regenerar)" % modo)
    repo = args[0] if args else "."

    ver = ver_de_index(repo)
    if modo == "--ver":
        print(ver)
        return

    ruta, datos = leer_manifiesto(repo)
    del_manifiesto = datos.get("ver")
    try:
        del_manifiesto_num = int(del_manifiesto)
    except (TypeError, ValueError):
        del_manifiesto_num = None

    if modo == "--revisar":
        if del_manifiesto_num != ver:
            sys.exit(
                "FALLA: la pagina dice VER=%d y el manifiesto dice ver %s.\n"
                "No compilo: el APK saldria con la version de atras.\n"
                "Arreglo: python3 apk/version.py --regenerar . y haz commit del manifiesto\n"
                "(o corre el workflow marcando 'regenerar_manifiesto')."
                % (ver, del_manifiesto if del_manifiesto is not None else "nada"))
        print("versiones de acuerdo: VER=%d" % ver)
        return

    # --regenerar: el manifiesto se reescribe desde index.html, nunca a mano
    cambios = []
    if del_manifiesto_num != ver:
        datos["ver"] = ver
        cambios.append("ver: %s -> %d" % (del_manifiesto, ver))
    url = URL_APK.format(ver=ver)
    if datos.get("apk") != url:
        cambios.append("apk: %s -> %s" % (datos.get("apk"), url))
        datos["apk"] = url
    if not cambios:
        print("el manifiesto ya estaba al dia: ver %d, apk %s" % (ver, url))
        return
    with open(ruta, "w", encoding="utf-8") as f:
        f.write(json.dumps(datos, ensure_ascii=False, indent=1) + "\n")
    print("manifiesto regenerado desde index.html (VER=%d):" % ver)
    for c in cambios:
        print("  " + c)


if __name__ == "__main__":
    main()
