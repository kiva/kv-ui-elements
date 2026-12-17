import { render } from '@testing-library/vue';
import KvToast from '#components/KvToast.vue';

describe('KvToast', () => {
	it('shows the icon passed in the toastIcon slot', async () => {
		const TestComponent = {
			template: `<KvToast ref="toast">
				<template #toastIcon><span data-testid="custom-icon"></span></template>
			</KvToast>`,
			components: { KvToast },
			mounted() {
				this.$refs.toast.show('Test message', 'confirmation', true);
			},
		};
		const { findByTestId } = render(TestComponent);

		expect(await findByTestId('custom-icon')).toBeDefined();
	});

	it.each([
		['confirmation', 'tw-bg-secondary'],
		['warning', 'tw-bg-marigold-1'],
		['error', 'tw-bg-desert-rose-1'],
	])('uses the %s body color', async (type, bodyClass) => {
		const TestComponent = {
			template: '<KvToast ref="toast" />',
			components: { KvToast },
			mounted() {
				this.$refs.toast.show('Test message', type, true);
			},
		};
		const { findByText } = render(TestComponent);
		const messageEl = await findByText('Test message');

		expect(messageEl.closest('.tw-rounded').classList).toContain(bodyClass);
	});
});
