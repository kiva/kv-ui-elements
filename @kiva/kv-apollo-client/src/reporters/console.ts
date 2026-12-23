import type { ErrorReporter } from '../types';

/**
 * Writes a log to console.info at `info`, to console.warn at `warning` and to console.error at `error`.
 */
export const consoleReporter: ErrorReporter = (log) => {
	const message = `Apollo ${log.operationType} ${log.operationName} failed: ${log.errorMessage ?? ''}`;
	if (log.level === 'info') {
		// eslint-disable-next-line no-console
		console.info(message, log);
	} else if (log.level === 'warning') {
		// eslint-disable-next-line no-console
		console.warn(message, log);
	} else {
		// eslint-disable-next-line no-console
		console.error(message, log);
	}
};
