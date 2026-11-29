export const CARD_COLORS = [
	{ name: 'Pine', hex: '#2F4A3A' },
	{ name: 'Navy', hex: '#1F3A5F' },
	{ name: 'Wine', hex: '#8C2F39' },
	{ name: 'Rust', hex: '#B4532A' },
	{ name: 'Teal', hex: '#2E7D7A' },
	{ name: 'Plum', hex: '#5B4B8A' },
	{ name: 'Slate', hex: '#3A3A3A' },
	{ name: 'Mustard', hex: '#C9A227' },
	{ name: 'Rose', hex: '#D97A8A' },
	{ name: 'Oat', hex: '#E8DCC8' }
];

const WHITE = '#FFFFFF';
const INK = '#1F1B16';

/** White or ink, whichever has more contrast on the card color. */
export function textColorOn(hex: string): string {
	const background = luminance(hex);
	const onWhite = (luminance(WHITE) + 0.05) / (background + 0.05);
	const onInk = (background + 0.05) / (luminance(INK) + 0.05);
	return onWhite >= onInk ? WHITE : INK;
}

// Relative luminance as defined by WCAG 2.
function luminance(hex: string): number {
	const [red, green, blue] = [1, 3, 5].map((start) => {
		const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
		return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
