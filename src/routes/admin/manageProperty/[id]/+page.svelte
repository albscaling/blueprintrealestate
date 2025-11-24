<script>
	let { data } = $props();
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Map from '$lib/components/Map.svelte';

	let { property, propertyTypes } = data;
	let submitting = $state(false);
	let deleteConfirm = $state(false);
	let formError = $state('');
	let formOk = $state('');
	let selectedLocation = $state(property.latitude && property.longitude 
		? { lat: property.latitude, lng: property.longitude }
		: null);

	function handleLocationSelect(coords) {
		selectedLocation = coords;
	}
</script>

<svelte:head>
	<title>Edit Property | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />

	<div class="mx-auto max-w-7xl px-4 pt-28 pb-8 sm:px-6 lg:px-8">
		<!-- Header -->
		<div class="mb-8">
			<h1 class="text-3xl font-bold text-slate-800">Edit Property</h1>
			<p class="mt-1 text-slate-500">Update property details</p>
		</div>

		<!-- Edit Form -->
		<form
			method="post"
			action="?/update"
			use:enhance={() => {
				submitting = true;
				return async ({ result, update }) => {
					if (result.type === 'failure') {
						formError = result.data?.error || 'Update failed';
						formOk = '';
						submitting = false;
						return;
					}
					await update();
					formError = '';
					formOk = 'Saved successfully';
					submitting = false;
					location.reload();
				};
			}}
			class="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
		>
			{#if formError}
				<div class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</div>
			{/if}
			{#if formOk}
				<div class="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{formOk}</div>
			{/if}
			{#if selectedLocation}
				<input type="hidden" name="latitude" value={selectedLocation.lat} />
				<input type="hidden" name="longitude" value={selectedLocation.lng} />
			{/if}

			<!-- Basic Info -->
			<div class="space-y-4">
				<h3 class="text-lg font-semibold text-slate-900">Basic Information</h3>
				
				<div>
					<label for="title" class="block text-sm font-medium text-slate-700">Title</label>
					<input
						id="title"
						name="title"
						required
						value={property.title}
						class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
					/>
				</div>

				<div>
					<label for="description" class="block text-sm font-medium text-slate-700">Description</label>
					<textarea
						id="description"
						name="description"
						rows="4"
						required
						bind:value={property.description}
						class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
					></textarea>
				</div>

				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div>
						<label for="price" class="block text-sm font-medium text-slate-700">Price ($)</label>
						<input
							id="price"
							name="price"
							type="number"
							required
							value={property.price}
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>


				<div>
					<label for="property_type_id" class="block text-sm font-medium text-slate-700">Property Type</label>
					<select
						id="property_type_id"
						name="property_type_id"
						required
						bind:value={property.property_type_id}
						class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
					>
						{#each propertyTypes as type}
							<option value={type.id}>{type.name}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="listing_type" class="block text-sm font-medium text-slate-700">Listing Type</label>
					<select
						id="listing_type"
						name="listing_type"
						bind:value={property.listing_type}
						class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
					>
						<option value="sale">For Sale</option>
						<option value="rent">For Rent</option>
					</select>
				</div>
			</div>
				<div>
					<label for="location" class="block text-sm font-medium text-slate-700">Location</label>
					<input
						id="location"
						name="location"
						required
						value={property.location}
						placeholder="e.g., Tirana, Albania"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
					/>
				</div>
			</div>

			<!-- Property Details -->
			<div class="space-y-4">
				<h3 class="text-lg font-semibold text-slate-900">Property Details</h3>
				
				<div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
					<div>
						<label for="rooms" class="block text-sm font-medium text-slate-700">Rooms</label>
						<input
							id="rooms"
							name="rooms"
							type="number"
							value={property.rooms || ''}
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="bedrooms" class="block text-sm font-medium text-slate-700">Bedrooms</label>
						<input
							id="bedrooms"
							name="bedrooms"
							type="number"
							bind:value={property.bedrooms}
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="bathrooms" class="block text-sm font-medium text-slate-700">Bathrooms</label>
						<input
							id="bathrooms"
							name="bathrooms"
							type="number"
							bind:value={property.bathrooms}
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="m2_living" class="block text-sm font-medium text-slate-700">Living (m²)</label>
						<input
							id="m2_living"
							name="m2_living"
							type="number"
							step="0.01"
							value={property.m2_living || ''}
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="year_built" class="block text-sm font-medium text-slate-700">Year Built</label>
						<input
							id="year_built"
							name="year_built"
							type="number"
							value={property.year_built || ''}
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="floors" class="block text-sm font-medium text-slate-700">Floors</label>
						<input
							id="floors"
							name="floors"
							type="number"
							value={property.floors || ''}
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
				</div>
			</div>

			<!-- Amenities -->
			<div class="space-y-4">
				<h3 class="text-lg font-semibold text-slate-900">Amenities</h3>
				<div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
					<label class="flex items-center gap-2">
						<input type="checkbox" name="parking" checked={property.parking} class="rounded border-slate-300" />
						<span class="text-sm text-slate-700">Parking</span>
					</label>
					<label class="flex items-center gap-2">
						<input type="checkbox" name="garden" checked={property.garden} class="rounded border-slate-300" />
						<span class="text-sm text-slate-700">Garden</span>
					</label>
					<label class="flex items-center gap-2">
						<input type="checkbox" name="pool" checked={property.pool} class="rounded border-slate-300" />
						<span class="text-sm text-slate-700">Pool</span>
					</label>
					<label class="flex items-center gap-2">
						<input type="checkbox" name="balcony" checked={property.balcony} class="rounded border-slate-300" />
						<span class="text-sm text-slate-700">Balcony</span>
					</label>
					<label class="flex items-center gap-2">
						<input type="checkbox" name="elevator" checked={property.elevator} class="rounded border-slate-300" />
						<span class="text-sm text-slate-700">Elevator</span>
					</label>
					<label class="flex items-center gap-2">
						<input type="checkbox" name="furnished" checked={property.furnished} class="rounded border-slate-300" />
						<span class="text-sm text-slate-700">Furnished</span>
					</label>
				</div>
			</div>

			<!-- Map -->
			<div>
				<div class="block text-sm font-medium text-slate-700 mb-2">Location on Map</div>
				<div class="rounded-lg overflow-hidden border border-slate-300 h-80">
					<Map
						interactive={true}
						center={selectedLocation ? [selectedLocation.lat, selectedLocation.lng] : [41.3275, 19.8187]}
						zoom={12}
						marker={selectedLocation}
						onLocationSelect={handleLocationSelect}
					/>
				</div>
			</div>

			<!-- Actions -->
			<div class="flex justify-between items-center gap-3 pt-4 border-t border-slate-200">
			<div>
				{#if !deleteConfirm}
					<button
						type="button"
						onclick={() => deleteConfirm = true}
						class="rounded-lg border border-red-300 bg-white px-6 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
					>
						Delete Property
					</button>
				{:else}
					<div class="flex gap-2">
						<button
							type="button"
							formaction="?/delete"
							onclick={async () => {
								const form = document.createElement('form');
								form.method = 'post';
								form.action = '?/delete';
								document.body.appendChild(form);
								form.submit();
							}}
							class="rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700"
						>
							Confirm Delete
						</button>
						<button
							type="button"
							onclick={() => deleteConfirm = false}
							class="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
						>
							Cancel
						</button>
					</div>
				{/if}
			</div>				<div class="flex gap-3">
					<a href="/admin" class="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</a>
					<button type="submit" disabled={submitting} class="rounded-lg bg-slate-800 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60">
						{submitting ? 'Saving...' : 'Save Changes'}
					</button>
				</div>
			</div>
		</form>
	</div>

	<Footer />
</div>
