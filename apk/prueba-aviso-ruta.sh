#!/bin/sh
# Prueba sola de la regla que decide si un aviso ofrece "Responder".
#
# Por que existe: la respuesta de una notificacion se cifra con la llave de la
# sala y se publica en el tema de la sala. Si el aviso era del equipo, del buzon
# o de una llamada, contestar lo publicaba en el chat publico. AvisoRuta es la
# unica pieza de esa decision y no depende de Android, asi que se prueba aqui.
#
# Uso: sh prueba-aviso-ruta.sh        (necesita java y curl)
set -e
AQUI=$(cd "$(dirname "$0")" && pwd)
TRAB=$(mktemp -d)
trap 'rm -rf "$TRAB"' EXIT
curl -sSL -o "$TRAB/ecj.jar" https://repo1.maven.org/maven2/org/eclipse/jdt/ecj/3.33.0/ecj-3.33.0.jar
mkdir -p "$TRAB/src/com/mundocubos/avisos" "$TRAB/out"
cp "$AQUI/AvisoRuta.java" "$TRAB/src/com/mundocubos/avisos/"
cat > "$TRAB/Prueba.java" <<'JAVA'
import com.mundocubos.avisos.AvisoRuta;
public class Prueba {
    static int fallos = 0;
    static void caso(String que, String tema, String sala, boolean pareja, boolean esperado) {
        boolean r = AvisoRuta.sePuedeResponder(tema, sala, pareja);
        if (r != esperado) { fallos++; System.out.println("FALLA " + que + ": dio " + r); }
        else System.out.println("ok    " + que + " -> " + r);
    }
    public static void main(String[] a) {
        String sala = "mundocubos-sam675805-v3/ch/5b48d11b79f51bd5";
        String pareja = "mundocubos-sam675805-v3/ch/pv/1234";
        caso("aviso del chat de sala",           sala,   sala, false, true);
        caso("aviso del equipo",                 "mundocubos-sam675805-v3/eq",        sala, false, false);
        caso("aviso del buzon (invitacion)",     "mundocubos-sam675805-v3/buzon/abc", sala, false, false);
        caso("aviso de llamada",                 "mundocubos-sam675805-v3/rtc/abc",   sala, false, false);
        caso("privado con secreto ya sacado",    pareja, sala, true,  true);
        caso("privado sin secreto todavia",      pareja, sala, false, false);
        caso("sin tema",                         null,   sala, true,  false);
        caso("sin llave de sala no se puede cifrar", sala, null, false, false);
        caso("sin nada",                         "",     "",   false, false);
        caso("tema que no es la sala ni pareja", "otro/tema", sala, false, false);
        System.out.println(fallos == 0 ? "TODO BIEN" : ("FALLOS: " + fallos));
        if (fallos != 0) System.exit(1);
    }
}
JAVA
java -jar "$TRAB/ecj.jar" -source 8 -target 8 -nowarn -d "$TRAB/out" \
     "$TRAB/src/com/mundocubos/avisos/AvisoRuta.java" "$TRAB/Prueba.java"
java -cp "$TRAB/out" Prueba
