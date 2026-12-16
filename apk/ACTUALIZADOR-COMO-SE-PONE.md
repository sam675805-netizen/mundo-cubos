# Actualizador: la misma pieza para las tres apps

Una clase, sin nada de la app adentro. Sirve igual para Mundo Cubos, CENESPHE y Hermes.
Lee el manifiesto de la página publicada de cada app. No usa cuentas, ni llaves, ni tokens, ni el repositorio.

## Qué hace

1. Al abrir la app, y cada vez que vuelve a primer plano, lee el manifiesto de la página.
2. Compara la versión publicada (`ver`) con la instalada. Si la publicada es mayor, muestra arriba lo que trae la versión nueva (`nota`) y un botón.
3. Al tocar, baja el APK desde el enlace del campo `apk`, con porcentaje y MB.
4. Antes de instalar, revisa que el archivo bajado sí sea más nuevo que el instalado. Si no lo es, no lo instala y lo dice.
5. Abre el instalador de Android. Si falta el permiso de instalar apps desconocidas, lleva a la pantalla del permiso y al volver sigue sola.
6. Si no puede revisar, o si el manifiesto no dice dónde está el APK, lo dice con palabras normales. No adivina ninguna dirección.

## Los tres campos del manifiesto

El mismo archivo que ya usa la página del juego. No hay que crear nada nuevo.

| Campo | Para qué |
|---|---|
| `ver` | la versión publicada. Si no está, se usa `version`. |
| `nota` | lo que se muestra en el aviso ("qué trae la versión nueva"). |
| `apk` | el enlace del APK. Puede ser una dirección completa o un nombre de archivo relativo al manifiesto. |

Ejemplo de cómo queda en Mundo Cubos:

```json
"ver": 847,
"nota": "Arreglado: el selector de personaje ya muestra la cuadricula...",
"apk": "https://github.com/sam675805-netizen/mundo-cubos/releases/download/v847-apk/MundoCubos.apk"
```

Regla para publicar: el `ver` del manifiesto y el `apk` tienen que salir **del mismo release**. Si el `apk` apunta a `releases/latest/download/...`, cualquier release nuevo sin el nombre fijo rompe la descarga, y si `latest` no es el release más nuevo, el teléfono baja una versión vieja y el aviso vuelve a salir para siempre. Por eso conviene el enlace exacto del release, como en el ejemplo.

## Lo que necesita cada app

**Archivos que se copian tal cual:**

- `Actualizador.java`
- `ActualizadorApk.java`

**En `AndroidManifest.xml`, dentro de `<application>`:**

```xml
<provider
    android:name=".ActualizadorApk"
    android:authorities="${applicationId}.actualizador"
    android:exported="false"
    android:grantUriPermissions="true" />
```

Y arriba, con los otros permisos:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />
```

**En la actividad principal, tres valores y el contenedor:**

```java
actualizador = new Actualizador(this, contenedor,      // el ViewGroup raíz de la pantalla
        "https://sam675805-netizen.github.io/mundo-cubos/manifiesto-mundos2.json",
        "Mundo Cubos",                                  // nombre que se muestra en el aviso
        versionInstalada());                            // la versión que trae ESTE apk
```

**Tres llamadas:**

```java
// al final de onCreate, después de setContentView(...)
actualizador.revisar();

// en onResume
actualizador.onResume();

// en onActivityResult (vuelve de la pantalla del permiso)
actualizador.onActivityResult(requestCode, resultCode, data);
```

Si la app ya tiene una franja de texto arriba, se le puede pedir que use esa: `actualizador.usarFranja(miFranja);`

## De dónde sale la versión instalada

Cada app la sabe. En Mundo Cubos, de `assets/version.txt` (formato `847-4`: el número antes del guion). En CENESPHE y Hermes hay que usar lo que cada una ya tenga. Lo importante es que ese número suba en cada publicación y sea el mismo que el `ver` del manifiesto.

## Sobre CORS, permisos y servidor

- Desde la app **no hay CORS**: el actualizador usa la conexión HTTP de Android, no un navegador. CORS solo aplica a páginas web.
- La página publicada ya manda `access-control-allow-origin: *`, así que incluso una página de otro dominio podría leer el manifiesto.
- No hay que tocar el servidor local del juego ni permisos nuevos: `INTERNET` ya está declarado.
- La dirección del manifiesto tiene que ser `https`. Android bloquea `http` sin cifrar desde Android 9, y una página de GitHub Pages siempre es `https`.
- GitHub Pages guarda el archivo hasta 10 minutos (`cache-control: max-age=600`): un cambio recién publicado puede tardar eso en verse.

## Lo que no hace

- No revisa cada tanto por su cuenta: al abrir y al volver a la app.
- No instala sin que el usuario pase por la pantalla de Android.
- No baja nada si la versión publicada es igual o menor.
- No deja basura: borra el APK a medias si la descarga falla, y borra el archivo si no era más nuevo.
