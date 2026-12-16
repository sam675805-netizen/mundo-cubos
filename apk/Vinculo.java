package com.mundocubos.avisos;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;

import java.nio.charset.Charset;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.EnumMap;
import java.util.Map;

/**
 * El QR de vinculacion: lleva el nombre, el id del aparato y su llave publica.
 *
 * Con eso el otro lado fija la llave SIN depender del intercambio por el tema, que
 * hoy nadie firma: quien tenga la contrasena de la sala podria publicar una llave
 * con el nombre del otro y quedarse en medio. Si la llave viene del QR, esa llave
 * es la buena y cualquier otra se rechaza.
 *
 * Formato: MCV1|<nombre b64url>|<id b64url>|<llave publica cruda 65 bytes en b64url>
 * La llave va CRUDA (04||X||Y), igual que viaja por el broker, para no tener dos
 * formatos. La huella son los primeros 4 bytes del SHA-256, en hex: 8 caracteres,
 * para poder dictarla si no hay camara.
 *
 * No depende de Android a proposito (el dibujo a Bitmap esta en QrAndroid).
 */
public final class Vinculo {

    public static final String PREFIJO = "MCV1";
    static final Charset UTF8 = Charset.forName("UTF-8");

    private Vinculo() { }

    static String b64(String t) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(t.getBytes(UTF8));
    }

    static String deb64(String t) {
        return new String(Base64.getUrlDecoder().decode(t), UTF8);
    }

    /** La carga que va dentro del QR. */
    public static String carga(String nombre, String id, String pkCrudaB64) {
        return PREFIJO + "|" + b64(nombre == null ? "" : nombre) + "|" + b64(id == null ? "" : id)
                + "|" + b64(pkCrudaB64 == null ? "" : pkCrudaB64);
    }

    /** Devuelve {nombre, id, llave cruda b64} o null si no es un QR nuestro. */
    public static String[] leer(String carga) {
        if (carga == null) return null;
        String t = carga.trim();
        String[] p = t.split("\\|");
        if (p.length != 4 || !PREFIJO.equals(p[0])) return null;
        try {
            String nombre = deb64(p[1]);
            String id = deb64(p[2]);
            String pk = deb64(p[3]);
            if (nombre.length() == 0 || pk.length() == 0) return null;
            if (Base64.getDecoder().decode(pk).length != 65) return null;
            return new String[]{nombre, id, pk};
        } catch (Throwable e) {
            return null;
        }
    }

    /** 8 hex de los primeros 4 bytes del SHA-256 de la llave cruda. */
    public static String huella(String pkCrudaB64) {
        try {
            byte[] k = Base64.getDecoder().decode(pkCrudaB64);
            byte[] h = MessageDigest.getInstance("SHA-256").digest(k);
            StringBuilder s = new StringBuilder();
            for (int i = 0; i < 4; i++) s.append(String.format("%02x", h[i]));
            return s.toString();
        } catch (Throwable e) { return ""; }
    }

    /** El QR como matriz de bits. El dibujo a imagen lo hace QrAndroid. */
    public static BitMatrix qr(String texto, int lado) throws Exception {
        Map<EncodeHintType, Object> pistas = new EnumMap<EncodeHintType, Object>(EncodeHintType.class);
        pistas.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M);
        pistas.put(EncodeHintType.CHARACTER_SET, "UTF-8");
        pistas.put(EncodeHintType.MARGIN, Integer.valueOf(2));
        return new QRCodeWriter().encode(texto, BarcodeFormat.QR_CODE, lado, lado, pistas);
    }
}
