import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';

// Keys are the names BarcodeDetector uses, so a scan result can be stored as is.
// Only formats we can draw again at the checkout are listed.
export const BARCODE_FORMATS = {
	ean_13: 'EAN-13',
	ean_8: 'EAN-8',
	upc_a: 'UPC-A',
	upc_e: 'UPC-E',
	code_128: 'Code 128',
	code_39: 'Code 39',
	code_93: 'Code 93',
	codabar: 'Codabar',
	itf: 'ITF',
	qr_code: 'QR code'
} as const;

export type BarcodeFormat = keyof typeof BARCODE_FORMATS;

const JSBARCODE_FORMATS: Record<Exclude<BarcodeFormat, 'qr_code'>, string> = {
	ean_13: 'EAN13',
	ean_8: 'EAN8',
	upc_a: 'UPC',
	upc_e: 'UPCE',
	code_128: 'CODE128',
	code_39: 'CODE39',
	code_93: 'CODE93',
	codabar: 'codabar',
	itf: 'ITF'
};

export function isBarcodeFormat(value: unknown): value is BarcodeFormat {
	return typeof value === 'string' && Object.hasOwn(BARCODE_FORMATS, value);
}

/** Draws the code into `svg` and returns false if the code does not fit the format. */
export function drawBarcode(svg: SVGSVGElement, code: string, format: BarcodeFormat): boolean {
	if (format === 'qr_code') return drawQRCode(svg, code);

	let valid = true;
	JsBarcode(svg, code, {
		format: JSBARCODE_FORMATS[format],
		displayValue: false,
		// Bars are 2 units wide, so this is the quiet zone of 10 modules scanners expect.
		margin: 20,
		height: 80,
		valid: (result) => (valid = result)
	});
	return valid;
}

function drawQRCode(svg: SVGSVGElement, code: string): boolean {
	let modules;
	try {
		({ modules } = QRCode.create(code, { errorCorrectionLevel: 'M' }));
	} catch {
		return false;
	}

	let path = '';
	for (let row = 0; row < modules.size; row++) {
		for (let column = 0; column < modules.size; column++) {
			if (modules.get(row, column)) path += `M${column} ${row}h1v1h-1z`;
		}
	}
	// The QR spec asks for a quiet zone of 4 modules around the symbol.
	svg.setAttribute('viewBox', `-4 -4 ${modules.size + 8} ${modules.size + 8}`);
	svg.setAttribute('shape-rendering', 'crispEdges');
	svg.innerHTML = `<path d="${path}" />`;
	return true;
}

export function canDrawBarcode(code: string, format: BarcodeFormat): boolean {
	return drawBarcode(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), code, format);
}

/** Best guess for a number typed by hand, based on the lengths retail barcodes use. */
export function guessFormat(code: string): BarcodeFormat {
	const byLength: Record<number, BarcodeFormat> = { 8: 'ean_8', 12: 'upc_a', 13: 'ean_13' };
	const format = /^\d+$/.test(code) ? byLength[code.length] : undefined;
	return format && canDrawBarcode(code, format) ? format : 'code_128';
}

/** Groups a number in fours so a cashier can type it in without losing their place. */
export function groupDigits(code: string): string {
	return /^\d+$/.test(code) ? code.replace(/(\d{4})(?=\d)/g, '$1 ') : code;
}
