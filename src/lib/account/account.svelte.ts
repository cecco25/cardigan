import { setLocalChangeListener } from '../cards/cards.svelte';
import { supabase } from './supabase';
import { syncCards } from './sync';

export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'error';

const LOCAL_CHANGE_DELAY = 1000;
const MIN_PULL_INTERVAL = 60_000;
const MANUAL_SYNC_COOLDOWN = 10_000;
const EMAIL_KEY = 'cardigan:account-email';
export const MIN_PASSWORD_LENGTH = 8;

class Account {
	enabled = supabase !== null;
	email = $state<string | null>(supabase ? localStorage.getItem(EMAIL_KEY) : null);
	restoring = $state(this.email !== null);
	status = $state<SyncStatus>('idle');
	lastSyncedAt = $state<number | null>(null);
	ready = $state(supabase === null);
	coolingDown = $state(false);
}

export const account = new Account();

let sessionUserId: string | null = null;
let running: Promise<void> | null = null;
let queued = false;
let signingOut = false;
let pendingChanges = false;
let localChangeTimer: ReturnType<typeof setTimeout> | undefined;
let cooldownTimer: ReturnType<typeof setTimeout> | undefined;

function startCooldown() {
	account.coolingDown = true;
	clearTimeout(cooldownTimer);
	cooldownTimer = setTimeout(() => (account.coolingDown = false), MANUAL_SYNC_COOLDOWN);
}

async function runSync(client: NonNullable<typeof supabase>): Promise<void> {
	account.status = 'syncing';
	pendingChanges = false;
	try {
		await syncCards(client);
		account.status = 'idle';
		account.lastSyncedAt = Date.now();
		startCooldown();
	} catch {
		pendingChanges = true;
		account.status = navigator.onLine ? 'error' : 'offline';
	}
	account.restoring = false;
}

export function syncNow() {
	if (!supabase || !account.email || signingOut) return;
	if (!navigator.onLine) {
		account.status = 'offline';
		account.restoring = false;
		return;
	}
	if (!sessionUserId) return;
	if (running) {
		queued = true;
		return;
	}

	running = runSync(supabase).finally(() => {
		running = null;
		if (queued) {
			queued = false;
			syncNow();
		}
	});
}

export function syncIfStale() {
	const recent =
		account.lastSyncedAt !== null && Date.now() - account.lastSyncedAt < MIN_PULL_INTERVAL;
	if (pendingChanges || !recent) syncNow();
}

function scheduleSync() {
	pendingChanges = true;
	clearTimeout(localChangeTimer);
	localChangeTimer = setTimeout(syncNow, LOCAL_CHANGE_DELAY);
}

function rememberEmail(email: string | null) {
	account.email = email;
	if (email) localStorage.setItem(EMAIL_KEY, email);
	else localStorage.removeItem(EMAIL_KEY);
}

if (supabase) {
	setLocalChangeListener(account.email ? scheduleSync : null);

	// A null session here can also mean the token could not be refreshed offline, so only SIGNED_OUT counts as signing out.
	supabase.auth.onAuthStateChange((event, session) => {
		account.ready = true;
		if (session) {
			const newSession = session.user.id !== sessionUserId;
			sessionUserId = session.user.id;
			rememberEmail(session.user.email ?? null);
			setLocalChangeListener(scheduleSync);
			if (newSession) {
				account.restoring = true;
				setTimeout(syncNow);
			}
			return;
		}
		account.restoring = false;
		if (event === 'SIGNED_OUT') {
			sessionUserId = null;
			rememberEmail(null);
			clearTimeout(localChangeTimer);
			pendingChanges = false;
			setLocalChangeListener(null);
			account.lastSyncedAt = null;
			account.status = 'idle';
		}
	});
}

function message(error: { message: string } | null): string | null {
	if (!error) return null;
	if (!navigator.onLine) return 'You are offline. Try again when you are connected.';
	return error.message;
}

export async function signUp(email: string, password: string) {
	if (!supabase) return { error: 'Accounts are not set up.', confirm: false };
	const { data, error } = await supabase.auth.signUp({
		email,
		password,
		options: { emailRedirectTo: location.origin }
	});
	return { error: message(error), confirm: !error && !data.session };
}

export async function signIn(email: string, password: string) {
	if (!supabase) return 'Accounts are not set up.';
	const { error } = await supabase.auth.signInWithPassword({ email, password });
	return message(error);
}

export async function sendPasswordReset(email: string) {
	if (!supabase) return 'Accounts are not set up.';
	const { error } = await supabase.auth.resetPasswordForEmail(email, {
		redirectTo: `${location.origin}/account/password`
	});
	return message(error);
}

export async function changePassword(password: string) {
	if (!supabase) return 'Accounts are not set up.';
	const { error } = await supabase.auth.updateUser({ password });
	return message(error);
}

export async function signOut() {
	if (!supabase) return;
	signingOut = true;
	clearTimeout(localChangeTimer);
	queued = false;
	try {
		await running;
		if (navigator.onLine && sessionUserId) await runSync(supabase);
		await supabase.auth.signOut({ scope: 'local' });
	} finally {
		signingOut = false;
	}
}
