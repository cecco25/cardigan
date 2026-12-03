<script lang="ts">
	import { account, changePassword } from '#lib/account/account.svelte.js';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	const MIN_PASSWORD_LENGTH = 8;

	let password = $state('');
	let pending = $state(false);
	let error = $state('');

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		pending = true;
		error = (await changePassword(password)) ?? '';
		pending = false;
		if (!error) await goto(resolve('/account'), { replace: true });
	}
</script>

<div class="page">
	<PageHeader title="New password" backHref={resolve('/account')} />

	{#if !account.ready}
		<p class="muted">Checking your link…</p>
	{:else if account.email}
		<form onsubmit={submit}>
			<input type="email" autocomplete="username" value={account.email} hidden readonly />
			<div class="field">
				<label for="password">New password</label>
				<input
					id="password"
					class="input"
					type="password"
					autocomplete="new-password"
					minlength={MIN_PASSWORD_LENGTH}
					required
					bind:value={password}
				/>
				<p class="muted">At least {MIN_PASSWORD_LENGTH} characters.</p>
			</div>

			{#if error}
				<p class="error" role="status">{error}</p>
			{/if}

			<button class="button primary full" type="submit" disabled={pending}>
				{pending ? 'Saving…' : 'Save password'}
			</button>
		</form>
	{:else}
		<p>This link has expired or was already used. Ask for a new one from the sign in screen.</p>
		<a class="button full" href={resolve('/account')}>Sign in</a>
	{/if}
</div>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}
</style>
