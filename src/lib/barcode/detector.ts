import type { BarcodeDetector } from 'barcode-detector/ponyfill';
import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';
import { BARCODE_FORMATS, type BarcodeFormat } from './formats';

const formats = Object.keys(BARCODE_FORMATS) as BarcodeFormat[];

/**
 * Uses the browser's BarcodeDetector where it exists and loads the ponyfill only
 * where it does not, such as iPhone Safari. Both share the same interface.
 */
export async function createDetector(): Promise<BarcodeDetector> {
	const Native = (globalThis as { BarcodeDetector?: typeof BarcodeDetector }).BarcodeDetector;

	const nativeFormats = (await Native?.getSupportedFormats()) ?? [];
	const usable = formats.filter((format) => nativeFormats.includes(format));
	if (Native && usable.length > 0) return new Native({ formats: usable });

	const ponyfill = await import('barcode-detector/ponyfill');
	ponyfill.prepareZXingModule({
		overrides: {
			locateFile: (path: string, prefix: string) =>
				path.endsWith('.wasm') ? wasmUrl : prefix + path
		}
	});
	return new ponyfill.BarcodeDetector({ formats });
}
