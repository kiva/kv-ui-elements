import { captureException, getClient } from '@sentry/vue';
import { consoleReporter } from '../reporters/console';
import { ERROR_REPORTING_LINK_TAG, sentryReporter } from '../reporters/sentry';
import type { ErrorReportLog } from '../types';

vi.mock('@sentry/vue', () => ({ captureException: vi.fn(), getClient: vi.fn() }));

const mockedCaptureException = vi.mocked(captureException);
const mockedGetClient = vi.mocked(getClient);
const sentryClient = {} as ReturnType<typeof getClient>;

function makeLog(overrides: Partial<ErrorReportLog> = {}): ErrorReportLog {
	return {
		level: 'warning',
		source: 'graphql',
		error: { message: 'Basket not found', extensions: { code: 'shop.invalidBasketId' } },
		operationName: 'addToBasket',
		operationType: 'mutation',
		errorName: 'GraphQLError',
		errorMessage: 'Basket not found',
		errorCode: 'shop.invalidBasketId',
		...overrides,
	};
}

afterEach(() => {
	vi.clearAllMocks();
});

test('sentryReporter writes the log to the console and sends it to Sentry when a Sentry client is set up', () => {
	const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	mockedGetClient.mockReturnValueOnce(sentryClient);
	const log = makeLog();

	sentryReporter(log);

	expect(consoleWarn).toHaveBeenCalledWith(expect.stringContaining('addToBasket'), log);
	expect(mockedCaptureException).toHaveBeenCalledTimes(1);
	consoleWarn.mockRestore();
});

test('sentryReporter writes the log to the console only when no Sentry client is set up', () => {
	const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	mockedGetClient.mockReturnValueOnce(undefined);
	const log = makeLog();

	sentryReporter(log);

	expect(consoleWarn).toHaveBeenCalledWith(expect.stringContaining('addToBasket'), log);
	expect(mockedCaptureException).not.toHaveBeenCalled();
	consoleWarn.mockRestore();
});

test('sentryReporter writes the log to the console before captureException throws', () => {
	const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	mockedGetClient.mockReturnValueOnce(sentryClient);
	mockedCaptureException.mockImplementationOnce(() => {
		throw new Error('Sentry transport failed');
	});
	const log = makeLog();

	expect(() => sentryReporter(log)).toThrow('Sentry transport failed');
	expect(consoleWarn).toHaveBeenCalledWith(expect.stringContaining('addToBasket'), log);
	consoleWarn.mockRestore();
});

test('sentryReporter captures a GraphQL error as an Error at the log level with the fingerprint and tags', () => {
	const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	mockedGetClient.mockReturnValueOnce(sentryClient);

	sentryReporter(makeLog());

	expect(mockedCaptureException).toHaveBeenCalledTimes(1);
	const [exception, hint] = mockedCaptureException.mock.calls[0];
	expect(exception).toBeInstanceOf(Error);
	expect(exception).toMatchObject({ name: 'GraphQLError', message: 'Basket not found' });
	expect(hint).toMatchObject({
		level: 'warning',
		fingerprint: ['addToBasket', 'shop.invalidBasketId'],
		tags: {
			operation_name: 'addToBasket',
			operation_type: 'mutation',
			error_name: 'GraphQLError',
			[ERROR_REPORTING_LINK_TAG]: true,
		},
		contexts: {
			apollo: expect.objectContaining({ errorCode: 'shop.invalidBasketId', operationName: 'addToBasket' }),
		},
	});
	consoleWarn.mockRestore();
});

test('sentryReporter captures the network error itself and fingerprints it by error name when it has no code', () => {
	const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
	mockedGetClient.mockReturnValueOnce(sentryClient);
	const networkError = new TypeError('Failed to fetch');

	sentryReporter(makeLog({
		level: 'error',
		source: 'network',
		error: networkError,
		operationName: 'loanQuery',
		operationType: 'query',
		errorName: 'TypeError',
		errorMessage: 'Failed to fetch',
		errorCode: undefined,
	}));

	const [exception, hint] = mockedCaptureException.mock.calls[0];
	expect(exception).toBe(networkError);
	expect(hint).toMatchObject({
		level: 'error',
		fingerprint: ['loanQuery', 'TypeError'],
		tags: { error_name: 'TypeError', [ERROR_REPORTING_LINK_TAG]: true },
	});
	consoleError.mockRestore();
});

test('consoleReporter writes an info log to console.info', () => {
	const consoleInfo = vi.spyOn(console, 'info').mockImplementation(() => {});
	const log = makeLog({ level: 'info' });

	consoleReporter(log);

	expect(consoleInfo).toHaveBeenCalledWith(expect.stringContaining('addToBasket'), log);
	consoleInfo.mockRestore();
});

test('consoleReporter writes a warning log to console.warn', () => {
	const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	const log = makeLog({ level: 'warning' });

	consoleReporter(log);

	expect(consoleWarn).toHaveBeenCalledWith(expect.stringContaining('addToBasket'), log);
	consoleWarn.mockRestore();
});

test('consoleReporter writes an error log to console.error', () => {
	const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
	const log = makeLog({ level: 'error', source: 'network' });

	consoleReporter(log);

	expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('addToBasket'), log);
	consoleError.mockRestore();
});
