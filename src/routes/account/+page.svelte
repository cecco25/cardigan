<script lang="ts">
	import { account, signOut, syncNow } from '#lib/account/account.svelte.js';
	import SignInForm from '#lib/account/SignInForm.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { resolve } from '$app/paths';
	import { online } from 'svelte/reactivity/window';

	const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

	let creating = $state(false);
	let signingOut = $state(false);

	async function handleSignOut() {
		signingOut = true;
		await signOut();
		signingOut = false;
	}

	let title = $derived(account.email ? 'Account' : creating ? 'Create account' : 'Sign in');

	let syncMessage = $derived.by(() => {
		if (account.status === 'syncing') return 'Syncing…';
		if (account.status === 'offline')
			return 'You are offline. Your cards will sync when you are back.';
		if (account.status === 'error') return 'Your cards could not be synced. Try again in a moment.';
		if (account.lastSyncedAt) return `Synced at ${timeFormat.format(account.lastSyncedAt)}.`;
		return '';
	});
</script>

<div class="page">
	<PageHeader {title} backHref={resolve('/')} />

	{#if !account.enabled}
		<p>Accounts are not set up for this copy of Cardigan.</p>
	{:else if account.email}
		<section>
			<p>Signed in as <strong class="email">{account.email}</strong>.</p>
			{#if syncMessage}
				<p class={['muted', account.status === 'error' && 'error']} role="status">
					{syncMessage}
				</p>
			{/if}
			<button
				class="button full"
				type="button"
				onclick={syncNow}
				disabled={account.status === 'syncing' || account.coolingDown}
			>
				Sync now
			</button>
			<a class="button full" href={resolve('/account/password')}>Change password</a>
		</section>

		<section>
			<button class="button full" type="button" onclick={handleSignOut} disabled={signingOut}>
				{signingOut ? 'Signing out…' : 'Sign out'}
			</button>
			<p class="muted">
				{online.current
					? 'Signing out keeps your cards on this device.'
					: 'You are offline. If you sign out now, cards you deleted since the last sync will come back when you sign in again.'}
			</p>
		</section>
	{:else}
		<SignInForm bind:creating />
	{/if}
</div>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.email {
		overflow-wrap: anywhere;
	}
</style>
