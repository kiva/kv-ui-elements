<template>
	<figure
		class="kv-pie-chart-v2 tw-flex tw-items-center"
		:class="isTwoColumn ? 'tw-flex-row' : 'tw-flex-col'"
		:style="{ '--segment-grow-duration': `${growDuration}ms`, gap: chartListGap }"
		aria-label="Pie chart"
	>
		<!-- Donut chart SVG -->
		<div :class="isTwoColumn ? 'tw-w-2/5 tw-shrink-0' : 'tw-px-2'">
			<svg
				viewBox="0 0 262 262"
				fill="none"
				class="tw-w-full"
				role="img"
				aria-hidden="true"
			>
				<!-- Skeleton ring -->
				<circle
					v-if="loading || !hasData"
					:cx="CX"
					:cy="CY"
					:r="radius"
					:stroke="LOADING_BG_COLOR"
					:stroke-width="strokeWidth"
					fill="none"
					class="skeleton-ring"
					:class="{ 'skeleton-ring--loading': loading }"
				/>

				<!-- Colored segments -->
				<circle
					v-for="segment in chartSegments"
					:key="segment.label"
					:cx="CX"
					:cy="CY"
					:r="radius"
					:stroke="segment.color"
					:stroke-width="strokeWidth"
					fill="none"
					:stroke-dasharray="`${segment.dashLength} ${circumference * 2}`"
					:transform="`rotate(${segment.startDeg}, ${CX}, ${CY})`"
					class="segment-circle"
					:style="{
						strokeDashoffset: segment.isVisible ? 0 : segment.dashLength,
						transitionDelay: `${segment.delay}ms`,
					}"
				/>

				<!-- "Other" segment -->
				<circle
					v-if="otherSegment"
					:cx="CX"
					:cy="CY"
					:r="radius"
					:stroke="OTHER_SEGMENT_BG_COLOR"
					:stroke-width="strokeWidth"
					fill="none"
					:stroke-dasharray="`${otherSegment.dashLength} ${circumference * 2}`"
					:transform="`rotate(${otherSegment.startDeg}, ${CX}, ${CY})`"
					class="segment-circle"
					:style="{
						strokeDashoffset: otherSegment.isVisible ? 0 : otherSegment.dashLength,
						transitionDelay: `${otherSegment.delay}ms`,
					}"
				/>
			</svg>
		</div>

		<div
			v-if="hasData && !loading"
			:class="isTwoColumn ? 'tw-flex-1 tw-min-w-0' : 'tw-w-full'"
		>
			<p
				v-if="listHeader"
				class="legend-header tw-text-h4 tw-text-primary tw-mb-1"
				:class="{ 'tw-text-center': !isTwoColumn }"
			>
				{{ listHeader }}
			</p>

			<!-- Legend -->
			<div
				class="tw-flex tw-gap-0.5 tw-w-full"
				:class="isTwoColumn
					? 'tw-flex-col tw-items-start'
					: 'tw-flex-wrap tw-justify-center tw-pt-0.5'"
			>
				<!-- Visible segment pills -->
				<div
					v-for="(segment, index) in legendSegments"
					:key="segment.label"
					class="legend-item tw-flex tw-gap-0.5 tw-items-center"
					:class="{ 'tw-bg-gray-100 tw-px-1 tw-py-0.5 tw-rounded-xs': !isTwoColumn }"
				>
					<div class="tw-flex tw-gap-0.5 tw-items-center tw-min-w-0 tw-overflow-hidden">
						<span
							class="tw-shrink-0 tw-w-1 tw-h-1 tw-rounded-full legend-dot"
							:style="{
								backgroundColor: segment.isVisible ? segment.color : '#d1d5db',
								transitionDelay: `${segment.delay}ms`,
							}"
						></span>
						<span
							class="
								tw-font-medium tw-text-small tw-text-primary
								tw-whitespace-nowrap tw-truncate
							"
						>
							{{ segment.label }}
						</span>
					</div>
					<span
						class="
							legend-value
							tw-font-light tw-text-small tw-text-primary
							tw-shrink-0 tw-tabular-nums
						"
						:class="isTwoColumn ? 'tw-text-left' : 'tw-text-right'"
						:style="{ minWidth: valueMinWidth }"
					>
						{{ formatDisplayValue(rowDisplayValues[index] ?? 0) }}
					</span>
				</div>

				<!-- "More" link -->
				<button
					v-if="otherItems.length > 0 && moreLinkLabel"
					class="
						tw-text-small tw-text-secondary hover:tw-underline
						tw-cursor-pointer tw-border-0 tw-p-0 tw-text-left
					"
					type="button"
					@click="showOtherLightbox = true"
				>
					{{ moreLinkText }}
				</button>

				<!-- "Other" pill -->
				<button
					v-else-if="otherItems.length > 0"
					class="
						legend-item
						tw-flex tw-gap-0.5 tw-items-center
						tw-cursor-pointer
						tw-border-0
						tw-text-left
					"
					:class="{ 'tw-bg-gray-100 tw-px-1 tw-py-0.5 tw-rounded-xs': !isTwoColumn }"
					type="button"
					@click="showOtherLightbox = true"
				>
					<div class="tw-flex tw-gap-0.5 tw-items-center tw-shrink-0">
						<span
							class="tw-shrink-0 tw-w-1 tw-h-1 tw-rounded-full legend-dot"
							:style="{
								backgroundColor: legendOther?.isVisible ? '#C4C4C4' : '#d1d5db',
								transitionDelay: `${legendOther?.delay ?? 0}ms`,
							}"
						></span>
						<span class="tw-font-medium tw-text-small tw-text-primary tw-whitespace-nowrap">
							Other
						</span>
					</div>
					<span
						class="
							legend-value
							tw-font-light tw-text-small tw-text-primary
							tw-shrink-0 tw-tabular-nums
						"
						:class="isTwoColumn ? 'tw-text-left' : 'tw-text-right'"
						:style="{ minWidth: valueMinWidth }"
					>
						{{ formatDisplayValue(otherDisplayValue) }}
					</span>
				</button>
			</div>
		</div>

		<!-- "Other" lightbox -->
		<kv-lightbox
			v-if="hasData && !loading"
			:visible="showOtherLightbox"
			title="Other"
			@lightbox-closed="showOtherLightbox = false"
		>
			<div class="tw-grid tw-grid-cols-2 tw-grid-flow-row tw-gap-0.5">
				<div
					v-for="item in allItemsWithColors"
					:key="item.label"
					class="
						tw-bg-gray-100
						tw-flex tw-gap-0.5 tw-items-center
						tw-px-1 tw-py-0.5
						tw-rounded-xs
						tw-justify-between
						tw-w-full
					"
				>
					<div class="tw-flex tw-gap-0.5 tw-items-center tw-shrink-0 tw-overflow-hidden">
						<span
							class="tw-shrink-0 tw-w-1 tw-h-1 tw-rounded-full"
							:style="{ backgroundColor: item.color }"
						></span>
						<span
							class="
								tw-font-medium tw-text-small tw-text-primary
								tw-whitespace-nowrap tw-truncate
							"
						>
							{{ item.label }}
						</span>
					</div>
					<span
						class="
							tw-font-light tw-text-small tw-text-primary
							tw-text-right tw-shrink-0 tw-tabular-nums
						"
						style="min-width: 2.8ch;"
					>
						{{ formatItemValue(item) }}
					</span>
				</div>
			</div>
		</kv-lightbox>
	</figure>
</template>

<script lang="ts">
import {
	ref,
	computed,
	toRefs,
	onMounted,
	onUnmounted,
	watch,
} from 'vue';
import type { PropType } from 'vue';
import { getPieChartColor, LOADING_BG_COLOR, OTHER_SEGMENT_BG_COLOR } from '../utils/pieChartColors';
import { easeInOutCubic } from '../utils/useCountUp';
import KvLightbox from './KvLightbox.vue';

/**
 * A data item for the pie chart.
 */
export interface KvPieChartV2Item {
	/** Display label for this segment */
	label: string;
	/** Numeric value for this segment */
	value: number;
	/** Optional color override (hex string). If omitted, assigned from palette. */
	color?: string;
}

export type PieChartUnit = 'percent' | 'amount' | 'count';

export type PieChartLayout = 'stacked' | 'two-column';

// ── Donut geometry ──
// The donut renders inside a fixed 262x262 viewBox. The radius is derived from
// strokeWidth so the ring's outer edge always lands on the viewBox boundary —
// thicker rings grow inward toward center rather than overflowing the SVG.
const VIEWBOX = 262;
const CX = VIEWBOX / 2;
const CY = VIEWBOX / 2;

// Tailwind can't generate tw-gap-* from a runtime value, so the gap is set inline
// on kv-tokens' linear spacing scale (1 step = 8px).
const SPACING_STEP_REM = 0.5;

// ── Animation timing ──
// The `growDuration` prop (ms) drives three things kept in lockstep so the sweep stays
// continuous and the ring stays in sync with its count-up numbers:
//   1. the stagger between segments (each starts as the previous finishes),
//   2. the JS count-up duration, and
//   3. the CSS segment-draw transition — bound via the --segment-grow-duration custom
//      property set on the root element (see the template + style block below).

interface CountUpEntry {
	value: number;
	percent: number;
	delay: number;
	isVisible: boolean;
}

interface ComputedSegment extends CountUpEntry {
	label: string;
	color: string;
	dashLength: number;
	startDeg: number;
}

export default {
	name: 'KvPieChartV2',
	components: {
		KvLightbox,
	},
	props: {
		/**
		 * Chart data items. Each must have a label and numeric value.
		 */
		values: {
			type: Array as PropType<KvPieChartV2Item[]>,
			default: () => [],
		},
		/**
		 * How values are displayed in legend pills.
		 * @values percent, amount, count
		 */
		unit: {
			type: String as PropType<PieChartUnit>,
			default: 'percent',
			validator: (value: string) => ['percent', 'amount', 'count'].includes(value),
		},
		/**
		 * Shows a skeleton donut ring when true.
		 */
		loading: {
			type: Boolean,
			default: false,
		},
		/**
		 * Maximum number of legend rows. Items past it collapse into the legend's "Other" pill or
		 * "+N more" link. The donut draws at least this many slices.
		 */
		shownSegments: {
			type: Number,
			default: 5,
		},
		/**
		 * Most slices the donut draws before the rest merge into one gray "Other" slice.
		 * Defaults to `shownSegments` and is never lower.
		 */
		maxChartSegments: {
			type: Number,
			default: undefined,
		},
		/**
		 * Donut ring thickness in SVG user units (viewBox is 262x262). The radius
		 * shrinks as this grows, so the outer edge always fits within the viewBox.
		 */
		strokeWidth: {
			type: Number,
			default: 56,
		},
		/**
		 * Visual gap between adjacent segments, in SVG user units along the ring's
		 * circumference. Set to 0 for no gap.
		 */
		segmentGap: {
			type: Number,
			default: 2,
		},
		/**
		 * Delay in milliseconds before the first segment starts animating in.
		 * Subsequent segments stagger from this baseline.
		 */
		initialDelay: {
			type: Number,
			default: 1000,
		},
		/**
		 * Duration in milliseconds of each segment's grow animation. The stagger between
		 * segments and the count-up pacing use this same value, so lowering it speeds up
		 * the whole ring — draw and numbers — in sync. Default keeps the original timing.
		 */
		growDuration: {
			type: Number,
			default: 500,
		},
		/**
		 * When changed from false to true, plays the reverse sweep-out animation.
		 */
		animateOut: {
			type: Boolean,
			default: false,
		},
		/**
		 * Heading shown above the legend.
		 */
		listHeader: {
			type: String,
			default: '',
		},
		/**
		 * `stacked` puts the legend under the chart as pills. `two-column` puts it
		 * beside the chart as plain rows.
		 * @values stacked, two-column
		 */
		layout: {
			type: String as PropType<PieChartLayout>,
			default: 'stacked',
			validator: (value: string) => ['stacked', 'two-column'].includes(value),
		},
		/**
		 * Gap between the chart and the legend, in design-system spacing steps (1 = 8px).
		 * Defaults to 1 for `stacked` and 3 for `two-column`.
		 */
		listGap: {
			type: Number,
			default: undefined,
			validator: (value: number) => value >= 0,
		},
		/**
		 * When set, replaces the "Other" pill with a text link that opens the same lightbox.
		 * `{count}` is replaced with the number of collapsed items, e.g. `'+{count} more'`.
		 * The link shows no value, whatever `unit` is.
		 */
		moreLinkLabel: {
			type: String,
			default: '',
		},
	},
	setup(props) {
		const {
			values,
			unit,
			loading,
			shownSegments,
			maxChartSegments,
			strokeWidth,
			segmentGap,
			initialDelay,
			growDuration,
			animateOut,
			layout,
			listGap,
			moreLinkLabel,
		} = toRefs(props);

		const isTwoColumn = computed(() => layout.value === 'two-column');
		const chartListGap = computed(() => {
			const steps = listGap.value ?? (isTwoColumn.value ? 3 : 1);
			return `${steps * SPACING_STEP_REM}rem`;
		});

		const showOtherLightbox = ref(false);
		const animatedIn = ref(false);

		// Derived donut geometry. Radius shrinks as strokeWidth grows so the ring's
		// outer edge always sits on the viewBox boundary.
		const radius = computed(() => Math.max((VIEWBOX - strokeWidth.value) / 2, 1));
		const circumference = computed(() => 2 * Math.PI * radius.value);

		// Sort values descending by value
		const sortedValues = computed(() => {
			return [...values.value].sort((a, b) => b.value - a.value);
		});

		const total = computed(() => {
			return sortedValues.value.reduce((sum, item) => sum + item.value, 0);
		});

		const hasData = computed(() => values.value.length > 0);

		const chartCount = computed(() => Math.max(
			maxChartSegments.value ?? shownSegments.value,
			shownSegments.value,
		));

		const chartItems = computed(() => sortedValues.value.slice(0, chartCount.value));

		const grayItems = computed(() => sortedValues.value.slice(chartCount.value));

		// Items collapsed into "Other" (used to compute the Other segment + pill).
		const otherItems = computed(() => {
			const items = sortedValues.value.slice(shownSegments.value);
			return items.map((item, i) => ({
				...item,
				color: getPieChartColor(shownSegments.value + i, item.color),
			}));
		});

		// All items (visible + collapsed) with assigned colors, used in the lightbox.
		const allItemsWithColors = computed(() => {
			return sortedValues.value.map((item, i) => ({
				...item,
				color: getPieChartColor(i, item.color),
			}));
		});

		const moreLinkText = computed(
			() => moreLinkLabel.value.replace(/\{count\}/g, String(otherItems.value.length)),
		);

		const otherTotal = computed(() => {
			return otherItems.value.reduce((sum, item) => sum + item.value, 0);
		});

		const otherPercent = computed(() => {
			return total.value > 0 ? otherTotal.value / total.value : 0;
		});

		const chartSegments = computed<ComputedSegment[]>(() => {
			let cumPct = 0;
			return chartItems.value.map((item, i) => {
				const percent = total.value > 0 ? item.value / total.value : 0;
				const dashLength = Math.max(percent * circumference.value - segmentGap.value, 0);
				const startDeg = cumPct * 360 - 90;
				cumPct += percent;

				return {
					label: item.label,
					value: item.value,
					percent,
					color: getPieChartColor(i, item.color),
					dashLength,
					startDeg,
					delay: initialDelay.value + i * growDuration.value,
					isVisible: animatedIn.value && !animateOut.value,
				};
			});
		});

		const otherSegment = computed<ComputedSegment | null>(() => {
			if (grayItems.value.length === 0) return null;

			let cumPct = 0;
			chartItems.value.forEach((item) => {
				cumPct += total.value > 0 ? item.value / total.value : 0;
			});

			const grayTotal = grayItems.value.reduce((sum, item) => sum + item.value, 0);
			const percent = total.value > 0 ? grayTotal / total.value : 0;
			const dashLength = Math.max(percent * circumference.value - segmentGap.value, 0);
			const startDeg = cumPct * 360 - 90;
			const segIndex = chartItems.value.length;

			return {
				label: 'Other',
				value: grayTotal,
				percent,
				color: '#C4C4C4',
				dashLength,
				startDeg,
				delay: initialDelay.value + segIndex * growDuration.value,
				isVisible: animatedIn.value && !animateOut.value,
			};
		});

		const legendSegments = computed(() => chartSegments.value.slice(0, shownSegments.value));

		const legendOther = computed<CountUpEntry | null>(() => {
			if (otherItems.value.length === 0) return null;
			return {
				value: otherTotal.value,
				percent: otherPercent.value,
				delay: initialDelay.value + shownSegments.value * growDuration.value,
				isVisible: animatedIn.value && !animateOut.value,
			};
		});

		// ── Count-up animation state ──
		const rowDisplayValues = ref<number[]>([]);
		const otherDisplayValue = ref(0);
		const countUpTimers: ReturnType<typeof setTimeout>[] = [];
		const countUpRafs = new Map<string, number>();

		const getDisplayTarget = (entry: CountUpEntry) => {
			return unit.value === 'percent'
				? Math.round(entry.percent * 100)
				: entry.value;
		};

		const animateCountUp = (
			key: string,
			setValue: (value: number) => void,
			startVal: number,
			endVal: number,
		) => {
			let startTime: number | null = null;

			function step(timestamp: number) {
				if (startTime === null) startTime = timestamp;
				const elapsed = timestamp - startTime;
				const progress = Math.min(elapsed / growDuration.value, 1);
				const eased = easeInOutCubic(progress);
				setValue(Math.round(startVal + (endVal - startVal) * eased));
				if (progress < 1) {
					countUpRafs.set(key, requestAnimationFrame(step));
				}
			}

			countUpRafs.set(key, requestAnimationFrame(step));
		};

		const scheduleCountUp = (
			key: string,
			entry: CountUpEntry,
			getValue: () => number,
			setValue: (value: number) => void,
			reverse: boolean,
		) => {
			const target = getDisplayTarget(entry);
			countUpTimers.push(setTimeout(() => {
				if (reverse) {
					animateCountUp(key, setValue, getValue(), 0);
				} else {
					animateCountUp(key, setValue, 0, target);
				}
			}, entry.delay));
		};

		const startCountUps = (reverse = false) => {
			countUpTimers.forEach(clearTimeout);
			countUpTimers.length = 0;
			countUpRafs.forEach(cancelAnimationFrame);
			countUpRafs.clear();

			while (rowDisplayValues.value.length < legendSegments.value.length) {
				rowDisplayValues.value.push(0);
			}

			legendSegments.value.forEach((segment, i) => {
				scheduleCountUp(
					`row-${i}`,
					segment,
					() => rowDisplayValues.value[i],
					(value) => { rowDisplayValues.value[i] = value; },
					reverse,
				);
			});

			if (legendOther.value) {
				scheduleCountUp(
					'other',
					legendOther.value,
					() => otherDisplayValue.value,
					(value) => { otherDisplayValue.value = value; },
					reverse,
				);
			}
		};

		const formatDisplayValue = (val: number) => {
			switch (unit.value) {
				case 'percent':
					return `${val}%`;
				case 'amount':
					return `$${val.toLocaleString()}`;
				case 'count':
				default:
					return `${val.toLocaleString()}`;
			}
		};

		const formatItemValue = (item: { value: number }) => {
			const percent = total.value > 0 ? item.value / total.value : 0;
			switch (unit.value) {
				case 'percent':
					return `${Math.round(percent * 100)}%`;
				case 'amount':
					return `$${item.value.toLocaleString()}`;
				case 'count':
				default:
					return `${item.value.toLocaleString()}`;
			}
		};

		// Reserve enough width for the widest final formatted value so pills
		// don't shift during the count-up animation.
		const valueMinWidth = computed(() => {
			const entries: CountUpEntry[] = [
				...legendSegments.value,
				...(legendOther.value ? [legendOther.value] : []),
			];
			let maxLen = 0;
			entries.forEach((seg) => {
				const target = getDisplayTarget(seg);
				let formatted: string;
				switch (unit.value) {
					case 'percent':
						formatted = `${target}%`;
						break;
					case 'amount':
						formatted = `$${target.toLocaleString()}`;
						break;
					default:
						formatted = `${target.toLocaleString()}`;
				}
				if (formatted.length > maxLen) maxLen = formatted.length;
			});
			return `${maxLen}ch`;
		});

		// Trigger animation on mount or when loading completes.
		// Double rAF ensures the browser paints the initial state (segments
		// hidden) before flipping `animatedIn`, so the CSS transition fires.
		const animateInRafs: number[] = [];
		const triggerAnimateIn = () => {
			animateInRafs.push(requestAnimationFrame(() => {
				animateInRafs.push(requestAnimationFrame(() => {
					animatedIn.value = true;
					startCountUps(false);
				}));
			}));
		};

		onMounted(() => {
			if (!loading.value && hasData.value) {
				triggerAnimateIn();
			}
		});

		watch(loading, (isLoading) => {
			if (!isLoading && hasData.value) {
				triggerAnimateIn();
			}
		});

		watch(animateOut, (shouldAnimateOut) => {
			if (shouldAnimateOut) {
				animatedIn.value = false;
				startCountUps(true);
			}
		});

		onUnmounted(() => {
			animateInRafs.forEach(cancelAnimationFrame);
			countUpTimers.forEach(clearTimeout);
			countUpRafs.forEach(cancelAnimationFrame);
		});

		return {
			// Constants
			CX,
			CY,
			radius,
			circumference,
			LOADING_BG_COLOR,
			OTHER_SEGMENT_BG_COLOR,
			// State
			showOtherLightbox,
			animatedIn,
			rowDisplayValues,
			otherDisplayValue,
			// Computed
			isTwoColumn,
			chartListGap,
			moreLinkText,
			hasData,
			chartSegments,
			otherSegment,
			legendSegments,
			legendOther,
			otherItems,
			allItemsWithColors,
			valueMinWidth,
			// Methods
			formatDisplayValue,
			formatItemValue,
		};
	},
};
</script>

<style lang="postcss" scoped>
.segment-circle {
	transition: stroke-dashoffset var(--segment-grow-duration, 500ms) ease-in-out;
}

.skeleton-ring {
	opacity: 1;
	transition: opacity 500ms ease-in-out;
}

.skeleton-ring--loading {
	animation: skeleton-ring-pulse 1.4s ease-in-out infinite;
	transform-origin: center;
}

.legend-dot {
	transition: background-color 500ms ease-in-out;
}

@keyframes skeleton-ring-pulse {
	0%,
	100% {
		opacity: 0.45;
	}

	50% {
		opacity: 1;
	}
}

@media (prefers-reduced-motion: reduce) {
	.skeleton-ring--loading {
		animation: none;
	}
}
</style>
