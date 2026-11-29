<script lang="ts">
	import { isBarcodeFormat, type BarcodeFormat } from './barcode';
	import { createDetector } from './scanner';

	const SCAN_INTERVAL_MS = 200;

	let {
		onscan,
		oncameraerror
	}: {
		onscan: (code: string, format: BarcodeFormat) => void;
		oncameraerror: (message: string) => void;
	} = $props();

	function scan(video: HTMLVideoElement) {
		let stopped = false;
		let stream: MediaStream | undefined;

		function stopCamera() {
			stopped = true;
			stream?.getTracks().forEach((track) => track.stop());
		}

		async function start() {
			stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
			// The page may have been left while the permission prompt was open.
			if (stopped) {
				stopCamera();
				return;
			}
			video.srcObject = stream;

			const detector = await createDetector();
			while (!stopped) {
				// detect() rejects until the first video frame arrives.
				const barcodes = await detector.detect(video).catch(() => []);
				const barcode = barcodes.find((found) => isBarcodeFormat(found.format));
				if (barcode && !stopped) {
					stopCamera();
					onscan(barcode.rawValue, barcode.format as BarcodeFormat);
					return;
				}
				await new Promise((resolve) => setTimeout(resolve, SCAN_INTERVAL_MS));
			}
		}

		start().catch((error) => {
			if (stopped) return;
			stopCamera();
			const blocked = error instanceof DOMException && error.name === 'NotAllowedError';
			oncameraerror(
				blocked
					? 'Camera access is blocked, so you can type the number instead.'
					: 'The camera could not be started, so you can type the number instead.'
			);
		});
		return stopCamera;
	}
</script>

<div class="viewfinder">
	<video {@attach scan} autoplay muted playsinline></video>
	<span class="guide" aria-hidden="true"></span>
</div>

<style>
	.viewfinder {
		position: relative;
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: var(--radius);
		background: #000;
	}

	video {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.guide {
		position: absolute;
		inset: 30% var(--space-5);
		border: 2px solid rgb(255 255 255 / 0.8);
		border-radius: var(--radius);
	}
</style>
