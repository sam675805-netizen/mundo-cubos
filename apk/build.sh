#!/bin/bash
# Compila el APK de Mundo Cubos sin Gradle y sin Android Studio.
# Necesita: java (JRE 11+), unzip, zip, curl. Descarga solo las herramientas de Android.
# Uso: ./build.sh <carpeta-del-repo-mundo-cubos> <salida.apk>
set -e
REPO="${1:?carpeta del repo}"
SALIDA="${2:-MundoCubos.apk}"
AQUI="$(cd "$(dirname "$0")" && pwd)"
TRAB=$(mktemp -d)
cd "$TRAB"

# 1. herramientas (una sola vez por compilacion)
curl -sSL -o bt.zip https://dl.google.com/android/repository/build-tools_r34-linux.zip
curl -sSL -o pf.zip https://dl.google.com/android/repository/platform-34-ext7_r03.zip
curl -sSL -o ecj.jar https://repo1.maven.org/maven2/org/eclipse/jdt/ecj/3.33.0/ecj-3.33.0.jar
# el QR de vinculacion: zxing-core es Java puro, sin Android y sin cuenta ni servicio
curl -sSL -o zxing.jar https://repo1.maven.org/maven2/com/google/zxing/core/3.5.3/core-3.5.3.jar
curl -sSL -o paho.jar https://repo1.maven.org/maven2/org/eclipse/paho/org.eclipse.paho.client.mqttv3/1.2.5/org.eclipse.paho.client.mqttv3-1.2.5.jar
unzip -q bt.zip; unzip -q pf.zip
BT="$TRAB/android-14"; AJ="$TRAB/android-34/android.jar"

# 2. proyecto
mkdir -p proj/res/values proj/assets proj/java/com/mundocubos/app proj/java/com/mundocubos/avisos
cp "$AQUI/MainActivity.java" "$AQUI/ServicioAvisos.java" "$AQUI/ArranqueAlEncender.java" "$AQUI/QrAndroid.java" \
   "$AQUI/Actualizador.java" "$AQUI/ActualizadorApk.java" proj/java/com/mundocubos/app/
cp "$AQUI/Avisos.java" "$AQUI/ColaSalida.java" "$AQUI/AvisoRuta.java" "$AQUI/Vinculo.java" proj/java/com/mundocubos/avisos/
cp "$AQUI/AndroidManifest.xml" proj/
cp "$AQUI/strings.xml" proj/res/values/
mkdir -p proj/res/mipmap-xxxhdpi proj/res/drawable
cp "$AQUI/icono/ic_launcher.png" proj/res/mipmap-xxxhdpi/
cp "$AQUI/icono/ic_stat_cubo.png" proj/res/drawable/
# La version del juego sale de un solo lugar: el VER= de index.html.
VERSION=$(python3 "$AQUI/version.py" --ver "$REPO")
# El manifiesto tiene que decir lo mismo; si no, se detiene aqui en vez de sacar
# un APK con la version de atras.
python3 "$AQUI/version.py" --revisar "$REPO"
# versionCode: 10000 + la version del juego (que solo crece). Hoy 848 -> 10848.
# Antes estaba fijo en 1, y con el fijo un dia Android habria rechazado la
# actualizacion como "downgrade" y Sam habria tenido que desinstalar, perdiendo
# las partidas. Nunca se escribe a mano.
case "$VERSION" in
  ''|*[!0-9]*) echo "FALLA: la version del juego no es un numero ('$VERSION'). Revisa el VER= de index.html"; exit 1 ;;
esac
if [ "$VERSION" -lt 2 ]; then
  echo "FALLA: la version del juego es $VERSION y tiene que ser 2 o mayor (el APK publicado ya tiene codigo 1)"
  exit 1
fi
VERSION_CODE=$((10000 + VERSION))
echo "version del juego: $VERSION  ->  versionCode: $VERSION_CODE"
echo "$VERSION-4" > proj/assets/version.txt
# aapt2 ignora --version-code si el manifiesto ya trae el atributo, asi que el
# numero se escribe en la copia del manifiesto. El que sale es el calculado.
# Android NO sustituye ${applicationId}: eso lo hace Gradle, y aqui se compila con
# aapt2 a pelo. Si el marcador llega al APK, TODAS las apps que usen este manifiesto
# quedan con la MISMA autoridad de proveedor y Android rechaza la instalacion
# ("autoridad ya registrada"): es lo que paso con el 851 en el telefono de Sam.
# Paso 1: resolverlo con el paquete que declara el propio manifiesto.
PAQUETE=$(sed -n 's/.*package="\([^"]*\)".*/\1/p' proj/AndroidManifest.xml | head -1)
[ -n "$PAQUETE" ] || { echo "FALLA: el manifiesto no declara package="; exit 1; }
sed -i "s/\${applicationId}/$PAQUETE/g" proj/AndroidManifest.xml
# Paso 2: si queda cualquier ${...}, no se compila.
if grep -q '\${' proj/AndroidManifest.xml; then
  echo "FALLA: quedan marcadores sin sustituir en el manifiesto:"
  grep -n '\${' proj/AndroidManifest.xml
  exit 1
fi
echo "   paquete: $PAQUETE | autoridad del actualizador: $PAQUETE.actualizador"

sed -i -E "s/android:versionCode=\"[0-9]+\"/android:versionCode=\"$VERSION_CODE\"/" proj/AndroidManifest.xml
# versionName: aapt2 tambien ignora --version-name si el manifiesto lo trae, asi
# que se escribe aqui. Antes decia "1.2-849" escrito a mano y no coincidia con
# nada; ahora es el numero del juego.
sed -i -E "s/android:versionName=\"[^\"]*\"/android:versionName=\"$VERSION\"/" proj/AndroidManifest.xml
grep -oE 'android:version(Code|Name)=\"[^\"]*\"' proj/AndroidManifest.xml

# 3. parches a la copia empaquetada (NO tocan la web publicada)
rm -rf copia && mkdir copia
(cd "$REPO" && tar --exclude=.git -cf - .) | (cd copia && tar xf -)
python3 - "$TRAB/copia/index.html" <<'PY'
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
s=s.replace("if('serviceWorker' in navigator)","if(false /* APK: archivos locales */ && 'serviceWorker' in navigator)")
i=s.find('<head>')
s=s[:i+6]+'\n<style>#mcDescargaBoton,#mcDescargaPanel{display:none!important}</style>\n'+s[i+6:]
open(p,'w',encoding='utf-8').write(s)
PY
printf '\nwindow.__mcPuedeJugarSinRed=function(){return true;};\n' >> copia/mundos-offline570.js
(cd copia && zip -q -r -9 "$TRAB/proj/assets/juego.zip" .)

# 4. compilar
mkdir -p proj/build/gen proj/build/classes proj/build/dex
cd proj
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/base.apk -I "$AJ" --manifest AndroidManifest.xml -R build/res.zip \
  --java build/gen -A assets --min-sdk-version 26 --target-sdk-version 34 \
  --version-code "$VERSION_CODE" --version-name "1.0-$VERSION" --auto-add-overlay
find build/gen -name '*.java' > build/fuentes.txt; find java -name '*.java' >> build/fuentes.txt
java -jar "$TRAB/ecj.jar" -source 8 -target 8 -bootclasspath "$AJ" -classpath "$AJ:$TRAB/paho.jar:$TRAB/zxing.jar" -nowarn -d build/classes @build/fuentes.txt
# Tercera red: el manifiesto que de verdad queda en el APK.
if "$BT/aapt2" dump xmltree build/base.apk --file AndroidManifest.xml 2>/dev/null | grep -q '\${'; then
  echo "FALLA: el APK quedo con marcadores sin sustituir en el manifiesto:"
  "$BT/aapt2" dump xmltree build/base.apk --file AndroidManifest.xml | grep '\${' | head -5
  exit 1
fi
echo "   manifiesto del APK: sin marcadores sin sustituir"

"$BT/d8" --lib "$AJ" --min-api 26 --release --output build/dex $(find build/classes -name '*.class') "$TRAB/paho.jar" "$TRAB/zxing.jar"
cp build/base.apk build/unsign.apk
(cd build && zip -q -j unsign.apk dex/classes.dex)
"$BT/zipalign" -f -p 4 build/unsign.apk build/aligned.apk

# 5. firmar (sin la llave, Android no deja actualizar encima)
if [ -n "$KS" ] && [ -f "$KS" ]; then
  "$BT/apksigner" sign --ks "$KS" --ks-pass "pass:$KSPASS" --key-pass "pass:$KSPASS" \
    --ks-key-alias "${KSALIAS:-mundocubos}" --min-sdk-version 26 --out "$SALIDA" build/aligned.apk
  "$BT/apksigner" verify --verbose "$SALIDA"
else
  echo "AVISO: sin keystore (variables KS, KSPASS, KSALIAS). APK sin firmar: build/aligned.apk"
  cp build/aligned.apk "$SALIDA"
fi
sha256sum "$SALIDA"
echo "listo: $SALIDA"
