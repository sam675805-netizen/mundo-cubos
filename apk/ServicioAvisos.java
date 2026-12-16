package com.mundocubos.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.util.Log;

import com.mundocubos.avisos.AvisoRuta;
import com.mundocubos.avisos.Avisos;
import com.mundocubos.avisos.ColaSalida;

/**
 * Servicio en primer plano que mantiene la conexion con el broker y avisa con
 * notificaciones aunque la app este cerrada.
 *
 * Mientras corre deja una notificacion fija y discreta (canal de importancia
 * minima, sin sonido), como WhatsApp. Si el usuario la quita, Android puede
 * matar el servicio: es el precio de Android 8+.
 */
public class ServicioAvisos extends Service {

    static final String TAG = "MundoCubos";
    static final String CANAL_AVISOS = "mundo-cubos";
    static final String CANAL_SERVICIO = "mundo-cubos-servicio";
    static final int ID_FIJA = 900;
    static final int ID_AVISO = 1000;

    private Avisos avisos;
    private Handler ui;
    private int siguiente = ID_AVISO;
    private ColaSalida cola;
    private volatile boolean vivo = true;
    private Thread bomba;

    /** Responder desde el propio aviso, con la app cerrada. */
    static final String ACCION_RESPUESTA = "com.mundocubos.avisos.RESPONDER";
    static final String EXTRA_TEXTO = "respuesta";
    /** Tema al que va la respuesta. Sin el, o si no es el de la sala, no se manda:
     *  asi una respuesta nacida de un aviso que no era de la sala no se publica. */
    static final String EXTRA_TEMA = "tema";
    static final String ACCION_INVITAR = "com.mundocubos.avisos.INVITAR";
    /** Fijar la llave del otro con lo que vino de su QR. */
    static final String ACCION_VINCULAR = "com.mundocubos.avisos.VINCULAR";
    static final String EXTRA_NOMBRE = "nombre";
    static final String EXTRA_LLAVE = "llave";
    static final String EXTRA_ID = "id";
    static final String EXTRA_PK = "pk";
    static final String EXTRA_SALA = "sala";
    static final String EXTRA_MUNDO = "mundo";

    @Override public void onCreate() {
        super.onCreate();
        ui = new Handler(Looper.getMainLooper());
        canales();
        cola = new ColaSalida(this);
        startForeground(ID_FIJA, fija("Conectando con Mundo Cubos..."));
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACCION_RESPUESTA.equals(intent.getAction())) {
            CharSequence t = null;
            try {
                android.os.Bundle r = android.app.RemoteInput.getResultsFromIntent(intent);
                if (r != null) t = r.getCharSequence(EXTRA_TEXTO);
            } catch (Throwable e) { Log.w(TAG, "respuesta del aviso", e); }
            final String tema = intent.getStringExtra(EXTRA_TEMA);
            if (t != null && t.toString().trim().length() > 0) encolarYEnviar(t.toString(), tema);
        }
        if (intent != null && ACCION_VINCULAR.equals(intent.getAction())) {
            final String nombre = intent.getStringExtra(EXTRA_NOMBRE);
            final String llave = intent.getStringExtra(EXTRA_LLAVE);
            new Thread(new Runnable() { @Override public void run() {
                try {
                    if (avisos == null) { Log.w(TAG, "vincular: sin servicio todavia"); return; }
                    String[] r = avisos.vincular(nombre, llave);
                    if (r == null) { Log.i(TAG, "vincular: no pude (revisa el nombre o la llave)"); return; }
                    if ("ok".equals(r[0])) Log.i(TAG, "vincular: " + r[1] + " fijado, huella " + r[2]);
                    else if ("vencido".equals(r[0])) Log.i(TAG, "vincular: el QR de " + r[1] + " vencio, no se fijo nada");
                    else if ("viejo".equals(r[0])) Log.i(TAG, "vincular: QR de una version vieja, no se fijo nada");
                    else Log.i(TAG, "vincular: no entendi el QR, no se fijo nada");
                } catch (Throwable e) { Log.w(TAG, "vincular", e); }
            } }, "vincular").start();
        }
        if (intent != null && ACCION_INVITAR.equals(intent.getAction())) {
            final String id = intent.getStringExtra(EXTRA_ID);
            final String pk = intent.getStringExtra(EXTRA_PK);
            final String sala = intent.getStringExtra(EXTRA_SALA);
            final String mundo = intent.getStringExtra(EXTRA_MUNDO);
            new Thread(new Runnable() { @Override public void run() {
                encolarYEnviarSobre(id, pk, sala, mundo);
            } }, "invitar").start();
        }
        arrancarBomba();
        final SharedPreferences p = getSharedPreferences("avisos", MODE_PRIVATE);
        final String mundo = p.getString("mundo", "principal");
        final String clave = p.getString("clave", "");
        final String id = p.getString("id", "");
        final String equipo = p.getString("equipo", "");
        final String dispTipo = p.getString("disp_tipo", "");
        final String dispClave = p.getString("disp_clave", "");
        final String dispPub = p.getString("disp_pub", "");
        Thread t = new Thread(new Runnable() {
            @Override public void run() {
                try {
                    if (avisos != null) avisos.parar();
                    avisos = new Avisos(new Avisos.Entrega() {
                        @Override public void aviso(String titulo, String texto, String mundo, String llamada, String responderA) {
                            notificar(titulo, texto, mundo, llamada, responderA);
                        }
                    });
                    avisos.huellaPrevia(p.getString("huella_inv", ""));
                    avisos.alGuardarHuella(new Avisos.Huella() {
                        @Override public void guardar(String h) {
                            p.edit().putString("huella_inv", h).apply();
                        }
                    });
                    avisos.configurar(mundo, clave, id, equipo);
                    avisos.configurarLlaveDispositivo(dispTipo, dispClave);
                    avisos.llaveDispositivoPublica(dispPub);
                    /* la pagina tambien manda por aqui: deja anotado el tema de la
                       sala para que una respuesta sepa a donde va (o no vaya) */
                    String temaAntes = p.getString("tema_sala", "");
                    String temaAhora = avisos.topicoChat() == null ? "" : avisos.topicoChat();
                    p.edit().putString("tema_sala", temaAhora).apply();
                    if (temaAntes.length() > 0 && !temaAntes.equals(temaAhora)) {
                        /* cambio la llave de sala: los sobres de sala que esperaban no
                           los podria abrir nadie, mejor no publicarlos */
                        int fuera = cola.borrarTema(temaAntes);
                        if (fuera > 0) Log.i(TAG, "tirados " + fuera + " mensaje(s) de la sala vieja");
                    }
                    avisos.arrancar();
                    /* si quedo en un respaldo, se dice: dos jugadores en servidores
                       distintos no se ven, y eso no puede quedar en silencio */
                    String usado = avisos.brokerActual();
                    if (usado != null && !usado.equals(com.mundocubos.avisos.Avisos.BROKER)) {
                        fija("Servidor de respaldo: " + usado.replace("tcp://", "")
                                + ". Si no ves a todos, pueden estar en otro servidor.");
                    } else {
                        fija("Conectado. Te avisamos aunque cierres el juego.");
                    }
                } catch (Throwable e) {
                    Log.w(TAG, "servicio de avisos", e);
                    fija("Sin conexion. Se reintenta solo.");
                }
            }
        }, "avisos-mqtt");
        t.setDaemon(true);
        t.start();
        return START_STICKY;
    }

    /** Cifra con el mismo esquema de la web, lo guarda en la cola y prueba a
     *  mandarlo. Si no hay red, se queda guardado y la bomba lo reintenta. */
    private void encolarYEnviar(String texto, String tema) {
        try {
            if (avisos == null) { Log.w(TAG, "sin conexion todavia: no puedo cifrar"); return; }
            boolean pareja = avisos.parejaLista(tema);
            if (!AvisoRuta.sePuedeResponder(tema, avisos.topicoChat(), pareja)) {
                Log.w(TAG, "respuesta sin destino valido: no se manda");
                return;
            }
            String[] sobre;
            String llave;
            int version;
            if (pareja) {
                /* privado: se cifra con el secreto de la pareja, que solo tienen los dos */
                sobre = avisos.cifrarPareja(tema, texto);
                if (sobre == null) { Log.w(TAG, "sin secreto de pareja: no se manda"); return; }
                llave = sobre[2];
                version = 2;
            } else {
                if (!avisos.hayLlaveSala()) { Log.w(TAG, "sin llave de sala: no se manda"); return; }
                sobre = avisos.cifrar(texto);
                if (sobre == null) { Log.w(TAG, "sin llave de sala: no puedo cifrar"); return; }
                if (!AvisoRuta.sePuedeResponder(sobre[0], tema, false)) {
                    Log.w(TAG, "la respuesta no es del tema pedido: no se manda");
                    return;
                }
                llave = "sala";
                version = 1;
            }
            long id = cola.encolar(sobre[0], sobre[1], llave, version);
            if (id < 0) return;
            if (avisos.publicar(sobre[0], sobre[1])) {
                cola.listo(id);
                Log.i(TAG, "mensaje enviado");
            } else {
                cola.fallo(id);
                Log.i(TAG, "sin conexion: el mensaje queda en la cola (" + cola.pendientes() + ")");
            }
        } catch (Throwable e) {
            Log.w(TAG, "encolarYEnviar", e);
        }
    }

    /** Invitacion a un jugador: cifra para su llave publica, guarda en la cola y
     *  prueba a mandarla. Igual que el chat: si no hay red, se reintenta sola. */
    private void encolarYEnviarSobre(String id, String pk, String sala, String mundo) {
        try {
            if (avisos == null) { Log.w(TAG, "invitar: sin conexion todavia"); return; }
            String[] sobre = avisos.invitar(id, pk, sala, mundo);
            if (sobre == null) { Log.w(TAG, "invitar: no pude cifrar (falta llave del aparato o la del otro)"); return; }
            long fila = cola.encolar(sobre[0], sobre[1], "aparato", 1);
            if (fila < 0) return;
            if (avisos.publicar(sobre[0], sobre[1])) { cola.listo(fila); Log.i(TAG, "invitacion enviada"); }
            else { cola.fallo(fila); Log.i(TAG, "invitacion en la cola"); }
        } catch (Throwable e) {
            Log.w(TAG, "encolarYEnviarSobre", e);
        }
    }

    /** Vacía la cola sola: cada 5 s mira que toca y reintenta con espera creciente. */
    private void arrancarBomba() {
        if (bomba != null) return;
        bomba = new Thread(new Runnable() {
            @Override public void run() {
                while (vivo) {
                    try {
                        java.util.List<String[]> pend = cola.vencidos(10);
                        for (int i = 0; i < pend.size(); i++) {
                            String[] f = pend.get(i);
                            boolean ok = avisos != null && avisos.publicar(f[1], f[2]);
                            if (ok) { cola.listo(Long.parseLong(f[0])); }
                            else { cola.fallo(Long.parseLong(f[0])); }
                        }
                        if (pend.size() > 0) {
                            fija(cola.pendientes() > 0
                                    ? "Sin conexion. " + cola.pendientes() + " mensaje(s) esperando."
                                    : "Conectado. Te avisamos aunque cierres el juego.");
                        }
                    } catch (Throwable e) {
                        Log.w(TAG, "bomba de la cola", e);
                    }
                    try { Thread.sleep(5000); } catch (InterruptedException e) { return; }
                }
            }
        }, "cola-salida");
        bomba.setDaemon(true);
        bomba.start();
    }

    @Override public void onDestroy() {
        vivo = false;
        if (avisos != null) avisos.parar();
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent i) { return null; }

    // ------------------------------------------------------------- notificaciones

    private void canales() {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (nm.getNotificationChannel(CANAL_SERVICIO) == null) {
            NotificationChannel c = new NotificationChannel(CANAL_SERVICIO, "Mundo Cubos en segundo plano",
                    NotificationManager.IMPORTANCE_MIN);
            c.setDescription("Aviso fijo mientras la app escucha mensajes del juego.");
            c.setShowBadge(false);
            nm.createNotificationChannel(c);
        }
        if (nm.getNotificationChannel(CANAL_AVISOS) == null) {
            NotificationChannel c = new NotificationChannel(CANAL_AVISOS, "Mundo Cubos",
                    NotificationManager.IMPORTANCE_DEFAULT);
            c.setDescription("Mensajes e invitaciones del juego.");
            c.enableVibration(true);
            nm.createNotificationChannel(c);
        }
    }

    private Notification fija(String texto) {
        Notification.Builder b = (Build.VERSION.SDK_INT >= 26)
                ? new Notification.Builder(this, CANAL_SERVICIO)
                : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_cubo)
                .setContentTitle("Mundo Cubos")
                .setContentText(texto)
                .setOngoing(true)
                .setShowWhen(false)
                .setContentIntent(abrir(null, null));
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_MIN);
        Notification n = b.build();
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(ID_FIJA, n);
        } catch (Throwable e) { }
        return n;
    }

    private void notificar(String titulo, String texto, String mundo, String llamada, String responderA) {
        try {
            Notification.Builder b = (Build.VERSION.SDK_INT >= 26)
                    ? new Notification.Builder(this, CANAL_AVISOS)
                    : new Notification.Builder(this);
            b.setSmallIcon(R.drawable.ic_stat_cubo)
                    .setContentTitle(titulo)
                    .setContentText(texto)
                    .setStyle(new Notification.BigTextStyle().bigText(texto))
                    .setAutoCancel(true)
                    .setWhen(System.currentTimeMillis())
                    .setContentIntent(abrir(mundo, llamada));
            if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_DEFAULT);
            /* Responder sin abrir el juego: el texto va al servicio, se cifra con la
               llave de la sala y se publica en el tema de la sala. Solo se ofrece si
               el aviso vino de ese tema: si el aviso era del equipo, del buzon o de
               una llamada, responder lo publicaria en el chat publico. */
            boolean puede = avisos != null
                    && AvisoRuta.sePuedeResponder(responderA, avisos.topicoChat(),
                            avisos.parejaLista(responderA));
            if (puede) {
                try {
                    Intent r = new Intent(this, ServicioAvisos.class).setAction(ACCION_RESPUESTA);
                    r.putExtra(EXTRA_TEMA, responderA);
                    int fr = PendingIntent.FLAG_UPDATE_CURRENT;
                    if (Build.VERSION.SDK_INT >= 23) fr |= PendingIntent.FLAG_MUTABLE;
                    PendingIntent pr = PendingIntent.getService(this, 7, r, fr);
                    android.app.RemoteInput ri = new android.app.RemoteInput.Builder(EXTRA_TEXTO)
                            .setLabel("Responder").build();
                    Notification.Action accion = new Notification.Action.Builder(
                            android.graphics.drawable.Icon.createWithResource(this, R.drawable.ic_stat_cubo),
                            "Responder", pr).addRemoteInput(ri).build();
                    b.addAction(accion);
                } catch (Throwable e) { Log.w(TAG, "boton responder", e); }
            }
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(siguiente++, b.build());
        } catch (Throwable e) { Log.w(TAG, "notificar", e); }
    }

    /** Al tocar el aviso se abre la app; si trae mundo, se le pasa. */
    private PendingIntent abrir(String mundo, String llamada) {
        Intent i = new Intent(this, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (mundo != null && mundo.length() > 0) i.putExtra("mundo", mundo);
        /* id de la llamada: la app lo pasa a la pagina para que abra en esa llamada */
        if (llamada != null && llamada.length() > 0) {
            int barra = llamada.indexOf('|');
            if (barra >= 0) {
                i.putExtra("llamada", llamada.substring(0, barra));
                i.putExtra("llamada_de", llamada.substring(barra + 1));
            } else {
                i.putExtra("llamada", llamada);
            }
        }
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        int cual = (llamada != null && llamada.length() > 0) ? 2 : (mundo == null ? 0 : 1);
        return PendingIntent.getActivity(this, cual, i, flags);
    }
}
