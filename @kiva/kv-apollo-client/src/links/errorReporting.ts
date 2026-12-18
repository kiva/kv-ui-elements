import {
	ApolloLink,
	Observable,
	type FetchResult,
	type Operation,
} from '@apollo/client/core';
import { getMainDefinition } from '@apollo/client/utilities';
import { consoleReporter } from '../reporters/console';
import type {
	ErrorReporter,
	ErrorReportLog,
	HandledErrors,
	HandledErrorsFunction,
} from '../types';

export interface ErrorReportingLinkOptions {
	reporter?: ErrorReporter,
	handledErrors?: HandledErrors,
}

type EntryMatcher = (entry: string | number, error: any) => boolean;

function getGraphQLErrorCode(error: any): string | undefined {
	return error?.extensions?.code ?? error?.code;
}

function getOperationType(operation: Operation) {
	const definition = getMainDefinition(operation.query);
	return definition.kind === 'OperationDefinition' ? definition.operation : 'unknown';
}

function getBrowserState() {
	if (typeof window === 'undefined') {
		return {};
	}
	return {
		online: navigator.onLine,
		visibilityState: document.visibilityState,
		msSinceNavigationStart: Math.round(performance.now()),
	};
}

/**
 * Returns the errors that a `handledErrors` value marks as handled.
 */
function findHandledErrors(
	handledErrors: HandledErrors | null | undefined,
	outcome: unknown,
	errors: ReadonlyArray<unknown>,
	matchesEntry: EntryMatcher,
): ReadonlyArray<unknown> {
	if (handledErrors === undefined || handledErrors === null || handledErrors === false) {
		return [];
	}
	if (handledErrors === true) {
		return errors;
	}
	if (typeof handledErrors === 'function') {
		let returned: ReturnType<HandledErrorsFunction>;
		try {
			returned = handledErrors(outcome);
		} catch {
			return [];
		}
		if (returned === true) {
			return errors;
		}
		return Array.isArray(returned) ? returned : [];
	}
	const entries: ReadonlyArray<string | number> = Array.isArray(handledErrors) ? handledErrors : [handledErrors];
	return errors.filter((error) => entries.some((entry) => matchesEntry(entry, error)));
}

/**
 * Returns the set of errors that any of the `handledErrors` values marks as handled.
 */
function findHandledErrorSet(
	sources: ReadonlyArray<HandledErrors | null | undefined>,
	outcome: unknown,
	errors: ReadonlyArray<unknown>,
	matchesEntry: EntryMatcher,
) {
	const handled = new Set<unknown>();
	sources.forEach((handledErrors) => {
		findHandledErrors(handledErrors, outcome, errors, matchesEntry).forEach((error) => handled.add(error));
	});
	return handled;
}

/**
 * Returns the errors that none of the `handledErrors` values marks as handled.
 */
function findUnhandledErrors(
	sources: ReadonlyArray<HandledErrors | null | undefined>,
	outcome: unknown,
	errors: ReadonlyArray<unknown>,
	matchesEntry: EntryMatcher,
) {
	const handled = findHandledErrorSet(sources, outcome, errors, matchesEntry);
	return errors.filter((error) => !handled.has(error));
}

const matchesGraphQLError: EntryMatcher = (entry, error) => (
	typeof entry === 'string' && entry === getGraphQLErrorCode(error)
);

const matchesNetworkError: EntryMatcher = (entry, error) => (
	typeof entry === 'number' && entry === error?.statusCode
);

/**
 * Combines `handledErrors` values into one function that marks an error handled when any of the values does.
 */
export function combineHandledErrors(
	...values: ReadonlyArray<HandledErrors | null | undefined>
): HandledErrorsFunction {
	return (outcome: any) => {
		const isResult = !(outcome instanceof Error) && Array.isArray(outcome?.errors);
		const errors: ReadonlyArray<unknown> = isResult ? outcome.errors : [outcome];
		const matchesEntry = isResult ? matchesGraphQLError : matchesNetworkError;
		const handled = findHandledErrorSet(values, outcome, errors, matchesEntry);
		return errors.filter((error) => handled.has(error));
	};
}

function buildGraphQLErrorLog(operation: Operation, error: any): ErrorReportLog {
	return {
		level: 'warning',
		source: 'graphql',
		error,
		operationName: operation.operationName,
		operationType: getOperationType(operation),
		errorName: error?.name ?? 'GraphQLError',
		errorMessage: error?.message,
		errorCode: getGraphQLErrorCode(error),
		path: error?.path,
		extensions: error?.extensions,
		...getBrowserState(),
	};
}

function buildNetworkErrorLog(operation: Operation, error: any): ErrorReportLog {
	return {
		level: 'error',
		source: 'network',
		error,
		operationName: operation.operationName,
		operationType: getOperationType(operation),
		errorName: error?.name,
		errorMessage: error?.message,
		errorCode: typeof error?.code === 'string' ? error.code : undefined,
		httpStatus: error?.statusCode,
		...getBrowserState(),
	};
}

function report(reporter: ErrorReporter, log: ErrorReportLog) {
	try {
		reporter(log);
	} catch (reporterError) {
		// eslint-disable-next-line no-console
		console.error('Apollo error reporter failed', reporterError, log);
	}
}

/**
 * Creates an Apollo link that reports each failed request at `error` and each GraphQL error in a response at
 * `warning`, except the errors that the link's or the operation's `handledErrors` marks as handled.
 */
export function createErrorReportingLink({
	reporter = consoleReporter,
	handledErrors,
}: ErrorReportingLinkOptions = {}) {
	return new ApolloLink((operation, forward) => new Observable<FetchResult>((observer) => {
		const sources = [handledErrors, operation.getContext().handledErrors as HandledErrors | undefined];
		const subscription = forward(operation).subscribe({
			next: (result) => {
				if (result?.errors?.length) {
					findUnhandledErrors(sources, result, result.errors, matchesGraphQLError)
						.forEach((error) => report(reporter, buildGraphQLErrorLog(operation, error)));
				}
				observer.next(result);
			},
			error: (networkError) => {
				findUnhandledErrors(sources, networkError, [networkError], matchesNetworkError)
					.forEach((error) => report(reporter, buildNetworkErrorLog(operation, error)));
				observer.error(networkError);
			},
			complete: () => observer.complete(),
		});
		return () => subscription.unsubscribe();
	}));
}
