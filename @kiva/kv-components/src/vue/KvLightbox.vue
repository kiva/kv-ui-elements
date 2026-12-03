<template>
	<transition
		enter-active-class="tw-transition-opacity tw-duration-300"
		leave-active-class="tw-transition-opacity tw-duration-300"
		enter-class="tw-opacity-0"
		enter-to-class="tw-opacity-full"
		leave-class="tw-opacity-full"
		leave-to-class="tw-opacity-0"
	>
		<!-- the screen -->
		<div
			v-show="visible"
			class="
				tw-z-modal
				tw-fixed
				tw-inset-0
				tw-bg-black
				tw-bg-opacity-[75%]
			"
			@click.stop.prevent="onScreenClick"
		>
			<div>
				<!-- optional blurred layer -->
				<div
					v-if="blurBackground"
					class="
						tw-fixed
						tw-inset-0
						tw-w-full
						tw-h-full
						tw-backdrop-blur-sm
					"
					@click.stop.prevent="onScreenClick"
				></div>
				<div
					class="
						tw-flex
						tw-absolute
						tw-inset-0
						md:tw-px-2
					"
				>
					<!-- the lightbox itself -->
					<div
						ref="kvLightbox"
						tabindex="-1"
						data-test="kv-lightbox"
						class="
							tw-relative
							tw-bg-primary
							tw-flex tw-flex-col
							tw-mx-auto md:tw-my-auto
							tw-w-full md:tw-w-auto
							tw-mt-auto
							tw-min-h-half-screen md:tw-min-h-0
							tw-rounded-t md:tw-rounded
						"
						style="max-width: 55.55rem; max-height: 90%"
						aria-modal="true"
						:aria-label="title ? title : null"
						:aria-describedby="variant === 'alert' ? 'kvLightboxBody' : null"
						:role="role"
						@click.stop
					>
						<!-- hero image -->
						<div
							v-if="$slots.hero"
							class="tw-flex-shrink-0 tw-rounded-t tw-overflow-hidden"
						>
							<!-- @slot hero -->
							<slot name="hero"></slot>
						</div>

						<!-- header -->
						<div
							class="
								tw-z-1
								tw-transition-shadow
								tw-flex tw-items-start
								tw-px-2.5 tw-pt-2.5 tw-pb-2
								md:tw-px-3 md:tw-pt-3
								lg:tw-px-4 lg:tw-pt-4
							"
							:class="{ 'tw-shadow-lg': isScrolledFromTop }"
						>
							<div class="tw-flex-grow">
								<!-- @slot header -->
								<slot name="header">
									<h2 class="tw-flex-1 tw-text-headline-two">
										{{ title }}
									</h2>
									<p
										v-if="subtitle"
										class="tw-mt-0.5 tw-text-base tw-text-secondary"
									>
										{{ subtitle }}
									</p>
								</slot>
							</div>
							<button
								v-if="!preventClose"
								class="
									tw-grid tw-content-center tw-justify-center
									tw-w-6 tw-h-6
									hover:tw-text-action-highlight
								"
								:class="[closeButtonPositionClasses(), closeButtonClasses]"
								@click.stop="hide('close-x')"
							>
								<kv-material-icon
									class="tw-w-3 tw-h-3"
									:icon="mdiClose"
								/>
								<span class="tw-sr-only">Close</span>
							</button>
						</div>

						<!-- body -->
						<div
							id="kvLightboxBody"
							ref="kvLightboxBody"
							class="
								tw-flex-1
								tw-px-2.5 md:tw-px-3 lg:tw-px-4
								tw-pb-2
								tw-overflow-auto
							"
							@scroll="updateScrollShadows"
						>
							<!-- @slot default -->
							<slot></slot>
						</div>

						<!-- footer: optional link + controls -->
						<div
							v-if="$slots.controls || $slots['controls-link']"
							class="
								tw-z-1
								tw-transition-shadow
								tw-flex-shrink-0
								tw-flex tw-flex-col tw-gap-2
								md:tw-flex-row md:tw-items-center
								tw-pt-1 tw-px-2.5 tw-pb-2.5 md:tw-px-3 md:tw-pb-3 lg:tw-px-4 lg:tw-pb-4
							"
							:style="hasContentBelow ? footerShadowStyle : null"
						>
							<div v-if="$slots['controls-link']">
								<!-- @slot controls-link -->
								<slot name="controls-link"></slot>
							</div>
							<div
								v-if="$slots.controls"
								ref="controlsRef"
								class="tw-flex tw-justify-end tw-gap-x-2 md:tw-ml-auto"
							>
								<!-- @slot controls -->
								<slot name="controls"></slot>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</transition>
</template>

<script lang="ts">
import {
	ref,
	toRefs,
	computed,
	nextTick,
	watch,
	onBeforeUnmount,
	onMounted,
} from 'vue';
import { mdiClose } from '@mdi/js';
import { useFocusTrap } from '@vueuse/integrations/useFocusTrap';
import { hideOthers as makePageInert } from 'aria-hidden';
import { lockScroll, unlockScroll } from '../utils/scrollLock';
import { lockPrintSingleEl, unlockPrintSingleEl } from '../utils/printing';

import KvMaterialIcon from './KvMaterialIcon.vue';

/**
 * Alert or a lightbox
 * Accessibility: https://www.w3.org/TR/wai-aria-practices-1.1/#dialog_modal
 *
 * - [x] Tab and Shift + Tab do not move focus outside the dialog
 * - [x] focus is initially set on the first focusable element (close button).
 * - [x] focus is returned to the element that opened the dialog on close
 * - [x] role = dialog
 * - [x] aria-label is set to its title.
 * - [x] adds aria-hidden=true to all elements other than this dialog when open. - https://github.com/theKashey/vue-focus-lock/issues/16
 * - [x] scrolling only scrolls the lightbox contents, not the page itself

 * Alert dialog - https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/ARIA_Techniques/Using_the_alertdialog_role
 *
 * - [x] focus moves to the first non-destructive control, rather than the close button
 * - [x] role = alertDialog
 * - [x] aria-describedby is set to the id of the dialog body
 *
 * Printing
 *
 * - [x] Only prints the contents of the lightbox when open
 */

export default {
	components: {
		KvMaterialIcon,
	},
	props: {
		/**
		 * Whether to apply a blur to the background behind the lightbox
		 */
		blurBackground: {
			type: Boolean,
			default: false,
		},
		/**
		 * Whether the dialog is open or not
		 * */
		visible: {
			type: Boolean,
			default: false,
		},
		/**
		 * Appearance and role of the lightbox
		 * @values lightbox, alert
		 * */
		variant: {
			type: String,
			default: 'lightbox',
			validator(value: string) {
				return ['lightbox', 'alert'].includes(value);
			},
		},
		/**
		 * The title of the dialog which describes the dialog to screenreaders, and if no
		 * content is in the `header` slot, will be displayed at the top of the lightbox.
		 * */
		title: {
			type: String,
			required: true,
		},
		/**
		 * Optional supporting text shown under the title. Ignored when the `header` slot is used.
		 * */
		subtitle: {
			type: String,
			default: '',
		},
		/**
		 * The dialog has no close X button, clicking the screen does not close,
		 * pressing ESC does not close.
		 * */
		preventClose: {
			type: Boolean,
			default: false,
		},
		/**
		 * Clicking the screen behind the dialog does not close it. The close X button and
		 * pressing ESC still close it.
		 * */
		preventBackgroundClose: {
			type: Boolean,
			default: false,
		},
		/**
		 * Milliseconds to keep the close X button hidden each time the dialog opens, after
		 * which it fades in. Pressing ESC still closes the dialog during the delay.
		 * */
		closeButtonShowDelay: {
			type: Number,
			default: 0,
		},
	},
	emits: [
		'lightbox-closed',
	],
	setup(props, { emit, slots }) {
		const {
			visible,
			variant,
			preventClose,
			preventBackgroundClose,
			closeButtonShowDelay,
		} = toRefs(props);

		const kvLightbox = ref(null);
		const kvLightboxBody = ref(null);
		const controlsRef = ref(null);
		const activateFocusTrap = ref(null);
		const deactivateFocusTrap = ref(null);

		// Ensure the lightbox ref isn't null
		nextTick(() => {
			const {
				activate,
				deactivate,
			} = useFocusTrap([
				kvLightbox.value, // This lightbox
				'[role="alert"]', // Any open toasts/alerts on the page
			], {
				allowOutsideClick: true, // allow clicking outside the lightbox to close it
			});
			activateFocusTrap.value = activate;
			deactivateFocusTrap.value = deactivate;
		});

		let makePageInertCallback = null;
		let onKeyUp = null;
		let closeButtonTimer = null;

		// Start hidden so a delayed X doesn't flash on the first render
		const isCloseButtonVisible = ref(false);

		const hasCloseButtonShowDelay = computed(() => closeButtonShowDelay.value > 0);

		// visibility: hidden keeps the header from shifting and takes the X out of clicks and the tab order
		const closeButtonClasses = computed(() => {
			if (!hasCloseButtonShowDelay.value) {
				return null;
			}
			return [
				'tw-transition-opacity tw-duration-500 motion-reduce:tw-transition-none',
				{ 'tw-invisible tw-opacity-0': !isCloseButtonVisible.value },
			];
		});

		const startCloseButtonShowDelay = () => {
			if (!hasCloseButtonShowDelay.value) {
				// a delay turned on while open would otherwise leave the X hidden for good
				isCloseButtonVisible.value = true;
				return;
			}
			isCloseButtonVisible.value = false;
			closeButtonTimer = setTimeout(() => {
				isCloseButtonVisible.value = true;
			}, closeButtonShowDelay.value);
		};

		// with a hero image, the X sits on the image's top-right corner instead of beside the title.
		// A function, not a computed: slots aren't reactive, so a computed could keep a stale value.
		const closeButtonPositionClasses = () => {
			if (slots.hero) {
				return 'tw-absolute tw-top-2 tw-right-2 tw-rounded-full tw-bg-primary tw-shadow';
			}
			return 'tw-flex-shrink-0 tw-ml-auto tw--mr-2 tw--mb-2 tw--mt-1.5 lg:tw--mt-1';
		};

		// scroll shadows: show the header shadow once the body is scrolled,
		// and the footer shadow while more content is below
		const isScrolledFromTop = ref(false);
		const hasContentBelow = ref(false);
		// matches tw-shadow-lg, pointing up
		const footerShadowStyle = { boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.08)' };

		const updateScrollShadows = () => {
			const body = kvLightboxBody.value;
			if (!body) {
				return;
			}
			isScrolledFromTop.value = body.scrollTop > 0;
			hasContentBelow.value = body.scrollTop + body.clientHeight < body.scrollHeight - 1;
		};

		const role = computed(() => {
			if (variant.value === 'alert') {
				return 'alertdialog';
			}
			return 'dialog';
		});

		const hide = (closedBy = '') => {
			clearTimeout(closeButtonTimer);
			// scroll any content inside the lightbox back to top
			if (kvLightbox.value && kvLightboxBody.value) {
				deactivateFocusTrap.value?.();
				kvLightboxBody.value.scrollTop = 0;
				unlockPrintSingleEl(kvLightboxBody.value);
			}
			unlockScroll();
			isScrolledFromTop.value = false;
			hasContentBelow.value = false;
			window.removeEventListener('resize', updateScrollShadows);
			if (makePageInertCallback) {
				makePageInertCallback();
				makePageInertCallback = null;
			}
			document.removeEventListener('keyup', onKeyUp);

			/**
			 * Triggered when the lightbox is closed
			 * @event lightbox-closed
			 * @type {Event}
			*/
			if (visible.value) {
				emit('lightbox-closed', { type: closedBy });
			}
		};

		onKeyUp = (e) => {
			if (!!e && e.key === 'Escape' && !preventClose.value) {
				hide();
			}
		};

		const onScreenClick = () => {
			if (preventClose.value || preventBackgroundClose.value) {
				return;
			}
			hide('background-click');
		};

		const show = () => {
			if (visible.value) {
				startCloseButtonShowDelay();
				document.addEventListener('keyup', onKeyUp);

				nextTick(() => {
					if (kvLightbox.value && kvLightboxBody.value) {
						activateFocusTrap.value?.();
						makePageInertCallback = makePageInert(kvLightbox.value);
						lockPrintSingleEl(kvLightboxBody.value);
					}
					lockScroll();
					updateScrollShadows();
					window.addEventListener('resize', updateScrollShadows);

					// alerts should send focus to the first actionable item in the controls
					if (variant.value === 'alert') {
						// the footer can now hold only a link, so the controls may be missing
						const firstControlEl = controlsRef.value?.querySelector('button');
						if (firstControlEl) {
							firstControlEl.focus();
						}
					}
				});
			}
		};

		watch(visible, () => {
			if (visible.value) {
				show();
			} else {
				hide();
			}
		});

		onMounted(() => {
			if (visible.value) {
				show();
			}
		});

		onBeforeUnmount(() => hide());

		return {
			mdiClose,
			role,
			kvLightbox,
			kvLightboxBody,
			onKeyUp,
			onScreenClick,
			hide,
			show,
			controlsRef,
			closeButtonClasses,
			closeButtonPositionClasses,
			isScrolledFromTop,
			hasContentBelow,
			footerShadowStyle,
			updateScrollShadows,
		};
	},
};
</script>
