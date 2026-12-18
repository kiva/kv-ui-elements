# kv-apollo-client

Apollo client building blocks shared by Kiva's frontends. The main entry is reserved for the shared Apollo client and exports nothing yet.

## Install

Deployed:

```bash
npm i @kiva/kv-apollo-client
```

Local:

```bash
# Open kv-ui-elements folder in Terminal
npm link -w @kiva/kv-apollo-client

# Open target local project folder in Terminal
npm link @kiva/kv-apollo-client
```

`@apollo/client` 3.x is a peer dependency. `@sentry/vue` 9.x is an optional peer dependency that only `@kiva/kv-apollo-client/reporters/sentry` imports.

## Error-reporting link

`@kiva/kv-apollo-client/links/errorReporting` exports `createErrorReportingLink`, an Apollo link that logs each failed request at `error` and each GraphQL error in a response at `warning`, one log per error. It logs nothing for an error that has been declared handled through `handledErrors`.

```js
import { createErrorReportingLink } from '@kiva/kv-apollo-client/links/errorReporting';
import { sentryReporter } from '@kiva/kv-apollo-client/reporters/sentry';

const errorReportingLink = createErrorReportingLink({
	reporter: sentryReporter,
	handledErrors: 'api.authenticationRequired',
});

const link = ApolloLink.from([
	// ...other links
	errorReportingLink,
	retryLink,
	httpLink,
]);
```

Place the link last before the HTTP link, or ahead of a retry link so that a retried request is logged once, after its last attempt.

Each log carries the error object, the operation's name and type, and the error's name, message, code and HTTP status where it has them. A GraphQL error's log also carries its `path` and `extensions`, and its code is read from `extensions.code`, or from a top-level `code` when that is absent. In the browser a log also carries `online`, `visibilityState` and `msSinceNavigationStart`.

### `handledErrors`

`handledErrors` marks errors as taken care of. It can be set on the link, for every operation in the app, and in an operation's Apollo `context`, for that call. An error is handled when either one says so.

```js
apollo.mutate({
	mutation,
	context: { handledErrors: 'shop.invalidBasketId' },
});
```

| Value | What it marks as handled |
| --- | --- |
| `true` | Every error from the operation |
| A string | A GraphQL error with that code |
| A number | A failed request with that HTTP status |
| An array of strings and numbers | Any error that matches one of its entries |
| A function | Every error when it returns `true`, or the errors in the array it returns |

A function is called once for a response with GraphQL errors, with the response result, and once for a failed request, with the network error. Every error it does not return is logged.

`combineHandledErrors(...values)` combines `handledErrors` values into one function that marks an error handled when any of the values does. Code that adds its own handled errors to a caller's uses it, for example `combineHandledErrors('shop.invalidBasketId', context?.handledErrors)`.

A request that got no response at all has neither a GraphQL code nor an HTTP status, so only `true` or a function can mark it handled. Apollo merges identical in-flight queries into one request, and the link sees only the first caller's `handledErrors`.

## Reporters

A reporter is a function that receives each log (`ErrorReporter`, taking an `ErrorReportLog`). The link uses `consoleReporter` when no reporter is passed.

- `@kiva/kv-apollo-client/reporters/sentry` exports `sentryReporter`, which sends each log with `captureException` at the log's level, fingerprinted by the operation name and the error's code (or name), tagged with `operation_name`, `operation_type`, `error_name` and `ERROR_REPORTING_LINK_TAG`, with the rest of the log attached as the `apollo` context. It also exports `ERROR_REPORTING_LINK_TAG`, the tag key that marks the link's events.
- `@kiva/kv-apollo-client/reporters/console` exports `consoleReporter`, which writes `warning` logs to `console.warn` and `error` logs to `console.error`.
