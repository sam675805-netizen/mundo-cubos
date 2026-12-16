package com.mundocubos.app;

import android.graphics.Bitmap;
import android.graphics.Color;
import com.google.zxing.common.BitMatrix;

/** Dibuja la matriz del QR (Vinculo.qr) como imagen. Aparte porque esto si es Android. */
public final class QrAndroid {
    private QrAndroid() { }

    public static Bitmap dibuja(BitMatrix m) {
        int ancho = m.getWidth(), alto = m.getHeight();
        int[] pixeles = new int[ancho * alto];
        for (int y = 0; y < alto; y++) {
            int base = y * ancho;
            for (int x = 0; x < ancho; x++) pixeles[base + x] = m.get(x, y) ? Color.BLACK : Color.WHITE;
        }
        Bitmap b = Bitmap.createBitmap(ancho, alto, Bitmap.Config.ARGB_8888);
        b.setPixels(pixeles, 0, ancho, 0, 0, ancho, alto);
        return b;
    }
}
