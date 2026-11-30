import { watch } from 'vue';
import KvCarousel from '../KvCarousel.vue';
import KvLoadingSpinner from '../KvLoadingSpinner.vue';
import KvButton from '../KvButton.vue';
import KvCarouselDocsMdx from './KvCarouselDocs.mdx';

const randomHexColor = (index) => {
	const defaultColor = '96d4b3';
	const colorArray = [
		'D5573B',
		'885053',
		'777DA7',
		'94C9A9',
		'C6ECAE',
		'C490D1',
		'A0D2DB',
		'7D8CC4',
		'726DA8',
	];
	return colorArray?.[index] || defaultColor;
};

// This is not an actual loan card template, just a vague
// approximation to make testing in the stories nicer
const generateLoanCardTemplate = (index) => {
	const amounts = [
		'100',
		'2,255',
		'50',
		'41,900',
	];
	const cardCopy = [
		'A loan of $5,450 helps a member to buy flour, eggs, lard, sugar, sweets and other...',
		'A loan of $1,125 helps to face the financial problem of covering tuition fees.',
		'A loan of $450 helps to purchase store goods for resale.',
	];

	return `
		<div style="width: 336px">
			<img src="https://placehold.co/336x252/${randomHexColor(index)}/000000" alt="Placeholder image" class="tw-w-full tw-rounded tw-mb-2">
			<h3>Card Title</h3>
			<h4 class="tw-text-upper tw-my-1">$${amounts?.[index] || amounts?.[1]} to go</h4>
			<p class="tw-mt-1 tw-mb-9">${cardCopy?.[index] || cardCopy?.[1]}</p>
			<kv-button
				variant="primary"
			>
				Read more
			</kv-button>
		</div>`;
};

const defaultCarouselSlides = `
	<template #slide1>
		<img src="https://placehold.co/300x220/${randomHexColor(1)}/000000" alt="Placeholder image" class="tw-w-full">
	</template>
	<template #slide2>
		<img src="https://placehold.co/300x220/${randomHexColor(2)}/000000" alt="Placeholder image" class="tw-w-full">
	</template>
	<template #slide3>
		<img src="https://placehold.co/300x220/${randomHexColor(3)}/000000" alt="Placeholder image" class="tw-w-full">
	</template>
	<template #slide4>
		<img src="https://placehold.co/300x220/${randomHexColor(4)}/000000" alt="Placeholder image" class="tw-w-full">
	</template>
`;

export default {
	title: 'Components/KvCarousel',
	component: KvCarousel,
	args: {
		multipleSlidesVisible: false,
		emblaOptions: { loop: true },
		autoplayOptions: {},
		fadeEnabled: false,
		slidesToScroll: 'auto',
		slideMaxWidth: '',
		asideControls: false,
		isDotted: false,
		inCircle: false,
		controlsTopRight: false,
		horizontalPadding: null,
	},
	argTypes: {
		multipleSlidesVisible: { control: 'boolean' },
		emblaOptions: { control: 'object' },
		autoplayOptions: { control: 'object' },
		fadeEnabled: { control: 'boolean' },
		slidesToScroll: { control: 'select', options: ['auto', 'visible'] },
		slideMaxWidth: { control: 'text' },
		asideControls: { control: 'boolean' },
		isDotted: { control: 'boolean' },
		inCircle: { control: 'boolean' },
		controlsTopRight: { control: 'boolean' },
		horizontalPadding: { control: 'object' },
	},
	parameters: {
		docs: {
			page: KvCarouselDocsMdx,
			title: 'KvCarousel Docs',
		},
	},
};

const Template = (templateArgs, { argTypes }) => ({
	props: Object.keys(argTypes),
	components: { KvCarousel },
	setup() { return { args: { ...templateArgs } }; },
	template: `
		<kv-carousel style="max-width: 400px;" v-bind="args">
			${defaultCarouselSlides}
		</kv-carousel>
	`,
});

export const Default = Template.bind({});

export const ComponentOverview = {
	render: () => ({
		components: { KvCarousel, KvButton },
		template: `
			<div class="tw-bg-gray-50 tw-rounded-md tw-p-6 tw-grid lg:tw-grid-cols-2 tw-gap-4">
				<div>
					<p class="tw-text-small tw-mb-1">One slide at a time, with arrows</p>
					<kv-carousel aria-label="Single slide carousel">
						${defaultCarouselSlides}
					</kv-carousel>
				</div>
				<div>
					<p class="tw-text-small tw-mb-1">Dotted controls</p>
					<kv-carousel :is-dotted="true" aria-label="Dotted carousel">
						${defaultCarouselSlides}
					</kv-carousel>
				</div>
			</div>
		`,
	}),
};

export const LoopFalse = () => ({
	components: {
		KvCarousel,
	},
	template: `
		<kv-carousel style="max-width: 400px;" :embla-options="{ loop: false }">
			${defaultCarouselSlides}
		</kv-carousel>
	`,
});

export const MultipleLoanCards = () => ({
	components: {
		KvCarousel,
		KvButton,
	},
	template: `
		<kv-carousel
			:embla-options="{ loop: false }"
			:multiple-slides-visible="true"
			style="max-width: 600px;"
			class="tw-w-full"
		>
			<template #slide1>
				${generateLoanCardTemplate(1)}
			</template>
			<template #slide2>
				${generateLoanCardTemplate(2)}
			</template>
			<template #slide3>
				${generateLoanCardTemplate(3)}
			</template>
			<template #slide4>
				${generateLoanCardTemplate(4)}
			</template>
			<template #slide5>
				${generateLoanCardTemplate(5)}
			</template>
		</kv-carousel>
	`,
});

export const MultipleLoanCards2 = () => ({
	components: {
		KvCarousel,
		KvButton,
	},
	template: `
		<kv-carousel
			:embla-options="{ loop: false }"
			:multiple-slides-visible="true"
			slides-to-scroll="visible"
			style="max-width: 1072px;"
			class="tw-w-full"
		>
			<template #slide1>
				${generateLoanCardTemplate(1)}
			</template>
			<template #slide2>
				${generateLoanCardTemplate(2)}
			</template>
			<template #slide3>
				${generateLoanCardTemplate(3)}
			</template>
			<template #slide4>
				${generateLoanCardTemplate(4)}
			</template>
			<template #slide5>
				${generateLoanCardTemplate(5)}
			</template>
			<template #slide6>
				${generateLoanCardTemplate(6)}
			</template>
			<template #slide7>
				${generateLoanCardTemplate(7)}
			</template>
			<template #slide8>
				${generateLoanCardTemplate(8)}
			</template>
			<template #slide9>
				${generateLoanCardTemplate(9)}
			</template>
		</kv-carousel>
	`,
});

export const MultipleLoanCardsReInit = () => ({
	components: {
		KvCarousel,
		KvButton,
	},
	template: `
		<div data-testid="carousel-container">
			<kv-carousel
				ref="myCarouselRef"
				:multiple-slides-visible="true"
				slides-to-scroll="visible"
				style="max-width: 800px;"
			>
				<template #slide1>
					${generateLoanCardTemplate(1)}
				</template>
				<template #slide2>
					${generateLoanCardTemplate(2)}
				</template>
				<template #slide3>
					${generateLoanCardTemplate(3)}
				</template>
				<template #slide4>
					${generateLoanCardTemplate(4)}
				</template>
				<template #slide5>
					${generateLoanCardTemplate(5)}
				</template>
				<template #slide6>
					${generateLoanCardTemplate(6)}
				</template>
				<template #slide7>
					${generateLoanCardTemplate(7)}
				</template>
				<template #slide8>
					${generateLoanCardTemplate(8)}
				</template>
			</kv-carousel>
			<kv-button @click.native.prevent="removeSlide()">Remove Slide</kv-button>
			<p>Slide Count: {{ slideCount }} | Indicator Count: {{ slideIndicatorCount }} | Removed Slides: {{ removedSlides.length }}</p>
		</div>
	`,
	data() {
		return {
			removedSlides: [],
			slideCount: null,
			slideIndicatorCount: null,
		};
	},
	mounted() {
		this.$nextTick(() => {
			this.slideCount = this.$refs?.myCarouselRef?.slides?.length;
			this.slideIndicatorCount = this.$refs?.myCarouselRef?.slideIndicatorCount;
		});
	},
	methods: {
		removeSlide() {
			// Fetch slides + remove one
			const slides = this.$refs?.myCarouselRef?.embla?.slideNodes();
			const slideToRemove = slides.pop();
			this.removedSlides.push(slideToRemove);
			this.$refs?.myCarouselRef?.embla?.containerNode()?.removeChild(slideToRemove);
			// Call our component reInit method
			this.$refs?.myCarouselRef?.reInit();
			// Update values for reflection in story
			this.slideCount = this.$refs?.myCarouselRef?.slides?.length;
			this.selectedIndexCheck = this.$refs?.myCarouselRef?.currentIndex;
			this.slideIndicatorCount = this.$refs?.myCarouselRef?.slideIndicatorCount;
		},
	},
});

export const loadingLoanCardExample = () => ({
	components: {
		KvCarousel,
		KvLoadingSpinner,
		KvButton,
	},
	data() {
		return {
			loan2Loaded: false,
			loan3Loaded: false,
		};
	},
	template: `
		<kv-carousel
			:embla-options="{ loop: false }"
			:multiple-slides-visible="false"
			style="max-width: 336px;"
			@change="onCarouselSlideChange"
		>
			<template #slide1>
				${generateLoanCardTemplate(1)}
			</template>
			<template #slide2>
				<div style="width: 336px">
					<div v-if="loan2Loaded">
						Loan card goes here
					</div>
					<div v-else
						style="display: flex; align-items: center; justify-content: center; position: absolute; top: 0; bottom: 0; right: 0; left: 0;"
					>
						<kv-loading-spinner  color="black" size="small" />
					</div>
				</div>
			</template>
			<template #slide3>
				<div style="width: 336px">
					<div v-if="loan3Loaded">
						Loan card goes here
					</div>
					<div v-else
						style="display: flex; align-items: center; justify-content: center; position: absolute; top: 0; bottom: 0; right: 0; left: 0;"
					>
						<kv-loading-spinner  color="black" size="small" />
					</div>
				</div>
			</template>
		</kv-carousel>
	`,
	methods: {
		onCarouselSlideChange(slideIndex) {
			console.log(`carousel changed to slide: ${slideIndex}`);
			console.log('start fetching the next indexes loan data now');
		},
	},
});

export const ResponsiveSlides = () => ({
	components: {
		KvCarousel,
		KvButton,
	},
	template: `
		<kv-carousel
			:embla-options="{ loop: false }"
			:multiple-slides-visible="true"
			slides-to-scroll="visible"
			style="max-width: 1072px;"
			class="tw-w-full"
			slide-max-width="32.5rem"
		>
			${defaultCarouselSlides}
		</kv-carousel>
	`,
});

const horizontalPaddingSlides = [1, 2, 3, 4, 5, 6]
	.map((index) => `<template #slide${index}>${generateLoanCardTemplate(index)}</template>`)
	.join('');

const horizontalPaddingDescription = 'Padding uses the spacing scale (n x 0.5rem, like tw-px-*) per breakpoint: '
	+ '1rem below md, 2rem from md up. The first card starts inside the padding instead of at the clipped edge. '
	+ 'With loop on, the previous card shows in the padding only when the padding is wider than the gap '
	+ 'between cards.';

export const HorizontalPadding = () => ({
	components: {
		KvCarousel,
		KvButton,
	},
	template: `
		<div class="tw-flex tw-flex-col tw-gap-4" style="max-width: 1072px;">
			<div>
				<h3 class="tw-mb-2">Default (no horizontal padding)</h3>
				<kv-carousel
					:multiple-slides-visible="true"
					aria-label="Carousel without horizontal padding"
					class="tw-border tw-border-dashed tw-border-tertiary"
				>
					${horizontalPaddingSlides}
				</kv-carousel>
			</div>
			<div>
				<h3>:horizontal-padding="{ sm: 2, md: 4 }"</h3>
				<p class="tw-mb-2">${horizontalPaddingDescription}</p>
				<kv-carousel
					:multiple-slides-visible="true"
					:horizontal-padding="{ sm: 2, md: 4 }"
					aria-label="Carousel with horizontal padding"
					class="tw-border tw-border-dashed tw-border-tertiary"
				>
					${horizontalPaddingSlides}
				</kv-carousel>
			</div>
		</div>
	`,
});

const horizontalPaddingNoLoopDescription = 'With loop off, the carousel stops at both ends, so the first card '
	+ 'starts inside the left padding and, after the last next click, the last card ends inside the right padding.';

export const HorizontalPaddingNoLoop = () => ({
	components: {
		KvCarousel,
		KvButton,
	},
	template: `
		<div style="max-width: 1072px;">
			<h3>:horizontal-padding="{ sm: 2, md: 4 }" with :embla-options="{ loop: false }"</h3>
			<p class="tw-mb-2">${horizontalPaddingNoLoopDescription}</p>
			<kv-carousel
				:multiple-slides-visible="true"
				:embla-options="{ loop: false }"
				:horizontal-padding="{ sm: 2, md: 4 }"
				aria-label="Carousel with horizontal padding and no loop"
				class="tw-border tw-border-dashed tw-border-tertiary"
			>
				${horizontalPaddingSlides}
			</kv-carousel>
		</div>
	`,
});

export const CustomStartIndex = () => ({
	components: {
		KvCarousel,
		KvButton,
	},
	template: `
		<kv-carousel
			:embla-options="{ loop: false, align: 'center', startIndex: 1 }"
			:multiple-slides-visible="true"
			slides-to-scroll="visible"
			style="max-width: 1072px;"
		>
			<template #slide1>
				${generateLoanCardTemplate(1)}
			</template>
			<template #slide2>
				${generateLoanCardTemplate(2)}
			</template>
			<template #slide3>
				${generateLoanCardTemplate(3)}
			</template>
			<template #slide4>
				${generateLoanCardTemplate(4)}
			</template>
			<template #slide5>
				${generateLoanCardTemplate(5)}
			</template>
			<template #slide6>
				${generateLoanCardTemplate(6)}
			</template>
			<template #slide7>
				${generateLoanCardTemplate(7)}
			</template>
			<template #slide8>
				${generateLoanCardTemplate(8)}
			</template>
			<template #slide9>
				${generateLoanCardTemplate(9)}
			</template>
		</kv-carousel>
	`,
});

export const AsideControls = () => ({
	components: {
		KvCarousel,
		KvButton,
	},
	template: `
		<kv-carousel
			:embla-options="{ loop: false }"
			:multiple-slides-visible="true"
			:aside-controls="true"
			slides-to-scroll="visible"
			class="tw-w-full"
		>
			<template #slide1>
				${generateLoanCardTemplate(1)}
			</template>
			<template #slide2>
				${generateLoanCardTemplate(2)}
			</template>
			<template #slide3>
				${generateLoanCardTemplate(3)}
			</template>
			<template #slide4>
				${generateLoanCardTemplate(4)}
			</template>
			<template #slide5>
				${generateLoanCardTemplate(5)}
			</template>
			<template #slide6>
				${generateLoanCardTemplate(6)}
			</template>
			<template #slide7>
				${generateLoanCardTemplate(7)}
			</template>
			<template #slide8>
				${generateLoanCardTemplate(8)}
			</template>
		</kv-carousel>
	`,
});

export const Dotted = () => ({
	components: {
		KvCarousel,
	},
	template: `
		<kv-carousel
			style="max-width: 400px;"
			:is-dotted="true"
		>
			${defaultCarouselSlides}
		</kv-carousel>
	`,
});

export const ThreeDimensional = () => ({
	components: {
		KvCarousel,
	},
	template: `
		<kv-carousel
			:embla-options="{ loop: false, align: 'center' }"
			style="max-width: 600px;"
			:is-dotted="true"
			:in-circle="true"
		>
			${defaultCarouselSlides}
		</kv-carousel>
	`,
});

export const AutoPlayAutomatically = () => ({
	components: {
		KvCarousel,
	},
	template: `
		<kv-carousel
			style="max-width: 400px;"
			:embla-options="{ loop: false }"
			:autoplay-options="{ playOnInit: true, delay: 3000 }"
		>
			${defaultCarouselSlides}
		</kv-carousel>
	`,
});

export const AutoPlayButton = () => ({
	components: {
		KvCarousel,
	},
	data: () => ({
		isAutoplaying: false,
	}),
	mounted() {
		watch(() => this.$refs?.sampleCarousel?.isAutoplaying, (newValue) => {
			this.isAutoplaying = newValue;
		});
	},
	template: `
		<div>
			<kv-carousel
				ref="sampleCarousel"
				style="max-width: 400px;"
				:embla-options="{ loop: false }"
				:autoplay-options="{ playOnInit: true, delay: 3000 }"
			>
				${defaultCarouselSlides}
			</kv-carousel>
			<a href="#" @click.native.prevent="$refs.sampleCarousel.toggleAutoPlay()">Toggle AutoPlay</a>
			<br/>
			<p>AutoPlay is: {{ isAutoplaying ? 'ON' : 'OFF' }}</p>
		</div>
	`,
});

export const Fade = () => ({
	components: {
		KvCarousel,
	},
	template: `
		<div>
			<kv-carousel
				ref="sampleCarousel"
				style="max-width: 400px;"
				:embla-options="{ loop: false }"
				:fade-enabled="true"
			>
				${defaultCarouselSlides}
			</kv-carousel>
		</div>
	`,
});

export const ControlsTopRight = () => ({
	components: {
		KvCarousel,
	},
	template: `
		<KvCarousel
			controls-top-right
			style="max-width: 400px; flex: auto; !justify-content: flex-end;"
		>
			${defaultCarouselSlides}
		</KvCarousel>
	`,
});
