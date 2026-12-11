/*
 * A tiny shared store so the nav controls and the swarm overlay can talk
 * without a context provider. Actions are registered by the overlay.
 */
const SERVER = { available: false, enabled: true, sound: false, building: false, tour: false, speed: 1.5 };

let state = SERVER;
const subs = new Set();

export const swarmStore = {
	get: () => state,
	server: () => SERVER,
	set(patch) {
		state = { ...state, ...patch };
		subs.forEach((f) => f());
	},
	subscribe(f) {
		subs.add(f);
		return () => subs.delete(f);
	},
};

const noop = () => {};
export const swarmActions = { toggle: noop, toggleSound: noop, replay: noop, tour: noop, speed: noop };
