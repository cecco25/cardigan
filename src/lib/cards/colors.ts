export const CARD_COLORS = [
	{ name: 'Coral', hex: '#E26D5C' },
	{ name: 'Rust', hex: '#B4532A' },
	{ name: 'Orange', hex: '#D9822B' },
	{ name: 'Oat', hex: '#E8DCC8' },
	{ name: 'Mustard', hex: '#C9A227' },
	{ name: 'Forest', hex: '#3B6E3A' },
	{ name: 'Pine', hex: '#2F4A3A' },
	{ name: 'Teal', hex: '#2E7D7A' },
	{ name: 'Sky', hex: '#4A7FB0' },
	{ name: 'Navy', hex: '#1F3A5F' },
	{ name: 'Plum', hex: '#5B4B8A' },
	{ name: 'Rose', hex: '#D97A8A' },
	{ name: 'Wine', hex: '#8C2F39' },
	{ name: 'Slate', hex: '#3A3A3A' }
];

const WHITE = '#FFFFFF';
const INK = '#1F1B16';

export function cardStyle(card: { color: string; image?: string }): string {
	if (card.image) {
		return `background-image: linear-gradient(rgb(0 0 0 / 0.35), rgb(0 0 0 / 0.35)), url(${card.image}); background-size: cover; background-position: center; color: #fff;`;
	}
	return `background: ${card.color}; color: ${textColorOn(card.color)};`;
}

export function textColorOn(hex: string): string {
	const background = luminance(hex);
	const onWhite = (luminance(WHITE) + 0.05) / (background + 0.05);
	const onInk = (background + 0.05) / (luminance(INK) + 0.05);
	return onWhite >= onInk ? WHITE : INK;
}

function luminance(hex: string): number {
	const [red, green, blue] = [1, 3, 5].map((start) => {
		const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
		return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
