<script lang="ts">
	import { sendPasswordReset, signIn, signUp } from './account.svelte';

	const MIN_PASSWORD_LENGTH = 8;

	let { creating = $bindable(false) }: { creating?: boolean } = $props();
	let email = $state('');
	let password = $state('');
	let pending = $state(false);
	let message = $state('');
	let failed = $state(false);

	function show(text: string, isError: boolean) {
		message = text;
		failed = isError;
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		pending = true;
		if (creating) {
			const result = await signUp(email.trim(), password);
			if (result.error) show(result.error, true);
			else if (result.confirm)
				show('Check your email to confirm your account, then sign in here.', false);
		} else {
			const error = await signIn(email.trim(), password);
			if (error) show(error, true);
		}
		pending = false;
	}

	async function forgotPassword() {
		if (!email.trim()) {
			show('Type your email above, then tap "Forgot password?" again.', true);
			return;
		}
		pending = true;
		const error = await sendPasswordReset(email.trim());
		pending = false;
		if (error) show(error, true);
		else show('Check your email for a link to set a new password.', false);
	}

	function switchMode() {
		creating = !creating;
		message = '';
	}
</script>

<p class="muted">
	{creating
		? 'An account keeps your cards in sync on all your devices. Cards already on this device are added to it.'
		: 'Sign in to keep your cards in sync on all your devices. Cards already on this device are added to your account.'}
</p>

<form onsubmit={submit}>
	<div class="field">
		<label for="email">Email</label>
		<input id="email" class="input" type="email" autocomplete="email" required bind:value={email} />
	</div>

	<div class="field">
		<label for="password">Password</label>
		<input
			id="password"
			class="input"
			type="password"
			autocomplete={creating ? 'new-password' : 'current-password'}
			minlength={creating ? MIN_PASSWORD_LENGTH : undefined}
			required
			bind:value={password}
		/>
		{#if creating}
			<p class="muted">At least {MIN_PASSWORD_LENGTH} characters.</p>
		{/if}
	</div>

	{#if message}
		<p class={[failed && 'error']} role="status">{message}</p>
	{/if}

	<button class="button primary full" type="submit" disabled={pending}>
		{#if pending}
			{creating ? 'Creating account…' : 'Signing in…'}
		{:else}
			{creating ? 'Create account' : 'Sign in'}
		{/if}
	</button>
</form>

<div class="links">
	<button class="text-button" type="button" onclick={switchMode}>
		{creating ? 'I already have an account' : 'Create an account'}
	</button>
	{#if !creating}
		<button class="text-button" type="button" onclick={forgotPassword} disabled={pending}>
			Forgot password?
		</button>
	{/if}
</div>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		margin-inline: calc(-1 * var(--space-2));
	}
</style>
