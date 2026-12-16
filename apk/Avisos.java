package com.mundocubos.avisos;

import org.eclipse.paho.client.mqttv3.IMqttDeliveryToken;
import org.eclipse.paho.client.mqttv3.MqttCallback;
import org.eclipse.paho.client.mqttv3.MqttClient;
import org.eclipse.paho.client.mqttv3.MqttConnectOptions;
import org.eclipse.paho.client.mqttv3.MqttMessage;
import org.eclipse.paho.client.mqttv3.persist.MemoryPersistence;

import java.nio.charset.Charset;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

import javax.crypto.Cipher;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * Nucleo de los avisos con la app cerrada: cliente MQTT nativo contra el mismo
 * broker publico que usa la web (broker.hivemq.com) y descifrado del chat de
 * sala con el mismo algoritmo que chat-instinct.js.
 *
 * No depende de Android a proposito: asi se puede compilar y probar en una
 * computadora (ver prueba/PruebaAvisos.java).
 *
 * Lo que escucha:
 *   <prefijo>/ch/<hash>   chat de la sala, cifrado (AES-GCM 256, llave PBKDF2 de la contrasena)
 *   <prefijo>/p/+         quien esta en el mundo (solo para saber el nombre si hiciera falta)
 *   <prefijo>/rtc/<id>    invitaciones y llamadas (JSON en claro)
 * Donde <prefijo> es "mundocubos-sam675805-v3" o "mundocubos-sam675805-v3-<mundo>".
 */
public class Avisos {

    public interface Entrega {
        /** titulo: "Mundo Cubos" o el nombre del mundo; texto: lo que se avisa. */
        void aviso(String titulo, String texto, String mundo);
    }

    public static final String BROKER = "tcp://broker.hivemq.com:1883";
    static final String RAIZ = "mundocubos-sam675805-v3";
    static final String SAL = "mundocubos-chat-v1";
    static final int ITER = 150000;
    static final Charset UTF8 = Charset.forName("UTF-8");

    private final Entrega entrega;
    private MqttClient cli;
    private SecretKeySpec llave;
    private String topicoChat;
    private String prefijo;
    private String mundo;
    private String miId;
    private volatile boolean vivo;
    private final SecureRandom azar = new SecureRandom();

    public Avisos(Entrega entrega) { this.entrega = entrega; }

    /** mundo: "principal", "mario"...; clave: contrasena de la sala ("" si no hay). */
    public void configurar(String mundo, String clave, String miId) {
        this.mundo = (mundo == null || mundo.length() == 0) ? "principal" : mundo;
        this.miId = miId == null ? "" : miId;
        this.prefijo = RAIZ + ("principal".equals(this.mundo) ? "" : "-" + this.mundo);
        this.llave = null;
        this.topicoChat = null;
        if (clave != null && clave.length() > 0) {
            try {
                byte[] bits = pbkdf2(clave, SAL, ITER, 32);
                this.llave = new SecretKeySpec(bits, "AES");
                MessageDigest md = MessageDigest.getInstance("SHA-256");
                md.update(bits);
                md.update("|topico".getBytes(UTF8));
                String hex = hex(md.digest());
                this.topicoChat = RAIZ + "/ch/" + hex.substring(0, 16);
            } catch (Throwable e) {
                this.llave = null;
                this.topicoChat = null;
            }
        }
    }

    public String topicoChat() { return topicoChat; }
    public String prefijo() { return prefijo; }

    /** Conecta y se suscribe. Bloquea hasta conectar (o lanza excepcion). */
    public void arrancar() throws Exception {
        if (cli != null && cli.isConnected()) return;
        String id = "mcand_" + Math.abs(azar.nextInt());
        if (id.length() > 23) id = id.substring(0, 23);   // limite de MQTT 3.1.1
        cli = new MqttClient(BROKER, id, new MemoryPersistence());
        MqttConnectOptions o = new MqttConnectOptions();
        o.setCleanSession(true);
        o.setAutomaticReconnect(true);
        o.setConnectionTimeout(10);
        o.setKeepAliveInterval(30);
        cli.setCallback(new MqttCallback() {
            @Override public void connectionLost(Throwable c) { }
            @Override public void messageArrived(String topico, MqttMessage m) {
                try { alMensaje(topico, m.getPayload()); } catch (Throwable e) { }
            }
            @Override public void deliveryComplete(IMqttDeliveryToken t) { }
        });
        cli.connect(o);
        vivo = true;
        String[] temas = temas();
        int[] qos = new int[temas.length];
        cli.subscribe(temas, qos);
    }

    String[] temas() {
        if (topicoChat != null) {
            return new String[]{topicoChat, prefijo + "/rtc/" + miId};
        }
        return new String[]{prefijo + "/rtc/" + miId};
    }

    public void parar() {
        vivo = false;
        try { if (cli != null && cli.isConnected()) cli.disconnect(); } catch (Throwable e) { }
        try { if (cli != null) cli.close(); } catch (Throwable e) { }
        cli = null;
    }

    public boolean conectado() { return cli != null && cli.isConnected(); }

    // ------------------------------------------------------------------ entrada

    void alMensaje(String topico, byte[] carga) {
        if (carga == null || carga.length == 0) return;
        String txt = new String(carga, UTF8);
        if (topicoChat != null && topico.equals(topicoChat)) {
            String[] par = descifrar(txt);
            if (par == null) return;
            String nombre = par[0], cuerpo = par[1];
            if (cuerpo.length() == 0) return;
            entrega.aviso(nombre + " en " + nombreMundo(), cuerpo, mundo);
            return;
        }
        if (topico.startsWith(prefijo + "/rtc/")) {
            String tipo = campo(txt, "t");
            String quien = campo(txt, "nm");
            if ("call-invite".equals(tipo)) {
                entrega.aviso("Mundo Cubos: te invitan",
                        (quien == null || quien.length() == 0 ? "Alguien" : quien)
                                + " te invita a una llamada en " + nombreMundo(), mundo);
            }
        }
    }

    private String nombreMundo() {
        if ("principal".equals(mundo)) return "el mundo principal";
        return "el mundo " + mundo;
    }

    // ------------------------------------------------------------------ cifrado

    /** Devuelve {nombre, texto} o null si no se puede abrir. */
    public String[] descifrar(String sobre) {
        if (llave == null) return null;
        try {
            String ivb = campo(sobre, "iv");
            String cb = campo(sobre, "c");
            if (ivb == null || cb == null) return null;
            byte[] iv = Base64.getDecoder().decode(ivb);
            byte[] ct = Base64.getDecoder().decode(cb);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, llave, new GCMParameterSpec(128, iv));
            String claro = new String(c.doFinal(ct), UTF8);
            String n = campo(claro, "n");
            String t = campo(claro, "t");
            if (t == null) return null;
            return new String[]{n == null ? "Jugador" : n, t};
        } catch (Throwable e) {
            return null;
        }
    }

    /** Cifra como lo hace la web; se usa para la prueba y para mandar desde el servicio. */
    public String cifrar(String nombre, String texto) throws Exception {
        if (llave == null) throw new IllegalStateException("sin llave");
        byte[] iv = new byte[12];
        azar.nextBytes(iv);
        String claro = "{\"n\":" + comillas(nombre) + ",\"t\":" + comillas(texto)
                + ",\"ts\":" + System.currentTimeMillis() + "}";
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, llave, new GCMParameterSpec(128, iv));
        byte[] ct = c.doFinal(claro.getBytes(UTF8));
        return "{\"v\":1,\"iv\":" + comillas(Base64.getEncoder().encodeToString(iv))
                + ",\"c\":" + comillas(Base64.getEncoder().encodeToString(ct)) + "}";
    }

    static byte[] pbkdf2(String clave, String sal, int iter, int bytes) throws Exception {
        SecretKeyFactory f = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256");
        PBEKeySpec esp = new PBEKeySpec(clave.toCharArray(), sal.getBytes(UTF8), iter, bytes * 8);
        return f.generateSecret(esp).getEncoded();
    }

    static String hex(byte[] b) {
        StringBuilder s = new StringBuilder();
        for (byte x : b) s.append(String.format("%02x", x));
        return s.toString();
    }

    static String comillas(String t) {
        StringBuilder s = new StringBuilder("\"");
        for (int i = 0; i < t.length(); i++) {
            char ch = t.charAt(i);
            if (ch == '"' || ch == '\\') s.append('\\').append(ch);
            else if (ch == '\n') s.append("\\n");
            else if (ch < 0x20) s.append(' ');
            else s.append(ch);
        }
        return s.append('"').toString();
    }

    /** Lee un campo de texto de un JSON plano, sin traer una libreria entera. */
    public static String campo(String json, String nombre) {
        if (json == null) return null;
        String busca = "\"" + nombre + "\"";
        int i = json.indexOf(busca);
        if (i < 0) return null;
        int d = json.indexOf(':', i + busca.length());
        if (d < 0) return null;
        int p = d + 1;
        while (p < json.length() && Character.isWhitespace(json.charAt(p))) p++;
        if (p >= json.length() || json.charAt(p) != '"') return null;
        StringBuilder s = new StringBuilder();
        for (int k = p + 1; k < json.length(); k++) {
            char ch = json.charAt(k);
            if (ch == '\\' && k + 1 < json.length()) {
                char nx = json.charAt(k + 1);
                if (nx == 'n') s.append('\n');
                else if (nx == 't') s.append('\t');
                else s.append(nx);
                k++;
            } else if (ch == '"') {
                return s.toString();
            } else {
                s.append(ch);
            }
        }
        return null;
    }
}
