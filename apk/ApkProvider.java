package com.mundocubos.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;

import java.io.File;
import java.io.FileNotFoundException;

/**
 * Deja que el instalador de Android lea el APK que la app acaba de bajar.
 * Sin esto, Android 7 o superior rechaza el archivo por venir de la carpeta
 * privada de la app. Solo expone ese APK, y el permiso de lectura viaja con el
 * intent que abre el instalador.
 */
public class ApkProvider extends ContentProvider {

    static final String AUTORIDAD = "com.mundocubos.app.apk";
    static final String NOMBRE = "actualizacion.apk";

    static Uri uri() {
        return Uri.parse("content://" + AUTORIDAD + "/" + NOMBRE);
    }

    static File archivo(android.content.Context c) {
        return new File(c.getCacheDir(), NOMBRE);
    }

    @Override public boolean onCreate() { return true; }

    @Override public ParcelFileDescriptor openFile(Uri uri, String modo) throws FileNotFoundException {
        File f = archivo(getContext());
        if (!f.isFile()) throw new FileNotFoundException("no hay apk");
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public String getType(Uri uri) { return "application/vnd.android.package-archive"; }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
