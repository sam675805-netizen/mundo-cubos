package com.mundocubos.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

/**
 * Arranca el servicio de avisos cuando el telefono termina de encenderse, si el
 * jugador lo dejo activado. No pide nada raro: solo RECEIVE_BOOT_COMPLETED, que
 * es un permiso normal (se concede al instalar).
 */
public class ArranqueAlEncender extends BroadcastReceiver {

    @Override public void onReceive(Context c, Intent i) {
        try {
            String a = i == null ? null : i.getAction();
            if (!Intent.ACTION_BOOT_COMPLETED.equals(a)
                    && !"android.intent.action.QUICKBOOT_POWERON".equals(a)
                    && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) return;
            SharedPreferences p = c.getSharedPreferences("avisos", Context.MODE_PRIVATE);
            if (!p.getBoolean("activo", false)) return;
            Intent s = new Intent(c, ServicioAvisos.class);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s);
            else c.startService(s);
        } catch (Throwable e) { }
    }
}
