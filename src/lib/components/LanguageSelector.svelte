<script>
	import { locale } from '$lib/stores/locale';
	
	let currentLocale = $state();
	locale.subscribe(value => {
		currentLocale = value;
	});

	const languages = [
		{ code: 'en', label: 'English', flag: '🇬🇧' },
		{ code: 'sq', label: 'Shqip', flag: '🇦🇱' }
	];

	function changeLanguage(code) {
		locale.set(code);
	}

	let isOpen = $state(false);
	
	function toggleDropdown() {
		isOpen = !isOpen;
	}

	function closeDropdown() {
		isOpen = false;
	}
	
	function handleToggle(event) {
		event.stopPropagation();
		toggleDropdown();
	}
	
	function handleDropdownClick(event) {
		event.stopPropagation();
	}
</script>

<svelte:window onclick={closeDropdown} />

<div class="relative">
	<button
		onclick={handleToggle}
		class="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
		aria-label="Change language"
		type="button"
	>
		<span class="text-xl">
			{languages.find(lang => lang.code === currentLocale)?.flag || '🌐'}
		</span>
		<span class="text-sm font-medium text-slate-700 hidden sm:inline">
			{languages.find(lang => lang.code === currentLocale)?.label || 'Language'}
		</span>
		<svg 
			class="w-4 h-4 text-slate-500 transition-transform {isOpen ? 'rotate-180' : ''}"
			fill="none" 
			stroke="currentColor" 
			viewBox="0 0 24 24"
		>
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
		</svg>
	</button>

	{#if isOpen}
		<!-- svelte-ignore a11y_interactive_supports_focus -->
		<div 
			class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50"
			role="menu"
			onclick={handleDropdownClick}
			onkeydown={(e) => e.key === 'Escape' && closeDropdown()}
		>
			{#each languages as lang}
				<button
					onclick={() => {
						changeLanguage(lang.code);
						closeDropdown();
					}}
					class="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 transition-colors text-left {currentLocale === lang.code ? 'bg-slate-50' : ''}"
					type="button"
				>
					<span class="text-xl">{lang.flag}</span>
					<span class="text-sm font-medium text-slate-700">{lang.label}</span>
					{#if currentLocale === lang.code}
						<svg class="w-4 h-4 text-blue-600 ml-auto" fill="currentColor" viewBox="0 0 20 20">
							<path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
						</svg>
					{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	/* Ensure dropdown appears above other content */
	.z-50 {
		z-index: 50;
	}
</style>
