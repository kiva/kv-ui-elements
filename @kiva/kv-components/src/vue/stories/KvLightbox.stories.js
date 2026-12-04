import { mdiLightningBolt } from '@mdi/js';
import KvLightbox from '../KvLightbox.vue';
import KvMaterialIcon from '../KvMaterialIcon.vue';
import KvButton from '../KvButton.vue';
import KvToast from '../KvToast.vue';
import KvTextLink from '../KvTextLink.vue';
import KvLightboxDocsMdx from './KvLightboxDocs.mdx';

export default {
	title: 'Components/KvLightbox',
	component: KvLightbox,
	parameters: {
		layout: 'fullscreen',
		docs: {
			page: KvLightboxDocsMdx,
			title: 'KvLightbox Docs',
			// one iframe per story, so an open lightbox can't cover the docs page or lock its scroll
			story: {
				inline: false,
				height: '600px',
			},
		},
	},
	argTypes: {
		variant: {
			control: 'select',
			options: ['lightbox', 'alert'],
		},
		blurBackground: {
			control: 'boolean',
		},
		preventBackgroundClose: {
			control: 'boolean',
		},
		closeButtonShowDelay: {
			control: 'number',
		},
	},
	args: {
		visible: true,
		title: '',
		subtitle: '',
		variant: 'lightbox',
		preventClose: false,
		blurBackground: false,
		preventBackgroundClose: false,
		closeButtonShowDelay: 0,
	},
};

const DefaultTemplate = (args, { argTypes }) => ({
	props: Object.keys(argTypes),
	components: { KvLightbox, KvButton },
	setup() { return { args }; },
	template: `
		<div>
			<kv-button @click="isLightboxVisible = true;">Show {{variant}}</kv-button>
			<p>The lightbox is visible: {{isLightboxVisible}}</p>

			<kv-lightbox
				:visible="isLightboxVisible"
				:title="args.title"
				:subtitle="args.subtitle"
				:variant="args.variant"
				:prevent-close="args.preventClose"
				:blur-background="args.blurBackground"
				:prevent-background-close="args.preventBackgroundClose"
				:close-button-show-delay="args.closeButtonShowDelay"
				@lightbox-closed="isLightboxVisible = false"
			>
				<p class="tw-mb-2">Lorem ipsum aliquip labore commodo anim elit amet cupidatat do ex ipsum. Consectetur excepteur ea anim velit reprehenderit qui aliquip ullamco aliquip irure dolor ex. Occaecat excepteur enim eu incididunt ut consectetur aliqua magna et. Reprehenderit duis ex excepteur sit et cupidatat cillum cillum adipisicing ut adipisicing minim ad.</p>
				<p class="tw-font-serif">Et id excepteur cillum quis. Culpa dolore eiusmod ex officia ea deserunt. Aliquip velit deserunt Lorem nisi mollit aliquip esse quis. Lorem aliquip ex id reprehenderit irure cillum elit aliqua laboris fugiat aliquip irure. Nostrud irure est anim qui eu in eu quis cupidatat. Fugiat officia aliqua laborum in incididunt tempor anim ex velit qui magna. Cillum minim commodo pariatur ex cillum sit.</p>
				<template #controls>
					<kv-button variant="secondary" @click="isLightboxVisible = false" ref="dontDoItRef">Don't do it!</kv-button>
					<kv-button @click="isLightboxVisible = false" ref="doItRef">Do it!</kv-button>
				</template>
			</kv-lightbox>
		</div>
	`,
	data() {
		return {
			isLightboxVisible: args.visible,
		};
	},
});

const VeryShortTemplate = (args, { argTypes }) => ({
	props: Object.keys(argTypes),
	components: { KvLightbox, KvButton },
	setup() { return { args }; },
	template: `
		<div>
			<kv-button @click="isLightboxVisible = true;">Show {{variant}}</kv-button>
			<p>The lightbox is visible: {{isLightboxVisible}}</p>

			<kv-lightbox
				:visible="isLightboxVisible"
				:title="args.title"
				:variant="args.variant"
				:prevent-close="args.preventClose"
				:blur-background="args.blurBackground"
				@lightbox-closed="isLightboxVisible = false"
			>
				<p class="tw-mb-2">The lightbox content is very short.</p>
				<template #controls>
					<kv-button variant="secondary" @click="isLightboxVisible = false" ref="dontDoItRef">Don't do it!</kv-button>
					<kv-button @click="isLightboxVisible = false" ref="doItRef">Do it!</kv-button>
				</template>
			</kv-lightbox>
		</div>
	`,
	data() {
		return {
			isLightboxVisible: args.visible,
		};
	},
});

const VeryLongTemplate = (args, { argTypes }) => ({
	props: Object.keys(argTypes),
	components: { KvLightbox, KvButton },
	setup() { return { args }; },
	template: `
		<div>
			<kv-button @click="isLightboxVisible = true;">Show {{variant}}</kv-button>
			<p>The lightbox is visible: {{isLightboxVisible}}</p>

			<kv-lightbox
				:visible="isLightboxVisible"
				:title="args.title"
				:variant="args.variant"
				:prevent-close="args.preventClose"
				:blur-background="args.blurBackground"
				@lightbox-closed="isLightboxVisible = false"
			>
				<p class="tw-mb-2">Lorem ipsum dolor sit amet consectetur adipisicing elit. Exercitationem voluptatum quod illum minima alias quae non architecto ipsum sunt repudiandae eius ipsa commodi adipisci nam, magni praesentium error, deleniti impedit!
				Qui sint repudiandae incidunt odit distinctio neque repellendus, soluta culpa. Vero rem, odit laudantium autem quis facilis ratione omnis aut voluptas, velit vitae adipisci? Magni iure animi doloribus illum soluta.
				Enim aspernatur non accusantium aut minima, quos maxime? Perferendis suscipit enim laborum, recusandae fugit praesentium fugiat animi cumque voluptatum voluptate labore dolore quaerat libero esse quasi magnam tempore id autem.
				Nisi voluptas architecto dolores aut perspiciatis itaque, est reprehenderit tempora. Animi dicta laudantium repudiandae facere atque omnis voluptatem, incidunt ipsum, accusantium minima aspernatur modi soluta molestiae neque quam doloremque nemo.
				Neque delectus quidem sapiente facere consequuntur maiores molestiae vel! Quidem, veniam. Libero labore voluptatibus id corporis molestias cumque magnam maiores praesentium laborum? Voluptate, porro eum. Recusandae earum rerum quis quos.
				Cupiditate ea quas non ut adipisci illum dolorem eligendi sequi quod, doloribus suscipit assumenda ullam aliquid ad repudiandae dignissimos optio, possimus molestiae voluptate vel! Esse fuga praesentium maxime animi nihil.
				Sint, est? Maiores commodi adipisci minus itaque nisi dolorum, velit fugiat est quia saepe ipsum quo nobis mollitia repellendus facilis, quos hic facere! Tenetur sint corporis dignissimos molestias saepe ipsa?
				Excepturi, praesentium quisquam veritatis quaerat eligendi explicabo vitae sit minima recusandae. Dolorum molestiae, vero nulla eum sunt exercitationem dolore ipsum quos ea doloribus reprehenderit aliquam quibusdam vel veniam ex quis.
				Corporis, neque cum pariatur saepe inventore sunt, maiores sed deserunt beatae quasi non sint vitae error incidunt odio nam amet quisquam! Mollitia, suscipit earum. Molestiae nesciunt fugit ea cupiditate rerum?
				Placeat, atque sit unde sunt fugit reprehenderit tenetur provident similique odio accusamus, suscipit quod doloribus aliquam animi quia quae laboriosam natus aspernatur repellendus tempore itaque expedita! Optio adipisci amet excepturi!</p>
				<template #controls>
					<kv-button variant="secondary" @click="isLightboxVisible = false" ref="dontDoItRef">Don't do it!</kv-button>
					<kv-button @click="isLightboxVisible = false" ref="doItRef">Do it!</kv-button>
				</template>
			</kv-lightbox>
		</div>
	`,
	data() {
		return {
			isLightboxVisible: args.visible,
		};
	},
});

const AlertTemplate = (args, { argTypes }) => ({
	props: Object.keys(argTypes),
	components: { KvLightbox, KvButton },
	setup() { return { args }; },
	template: `
		<div>
			<kv-button variant="danger" @click="isLightboxVisible = true;">Show {{variant}}</kv-button>
			<p>The lightbox is visible: {{isLightboxVisible}}</p>

			<kv-lightbox
				:visible="isLightboxVisible"
				:title="args.title"
				:variant="args.variant"
				:prevent-close="args.preventClose"
				:blur-background="args.blurBackground"
				@lightbox-closed="isLightboxVisible = false"
			>
				<p>The credit card will be removed from our data base and will no longer be used for subscriptions or auto-deposit.</p>
				<template #controls>
					<kv-button variant="ghost" @click="isLightboxVisible = false" ref="dontDoItRef">Cancel</kv-button>
					<kv-button variant="danger" @click="isLightboxVisible = false" ref="doItRef">Delete</kv-button>
				</template>
			</kv-lightbox>
		</div>
	`,
	data() {
		return {
			isLightboxVisible: args.visible,
		};
	},
});

const PatternTemplate = (slotMarkup) => (args, { argTypes }) => ({
	props: Object.keys(argTypes),
	components: { KvLightbox, KvButton, KvTextLink },
	setup() { return { args }; },
	template: `
		<div>
			<kv-button @click="isLightboxVisible = true;">Show lightbox</kv-button>
			<kv-lightbox
				:visible="isLightboxVisible"
				:title="args.title"
				:subtitle="args.subtitle"
				@lightbox-closed="isLightboxVisible = false"
			>
				${slotMarkup.hero || ''}
				<p>Lorem ipsum aliquip labore commodo anim elit amet cupidatat do ex ipsum. Consectetur excepteur ea anim velit reprehenderit qui aliquip ullamco aliquip irure dolor ex.</p>
				${slotMarkup.link || ''}
				<template #controls>
					<kv-button variant="secondary" @click="isLightboxVisible = false">Cancel</kv-button>
					<kv-button @click="isLightboxVisible = false">Continue</kv-button>
				</template>
			</kv-lightbox>
		</div>
	`,
	data() {
		return {
			isLightboxVisible: args.visible,
		};
	},
});

export const Lightbox = DefaultTemplate.bind({});
Lightbox.args = {
	title: 'Lightbox Title',
};

export const ShortContentLightbox = VeryShortTemplate.bind({});
ShortContentLightbox.args = {
	title: 'Short Lightbox Title',
};

export const LongContentLightbox = VeryLongTemplate.bind({});
LongContentLightbox.args = {
	title: 'Long Lightbox Title',
};

export const WithSubtitle = DefaultTemplate.bind({});
WithSubtitle.args = {
	title: 'Lightbox Title',
	subtitle: 'Supporting text that adds context in one to three sentences.',
};

export const WithFooterLink = PatternTemplate({
	link: '<template #controls-link><kv-text-link href="https://www.kiva.org/about/how">Learn more about how Kiva works</kv-text-link></template>',
}).bind({});
WithFooterLink.args = {
	title: 'Lightbox Title',
};

export const HeroImage = PatternTemplate({
	hero: '<template #hero><div class="tw-bg-secondary" style="height: 200px;" role="img" aria-label="Hero image placeholder"></div></template>',
}).bind({});
HeroImage.args = {
	title: 'Lightbox Title',
	subtitle: 'The hero keeps its own size; the close button sits on its corner.',
};

export const Alert = AlertTemplate.bind({});
Alert.args = {
	title: 'Delete credit card?',
	variant: 'alert',
};

export const PreventClose = DefaultTemplate.bind({});
PreventClose.args = {
	title: 'Prevent Close',
	preventClose: true,
};

export const PreventBackgroundClose = DefaultTemplate.bind({});
PreventBackgroundClose.args = {
	title: 'Prevent Background Close',
	preventBackgroundClose: true,
};

export const CloseButtonShowDelay = DefaultTemplate.bind({});
CloseButtonShowDelay.args = {
	title: 'Close Button Show Delay',
	preventBackgroundClose: true,
	closeButtonShowDelay: 3500,
};

export const BlurBackground = DefaultTemplate.bind({});
BlurBackground.args = {
	title: 'Blur Background Example',
	blurBackground: true,
};

export const CustomHeader = (args, { argTypes }) => ({
	props: Object.keys(argTypes),
	components: { KvLightbox, KvButton, KvMaterialIcon },
	setup() { return { args }; },
	template: `
		<div>
			<kv-button @click="isLightboxVisible = true;">Show {{variant}}</kv-button>
			<p>The lightbox is visible: {{isLightboxVisible}}</p>

			<kv-lightbox
				:visible="isLightboxVisible"
				title="Make sure you put a title here for screenreaders"
				:blur-background="args.blurBackground"
				@lightbox-closed="isLightboxVisible = false"
			>
				<template #header>
					<h2 class="tw-text-h2">Special typography title here</h2>
					<div class="tw-flex tw-items-center tw-mt-1">
						<kv-material-icon
							class="tw-h-2"
							:icon="mdiLightningBolt"
						/>
						<p class="tw-text-upper">Special subhead text</p>
					</div>
				</template>
				<p>Lorem ipsum aliquip labore commodo anim elit amet cupidatat do ex ipsum. Consectetur excepteur ea anim velit reprehenderit qui aliquip ullamco aliquip irure dolor ex. Occaecat excepteur enim eu incididunt ut consectetur aliqua magna et. Reprehenderit duis ex excepteur sit et cupidatat cillum cillum adipisicing ut adipisicing minim ad.</p>
				<p>Et id excepteur cillum quis. Culpa dolore eiusmod ex officia ea deserunt. Aliquip velit deserunt Lorem nisi mollit aliquip esse quis. Lorem aliquip ex id reprehenderit irure cillum elit aliqua laboris fugiat aliquip irure. Nostrud irure est anim qui eu in eu quis cupidatat. Fugiat officia aliqua laborum in incididunt tempor anim ex velit qui magna. Cillum minim commodo pariatur ex cillum sit.</p>
				<template #controls>
					<kv-button variant="danger" @click="isLightboxVisible = false" ref="dontDoItRef">Don't do it!</kv-button>
					<kv-button variant="secondary" @click="isLightboxVisible = false" ref="doItRef">Do it!</kv-button>
				</template>
			</kv-lightbox>
		</div>
	`,
	data() {
		return {
			isLightboxVisible: args.visible,
			mdiLightningBolt,
		};
	},
});

const InformationalTemplate = (args, { argTypes }) => ({
	props: Object.keys(argTypes),
	components: { KvLightbox, KvButton },
	setup() { return { args }; },
	template: `
		<div>
			<kv-button @click="isLightboxVisible = true;">Show {{variant}}</kv-button>
			<p>The lightbox is visible: {{isLightboxVisible}}</p>

			<kv-lightbox
				:visible="isLightboxVisible"
				:title="args.title"
				:variant="args.variant"
				:prevent-close="args.preventClose"
				:blur-background="args.blurBackground"
				@lightbox-closed="isLightboxVisible = false"
			>
				<p>Lorem ipsum aliquip labore commodo anim elit amet cupidatat do ex ipsum. Consectetur excepteur ea anim velit reprehenderit qui aliquip ullamco aliquip irure dolor ex. Occaecat excepteur enim eu incididunt ut consectetur aliqua magna et. Reprehenderit duis ex excepteur sit et cupidatat cillum cillum adipisicing ut adipisicing minim ad.</p>
				<p>Et id excepteur cillum quis. Culpa dolore eiusmod ex officia ea deserunt. Aliquip velit deserunt Lorem nisi mollit aliquip esse quis. Lorem aliquip ex id reprehenderit irure cillum elit aliqua laboris fugiat aliquip irure. Nostrud irure est anim qui eu in eu quis cupidatat. Fugiat officia aliqua laborum in incididunt tempor anim ex velit qui magna. Cillum minim commodo pariatur ex cillum sit.</p>
			</kv-lightbox>
		</div>
	`,
	data() {
		return {
			isLightboxVisible: args.visible,
		};
	},
});

export const Informational = InformationalTemplate.bind({});
Informational.args = {
	title: 'Lightbox Title',
};

const ToastInLightboxTemplate = (args, {
	argTypes,
}) => ({
	props: Object.keys(argTypes),
	setup() { return { args }; },
	components: {
		KvToast,
		KvButton,
		KvLightbox,
	},
	template: `
		<div>
			<kv-button @click="isLightboxVisible = true;">Show lightbox</kv-button>

			<kv-lightbox
				:visible="isLightboxVisible"
				title="Toast in Lightbox"
				:blur-background="args.blurBackground"
				@lightbox-closed="isLightboxVisible = false"
			>
				<p>Click the button below to show a toast.</p>
				<template #controls>
					<kv-button @click="showToast(message, type, persist)">Show Toast</kv-button>
				</template>
			</kv-lightbox>

			<!-- div below is a kludge for storybook docs -->
			<div class="tw-fixed tw-z-toast tw-inset-0 tw-pointer-events-none">
				<div class="tw-fixed tw-left-0 tw-right-0 tw-top-2 tw-pointer-events-auto">
					<kv-toast ref="toastRef" @close="onClose" />
				</div>
			</div>
		</div>
	`,
	data() {
		return {
			isLightboxVisible: false,
		};
	},
	methods: {
		showToast(messageInput, type, persistInput) {
			this.$refs.toastRef.show(messageInput, type, persistInput);
		},
		onClose() {
		},
	},
});
export const toastInLightbox = ToastInLightboxTemplate.bind({});
toastInLightbox.args = { type: 'confirmation', message: 'This is a toast in a lightbox.' };
