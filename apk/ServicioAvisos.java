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

import com.mundocubos.avisos.Avisos;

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

    @Override public void onCreate() {
        super.onCreate();
        ui = new Handler(Looper.getMainLooper());
        canales();
        startForeground(ID_FIJA, fija("Conectando con Mundo Cubos..."));
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        final SharedPreferences p = getSharedPreferences("avisos", MODE_PRIVATE);
        final String mundo = p.getString("mundo", "principal");
        final String clave = p.getString("clave", "");
        final String id = p.getString("id", "");
        Thread t = new Thread(new Runnable() {
            @Override public void run() {
                try {
                    if (avisos != null) avisos.parar();
                    avisos = new Avisos(new Avisos.Entrega() {
                        @Override public void aviso(String titulo, String texto, String mundo) {
                            notificar(titulo, texto, mundo);
                        }
                    });
                    avisos.configurar(mundo, clave, id);
                    avisos.arrancar();
                    fija("Conectado. Te avisamos aunque cierres el juego.");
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

    @Override public void onDestroy() {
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
                .setContentIntent(abrir(null));
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_MIN);
        Notification n = b.build();
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(ID_FIJA, n);
        } catch (Throwable e) { }
        return n;
    }

    private void notificar(String titulo, String texto, String mundo) {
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
                    .setContentIntent(abrir(mundo));
            if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_DEFAULT);
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(siguiente++, b.build());
        } catch (Throwable e) { Log.w(TAG, "notificar", e); }
    }

    /** Al tocar el aviso se abre la app; si trae mundo, se le pasa. */
    private PendingIntent abrir(String mundo) {
        Intent i = new Intent(this, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (mundo != null && mundo.length() > 0) i.putExtra("mundo", mundo);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(this, mundo == null ? 0 : 1, i, flags);
    }
}
