// input-controls.js — keyboard and mouse, translated into flight input
// and shell commands. The mouse steers gently; keys always win.

export function createInput(canvas, onCommand) {
  const keys = new Set();
  const mouse = { x: 0.5, y: 0.5, active: false };

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
      e.preventDefault();
    }
    if (!keys.has(k)) {
      if (k === "f" || k === " ") onCommand("flare");
      if (k === "l") onCommand("searchlight");
      if (k === "c") onCommand("cockpit");
      if (k === "m") onCommand("map");
      if (k === "r") onCommand("restart");
      if (k === "1") onCommand("mode-0");
      if (k === "2") onCommand("mode-1");
      if (k === "3") onCommand("mode-2");
      if (k === "u") onCommand("buy-upgrade");
      if (k === "n") onCommand("next-field");
    }
    keys.add(k);
  });
  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width;
    mouse.y = (e.clientY - r.top) / r.height;
    mouse.active = true;
  });
  canvas.addEventListener("mouseleave", () => { mouse.active = false; });
  canvas.addEventListener("click", () => onCommand("flare"));

  return { keys, mouse };
}

// Fold the held keys (and, failing those, the mouse) into one input frame
// for stepFlight: bank/pitch/throttle each in -1..1.
export function readFlightInput(input) {
  const k = input.keys;
  let bank = 0, pitch = 0, throttle = 0;
  if (k.has("arrowleft") || k.has("a")) bank -= 1;
  if (k.has("arrowright") || k.has("d")) bank += 1;
  if (k.has("arrowup")) pitch += 1;
  if (k.has("arrowdown")) pitch -= 1;
  if (k.has("w") || k.has("shift")) throttle += 1;
  if (k.has("s") || k.has("control")) throttle -= 1;

  if (bank === 0 && pitch === 0 && input.mouse.active) {
    bank = Math.max(-1, Math.min(1, (input.mouse.x - 0.5) * 2.4));
    pitch = Math.max(-1, Math.min(1, (0.5 - input.mouse.y) * 2.0));
    if (Math.abs(bank) < 0.08) bank = 0;
    if (Math.abs(pitch) < 0.08) pitch = 0;
  }
  return { bank, pitch, throttle };
}
