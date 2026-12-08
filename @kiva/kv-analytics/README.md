# kv-analytics

A library of methods for web analytics on Kiva.org.

## Install

Deployed:

```bash
npm i @kiva/kv-analytics
```

Local:

```bash
# Open kv-ui-elements folder in Terminal
npm link -w @kiva/kv-analytics

# Open target local project folder in Terminal
npm link @kiva/kv-analytics
```

## Snowplow

`initSnowplow` creates the one tracker every Kiva app shares, on the Snowplow v4 browser tracker.
Call it once per page, inside the app's OneTrust performance-cookies gate, before `initAnalytics`:

```ts
import { initAnalytics, initSnowplow, trackPageView } from '@kiva/kv-analytics';

initSnowplow({ collectorUri: config.snowplowUri });
await initAnalytics(userId, gaId);
trackPageView();
```

The tracker is downloaded only when `initSnowplow` runs, so visitors who decline performance cookies
never load it. `initSnowplow` returns a promise, but there is no need to await it: `initAnalytics`
waits for the tracker and events tracked in the meantime are queued.

Events go out as POST with `keepalive`, so a tracked click that navigates can proceed as soon as
`trackEvent`'s callback fires. Pages that still run the v2 `sp.js` snippet keep working: the package
drives the `window.snowplow` command queue when `initSnowplow` has not been called.

Pages that cannot import npm modules, such as the monolith's templates, make the same call on the
`kvAnalytics` global from the versioned script on the kvui CDN. See [Browser bundle](#browser-bundle).

## Lint

```bash
npm run lint
```

## Build

```bash
npm run build
```

The build produces three outputs in `dist/`:

| Output | Entry | Consumers |
| --- | --- | --- |
| `index.js` (ESM) and `index.cjs` (CJS) | `@kiva/kv-analytics` | npm apps such as `ui` and `cms-page-server`. `web-vitals` and the Snowplow tracker stay external dependencies; the tracker is imported on demand by `initSnowplow`. |
| `browser.global.js` (IIFE) | `@kiva/kv-analytics/browser` | Pages without a module loader: the monolith's templates and mcp-web-publisher's analytics loader. `web-vitals` and the Snowplow tracker are bundled in. |

### Browser bundle

`dist/browser.global.js` declares a `kvAnalytics` global with every export of the package and has no `require()` or `import` at runtime, so it can be served inline or from a plain script tag. The release workflow uploads it to the kvui static assets bucket as `kv-analytics.<version>.js`, so pin the version you tested against:

```html
<script src="https://www.kiva.org/kvui/kv-analytics.<version>.js"></script>
<script>
	kvAnalytics.initSnowplow({ collectorUri: 'webhooks.example/snowplow/abc' });
	kvAnalytics.initAnalytics(userId).then(function () {
		kvAnalytics.trackPageView();
	});
	kvAnalytics.collectWebVitals(kvAnalytics.trackEvent);
</script>
```

Node consumers that inline the bundle (mcp-web-publisher) can resolve it with `require.resolve('@kiva/kv-analytics/browser')`. Do not inline `dist/index.cjs` in a page: it calls `require('web-vitals')`.

## Test

```bash
npm test
```

## Contribution Guidelines

The Kiva UI project is bound by a [Code of Conduct](https://github.com/kiva/ui/blob/master/code_of_conduct.md).

Kiva welcomes outside contributions to our UI repository. If you have any ideas for a feature or improvement, create an issue and we can discuss whether it makes sense to create a pull request. Thanks for the help!
