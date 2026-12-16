package com.mundocubos.app;

import android.Manifest;
import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;

import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Mundo Cubos como aplicacion Android.
 *
 * El juego entero viaja DENTRO del APK (assets/juego.zip). La primera vez que se
 * abre, la app extrae esos archivos a su carpeta privada (filesDir/web) y desde
 * ahi los sirve a la vista web por http://127.0.0.1:8734. Nada depende del
 * navegador ni de su cache: borrar los datos de Chrome no toca nada de esto.
 * Cuando se instala un APK nuevo (versionCode mayor) se vuelve a extraer.
 */
public class MainActivity extends Activity {

    static final String TAG = "MundoCubos";
    static final int PUERTO_BASE = 8734;

    private WebView web;
    private Servidor servidor;
    private File raiz;
    private PermissionRequest permisoPendiente;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        if (Build.VERSION.SDK_INT >= 19) WebView.setWebContentsDebuggingEnabled(true);

        String fallo = null;
        try {
            raiz = extraer();
            servidor = new Servidor(raiz, PUERTO_BASE);
            Thread h = new Thread(servidor, "http-local");
            h.setDaemon(true);
            h.start();
        } catch (Throwable e) {
            Log.e(TAG, "no se pudo preparar el juego", e);
            fallo = String.valueOf(e);
        }

        FrameLayout caja = new FrameLayout(this);
        caja.setBackgroundColor(Color.BLACK);
        web = new WebView(this);
        configurar(web);
        caja.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(caja);

        if (fallo == null) {
            web.loadUrl("http://127.0.0.1:" + servidor.puerto() + "/index.html");
        } else {
            TextView t = new TextView(this);
            t.setText("No se pudieron preparar los archivos del juego.\n" + fallo);
            t.setTextColor(Color.WHITE);
            caja.removeAllViews();
            caja.addView(t);
        }
    }

    private void configurar(WebView w) {
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setSupportMultipleWindows(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " MundoCubosApp/1.0");
        if (Build.VERSION.SDK_INT >= 21) {
            s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        }
        w.setBackgroundColor(Color.BLACK);
        w.setWebViewClient(new WebViewClient());
        w.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(new Runnable() {
                    @Override public void run() { pedirMicro(request); }
                });
            }
        });
    }

    /** El juego tiene voz; el permiso del microfono se pide cuando la pagina lo usa. */
    private void pedirMicro(PermissionRequest req) {
        boolean quiereAudio = false;
        for (String r : req.getResources()) {
            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) quiereAudio = true;
        }
        if (!quiereAudio) { req.deny(); return; }
        if (Build.VERSION.SDK_INT < 23
                || checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
            req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            return;
        }
        permisoPendiente = req;
        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 77);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] p, int[] res) {
        if (code == 77 && permisoPendiente != null) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) {
                permisoPendiente.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            } else {
                permisoPendiente.deny();
            }
            permisoPendiente = null;
        }
    }

    @Override
    public boolean onKeyDown(int code, KeyEvent ev) {
        if (code == KeyEvent.KEYCODE_BACK && web != null && web.canGoBack()) {
            web.goBack();
            return true;
        }
        return super.onKeyDown(code, ev);
    }

    @Override
    protected void onDestroy() {
        if (servidor != null) servidor.cerrar();
        if (web != null) { web.loadUrl("about:blank"); web.destroy(); }
        super.onDestroy();
    }

    // ---------------------------------------------------------------- extraer

    private String leerAsset(String nombre) throws IOException {
        InputStream in = getAssets().open(nombre);
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
        in.close();
        return new String(o.toByteArray(), "UTF-8");
    }

    private static String leerTexto(File f) {
        try {
            FileInputStream in = new FileInputStream(f);
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
            in.close();
            return new String(o.toByteArray(), "UTF-8");
        } catch (IOException e) { return ""; }
    }

    private File extraer() throws IOException {
        File dir = new File(getFilesDir(), "web");
        String version = leerAsset("version.txt").trim();
        File marca = new File(dir, ".version");
        String puesta = marca.exists() ? leerTexto(marca).trim() : "";
        if (dir.isDirectory() && version.equals(puesta) && new File(dir, "index.html").isFile()) {
            Log.i(TAG, "archivos ya extraidos, version " + version);
            return dir;
        }
        Log.i(TAG, "extrayendo el juego (version " + version + ")");
        borrar(dir);
        if (!dir.mkdirs() && !dir.isDirectory()) throw new IOException("no se pudo crear " + dir);
        ZipInputStream zin = new ZipInputStream(getAssets().open("juego.zip"));
        String base = dir.getCanonicalPath();
        int n = 0;
        try {
            ZipEntry e;
            byte[] buf = new byte[16384];
            while ((e = zin.getNextEntry()) != null) {
                File dest = new File(dir, e.getName());
                if (!dest.getCanonicalPath().startsWith(base)) continue; // sin salir de la carpeta
                if (e.isDirectory()) { dest.mkdirs(); continue; }
                File padre = dest.getParentFile();
                if (padre != null && !padre.isDirectory()) padre.mkdirs();
                OutputStream out = new BufferedOutputStream(new FileOutputStream(dest), 16384);
                int r;
                while ((r = zin.read(buf)) > 0) out.write(buf, 0, r);
                out.close();
                n++;
            }
        } finally {
            zin.close();
        }
        FileOutputStream fo = new FileOutputStream(marca);
        fo.write(version.getBytes("UTF-8"));
        fo.close();
        Log.i(TAG, "extraidos " + n + " archivos en " + dir);
        return dir;
    }

    private static void borrar(File f) {
        if (f == null || !f.exists()) return;
        if (f.isDirectory()) {
            File[] hijos = f.listFiles();
            if (hijos != null) for (File h : hijos) borrar(h);
        }
        f.delete();
    }

    // ---------------------------------------------------------------- servidor

    /** Sirve la carpeta extraida a la vista web por 127.0.0.1 (http, no file://). */
    static class Servidor implements Runnable {
        private final File raiz;
        private final ServerSocket ss;
        private volatile boolean vivo = true;
        private static final Map<String, String> TIPOS = new HashMap<String, String>();
        static {
            TIPOS.put("html", "text/html; charset=utf-8");
            TIPOS.put("htm", "text/html; charset=utf-8");
            TIPOS.put("js", "text/javascript; charset=utf-8");
            TIPOS.put("mjs", "text/javascript; charset=utf-8");
            TIPOS.put("css", "text/css; charset=utf-8");
            TIPOS.put("json", "application/json; charset=utf-8");
            TIPOS.put("svg", "image/svg+xml");
            TIPOS.put("png", "image/png");
            TIPOS.put("jpg", "image/jpeg");
            TIPOS.put("jpeg", "image/jpeg");
            TIPOS.put("webp", "image/webp");
            TIPOS.put("gif", "image/gif");
            TIPOS.put("ico", "image/x-icon");
            TIPOS.put("glb", "model/gltf-binary");
            TIPOS.put("gltf", "model/gltf+json");
            TIPOS.put("bin", "application/octet-stream");
            TIPOS.put("mp3", "audio/mpeg");
            TIPOS.put("wav", "audio/wav");
            TIPOS.put("ogg", "audio/ogg");
            TIPOS.put("m4a", "audio/mp4");
            TIPOS.put("mp4", "video/mp4");
            TIPOS.put("webm", "video/webm");
            TIPOS.put("wasm", "application/wasm");
            TIPOS.put("txt", "text/plain; charset=utf-8");
            TIPOS.put("md", "text/plain; charset=utf-8");
            TIPOS.put("woff", "font/woff");
            TIPOS.put("woff2", "font/woff2");
            TIPOS.put("ttf", "font/ttf");
        }

        Servidor(File raiz, int puertoBase) throws IOException {
            this.raiz = raiz;
            ServerSocket elegido = null;
            IOException ultimo = null;
            for (int p = puertoBase; p < puertoBase + 12 && elegido == null; p++) {
                try {
                    elegido = new ServerSocket(p, 128, InetAddress.getByName("127.0.0.1"));
                } catch (IOException e) { ultimo = e; }
            }
            if (elegido == null) throw ultimo == null ? new IOException("sin puerto") : ultimo;
            this.ss = elegido;
        }

        int puerto() { return ss.getLocalPort(); }

        void cerrar() {
            vivo = false;
            try { ss.close(); } catch (IOException e) { }
        }

        @Override public void run() {
            while (vivo) {
                try {
                    final Socket c = ss.accept();
                    Thread t = new Thread(new Runnable() {
                        @Override public void run() { atender(c); }
                    }, "http-conn");
                    t.setDaemon(true);
                    t.start();
                } catch (IOException e) {
                    if (vivo) Log.w(TAG, "accept", e);
                }
            }
        }

        private void atender(Socket c) {
            try {
                c.setSoTimeout(20000);
                InputStream in = c.getInputStream();
                String peticion = linea(in);
                if (peticion == null || peticion.length() == 0) { c.close(); return; }
                String rango = null;
                String lineaCab;
                while ((lineaCab = linea(in)) != null && lineaCab.length() > 0) {
                    int d = lineaCab.indexOf(':');
                    if (d > 0 && lineaCab.substring(0, d).trim().equalsIgnoreCase("range")) {
                        rango = lineaCab.substring(d + 1).trim();
                    }
                }
                String[] partes = peticion.split(" ");
                if (partes.length < 2) { c.close(); return; }
                String metodo = partes[0];
                String ruta = partes[1];
                int q = ruta.indexOf('?');
                if (q >= 0) ruta = ruta.substring(0, q);
                int h = ruta.indexOf('#');
                if (h >= 0) ruta = ruta.substring(0, h);
                try { ruta = URLDecoder.decode(ruta, "UTF-8"); } catch (Exception e) { }
                if (ruta.endsWith("/") || ruta.length() == 0) ruta = ruta + "index.html";
                File f = new File(raiz, ruta);
                String canon = f.getCanonicalPath();
                OutputStream out = c.getOutputStream();
                if (!canon.startsWith(raiz.getCanonicalPath()) || !f.isFile()) {
                    responder(out, "404 Not Found", "text/plain; charset=utf-8",
                            "No está".getBytes("UTF-8"), null);
                    c.close();
                    return;
                }
                long largo = f.length();
                String tipo = tipo(f.getName());
                if (rango != null && rango.startsWith("bytes=")) {
                    long[] trozo = trocear(rango, largo);
                    if (trozo != null) {
                        enviarTrozo(out, f, tipo, trozo[0], trozo[1]);
                        c.close();
                        return;
                    }
                }
                if ("HEAD".equalsIgnoreCase(metodo)) {
                    responder(out, "200 OK", tipo, new byte[0], largo);
                    c.close();
                    return;
                }
                FileInputStream fi = new FileInputStream(f);
                responderCabecera(out, "200 OK", tipo, largo, null);
                byte[] buf = new byte[32768];
                int n;
                while ((n = fi.read(buf)) > 0) out.write(buf, 0, n);
                fi.close();
                out.flush();
                c.close();
            } catch (Throwable e) {
                Log.w(TAG, "atender", e);
                try { c.close(); } catch (IOException x) { }
            }
        }

        private static String linea(InputStream in) throws IOException {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            int b;
            while ((b = in.read()) >= 0) {
                if (b == '\n') break;
                if (b != '\r') o.write(b);
                if (o.size() > 8192) break;
            }
            if (b < 0 && o.size() == 0) return null;
            return new String(o.toByteArray(), "UTF-8");
        }

        private static String tipo(String nombre) {
            int p = nombre.lastIndexOf('.');
            if (p < 0) return "application/octet-stream";
            String ext = nombre.substring(p + 1).toLowerCase(Locale.US);
            String t = TIPOS.get(ext);
            return t == null ? "application/octet-stream" : t;
        }

        private static long[] trocear(String rango, long largo) {
            try {
                String r = rango.substring(6).trim();
                int guion = r.indexOf('-');
                long desde, hasta;
                if (guion <= 0) {
                    long ultimos = Long.parseLong(r.substring(1));
                    desde = Math.max(0, largo - ultimos);
                    hasta = largo - 1;
                } else {
                    desde = Long.parseLong(r.substring(0, guion));
                    String fin = r.substring(guion + 1);
                    hasta = fin.length() == 0 ? largo - 1 : Long.parseLong(fin);
                }
                if (hasta >= largo) hasta = largo - 1;
                if (desde > hasta) return null;
                return new long[]{desde, hasta};
            } catch (Exception e) { return null; }
        }

        private static void enviarTrozo(OutputStream out, File f, String tipo, long desde, long hasta)
                throws IOException {
            long largo = hasta - desde + 1;
            responderCabecera(out, "206 Partial Content", tipo, largo,
                    "bytes " + desde + "-" + hasta + "/" + f.length());
            RandomAccessFile ra = new RandomAccessFile(f, "r");
            ra.seek(desde);
            byte[] buf = new byte[32768];
            long queda = largo;
            while (queda > 0) {
                int n = ra.read(buf, 0, (int) Math.min(buf.length, queda));
                if (n <= 0) break;
                out.write(buf, 0, n);
                queda -= n;
            }
            ra.close();
            out.flush();
        }

        private static void responderCabecera(OutputStream out, String estado, String tipo,
                                              long largo, String rangoContenido) throws IOException {
            StringBuilder sb = new StringBuilder();
            sb.append("HTTP/1.1 ").append(estado).append("\r\n");
            sb.append("Content-Type: ").append(tipo).append("\r\n");
            sb.append("Content-Length: ").append(largo).append("\r\n");
            sb.append("Accept-Ranges: bytes\r\n");
            sb.append("Cache-Control: no-store\r\n");
            sb.append("Connection: close\r\n");
            if (rangoContenido != null) sb.append("Content-Range: ").append(rangoContenido).append("\r\n");
            sb.append("\r\n");
            out.write(sb.toString().getBytes("UTF-8"));
        }

        private static void responder(OutputStream out, String estado, String tipo, byte[] cuerpo,
                                      Long largoCabecera) throws IOException {
            responderCabecera(out, estado, tipo, largoCabecera == null ? cuerpo.length : largoCabecera, null);
            out.write(cuerpo);
            out.flush();
        }
    }
}
