create table public.cards (
	user_id uuid not null default auth.uid() references auth.users on delete cascade,
	id uuid not null,
	name text not null,
	code text not null,
	format text not null,
	color text not null,
	icon text,
	created_at timestamptz not null,
	updated_at timestamptz not null,
	deleted_at timestamptz,
	primary key (user_id, id)
);

alter table public.cards enable row level security;

create policy "Users read their own cards"
	on public.cards for select to authenticated
	using ((select auth.uid()) = user_id);

create policy "Users add their own cards"
	on public.cards for insert to authenticated
	with check ((select auth.uid()) = user_id);

create policy "Users update their own cards"
	on public.cards for update to authenticated
	using ((select auth.uid()) = user_id)
	with check ((select auth.uid()) = user_id);

create function public.keep_newer_card()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
	if new.updated_at <= old.updated_at then
		return old;
	end if;
	return new;
end;
$$;

create trigger keep_newer_card
	before update on public.cards
	for each row execute function public.keep_newer_card();
