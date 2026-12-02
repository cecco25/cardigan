<script lang="ts">
	let { width }: { width: number } = $props();

	let height = $derived(Math.round((width * 101) / 160));
</script>

<svg {width} {height} viewBox="0 0 160 101" aria-hidden="true">
	<path
		fill="currentColor"
		fill-rule="evenodd"
		d="M10 0H62L80 26L98 0H150A10 10 0 0 1 160 10V91A10 10 0 0 1 150 101H10A10 10 0 0 1 0 91V10A10 10 0 0 1 10 0Z M80 45m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0Z M80 70m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0Z"
	/>
</svg>

<style>
	svg {
		flex-shrink: 0;
		color: var(--accent);
	}
</style>
