package com.mundocubos.avisos;

import android.util.Log;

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
import javax.crypto.KeyAgreement;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;
import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.spec.PKCS8EncodedKeySpec;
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

    static final String TAG = "MundoCubos";


    /** Para guardar la huella de la ultima invitacion avisada. */
    public interface Huella { void guardar(String h); }

    public interface Entrega {
        /** titulo: "Mundo Cubos" o el nombre del mundo; texto: lo que se avisa.
         *  responderA: el tema al que se puede contestar desde la notificacion, o
         *  null si ese aviso no se puede contestar. Solo el chat de sala se
         *  contesta: es el unico que se cifra con la llave de la sala y viaja por
         *  su tema. Lo demas (equipo, buzon, llamada) no ofrece responder. */
        void aviso(String titulo, String texto, String mundo, String llamada, String responderA);
    }

    /* La lista, en orden: la primera es la de siempre y las otras son respaldo.
       Tiene que ser la MISMA que el campo "apk" de brokers.json: si cada uno elige
       un servidor distinto, los jugadores dejan de verse (los brokers publicos no
       se hablan entre si). Paho rota a la siguiente cuando reconecta. */
    public static final String[] BROKERS = {
            "tcp://broker.hivemq.com:1883",
            "tcp://broker.emqx.io:1883",
            "tcp://test.mosquitto.org:1883"};
    public static final String BROKER = BROKERS[0];
    static final String RAIZ = "mundocubos-sam675805-v3";
    static final String SAL = "mundocubos-chat-v1";
    static final int ITER = 150000;
    static final String SAL_EQUIPO = "mundocubos-equipo-v1";
    static final int ITER_EQUIPO = 60000;
    static final Charset UTF8 = Charset.forName("UTF-8");

    private final Entrega entrega;
    private Huella alGuardarHuella;
    private MqttClient cli;
    private SecretKeySpec llave;
    private SecretKeySpec llaveEquipo;
    private String topicoChat;
    private String topicoEquipo;
    private String topicoBuzon;
    private String equipo;
    /* llave del aparato que deja la pagina (la misma que va en el QR): con ella se
       cifra el chat privado de pareja, igual que en la web. */
    private String tipoLlaveDisp = "";
    private SecretKeySpec llaveDispAes;
    private PrivateKey llaveDispPriv;
    private String pubDisp = "";          // su publica, en SPKI base64
    /* bits de la llave de sala: de ahi sale el tema de cada pareja (como en la web) */
    private byte[] raizSala;
    /* tratos abiertos, por nombre normalizado ordenado */
    private final java.util.HashMap<String, Pareja> parejas = new java.util.HashMap<String, Pareja>();
    private String prefijo;
    private String mundo;
    private String miId;
    private volatile boolean vivo;
    private final SecureRandom azar = new SecureRandom();

    public Avisos(Entrega entrega) { this.entrega = entrega; }

    public void alGuardarHuella(Huella h) { alGuardarHuella = h; }

    /** mundo: "principal", "mario"...; clave: contrasena de la sala ("" si no hay);
     *  equipo: nombre del equipo ("" si no esta en ninguno). */
    /** Nombre con el que firma este telefono y su marca de mensaje propio (k),
     *  para que la pagina no repita como ajeno lo que ya mando el. */
    private String nombreYo = "Jugador";
    private String miK = "";

    public void identidad(String nombre, String marca) {
        if (nombre != null && nombre.trim().length() > 0) this.nombreYo = nombre.trim();
        if (marca != null && marca.trim().length() > 0) this.miK = marca.trim();
    }

    public void configurar(String mundo, String clave, String miId, String equipo) {
        this.mundo = (mundo == null || mundo.length() == 0) ? "principal" : mundo;
        this.miId = miId == null ? "" : miId;
        this.equipo = equipo == null ? "" : equipo.trim();
        this.prefijo = RAIZ + ("principal".equals(this.mundo) ? "" : "-" + this.mundo);
        this.llave = null;
        this.topicoChat = null;
        this.llaveEquipo = null;
        this.topicoEquipo = null;
        this.topicoBuzon = (this.miId.length() > 0) ? RAIZ + "/buzon/" + this.miId : null;
        if (this.equipo.length() > 0) {
            try {
                byte[] bits = pbkdf2(this.equipo.toLowerCase(), SAL_EQUIPO, ITER_EQUIPO, 32);
                this.llaveEquipo = new SecretKeySpec(bits, "AES");
                this.topicoEquipo = RAIZ + "/eq";   // el chat del equipo viaja por el canal del equipo
            } catch (Throwable e) {
                this.llaveEquipo = null;
                this.topicoEquipo = null;
            }
        }
        if (clave != null && clave.length() > 0) {
            try {
                byte[] bits = pbkdf2(clave, SAL, ITER, 32);
                this.raizSala = bits;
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

    /**
     * Guarda la llave privada de dispositivo que deja la pagina en el localStorage.
     * Formatos que entiende (base64 del material):
     *   "aes-gcm"    32 bytes de llave simetrica (el sobre trae {iv,c})
     *   "rsa-oaep"   PKCS#8 de una llave RSA (el sobre trae {k,iv,c}: k = llave AES envuelta)
     *   "ecdh-p256"  PKCS#8 de una llave EC P-256 (el sobre trae {epk,iv,c}: epk = llave publica
     *                efimera en SPKI; la llave AES sale de SHA-256 del secreto compartido)
     * Si el material viene sin tipo, se prueba como AES de 32 bytes.
     */
    public void configurarLlaveDispositivo(String tipo, String material) {
        tipoLlaveDisp = tipo == null ? "" : tipo.trim().toLowerCase();
        llaveDispAes = null;
        llaveDispPriv = null;
        if (material == null || material.trim().length() == 0) return;
        try {
            byte[] crudo = Base64.getDecoder().decode(material.trim());
            if (tipoLlaveDisp.length() == 0) {
                if (crudo.length == 32) { llaveDispAes = new SecretKeySpec(crudo, "AES"); tipoLlaveDisp = "aes-gcm"; }
                return;
            }
            if ("aes-gcm".equals(tipoLlaveDisp)) {
                if (crudo.length == 32) llaveDispAes = new SecretKeySpec(crudo, "AES");
            } else if ("rsa-oaep".equals(tipoLlaveDisp)) {
                llaveDispPriv = KeyFactory.getInstance("RSA").generatePrivate(new PKCS8EncodedKeySpec(crudo));
            } else if ("ecdh-p256".equals(tipoLlaveDisp) || "ecdh".equals(tipoLlaveDisp)) {
                llaveDispPriv = KeyFactory.getInstance("EC").generatePrivate(new PKCS8EncodedKeySpec(crudo));
            }
        } catch (Throwable e) {
            llaveDispAes = null;
            llaveDispPriv = null;
        }
    }

    /** La publica del aparato (SPKI base64). La pagina la guarda junto a la privada
     *  porque WebCrypto no deja sacar la publica de la privada. */
    public void llaveDispositivoPublica(String pub) { this.pubDisp = pub == null ? "" : pub.trim(); }

    public String publicaDispositivo() { return pubDisp; }

    public boolean hayLlaveDispositivo() { return llaveDispAes != null || llaveDispPriv != null; }
    public String tipoLlaveDispositivo() { return tipoLlaveDisp; }

    /** Descifra un sobre dirigido a este dispositivo. Devuelve {nombre, texto} o null. */
    public String[] descifrarDispositivo(String sobre) {
        try {
            String ivb = campo(sobre, "iv");
            String cb = campo(sobre, "c");
            if (ivb == null || cb == null) return null;
            byte[] iv = Base64.getDecoder().decode(ivb);
            byte[] ct = Base64.getDecoder().decode(cb);
            SecretKeySpec aes = llaveDispAes;
            if (aes == null && llaveDispPriv != null) {
                if ("rsa-oaep".equals(tipoLlaveDisp)) {
                    String kb = campo(sobre, "k");
                    if (kb == null) return null;
                    Cipher r = Cipher.getInstance("RSA/ECB/OAEPWithSHA-256AndMGF1Padding");
                    /* WebCrypto usa MGF1 con SHA-256; el JCE de Android pone SHA-1 por defecto */
                    r.init(Cipher.DECRYPT_MODE, llaveDispPriv,
                            new javax.crypto.spec.OAEPParameterSpec("SHA-256", "MGF1",
                                    java.security.spec.MGF1ParameterSpec.SHA256,
                                    javax.crypto.spec.PSource.PSpecified.DEFAULT));
                    aes = new SecretKeySpec(r.doFinal(Base64.getDecoder().decode(kb)), "AES");
                } else if ("ecdh-p256".equals(tipoLlaveDisp) || "ecdh".equals(tipoLlaveDisp)) {
                    String epkb = campo(sobre, "epk");
                    if (epkb == null) return null;
                    java.security.PublicKey efimera = KeyFactory.getInstance("EC")
                            .generatePublic(new java.security.spec.X509EncodedKeySpec(Base64.getDecoder().decode(epkb)));
                    KeyAgreement ka = KeyAgreement.getInstance("ECDH");
                    ka.init(llaveDispPriv);
                    ka.doPhase(efimera, true);
                    MessageDigest md = MessageDigest.getInstance("SHA-256");
                    aes = new SecretKeySpec(md.digest(ka.generateSecret()), "AES");
                }
            }
            if (aes == null) return null;
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, aes, new GCMParameterSpec(128, iv));
            String claro = new String(c.doFinal(ct), UTF8);
            String n = campo(claro, "n");
            String t = campo(claro, "t");
            if (t != null) return new String[]{n == null ? "Jugador" : n, t};
            /* invitacion del buzon: {de,nombre,sala,mundo,ts} */
            String nombre = campo(claro, "nombre");
            String sala = campo(claro, "sala");
            String mundoInv = campo(claro, "mundo");
            if (nombre == null && sala == null) return null;
            String quien = (nombre == null ? "Alguien" : nombre);
            String donde = (sala == null ? "" : sala) + (mundoInv == null ? "" : " (" + mundoInv + ")");
            return new String[]{quien, donde.length() == 0 ? "una sala" : donde};
        } catch (Throwable e) {
            return null;
        }
    }

    public String topicoChat() { return topicoChat; }
    /** Si hay llave de sala: sin ella no se puede cifrar nada de la sala. */
    public boolean hayLlaveSala() { return llave != null; }
    public String prefijo() { return prefijo; }

    /** Conecta y se suscribe. Bloquea hasta conectar (o lanza excepcion). */
    public void arrancar() throws Exception {
        if (cli != null && cli.isConnected()) return;
        String id = "mcand_" + Math.abs(azar.nextInt());
        if (id.length() > 23) id = id.substring(0, 23);   // limite de MQTT 3.1.1
        cli = new MqttClient(BROKERS[0], id, new MemoryPersistence());
        MqttConnectOptions o = new MqttConnectOptions();
        o.setServerURIs(BROKERS);            // la de siempre y los respaldos, en orden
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
        java.util.List<String> t = new java.util.ArrayList<String>();
        if (topicoChat != null) t.add(topicoChat);
        /* los privados de pareja: no se sabe de antemano con quien se va a hablar,
           asi que se escucha el nivel de las parejas y se descarta lo que no es mio
           (el tema es un hash; se comprueba calculando el mio con el nombre del que
           escribe). Sin llave de sala no hay tema de pareja que calcular. */
        if (raizSala != null) t.add(prefijo + "/ch/pv/+");
        if (topicoEquipo != null) t.add(topicoEquipo);
        if (topicoBuzon != null) t.add(topicoBuzon);
        t.add(prefijo + "/rtc/" + miId);
        return t.toArray(new String[0]);
    }

    public void parar() {
        vivo = false;
        try { if (cli != null && cli.isConnected()) cli.disconnect(); } catch (Throwable e) { }
        try { if (cli != null) cli.close(); } catch (Throwable e) { }
        cli = null;
    }

    public boolean conectado() { return cli != null && cli.isConnected(); }

    /** Cual de la lista esta en uso (para poder decirlo en el aviso). */
    public String brokerActual() {
        try { if (cli != null && cli.isConnected()) return cli.getServerURI(); } catch (Throwable e) { }
        return null;
    }

    /** Cifra un mensaje de chat de sala EXACTAMENTE como la web (chat-instinct.js):
     *  mismo objeto {n,t,h,ts,k}, mismo AES-GCM de 256 con IV de 12 bytes, mismo
     *  sobre {v:1, iv, c} en base64. Devuelve {tema, carga} o null si no hay llave. */
    public String[] cifrar(String texto) {
        if (llave == null || topicoChat == null) return null;
        try {
            org.json.JSONObject o = new org.json.JSONObject();
            o.put("n", nombreYo);
            String t = texto == null ? "" : texto.trim();
            if (t.length() > 140) t = t.substring(0, 140);
            o.put("t", t);
            o.put("h", hora());
            o.put("ts", System.currentTimeMillis());
            o.put("k", miK);
            byte[] iv = new byte[12];
            new SecureRandom().nextBytes(iv);
            javax.crypto.Cipher c = javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");
            c.init(javax.crypto.Cipher.ENCRYPT_MODE, llave,
                    new javax.crypto.spec.GCMParameterSpec(128, iv));
            byte[] ct = c.doFinal(o.toString().getBytes(UTF8));
            org.json.JSONObject sobre = new org.json.JSONObject();
            sobre.put("v", 1);
            sobre.put("iv", Base64.getEncoder().encodeToString(iv));
            sobre.put("c", Base64.getEncoder().encodeToString(ct));
            return new String[]{topicoChat, sobre.toString()};
        } catch (Throwable e) {
            Log.w(TAG, "no pude cifrar el mensaje", e);
            return null;
        }
    }

    /** Invitacion a un jugador concreto, por su buzon. Mismo esquema que la web
     *  (sala-privada.js, cifraPara): llave efimera ECDH P-256 contra la publica
     *  del otro, SHA-256 del secreto, AES-GCM 256, y el sobre {epk, iv, c}.
     *  El contenido es el mismo de la web: {de, nombre, sala, mundo, ts}.
     *
     *  Devuelve {tema, carga} o null. null con motivo en el log si falta la llave
     *  del aparato (sin ella no se puede cifrar para otro). */
    public String[] invitar(String idEstable, String pkSpkiBase64, String sala, String mundo) {
        if (idEstable == null || idEstable.trim().length() == 0) return null;
        if (llaveDispPriv == null) {
            Log.w(TAG, "invitar: no hay llave del aparato (ecdh-p256) para cifrar");
            return null;
        }
        if (pkSpkiBase64 == null || pkSpkiBase64.trim().length() == 0) {
            Log.w(TAG, "invitar: falta la llave publica del otro");
            return null;
        }
        try {
            java.security.KeyFactory kf = java.security.KeyFactory.getInstance("EC");
            java.security.PublicKey ajena = kf.generatePublic(
                    new java.security.spec.X509EncodedKeySpec(
                            Base64.getDecoder().decode(pkSpkiBase64.trim())));

            // pareja efimera, como la web
            java.security.KeyPairGenerator g = java.security.KeyPairGenerator.getInstance("EC");
            g.initialize(new java.security.spec.ECGenParameterSpec("secp256r1"));
            java.security.KeyPair efimera = g.generateKeyPair();

            javax.crypto.KeyAgreement ka = javax.crypto.KeyAgreement.getInstance("ECDH");
            ka.init(efimera.getPrivate());
            ka.doPhase(ajena, true);
            byte[] secreto = ka.generateSecret();
            byte[] bits = MessageDigest.getInstance("SHA-256").digest(secreto);
            SecretKeySpec clave = new SecretKeySpec(bits, "AES");

            org.json.JSONObject dentro = new org.json.JSONObject();
            dentro.put("de", miId == null ? "" : miId);
            dentro.put("nombre", nombreYo);
            dentro.put("sala", sala == null ? "" : sala);
            dentro.put("mundo", mundo == null ? this.mundo : mundo);
            dentro.put("ts", System.currentTimeMillis());

            byte[] iv = new byte[12];
            new SecureRandom().nextBytes(iv);
            javax.crypto.Cipher c = javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");
            c.init(javax.crypto.Cipher.ENCRYPT_MODE, clave, new javax.crypto.spec.GCMParameterSpec(128, iv));
            byte[] ct = c.doFinal(dentro.toString().getBytes(UTF8));

            org.json.JSONObject sobre = new org.json.JSONObject();
            sobre.put("epk", Base64.getEncoder().encodeToString(efimera.getPublic().getEncoded()));
            sobre.put("iv", Base64.getEncoder().encodeToString(iv));
            sobre.put("c", Base64.getEncoder().encodeToString(ct));

            String tema = RAIZ + "/buzon/" + idEstable.trim();
            return new String[]{tema, sobre.toString()};
        } catch (Throwable e) {
            Log.w(TAG, "no pude cifrar la invitacion", e);
            return null;
        }
    }

    /** Publica tal cual, con qos 0.
     *
     *  Retain SOLO en el buzon, y por una razon concreta: el buzon es un buzon. La
     *  web ya lo hace asi (sala-privada.js:214 y 235 publican con retain true), y
     *  sin el, una invitacion a alguien que no esta conectado se pierde. En el chat
     *  y en las llamadas va SIN retain: son eventos, no estados; si el broker los
     *  guardara, quien entre manana recibiria la conversacion vieja como si
     *  acabara de pasar.
     *
     *  Se decide por el tema, que es el que manda: lo que va a /buzon/ es buzon. */
    public boolean publicar(String tema, String carga) {
        try {
            if (cli == null || !cli.isConnected() || tema == null || carga == null) return false;
            boolean buzon = tema.indexOf("/buzon/") >= 0;
            MqttMessage m = new MqttMessage(carga.getBytes(UTF8));
            m.setQos(0);
            m.setRetained(buzon);
            cli.publish(tema, m);
            return true;
        } catch (Throwable e) {
            Log.w(TAG, "no pude publicar", e);
            return false;
        }
    }

    private static String hora() {
        java.util.Calendar c = java.util.Calendar.getInstance();
        return String.format(java.util.Locale.US, "%02d:%02d",
                c.get(java.util.Calendar.HOUR_OF_DAY), c.get(java.util.Calendar.MINUTE));
    }

    // ------------------------------------------------------------------ entrada

    void alMensaje(String topico, byte[] carga) {
        if (carga == null || carga.length == 0) return;
        String txt = new String(carga, UTF8);
        if (topico.startsWith(prefijo + "/ch/pv/")) { mensajePareja(topico, txt); return; }
        if (topicoChat != null && topico.equals(topicoChat)) {
            String[] par = descifrar(txt);
            if (par == null) return;
            String nombre = par[0], cuerpo = par[1];
            if (cuerpo.length() == 0) return;
            entrega.aviso(nombre + " en " + nombreMundo(), cuerpo, mundo, null, topicoChat);
            return;
        }
        if (topicoEquipo != null && topico.equals(topicoEquipo)) {
            /* por el canal del equipo tambien viaja quien esta conectado: solo interesan los {z} */
            String sobre = campo(txt, "z");
            if (sobre == null) return;
            String[] par = descifrarCon(llaveEquipo, sobre);
            if (par == null || par[1].length() == 0) return;
            entrega.aviso("Equipo " + equipo + ": " + par[0], par[1], mundo, null, null);
            return;
        }
        if (topicoBuzon != null && topico.equals(topicoBuzon)) {
            /* invitacion retenida: {v,tipo,epk,iv,c} cifrada para la llave del aparato */
            if (txt.trim().length() == 0) return;          // vacio = la borraron
            if (yaVisto(txt)) return;                       // el broker la repite al reconectar
            String[] par = descifrarDispositivo(txt);
            if (par == null) return;
            String de = par[0], sala = par[1];
            entrega.aviso("Mundo Cubos: te invitan", de + " te invita a " + sala, mundo, null, null);
            return;
        }
        if (topico.startsWith(prefijo + "/rtc/")) {
            String tipo = campo(txt, "t");
            String quien = campo(txt, "nm");
            if ("call-invite".equals(tipo)) {
                String cid = campo(txt, "cid");
                String de = campo(txt, "f");
                /* el aviso lleva "cid|idDelQueLlama" para que la app abra en esa llamada */
                String dato = (cid == null ? "" : cid) + "|" + (de == null ? "" : de);
                entrega.aviso("Mundo Cubos: te llaman",
                        (quien == null || quien.length() == 0 ? "Alguien" : quien)
                                + " te llama en " + nombreMundo(), mundo, dato, null);
            }
        }
    }

    /** Huella de la ultima invitacion avisada, para no repetirla al reconectar. */
    private String huellaVista;
    public void huellaPrevia(String h) { huellaVista = h; }
    public String huella(String sobre) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return hex(md.digest(sobre.getBytes(UTF8)));
        } catch (Throwable e) { return String.valueOf(sobre.hashCode()); }
    }
    private boolean yaVisto(String sobre) {
        String h = huella(sobre);
        if (h.equals(huellaVista)) return true;
        huellaVista = h;
        if (alGuardarHuella != null) { try { alGuardarHuella.guardar(h); } catch (Throwable e) { } }
        return false;
    }

    private String nombreMundo() {
        if ("principal".equals(mundo)) return "el mundo principal";
        return "el mundo " + mundo;
    }

    // ------------------------------------------------------- chat privado de pareja

    /* La llave publica viaja CRUDA (65 bytes: 04||X||Y), como la manda la web. La
       llave del aparato esta guardada en SPKI (91 bytes fijos en P-256), asi que se
       convierte al publicar y al recibir. Aceptar las dos formas evita que un cambio
       de formato deje a un lado sin hablar. */

    static final byte[] CABECERA_SPKI_P256 = {
            0x30, 0x59, 0x30, 0x13, 0x06, 0x07, 0x2a, (byte) 0x86, 0x48, (byte) 0xce,
            0x3d, 0x02, 0x01, 0x06, 0x08, 0x2a, (byte) 0x86, 0x48, (byte) 0xce, 0x3d,
            0x03, 0x01, 0x07, 0x03, 0x42, 0x00};

    /** SPKI -> cruda (los 65 ultimos bytes). null si no parece P-256. */
    public static byte[] crudaDeSpki(byte[] spki) {
        if (spki == null || spki.length < 65) return null;
        byte[] raw = new byte[65];
        System.arraycopy(spki, spki.length - 65, raw, 0, 65);
        return raw[0] == 0x04 ? raw : null;
    }

    /** cruda -> SPKI. */
    static byte[] spkiDeCruda(byte[] raw) {
        if (raw == null || raw.length != 65 || raw[0] != 0x04) return null;
        byte[] spki = new byte[CABECERA_SPKI_P256.length + 65];
        System.arraycopy(CABECERA_SPKI_P256, 0, spki, 0, CABECERA_SPKI_P256.length);
        System.arraycopy(raw, 0, spki, CABECERA_SPKI_P256.length, 65);
        return spki;
    }

    /** La huella de 8 de una llave que puede venir cruda (65) o SPKI (91). Asi el QR,
     *  lo que llega por el tema y lo guardado siempre se comparan sobre lo mismo. */
    public static String huellaDe(String pubB64) {
        try {
            byte[] k = Base64.getDecoder().decode(pubB64);
            byte[] raw = crudaDeSpki(spkiDeLoQueVenga(k));
            if (raw == null) return "";
            return Vinculo.huella(Base64.getEncoder().encodeToString(raw));
        } catch (Throwable e) { return ""; }
    }

    /** Acepta la llave del otro cruda (65) o SPKI (91) y devuelve SPKI para importar. */
    static byte[] spkiDeLoQueVenga(byte[] k) {
        if (k == null) return null;
        if (k.length == 65) return spkiDeCruda(k);
        if (k.length > 65 && k[k.length - 65] == 0x04) return k;   // ya es SPKI
        return null;
    }

    /* Igual que chat-instinct.js: el tema de una pareja sale de la llave de la sala
       y de los dos nombres ordenados; el contenido va cifrado con un secreto que
       solo tienen los dos, sacado por ECDH P-256 con la llave del aparato. El
       secreto es el ECDH crudo de 32 bytes, sin hash encima: asi lo hace la web y
       asi tiene que ser aqui o no se hablan. */

    /** Sin acentos, minusculas, espacios de sobra fuera y uno solo entre palabras. */
    static String norm(String s) {
        if (s == null) return "";
        String t;
        try {
            t = java.text.Normalizer.normalize(s, java.text.Normalizer.Form.NFD)
                    .replaceAll("\\p{M}+", "");
        } catch (Throwable e) { t = s; }
        return t.toLowerCase(java.util.Locale.ROOT).replaceAll("\\s+", " ").trim();
    }

    static String parNorm(String a, String b) {
        String x = norm(a), y = norm(b);
        return (x.compareTo(y) <= 0) ? (x + "|" + y) : (y + "|" + x);
    }

    /** El tema de la pareja, o null si no hay llave de sala. */
    public String temaPareja(String a, String b) {
        if (raizSala == null) return null;
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            md.update(raizSala);
            md.update(("|pv|" + parNorm(a, b)).getBytes(UTF8));
            return RAIZ + "/ch/pv/" + hex(md.digest()).substring(0, 16);
        } catch (Throwable e) { return null; }
    }

    /** Un trato con otro jugador: su tema, su llave publica y el secreto ya sacado. */
    public static final class Pareja {
        public String otro = "";          // nombre del otro, tal como lo escribe el
        public String tema = "";          // tema de encuentro (sale de la llave de sala)
        public String temaS;              // tema del contenido (sale del secreto), si ya hay
        public String pubAjena = "";      // su llave publica, en base64 (cruda o SPKI)
        public SecretKeySpec secreto;
        public boolean pvkMio;
        public int fallos;                // privados que llegaron y no se pudieron abrir
        public String huella;             // la del QR: si esta, manda ella
        public boolean verificado;        // la llave que uso es la del QR
    }

    public Pareja parejaPorNombre(String otro) {
        String par = parNorm(nombreYo, otro);
        Pareja p = parejas.get(par);
        if (p == null) {
            p = new Pareja();
            p.otro = otro == null ? "" : otro;
            p.tema = temaPareja(nombreYo, otro);
            if (p.tema == null) return null;
            parejas.put(par, p);
        }
        return p;
    }

    public Pareja parejaPorTema(String tema) {
        for (Pareja p : parejas.values()) {
            if (p.tema != null && p.tema.equals(tema)) return p;
            if (p.temaS != null && p.temaS.equals(tema)) return p;
        }
        return null;
    }

    /** Se suscribe a un tema nuevo sin reconectar (el de contenido aparece despues). */
    void suscribir(String tema) {
        try {
            if (cli != null && cli.isConnected() && tema != null && tema.length() > 0) {
                cli.subscribe(tema, 0);
            }
        } catch (Throwable e) { Log.w(TAG, "no pude suscribir a la pareja", e); }
    }

    /** El tema del contenido: sale del secreto, asi que quien solo tenga la contrasena
     *  de la sala ya no lo puede calcular. */
    String temaDeSecreto(Pareja p) {
        if (p == null || p.secreto == null) return null;
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            md.update(p.secreto.getEncoded());
            md.update("|tema".getBytes(UTF8));
            return RAIZ + "/ch/pv/" + hex(md.digest()).substring(0, 16);
        } catch (Throwable e) { return null; }
    }

    /** Fija la llave del otro con lo que vino del QR (o solo su huella, si la dictaron).
     *  Con la llave fijada, cualquier otra llave que llegue con ese nombre se rechaza. */
    public String[] vincular(String nombre, String llaveOHuella) {
        String quien = nombre == null ? "" : nombre.trim();
        String dato = llaveOHuella == null ? "" : llaveOHuella.trim();
        /* si lo que llega es el texto del QR, manda el QR: se lee aqui y, si vencio, no
           se fija nada (queda como si no hubiera nada). El reloj que vale es el de este
           aparato, que es el que escanea. */
        if (dato.startsWith(Vinculo.PREFIJO + "|")) {
            Vinculo.Leido l = Vinculo.leer(dato, System.currentTimeMillis() / 1000L);
            if ("vencido".equals(l.estado)) return new String[]{"vencido", l.nombre.length() > 0 ? l.nombre : quien, ""};
            if ("viejo".equals(l.estado)) return new String[]{"viejo", quien, ""};
            if (!"ok".equals(l.estado)) return new String[]{"roto", quien, ""};
            if (l.nombre.length() > 0) quien = l.nombre;
            dato = l.pk;
        }
        if (quien.length() == 0) return new String[]{"roto", quien, ""};
        Pareja p = parejaPorNombre(quien);
        if (p == null) return new String[]{"roto", quien, ""};
        try {
            byte[] k = Base64.getDecoder().decode(dato);
            if (k.length == 65 || k.length == 91) {
                byte[] spki = spkiDeLoQueVenga(k);
                if (spki != null) {
                    p.pubAjena = Base64.getEncoder().encodeToString(spki);
                    p.huella = huellaDe(p.pubAjena);
                }
            }
        } catch (Throwable e) { /* no era una llave */ }
        if (p.huella == null && dato.matches("[0-9a-fA-F]{8}")) p.huella = dato.toLowerCase();
        if (p.huella == null) return new String[]{"roto", quien, ""};
        if (p.pubAjena.length() > 0 && p.huella.equals(huellaDe(p.pubAjena))) {
            if (deriva(p)) mandaPvk(p);
        }
        return new String[]{"ok", p.otro, p.huella};
    }

    /** Publica mi llave publica en el tema de la pareja, una vez por trato. */
    boolean mandaPvk(Pareja p) {
        if (p == null || p.tema == null || pubDisp.length() == 0) return false;
        if (p.pvkMio) return true;
        String cruda = pubDisp;
        try {
            byte[] raw = crudaDeSpki(Base64.getDecoder().decode(pubDisp));
            if (raw != null) cruda = Base64.getEncoder().encodeToString(raw);
        } catch (Throwable e) { /* si no se puede, se manda tal cual: el otro acepta las dos */ }
        String carga = "{\"t\":\"pvk\",\"n\":" + comillas(nombreYo) + ",\"k\":" + comillas(cruda) + "}";
        if (!publicar(p.tema, carga)) return false;
        p.pvkMio = true;
        return true;
    }

    /** Saca el secreto con mi privada y la publica del otro. Crudo, sin hash. */
    boolean deriva(Pareja p) {
        if (p == null || llaveDispPriv == null || p.pubAjena.length() == 0) return false;
        try {
            byte[] spki = spkiDeLoQueVenga(Base64.getDecoder().decode(p.pubAjena));
            if (spki == null) return false;
            java.security.PublicKey ajena = KeyFactory.getInstance("EC")
                    .generatePublic(new java.security.spec.X509EncodedKeySpec(spki));
            KeyAgreement ka = KeyAgreement.getInstance("ECDH");
            ka.init(llaveDispPriv);
            ka.doPhase(ajena, true);
            byte[] bits = ka.generateSecret();
            if (bits.length < 32) return false;
            byte[] k = new byte[32];
            System.arraycopy(bits, 0, k, 0, 32);
            p.secreto = new SecretKeySpec(k, "AES");
            p.verificado = p.huella != null && p.huella.length() > 0
                    && p.huella.equals(huellaDe(p.pubAjena));
            p.temaS = temaDeSecreto(p);
            suscribir(p.temaS);
            return true;
        } catch (Throwable e) {
            Log.w(TAG, "no pude sacar el secreto de la pareja", e);
            return false;
        }
    }

    /** Llega algo por un tema de pareja. Puede ser de otra pareja de la sala: el
     *  tema es un hash, asi que se comprueba calculando el mio con el nombre del
     *  que escribe y descartando lo que no cuadre. */
    void mensajePareja(String topico, String txt) {
        try {
            /* primero por el tema: si ya hay trato con alguien, el tema lo identifica sin
               necesidad de que el mensaje diga quien lo manda (la web no lo pone fuera). */
            Pareja p = parejaPorTema(topico);
            if (p == null) {
                String de = campo(txt, "de");
                if (de == null) de = campo(txt, "n");        // pvk: el nombre va fuera
                if (de == null || norm(de).length() == 0) return;
                if (norm(de).equals(norm(nombreYo))) return; // mi propia llave o mi eco
                p = parejaPorNombre(de);
                if (p == null || !topico.equals(p.tema)) return;   // es de otra pareja
            }
            String tipo = campo(txt, "t");
            if ("pvk".equals(tipo)) {
                String k = campo(txt, "k");
                if (k == null || k.length() == 0) return;
                if (p.huella != null && p.huella.length() > 0) {
                    String h = huellaDe(k);
                    if (!p.huella.equals(h)) {
                        /* no es la llave del QR: no se usa, y se dice */
                        p.fallos++;
                        if (p.fallos == 1) {
                            entrega.aviso("Mundo Cubos: llave que no cuadra",
                                    p.otro + " manda una llave que no es la de su QR. No la uso.",
                                    mundo, null, null);
                        }
                        return;
                    }
                }
                boolean cambio = p.secreto != null && p.pubAjena.length() > 0 && !p.pubAjena.equals(k);
                p.pubAjena = k;
                boolean listo = deriva(p);
                if (listo) mandaPvk(p);      // contesto con la mia para que el otro pueda
                if (cambio && listo) {
                    entrega.aviso("Mundo Cubos: llave nueva",
                            p.otro + " tiene llave nueva (puede haber reinstalado la app). "
                                    + "Lo que mande desde ahora si se lee; lo que quedo a medias, no.",
                            mundo, null, null);
                }
                return;
            }
            if (campoNum(txt, "v", 0) != 2) return;
            if (p.secreto == null) {
                /* su llave publica puede venir en el mismo tema: la pido y no se pierde */
                mandaPvk(p);
                return;
            }
            String ivb = campo(txt, "iv"), cb = campo(txt, "c");
            if (ivb == null || cb == null) return;
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, p.secreto, new GCMParameterSpec(128, Base64.getDecoder().decode(ivb)));
            String claro = new String(c.doFinal(Base64.getDecoder().decode(cb)), UTF8);
            String quien = campo(claro, "n");
            String cuerpo = campo(claro, "t");
            if (cuerpo == null || cuerpo.length() == 0) return;
            String marca = campo(claro, "k");
            if (marca != null && marca.equals(miK)) return;     // eco de lo mio
            entrega.aviso((quien == null ? "Jugador" : quien) + (p.verificado ? " (privado verificado)" : " (privado sin verificar)"),
                    cuerpo, mundo, null, topico);
        } catch (Throwable e) {
            /* Llego un privado de esta pareja y no se pudo abrir: o el otro tiene llave
               nueva (reinstalo) o el trato quedo a medias. No se deja en silencio: se
               avisa una vez y se vuelve a publicar mi llave para que el otro reaccione. */
            Pareja p = null;
            try {
                String de = campo(txt, "de");
                if (de == null) de = campo(txt, "n");
                if (de != null && norm(de).length() > 0 && !norm(de).equals(norm(nombreYo))) p = parejaPorNombre(de);
            } catch (Throwable e2) { p = null; }
            if (p == null || (p.tema != null && !p.tema.equals(topico))) return;
            p.fallos++;
            p.pvkMio = false;
            mandaPvk(p);
            if (p.fallos == 1) {
                entrega.aviso("Mundo Cubos: privado sin abrir",
                        "Llego un privado de " + p.otro + " que no se pudo abrir. "
                                + "Puede tener llave nueva (reinstalo la app). Ya le mande la mia otra vez.",
                        mundo, null, null);
            }
        }
    }

    /** Cifra un privado para el tema de esa pareja. Devuelve {tema, sobre, llave} o
     *  null si todavia no hay secreto (sin secreto no se manda nada). */
    public String[] cifrarPareja(String tema, String texto) {
        Pareja p = parejaPorTema(tema);
        if (p == null || p.secreto == null) return null;
        /* una vez hay secreto, el contenido va por el tema que sale del secreto */
        String destino = (p.temaS != null && p.temaS.length() > 0) ? p.temaS : p.tema;
        try {
            byte[] iv = new byte[12];
            azar.nextBytes(iv);
            String claro = "{\"n\":" + comillas(nombreYo) + ",\"t\":" + comillas(texto)
                    + ",\"h\":" + comillas(hora()) + ",\"ts\":" + System.currentTimeMillis()
                    + ",\"k\":" + comillas(miK) + "}";
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, p.secreto, new GCMParameterSpec(128, iv));
            byte[] ct = c.doFinal(claro.getBytes(UTF8));
            String sobre = "{\"v\":2,\"de\":" + comillas(nombreYo)
                    + ",\"iv\":" + comillas(Base64.getEncoder().encodeToString(iv))
                    + ",\"c\":" + comillas(Base64.getEncoder().encodeToString(ct)) + "}";
            return new String[]{destino, sobre, "pareja:" + p.otro};
        } catch (Throwable e) {
            Log.w(TAG, "no pude cifrar el privado", e);
            return null;
        }
    }

    /** Si ese tema de pareja ya tiene secreto y se puede contestar por el. */
    public boolean parejaLista(String tema) {
        Pareja p = parejaPorTema(tema);
        return p != null && p.secreto != null;
    }

    // ------------------------------------------------------------------ cifrado

    /** Devuelve {nombre, texto} o null si no se puede abrir. */
    public String[] descifrar(String sobre) { return descifrarCon(llave, sobre); }

    /** Igual que descifrar, con la llave del equipo. */
    public String[] descifrarEquipo(String sobre) { return descifrarCon(llaveEquipo, sobre); }

    public String[] descifrarCon(SecretKeySpec k, String sobre) {
        if (k == null) return null;
        try {
            String ivb = campo(sobre, "iv");
            String cb = campo(sobre, "c");
            if (ivb == null || cb == null) return null;
            byte[] iv = Base64.getDecoder().decode(ivb);
            byte[] ct = Base64.getDecoder().decode(cb);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, k, new GCMParameterSpec(128, iv));
            String claro = new String(c.doFinal(ct), UTF8);
            String n = campo(claro, "n");
            String t = campo(claro, "t");
            if (t != null) return new String[]{n == null ? "Jugador" : n, t};
            /* invitacion del buzon: {de,nombre,sala,mundo,ts} */
            String nombre = campo(claro, "nombre");
            String sala = campo(claro, "sala");
            String mundoInv = campo(claro, "mundo");
            if (nombre == null && sala == null) return null;
            String quien = (nombre == null ? "Alguien" : nombre);
            String donde = (sala == null ? "" : sala) + (mundoInv == null ? "" : " (" + mundoInv + ")");
            return new String[]{quien, donde.length() == 0 ? "una sala" : donde};
        } catch (Throwable e) {
            return null;
        }
    }

    /** Cifra como lo hace la web; se usa para la prueba y para mandar desde el servicio. */
    public String cifrar(String nombre, String texto) throws Exception {
        return cifrarCon(llave, nombre, texto);
    }

    /** Igual, con la llave del equipo. */
    public String cifrarEquipo(String nombre, String texto) throws Exception {
        return cifrarCon(llaveEquipo, nombre, texto);
    }

    public String cifrarCon(SecretKeySpec k, String nombre, String texto) throws Exception {
        if (k == null) throw new IllegalStateException("sin llave");
        byte[] iv = new byte[12];
        azar.nextBytes(iv);
        String claro = "{\"n\":" + comillas(nombre) + ",\"t\":" + comillas(texto)
                + ",\"ts\":" + System.currentTimeMillis() + "}";
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, k, new GCMParameterSpec(128, iv));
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

    /** Lee un numero de un JSON plano. Si no esta, devuelve el valor por defecto. */
    public static int campoNum(String json, String nombre, int siFalta) {
        if (json == null) return siFalta;
        String busca = "\"" + nombre + "\"";
        int i = json.indexOf(busca);
        if (i < 0) return siFalta;
        int d = json.indexOf(':', i + busca.length());
        if (d < 0) return siFalta;
        int p = d + 1;
        while (p < json.length() && Character.isWhitespace(json.charAt(p))) p++;
        int ini = p;
        while (p < json.length() && Character.isDigit(json.charAt(p))) p++;
        if (p == ini) return siFalta;
        try { return Integer.parseInt(json.substring(ini, p)); } catch (Throwable e) { return siFalta; }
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
