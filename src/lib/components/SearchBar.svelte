<script>
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';

	let {
		initialQuery = '',
		initialType = '',
		initialListing = '',
		initialRooms = '',
		initialPriceMin = '',
		initialPriceMax = '',
		propertyTypes = [],
		compact = false
	} = $props();

	let query = $state(initialQuery);
	let propertyTypeId = $state(initialType);
	let listingType = $state(initialListing);
	let rooms = $state(initialRooms);
	let priceMin = $state(initialPriceMin);
	let priceMax = $state(initialPriceMax);
	let showFilters = $state(!compact);

	function toggleFilters() {
		showFilters = !showFilters;
	}

	function handleSearch(event) {
		event.preventDefault();

		const params = new URLSearchParams();
		if (query) params.set('q', query);
		if (propertyTypeId) params.set('type', propertyTypeId);
		if (listingType) params.set('listing', listingType);
		if (rooms) params.set('rooms', rooms);
		if (priceMin) params.set('min', priceMin);
		if (priceMax) params.set('max', priceMax);

		const searchString = params.toString();
		goto(resolve(`/listings${searchString ? '?' + searchString : ''}`));
	}
</script>

<form onsubmit={handleSearch} class="w-full">
	<div class="rounded-2xl bg-white/30 border border-white/40 shadow-xl backdrop-blur-md p-6 space-y-6 transition-colors">
		<!-- Main large search bar (input + button) -->
		<div>
			<label for="search-location" class="mb-2 block text-xs font-semibold tracking-wide text-slate-600">Search Location</label>
			<div class="flex flex-col sm:flex-row gap-3">
				<div class="relative flex-1">
					<span class="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"/></svg>
					</span>
					<input
						id="search-location"
						type="text"
						bind:value={query}
						placeholder="City, neighborhood, street..."
						class="w-full h-14 rounded-xl border border-slate-300 bg-white pl-14 pr-4 text-sm shadow-sm focus:border-slate-700 focus:ring-slate-700 transition"
					/>
				</div>
				<div class="flex items-stretch">
					<button type="submit" class="w-full sm:w-auto h-14 px-8 rounded-xl bg-gradient-to-r from-slate-800 to-slate-700 text-sm font-semibold text-white shadow-sm hover:from-slate-700 hover:to-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-600 flex items-center justify-center gap-2">
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
						<span>Search</span>
					</button>
				</div>
			</div>
		</div>

		<!-- Filters grid below -->
		{#if showFilters}
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
				<!-- Listing Type -->
				<div class="flex flex-col">
					<label for="listing-type" class="mb-2 text-xs font-semibold tracking-wide text-slate-600">Listing Type</label>
					<select id="listing-type" bind:value={listingType} class="w-full rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm focus:border-slate-700 focus:ring-slate-700">
						<option value="">Sale or Rent</option>
						<option value="sale">For Sale</option>
						<option value="rent">For Rent</option>
					</select>
				</div>

				<!-- Property Type -->
				<div class="flex flex-col">
					<label for="property-type" class="mb-2 text-xs font-semibold tracking-wide text-slate-700">Property Type</label>
					<select id="property-type" bind:value={propertyTypeId} class="w-full rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm focus:border-slate-700 focus:ring-slate-700">
						<option value="">All Types</option>
						{#each propertyTypes as type}
							<option value={type.id}>{type.icon} {type.name}</option>
						{/each}
					</select>
				</div>

				<!-- Rooms -->
				<div class="flex flex-col">
					<label for="rooms" class="mb-2 text-xs font-semibold tracking-wide text-slate-700">Rooms</label>
					<select id="rooms" bind:value={rooms} class="w-full rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm focus:border-slate-700 focus:ring-slate-700">
						<option value="">Any</option>
						<option value="1">1+</option>
						<option value="2">2+</option>
						<option value="3">3+</option>
						<option value="4">4+</option>
						<option value="5">5+</option>
					</select>
				</div>

				<!-- Price Range -->
				<div class="flex flex-col sm:col-span-2 lg:col-span-1">
					<label for="price-min" class="mb-2 text-xs font-semibold tracking-wide text-slate-700">Price Range (€)</label>
					<div class="flex gap-2">
						<input id="price-min" type="number" bind:value={priceMin} placeholder="Minimum" class="w-1/2 rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm focus:border-slate-700 focus:ring-slate-700" />
						<input id="price-max" type="number" bind:value={priceMax} placeholder="Maximum" class="w-1/2 rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm focus:border-slate-700 focus:ring-slate-700" />
					</div>
				</div>

				<!-- Clear Button (if any filter active) -->
				{#if propertyTypeId || listingType || rooms || priceMin || priceMax}
					<div class="flex flex-col sm:col-span-2 lg:col-span-1">
						<span class="mb-2 text-xs font-semibold tracking-wide text-slate-700">Reset</span>
						<button type="button" aria-label="Clear filters" onclick={() => { propertyTypeId=''; listingType=''; rooms=''; priceMin=''; priceMax=''; }} class="w-full rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm text-slate-600 hover:text-slate-800 hover:border-slate-400 flex items-center justify-center gap-2 focus:border-slate-700 focus:ring-slate-700 transition">
							<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
							<span>Clear</span>
						</button>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</form>
