<script lang="ts" module>
	import Back from '~icons/ph/caret-left-light';
	import Edit from '~icons/ph/pencil-simple-light';
	import GitHub from '~icons/ph/github-logo-light';
	import Plus from '~icons/ph/plus-light';
	import Search from '~icons/ph/magnifying-glass-light';
	import Settings from '~icons/ph/gear-six-light';
	import User from '~icons/ph/user-circle-light';

	const ICONS = {
		settings: Settings,
		user: User,
		back: Back,
		edit: Edit,
		search: Search,
		plus: Plus,
		github: GitHub
	};
</script>

<script lang="ts">
	let { name }: { name: keyof typeof ICONS } = $props();

	let Glyph = $derived(ICONS[name]);
</script>

<Glyph width="24" height="24" aria-hidden="true" />
