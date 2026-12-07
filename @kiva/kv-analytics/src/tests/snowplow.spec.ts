/**
 * The shared tracker: `initSnowplow` creates it on the v4 browser tracker, and the package's track
 * functions drive it through the object API. Apps still on the v2 snippet (a `window.snowplow`
 * command queue) keep working until they cut over.
 *
 * The tracker module keeps the loaded tracker, so each test loads a fresh copy of the package.
 */
const tracker = {
	newTracker: jest.fn(),
	setUserId: jest.fn(),
	setCustomUrl: jest.fn(),
	setReferrerUrl: jest.fn(),
	trackPageView: jest.fn(),
	trackStructEvent: jest.fn(),
	trackSelfDescribingEvent: jest.fn(),
};
const performanceTimingPlugin = { name: 'performance-timing' };

jest.mock('@snowplow/browser-tracker', () => tracker);
jest.mock('@snowplow/browser-plugin-performance-timing', () => ({
	PerformanceTimingPlugin: jest.fn(() => performanceTimingPlugin),
}));

type KvAnalytics = typeof import('../index');

const loadPackage = (): KvAnalytics => {
	let loaded: KvAnalytics;
	jest.isolateModules(() => {
		// eslint-disable-next-line global-require
		loaded = require('../index');
	});
	return loaded;
};

describe('@kiva/kv-analytics snowplow tracker', () => {
	let kv: KvAnalytics;

	beforeEach(() => {
		jest.clearAllMocks();
		delete (window as any).snowplow;
		delete (window as any).gtag;
		kv = loadPackage();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	// Track calls made before initAnalytics resolves are queued, so the direct-send tests start it first.
	const startAnalytics = async () => {
		(window as any).gtag = jest.fn();
		await kv.initAnalytics();
	};

	describe('initSnowplow', () => {
		it('creates the cf tracker with the shared Kiva config, keepalive POST and the legacy timing plugin', async () => {
			await expect(kv.initSnowplow({ collectorUri: 'collector.example/snowplow/abc' })).resolves.toBe(true);

			expect(tracker.newTracker).toHaveBeenCalledWith('cf', 'collector.example/snowplow/abc', {
				appId: 'kiva',
				cookieDomain: '.kiva.org',
				eventMethod: 'post',
				keepalive: true,
				contexts: { webPage: false },
				plugins: [performanceTimingPlugin],
			});
		});

		it('accepts an app id and cookie domain override', async () => {
			await kv.initSnowplow({ collectorUri: 'collector.example', appId: 'kiva-test', cookieDomain: 'localhost' });

			expect(tracker.newTracker).toHaveBeenCalledWith('cf', 'collector.example', expect.objectContaining({
				appId: 'kiva-test',
				cookieDomain: 'localhost',
			}));
		});

		it('creates the tracker once per page, even when called again while it loads', async () => {
			const first = kv.initSnowplow({ collectorUri: 'collector.example' });
			await expect(kv.initSnowplow({ collectorUri: 'collector.example' })).resolves.toBe(false);
			await expect(first).resolves.toBe(true);
			await expect(kv.initSnowplow({ collectorUri: 'collector.example' })).resolves.toBe(false);

			expect(tracker.newTracker).toHaveBeenCalledTimes(1);
		});

		it('does nothing without a collector', async () => {
			await expect(kv.initSnowplow({ collectorUri: '' })).resolves.toBe(false);

			expect(tracker.newTracker).not.toHaveBeenCalled();
		});

		it('does not create the tracker until its module has loaded', async () => {
			const init = kv.initSnowplow({ collectorUri: 'collector.example' });
			expect(tracker.newTracker).not.toHaveBeenCalled();

			await init;
			expect(tracker.newTracker).toHaveBeenCalledTimes(1);
		});
	});

	describe('after initSnowplow', () => {
		beforeEach(async () => {
			await kv.initSnowplow({ collectorUri: 'collector.example' });
			await startAnalytics();
		});

		it('trackEvent sends a structured event through the object API and calls back at once', () => {
			const callback = jest.fn();

			kv.trackEvent('category', 'action', 'label', 'property', '12', callback);

			expect(tracker.trackStructEvent).toHaveBeenCalledWith({
				category: 'category',
				action: 'action',
				label: 'label',
				property: 'property',
				value: 12,
			});
			expect(callback).toHaveBeenCalledWith({
				payload: expect.objectContaining({ category: 'category', action: 'action' }),
			});
		});

		it('trackEvent leaves optional fields undefined rather than stringifying null', () => {
			kv.trackEvent('category', 'action', null, undefined, null);

			expect(tracker.trackStructEvent).toHaveBeenCalledWith({
				category: 'category',
				action: 'action',
				label: undefined,
				property: undefined,
				value: undefined,
			});
		});

		it('trackSelfDescribingEvent wraps the schema and data as the v4 API expects', () => {
			const event = { schema: 'https://example.com/schema', data: { loanId: 1 } };

			kv.trackSelfDescribingEvent(event);

			expect(tracker.trackSelfDescribingEvent).toHaveBeenCalledWith({ event });
		});

		it('trackPageView sets the custom url and fires the page view without a referrer on first load', () => {
			kv.trackPageView(undefined, undefined);

			expect(tracker.setCustomUrl).toHaveBeenCalledWith(window.location.href);
			expect(tracker.setReferrerUrl).not.toHaveBeenCalled();
			expect(tracker.trackPageView).toHaveBeenCalledTimes(1);
		});

		it('trackPageView sets the referrer for a client-side route change', () => {
			const to = { matched: [{}], fullPath: '/lend', path: '/lend' };
			const from = { matched: [{}], fullPath: '/', path: '/' };

			kv.trackPageView(to, from);

			expect(tracker.setCustomUrl).toHaveBeenCalledWith(`${window.location.origin}/lend`);
			expect(tracker.setReferrerUrl).toHaveBeenCalledWith(`${window.location.origin}/`);
			expect(tracker.trackPageView).toHaveBeenCalledTimes(1);
		});

		it('initAnalytics sets the user id on the tracker', async () => {
			(window as any).gtag = jest.fn();

			await expect(kv.initAnalytics(4813966)).resolves.toBe(true);

			expect(tracker.setUserId).toHaveBeenCalledWith('4813966');
		});
	});

	describe('before initSnowplow', () => {
		it('queues trackEvent and flushes it once the tracker exists', async () => {
			jest.useFakeTimers();
			const callback = jest.fn();
			(window as any).gtag = jest.fn();

			kv.trackEvent('category', 'action', undefined, undefined, undefined, callback);
			expect(callback).toHaveBeenCalledWith({ error: 'not loaded' });
			expect(tracker.trackStructEvent).not.toHaveBeenCalled();

			kv.initSnowplow({ collectorUri: 'collector.example' });
			const init = kv.initAnalytics();
			await jest.advanceTimersByTimeAsync(200);
			await expect(init).resolves.toBe(true);

			expect(tracker.trackStructEvent).toHaveBeenCalledWith(expect.objectContaining({
				category: 'category',
				action: 'action',
			}));
			jest.useRealTimers();
		});
	});

	describe('with the v2 snippet instead of initSnowplow', () => {
		let snowplow: jest.Mock;

		beforeEach(async () => {
			snowplow = jest.fn();
			(window as any).snowplow = snowplow;
			await startAnalytics();
		});

		it('trackEvent still drives the positional command queue', () => {
			kv.trackEvent('category', 'action', 'label', 'property', '12');

			expect(tracker.trackStructEvent).not.toHaveBeenCalled();
			expect(snowplow).toHaveBeenCalledWith(
				'trackStructEvent',
				'category',
				'action',
				'label',
				'property',
				12,
				undefined,
				undefined,
				expect.any(Function),
			);
		});

		it('trackEvent calls back with the payload the v2 after-track callback reports', () => {
			const callback = jest.fn();
			snowplow.mockImplementation((...args: unknown[]) => {
				const afterTrack = args[args.length - 1] as (payload: unknown) => void;
				afterTrack({ e: 'se' });
			});

			kv.trackEvent('category', 'action', undefined, undefined, undefined, callback);

			expect(callback).toHaveBeenCalledWith({ payload: { e: 'se' } });
		});

		it('trackEvent calls back with a timeout when the v2 tracker never reports', () => {
			jest.useFakeTimers();
			const callback = jest.fn();

			kv.trackEvent('category', 'action', undefined, undefined, undefined, callback);
			expect(callback).not.toHaveBeenCalled();
			jest.advanceTimersByTime(500);

			expect(callback).toHaveBeenCalledWith({ error: 'timeout' });
			jest.useRealTimers();
		});

		it('trackSelfDescribingEvent and trackPageView use the command queue', () => {
			kv.trackSelfDescribingEvent({ schema: 's', data: {} });
			kv.trackPageView(undefined, undefined);

			expect(snowplow).toHaveBeenCalledWith('trackSelfDescribingEvent', { schema: 's', data: {} });
			expect(snowplow).toHaveBeenCalledWith('setCustomUrl', window.location.href);
			expect(snowplow).toHaveBeenCalledWith('trackPageView');
		});

		it('initAnalytics sets the user id through the command queue', async () => {
			(window as any).gtag = jest.fn();

			await kv.initAnalytics('123');

			expect(snowplow).toHaveBeenCalledWith('setUserId', '123');
			expect(tracker.setUserId).not.toHaveBeenCalled();
		});
	});
});
