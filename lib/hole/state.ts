/** Where the hole (or, once you are inside, the way out) is on screen, in CSS px. */
export const holeAt = { x: 0, y: 0, live: false };

/** A section can take the camera while it is shown. Angles in degrees, x and y from -1 to 1. */
export const steer: { to: Partial<Record<"r" | "inc" | "yaw" | "roll" | "x" | "y" | "dim", number>> | null } = { to: null };
