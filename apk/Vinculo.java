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

    /** Cuanto vale un QR, en segundos. Corto para pasar el telefono de mano en mano y
     *  que no quede uno viejo sirviendo: 5 minutos. */
    public static final int VIGENCIA = 300;

    /** Lo que se saca de un QR. estado: ok | vencido | viejo | roto. */
    public static final class Leido {
        public String estado = "roto";
        public String nombre = "";
        public String id = "";
        public String pk = "";
        public long exp;
    }

    /** La carga que va dentro del QR. expSeg: cuando vence, en segundos epoch. */
    public static String carga(String nombre, String id, String pkCrudaB64, long expSeg) {
        return PREFIJO + "|" + b64(nombre == null ? "" : nombre) + "|" + b64(id == null ? "" : id)
                + "|" + b64(pkCrudaB64 == null ? "" : pkCrudaB64) + "|" + expSeg;
    }

    public static long venceEn(long ahoraSeg) { return ahoraSeg + VIGENCIA; }

    /** Lee un QR y dice si vale. ahoraSeg: el reloj de quien escanea. Un QR vencido NO
     *  devuelve llave: queda como si no hubiera nada. */
    public static Leido leer(String carga, long ahoraSeg) {
        Leido l = new Leido();
        if (carga == null) return l;
        String[] p = carga.trim().split("\\|");
        if (p.length == 4 && PREFIJO.equals(p[0])) { l.estado = "viejo"; return l; }
        if (p.length != 5 || !PREFIJO.equals(p[0])) { l.estado = "roto"; return l; }
        try {
            l.nombre = deb64(p[1]);
            l.id = deb64(p[2]);
            l.pk = deb64(p[3]);
            l.exp = Long.parseLong(p[4].trim());
        } catch (Throwable e) { l.estado = "roto"; return l; }
        if (l.nombre.length() == 0 || l.pk.length() == 0) { l.estado = "roto"; return l; }
        try {
            if (Base64.getDecoder().decode(l.pk).length != 65) { l.estado = "roto"; return l; }
        } catch (Throwable e) { l.estado = "roto"; return l; }
        if (l.exp <= ahoraSeg) { l.estado = "vencido"; l.pk = ""; return l; }
        l.estado = "ok";
        return l;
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
