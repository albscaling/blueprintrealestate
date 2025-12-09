<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { extractRole } from '$lib/services/auth';
	import { page } from '$app/stores';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Map from '$lib/components/Map.svelte';
	import { getPropertyTypes } from '$lib/services/search';
	import { getCurrentUserContact } from '$lib/services/agents';

	let { form } = $props();

	let user = $state(null);
	let accessToken = $state('');
	let selectedFiles = $state([]);
	let mediaPreviews = $state([]);
	let documentFiles = $state([]);
	let documentPreviews = $state([]);
	let uploading = $state(false);
	let propertyTypes = $state([]);
	let selectedLocation = $state(null);
	let userContact = $state(null);


	function handleFileSelect(event) {
		const files = Array.from(event.target.files || []);
		selectedFiles = files;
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


	function handleDocumentSelect(event) {
		const files = Array.from(event.target.files || []);
		// Add new files to existing ones, avoiding duplicates by name
		const existingNames = new Set(documentFiles.map(f => f.name));
		const newFiles = files.filter(f => !existingNames.has(f.name));
		documentFiles = [...documentFiles, ...newFiles];
		documentPreviews = documentFiles.map((file) => ({ name: file.name, url: URL.createObjectURL(file), type: file.type }));
	}


	function removePreview(index) {
		if (mediaPreviews[index]?.type === 'video') {
			URL.revokeObjectURL(mediaPreviews[index].url);
		}
		mediaPreviews = mediaPreviews.filter((_, i) => i !== index);
		selectedFiles = selectedFiles.filter((_, i) => i !== index);
		const dt = new DataTransfer();
		selectedFiles.forEach(file => dt.items.add(file));
		const fileInput = document.getElementById('media');
		if (fileInput) fileInput.files = dt.files;
	}

	function removeDocument(index) {
		URL.revokeObjectURL(documentPreviews[index].url);
		documentPreviews = documentPreviews.filter((_, i) => i !== index);
		documentFiles = documentFiles.filter((_, i) => i !== index);
		const dt = new DataTransfer();
		documentFiles.forEach(file => dt.items.add(file));
		const fileInput = document.getElementById('documents');
		if (fileInput) fileInput.files = dt.files;
	}

	function handleLocationSelect(coords) {
		selectedLocation = coords;
	}

	async function checkAuth() {
		const { data } = await supabase.auth.getUser();
		user = data?.user || null;
		const role = extractRole(user);
		if (!user || role !== 'agent') {
			goto(resolve('/login'));
			return;
		}
		const sess = await supabase.auth.getSession();
		accessToken = sess.data.session?.access_token || '';

		// Load user contact info
		const { data: contact } = await getCurrentUserContact();
		userContact = contact;
	}

	async function loadPropertyTypes() {
		const { data } = await getPropertyTypes();
		if (data) {
			propertyTypes = data;
		}
	}

	onMount(() => {
		checkAuth();
		loadPropertyTypes();
	});
</script>

<svelte:head>
	<title>Add Property | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />

	<div class="mx-auto max-w-7xl px-4 pt-28 pb-8 sm:px-6 lg:px-8">
		<div class="mb-8">
			<a
				href={resolve(`/agent/${$page.params.name}`)}
				class="text-sm text-slate-700 hover:text-slate-900 font-medium">← Back to Dashboard</a
			>
			<h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900">Add Property</h1>
			<p class="mt-2 text-slate-600">Submit a property for admin review and approval</p>
		</div>

		{#if form?.success}
			<div class="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 mb-6">
				Property submitted! It will appear in your requests pending admin approval.
			</div>
		{:else if form?.message}
			<div class="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 mb-6">
				{form.message}
			</div>
		{/if}

	<form
		method="post"
		enctype="multipart/form-data"
		use:enhance={() => {
			uploading = true;
			return async ({ update }) => {
				await update();
				uploading = false;
			};
		}}
		class="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
	>
		{#if accessToken}
			<input type="hidden" name="access_token" value={accessToken} />
		{/if}
		{#if selectedLocation}
			<input type="hidden" name="latitude" value={selectedLocation.lat} />
			<input type="hidden" name="longitude" value={selectedLocation.lng} />
		{/if}
		{#if userContact}
			<input type="hidden" name="agent_phone" value={userContact.phone || ''} />
			<input type="hidden" name="agent_email" value={userContact.email || ''} />
		{/if}

		<!-- Basic Info -->
		<div class="space-y-4">
			<h2 class="text-lg font-semibold text-slate-900">Basic Information</h2>
			
			<div>
				<label class="block text-sm font-medium text-slate-700" for="title">Property Title *</label>
				<input
					id="title"
					name="title"
					required
					placeholder="e.g., Beautiful 3-bedroom apartment in city center"
					class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
				/>
			</div>

			<div>
				<label class="block text-sm font-medium text-slate-700" for="property_type_id">Property Type *</label>
				<select
					id="property_type_id"
					name="property_type_id"
					required
					class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
				>
					<option value="">Select a type</option>
					{#each propertyTypes as type}
						<option value={type.id}>{type.name}</option>
					{/each}
				</select>
			</div>

			<div>
				<label class="block text-sm font-medium text-slate-700" for="listing_type">Listing Type *</label>
				<select
					id="listing_type"
					name="listing_type"
					required
					class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
				>
					<option value="sale">For Sale</option>
					<option value="rent">For Rent</option>
				</select>
			</div>

			<div>
				<label class="block text-sm font-medium text-slate-700" for="description">Description</label>
				<textarea
					id="description"
					name="description"
					rows="4"
					placeholder="Describe the property features, amenities, condition..."
					class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
				></textarea>
			</div>
		</div>

		<!-- Property Details -->
		<div class="space-y-4">
			<h2 class="text-lg font-semibold text-slate-900">Property Details</h2>
			
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div>
					<label class="block text-sm font-medium text-slate-700" for="price">Price (€) *</label>
					<input
						id="price"
						name="price"
						type="number"
						min="0"
						step="0.01"
						required
						placeholder="250000"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>
				<div>
					<label class="block text-sm font-medium text-slate-700" for="rooms">Rooms</label>
					<input
						id="rooms"
						name="rooms"
						type="number"
						min="0"
						placeholder="3"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>
			</div>

			<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<div>
					<label class="block text-sm font-medium text-slate-700" for="bedrooms">Bedrooms</label>
					<input
						id="bedrooms"
						name="bedrooms"
						type="number"
						min="0"
						placeholder="2"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>
				<div>
					<label class="block text-sm font-medium text-slate-700" for="bathrooms">Bathrooms</label>
					<input
						id="bathrooms"
						name="bathrooms"
						type="number"
						min="0"
						placeholder="1"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>
				<div>
					<label class="block text-sm font-medium text-slate-700" for="floors">Floors</label>
					<input
						id="floors"
						name="floors"
						type="number"
						min="0"
						placeholder="2"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>
			</div>

			<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<div>
					<label class="block text-sm font-medium text-slate-700" for="m2_living">Living Area (m²)</label>
					<input
						id="m2_living"
						name="m2_living"
						type="number"
						min="0"
						step="0.01"
						placeholder="120.50"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>
				<div>
					<label class="block text-sm font-medium text-slate-700" for="m2_neto">Net Area (m²)</label>
					<input
						id="m2_neto"
						name="m2_neto"
						type="number"
						min="0"
						step="0.01"
						placeholder="100.00"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>
				<div>
					<label class="block text-sm font-medium text-slate-700" for="m2_bruto">Gross Area (m²)</label>
					<input
						id="m2_bruto"
						name="m2_bruto"
						type="number"
						min="0"
						step="0.01"
						placeholder="140.00"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>
			</div>

			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div>
					<label class="block text-sm font-medium text-slate-700" for="year_built">Year Built</label>
					<input
						id="year_built"
						name="year_built"
						type="number"
						min="1800"
						max={new Date().getFullYear() + 5}
						placeholder="2020"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>
				<div>
					<label class="block text-sm font-medium text-slate-700" for="month_built">Month Built</label>
					<select
						id="month_built"
						name="month_built"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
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
			<h2 class="text-lg font-semibold text-slate-900">Amenities</h2>
			<div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
				<label class="flex items-center gap-2">
					<input type="checkbox" name="parking" value="true" class="rounded border-slate-300" />
					<span class="text-sm text-slate-700">Parking</span>
				</label>
				<label class="flex items-center gap-2">
					<input type="checkbox" name="garden" value="true" class="rounded border-slate-300" />
					<span class="text-sm text-slate-700">Garden</span>
				</label>
				<label class="flex items-center gap-2">
					<input type="checkbox" name="pool" value="true" class="rounded border-slate-300" />
					<span class="text-sm text-slate-700">Pool</span>
				</label>
				<label class="flex items-center gap-2">
					<input type="checkbox" name="balcony" value="true" class="rounded border-slate-300" />
					<span class="text-sm text-slate-700">Balcony</span>
				</label>
				<label class="flex items-center gap-2">
					<input type="checkbox" name="elevator" value="true" class="rounded border-slate-300" />
					<span class="text-sm text-slate-700">Elevator</span>
				</label>
				<label class="flex items-center gap-2">
					<input type="checkbox" name="furnished" value="true" class="rounded border-slate-300" />
					<span class="text-sm text-slate-700">Furnished</span>
				</label>
			</div>
		</div>

		<!-- Location -->
		<div class="space-y-4">
			<h2 class="text-lg font-semibold text-slate-900">Location</h2>
			
			<div>
				<label class="block text-sm font-medium text-slate-700" for="location">Address/Location *</label>
				<input
					id="location"
					name="location"
					required
					placeholder="Street, City"
					class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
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
						latitude={42.0687}
						longitude={19.5126}
						zoom={12}
						onLocationSelect={handleLocationSelect}
					/>
				</div>
				<p class="mt-1 text-xs text-slate-500">Click on the map to set the property location</p>
			</div>
		</div>


		<!-- Media (Images & Videos) -->
		<div>
			<label class="block text-sm font-medium text-slate-700 mb-2" for="media">
				Property Images & Videos (Multiple)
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
			<p class="mt-1 text-xs text-slate-500">Accepts images and videos</p>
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
					{mediaPreviews.length} file{mediaPreviews.length > 1 ? 's' : ''} selected
				</p>
			{:else}
				<p class="mt-2 text-sm text-slate-500">No media selected</p>
			{/if}
		</div>


		<!-- Property Documents (PDF, DOCX, etc.) -->
		<div class="mt-8">
			<label class="block text-sm font-medium text-slate-700 mb-2" for="documents">
				Property Documents (PDF, DOCX, etc. Multiple)
			</label>
			<input
				id="documents"
				name="documents"
				type="file"
				accept="application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
				multiple
				onchange={handleDocumentSelect}
				class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
			/>
			<p class="mt-1 text-xs text-slate-500">Upload documents (PDF, DOCX, etc.) proving ownership, etc. (Visible only to admin)</p>
			{#if documentPreviews.length > 0}
				<div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
					{#each documentPreviews as doc, index}
						<div class="relative group border rounded-lg p-3 bg-slate-50 flex flex-col items-start">
							<div class="flex items-center gap-2 mb-2">
								<svg class="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
								</svg>
								<span class="truncate flex-1">{doc.name}</span>
							</div>
							<div class="flex gap-3 mb-2">
								{#if doc.name.endsWith('.pdf')}
									<a href={doc.url} target="_blank" rel="noopener noreferrer" class="text-blue-600 underline text-xs" title="Preview">Preview</a>
								{:else if doc.name.endsWith('.docx') || doc.name.endsWith('.doc')}
									<a href={doc.url} target="_blank" rel="noopener noreferrer" class="text-blue-600 underline text-xs" title="Preview">Preview</a>
								{:else}
									<a href={doc.url} target="_blank" rel="noopener noreferrer" class="text-blue-600 underline text-xs" title="Open">Open</a>
								{/if}
								<button type="button" class="text-green-600 underline text-xs" title="Download" onclick={async () => {
									try {
										const response = await fetch(doc.url);
										const blob = await response.blob();
										const url = window.URL.createObjectURL(blob);
										const a = document.createElement('a');
										a.style.display = 'none';
										a.href = url;
										a.download = doc.name;
										document.body.appendChild(a);
										a.click();
										window.URL.revokeObjectURL(url);
										document.body.removeChild(a);
									} catch (e) {
										alert('Failed to download file.');
									}
								}}>Download</button>
								<button
									type="button"
									onclick={() => removeDocument(index)}
									class="ml-2 bg-red-600 text-white rounded-full p-1.5 hover:bg-red-700"
									title="Remove document"
								>
									<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
									</svg>
								</button>
							</div>
							{#if doc.name.endsWith('.pdf')}
								<iframe src={doc.url} class="w-full h-40 border rounded bg-white mt-2" style="min-width:200px;" title="PDF Preview"></iframe>
							{:else if doc.name.endsWith('.docx') || doc.name.endsWith('.doc')}
								<div class="flex items-center gap-2 mt-2 text-xs text-slate-600">
									<svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
									</svg>
									<span>DOCX/DOC file preview not supported. Use Preview/Open to view.</span>
								</div>
							{:else}
								<div class="flex items-center gap-2 mt-2 text-xs text-slate-600">
									<svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
									</svg>
									<span>File preview not supported.</span>
								</div>
							{/if}
						</div>
					{/each}
				</div>
				<p class="mt-2 text-sm text-slate-600">
					{documentPreviews.length} file{documentPreviews.length > 1 ? 's' : ''} selected
				</p>
			{:else}
				<p class="mt-2 text-sm text-slate-500">No documents selected</p>
			{/if}
		</div>

		<div class="flex justify-end gap-3 pt-4 border-t border-slate-200">
			<a
				href={resolve(`/agent/${$page.params.name}`)}
				class="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
			>
				Cancel
			</a>
			<button
			type="submit"
			disabled={uploading}
			class="rounded-lg bg-slate-800 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-600"
		>
			{uploading ? 'Uploading...' : 'Submit for Review'}
		</button>
	</div>
</form>
	</div>

	<Footer />
</div>