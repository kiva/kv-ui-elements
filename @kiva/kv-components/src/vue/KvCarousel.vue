<template>
	<section
		ref="rootEl"
		class="kv-carousel tw-overflow-hidden tw-w-full"
		:class="{
			'lg:tw-relative': asideControls,
			'tw-relative tw-pt-6': controlsTopRight,
			'kv-carousel--padded': paddingVars,
		}"
		:style="paddingVars"
		aria-label="carousel"
	>
		<!-- Carousel Content -->
		<div
			class="tw-flex tw-gap-x-4"
			:class="{
				'tw-mx-auto aside-controls-content': asideControls,
				'circle-carousel': inCircle
			}"
		>
			<!-- embla reads the loop-seam gap from the last slide's margin, not from flex gap -->
			<div
				v-for="(slotName, index) in componentSlotKeys"
				:key="index"
				class="tw-flex-none tw-relative"
				role="group"
				:aria-label="`slide ${index + 1} of ${componentSlotKeys.length}`"
				:aria-current="currentIndex === index ? 'true' : 'false'"
				:inert="isSlideInert(index)"
				:class="{
					'tw-w-full': !multipleSlidesVisible || slideMaxWidth,
					'circle-slide': inCircle,
					'tw-mr-4': isLooping && index === componentSlotKeys.length - 1,
				}"
				:style="slideMaxWidth ? `max-width:${slideMaxWidth}` :''"
			>
				<slot
					:name="slotName"
				></slot>
			</div>
		</div>
		<!-- Carousel Controls -->
		<div
			v-if="slideIndicatorCount > 1 && !isDotted"
			class="kv-carousel__controls tw-flex
			tw-justify-between tw-items-center
			tw-w-full"
			:class="{
				'lg:tw-hidden': asideControls,
				'tw-mt-4 md:tw-justify-center': !controlsTopRight,
				'md:tw-justify-end tw-absolute tw-top-0 tw-right-0 tw-w-auto tw-gap-1.5 tw-pr-1': controlsTopRight
			}"
		>
			<button
				class="tw-text-primary
					tw-rounded-full
					tw-border-primary
					tw-flex tw-items-center tw-justify-center
					disabled:tw-opacity-low disabled:tw-cursor-default"
				:class="{
					'tw-border-2 tw-h-4 tw-w-4': !controlsTopRight,
					'tw-bg-white tw-shadow-lg tw-h-3.5 tw-w-3.5': controlsTopRight
				}"
				:disabled="embla && !embla.canScrollPrev()"
				@click="handleUserInteraction(previousIndex, 'click-left-arrow')"
			>
				<kv-material-icon
					class="tw-w-4"
					:icon="asideControls? mdiArrowLeft : mdiChevronLeft"
				/>
				<span class="tw-sr-only">Show previous slide</span>
			</button>
			<div
				v-if="!controlsTopRight"
				:aria-label="`screen ${currentIndex + 1} of ${slideIndicatorCount}`"
				class="tw-mx-2 md:tw-mx-3 lg:tw-mx-4 tw-invisible md:tw-visible"
			>
				{{ currentIndex + 1 }}/{{ slideIndicatorCount }}
			</div>
			<button
				class="tw-text-primary
					tw-rounded-full
					tw-border-primary
					tw-flex tw-items-center tw-justify-center
					disabled:tw-opacity-low disabled:tw-cursor-default"
				:class="{
					'tw-border-2 tw-h-4 tw-w-4': !controlsTopRight,
					'tw-bg-white tw-shadow-lg tw-h-3.5 tw-w-3.5': controlsTopRight
				}"
				:disabled="embla && !embla.canScrollNext()"
				@click="handleUserInteraction(nextIndex, 'click-right-arrow')"
			>
				<kv-material-icon
					class="tw-w-4"
					:icon="asideControls ? mdiArrowRight : mdiChevronRight"
				/>
				<span class="tw-sr-only">Show next slide</span>
			</button>
		</div>
		<!-- Dotted Controls -->
		<div
			v-else-if="slideIndicatorCount > 1"
			class="kv-carousel__controls tw-flex tw-justify-center tw-items-center tw-mt-3 tw-w-full"
		>
			<button
				v-for="slide in slideIndicatorCount"
				:key="slide"
				class="tw-flex tw-items-center tw-justify-center tw-w-3 tw-h-3"
				:aria-label="`Go to slide ${slide}`"
				@click="goToSlide(slide - 1)"
			>
				<div
					class="tw-rounded-full tw-border tw-transition tw-duration-500 tw-ease-in-out"
					:class="[
						{ 'tw-bg-black tw-border-black tw-h-1.5 tw-w-1.5': currentIndex === slide - 1 },
						{ 'tw-bg-tertiary tw-border-tertiary tw-h-1 tw-w-1': currentIndex !== slide - 1 }
					]"
				>
				</div>
			</button>
		</div>
		<!-- Aside Buttons -->
		<template v-if="asideControls">
			<div
				class="tw-hidden lg:tw-flex tw-absolute tw-h-full tw-top-0 tw-left-0 tw-items-center"
				style="background: linear-gradient(90deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0) 100%); width: 8%;"
			>
				<button
					class="tw-text-primary tw-bg-gray-100
						tw-rounded-full
						tw-h-6 tw-w-6 tw-ml-3
						tw-flex tw-items-center tw-justify-center
						disabled:tw-opacity-low disabled:tw-cursor-default"
					:disabled="embla && !embla.canScrollPrev()"
					@click="handleUserInteraction(previousIndex, 'click-left-arrow')"
				>
					<kv-material-icon
						class="tw-w-4"
						:icon="mdiArrowLeft"
					/>
					<span class="tw-sr-only">Show previous slide</span>
				</button>
			</div>
			<div
				class="tw-hidden lg:tw-flex tw-absolute tw-h-full
					tw-top-0 tw-right-0 tw-items-center tw-justify-end tw-w-16"
				style="background: linear-gradient(270deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0) 100%); width: 8%;"
			>
				<button
					class="tw-text-primary tw-bg-gray-100
						tw-rounded-full
						tw-h-6 tw-w-6 tw-mr-3
						tw-flex tw-items-center tw-justify-center
						disabled:tw-opacity-low disabled:tw-cursor-default"
					:disabled="embla && !embla.canScrollNext()"
					@click="handleUserInteraction(nextIndex, 'click-right-arrow')"
				>
					<kv-material-icon
						class="tw-w-4"
						:icon="mdiArrowRight"
					/>
					<span class="tw-sr-only">Show next slide</span>
				</button>
			</div>
		</template>
	</section>
</template>

<script lang="ts">
import { computed } from 'vue';
import {
	mdiChevronLeft,
	mdiChevronRight,
	mdiArrowLeft,
	mdiArrowRight,
} from '@mdi/js';
import { carouselUtil } from '../utils/carousels';
import KvMaterialIcon from './KvMaterialIcon.vue';

const PADDING_BREAKPOINTS = ['sm', 'md', 'lg', 'xl'];
const SPACING_STEP_REM = 0.5;
const isValidPadding = (value) => Number.isFinite(value) && value >= 0;

export default {
	name: 'KvCarousel',
	components: {
		KvMaterialIcon,
	},
	props: {
		/**
		 * Should multiple slides be visible at a time.
		 * If true, a width must be set for each individual
		 * carousel slide or slideMaxWidth must
		 * be used.
		 * */
		multipleSlidesVisible: {
			type: Boolean,
			default: false,
		},
		/**
		 * Options for the embla carousel - // https://davidcetinkaya.github.io/embla-carousel/api#options
		 * */
		emblaOptions: {
			type: Object,
			default() {
				return {};
			},
		},
		/**
		 * Options for the autoplay plugin - // https://www.embla-carousel.com/plugins/autoplay/#options
		 * */
		autoplayOptions: {
			type: Object,
			default() {
				return {};
			},
		},
		/**
		 * Enable fade plugin - // https://www.embla-carousel.com/plugins/fade/
		 * */
		fadeEnabled: {
			type: Boolean,
			default: false,
		},
		/**
		 * The type of logic to implement when deciding how many slides
		 * to scroll when pressing the next/prev button
		 * `visible, auto`
		 * */
		slidesToScroll: {
			type: String,
			default: 'auto',
			validator: (value: string) => ['visible', 'auto'].indexOf(value) !== -1,
		},
		/**
		 * CSS value and unit to set the max width on responsive slides.
		 * Slide will be responsive full width until the max width value
		 * is reached - example value: '32.5rem'
		 * */
		slideMaxWidth: {
			type: String,
			default: '',
		},
		/**
		 * Aside controls version of the carousel
		 * */
		asideControls: {
			type: Boolean,
			default: false,
		},
		/**
		 * Dotted controls version of the carousel
		 * */
		isDotted: {
			type: Boolean,
			default: false,
		},
		/**
		 * Enables carousel slides to have a circle effect
		 * */
		inCircle: {
			type: Boolean,
			default: false,
		},
		/**
		 * Position carousel controls in the top right corner
		 * */
		controlsTopRight: {
			type: Boolean,
			default: false,
		},
		/**
		 * Horizontal padding so the first slide isn't clipped, in spacing-scale steps like tw-px-*.
		 * A number, or a breakpoint object like `{ sm: 2, md: 4 }`; each value carries up to the
		 * next breakpoint that sets one.
		 * */
		horizontalPadding: {
			type: [Number, Object],
			default: null,
		},
	},
	emits: [
		'change',
		'interact-carousel',
	],
	setup(props, { emit, slots }) {
		const {
			componentSlotKeys,
			currentIndex,
			embla,
			goToSlide,
			handleUserInteraction,
			isAutoplaying,
			isLooping,
			isSlideInert,
			nextIndex,
			previousIndex,
			reInit,
			reInitVisible,
			rootEl,
			slideIndicatorCount,
			slideIndicatorListLength,
			slides,
			toggleAutoPlay,
		} = carouselUtil(props, { emit, slots }, {});

		// On the root, not the slide row (embla cancels row padding when looping); CSS vars avoid generated classes
		const paddingVars = computed(() => {
			const { horizontalPadding } = props;
			const values = typeof horizontalPadding === 'number'
				? { sm: horizontalPadding }
				: (horizontalPadding ?? {});
			if (!PADDING_BREAKPOINTS.some((bp) => isValidPadding(values[bp]))) return null;

			let current = 0;
			return Object.fromEntries(PADDING_BREAKPOINTS.map((bp) => {
				if (isValidPadding(values[bp])) current = values[bp];
				return [`--kv-carousel-px-${bp}`, `${current * SPACING_STEP_REM}rem`];
			}));
		});
		return {
			componentSlotKeys,
			currentIndex,
			embla,
			goToSlide,
			handleUserInteraction,
			isAutoplaying,
			isSlideInert,
			mdiArrowLeft,
			mdiArrowRight,
			mdiChevronLeft,
			mdiChevronRight,
			nextIndex,
			previousIndex,
			reInit,
			reInitVisible,
			rootEl,
			isLooping,
			paddingVars,
			slideIndicatorCount,
			slideIndicatorListLength,
			slides,
			toggleAutoPlay,
		};
	},
};
</script>

<style lang="postcss" scoped>
.kv-carousel--padded {
	padding-inline: var(--kv-carousel-px-sm);

	@screen md {
		padding-inline: var(--kv-carousel-px-md);
	}

	@screen lg {
		padding-inline: var(--kv-carousel-px-lg);
	}

	@screen xl {
		padding-inline: var(--kv-carousel-px-xl);
	}
}

.aside-controls-content {
	@screen lg {
		width: 82%;
	}
}

.circle-slide {
	width: auto;
}

.circle-slide.is-selected {
	opacity: 1;
	transform: scale(1.2);
	max-width: 300px;
}

.circle-slide:not(.is-selected) {
	opacity: 0.5;
	transform: scale(0.7);
}

.circle-carousel {
	margin: 0 auto;
}
</style>
