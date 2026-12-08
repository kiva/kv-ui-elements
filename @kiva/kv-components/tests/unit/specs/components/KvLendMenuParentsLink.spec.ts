import { render } from '@testing-library/vue';
import KvLendMegaMenu from '#components/KvWwwHeader/LendMenu/KvLendMegaMenu.vue';
import KvLendListMenu from '#components/KvWwwHeader/LendMenu/KvLendListMenu.vue';
import { PARENTS_LINK } from '#utils/headerNavLinks';

// Stubs ResizeObserver, which jsdom lacks and KvTabs uses.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).ResizeObserver = jest.fn().mockImplementation(() => ({
	observe: jest.fn(),
	unobserve: jest.fn(),
	disconnect: jest.fn(),
}));

// Captures kv-track-event bindings so tracking can be asserted.
function renderMenu(component: unknown, props: Record<string, unknown> = {}) {
	const bindings = new Map<Element, unknown>();
	const utils = render(component as never, {
		props,
		global: {
			directives: {
				'kv-track-event': { mounted: (el: Element, binding: { value: unknown }) => bindings.set(el, binding.value) },
			},
		},
	});
	return { bindings, ...utils };
}

describe.each([
	['KvLendMegaMenu', KvLendMegaMenu],
	['KvLendListMenu', KvLendListMenu],
])('%s parents link', (_name, component) => {
	it('renders the parents link after Lend monthly in the action style with an arrow', () => {
		const { getByText } = renderMenu(component, { showMGUpsellLink: true, showParentsLink: true });
		const label = getByText('Explore Kiva with kids');
		const link = label.closest('a');
		expect(link.getAttribute('href')).toBe('/parents');
		const lendMonthly = getByText('Lend monthly').closest('a');
		// eslint-disable-next-line no-bitwise
		expect(lendMonthly.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(label.closest('span').classList).toContain('tw-text-action');
		expect(link.querySelector('svg')).not.toBeNull();
	});

	it('renders the parents link without Lend monthly', () => {
		const { getByText, queryByText } = renderMenu(component, { showParentsLink: true });
		expect(getByText('Explore Kiva with kids')).toBeTruthy();
		expect(queryByText('Lend monthly')).toBeNull();
	});

	it('tracks clicks with the parents link track values', () => {
		const { getByText, bindings } = renderMenu(component, { showParentsLink: true });
		expect(bindings.get(getByText('Explore Kiva with kids').closest('a'))).toEqual(PARENTS_LINK.track);
	});

	it('renders nothing when the flag is off', () => {
		const { queryByText } = renderMenu(component, { showMGUpsellLink: true });
		expect(queryByText('Explore Kiva with kids')).toBeNull();
	});

	it('renders the top links group, spacing included, only when it has a link', () => {
		const { queryByTestId, unmount } = renderMenu(component);
		expect(queryByTestId('lend-menu-top-links')).toBeNull();
		unmount();
		const monthlyOnly = renderMenu(component, { showMGUpsellLink: true });
		expect(monthlyOnly.getByTestId('lend-menu-top-links').querySelectorAll('a')).toHaveLength(1);
		monthlyOnly.unmount();
		const parentsOnly = renderMenu(component, { showParentsLink: true });
		expect(parentsOnly.getByTestId('lend-menu-top-links').classList).toContain('tw-mb-2');
	});

	it('keeps the spacing below the group, not on Lend monthly, so it holds with either link', () => {
		const { getByTestId, getByText } = renderMenu(component, { showMGUpsellLink: true, showParentsLink: true });
		expect(getByTestId('lend-menu-top-links').classList).toContain('tw-mb-2');
		expect(getByText('Lend monthly').classList).not.toContain('tw-mb-2');
		expect(getByText('Lend monthly').classList).not.toContain('tw-border-b');
	});
});

describe('KvLendListMenu top links border', () => {
	it('draws the divider under the whole group', () => {
		const { getByTestId } = renderMenu(KvLendListMenu, { showMGUpsellLink: true, showParentsLink: true });
		expect(getByTestId('lend-menu-top-links').classList).toContain('tw-border-b');
	});

	it('spaces the parents link the same as Lend monthly', () => {
		const { getByText } = renderMenu(KvLendListMenu, { showMGUpsellLink: true, showParentsLink: true });
		expect(getByText('Explore Kiva with kids').classList).toContain('tw-py-2');
		expect(getByText('Lend monthly').classList).toContain('tw-py-2');
	});
});
