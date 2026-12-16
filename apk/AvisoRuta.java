package com.mundocubos.avisos;

/** La regla de a donde se puede responder desde una notificacion.
 *
 *  Un aviso solo ofrece el boton de responder cuando la respuesta tiene un destino
 *  que la pueda abrir: el tema de la sala (se cifra con la llave de la sala) o el
 *  tema de una pareja que ya tiene su secreto sacado (se cifra con ese secreto).
 *  Cualquier otro aviso (equipo, invitacion del buzon, llamada, o una pareja que
 *  todavia no cerro el trato) contestaria en publico o a nadie, asi que no se
 *  ofrece responder.
 *
 *  Sin dependencias de Android a proposito: es la unica pieza de esta decision y
 *  se prueba sola en la computadora (prueba-aviso-ruta.sh). */
public final class AvisoRuta {
    private AvisoRuta() { }

    /** temaDelAviso: el tema del que vino el aviso (null si no se sabe).
     *  temaSala: el tema del chat de sala (null si no hay llave de sala).
     *  parejaConLlave: el aviso vino de una pareja que ya tiene secreto. */
    public static boolean sePuedeResponder(String temaDelAviso, String temaSala, boolean parejaConLlave) {
        if (temaDelAviso == null || temaDelAviso.length() == 0) return false;
        if (temaSala != null && temaSala.length() > 0 && temaDelAviso.equals(temaSala)) return true;
        return parejaConLlave;
    }
}
