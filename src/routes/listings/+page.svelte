<script>
	import { onMount, untrack } from 'svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import SearchBar from '$lib/components/SearchBar.svelte';
	import PropertyCard from '$lib/components/PropertyCard.svelte';
	import { searchProperties, getPropertyTypes, SORT_OPTIONS } from '$lib/services/search';
	import { locale } from '$lib/stores/locale';

	let properties = $state([]);
	let propertyTypes = $state([]);
	let loading = $state(true);
	let totalCount = $state(0);
	let currentPage = $state(1);
	const propertiesPerPage = 12;
	
	let currentLocale = $state('sq');
	locale.subscribe(value => {
		currentLocale = value;
	});

	// Filter state from URL
	let query = $state('');
	let selectedTypeId = $state('');
	let listingType = $state('');
	let minRooms = $state('');
	let minPrice = $state('');
	let maxPrice = $state('');
	let sortBy = $state('created_at_desc');
	let sortOrder = $state('desc');
	let mobileFiltersOpen = $state(false);

	async function loadPropertyTypes() {
		const { data } = await getPropertyTypes();
		if (data) {
			propertyTypes = data;
		}
	}

	async function loadProperties(params = null) {
		loading = true;

		// If params provided, use them directly; otherwise use state
		const searchParams = params || {
			query: query || undefined,
			propertyTypeId: selectedTypeId || undefined,
			listingType: listingType || undefined,
			rooms: minRooms ? parseInt(minRooms) : undefined,
			priceMin: minPrice ? parseFloat(minPrice) : undefined,
			priceMax: maxPrice ? parseFloat(maxPrice) : undefined,
			sortBy: sortBy || 'created_at_desc',
			page: currentPage || 1
		};

		const offset = ((params?.page || currentPage) - 1) * propertiesPerPage;
		const sortOption = SORT_OPTIONS.find(opt => opt.value === (params?.sortBy || sortBy));
		
		const { data, count } = await searchProperties({
			...searchParams,
			query: searchParams.query,
			propertyTypeId: searchParams.propertyTypeId,
			listingType: searchParams.listingType,
			rooms: searchParams.rooms,
			priceMin: searchParams.priceMin,
			priceMax: searchParams.priceMax,
			city: searchParams.city,
			neighborhoods: searchParams.neighborhoods,
			sortBy: (sortOption && sortOption.field) || 'created_at',
			sortOrder: (sortOption && sortOption.order) || 'desc',
			limit: propertiesPerPage,
			offset
		});

		properties = data || [];
		totalCount = count || 0;
		loading = false;
	}

	function applyFilters() {
		const params = new URLSearchParams();
		if (query) params.set('q', query);
		if (selectedTypeId) params.set('type', selectedTypeId);
		if (listingType) params.set('listing', listingType);
		if (minRooms) params.set('rooms', minRooms);
		if (minPrice) params.set('priceMin', minPrice);
		if (maxPrice) params.set('priceMax', maxPrice);
		// Only include city if selected
		if (selectedCity) {
			params.set('city', selectedCity);
		} 
		// Only include neighborhoods if city is NOT selected
		else if (selectedNeighborhoods.length > 0) {
			params.set('neighborhoods', selectedNeighborhoods.join(','));
		}
		if (sortBy !== 'created_at_desc') params.set('sort', sortBy);
		params.set('page', '1'); // Reset to first page
		
		goto(`/listings?${params.toString()}`, { replaceState: false });
	}

	function clearFilters() {
		query = '';
		selectedTypeId = '';
		minRooms = '';
		minPrice = '';
		maxPrice = '';
		sortBy = 'created_at_desc';
		currentPage = 1;
		goto('/listings', { replaceState: false });
	}

	function changePage(newPage) {
		const params = new URLSearchParams($page.url.searchParams);
		params.set('page', newPage.toString());
		goto(`/listings?${params.toString()}`, { replaceState: false });
	}

	function changeSorting(newSort) {
		const params = new URLSearchParams($page.url.searchParams);
		if (newSort !== 'created_at_desc') {
			params.set('sort', newSort);
		} else {
			params.delete('sort');
		}
		params.set('page', '1');
		goto(`/listings?${params.toString()}`, { replaceState: false });
	}

	// Reactive: reload when URL changes
	$effect(() => {
		const params = $page.url.searchParams;
		
		// Use untrack to prevent infinite loop when updating state
		untrack(() => {
			// Read params directly
			const urlQuery = params.get('q') || '';
			const urlTypeId = params.get('type') || '';
			const urlListingType = params.get('listing') || '';
			const urlMinRooms = params.get('rooms') || '';
			const urlMinPrice = params.get('priceMin') || params.get('min') || '';
			const urlMaxPrice = params.get('priceMax') || params.get('max') || '';
			const urlSortBy = params.get('sort') || 'created_at_desc';
			const urlPage = parseInt(params.get('page') || '1');
			
			// Update state without triggering reactivity
			query = urlQuery;
			selectedTypeId = urlTypeId;
			listingType = urlListingType;
			minRooms = urlMinRooms;
			minPrice = urlMinPrice;
			maxPrice = urlMaxPrice;
			sortBy = urlSortBy;
			currentPage = urlPage;
			
			// Load properties with URL params
			loadProperties({
				query: urlQuery || undefined,
				propertyTypeId: urlTypeId || undefined,
				listingType: urlListingType || undefined,
				rooms: urlMinRooms ? parseInt(urlMinRooms) : undefined,
				priceMin: urlMinPrice ? parseFloat(urlMinPrice) : undefined,
				priceMax: urlMaxPrice ? parseFloat(urlMaxPrice) : undefined,
				sortBy: urlSortBy,
				page: urlPage
			});
		});
	});

	onMount(() => {
		loadPropertyTypes();
		// Properties will be loaded by the $effect when it runs
	});

	// Calculate pagination
	const totalPages = $derived(Math.ceil(totalCount / propertiesPerPage));
	const hasFilters = $derived(query || selectedTypeId || listingType || minRooms || minPrice || maxPrice);
</script>

<svelte:head>
	<title>Property Listings | Blueprint Real Estate</title>
	<meta name="description" content="Browse all available properties with advanced search and filters" />
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="public" />

	<!-- Page Header -->
	<div class="bg-white border-b border-slate-200 pt-20">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
			<h1 class="text-4xl font-bold text-slate-900">Property Listings</h1>
			<p class="mt-2 text-slate-600">
				{#if loading}
					Loading properties...
				{:else}
					{totalCount} {totalCount === 1 ? 'property' : 'properties'} found
				{/if}
			</p>
		</div>
	</div>

	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
		<!-- Mobile Filter Toggle Button -->
		<div class="lg:hidden mb-4">
			<button
				onclick={() => mobileFiltersOpen = !mobileFiltersOpen}
				class="w-full flex items-center justify-center gap-2 bg-white rounded-xl shadow-sm px-6 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition"
			>
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>
				<span>Filters</span>
				{#if hasFilters}
					<span class="rounded-full bg-slate-900 px-2 py-0.5 text-xs text-white">Active</span>
				{/if}
			</button>
		</div>

		<div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
			<!-- Filters Sidebar (Desktop) / Modal (Mobile) -->
			<div class="lg:col-span-1">
				<!-- Desktop Sidebar -->
				<div class="hidden lg:block bg-white rounded-xl shadow-sm p-6 sticky top-24 space-y-6">
					<div class="flex items-center justify-between">
						<h2 class="text-lg font-bold text-slate-900">Filters</h2>
						{#if hasFilters}
							<button
								onclick={clearFilters}
								class="text-sm text-slate-700 hover:text-slate-900"
							>
								Clear all
							</button>
						{/if}
					</div>

					<!-- Search Query -->
					<div>
						<label for="search-query" class="block text-sm font-medium text-slate-700 mb-2">
							Search Location
						</label>
						<input
							id="search-query"
							type="text"
							bind:value={query}
							placeholder="City, street..."
							class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>

					<!-- Property Type -->
					<div>
						<label for="property-type" class="block text-sm font-medium text-slate-700 mb-2">
							Property Type
						</label>
						<select
							id="property-type"
							bind:value={selectedTypeId}
							class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						>
							<option value="">All Types</option>
							{#each propertyTypes as type}
								<option value={type.id}>{type.name}</option>
							{/each}
						</select>
					</div>

				<!-- Listing Type -->
				<div>
					<label for="listing-type" class="block text-sm font-medium text-slate-700 mb-2">
						Listing Type
					</label>
					<select
						id="listing-type"
						bind:value={listingType}
						class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
					>
						<option value="">Sale or Rent</option>
						<option value="sale">For Sale</option>
						<option value="rent">For Rent</option>
						</select>
					</div>

					<!-- Rooms -->
					<div>
						<label for="min-rooms" class="block text-sm font-medium text-slate-700 mb-2">
							Minimum Rooms
						</label>
						<input
							id="min-rooms"
							type="number"
							min="0"
							bind:value={minRooms}
							placeholder="Any"
							class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>

					<!-- Price Range -->
					<div>
						<div class="block text-sm font-medium text-slate-700 mb-2">
							Price Range (€)
						</div>
						<div class="space-y-2">
							<input
								type="number"
								min="0"
								bind:value={minPrice}
								placeholder="Minimum price"
								class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
							/>
							<input
								type="number"
								min="0"
								bind:value={maxPrice}
								placeholder="Maximum price"
								class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
							/>
						</div>
					</div>

					<!-- Apply Button -->
					<button
						onclick={applyFilters}
						class="w-full bg-slate-800 text-white py-2 rounded-lg hover:bg-slate-700 font-semibold"
					>
						Apply Filters
					</button>
				</div>

				<!-- Mobile Filters Modal -->
				{#if mobileFiltersOpen}
					<!-- Backdrop -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div 
						class="fixed inset-0 bg-black/50 z-40 lg:hidden" 
						onclick={() => mobileFiltersOpen = false}
					></div>
					
					<!-- Modal Content -->
					<div class="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-2xl shadow-xl max-h-[80vh] overflow-y-auto lg:hidden">
						<div class="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
							<h2 class="text-lg font-bold text-slate-900">Filters</h2>
							<button
								onclick={() => mobileFiltersOpen = false}
								class="text-slate-400 hover:text-slate-600"
								aria-label="Close filters"
							>
								<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
							</button>
						</div>

						<div class="p-6 space-y-6">
							<!-- Search Query -->
							<div>
								<label for="mobile-search-query" class="block text-sm font-medium text-slate-700 mb-2">
									Search Location
								</label>
								<input
									id="mobile-search-query"
									type="text"
									bind:value={query}
									placeholder="City, street..."
									class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
								/>
							</div>

							<!-- Property Type -->
							<div>
								<label for="mobile-property-type" class="block text-sm font-medium text-slate-700 mb-2">
									Property Type
								</label>
								<select
									id="mobile-property-type"
									bind:value={selectedTypeId}
									class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
								>
									<option value="">All Types</option>
									{#each propertyTypes as type}
										<option value={type.id}>{type.name}</option>
									{/each}
								</select>
							</div>

							<!-- Listing Type -->
							<div>
								<label for="mobile-listing-type" class="block text-sm font-medium text-slate-700 mb-2">
									Listing Type
								</label>
								<select
									id="mobile-listing-type"
									bind:value={listingType}
									class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
								>
									<option value="">Sale or Rent</option>
									<option value="sale">For Sale</option>
									<option value="rent">For Rent</option>
								</select>
							</div>

							<!-- Minimum Rooms -->
							<div>
								<label for="mobile-rooms" class="block text-sm font-medium text-slate-700 mb-2">
									Minimum Rooms
								</label>
								<input
									id="mobile-rooms"
									type="number"
									min="0"
									bind:value={minRooms}
									placeholder="Any"
									class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
								/>
							</div>

							<!-- Price Range -->
							<div>
								<div class="block text-sm font-medium text-slate-700 mb-2">
									Price Range (€)
								</div>
								<div class="space-y-2">
									<input
										type="number"
										min="0"
										bind:value={minPrice}
										placeholder="Minimum price"
										class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
									/>
									<input
										type="number"
										min="0"
										bind:value={maxPrice}
										placeholder="Maximum price"
										class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
									/>
								</div>
							</div>

							<!-- Action Buttons -->
							<div class="flex gap-3 pt-4 border-t border-slate-200">
								{#if hasFilters}
									<button
										onclick={clearFilters}
										class="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
									>
										Clear All
									</button>
								{/if}
								<button
									onclick={() => { applyFilters(); mobileFiltersOpen = false; }}
									class="flex-1 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
								>
									Apply Filters
								</button>
							</div>
						</div>
					</div>
				{/if}
			</div>

			<!-- Properties Grid -->
			<div class="lg:col-span-3 space-y-6">
			<!-- Sort & View Options -->
			<div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white rounded-xl shadow-sm p-4">
				<div class="text-sm text-slate-600">
					{#if !loading}
						Showing {Math.min((currentPage - 1) * propertiesPerPage + 1, totalCount)}-{Math.min(currentPage * propertiesPerPage, totalCount)} of {totalCount}
					{/if}
				</div>
				<div class="flex items-center gap-2 w-full sm:w-auto">
					<label for="sort-select" class="text-sm text-slate-700 whitespace-nowrap">Sort by:</label>
					<select
						id="sort-select"
						value={sortBy}
						onchange={(e) => changeSorting(e.target.value)}
						class="flex-1 sm:flex-none rounded-md border-slate-300 text-sm focus:border-slate-600 focus:ring-slate-600"
					>
						{#each SORT_OPTIONS as option}
								<option value={option.value}>{currentLocale === 'sq' ? option.labelSq : option.label}</option>
							{/each}
						</select>
					</div>
				</div>

			<!-- Loading State -->
			{#if loading}
				<div class="flex items-center justify-center py-24">
					<div class="text-center">
						<div class="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-800 mx-auto"></div>
						<p class="mt-4 text-slate-600">Loading properties...</p>
						</div>
					</div>
				{:else if properties.length === 0}
				<!-- No Results -->
				<div class="bg-white rounded-xl shadow-sm p-12 text-center">
					<svg class="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
					</svg>
					<h3 class="text-xl font-semibold text-slate-900 mb-2">No Properties Found</h3>
					<p class="text-slate-600 mb-4">Try adjusting your filters or search criteria</p>
					{#if hasFilters}
						<button
							onclick={clearFilters}
							class="inline-block bg-slate-800 text-white px-6 py-2 rounded-lg hover:bg-slate-700"
						>
							Clear Filters
							</button>
						{/if}
					</div>
				{:else}
					<!-- Properties Grid -->
					<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
						{#each properties as property}
							<PropertyCard {property} />
						{/each}
					</div>

				<!-- Pagination -->
				{#if totalPages > 1}
					<div class="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
						<button
							onclick={() => changePage(currentPage - 1)}
							disabled={currentPage === 1}
							class="w-full sm:w-auto px-6 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
						>
							Previous
						</button>
						
						<div class="flex gap-1 flex-wrap justify-center">
							{#each Array(totalPages) as _, i}
								{#if i + 1 === 1 || i + 1 === totalPages || (i + 1 >= currentPage - 1 && i + 1 <= currentPage + 1)}
									<button
										onclick={() => changePage(i + 1)}
										class="px-3 sm:px-4 py-2 border rounded-lg text-sm {currentPage === i + 1 ? 'bg-slate-800 text-white border-slate-800' : 'border-slate-300 hover:bg-slate-50'}"
									>
										{i + 1}
									</button>
								{:else if i + 1 === currentPage - 2 || i + 1 === currentPage + 2}
									<span class="px-2 py-2 text-sm">...</span>
								{/if}
							{/each}
						</div>

						<button
							onclick={() => changePage(currentPage + 1)}
							disabled={currentPage === totalPages}
							class="w-full sm:w-auto px-6 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
						>
							Next
						</button>
					</div>
				{/if}
				{/if}
			</div>
		</div>
	</div>

	<Footer />
</div>
