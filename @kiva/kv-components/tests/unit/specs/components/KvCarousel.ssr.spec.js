/**
 * @jest-environment node
 */
import { createSSRApp, h } from 'vue';
import { renderToString } from '@vue/server-renderer'; // eslint-disable-line import/no-extraneous-dependencies
import KvCarousel from '#components/KvCarousel.vue';

describe('KvCarousel server markup', () => {
	it('carries the horizontal padding, so the first slide does not jump inward on hydration', async () => {
		const app = createSSRApp({
			render: () => h(KvCarousel, { horizontalPadding: { sm: 2, md: 4 } }, {
				slide1: () => h('div', 'Slide one'),
			}),
		});
		const html = await renderToString(app);

		expect(html).toContain('kv-carousel--padded');
		expect(html).toContain('--kv-carousel-px-sm:1rem');
		expect(html).toContain('--kv-carousel-px-md:2rem');
	});
});
