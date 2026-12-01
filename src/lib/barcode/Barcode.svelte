<script lang="ts">
	import { drawBarcode, type BarcodeFormat } from './formats';

	let { code, format, label }: { code: string; format: BarcodeFormat; label: string } = $props();
</script>

<svg
	role="img"
	aria-label={label}
	{@attach (svg: SVGSVGElement) => {
		drawBarcode(svg, code, format);
	}}
></svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		max-height: 50dvh;
	}
</style>
