import { isBarcodeFormat, type BarcodeFormat } from '../barcode/formats';
import { isCardIcon, type CardIcon } from './icons';

export type Card = {
	id: string;
	name: string;
	code: string;
	format: BarcodeFormat;
	color: string;
	icon?: CardIcon;
	createdAt: string;
	updatedAt: string;
	deletedAt?: string;
};

export type CardFields = Pick<Card, 'name' | 'code' | 'format' | 'color' | 'icon'>;

const CARDS_KEY = 'cardigan:cards';
const BRIGHTNESS_HINT_KEY = 'cardigan:brightness-hint-seen';
const BACKUP_APP = 'cardigan';

let cards = $state.raw<Card[]>(loadCards());
const liveCards = $derived(cards.filter((card) => !card.deletedAt));
let localChangeListener: (() => void) | null = null;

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

function saveLocalChange(next: Card[]) {
	save(next);
	localChangeListener?.();
}

export function setLocalChangeListener(listener: (() => void) | null) {
	localChangeListener = listener;
	if (!listener) forgetDeleted();
}

export function listCards(): Card[] {
	return liveCards;
}

export function allCards(): Card[] {
	return cards;
}

export function getCard(id: string): Card | undefined {
	return liveCards.find((card) => card.id === id);
}

function timestamp(): string {
	return new Date().toISOString();
}

export function addCard(fields: CardFields): Card {
	const now = timestamp();
	const card = { ...fields, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
	saveLocalChange([...cards, card]);
	return card;
}

export function updateCard(id: string, fields: CardFields) {
	const updatedAt = timestamp();
	saveLocalChange(cards.map((card) => (card.id === id ? { ...card, ...fields, updatedAt } : card)));
}

export function deleteCard(id: string) {
	if (!localChangeListener) {
		save(cards.filter((card) => card.id !== id));
		return;
	}
	const now = timestamp();
	saveLocalChange(
		cards.map((card) => (card.id === id ? { ...card, deletedAt: now, updatedAt: now } : card))
	);
}

export function forgetDeleted(ids?: string[]) {
	const forget = (card: Card) => card.deletedAt && (!ids || ids.includes(card.id));
	if (cards.some(forget)) save(cards.filter((card) => !forget(card)));
}

export function mergeCards(incoming: Card[]): number {
	const merged = [...cards];
	let changed = 0;
	for (const card of incoming) {
		const index = merged.findIndex((existing) => existing.id === card.id);
		if (index === -1) merged.push(card);
		else if (card.updatedAt > merged[index].updatedAt) merged[index] = card;
		else continue;
		changed++;
	}
	if (changed > 0) save(merged);
	return changed;
}

export function exportCards(): string {
	return JSON.stringify({ app: BACKUP_APP, version: 1, cards: liveCards }, null, 2);
}

export function importCards(json: string): number | null {
	let backup: unknown;
	try {
		backup = JSON.parse(json);
	} catch {
		return null;
	}
	if (!isBackup(backup)) return null;

	const changed = mergeCards(backup.cards);
	if (changed > 0) localChangeListener?.();
	return changed;
}

function isBackup(value: unknown): value is { cards: Card[] } {
	if (typeof value !== 'object' || value === null) return false;
	const backup = value as Record<string, unknown>;
	return backup.app === BACKUP_APP && Array.isArray(backup.cards) && backup.cards.every(isCard);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isTimestamp(value: unknown): value is string {
	if (typeof value !== 'string') return false;
	const time = Date.parse(value);
	return !Number.isNaN(time) && new Date(time).toISOString() === value;
}

function isCard(value: unknown): value is Card {
	if (typeof value !== 'object' || value === null) return false;
	const card = value as Record<string, unknown>;
	const textFields = ['name', 'code', 'color'];
	return (
		typeof card.id === 'string' &&
		UUID.test(card.id) &&
		textFields.every((field) => typeof card[field] === 'string') &&
		isBarcodeFormat(card.format) &&
		(card.icon === undefined || isCardIcon(card.icon)) &&
		isTimestamp(card.createdAt) &&
		isTimestamp(card.updatedAt) &&
		(card.deletedAt === undefined || isTimestamp(card.deletedAt))
	);
}

export function takeBrightnessHint(): boolean {
	if (localStorage.getItem(BRIGHTNESS_HINT_KEY)) return false;
	localStorage.setItem(BRIGHTNESS_HINT_KEY, '1');
	return true;
}
