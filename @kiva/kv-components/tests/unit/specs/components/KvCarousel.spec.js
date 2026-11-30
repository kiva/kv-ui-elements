import { nextTick } from 'vue';
import { render } from '@testing-library/vue';
import EmblaCarousel from 'embla-carousel';
import KvCarousel from '#components/KvCarousel.vue';

// embla drops loop on its own when there are too few slides to wrap
let mockEngineLoop = true;

// jsdom has no layout, so stub embla
jest.mock('embla-carousel', () => jest.fn(() => ({
	internalEngine: jest.fn(() => ({ options: { loop: mockEngineLoop } })),
	on: jest.fn(),
	off: jest.fn(),
	plugins: jest.fn(() => ({})),
	reInit: jest.fn(),
	scrollSnapList: jest.fn(() => [0, 1]),
	scrollTo: jest.fn(),
	selectedScrollSnap: jest.fn(() => 0),
	slideNodes: jest.fn(() => []),
	slidesInView: jest.fn(() => []),
	canScrollNext: jest.fn(() => true),
	canScrollPrev: jest.fn(() => true),
	destroy: jest.fn(),
})));

const renderCarousel = (props = {}) => {
	const utils = render(KvCarousel, {
		props,
		slots: {
			slide1: '<div>Slide one</div>',
			slide2: '<div>Slide two</div>',
		},
	});
	return { ...utils, root: utils.getByRole('region', { name: 'carousel' }) };
};

const paddingVars = (root) => ['sm', 'md', 'lg', 'xl']
	.map((bp) => root.style.getPropertyValue(`--kv-carousel-px-${bp}`));

describe('KvCarousel', () => {
	describe('horizontalPadding', () => {
		it('applies a spacing-scale number at every breakpoint (n x 0.5rem)', () => {
			const { root } = renderCarousel({ horizontalPadding: 2 });

			expect(root.classList).toContain('kv-carousel--padded');
			expect(paddingVars(root)).toEqual(['1rem', '1rem', '1rem', '1rem']);
		});

		it('carries each breakpoint value up to the next breakpoint that sets one', () => {
			const { root } = renderCarousel({ horizontalPadding: { sm: 2, md: 4 } });

			expect(paddingVars(root)).toEqual(['1rem', '2rem', '2rem', '2rem']);
		});

		it('uses no padding below the first breakpoint given', () => {
			const { root } = renderCarousel({ horizontalPadding: { lg: 1.5 } });

			expect(paddingVars(root)).toEqual(['0rem', '0rem', '0.75rem', '0.75rem']);
		});

		it('ignores values that are not non-negative numbers', () => {
			const { root } = renderCarousel({
				horizontalPadding: {
					sm: -1, md: '4', lg: Number.NaN, xl: 3,
				},
			});

			expect(paddingVars(root)).toEqual(['0rem', '0rem', '0rem', '1.5rem']);
		});

		it.each([
			['by default', undefined],
			['when null', null],
			['when an empty object', {}],
			['when no breakpoint has a valid value', { md: -2 }],
		])('adds no padding %s', (_label, horizontalPadding) => {
			const { root } = renderCarousel({ horizontalPadding });

			expect(root.classList).not.toContain('kv-carousel--padded');
			expect(root.getAttribute('style') ?? '').not.toContain('--kv-carousel-px');
		});

		it('pins the left aside overlay to the left edge so padding does not shift it', () => {
			const { getAllByText } = renderCarousel({ asideControls: true, horizontalPadding: 4 });
			const asidePrevButton = getAllByText('Show previous slide').at(-1).closest('button');

			expect(asidePrevButton.parentElement.classList).toContain('tw-left-0');
		});
	});

	describe('embla options', () => {
		it('builds embla with the carousel defaults, overridden by emblaOptions', () => {
			renderCarousel({ emblaOptions: { loop: false, align: 'center' } });

			expect(EmblaCarousel).toHaveBeenLastCalledWith(
				expect.any(HTMLElement),
				expect.objectContaining({ loop: false, align: 'center', containScroll: 'trimSnaps' }),
				expect.any(Array),
			);
		});
	});

	describe('loop seam gap', () => {
		it('gives the last slide a right margin equal to the slide gap when loop is on (default)', () => {
			const { getAllByRole } = renderCarousel();
			const slides = getAllByRole('group');

			expect(slides.at(-1).classList).toContain('tw-mr-4');
			expect(slides[0].classList).not.toContain('tw-mr-4');
		});

		it('drops the right margin and re-measures when embla falls back to no loop', async () => {
			mockEngineLoop = false;
			const { getAllByRole } = renderCarousel();
			await nextTick();
			await nextTick();
			mockEngineLoop = true;

			expect(getAllByRole('group').at(-1).classList).not.toContain('tw-mr-4');
			expect(EmblaCarousel.mock.results.at(-1).value.reInit).toHaveBeenCalled();
		});

		it('adds no right margin to the last slide when loop is off', () => {
			const { getAllByRole } = renderCarousel({ emblaOptions: { loop: false } });

			expect(getAllByRole('group').at(-1).classList).not.toContain('tw-mr-4');
		});
	});
});
