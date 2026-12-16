package com.mundocubos.app;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.ComponentName;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.PowerManager;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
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
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import com.mundocubos.avisos.Avisos;

/**
 * Mundo Cubos como aplicacion Android.
 *
 * El juego entero viaja DENTRO del APK (assets/juego.zip). La primera vez que se
 * abre, la app extrae esos archivos a su carpeta privada (filesDir/web) y desde
 * ahi los sirve a la vista web por http://127.0.0.1:8734. Nada depende del
 * navegador ni de su cache: borrar los datos de Chrome no toca nada de esto.
 * Cuando se instala un APK nuevo (versionCode mayor) se vuelve a extraer.
 *
 * Notificaciones nativas (versionCode 3): dentro de un WebView la pagina no
 * puede usar las notificaciones del navegador. La app expone window.AndroidNotify
 * al JavaScript y coloca un sustituto de Notification y de
 * navigator.serviceWorker.ready, para que el codigo que ya existe en el juego
 * (aviso-version3.js, aviso-version.js, push572.js) siga igual y sus avisos
 * salgan como notificaciones de Android.
 */
public class MainActivity extends Activity {

    static final String TAG = "MundoCubos";
    static final int PUERTO_BASE = 8734;
    static final int PEDIR_NOTIF = 91;
    static final String CANAL = "mundo-cubos";

    private WebView web;
    private TextView franja;
    private Servidor servidor;
    private File raiz;
    /* peticiones de microfono de la pagina que esperan la respuesta de Android */
    private final java.util.List<PermissionRequest> microPendiente = new java.util.ArrayList<PermissionRequest>();
    private boolean microPidiendo = false;
    private int idAviso = 1000;
    private boolean pendienteAuto = false;

    /** Sustituto de las notificaciones del navegador. Se inyecta en cada pagina. */
    static final String SHIM =
        "(function(){try{" +
        "if(window.__mcNotifShim)return;window.__mcNotifShim=1;" +
        "var P=window.AndroidNotify;if(!P)return;" +
        "function permiso(){try{return P.tienePermiso()?'granted':'denied';}catch(e){return 'denied';}}" +
        "var pendiente=null;" +
        "window.__mcNotifPermiso=function(estado){try{if(pendiente){pendiente(estado);pendiente=null;}}catch(e){}};" +
        "function Aviso(titulo,opciones){try{P.mostrar(String(titulo||''),String((opciones&&opciones.body)||''));}catch(e){}}" +
        "try{Object.defineProperty(Aviso,'permission',{configurable:true,get:function(){return permiso();}});}catch(e){Aviso.permission='granted';}" +
        "Aviso.requestPermission=function(){return new Promise(function(ok){" +
        " if(permiso()==='granted'){ok('granted');return;}" +
        " pendiente=ok;try{P.pedirPermiso();}catch(e){}" +
        " setTimeout(function(){if(pendiente){pendiente(permiso());pendiente=null;}},30000);" +
        "});};" +
        "window.Notification=Aviso;" +
        "if(window.ServiceWorkerContainer){" +
        " var reg={showNotification:function(t,o){Aviso(t,o);return Promise.resolve();}," +
        "          getNotifications:function(){return Promise.resolve([]);}};" +
        " try{Object.defineProperty(ServiceWorkerContainer.prototype,'ready',{configurable:true,get:function(){return Promise.resolve(reg);}});}catch(e){}" +
        "}" +
        "setTimeout(function(){try{" +
        " var m='principal',k='',id='';" +
        " try{m=localStorage.getItem('mc_world')||'principal';}catch(e){}" +
        " try{k=localStorage.getItem('mc_chat_pw')||'';}catch(e){}" +
        " try{id=localStorage.getItem('mc_pid')||'';}catch(e){}" +
        " var eq='';try{var oe=JSON.parse(localStorage.getItem('mc_equipo')||'null');if(oe&&oe.nombre)eq=String(oe.nombre);}catch(e){}" +
        " if(P.configurarAvisos)P.configurarAvisos(JSON.stringify({mundo:m,clave:k,id:id,equipo:eq}));" +
        " try{var nk=['mc_dev_key','mc_device_key','mc_llave_dispositivo','mc_dev_priv'];" +
        "  for(var i=0;i<nk.length;i++){var v=localStorage.getItem(nk[i]);if(!v)continue;var t='',c=v,pb='';" +
        "   try{var o=JSON.parse(v);if(o&&o.clave){t=o.tipo||'';c=o.clave;pb=o.pub||'';}}catch(e){}" +
        "   if(P.guardarLlaveDispositivo)P.guardarLlaveDispositivo(JSON.stringify({tipo:t,clave:c,pub:pb}));break;}" +
        " }catch(e){}" +
        "}catch(e){}},5000);" +
        "}catch(e){}})();";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        if (Build.VERSION.SDK_INT >= 19) WebView.setWebContentsDebuggingEnabled(true);

        crearCanal();
        pedirPermisoNotificaciones();
        pedirBateriaUnaVez();
        if (getSharedPreferences("avisos", MODE_PRIVATE).getBoolean("activo", false)) arrancarServicioAvisos();

        String fallo = null;
        try {
            raiz = extraer();
            servidor = new Servidor(raiz, PUERTO_BASE, new AvisoPuerto() {
                public void esperando(final int intento, final int total) {
                    runOnUiThread(new Runnable() { public void run() {
                        if (franja != null) {
                            franja.setVisibility(View.VISIBLE);
                            franja.setText("Esperando su turno para arrancar\u2026 (intento "
                                    + (intento + 1) + " de " + total + ")");
                        }
                    }});
                }
            });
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

        franja = new TextView(this);
        franja.setTextColor(Color.WHITE);
        franja.setTextSize(15);
        franja.setGravity(android.view.Gravity.CENTER_VERTICAL);
        franja.setBackgroundColor(Color.rgb(13, 24, 42));
        franja.setPadding(24, 14, 24, 14);
        franja.setVisibility(View.GONE);
        FrameLayout.LayoutParams arriba = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        arriba.gravity = android.view.Gravity.TOP;
        caja.addView(franja, arriba);
        setContentView(caja);
        prepararActualizador(caja);
        actualizador.revisar();

        if (fallo == null) {
            web.loadUrl("http://127.0.0.1:" + servidor.puerto() + "/index.html" + colaAviso(getIntent()));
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
        s.setUserAgentString(s.getUserAgentString() + " MundoCubosApp/1.1");
        if (Build.VERSION.SDK_INT >= 21) {
            s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        }
        w.setBackgroundColor(Color.BLACK);
        /* puente para que la pagina pida notificaciones */
        w.addJavascriptInterface(new Puente(), "AndroidNotify");
        w.setWebViewClient(new WebViewClient() {
            @Override public void onPageStarted(WebView v, String url, Bitmap fav) { inyectar(v); }
            @Override public void onPageFinished(WebView v, String url) { inyectar(v); }
        });
        w.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(new Runnable() {
                    @Override public void run() { pedirMicro(request); }
                });
            }
            @Override
            public void onPermissionRequestCanceled(PermissionRequest request) {
                try { microPendiente.remove(request); } catch (Throwable e) { }
            }
        });
    }

    private void inyectar(WebView v) {
        try { v.evaluateJavascript(SHIM, null); } catch (Throwable e) { Log.w(TAG, "shim", e); }
    }

    // ---------------------------------------------------------- notificaciones

    /** Lo que la pagina ve como window.AndroidNotify. */
    public class Puente {
        @JavascriptInterface
        public void mostrar(final String titulo, final String texto) {
            runOnUiThread(new Runnable() {
                @Override public void run() { mostrarAviso(titulo, texto); }
            });
        }

        @JavascriptInterface
        public boolean tienePermiso() { return permisoNotificaciones(); }

        /** La pagina manda mundo, contrasena de sala y su id; se guarda y arranca el servicio. */
        /** La pagina invita a un jugador concreto: le pasa su id estable y su
         *  llave publica (las dos cosas las tiene en la presencia) y el telefono
         *  cifra para el y lo encola. */
        @JavascriptInterface
        public void invitar(final String idEstable, final String pk, final String sala, final String mundo) {
            Intent i = new Intent(MainActivity.this, ServicioAvisos.class);
            i.setAction(ServicioAvisos.ACCION_INVITAR);
            i.putExtra(ServicioAvisos.EXTRA_ID, idEstable);
            i.putExtra(ServicioAvisos.EXTRA_PK, pk);
            i.putExtra(ServicioAvisos.EXTRA_SALA, sala);
            i.putExtra(ServicioAvisos.EXTRA_MUNDO, mundo);
            startService(i);
        }

        /** La pagina manda el texto y el telefono lo cifra y lo publica. */
        @JavascriptInterface
        public void enviarChat(final String texto) {
            if (texto == null || texto.trim().length() == 0) return;
            Intent i = new Intent(MainActivity.this, ServicioAvisos.class);
            i.setAction(ServicioAvisos.ACCION_RESPUESTA);
            /* el tema de la sala, tal como lo dejo el servicio: sin el, no se manda */
            i.putExtra(ServicioAvisos.EXTRA_TEMA,
                    getSharedPreferences("avisos", MODE_PRIVATE).getString("tema_sala", ""));
            android.os.Bundle b = new android.os.Bundle();
            b.putCharSequence(ServicioAvisos.EXTRA_TEXTO, texto);
            android.app.RemoteInput.addResultsToIntent(
                    new android.app.RemoteInput[]{new android.app.RemoteInput.Builder(
                            ServicioAvisos.EXTRA_TEXTO).build()}, i, b);
            startService(i);
        }

        @JavascriptInterface
        public void configurarAvisos(final String json) {
            runOnUiThread(new Runnable() {
                @Override public void run() { guardarAvisos(json); }
            });
        }

        /** La pagina deja su llave privada de dispositivo; se guarda para cuando llegue el sobre. */
        /** Copia al portapapeles del telefono (los enlaces de invitacion, por ejemplo). */
        @JavascriptInterface
        public void copiar(final String texto) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        if (texto == null || texto.length() == 0) return;
                        android.content.ClipboardManager cm =
                                (android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                        if (cm != null) {
                            cm.setPrimaryClip(android.content.ClipData.newPlainText("Mundo Cubos", texto));
                            avisoCorto("Copiado: ya lo puedes pegar");
                        }
                    } catch (Throwable e) { Log.w(TAG, "copiar", e); }
                }
            });
        }

        /** Muestra el QR de vinculacion de este aparato (nombre, id y llave publica). */
        @JavascriptInterface
        public void mostrarVinculo(final String nombre, final String id) {
            runOnUiThread(new Runnable() {
                @Override public void run() { dialogoVinculo(nombre, id); }
            });
        }

        /** Fija la llave del otro: el texto del QR, o su nombre y la huella de 8. */
        @JavascriptInterface
        public void vincular(final String nombre, final String llave) {
            try {
                Intent i = new Intent(MainActivity.this, ServicioAvisos.class);
                i.setAction(ServicioAvisos.ACCION_VINCULAR);
                i.putExtra(ServicioAvisos.EXTRA_NOMBRE, nombre);
                i.putExtra(ServicioAvisos.EXTRA_LLAVE, llave);
                startService(i);
            } catch (Throwable e) { Log.w(TAG, "vincular", e); }
        }

        @JavascriptInterface
        public void guardarLlaveDispositivo(final String json) {
            runOnUiThread(new Runnable() {
                @Override public void run() { guardarDispositivo(json); }
            });
        }

        @JavascriptInterface
        public boolean hayLlaveDispositivo() {
            return getSharedPreferences("avisos", MODE_PRIVATE)
                    .getString("disp_clave", "").length() > 0;
        }

        @JavascriptInterface
        public boolean avisosActivos() {
            return getSharedPreferences("avisos", MODE_PRIVATE).getBoolean("activo", false);
        }

        @JavascriptInterface
        public void pedirPermiso() {
            runOnUiThread(new Runnable() {
                @Override public void run() { pedirPermisoNotificaciones(); }
            });
        }
    }

    /** Guarda la configuracion del servicio de avisos y lo arranca. */
    private void guardarAvisos(String json) {
        try {
            String mundo = Avisos.campo(json, "mundo");
            String clave = Avisos.campo(json, "clave");
            String id = Avisos.campo(json, "id");
            String equipo = Avisos.campo(json, "equipo");
            SharedPreferences p = getSharedPreferences("avisos", MODE_PRIVATE);
            p.edit()
                    .putString("mundo", mundo == null || mundo.length() == 0 ? "principal" : mundo)
                    .putString("clave", clave == null ? "" : clave)
                    .putString("id", id == null ? "" : id)
                    .putString("equipo", equipo == null ? "" : equipo)
                    .putBoolean("activo", true)
                    .apply();
            arrancarServicioAvisos();
        } catch (Throwable e) { Log.w(TAG, "configurar avisos", e); }
    }

    /** Guarda tipo y material de la llave privada de dispositivo (solo en las preferencias de la app). */
    /** El QR con la llave publica del aparato, y su huella para poder dictarla. */
    private void dialogoVinculo(String nombre, String id) {
        try {
            String pubSpki = getSharedPreferences("avisos", MODE_PRIVATE).getString("disp_pub", "");
            byte[] cruda = Avisos.crudaDeSpki(android.util.Base64.decode(pubSpki, android.util.Base64.DEFAULT));
            if (cruda == null) { avisoCorto("Todavia no hay llave del aparato."); return; }
            String pk = android.util.Base64.encodeToString(cruda, android.util.Base64.NO_WRAP);
            long ahora = System.currentTimeMillis() / 1000L;
            long vence = com.mundocubos.avisos.Vinculo.venceEn(ahora);
            String carga = com.mundocubos.avisos.Vinculo.carga(nombre, id, pk, vence);
            String huella = com.mundocubos.avisos.Vinculo.huella(pk);
            android.graphics.Bitmap bm = QrAndroid.dibuja(com.mundocubos.avisos.Vinculo.qr(carga, 640));
            android.widget.ImageView iv = new android.widget.ImageView(this);
            iv.setImageBitmap(bm);
            int pad = (int) (16 * getResources().getDisplayMetrics().density);
            iv.setPadding(pad, pad, pad, pad);
            iv.setBackgroundColor(android.graphics.Color.WHITE);
            android.widget.LinearLayout caja = new android.widget.LinearLayout(this);
            caja.setOrientation(android.widget.LinearLayout.VERTICAL);
            caja.addView(iv);
            android.widget.TextView tv = new android.widget.TextView(this);
            java.util.Calendar cv = java.util.Calendar.getInstance();
            cv.setTimeInMillis(vence * 1000L);
            String hora = String.format(java.util.Locale.US, "%02d:%02d",
                    cv.get(java.util.Calendar.HOUR_OF_DAY), cv.get(java.util.Calendar.MINUTE));
            tv.setText("Huella: " + huella
                    + "\nVale hasta las " + hora + ". Despues de eso ya no sirve: genera otro.");
            tv.setTextSize(13);
            tv.setPadding(pad, pad, pad, pad);
            caja.addView(tv);
            new android.app.AlertDialog.Builder(this)
                    .setTitle("Mi vinculo")
                    .setView(caja)
                    .setPositiveButton("Cerrar", null)
                    .setNeutralButton("Generar otro", new android.content.DialogInterface.OnClickListener() {
                        @Override public void onClick(android.content.DialogInterface d, int w) {
                            dialogoVinculo(nombre, id);   // se arma al momento, con hora nueva
                        }
                    })
                    .show();
        } catch (Throwable e) { Log.w(TAG, "dialogo vinculo", e); avisoCorto("No pude armar el QR."); }
    }

    private void avisoCorto(String t) {
        try { android.widget.Toast.makeText(this, t, android.widget.Toast.LENGTH_SHORT).show(); } catch (Throwable e) { }
    }

    private void guardarDispositivo(String json) {
        try {
            String tipo = Avisos.campo(json, "tipo");
            String clave = Avisos.campo(json, "clave");
            String pub = Avisos.campo(json, "pub");
            if (clave == null || clave.length() == 0) return;
            getSharedPreferences("avisos", MODE_PRIVATE).edit()
                    .putString("disp_tipo", tipo == null ? "" : tipo)
                    .putString("disp_clave", clave)
                    .putString("disp_pub", pub == null ? "" : pub)
                    .apply();
            Log.i(TAG, "llave de dispositivo guardada (" + (tipo == null ? "sin tipo" : tipo) + ")");
        } catch (Throwable e) { Log.w(TAG, "llave dispositivo", e); }
    }

    private void arrancarServicioAvisos() {
        try {
            if (!permisoNotificaciones()) return;   // sin permiso no tiene sentido el servicio
            Intent s = new Intent(this, ServicioAvisos.class);
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(s);
            else startService(s);
        } catch (Throwable e) { Log.w(TAG, "arrancar servicio", e); }
    }

    /** Pide una sola vez, al abrir por primera vez, la exclusion de la optimizacion de bateria
     *  y, si el fabricante tiene su propia pantalla de autoarranque, la abre despues.
     *  Son los dialogos del sistema: la app no pinta nada propio. */
    private void pedirBateriaUnaVez() {
        try {
            SharedPreferences p = getSharedPreferences("avisos", MODE_PRIVATE);
            if (p.getBoolean("bateria_pedida", false)) return;
            p.edit().putBoolean("bateria_pedida", true).apply();
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            boolean libre = pm != null && pm.isIgnoringBatteryOptimizations(getPackageName());
            if (!libre) {
                Intent i = new Intent("android.settings.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS");
                i.setData(Uri.parse("package:" + getPackageName()));
                try {
                    startActivity(i);
                    pendienteAuto = true;   // el autoarranque, al volver
                    return;
                } catch (Throwable e) {
                    try { startActivity(new Intent("android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS")); }
                    catch (Throwable e2) { }
                }
            }
            abrirAutoarranque();
        } catch (Throwable e) { Log.w(TAG, "bateria", e); }
    }

    /** Pantalla de autoarranque del fabricante, si existe. Solo una vez. */
    private void abrirAutoarranque() {
        try {
            SharedPreferences p = getSharedPreferences("avisos", MODE_PRIVATE);
            if (p.getBoolean("auto_pedido", false)) return;
            p.edit().putBoolean("auto_pedido", true).apply();
            Intent i = pantallaAutoarranque();
            if (i != null) startActivity(i);
        } catch (Throwable e) { Log.w(TAG, "autoarranque", e); }
    }

    private Intent pantallaAutoarranque() {
        String[][] lista = {
                {"com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
                {"com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
                {"com.hihonor.systemmanager", "com.hihonor.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
                {"com.samsung.android.lool", "com.samsung.android.sm.ui.battery.BatteryActivity"},
                {"com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"},
                {"com.oplus.safecenter", "com.oplus.safecenter.permission.startup.StartupAppListActivity"},
                {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"},
                {"com.oneplus.security", "com.oneplus.security.chainlaunch.view.ChainLaunchAppListActivity"},
                {"com.letv.android.letvsafe", "com.letv.android.letvsafe.AutobootManageActivity"},
                {"com.asus.mobilemanager", "com.asus.mobilemanager.autostart.AutoStartActivity"}
        };
        for (String[] c : lista) {
            try {
                Intent i = new Intent();
                i.setComponent(new ComponentName(c[0], c[1]));
                if (getPackageManager().resolveActivity(i, 0) != null) return i;
            } catch (Throwable e) { }
        }
        return null;
    }

    @Override protected void onActivityResult(int codigo, int resultado, Intent datos) {
        super.onActivityResult(codigo, resultado, datos);
        if (actualizador != null) actualizador.onActivityResult(codigo, resultado, datos);
    }

    @Override protected void onResume() {
        super.onResume();
        if (pendienteAuto) { pendienteAuto = false; abrirAutoarranque(); }
        // Cada vez que el jugador vuelve a la app se mira si hay version nueva.
        if (actualizador != null) actualizador.onResume();
    }

    private void crearCanal() {
        if (Build.VERSION.SDK_INT < 26) return;
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm == null || nm.getNotificationChannel(CANAL) != null) return;
            NotificationChannel c = new NotificationChannel(CANAL, "Mundo Cubos",
                    NotificationManager.IMPORTANCE_DEFAULT);
            c.setDescription("Avisos del juego: version nueva, partidas, equipo.");
            c.enableVibration(true);
            nm.createNotificationChannel(c);
        } catch (Throwable e) { Log.w(TAG, "canal", e); }
    }

    private boolean permisoNotificaciones() {
        try {
            if (Build.VERSION.SDK_INT >= 33) {
                return checkSelfPermission("android.permission.POST_NOTIFICATIONS")
                        == PackageManager.PERMISSION_GRANTED;
            }
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            return nm == null || nm.areNotificationsEnabled();
        } catch (Throwable e) { return false; }
    }

    private void pedirPermisoNotificaciones() {
        try {
            if (Build.VERSION.SDK_INT < 33) return;
            if (permisoNotificaciones()) return;
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, PEDIR_NOTIF);
        } catch (Throwable e) { Log.w(TAG, "pedir permiso", e); }
    }

    /** Pinta el aviso en la barra de estado; al tocarlo vuelve a la app. */
    private void mostrarAviso(String titulo, String texto) {
        try {
            if (titulo == null || titulo.trim().length() == 0) titulo = "Mundo Cubos";
            if (texto == null) texto = "";
            Intent i = new Intent(this, MainActivity.class);
            i.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
            PendingIntent pi = PendingIntent.getActivity(this, 0, i, flags);
            Notification.Builder b = (Build.VERSION.SDK_INT >= 26)
                    ? new Notification.Builder(this, CANAL)
                    : new Notification.Builder(this);
            b.setSmallIcon(R.drawable.ic_stat_cubo)
                    .setContentTitle(titulo)
                    .setContentText(texto)
                    .setStyle(new Notification.BigTextStyle().bigText(texto))
                    .setAutoCancel(true)
                    .setWhen(System.currentTimeMillis())
                    .setContentIntent(pi);
            if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_DEFAULT);
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm == null) return;
            nm.notify(idAviso++, b.build());
        } catch (Throwable e) { Log.w(TAG, "aviso", e); }
    }

    /**
     * Microfono: se concede sin volver a preguntar.
     * Android pregunta una sola vez (el permiso del sistema); a partir de ahi cada
     * getUserMedia de la pagina se concede al instante. Solo se pregunta a Android
     * cuando el permiso todavia no esta dado, y todas las peticiones que lleguen
     * mientras el dialogo esta abierto se contestan juntas con esa respuesta, en vez
     * de abrir otro dialogo por cada una.
     */
    private void pedirMicro(PermissionRequest req) {
        try {
            if (!origenDelJuego(req.getOrigin())) { req.deny(); return; }
            boolean quiereAudio = false;
            for (String r : req.getResources()) {
                if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) quiereAudio = true;
            }
            if (!quiereAudio) { req.deny(); return; }
            if (tieneMicro()) {
                req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                return;
            }
            if (!microPendiente.contains(req)) microPendiente.add(req);
            if (microPidiendo) return;              // ya hay un dialogo abierto: no se abre otro
            microPidiendo = true;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 77);
        } catch (Throwable e) {
            Log.w(TAG, "micro", e);
            try { req.deny(); } catch (Throwable x) { }
        }
    }

    private boolean tieneMicro() {
        try {
            return Build.VERSION.SDK_INT < 23
                    || checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
        } catch (Throwable e) { return false; }
    }

    /** Solo el propio juego (el servidor local) puede pedir el microfono. */
    private boolean origenDelJuego(android.net.Uri origen) {
        try {
            if (origen == null) return false;
            String host = origen.getHost();
            return "127.0.0.1".equals(host) || "localhost".equals(host);
        } catch (Throwable e) { return false; }
    }


    @Override
    public void onRequestPermissionsResult(int code, String[] p, int[] res) {
        if (code == PEDIR_NOTIF) {
            String estado = (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED)
                    ? "granted" : "denied";
            if (web != null) {
                try {
                    web.evaluateJavascript("window.__mcNotifPermiso && window.__mcNotifPermiso('"
                            + estado + "')", null);
                } catch (Throwable e) { }
            }
            return;
        }
        if (code == 77) {
            boolean dado = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
            microPidiendo = false;
            /* todas las peticiones que esperaban, con esta sola respuesta */
            for (PermissionRequest req : new java.util.ArrayList<PermissionRequest>(microPendiente)) {
                try {
                    if (dado) req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    else req.deny();
                } catch (Throwable e) { }
            }
            microPendiente.clear();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        /* llega al tocar un aviso con la app ya abierta: se avisa a la pagina */
        try {
            final String llamada = intent == null ? null : intent.getStringExtra("llamada");
            final String mundo = intent == null ? null : intent.getStringExtra("mundo");
            if (web != null && (llamada != null || mundo != null)) {
                web.evaluateJavascript("window.__mcAvisoAbierto && window.__mcAvisoAbierto("
                        + comillasJs(llamada) + "," + comillasJs(mundo) + ")", null);
            }
        } catch (Throwable e) { Log.w(TAG, "nuevo intent", e); }
    }

    /** Lo que se agrega a la URL cuando la app se abre desde un aviso. */
    private static String colaAviso(Intent i) {
        try {
            if (i == null) return "";
            String llamada = i.getStringExtra("llamada");
            String de = i.getStringExtra("llamada_de");
            String mundo = i.getStringExtra("mundo");
            StringBuilder s = new StringBuilder();
            if (llamada != null && llamada.length() > 0) s.append("&mc_llamada=").append(uri(llamada));
            if (de != null && de.length() > 0) s.append("&mc_de=").append(uri(de));
            if (mundo != null && mundo.length() > 0) s.append("&mc_mundo=").append(uri(mundo));
            return s.length() == 0 ? "" : "?" + s.substring(1);
        } catch (Throwable e) { return ""; }
    }

    private static String uri(String t) {
        try { return java.net.URLEncoder.encode(t, "UTF-8"); } catch (Throwable e) { return t; }
    }

    private static String comillasJs(String t) {
        if (t == null) return "null";
        return "\"" + t.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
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

    /** Avisa en pantalla mientras se espera el puerto fijo. */
    interface AvisoPuerto { void esperando(int intento, int total); }

    // -------------------------------------------------- aviso de version nueva

    /** El actualizador es una pieza comun a todas las apps: se configura aqui y
     *  no sabe nada del juego. */
    private Actualizador actualizador;

    /** Version del juego que va dentro de este APK (assets/version.txt = "847-4"). */
    private String versionInstalada() {
        try {
            String v = leerAsset("version.txt").trim();
            int g = v.indexOf('-');
            return (g > 0 ? v.substring(0, g) : v).trim();
        } catch (Exception e) { return ""; }
    }

    private void prepararActualizador(FrameLayout caja) {
        actualizador = new Actualizador(this, caja,
                "https://sam675805-netizen.github.io/mundo-cubos/manifiesto-mundos2.json",
                "Mundo Cubos",                     // nombre que se muestra
                versionInstalada());
        actualizador.usarFranja(franja);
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

        Servidor(File raiz, int puertoFijo, AvisoPuerto aviso) throws IOException {
            this.raiz = raiz;
            ServerSocket elegido = null;
            IOException ultimo = null;
            // El puerto NO cambia nunca: el origen (http://127.0.0.1:8734) es donde
            // el navegador guarda las partidas. Si se abriera en otro puerto, el
            // jugador veria el juego vacio. Por eso se espera y se reintenta.
            int[] esperas = {0, 500, 1000, 1500, 2000, 3000, 3000, 4000, 4000, 5000, 5000};
            for (int i = 0; i < esperas.length && elegido == null; i++) {
                if (esperas[i] > 0) {
                    try { Thread.sleep(esperas[i]); } catch (InterruptedException ie) { Thread.currentThread().interrupt(); }
                    if (aviso != null) aviso.esperando(i, esperas.length);
                }
                try {
                    elegido = new ServerSocket(puertoFijo, 128, InetAddress.getByName("127.0.0.1"));
                } catch (IOException e) { ultimo = e; }
            }
            if (elegido == null) {
                throw new IOException("El puerto " + puertoFijo + " esta ocupado por otra aplicacion. "
                        + "Cierra las demas apps y vuelve a abrir el juego.");
            }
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
                            "No esta".getBytes("UTF-8"), null);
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
