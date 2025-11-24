<script>
	let { data } = $props();
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { supabase } from '$lib/supabaseClient';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Map from '$lib/components/Map.svelte';

	let { property, propertyTypes } = data;
	let submitting = $state(false);
	let deleteConfirm = $state(false);
	let formError = $state('');
	let formOk = $state('');
	let accessToken = $state('');
	let selectedFiles = $state([]);
	let mediaPreviews = $state([]);
	let uploading = $state(false);
	let existingMedia = $state(property.media_urls || []);
	let mediaToDelete = $state([]);
	let selectedLocation = $state(property.latitude && property.longitude 
		? { lat: property.latitude, lng: property.longitude }
		: null);

	function handleFileSelect(event) {
		const files = Array.from(event.target.files || []);
		selectedFiles = files;
		
		// Generate previews for both images and videos
		mediaPreviews = [];
		files.forEach((file) => {
			const isVideo = file.type.startsWith('video/');
			if (isVideo) {
				const url = URL.createObjectURL(file);
				mediaPreviews = [...mediaPreviews, { url, name: file.name, type: 'video' }];
			} else {
				const reader = new FileReader();
				reader.onload = (e) => {
					mediaPreviews = [...mediaPreviews, { url: e.target.result, name: file.name, type: 'image' }];
				};
				reader.readAsDataURL(file);
			}
		});
	}

	function removePreview(index) {
		// Revoke object URL if it's a video
		if (mediaPreviews[index]?.type === 'video') {
			URL.revokeObjectURL(mediaPreviews[index].url);
		}
		mediaPreviews = mediaPreviews.filter((_, i) => i !== index);
		selectedFiles = selectedFiles.filter((_, i) => i !== index);
		
		// Update the file input
		const dt = new DataTransfer();
		selectedFiles.forEach(file => dt.items.add(file));
		const fileInput = document.getElementById('media');
		if (fileInput) fileInput.files = dt.files;
	}

	function handleLocationSelect(coords) {
		selectedLocation = coords;
	}

	function deleteExistingMedia(url) {
		existingMedia = existingMedia.filter(m => m !== url);
		mediaToDelete = [...mediaToDelete, url];
	}

	onMount(async () => {
		const { data: session } = await supabase.auth.getSession();
		accessToken = session.session?.access_token || '';
	});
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
		enctype="multipart/form-data"
		use:enhance={() => {
			submitting = true;
			uploading = true;
			return async ({ result, update }) => {
				if (result.type === 'failure') {
					formError = result.data?.error || 'Update failed';
					formOk = '';
					submitting = false;
					uploading = false;
					return;
				}
				await update();
				formError = '';
				formOk = 'Saved successfully';
				submitting = false;
				uploading = false;
				setTimeout(() => location.reload(), 800);
			};
		}}
		class="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
	>
		<input type="hidden" name="access_token" value={accessToken} />
		{#if formError}
			<div class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</div>
		{/if}
		{#if formOk}
			<div class="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{formOk}</div>
		{/if}
		{#if selectedLocation}
			<input type="hidden" name="latitude" value={selectedLocation.lat} />
			<input type="hidden" name="longitude" value={selectedLocation.lng} />
		{/if}		{#each mediaToDelete as url}
			<input type="hidden" name="mediaToDelete" value={url} />
		{/each}		<!-- Basic Info -->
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
							min="0"
							value={property.rooms || ''}
							placeholder="3"
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="bedrooms" class="block text-sm font-medium text-slate-700">Bedrooms</label>
						<input
							id="bedrooms"
							name="bedrooms"
							type="number"
							min="0"
							bind:value={property.bedrooms}
							placeholder="2"
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="bathrooms" class="block text-sm font-medium text-slate-700">Bathrooms</label>
						<input
							id="bathrooms"
							name="bathrooms"
							type="number"
							min="0"
							bind:value={property.bathrooms}
							placeholder="1"
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="floors" class="block text-sm font-medium text-slate-700">Floors</label>
						<input
							id="floors"
							name="floors"
							type="number"
							min="0"
							value={property.floors || ''}
							placeholder="2"
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="m2_living" class="block text-sm font-medium text-slate-700">Living Area (m²)</label>
						<input
							id="m2_living"
							name="m2_living"
							type="number"
							min="0"
							step="0.01"
							value={property.m2_living || ''}
							placeholder="120.50"
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="m2_neto" class="block text-sm font-medium text-slate-700">Net Area (m²)</label>
						<input
							id="m2_neto"
							name="m2_neto"
							type="number"
							min="0"
							step="0.01"
							value={property.m2_neto || ''}
							placeholder="100.00"
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="m2_bruto" class="block text-sm font-medium text-slate-700">Gross Area (m²)</label>
						<input
							id="m2_bruto"
							name="m2_bruto"
							type="number"
							min="0"
							step="0.01"
							value={property.m2_bruto || ''}
							placeholder="140.00"
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="year_built" class="block text-sm font-medium text-slate-700">Year Built</label>
						<input
							id="year_built"
							name="year_built"
							type="number"
							min="1800"
							max={new Date().getFullYear() + 5}
							value={property.year_built || ''}
							placeholder="2020"
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						/>
					</div>
					<div>
						<label for="month_built" class="block text-sm font-medium text-slate-700">Month Built</label>
						<select
							id="month_built"
							name="month_built"
							bind:value={property.month_built}
							class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
						>
							<option value="">Select month</option>
							<option value="1">January</option>
							<option value="2">February</option>
							<option value="3">March</option>
							<option value="4">April</option>
							<option value="5">May</option>
							<option value="6">June</option>
							<option value="7">July</option>
							<option value="8">August</option>
							<option value="9">September</option>
							<option value="10">October</option>
							<option value="11">November</option>
							<option value="12">December</option>
						</select>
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

			<!-- Location -->
			<div class="space-y-4">
				<h3 class="text-lg font-semibold text-slate-900">Location</h3>
				
				<div>
					<label for="location" class="block text-sm font-medium text-slate-700">Address/Location *</label>
					<input
						id="location"
						name="location"
						required
						value={property.location}
						placeholder="Street, City"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
					/>
				</div>

				<div>
					<div class="block text-sm font-medium text-slate-700 mb-2">
						Pick Location on Map
						{#if selectedLocation}
							<span class="text-green-600 text-xs ml-2">
								✓ Location selected
							</span>
						{/if}
					</div>
					<div class="h-96 rounded-lg overflow-hidden border border-slate-300">
						<Map
							interactive={true}
							latitude={selectedLocation?.lat || 42.0687}
							longitude={selectedLocation?.lng || 19.5126}
							zoom={12}
							onLocationSelect={handleLocationSelect}
						/>
					</div>
					<p class="mt-1 text-xs text-slate-500">Click on the map to update the property location</p>
				</div>
			</div>

			<!-- Property Media (Images & Videos) -->
			<div class="space-y-4">
				<h3 class="text-lg font-semibold text-slate-900">Property Media</h3>
				
				<!-- Existing Media -->
				{#if existingMedia.length > 0}
					<div>
						<div class="block text-sm font-medium text-slate-700 mb-2">
							Current Media ({existingMedia.length})
						</div>
						<div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
							{#each existingMedia as mediaUrl}
								{@const isVideo = mediaUrl.includes('/videos/') || /\.(mp4|webm|ogg|mov|avi|mkv)(\?|$)/i.test(mediaUrl)}
								<div class="relative group">
									{#if isVideo}
										<video
											src={mediaUrl}
											controls
											class="w-full h-32 object-cover rounded-lg border-2 border-slate-200"
											preload="metadata"
										>
											<track kind="captions" />
										</video>
									{:else}
										<img
											src={mediaUrl}
											alt="Property media"
											class="w-full h-32 object-cover rounded-lg border-2 border-slate-200"
										/>
									{/if}
									<button
										type="button"
										onclick={() => deleteExistingMedia(mediaUrl)}
										class="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
										title="Delete media"
									>
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
										</svg>
									</button>
								</div>
							{/each}
						</div>
					</div>
				{:else}
					<p class="text-sm text-slate-500">No existing media</p>
				{/if}
				
				<!-- Add New Media -->
				<div>
					<label class="block text-sm font-medium text-slate-700 mb-2" for="media">
						Add New Images & Videos
					</label>
				<input
					id="media"
					name="media"
					type="file"
					accept="image/*,video/*"
					multiple
					onchange={handleFileSelect}
					class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
				/>
				<p class="mt-1 text-xs text-slate-500">Upload new images or videos to add to this property</p>
				
				{#if mediaPreviews.length > 0}
					<div class="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
						{#each mediaPreviews as preview, index}
							<div class="relative group">
								{#if preview.type === 'video'}
									<video
										src={preview.url}
										controls
										class="w-full h-32 object-cover rounded-lg border-2 border-slate-200"
										preload="metadata"
									>
										<track kind="captions" />
									</video>
								{:else}
									<img
										src={preview.url}
										alt={preview.name}
										class="w-full h-32 object-cover rounded-lg border-2 border-slate-200"
									/>
								{/if}
								<button
									type="button"
									onclick={() => removePreview(index)}
									class="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
									title="Remove {preview.type}"
								>
									<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
									</svg>
								</button>
								<p class="mt-1 text-xs text-slate-600 truncate">{preview.name}</p>
							</div>
						{/each}
					</div>
					<p class="mt-2 text-sm text-slate-600">
						{mediaPreviews.length} new file{mediaPreviews.length > 1 ? 's' : ''} selected
					</p>
				{/if}
				</div>
			</div>

			<!-- Map -->
			<div style="display: none;">
				<!-- Hidden div - location handled above -->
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
