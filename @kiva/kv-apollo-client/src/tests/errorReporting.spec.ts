import {
	ApolloLink,
	Observable,
	execute,
	gql,
	type FetchResult,
} from '@apollo/client/core';
import { captureException, getClient } from '@sentry/vue';
import { combineHandledErrors, createErrorReportingLink } from '../links/errorReporting';

vi.mock('@sentry/vue', () => ({ captureException: vi.fn(), getClient: vi.fn() }));

const loanQuery = gql`query loanQuery { lend { loan(id: 1) { id } } }`;
const addToBasket = gql`mutation addToBasket { shop { id } }`;

afterEach(() => {
	vi.clearAllMocks();
});

function respondWith(result: FetchResult) {
	return new ApolloLink(() => Observable.of(result));
}

function failWith(error: unknown) {
	return new ApolloLink(() => new Observable((observer) => observer.error(error)));
}

function makeServerError(statusCode: number) {
	return Object.assign(new Error(`Response not successful: Received status code ${statusCode}`), {
		name: 'ServerError',
		statusCode,
	});
}

function runOperation(link: ApolloLink, query = loanQuery, context = {}) {
	return new Promise<void>((resolve) => {
		execute(link, { query, context }).subscribe({
			next: () => {},
			error: () => resolve(),
			complete: () => resolve(),
		});
	});
}

test('logs a failed request at error with the error, the operation and the error details', async () => {
	const reporter = vi.fn();
	const networkError = makeServerError(503);
	const link = createErrorReportingLink({ reporter }).concat(failWith(networkError));

	await runOperation(link, addToBasket);

	expect(reporter).toHaveBeenCalledTimes(1);
	expect(reporter).toHaveBeenCalledWith(expect.objectContaining({
		level: 'error',
		source: 'network',
		error: networkError,
		operationName: 'addToBasket',
		operationType: 'mutation',
		errorName: 'ServerError',
		errorMessage: 'Response not successful: Received status code 503',
		httpStatus: 503,
	}));
});

test('logs the browser state with a failed request', async () => {
	const reporter = vi.fn();
	const link = createErrorReportingLink({ reporter }).concat(failWith(new TypeError('Failed to fetch')));

	await runOperation(link);

	expect(reporter).toHaveBeenCalledWith(expect.objectContaining({
		online: true,
		visibilityState: 'visible',
		msSinceNavigationStart: expect.any(Number),
	}));
});

test('logs each GraphQL error in a response on its own at warning with its path and extensions', async () => {
	const reporter = vi.fn();
	const firstError = { message: 'Loan not found', path: ['lend', 'loan'], extensions: { code: 'api.notFound' } };
	const secondError = { message: 'Server failure', path: ['lend'], extensions: { code: 'api.unknown' } };
	const link = createErrorReportingLink({ reporter })
		.concat(respondWith({ data: null, errors: [firstError, secondError] as any }));

	await runOperation(link);

	expect(reporter).toHaveBeenCalledTimes(2);
	expect(reporter).toHaveBeenNthCalledWith(1, expect.objectContaining({
		level: 'warning',
		source: 'graphql',
		error: firstError,
		operationName: 'loanQuery',
		operationType: 'query',
		errorMessage: 'Loan not found',
		errorCode: 'api.notFound',
		path: ['lend', 'loan'],
		extensions: { code: 'api.notFound' },
	}));
	expect(reporter).toHaveBeenNthCalledWith(2, expect.objectContaining({
		error: secondError,
		errorCode: 'api.unknown',
	}));
});

test('reads a GraphQL error code from extensions.code', async () => {
	const reporter = vi.fn();
	const link = createErrorReportingLink({ reporter })
		.concat(respondWith({ errors: [{ message: 'Bad', extensions: { code: 'api.extensionCode' } }] as any }));

	await runOperation(link);

	expect(reporter).toHaveBeenCalledWith(expect.objectContaining({ errorCode: 'api.extensionCode' }));
});

test('reads a GraphQL error code from a top-level code when extensions.code is absent', async () => {
	const reporter = vi.fn();
	const link = createErrorReportingLink({ reporter })
		.concat(respondWith({ errors: [{ message: 'Bad', code: 'shop.invalidBasketId' }] as any }));

	await runOperation(link);

	expect(reporter).toHaveBeenCalledWith(expect.objectContaining({ errorCode: 'shop.invalidBasketId' }));
});

test('logs nothing for an operation whose handledErrors is true', async () => {
	const reporter = vi.fn();
	const graphQLLink = createErrorReportingLink({ reporter })
		.concat(respondWith({ errors: [{ message: 'Bad', extensions: { code: 'api.unknown' } }] as any }));
	const networkLink = createErrorReportingLink({ reporter }).concat(failWith(makeServerError(500)));

	await runOperation(graphQLLink, loanQuery, { handledErrors: true });
	await runOperation(networkLink, loanQuery, { handledErrors: true });

	expect(reporter).not.toHaveBeenCalled();
});

test('skips a GraphQL error whose code matches a handledErrors string and logs the others', async () => {
	const reporter = vi.fn();
	const expiredError = { message: 'Expired', extensions: { code: 'shop.invalidBasketId' } };
	const otherError = { message: 'Other', extensions: { code: 'api.unknown' } };
	const link = createErrorReportingLink({ reporter })
		.concat(respondWith({ errors: [expiredError, otherError] as any }));

	await runOperation(link, loanQuery, { handledErrors: 'shop.invalidBasketId' });

	expect(reporter).toHaveBeenCalledTimes(1);
	expect(reporter).toHaveBeenCalledWith(expect.objectContaining({ error: otherError }));
});

test('skips a failed request whose HTTP status matches a handledErrors number', async () => {
	const reporter = vi.fn();
	const link = createErrorReportingLink({ reporter }).concat(failWith(makeServerError(401)));

	await runOperation(link, loanQuery, { handledErrors: 401 });

	expect(reporter).not.toHaveBeenCalled();
});

test('logs a failed request with no status when handledErrors is a number', async () => {
	const reporter = vi.fn();
	const networkError = new TypeError('Failed to fetch');
	const link = createErrorReportingLink({ reporter }).concat(failWith(networkError));

	await runOperation(link, loanQuery, { handledErrors: 401 });

	expect(reporter).toHaveBeenCalledWith(expect.objectContaining({ error: networkError, httpStatus: undefined }));
});

test('skips errors that match any entry of a handledErrors array', async () => {
	const reporter = vi.fn();
	const handledErrors = ['shop.invalidBasketId', 'api.authenticationRequired', 401];
	const otherError = { message: 'Other', extensions: { code: 'api.unknown' } };
	const graphQLLink = createErrorReportingLink({ reporter }).concat(respondWith({
		errors: [
			{ message: 'Expired', extensions: { code: 'shop.invalidBasketId' } },
			{ message: 'Logged out', extensions: { code: 'api.authenticationRequired' } },
			otherError,
		] as any,
	}));
	const networkLink = createErrorReportingLink({ reporter }).concat(failWith(makeServerError(401)));

	await runOperation(graphQLLink, loanQuery, { handledErrors });
	await runOperation(networkLink, loanQuery, { handledErrors });

	expect(reporter).toHaveBeenCalledTimes(1);
	expect(reporter).toHaveBeenCalledWith(expect.objectContaining({ error: otherError }));
});

test('calls a handledErrors function with the response result for a response with GraphQL errors', async () => {
	const handledErrors = vi.fn();
	const result = { data: null, errors: [{ message: 'Bad' }] as any };
	const link = createErrorReportingLink({ reporter: vi.fn() }).concat(respondWith(result));

	await runOperation(link, loanQuery, { handledErrors });

	expect(handledErrors).toHaveBeenCalledTimes(1);
	expect(handledErrors).toHaveBeenCalledWith(result);
});

test('calls a handledErrors function with the network error for a failed request', async () => {
	const handledErrors = vi.fn();
	const networkError = new TypeError('Failed to fetch');
	const link = createErrorReportingLink({ reporter: vi.fn() }).concat(failWith(networkError));

	await runOperation(link, loanQuery, { handledErrors });

	expect(handledErrors).toHaveBeenCalledTimes(1);
	expect(handledErrors).toHaveBeenCalledWith(networkError);
});

test('does not call a handledErrors function for a response without errors', async () => {
	const handledErrors = vi.fn();
	const link = createErrorReportingLink({ reporter: vi.fn() }).concat(respondWith({ data: { lend: null } }));

	await runOperation(link, loanQuery, { handledErrors });

	expect(handledErrors).not.toHaveBeenCalled();
});

test('logs nothing when a handledErrors function returns true', async () => {
	const reporter = vi.fn();
	const link = createErrorReportingLink({ reporter })
		.concat(respondWith({ errors: [{ message: 'One' }, { message: 'Two' }] as any }));

	await runOperation(link, loanQuery, { handledErrors: () => true });

	expect(reporter).not.toHaveBeenCalled();
});

test('skips only the errors in an array a handledErrors function returns', async () => {
	const reporter = vi.fn();
	const handledError = { message: 'Handled' };
	const otherError = { message: 'Other' };
	const link = createErrorReportingLink({ reporter })
		.concat(respondWith({ errors: [handledError, otherError] as any }));

	await runOperation(link, loanQuery, { handledErrors: () => [handledError] });

	expect(reporter).toHaveBeenCalledTimes(1);
	expect(reporter).toHaveBeenCalledWith(expect.objectContaining({ error: otherError }));
});

test('logs every error when a handledErrors function returns nothing', async () => {
	const reporter = vi.fn();
	const link = createErrorReportingLink({ reporter })
		.concat(respondWith({ errors: [{ message: 'One' }, { message: 'Two' }] as any }));

	await runOperation(link, loanQuery, { handledErrors: () => {} });

	expect(reporter).toHaveBeenCalledTimes(2);
});

test('logs the failed request and passes it on to the caller when a handledErrors function throws', async () => {
	const reporter = vi.fn();
	const networkError = new TypeError('Failed to fetch');
	const error = vi.fn();
	const link = createErrorReportingLink({ reporter }).concat(failWith(networkError));
	const handledErrors = (result) => result.errors.filter(() => true);

	await new Promise<void>((resolve) => {
		execute(link, { query: loanQuery, context: { handledErrors } })
			.subscribe({ error: (e) => { error(e); resolve(); } });
	});

	expect(reporter).toHaveBeenCalledWith(expect.objectContaining({ error: networkError }));
	expect(error).toHaveBeenCalledWith(networkError);
});

test('treats an error as handled when the link handledErrors matches it and the operation handledErrors does not', async () => {
	const reporter = vi.fn();
	const link = createErrorReportingLink({ reporter, handledErrors: 'api.authenticationRequired' })
		.concat(respondWith({ errors: [{ message: 'Logged out', extensions: { code: 'api.authenticationRequired' } }] as any }));

	await runOperation(link, loanQuery, { handledErrors: 'shop.invalidBasketId' });

	expect(reporter).not.toHaveBeenCalled();
});

test('passes the result and the network error on to the caller', async () => {
	const result = { data: null, errors: [{ message: 'Bad' }] as any };
	const networkError = new TypeError('Failed to fetch');
	const next = vi.fn();
	const error = vi.fn();

	await new Promise<void>((resolve) => {
		execute(createErrorReportingLink({ reporter: vi.fn() }).concat(respondWith(result)), { query: loanQuery })
			.subscribe({ next, complete: resolve });
	});
	await new Promise<void>((resolve) => {
		execute(createErrorReportingLink({ reporter: vi.fn() }).concat(failWith(networkError)), { query: loanQuery })
			.subscribe({ error: (e) => { error(e); resolve(); } });
	});

	expect(next).toHaveBeenCalledWith(result);
	expect(error).toHaveBeenCalledWith(networkError);
});

test('by default writes to the console and does not report to Sentry when no Sentry client is set up', async () => {
	const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
	vi.mocked(getClient).mockReturnValueOnce(undefined);
	const networkError = new TypeError('Failed to fetch');
	const link = createErrorReportingLink().concat(failWith(networkError));

	await runOperation(link);

	expect(consoleError).toHaveBeenCalledWith(
		expect.stringContaining('loanQuery'),
		expect.objectContaining({ error: networkError }),
	);
	expect(captureException).not.toHaveBeenCalled();
	consoleError.mockRestore();
});

test('by default writes to the console and reports to Sentry when a Sentry client is set up', async () => {
	const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
	vi.mocked(getClient).mockReturnValueOnce({} as ReturnType<typeof getClient>);
	const networkError = new TypeError('Failed to fetch');
	const link = createErrorReportingLink().concat(failWith(networkError));

	await runOperation(link);

	expect(consoleError).toHaveBeenCalledWith(
		expect.stringContaining('loanQuery'),
		expect.objectContaining({ error: networkError }),
	);
	expect(captureException).toHaveBeenCalledWith(networkError, expect.objectContaining({ level: 'error' }));
	consoleError.mockRestore();
});

test('writes the reporter error and the log to console.error when the reporter throws', async () => {
	const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
	const reporterError = new Error('Sentry unavailable');
	const networkError = makeServerError(503);
	const reporter = vi.fn(() => {
		throw reporterError;
	});
	const link = createErrorReportingLink({ reporter }).concat(failWith(networkError));

	await runOperation(link);

	expect(consoleError).toHaveBeenCalledWith(
		'Apollo error reporter failed',
		reporterError,
		expect.objectContaining({ error: networkError, operationName: 'loanQuery' }),
	);
	consoleError.mockRestore();
});

test('combineHandledErrors marks the GraphQL errors and failed requests that any combined value matches', () => {
	const handledErrors = combineHandledErrors('shop.invalidBasketId', 401);
	const expiredError = { message: 'Expired', extensions: { code: 'shop.invalidBasketId' } };
	const otherError = { message: 'Other', extensions: { code: 'api.unknown' } };
	const unauthorized = makeServerError(401);
	const unavailable = makeServerError(503);

	expect(handledErrors({ errors: [expiredError, otherError] })).toEqual([expiredError]);
	expect(handledErrors(unauthorized)).toEqual([unauthorized]);
	expect(handledErrors(unavailable)).toEqual([]);
});

test('combineHandledErrors includes the errors a combined function returns', () => {
	const expiredError = { message: 'Expired', extensions: { code: 'shop.invalidBasketId' } };
	const notFoundError = { message: 'Not found', extensions: { code: 'api.notFound' } };
	const otherError = { message: 'Other', extensions: { code: 'api.unknown' } };
	const handledErrors = combineHandledErrors(
		'shop.invalidBasketId',
		(result: any) => result.errors.filter((error) => error.extensions.code === 'api.notFound'),
	);

	expect(handledErrors({ errors: [expiredError, notFoundError, otherError] })).toEqual([expiredError, notFoundError]);
});

test('combineHandledErrors marks every error when a combined value is true', () => {
	const networkError = new TypeError('Failed to fetch');
	const graphQLErrors = [{ message: 'One' }, { message: 'Two' }];
	const handledErrors = combineHandledErrors('shop.invalidBasketId', true);

	expect(handledErrors({ errors: graphQLErrors })).toEqual(graphQLErrors);
	expect(handledErrors(networkError)).toEqual([networkError]);
});

test('combineHandledErrors treats an error with an errors array as a failed request', () => {
	const networkError = Object.assign(makeServerError(401), { errors: [{ message: 'Inner' }] });
	const handledErrors = combineHandledErrors(401);

	expect(handledErrors(networkError)).toEqual([networkError]);
});

test('combineHandledErrors ignores undefined and null values', () => {
	const handledErrors = combineHandledErrors(undefined, null);

	expect(handledErrors({ errors: [{ message: 'One' }] })).toEqual([]);
});

test('the link skips the errors a combined handledErrors marks and logs the rest', async () => {
	const reporter = vi.fn();
	const otherError = { message: 'Other', extensions: { code: 'api.unknown' } };
	const link = createErrorReportingLink({ reporter }).concat(respondWith({
		errors: [
			{ message: 'Expired', extensions: { code: 'shop.invalidBasketId' } },
			{ message: 'Logged out', extensions: { code: 'api.authenticationRequired' } },
			otherError,
		] as any,
	}));

	await runOperation(link, loanQuery, {
		handledErrors: combineHandledErrors('shop.invalidBasketId', 'api.authenticationRequired'),
	});

	expect(reporter).toHaveBeenCalledTimes(1);
	expect(reporter).toHaveBeenCalledWith(expect.objectContaining({ error: otherError }));
});
