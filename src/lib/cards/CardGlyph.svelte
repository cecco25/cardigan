<script lang="ts">
	import { CARD_ICONS, type CardIcon } from './icons';

	let { icon }: { icon?: CardIcon } = $props();

	let Glyph = $derived(icon && CARD_ICONS[icon]?.component);
</script>

{#if Glyph}
	<Glyph class="card-glyph" aria-hidden="true" />
{/if}
