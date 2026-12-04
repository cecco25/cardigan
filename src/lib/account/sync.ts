import type { SupabaseClient } from '@supabase/supabase-js';
import { isBarcodeFormat } from '../barcode/formats';
import { allCards, forgetDeleted, mergeCards, type Card } from '../cards/cards.svelte';
import { isCardIcon } from '../cards/icons';

type CardRow = {
	id: string;
	name: string;
	code: string;
	format: string;
	color: string;
	icon: string | null;
	created_at: string;
	updated_at: string;
	deleted_at: string | null;
};

const COLUMNS = 'id, name, code, format, color, icon, created_at, updated_at, deleted_at';

function toIso(timestamp: string): string {
	return new Date(timestamp).toISOString();
}

function fromRow(row: CardRow): Card | null {
	if (!isBarcodeFormat(row.format)) return null;
	return {
		id: row.id,
		name: row.name,
		code: row.code,
		format: row.format,
		color: row.color,
		icon: row.icon !== null && isCardIcon(row.icon) ? row.icon : undefined,
		createdAt: toIso(row.created_at),
		updatedAt: toIso(row.updated_at),
		deletedAt: row.deleted_at === null ? undefined : toIso(row.deleted_at)
	};
}

function toRow(card: Card): CardRow {
	return {
		id: card.id,
		name: card.name,
		code: card.code,
		format: card.format,
		color: card.color,
		icon: card.icon ?? null,
		created_at: card.createdAt,
		updated_at: card.updatedAt,
		deleted_at: card.deletedAt ?? null
	};
}

export async function syncCards(supabase: SupabaseClient) {
	const { data, error } = await supabase
		.from('cards')
		.select(COLUMNS)
		.overrideTypes<CardRow[], { merge: false }>();
	if (error) throw error;

	const local = new Set(allCards().map((card) => card.id));
	const remote = data.flatMap((row) => fromRow(row) ?? []);
	mergeCards(remote.filter((card) => !card.deletedAt || local.has(card.id)));

	const remoteUpdatedAt = new Map(remote.map((card) => [card.id, card.updatedAt]));
	const settled = new Set(allCards());
	const outgoing = allCards().filter((card) => {
		const updatedAt = remoteUpdatedAt.get(card.id);
		return updatedAt === undefined || card.updatedAt > updatedAt;
	});
	if (outgoing.length > 0) {
		const { error } = await supabase
			.from('cards')
			.upsert(outgoing.map(toRow), { onConflict: 'user_id,id' });
		if (error) throw error;
	}

	const storedDeletes = allCards().filter((card) => card.deletedAt && settled.has(card));
	forgetDeleted(storedDeletes.map((card) => card.id));
}
