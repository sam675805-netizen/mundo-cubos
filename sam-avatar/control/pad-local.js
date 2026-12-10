// Adaptador para Mundo Cubos (no es parte de mobControl): monta el pad en una
// pagina normal, sin socket ni emparejamiento por QR.
import { ControlPad } from './phone/control-pad.js';

export function createPad(root, controls, { layout = {}, editing = false } = {}) {
  const pad = new ControlPad(root);
  pad.setControls(controls, layout);
  pad.editing = editing;
  const listeners = [];
  pad.onChange((state) => { for (const fn of listeners) fn(state); });
  return {
    pad,
    get state() { return pad.state; },
    onInput(fn) { listeners.push(fn); },
    setLayout(next) { pad.setControls(controls, next); },
    setEditing(on) { pad.editing = on; },
    releaseAll() { pad.releaseAll(); }
  };
}
