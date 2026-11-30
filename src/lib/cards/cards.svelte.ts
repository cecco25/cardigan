import { isBarcodeFormat, type BarcodeFormat } from '../barcode/formats';

export type Card = {
	id: string;
	name: string;
	code: string;
	format: BarcodeFormat;
	color: string;
	image?: string;
	createdAt: string;
	updatedAt: string;
};

export type CardFields = Pick<Card, 'name' | 'code' | 'format' | 'color' | 'image'>;

const CARDS_KEY = 'cardigan:cards';
const BRIGHTNESS_HINT_KEY = 'cardigan:brightness-hint-seen';
const BACKUP_APP = 'cardigan';

let cards = $state.raw<Card[]>(loadCards());

function loadCards(): Card[] {
	try {
		const stored: unknown = JSON.parse(localStorage.getItem(CARDS_KEY) ?? '[]');
		return Array.isArray(stored) ? stored.filter(isCard) : [];
	} catch {
		return [];
	}
}

function save(next: Card[]) {
	cards = next;
	localStorage.setItem(CARDS_KEY, JSON.stringify(next));
}

export function listCards(): Card[] {
	return cards;
}

export function getCard(id: string): Card | undefined {
	return cards.find((card) => card.id === id);
}

function timestamp(): string {
	return new Date().toISOString();
}

export function addCard(fields: CardFields): Card {
	const now = timestamp();
	const card = { ...fields, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
	save([...cards, card]);
	return card;
}

export function updateCard(id: string, fields: CardFields) {
	const updatedAt = timestamp();
	save(cards.map((card) => (card.id === id ? { ...card, ...fields, updatedAt } : card)));
}

export function deleteCard(id: string) {
	save(cards.filter((card) => card.id !== id));
}

export function exportCards(): string {
	return JSON.stringify({ app: BACKUP_APP, version: 1, cards }, null, 2);
}

/**
 * A card on both sides keeps the newer copy, so an old backup never undoes newer edits.
 * Returns the number of cards added or changed, or `null` if the file is not a backup.
 */
export function importCards(json: string): number | null {
	let backup: unknown;
	try {
		backup = JSON.parse(json);
	} catch {
		return null;
	}
	if (!isBackup(backup)) return null;

	const merged = [...cards];
	let changed = 0;
	for (const card of backup.cards) {
		const index = merged.findIndex((existing) => existing.id === card.id);
		if (index === -1) merged.push(card);
		else if (card.updatedAt > merged[index].updatedAt) merged[index] = card;
		else continue;
		changed++;
	}
	save(merged);
	return changed;
}

function isBackup(value: unknown): value is { cards: Card[] } {
	if (typeof value !== 'object' || value === null) return false;
	const backup = value as Record<string, unknown>;
	return backup.app === BACKUP_APP && Array.isArray(backup.cards) && backup.cards.every(isCard);
}

function isCard(value: unknown): value is Card {
	if (typeof value !== 'object' || value === null) return false;
	const card = value as Record<string, unknown>;
	const textFields = ['id', 'name', 'code', 'color', 'createdAt', 'updatedAt'];
	return (
		textFields.every((field) => typeof card[field] === 'string') &&
		isBarcodeFormat(card.format) &&
		(card.image === undefined || typeof card.image === 'string')
	);
}

/** True only the first time it is called on this device. */
export function takeBrightnessHint(): boolean {
	if (localStorage.getItem(BRIGHTNESS_HINT_KEY)) return false;
	localStorage.setItem(BRIGHTNESS_HINT_KEY, '1');
	return true;
}
