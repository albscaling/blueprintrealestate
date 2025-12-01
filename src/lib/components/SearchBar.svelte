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
		compact = false,
		initialCity = '',
		initialNeighborhoods = []
	} = $props();

	let query = $state(initialQuery);
	let propertyTypeId = $state(initialType);
	let listingType = $state(initialListing);
	let rooms = $state(initialRooms);
	let priceMin = $state(initialPriceMin);
	let priceMax = $state(initialPriceMax);
	let showFilters = $state(!compact);
	let showLocationDropdown = $state(false);
	let dropdownRef = $state(null);
	
	let selectedCities = $state([]);
	let selectedNeighborhoods = $state([]);

	const cityNeighborhoods = [
		{
			city: 'Shkodër',
			neighborhoods: ['Gjuhadol', 'Parrucë', 'Rus', 'Dobraç', 'Kiras']
		},
		{
			city: 'Velipojë',
			neighborhoods: ['Velipojë Beach']
		},
		{
			city: 'Tirana',
			neighborhoods: ['Blloku', 'Tirana e Re', 'Don Bosko', 'Ali Demi', 'Kombinat', 'Laprakë', 'Selitë']
		},
		{
			city: 'Shëngjin',
			neighborhoods: ['Rana e Hedhun', 'Shëngjin Beach']
		}
	];

	// Initialize from URL params
	$effect(() => {
		if (initialCity && selectedCities.length === 0) {
			selectedCities = initialCity.split(',').filter(Boolean);
		}
	});

	$effect(() => {
		if (initialNeighborhoods.length > 0 && selectedNeighborhoods.length === 0) {
			selectedNeighborhoods = [...initialNeighborhoods];
		}
	});

	function handleCityCheckbox(cityName) {
		if (selectedCities.includes(cityName)) {
			// City is checked - add all its neighborhoods
			const found = cityNeighborhoods.find(c => c.city === cityName);
			if (found) {
				for (const n of found.neighborhoods) {
					if (!selectedNeighborhoods.includes(n)) {
						selectedNeighborhoods = [...selectedNeighborhoods, n];
					}
				}
			}
		} else {
			// City is unchecked - remove all its neighborhoods
			const found = cityNeighborhoods.find(c => c.city === cityName);
			if (found) {
				selectedNeighborhoods = selectedNeighborhoods.filter(n => !found.neighborhoods.includes(n));
			}
		}
	}

	function handleNeighborhoodCheckbox(neighborhood, cityName) {
		// Check if all neighborhoods of a city are now selected
		const found = cityNeighborhoods.find(c => c.city === cityName);
		if (found) {
			if (found.neighborhoods.every(n => selectedNeighborhoods.includes(n))) {
				// All neighborhoods selected - check the city
				if (!selectedCities.includes(cityName)) {
					selectedCities = [...selectedCities, cityName];
				}
			} else {
				// Not all neighborhoods selected - uncheck the city
				selectedCities = selectedCities.filter(c => c !== cityName);
			}
		}
	}

	function handleClickOutside(event) {
		if (showLocationDropdown && dropdownRef && !dropdownRef.contains(event.target)) {
			showLocationDropdown = false;
		}
	}

	onMount(() => {
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	});

	function handleSearch(event) {
		event.preventDefault();

		const params = new URLSearchParams();
		if (query) params.set('q', query);
		if (propertyTypeId) params.set('type', propertyTypeId);
		if (listingType) params.set('listing', listingType);
		if (rooms) params.set('rooms', rooms);
		if (priceMin) params.set('min', priceMin);
		if (priceMax) params.set('max', priceMax);
		if (selectedCities.length > 0) params.set('city', selectedCities.join(','));
		if (selectedNeighborhoods.length > 0) params.set('neighborhoods', selectedNeighborhoods.join(','));

		const searchString = params.toString();
		goto(resolve(`/listings${searchString ? '?' + searchString : ''}`));
	}
</script>

<form onsubmit={handleSearch} class="w-full">
	<div class="rounded-2xl bg-white/30 border border-white/40 shadow-xl backdrop-blur-md p-6 space-y-6 transition-colors">
		<!-- Main large search bar (input + button side by side) -->
		<div>
			<label for="search-location" class="mb-2 block text-xs font-semibold tracking-wide text-slate-600">Search Location</label>
			<div class="flex gap-3">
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
					<button type="submit" class="h-14 px-8 rounded-xl bg-linear-to-r from-slate-800 to-slate-700 text-sm font-semibold text-white shadow-sm hover:from-slate-700 hover:to-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-600 flex items-center gap-2">
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
						<span>Search</span>
					</button>
				</div>
			</div>
		</div>

		<!-- Filters grid below -->
		{#if showFilters}
			<div class="flex flex-wrap justify-center gap-8">
				<!-- City & Neighborhoods Filter (dropdown with checkboxes) -->
				<div class="flex flex-col items-center text-center w-56 relative" bind:this={dropdownRef}>
					<!-- svelte-ignore a11y_label_has_associated_control -->
					<label class="mb-2 text-xs font-semibold tracking-wide text-slate-600">City & Neighborhood</label>
					<button 
						type="button" 
						class="w-full rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm flex justify-between items-center hover:border-slate-400"
						onclick={() => showLocationDropdown = !showLocationDropdown}
						aria-haspopup="listbox"
						aria-expanded={showLocationDropdown}
					>
						<span class="truncate">
							{#if selectedCities.length === 0 && selectedNeighborhoods.length === 0}
								Select location...
							{:else}
								{selectedCities.concat(selectedNeighborhoods).join(', ')}
							{/if}
						</span>
						<svg class="w-4 h-4 ml-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
						</svg>
					</button>
					
					{#if showLocationDropdown}
						<!-- svelte-ignore a11y_click_events_have_key_events -->
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<div 
							class="absolute z-50 mt-2 w-80 max-h-96 overflow-y-auto bg-white border border-slate-300 rounded-lg shadow-lg p-4 left-1/2 -translate-x-1/2 top-full"
							onclick={(e) => e.stopPropagation()}
						>
							{#each cityNeighborhoods as cityGroup}
								<div class="mb-4 last:mb-0">
									<label class="font-bold flex items-center gap-2 mb-2 cursor-pointer hover:text-slate-700">
										<input 
											type="checkbox" 
											bind:group={selectedCities} 
											value={cityGroup.city}
											onchange={() => handleCityCheckbox(cityGroup.city)}
											class="rounded border-slate-300 text-slate-700 focus:ring-slate-700"
										/>
										{cityGroup.city}
									</label>
									<div class="ml-6 mt-1 flex flex-col gap-1">
										{#each cityGroup.neighborhoods as neighborhood}
											<label class="flex items-center gap-2 text-sm cursor-pointer hover:text-slate-700">
												<input 
													type="checkbox" 
													bind:group={selectedNeighborhoods} 
													value={neighborhood}
													onchange={() => handleNeighborhoodCheckbox(neighborhood, cityGroup.city)}
													class="rounded border-slate-300 text-slate-700 focus:ring-slate-700"
												/>
												{neighborhood}
											</label>
										{/each}
									</div>
								</div>
							{/each}
							<button 
								type="button" 
								class="mt-3 w-full px-4 py-2 rounded bg-slate-700 text-white text-sm font-semibold hover:bg-slate-800 transition"
								onclick={() => showLocationDropdown = false}
							>
								Done
							</button>
						</div>
					{/if}
				</div>

				<!-- Listing Type -->
				<div class="flex flex-col items-center text-center w-40">
					<label for="listing-type" class="mb-2 text-xs font-semibold tracking-wide text-slate-600">Listing Type</label>
					<select id="listing-type" bind:value={listingType} class="w-full rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm focus:border-slate-700 focus:ring-slate-700">
						<option value="">Sale or Rent</option>
						<option value="sale">For Sale</option>
						<option value="rent">For Rent</option>
					</select>
				</div>

				<!-- Property Type -->
				<div class="flex flex-col items-center text-center w-40">
					<label for="property-type" class="mb-2 text-xs font-semibold tracking-wide text-slate-600">Property Type</label>
					<select id="property-type" bind:value={propertyTypeId} class="w-full rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm focus:border-slate-700 focus:ring-slate-700">
						<option value="">All Types</option>
						{#each propertyTypes as type}
							<option value={type.id}>{type.icon} {type.name}</option>
						{/each}
					</select>
				</div>

				<!-- Rooms -->
				<div class="flex flex-col items-center text-center w-40">
					<label for="rooms" class="mb-2 text-xs font-semibold tracking-wide text-slate-600">Rooms</label>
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
				<div class="flex flex-col items-center text-center w-56">
					<label for="price-min" class="mb-2 text-xs font-semibold tracking-wide text-slate-600">Price Range (€)</label>
					<div class="flex gap-2 w-full">
						<input id="price-min" type="number" bind:value={priceMin} placeholder="Minimum" class="w-1/2 rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm focus:border-slate-700 focus:ring-slate-700" />
						<input id="price-max" type="number" bind:value={priceMax} placeholder="Maximum" class="w-1/2 rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm focus:border-slate-700 focus:ring-slate-700" />
					</div>
				</div>

				<!-- Clear Button (if any filter active) -->
				{#if propertyTypeId || listingType || rooms || priceMin || priceMax || selectedCities.length > 0 || selectedNeighborhoods.length > 0}
					<div class="flex flex-col items-center text-center w-32 justify-between">
						<span class="mb-2 text-xs font-semibold tracking-wide text-slate-600">Reset</span>
						<button type="button" aria-label="Clear filters" onclick={() => { propertyTypeId=''; listingType=''; rooms=''; priceMin=''; priceMax=''; selectedCities=[]; selectedNeighborhoods=[]; }} class="w-full rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm shadow-sm text-slate-600 hover:text-slate-800 flex items-center justify-center gap-2 focus:border-slate-700 focus:ring-slate-700">
							<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
							<span>Clear</span>
						</button>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</form>
