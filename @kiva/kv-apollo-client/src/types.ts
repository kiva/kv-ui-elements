import type { FetchResult } from '@apollo/client/core';

export type ErrorReportLevel = 'error' | 'info' | 'warning';

export interface ErrorReportLog {
	level: ErrorReportLevel,
	source: 'network' | 'graphql',
	error: unknown,
	operationName: string,
	operationType: string,
	errorName?: string,
	errorMessage?: string,
	errorCode?: string,
	httpStatus?: number,
	path?: ReadonlyArray<string | number>,
	extensions?: Record<string, unknown>,
	online?: boolean,
	visibilityState?: string,
	msSinceNavigationStart?: number,
}

export type ErrorReporter = (log: ErrorReportLog) => void;

export type HandledErrorsFunction = (
	outcome: FetchResult | unknown,
) => boolean | ReadonlyArray<unknown> | null | undefined | void;

export type HandledErrors =
	| boolean
	| string
	| number
	| ReadonlyArray<string | number>
	| HandledErrorsFunction;
