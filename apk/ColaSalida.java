package com.mundocubos.avisos;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.util.Log;

import java.util.ArrayList;
import java.util.List;

/**
 * Cola de salida del telefono: lo que el jugador manda y todavia no salio.
 *
 * Se guarda en SQLite, no en memoria: si el telefono se queda sin red, o el
 * usuario cierra la app, o Android mata el servicio, el mensaje sigue ahi y se
 * reintenta cuando vuelve la conexion. Cada reintento espera mas que el anterior
 * (5 s, 10, 20, 40... hasta 5 minutos) para no machacar el broker.
 *
 * Lo que se guarda ya va cifrado: el sobre es el mismo que se publica, asi que un
 * reintento no vuelve a cifrar ni cambia el mensaje.
 *
 * v2 (16 dic 2026): cada fila anota CON QUE llave se cifro ('sala', 'equipo' o
 * 'pareja:<nombre>') y de que version es el sobre (1 = llave de sala, 2 = llave de
 * pareja). Antes solo se guardaba el tema, y si la llave cambiaba el sobre viejo
 * se publicaba igual y el otro lado no lo podia abrir. Ademas, al cambiar la llave
 * de sala se borran los sobres de sala que quedaron esperando: ya no sirven.
 */
public class ColaSalida extends SQLiteOpenHelper {

    static final String TAG = "MundoCubos";
    static final String DB = "cola-salida.db";
    static final int VERSION = 2;

    public ColaSalida(Context c) {
        super(c.getApplicationContext(), DB, null, VERSION);
    }

    static final String CREA = "CREATE TABLE salida ("
            + "id INTEGER PRIMARY KEY AUTOINCREMENT,"
            + "tema TEXT NOT NULL,"
            + "carga TEXT NOT NULL,"
            + "llave TEXT NOT NULL DEFAULT '',"
            + "sobre INTEGER NOT NULL DEFAULT 1,"
            + "creado INTEGER NOT NULL,"
            + "intentos INTEGER NOT NULL DEFAULT 0,"
            + "proximo INTEGER NOT NULL)";

    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL(CREA);
    }

    /** v1 -> v2: se conservan los pendientes. Los que ya estaban son todos de la
     *  sala (la cola nunca llevo privados), asi que quedan con llave 'sala' y
     *  sobre 1, que es lo que son. */
    @Override public void onUpgrade(SQLiteDatabase db, int vieja, int nueva) {
        if (vieja < 2) {
            try { db.execSQL("ALTER TABLE salida ADD COLUMN llave TEXT NOT NULL DEFAULT ''"); }
            catch (Throwable e) { Log.w(TAG, "no pude anadir llave a la cola", e); }
            try { db.execSQL("ALTER TABLE salida ADD COLUMN sobre INTEGER NOT NULL DEFAULT 1"); }
            catch (Throwable e) { Log.w(TAG, "no pude anadir sobre a la cola", e); }
            try { db.execSQL("UPDATE salida SET llave = 'sala' WHERE llave = ''"); }
            catch (Throwable e) { Log.w(TAG, "no pude marcar los pendientes como de sala", e); }
            return;
        }
        db.execSQL("DROP TABLE IF EXISTS salida");
        onCreate(db);
    }

    /** Guarda un mensaje para mandarlo ya. Devuelve el id, o -1 si no se pudo.
     *  llave: con cual se cifro ('sala', 'equipo', 'pareja:<nombre>').
     *  sobre: version del sobre (1 = llave de sala, 2 = llave de pareja). */
    public long encolar(String tema, String carga, String llave, int sobre) {
        try {
            ContentValues v = new ContentValues();
            v.put("tema", tema);
            v.put("carga", carga);
            v.put("llave", llave == null ? "" : llave);
            v.put("sobre", sobre);
            v.put("creado", System.currentTimeMillis());
            v.put("intentos", 0);
            v.put("proximo", System.currentTimeMillis());
            return getWritableDatabase().insert("salida", null, v);
        } catch (Throwable e) {
            Log.w(TAG, "no pude guardar en la cola", e);
            return -1;
        }
    }

    /** Los que ya toca intentar: {id, tema, carga, llave, sobre}. */
    public List<String[]> vencidos(int max) {
        List<String[]> lista = new ArrayList<String[]>();
        Cursor c = null;
        try {
            c = getReadableDatabase().query("salida",
                    new String[]{"id", "tema", "carga", "llave", "sobre"},
                    "proximo <= ?", new String[]{String.valueOf(System.currentTimeMillis())},
                    null, null, "id ASC", String.valueOf(max));
            while (c.moveToNext()) {
                lista.add(new String[]{String.valueOf(c.getLong(0)), c.getString(1), c.getString(2),
                        c.getString(3), String.valueOf(c.getInt(4))});
            }
        } catch (Throwable e) {
            Log.w(TAG, "no pude leer la cola", e);
        } finally {
            if (c != null) try { c.close(); } catch (Throwable ignored) { }
        }
        return lista;
    }

    /** Borra lo pendiente de un tema: se usa cuando ese tema deja de valer (por
     *  ejemplo, cambio la llave de sala) y el sobre ya no lo podria abrir nadie. */
    public int borrarTema(String tema) {
        try {
            if (tema == null || tema.length() == 0) return 0;
            return getWritableDatabase().delete("salida", "tema = ?", new String[]{tema});
        } catch (Throwable e) { Log.w(TAG, "no pude borrar los pendientes de un tema", e); return 0; }
    }

    public void listo(long id) {
        try { getWritableDatabase().delete("salida", "id = ?", new String[]{String.valueOf(id)}); }
        catch (Throwable e) { Log.w(TAG, "no pude borrar de la cola", e); }
    }

    /** Apunta un fallo y calcula cuando se reintenta: 5 s, 10, 20... tope 5 min. */
    public void fallo(long id) {
        Cursor c = null;
        try {
            SQLiteDatabase db = getWritableDatabase();
            c = db.query("salida", new String[]{"intentos"}, "id = ?",
                    new String[]{String.valueOf(id)}, null, null, null);
            int intentos = 0;
            if (c.moveToNext()) intentos = c.getInt(0);
            long espera = 5000L * (1L << Math.min(intentos, 6));   // 5s..320s
            if (espera > 300000L) espera = 300000L;
            ContentValues v = new ContentValues();
            v.put("intentos", intentos + 1);
            v.put("proximo", System.currentTimeMillis() + espera);
            db.update("salida", v, "id = ?", new String[]{String.valueOf(id)});
        } catch (Throwable e) {
            Log.w(TAG, "no pude apuntar el fallo", e);
        } finally {
            if (c != null) try { c.close(); } catch (Throwable ignored) { }
        }
    }

    public int pendientes() {
        Cursor c = null;
        try {
            c = getReadableDatabase().rawQuery("SELECT COUNT(*) FROM salida", null);
            if (c.moveToNext()) return c.getInt(0);
        } catch (Throwable e) {
            Log.w(TAG, "no pude contar la cola", e);
        } finally {
            if (c != null) try { c.close(); } catch (Throwable ignored) { }
        }
        return 0;
    }
}
