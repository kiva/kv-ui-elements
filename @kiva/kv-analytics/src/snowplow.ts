/** The one tracker every Kiva app shares; the v2 `sp.js` snippets it replaces also named theirs `cf`. */
export const SNOWPLOW_TRACKER_ID = 'cf';

export interface InitSnowplowOptions {
	/** Collector host and path, without a scheme, e.g. `webhooks.matia.io/snowplow/<id>`. */
	collectorUri: string;
	appId?: string;
	cookieDomain?: string;
}

export interface SnowplowStructEvent {
	category: string;
	action: string;
	label?: string;
	property?: string;
	value?: number;
}

export interface SnowplowSelfDescribingEvent {
	schema: string;
	data: Record<string, unknown>;
}

// The tracker is imported on demand so pages that never call initSnowplow (no consent, or still on
// the v2 snippet) do not download it.
let tracker: typeof import('@snowplow/browser-tracker') | undefined;
let loading: Promise<boolean> | undefined;

function inBrowser() {
	return typeof window !== 'undefined';
}

/**
 * Whether the v2 tag snippet is on the page. Apps that have not yet switched to {@link initSnowplow}
 * still expose the `window.snowplow` command queue, and the tracking functions below keep driving
 * it so a package upgrade never silently stops their events. Remove once every app has cut over (MP-3432).
 */
function legacyAvailable() {
	return inBrowser() && typeof window.snowplow === 'function';
}

/**
 * Creates the shared tracker on the Snowplow v4 browser tracker. Call once per page, before
 * `initAnalytics`, inside the app's OneTrust performance-cookies gate.
 *
 * Unlike the v2 snippets it sends POST with `keepalive`, so events survive navigation.
 * `web_page` stays off and the legacy timing plugin stays on to match what the pipeline reads today.
 *
 * No need to await it: `initAnalytics` waits for the tracker and events tracked meanwhile are queued.
 *
 * @returns resolves `true` once the tracker is created; `false` under SSR, when already called, or
 * when the tracker fails to load.
 */
export function initSnowplow({
	collectorUri,
	appId = 'kiva',
	cookieDomain = '.kiva.org',
}: InitSnowplowOptions): Promise<boolean> {
	if (!inBrowser() || loading || !collectorUri) {
		return Promise.resolve(false);
	}
	loading = Promise.all([
		import('@snowplow/browser-tracker'),
		import('@snowplow/browser-plugin-performance-timing'),
	]).then(([api, { PerformanceTimingPlugin }]) => {
		api.newTracker(SNOWPLOW_TRACKER_ID, collectorUri, {
			appId,
			cookieDomain,
			eventMethod: 'post',
			keepalive: true,
			contexts: { webPage: false },
			plugins: [PerformanceTimingPlugin()],
		});
		tracker = api;
		return true;
	}).catch(() => {
		loading = undefined;
		return false;
	});
	return loading;
}

/** Whether a tracker is ready: either {@link initSnowplow} resolved or the v2 snippet is on the page. */
export function isSnowplowReady(): boolean {
	return !!tracker || legacyAvailable();
}

export function snowplowSetUserId(userId: string | number) {
	if (tracker) {
		tracker.setUserId(String(userId));
	} else if (legacyAvailable()) {
		window.snowplow('setUserId', userId);
	}
}

/**
 * Hands a structured event to the tracker. The callback fires as soon as the event is queued: with
 * keepalive the request survives navigation, so callers that used to wait for the v2 after-track
 * callback before navigating can proceed at once.
 */
export function snowplowTrackStructEvent(
	event: SnowplowStructEvent,
	callback: (result: { payload?: unknown, error?: string }) => void = () => {},
) {
	if (tracker) {
		tracker.trackStructEvent(event);
		callback({ payload: event });
		return;
	}
	if (!legacyAvailable()) {
		callback({ error: 'not loaded' });
		return;
	}
	// The v2 tracker only reports back through its after-track callback, which never fires when the
	// request is blocked, so a timeout keeps the caller moving.
	let callbackCalled = false;
	const callbackTimeout = setTimeout(() => {
		if (!callbackCalled) {
			callbackCalled = true;
			callback({ error: 'timeout' });
		}
	}, 500);
	window.snowplow(
		'trackStructEvent',
		event.category,
		event.action,
		event.label,
		event.property,
		event.value,
		undefined,
		undefined,
		(payload) => {
			if (!callbackCalled) {
				callbackCalled = true;
				clearTimeout(callbackTimeout);
				callback({ payload });
			}
		},
	);
}

export function snowplowTrackSelfDescribingEvent(event: SnowplowSelfDescribingEvent) {
	if (tracker) {
		tracker.trackSelfDescribingEvent({ event });
	} else if (legacyAvailable()) {
		window.snowplow('trackSelfDescribingEvent', event);
	}
}

/**
 * Fires a page view for `toUrl`, with `fromUrl` as the referrer when given (client-side route
 * changes, where the document referrer would be stale).
 */
export function snowplowTrackPageView(toUrl: string, fromUrl?: string) {
	if (tracker) {
		tracker.setCustomUrl(toUrl);
		if (fromUrl) {
			tracker.setReferrerUrl(fromUrl);
		}
		tracker.trackPageView();
	} else if (legacyAvailable()) {
		window.snowplow('setCustomUrl', toUrl);
		if (fromUrl) {
			window.snowplow('setReferrerUrl', fromUrl);
		}
		window.snowplow('trackPageView');
	}
}
