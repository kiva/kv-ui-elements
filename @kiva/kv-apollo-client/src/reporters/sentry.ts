import { captureException, getClient } from '@sentry/vue';
import type { ErrorReporter, ErrorReportLog } from '../types';
import { consoleReporter } from './console';

export const ERROR_REPORTING_LINK_TAG = 'apollo_error_reporting_link';

function toGraphQLException(log: ErrorReportLog) {
	const exception = new Error(log.errorMessage);
	exception.name = log.errorName ?? 'GraphQLError';
	return exception;
}

/**
 * Writes a log with consoleReporter, then, when a Sentry client is set up, sends it to Sentry with
 * captureException at the log's level, fingerprinted by operation name and error code (or error name), tagged
 * with the operation, the error name and the link's tag.
 */
export const sentryReporter: ErrorReporter = (log) => {
	consoleReporter(log);
	if (!getClient()) {
		return;
	}
	const {
		error,
		level,
		...context
	} = log;
	captureException(log.source === 'network' ? error : toGraphQLException(log), {
		level,
		fingerprint: [log.operationName, log.errorCode ?? log.errorName ?? 'unknown'],
		tags: {
			operation_name: log.operationName,
			operation_type: log.operationType,
			error_name: log.errorName,
			[ERROR_REPORTING_LINK_TAG]: true,
		},
		contexts: {
			apollo: context,
		},
	});
};
