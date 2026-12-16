package com.mundocubos.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.TextView;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;

/**
 * Actualizador reutilizable para cualquier app de este repositorio.
 *
 * No sabe nada de la app que lo usa: recibe cuatro datos y hace el resto igual
 * en todas.
 *
 *   1. ownerRepo  "dueno/repo" en GitHub
 *   2. asset      nombre fijo del APK en el release (siempre el mismo)
 *   3. nombre     como se llama la app, para los mensajes
 *   4. version    la version que tiene ESTA instalada, en el mismo formato que
 *                 los tags del repo (por ejemplo "10847" o "v10847")
 *
 * Que hace:
 *   - Lee la ultima version publicada del release mas reciente:
 *     https://api.github.com/repos/OWNER/REPO/releases/latest  -> tag_name
 *   - Compara con la version instalada. Si es mas nueva, pinta una franja
 *     arriba con lo que trae y un toque para actualizar.
 *   - Baja el APK de una direccion que no cambia nunca:
 *     https://github.com/OWNER/REPO/releases/latest/download/ASSET
 *     con progreso, a un archivo .parcial, y lo borra si se corta.
 *   - Abre el instalador de Android. Si falta el permiso de instalar apps
 *     desconocidas, lleva a la pantalla del permiso y, si vuelve sin darlo, lo
 *     dice con una frase clara.
 *   - Se llama al abrir y al volver a primer plano. Si no puede revisar, lo dice
 *     en una frase y no molesta mas.
 *
 * Requiere en el AndroidManifest de la app que lo usa:
 *   <uses-permission android:name="android.permission.INTERNET" />
 *   <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />
 *   <provider android:name=".ActualizadorApk"
 *             android:authorities="${applicationId}.actualizador"
 *             android:exported="false"
 *             android:grantUriPermissions="true" />
 * y en la Activity: onResume() -> actualizador.onResume();
 *                    onActivityResult(...) -> actualizador.onActivityResult(...);
 */
public class Actualizador {

    private static final String TAG = "Actualizador";
    private static final int PERMISO_INSTALAR = 0xAC70;

    private final Activity act;
    private final ViewGroup contenedor;
    private final String ownerRepo;
    private final String asset;
    private final String nombre;
    private final String version;

    private TextView franja;
    private boolean mostrado = false;
    private boolean revisando = false;
    private String apkUrl = "";

    public Actualizador(Activity act, ViewGroup contenedor, String ownerRepo,
                        String asset, String nombre, String versionInstalada) {
        this.act = act;
        this.contenedor = contenedor;
        this.ownerRepo = ownerRepo;
        this.asset = asset;
        this.nombre = nombre;
        this.version = versionInstalada == null ? "" : versionInstalada;
    }

    /** Direccion fija del APK: no cambia entre versiones. */
    public static String urlApk(String ownerRepo, String asset) {
        return "https://github.com/" + ownerRepo + "/releases/latest/download/" + asset;
    }

    public static String urlUltimoRelease(String ownerRepo) {
        return "https://api.github.com/repos/" + ownerRepo + "/releases/latest";
    }

    /** Usa una franja que la app ya tiene en pantalla, en vez de crear otra. */
    public void usarFranja(TextView t) {
        this.franja = t;
        if (t != null) t.setOnClickListener(null);
    }

    /** La franja donde se avisa. Se crea la primera vez que hace falta. */
    private TextView franja() {
        if (franja != null) return franja;
        franja = new TextView(act);
        franja.setTextColor(Color.WHITE);
        franja.setTextSize(15);
        franja.setGravity(Gravity.CENTER_VERTICAL);
        franja.setBackgroundColor(Color.rgb(13, 24, 42));
        franja.setPadding(24, 14, 24, 14);
        franja.setVisibility(View.GONE);
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.gravity = Gravity.TOP;
        contenedor.addView(franja, lp);
        return franja;
    }

    private void di(final String texto) {
        act.runOnUiThread(new Runnable() { public void run() {
            TextView f = franja();
            f.setText(texto);
            f.setVisibility(View.VISIBLE);
        }});
    }

    /** Se llama al abrir y cada vez que la app vuelve a primer plano. */
    public void onResume() {
        revisar();
    }

    public void revisar() {
        if (revisando) return;
        revisando = true;
        new Thread(new Runnable() { public void run() {
            try {
                JSONObject j = new JSONObject(bajarTexto(urlUltimoRelease(ownerRepo), 10000));
                String tag = j.optString("tag_name", "").trim();
                String nota = j.optString("name", "").trim();
                if (nota.length() == 0) nota = j.optString("body", "").trim();
                if (nota.length() > 120) nota = nota.substring(0, 117) + "...";
                Log.i(TAG, nombre + ": instalada " + version + ", publicada " + tag);
                if (tag.length() > 0 && masNueva(tag, version)) {
                    apkUrl = urlApk(ownerRepo, asset);
                    final String texto = "Hay una versión nueva de " + nombre + " (" + tag + ")"
                            + (nota.length() > 0 ? ": " + nota.replace('\n', ' ') : "");
                    mostrado = true;
                    di(texto);
                    act.runOnUiThread(new Runnable() { public void run() {
                        franja().setOnClickListener(new View.OnClickListener() {
                            public void onClick(View v) { bajarEInstalar(); }
                        });
                    }});
                }
            } catch (Throwable e) {
                Log.i(TAG, "no pude revisar la version: " + e);
                if (!mostrado) di("No se pudo revisar si hay versión nueva. Sigue jugando tranquilo.");
            } finally {
                revisando = false;
            }
        } }, "actualizador").start();
    }

    private String bajarTexto(String url, int ms) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(ms);
        c.setReadTimeout(ms);
        c.setRequestProperty("Accept", "application/vnd.github+json");
        c.setRequestProperty("Cache-Control", "no-cache");
        InputStream in = c.getInputStream();
        java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
        in.close();
        c.disconnect();
        return new String(o.toByteArray(), "UTF-8");
    }

    /** Compara lo publicado con lo instalado usando el primer numero que aparezca.
     *  Sirve para etiquetas como "v850", "v850-apk", "1.2.847" o "847-4". */
    static boolean masNueva(String tag, String actual) {
        String na = numero(tag), nb = numero(actual);
        if (na.length() == 0) return false;
        if (nb.length() == 0) return true;
        String[] pa = na.split("\\."), pb = nb.split("\\.");
        int n = Math.max(pa.length, pb.length);
        for (int i = 0; i < n; i++) {
            long x = i < pa.length ? Long.parseLong(pa[i]) : 0;
            long y = i < pb.length ? Long.parseLong(pb[i]) : 0;
            if (x != y) return x > y;
        }
        return false;
    }

    /** El primer numero (con puntos si los tiene) que aparece en el texto, o "". */
    static String numero(String s) {
        if (s == null) return "";
        java.util.regex.Matcher m = java.util.regex.Pattern
                .compile("[0-9]+(?:\\.[0-9]+)*").matcher(s);
        return m.find() ? m.group() : "";
    }

    private void bajarEInstalar() {
        if (apkUrl.length() == 0) apkUrl = urlApk(ownerRepo, asset);
        di("Bajando la versión nueva…");
        new Thread(new Runnable() { public void run() {
            File destino = new File(act.getCacheDir(), "actualizacion.apk");
            File parcial = new File(act.getCacheDir(), "actualizacion.apk.parcial");
            try {
                if (parcial.isFile()) parcial.delete();
                HttpURLConnection c = (HttpURLConnection) new URL(apkUrl).openConnection();
                c.setInstanceFollowRedirects(true);
                c.setConnectTimeout(15000);
                c.setReadTimeout(60000);
                InputStream in = c.getInputStream();
                FileOutputStream out = new FileOutputStream(parcial);
                byte[] buf = new byte[65536];
                int n;
                long hecho = 0, total = c.getContentLength();
                int ultimo = -1;
                while ((n = in.read(buf)) > 0) {
                    out.write(buf, 0, n);
                    hecho += n;
                    if (total > 0) {
                        final int p = (int) (hecho * 100 / total);
                        if (p / 10 != ultimo) {
                            ultimo = p / 10;
                            di("Bajando la versión nueva… " + p + "%");
                        }
                    }
                }
                out.close();
                in.close();
                c.disconnect();
                if (total > 0 && hecho != total) {
                    parcial.delete();
                    di("La descarga se cortó. No se guardó nada; toca el aviso para reintentar.");
                    return;
                }
                if (destino.isFile()) destino.delete();
                if (!parcial.renameTo(destino)) {
                    parcial.delete();
                    throw new Exception("no pude dejar el APK");
                }
                instalar(destino);
            } catch (Throwable e) {
                Log.w(TAG, "no se pudo bajar la actualizacion", e);
                parcial.delete();
                di("No se pudo bajar la versión nueva. Revisa la conexión y toca el aviso otra vez.");
            }
        } }, "actualizador-apk").start();
    }

    private void instalar(final File apk) {
        act.runOnUiThread(new Runnable() { public void run() {
            try {
                if (Build.VERSION.SDK_INT >= 26 && !act.getPackageManager().canRequestPackageInstalls()) {
                    di("Falta permitir instalar apps en este teléfono. Te llevo a ese ajuste.");
                    Intent p = new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                    p.setData(Uri.parse("package:" + act.getPackageName()));
                    act.startActivityForResult(p, PERMISO_INSTALAR);
                    return;
                }
                di("Toca Instalar en la ventana de Android.");
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(ActualizadorApk.uri(act, apk.getName()),
                        "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                act.startActivity(i);
            } catch (Throwable e) {
                Log.w(TAG, "no pude abrir el instalador", e);
                di("No se pudo abrir el instalador de Android: " + e.getMessage());
            }
        }});
    }

    /** Hay que llamarlo desde onActivityResult de la Activity. */
    public void onActivityResult(int codigo, int resultado, Intent datos) {
        if (codigo != PERMISO_INSTALAR) return;
        if (Build.VERSION.SDK_INT >= 26 && act.getPackageManager().canRequestPackageInstalls()) {
            File apk = new File(act.getCacheDir(), "actualizacion.apk");
            if (apk.isFile()) instalar(apk);
            else di("Ya está el permiso. Toca el aviso para bajar la versión nueva.");
        } else {
            di("Sin ese permiso Android no deja instalar la versión nueva. Actívalo en "
                    + "Ajustes > Apps > " + nombre + " > Instalar apps desconocidas.");
        }
    }

    /** Cierra el aviso, por si la app quiere quitarlo. */
    public void ocultar() {
        act.runOnUiThread(new Runnable() { public void run() {
            if (franja != null) franja.setVisibility(View.GONE);
        }});
    }
}
