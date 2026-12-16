package com.mundocubos.avisos;

/** La regla de a donde se puede responder desde una notificacion.
 *
 *  Un aviso solo ofrece el boton de responder cuando su mensaje vino del tema de
 *  la sala: la respuesta se cifra con la llave de la sala y se publica en ese tema.
 *  Cualquier otro aviso (equipo, invitacion del buzon, llamada) contestaria en
 *  publico algo que era de otro lado, asi que no se ofrece responder.
 *
 *  Sin dependencias de Android a proposito: es la unica pieza de esta decision y
 *  se prueba sola en la computadora (prueba-aviso-ruta.sh). */
public final class AvisoRuta {
    private AvisoRuta() { }

    public static boolean sePuedeResponder(String temaDelAviso, String temaSala) {
        if (temaDelAviso == null || temaSala == null) return false;
        if (temaDelAviso.length() == 0 || temaSala.length() == 0) return false;
        return temaDelAviso.equals(temaSala);
    }
}
