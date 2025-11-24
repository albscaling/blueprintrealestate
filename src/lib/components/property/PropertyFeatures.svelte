<script>
	let { property } = $props();

	// Group features for better display
	const mainFeatures = $derived(
		[
			{ value: property.rooms, label: 'Rooms', icon: 'home' },
			{ value: property.bedrooms, label: 'Bedrooms', icon: 'bed' },
			{ value: property.bathrooms, label: 'Bathrooms', icon: 'bath' },
			{ value: property.m2_living, label: 'Living Area', unit: 'm²', icon: 'square' }
		].filter(f => f.value)
	);

	const areaFeatures = $derived(
		[
			{ value: property.m2_neto, label: 'Net Area', unit: 'm²' },
			{ value: property.m2_bruto, label: 'Gross Area', unit: 'm²' },
			{ value: property.floors, label: 'Floors' },
			{ value: property.year_built, label: 'Year Built' }
		].filter(f => f.value)
	);

	const amenities = $derived(
		[
			{ key: 'listing_type', label: 'Listing', value: property.listing_type === 'rent' ? 'For Rent' : property.listing_type === 'sale' ? 'For Sale' : null },
			{ key: 'parking', label: 'Parking', value: property.parking, boolean: true },
			{ key: 'garden', label: 'Garden', value: property.garden, boolean: true },
			{ key: 'pool', label: 'Pool', value: property.pool, boolean: true },
			{ key: 'balcony', label: 'Balcony', value: property.balcony, boolean: true },
			{ key: 'elevator', label: 'Elevator', value: property.elevator, boolean: true },
			{ key: 'furnished', label: 'Furnished', value: property.furnished, boolean: true },
			{ key: 'parking_spaces', label: 'Parking Spaces', value: property.parking_spaces },
			{ key: 'heating_type', label: 'Heating', value: property.heating_type, capitalize: true },
			{ key: 'energy_class', label: 'Energy Class', value: property.energy_class, uppercase: true }
		].filter(a => a.value !== null && a.value !== undefined)
	);

	function formatValue(amenity) {
		if (amenity.boolean) return amenity.value ? 'Yes' : 'No';
		if (amenity.capitalize) return amenity.value.charAt(0).toUpperCase() + amenity.value.slice(1);
		if (amenity.uppercase) return amenity.value.toUpperCase();
		return amenity.value;
	}
</script>

<!-- Key Features -->
{#if mainFeatures.length > 0 || areaFeatures.length > 0}
	<div class="bg-white rounded-xl shadow-sm p-6">
		<h2 class="text-xl font-bold text-slate-900 mb-4">Key Features</h2>
		<div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
			{#each [...mainFeatures, ...areaFeatures] as feature}
				<div class="text-center p-4 bg-slate-50 rounded-lg">
					<div class="text-2xl font-bold text-slate-800">
						{feature.value}{feature.unit || ''}
					</div>
					<div class="text-sm text-slate-600 mt-1">{feature.label}</div>
				</div>
			{/each}
		</div>
	</div>
{/if}

<!-- Additional Details -->
{#if amenities.length > 0}
	<div class="bg-white rounded-xl shadow-sm p-6">
		<h2 class="text-xl font-bold text-slate-900 mb-4">Additional Details</h2>
		<div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
			{#each amenities as amenity}
				<div class="flex justify-between py-3 border-b border-slate-200">
					<span class="text-slate-600">{amenity.label}</span>
					<span class="font-medium text-slate-900">{formatValue(amenity)}</span>
				</div>
			{/each}
		</div>
	</div>
{/if}
