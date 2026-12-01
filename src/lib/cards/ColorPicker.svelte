<script lang="ts">
	let { value = $bindable() }: { value: string } = $props();

	const first = toHsv(value);
	let hue = $state(first.h);
	let sat = $state(first.s);
	let bright = $state(first.v);
	let hexText = $state(value);
	let hexError = $state('');

	const clamp = (n: number) => Math.min(1, Math.max(0, n));

	function toHsv(hex: string) {
		const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
		const max = Math.max(r, g, b);
		const d = max - Math.min(r, g, b);
		let h = 0;
		if (d)
			h =
				(60 * (max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4) + 360) %
				360;
		return { h, s: max ? d / max : 0, v: max };
	}

	function toHex() {
		const channel = (n: number) => {
			const k = (n + hue / 60) % 6;
			const c = bright - bright * sat * Math.max(0, Math.min(k, 4 - k, 1));
			return Math.round(c * 255)
				.toString(16)
				.padStart(2, '0');
		};
		return `#${channel(5)}${channel(3)}${channel(1)}`.toUpperCase();
	}

	function commit() {
		value = toHex();
		hexText = value;
		hexError = '';
	}

	function drag(event: PointerEvent, update: (x: number, y: number) => void) {
		const surface = event.currentTarget as HTMLElement;
		if (event.type === 'pointerdown') surface.setPointerCapture(event.pointerId);
		else if (!surface.hasPointerCapture(event.pointerId)) return;
		const box = surface.getBoundingClientRect();
		update(
			clamp((event.clientX - box.left) / box.width),
			clamp((event.clientY - box.top) / box.height)
		);
		commit();
	}

	function arrow(event: KeyboardEvent, change: (delta: number) => void) {
		const direction = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
		if (!direction) return;
		event.preventDefault();
		change(direction * (event.shiftKey ? 20 : 5));
		commit();
	}

	function typeHex(text: string) {
		hexText = text;
		const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim());
		if (!match) {
			hexError = 'Use a color like #A8432A';
			return;
		}
		const digits = match[1].length === 3 ? match[1].replace(/./g, '$&$&') : match[1];
		value = `#${digits.toUpperCase()}`;
		const parsed = toHsv(value);
		if (parsed.s) hue = parsed.h;
		sat = parsed.s;
		bright = parsed.v;
		hexError = '';
	}
</script>

<div class="picker">
	<div
		class="hue"
		role="slider"
		tabindex="0"
		aria-label="Hue"
		aria-valuemin="0"
		aria-valuemax="360"
		aria-valuenow={Math.round(hue)}
		aria-valuetext="{Math.round(hue)} degrees"
		onpointerdown={(e) => drag(e, (x) => (hue = x * 359.9))}
		onpointermove={(e) => drag(e, (x) => (hue = x * 359.9))}
		onkeydown={(e) => arrow(e, (delta) => (hue = (hue + delta + 360) % 360))}
	>
		<span class="thumb" style:left="{(hue / 360) * 100}%" style:background="hsl({hue} 100% 50%)"
		></span>
	</div>

	<div
		class="area"
		role="slider"
		tabindex="0"
		aria-label="Saturation and brightness"
		aria-valuenow={Math.round(bright * 100)}
		aria-valuetext="Saturation {Math.round(sat * 100)}%, brightness {Math.round(bright * 100)}%"
		style:--hue={hue}
		onpointerdown={(e) => drag(e, (x, y) => ((sat = x), (bright = 1 - y)))}
		onpointermove={(e) => drag(e, (x, y) => ((sat = x), (bright = 1 - y)))}
		onkeydown={(e) => {
			const horizontal = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
			arrow(e, (delta) =>
				horizontal ? (sat = clamp(sat + delta / 100)) : (bright = clamp(bright + delta / 100))
			);
		}}
	>
		<span class="thumb" style:left="{sat * 100}%" style:top="{(1 - bright) * 100}%"></span>
	</div>

	<div class="hex">
		<span class="preview" style:background={value}></span>
		<label class="hex-label">
			Hex
			<input
				class="input"
				value={hexText}
				oninput={(e) => typeHex(e.currentTarget.value)}
				onkeydown={(e) => {
					if (e.key !== 'Enter') return;
					e.preventDefault();
					e.currentTarget.closest('dialog')?.close();
				}}
				autocapitalize="characters"
				autocomplete="off"
				spellcheck="false"
				aria-invalid={hexError ? 'true' : undefined}
			/>
		</label>
	</div>
	{#if hexError}
		<p class="error" role="alert">{hexError}</p>
	{/if}
</div>

<style>
	.picker {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.hue {
		position: relative;
		height: 44px;
		cursor: pointer;
		touch-action: none;
	}

	.hue::before {
		content: '';
		position: absolute;
		inset: 8px 0;
		border-radius: var(--radius);
		background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);
	}

	.area {
		position: relative;
		height: clamp(160px, 45vw, 240px);
		border-radius: var(--radius);
		background:
			linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent),
			hsl(var(--hue) 100% 50%);
		cursor: crosshair;
		touch-action: none;
	}

	.thumb {
		position: absolute;
		top: 50%;
		width: 24px;
		height: 24px;
		translate: -50% -50%;
		border: 3px solid #fff;
		border-radius: 50%;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.3);
		pointer-events: none;
	}

	.hex {
		display: flex;
		align-items: flex-end;
		gap: var(--space-3);
		max-width: 360px;
	}

	.preview {
		flex-shrink: 0;
		width: 48px;
		height: 48px;
		border: 1px solid rgb(0 0 0 / 0.1);
		border-radius: var(--radius);
	}

	.hex-label {
		display: flex;
		flex: 1;
		min-width: 0;
		flex-direction: column;
		gap: var(--space-2);
		font-weight: 600;
	}

	.hex-label input {
		width: 100%;
		text-transform: uppercase;
		font-variant-numeric: tabular-nums;
	}
</style>
