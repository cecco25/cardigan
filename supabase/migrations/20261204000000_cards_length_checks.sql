alter table public.cards
	add constraint cards_name_length check (length(name) <= 200),
	add constraint cards_code_length check (length(code) <= 4096),
	add constraint cards_format_length check (length(format) <= 32),
	add constraint cards_color_length check (length(color) <= 32),
	add constraint cards_icon_length check (length(icon) <= 64);
