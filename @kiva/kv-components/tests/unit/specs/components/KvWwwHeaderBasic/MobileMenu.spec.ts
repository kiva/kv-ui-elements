import { render, fireEvent } from '@testing-library/vue';
import MobileMenu from '#components/KvWwwHeaderBasic/MobileMenu.vue';

const global = { provide: { $kvTrackEvent: () => {} } };

describe('MobileMenu', () => {
	it('renders Partner with us, Support Kiva and Borrow links', () => {
		// Exact text: the reused AboutMenu also contains a "Partner with us" link, so /partner/i is ambiguous.
		const { getByText } = render(MobileMenu, { global });
		expect(getByText('Partner with us').getAttribute('href')).toBe('/about/partner-with-us');
		expect(getByText('Support Kiva').getAttribute('href')).toBe('/donate/supportus');
		expect(getByText('Borrow').getAttribute('href')).toBe('/borrow');
	});

	it('emits closing-menu when a mobile nav link is clicked', async () => {
		const { emitted, getByText } = render(MobileMenu, { global });
		await fireEvent.click(getByText('Borrow'));
		expect(emitted()['closing-menu']).toBeTruthy();
	});

	describe('parents link', () => {
		it('renders between Major gifts and Borrow', () => {
			const { getByRole } = render(MobileMenu, {
				props: { showMajorGiftsExp: true, showParentsLink: true }, global,
			});
			const labels = Array.from(getByRole('navigation', { name: 'Mobile menu' }).querySelectorAll('a'))
				.map((a) => a.textContent.replace('New!', '').trim());
			expect(labels.slice(-3)).toEqual(['Major gifts', 'Explore Kiva with kids', 'Borrow']);
			expect(getByRole('link', { name: /Explore Kiva with kids/ }).getAttribute('href')).toBe('/parents');
		});

		it('shows a green "New!" badge with an icon', () => {
			const { getByTestId } = render(MobileMenu, { props: { showParentsLink: true }, global });
			const badge = getByTestId('header-parents-badge');
			expect(badge.textContent.trim()).toBe('New!');
			expect(badge.classList).toContain('tw-bg-action');
			expect(badge.classList).toContain('tw-text-white');
			expect(badge.querySelector('svg')).not.toBeNull();
		});

		it('renders nothing when the flag is off', () => {
			const { queryByText } = render(MobileMenu, { global });
			expect(queryByText('Explore Kiva with kids')).toBeNull();
		});

		it('tracks the click once and closes the menu', async () => {
			const track = jest.fn();
			const { getByRole, emitted } = render(MobileMenu, {
				props: { showParentsLink: true },
				global: { provide: { $kvTrackEvent: track } },
			});
			await fireEvent.click(getByRole('link', { name: /Explore Kiva with kids/ }));
			expect(track).toHaveBeenCalledTimes(1);
			expect(track).toHaveBeenCalledWith('TopNav', 'click-Explore-Kiva-with-kids');
			expect(emitted()['closing-menu']).toBeTruthy();
		});
	});

	it('tracks an event when the About expandable is opened (but not when collapsed again)', async () => {
		const track = jest.fn();
		const { getByRole } = render(MobileMenu, { global: { provide: { $kvTrackEvent: track } } });
		const aboutToggle = getByRole('button', { name: 'About' });
		await fireEvent.click(aboutToggle); // expand
		expect(track).toHaveBeenCalledWith('TopNav', 'hover-About-menu', 'About');
		await fireEvent.click(aboutToggle); // collapse — no second event
		expect(track).toHaveBeenCalledTimes(1);
	});
});
