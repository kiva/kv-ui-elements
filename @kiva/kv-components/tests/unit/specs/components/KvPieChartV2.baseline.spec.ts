import { render } from '@testing-library/vue';
import KvPieChartV2 from '#components/KvPieChartV2.vue';

const sixValues = [
	{ label: 'Agriculture', value: 28 },
	{ label: 'Eco-friendly', value: 28 },
	{ label: 'Services', value: 17 },
	{ label: 'Water', value: 13 },
	{ label: 'Food', value: 12 },
	{ label: 'Other Category', value: 5 },
];

const fifteenValues = [
	{ label: 'Food', value: 575 },
	{ label: 'Retail', value: 377 },
	{ label: 'Agriculture', value: 285 },
	{ label: 'Services', value: 211 },
	{ label: 'Clothing', value: 183 },
	{ label: 'Arts', value: 65 },
	{ label: 'Housing', value: 65 },
	{ label: 'Education', value: 36 },
	{ label: 'Construction', value: 28 },
	{ label: 'Health', value: 27 },
	{ label: 'Transportation', value: 23 },
	{ label: 'Personal Use', value: 19 },
	{ label: 'Manufacturing', value: 13 },
	{ label: 'Entertainment', value: 10 },
	{ label: 'Wholesale', value: 5 },
];

const sevenSectors = [
	{ label: 'Agriculture', value: 32 },
	{ label: 'Education', value: 24 },
	{ label: 'Housing', value: 18 },
	{ label: 'Food', value: 14 },
	{ label: 'Health', value: 7 },
	{ label: 'Retail', value: 3 },
	{ label: 'Arts', value: 2 },
];

const twoValues = [
	{ label: 'Female', value: 75 },
	{ label: 'Male', value: 25 },
];

const customColorValues = [
	{ label: 'Category A', value: 40, color: '#FF6B6B' },
	{ label: 'Category B', value: 30, color: '#4ECDC4' },
	{ label: 'Category C', value: 20 },
	{ label: 'Category D', value: 10 },
];

const genderCounts = [
	{ label: 'Women', value: 812 },
	{ label: 'Men', value: 301 },
	{ label: 'Non-binary', value: 3 },
	{ label: 'Not specified', value: 1 },
];

const CONFIGS: [string, Record<string, unknown>][] = [
	['defaults', { values: sixValues }],
	['shownSegments 4', { values: fifteenValues, shownSegments: 4 }],
	['every item shown', { values: fifteenValues, shownSegments: 15 }],
	['amount unit', { values: fifteenValues, unit: 'amount' }],
	['count unit', { values: fifteenValues, unit: 'count' }],
	['custom colors', { values: customColorValues }],
	['two values', { values: twoValues }],
	['thick ring, no gap', { values: sixValues, strokeWidth: 88, segmentGap: 0 }],
	['stacked more link', { values: fifteenValues, moreLinkLabel: '+{count} more' }],
	['impact breakdown desktop', {
		values: sevenSectors,
		layout: 'two-column',
		listHeader: 'Lent to',
		moreLinkLabel: '+{count} more',
		listGap: 5,
		segmentGap: 5,
	}],
	['impact breakdown mobile', {
		values: sevenSectors,
		layout: 'two-column',
		listHeader: 'Lent to',
		moreLinkLabel: '+{count} more',
		listGap: 2,
		segmentGap: 7,
	}],
	['goal in review sectors', {
		values: sevenSectors,
		strokeWidth: 36,
		shownSegments: 7,
		growDuration: 200,
		initialDelay: 100,
	}],
	['giving fund sectors', { values: fifteenValues, strokeWidth: 36, unit: 'count' }],
	['giving fund gender', { values: genderCounts, strokeWidth: 36, unit: 'count' }],
];

const SAMPLES = 40;

const legendValues = (container: Element) => [...container.querySelectorAll('.legend-value')]
	.map((el) => el.textContent?.trim())
	.join(' | ');

// jsdom repeats stroke-dashoffset in the raw style attribute on every re-render, and data-v-* scope
// hashes change with the SFC source, so styles are read as properties and scope attributes dropped.
const fingerprint = (container: Element) => {
	const figure = container.querySelector('figure') as HTMLElement;
	return {
		rootClass: figure.getAttribute('class'),
		growDuration: figure.style.getPropertyValue('--segment-grow-duration'),
		gap: figure.style.gap,
		circles: [...figure.querySelectorAll<SVGCircleElement>('svg circle')].map((c) => ({
			class: c.getAttribute('class'),
			stroke: c.getAttribute('stroke'),
			strokeWidth: c.getAttribute('stroke-width'),
			r: c.getAttribute('r'),
			dasharray: c.getAttribute('stroke-dasharray'),
			transform: c.getAttribute('transform'),
			dashoffset: c.style.strokeDashoffset,
			delay: c.style.transitionDelay,
		})),
		legend: figure.children[1].outerHTML.replace(/ data-v-[\w-]+=""/g, ''),
	};
};

describe('KvPieChartV2 baseline', () => {
	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	it.each(CONFIGS)('%s', async (_name, props) => {
		const { container } = render(KvPieChartV2, { props });
		const step = ((props.growDuration as number | undefined) ?? 500) / 2;

		const timeline = await Array.from({ length: SAMPLES }).reduce<Promise<string[]>>(async (acc) => {
			const samples = await acc;
			await jest.advanceTimersByTimeAsync(step);
			return [...samples, legendValues(container)];
		}, Promise.resolve([]));

		await jest.runAllTimersAsync();

		expect({ timeline, final: fingerprint(container) }).toMatchSnapshot();
	});
});
