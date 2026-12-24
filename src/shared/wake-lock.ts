import { useEffect } from "react";

/**
 * Keeps the screen on while `on`. The browser drops the lock whenever the page is hidden, so it is
 * asked for again on coming back. Refused or not there: the phone dims as usual.
 */
export function useWakeLock(on = true): void {
	useEffect(() => {
		if (!on || !("wakeLock" in navigator)) return;
		let lock: WakeLockSentinel | undefined;
		let open = true;
		const acquire = async () => {
			if (document.visibilityState !== "visible" || lock?.released === false) return;
			try {
				const granted = await navigator.wakeLock.request("screen");
				if (open) lock = granted;
				else void granted.release();
			} catch {
				// Low battery, usually. Not worth a message.
			}
		};
		void acquire();
		document.addEventListener("visibilitychange", acquire);
		return () => {
			open = false;
			document.removeEventListener("visibilitychange", acquire);
			void lock?.release();
		};
	}, [on]);
}
