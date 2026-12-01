const DISMISSED_KEY = 'cardigan:install-prompt-dismissed';

const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

// In-app browsers on iOS leave "Safari/" out of the user agent and cannot add to the home screen.
const ios =
	(/iPhone|iPad|iPod/.test(navigator.userAgent) ||
		(navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)) &&
	navigator.userAgent.includes('Safari/');

let deferredPrompt = $state.raw<BeforeInstallPromptEvent>();
let dismissed = $state(localStorage.getItem(DISMISSED_KEY) !== null);
let closed = $state(false);

addEventListener('beforeinstallprompt', (event) => {
	event.preventDefault();
	deferredPrompt = event;
});

addEventListener('appinstalled', () => {
	deferredPrompt = undefined;
	dismissInstallPrompt();
});

export const installPrompt = {
	get open(): boolean {
		return !installed && !dismissed && !closed && (ios || deferredPrompt !== undefined);
	},
	manual: ios
};

export async function install() {
	const prompt = deferredPrompt;
	// The browser lets each event prompt only once.
	deferredPrompt = undefined;
	await prompt?.prompt();
}

/** Hides the prompt until the app is opened again. */
export function closeInstallPrompt() {
	closed = true;
}

/** Hides the prompt on this device for good. */
export function dismissInstallPrompt() {
	dismissed = true;
	localStorage.setItem(DISMISSED_KEY, '1');
}
