<script>
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	export let initialQuery = '';
	export let initialType = '';
	export let initialRooms = '';
	export let initialPriceMin = '';
	export let initialPriceMax = '';
	export let propertyTypes = [];
	export let compact = false;

	let query = initialQuery;
	let propertyTypeId = initialType;
	let rooms = initialRooms;
	let priceMin = initialPriceMin;
	let priceMax = initialPriceMax;
	let showFilters = !compact;

	function handleSearch(event) {
		event.preventDefault();

		const params = new URLSearchParams();
		if (query) params.set('q', query);
		if (propertyTypeId) params.set('type', propertyTypeId);
		if (rooms) params.set('rooms', rooms);
		if (priceMin) params.set('min', priceMin);
		if (priceMax) params.set('max', priceMax);

		const searchString = params.toString();
		goto(resolve(`/listings${searchString ? '?' + searchString : ''}`));
	}
</script>

<form on:submit={handleSearch} class="w-full">
	<!-- Main Search Bar -->
	<div
		class="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg md:flex-row md:items-center"
	>
		<!-- Location Search -->
		<div class="flex-1">
			<label for="search-location" class="sr-only">Search by city or street</label>
			<div class="relative">
				<span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
				<input
					id="search-location"
					type="text"
					bind:value={query}
					placeholder="Search by city or street..."
					class="w-full rounded-lg border-slate-300 py-3 pl-10 pr-4 focus:border-slate-600 focus:ring-slate-600"
				/>
			</div>
		</div>

		<!-- Filter Toggle (Mobile) -->
		{#if compact}
			<button
				type="button"
				on:click={() => (showFilters = !showFilters)}
				class="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 md:hidden"
			>
				{showFilters ? 'Hide' : 'Show'} Filters
			</button>
		{/if}

		<!-- Search Button -->
		<button
			type="submit"
			class="rounded-lg bg-slate-800 px-6 py-3 font-semibold text-white hover:bg-slate-700 md:px-8"
		>
			Search
		</button>
	</div>

	<!-- Filters -->
	{#if showFilters}
		<div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
			<!-- Property Type -->
			<div>
				<label for="property-type" class="mb-1 block text-sm font-medium text-slate-700">
					Property Type
				</label>
				<select
					id="property-type"
					bind:value={propertyTypeId}
					class="w-full rounded-lg border-slate-300 focus:border-slate-600 focus:ring-slate-600"
				>
					<option value="">All Types</option>
					{#each propertyTypes as type}
						<option value={type.id}>{type.icon} {type.name}</option>
					{/each}
				</select>
			</div>

			<!-- Rooms -->
			<div>
				<label for="rooms" class="mb-1 block text-sm font-medium text-slate-700">Rooms</label>
				<select
					id="rooms"
					bind:value={rooms}
					class="w-full rounded-lg border-slate-300 focus:border-slate-600 focus:ring-slate-600"
				>
					<option value="">Any</option>
					<option value="1">1+</option>
					<option value="2">2+</option>
					<option value="3">3+</option>
					<option value="4">4+</option>
					<option value="5">5+</option>
				</select>
			</div>

			<!-- Price Range -->
			<div>
				<label for="price-range" class="mb-1 block text-sm font-medium text-slate-700">
					Price Range
				</label>
				<div class="flex gap-2">
					<input
						type="number"
						bind:value={priceMin}
						placeholder="Min"
						class="w-1/2 rounded-lg border-slate-300 focus:border-slate-600 focus:ring-slate-600"
					/>
					<input
						type="number"
						bind:value={priceMax}
						placeholder="Max"
						class="w-1/2 rounded-lg border-slate-300 focus:border-slate-600 focus:ring-slate-600"
					/>
				</div>
			</div>
		</div>
	{/if}
</form>
