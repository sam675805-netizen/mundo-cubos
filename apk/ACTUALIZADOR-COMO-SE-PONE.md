# Actualizador: la misma pieza para las tres apps

Una clase, sin nada del juego adentro. Sirve igual para Mundo Cubos, CENESPHE y Hermes.
No hay cuentas, ni llaves, ni tokens: solo lee el release público del repositorio.

## Qué hace

1. Al abrir la app, y cada vez que vuelve a primer plano, pregunta cuál es la última versión publicada.
2. Si la publicada es más nueva que la instalada, muestra una franja arriba con lo que trae la versión nueva y un botón.
3. Al tocar, baja el APK con barra de progreso (se ve el porcentaje y los MB).
4. Al terminar, abre el instalador de Android. Si falta el permiso de "instalar apps desconocidas", lleva a la pantalla del permiso y, al volver, sigue sola.
5. Si no puede revisar (sin internet, el repositorio no tiene releases, etc.), lo dice con palabras normales en la misma franja. No se queda callada.

## Lo que necesita cada repositorio (los tres igual)

| Requisito | Por qué |
|---|---|
| El repositorio tiene que ser **público** | El teléfono lee `api.github.com` sin cuenta. Con repositorio privado esto no funciona (haría falta un token, y eso no lo vamos a meter en la app). |
| Cada release con etiqueta que lleve el número: `v850`, `v850-apk`, `10847` | Se toma el primer número de la etiqueta y se compara con la versión instalada. Conviene que todas las etiquetas tengan la misma forma; hoy Mundo Cubos usa `v850-apk`. |
| En **cada** release hay que subir el APK con el **nombre fijo** | La dirección de descarga nunca cambia, así que el aviso funciona desde la primera versión instalada. |

Nombres fijos ya decididos:

- Mundo Cubos: `MundoCubos.apk` en `sam675805-netizen/mundo-cubos`
- CENESPHE: `CENESPHE.apk`
- Hermes: `Hermes.apk`

La dirección que se usa para bajar queda así, y no cambia entre versiones:

```
https://github.com/DUEÑO/REPO/releases/latest/download/NOMBRE_FIJO.apk
```

Si el release sube el APK con otro nombre (por ejemplo `MundoCubos-850.apk`), la descarga da 404. El archivo puede estar también con el nombre viejo, pero el de nombre fijo tiene que estar siempre.

## Lo que necesita cada app

**Archivos que se copian tal cual, sin tocarlos:**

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

Y arriba, junto a los otros permisos:

```xml
<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />
<uses-permission android:name="android.permission.INTERNET" />
```

**En la actividad principal, cuatro valores:**

```java
actualizador = new Actualizador(this, contenedor,   // contenedor = el ViewGroup raíz de la pantalla
        "sam675805-netizen/mundo-cubos",            // dueño/repo
        "MundoCubos.apk",                           // nombre fijo del APK en el release
        "Mundo Cubos",                              // nombre que se muestra en el aviso
        versionInstalada());                        // la versión que trae ESTE apk
```

**Tres llamadas:**

```java
// al final de onCreate, después de setContentView(...)
actualizador.revisar();

// en onResume
actualizador.onResume();

// en onActivityResult (para cuando vuelve de la pantalla del permiso)
actualizador.onActivityResult(requestCode, resultCode, data);
```

Si la app ya tiene una franja de texto arriba, se le puede decir que use esa en vez de crear otra:
`actualizador.usarFranja(miFranja);`

## De dónde sale "la versión instalada"

Cada app la tiene que saber. En Mundo Cubos sale de `assets/version.txt` (formato `847-4`: el número antes del guion es la versión). En CENESPHE y Hermes hay que usar lo que cada una ya tenga: el `versionName` del manifiesto o un archivo propio. Lo único importante es que ese número suba en cada publicación y que sea el mismo que va en la etiqueta del release.

## Lo que no hace

- No revisa solo cada tanto: revisa al abrir y al volver a la app.
- No instala sin permiso del usuario: Android siempre muestra su pantalla de instalar.
- No baja nada si la versión publicada es igual o menor.
- No guarda el APK: lo deja en la caché de la app y borra lo que quedó a medias si la descarga falla.
