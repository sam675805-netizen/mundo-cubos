// Recorte de shared/protocol.js de mobControl 0.2.0.
// El original trae el formato de mensajes del socket; haptics.js solo usa
// vibrationDuration, así que aquí queda esa función sola (mismo código).
export const SIGNALS = Object.freeze(['yaw', 'pitch', 'roll']);

export function vibrationDuration(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.min(200, Math.max(1, Math.round(value))) : 0;
}
