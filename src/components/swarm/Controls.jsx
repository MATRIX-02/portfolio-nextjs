"use client";

import { useSyncExternalStore } from "react";
import { Close, Cursor, Pause, Play, Replay, Speaker, SpeakerOff } from "../icons";
import { swarmActions, swarmStore } from "./store";

/* The swarm's toolbar, beside "Write to me" in the fixed nav. */
export default function SwarmControls() {
	const s = useSyncExternalStore(swarmStore.subscribe, swarmStore.get, swarmStore.server);
	if (!s.available) return null;

	if (!s.enabled) {
		return (
			<div className="glass swarm-tools" role="group" aria-label="Cursor swarm">
				<button type="button" onClick={() => swarmActions.toggle()} title="Watch the cursor swarm build this page">
					<Cursor /> Swarm
				</button>
			</div>
		);
	}

	return (
		<div className="glass swarm-tools" role="group" aria-label="Cursor swarm">
			{s.building && (
				<button
					type="button"
					className="is-wide"
					aria-pressed={s.tour}
					onClick={() => swarmActions.tour()}
					title="Auto-scroll at the swarm's pace (T)"
				>
					{s.tour ? <Pause /> : <Play />} Tour
				</button>
			)}
			<button
				type="button"
				className="speed"
				onClick={() => swarmActions.speed()}
				title="Build speed (keys 1, 2, 3)"
				aria-label={`Build speed ${s.speed} times`}
			>
				{s.speed}×
			</button>
			<button
				type="button"
				aria-pressed={s.sound}
				onClick={() => swarmActions.toggleSound()}
				title="Sound (M)"
				aria-label="Sound"
			>
				{s.sound ? <Speaker /> : <SpeakerOff />}
			</button>
			<button type="button" onClick={() => swarmActions.replay()} title="Build the page again" aria-label="Replay the build">
				<Replay />
			</button>
			<button type="button" onClick={() => swarmActions.toggle()} title="Turn the swarm off" aria-label="Turn the swarm off">
				<Close />
			</button>
		</div>
	);
}
