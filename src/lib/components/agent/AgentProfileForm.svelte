<script>
	import { enhance } from '$app/forms';
	import Map from '$lib/components/Map.svelte';
	import { page } from '$app/stores';

	let { accessToken = '', profile = null } = $props();
	let selectedLocation = $state(null);
	let uploading = $state(false);
	let selectedFile = $state(null);
	let imagePreview = $state(profile?.profile_image_url || null);

	$effect(() => {
		if (profile && profile.latitude && profile.longitude) {
			selectedLocation = {
				lat: parseFloat(profile.latitude),
				lng: parseFloat(profile.longitude)
			};
		}
	});

	function handleLocationSelect(coords) {
		selectedLocation = coords;
	}

	function handleFileSelect(event) {
		const file = event.target.files?.[0];
		if (file) {
			selectedFile = file;
			// Create preview
			const reader = new FileReader();
			reader.onload = (e) => {
				imagePreview = e.target?.result;
			};
			reader.readAsDataURL(file);
		}
	}
</script>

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

	<!-- Profile Picture -->
	<div>
		<label for="profile_image" class="block text-sm font-medium text-slate-700 mb-2">Profile Picture</label>
		{#if imagePreview}
			<div class="mb-4">
				<img src={imagePreview} alt="Profile preview" class="w-24 h-24 rounded-full object-cover border-2 border-slate-200" />
			</div>
		{/if}
		<input
			id="profile_image"
			name="profile_image"
			type="file"
			accept="image/*"
			onchange={handleFileSelect}
			class="w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
		/>
		{#if selectedFile}
			<p class="mt-2 text-sm text-slate-600">✓ New image selected - preview above</p>
		{/if}
	</div>

	<!-- Bio -->
	<div>
		<label for="bio" class="block text-sm font-medium text-slate-700">Bio</label>
		<textarea
			id="bio"
			name="bio"
			rows="4"
			value={profile?.bio || ''}
			placeholder="Tell potential clients about yourself and your experience..."
			class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
		></textarea>
	</div>

	<!-- Contact Information -->
	<div class="space-y-4">
		<h3 class="text-lg font-semibold text-slate-900">Contact Information</h3>
		<div>
			<label for="phone" class="block text-sm font-medium text-slate-700">Phone</label>
			<input
				id="phone"
				name="phone"
				type="tel"
				value={profile?.phone || ''}
				placeholder="+355 69 123 4567"
				class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
			/>
		</div>
		<div>
			<label for="city" class="block text-sm font-medium text-slate-700">City</label>
			<input
				id="city"
				name="city"
				value={profile?.city || ''}
				placeholder="Tirana"
				class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
			/>
		</div>
		<div>
			<label for="address" class="block text-sm font-medium text-slate-700">Office Address</label>
			<input
				id="address"
				name="address"
				value={profile?.address || ''}
				placeholder="Street, Building"
				class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
			/>
		</div>
	</div>

	<!-- Location Map -->
	<div>
		<div class="block text-sm font-medium text-slate-700 mb-2">
			Office Location on Map
			{#if selectedLocation}
				<span class="text-green-600 text-xs ml-2">✓ Location selected</span>
			{/if}
		</div>
		<div class="rounded-lg overflow-hidden border border-slate-300 h-80">
			<Map
				interactive={true}
				center={selectedLocation ? [selectedLocation.lat, selectedLocation.lng] : [41.3275, 19.8187]}
				zoom={12}
				marker={selectedLocation}
				onLocationSelect={handleLocationSelect}
			/>
		</div>
		<p class="mt-1 text-xs text-slate-500">Click on the map to set your office location</p>
	</div>

	<!-- Submit Button -->
	<div class="flex justify-end gap-3 pt-4 border-t border-slate-200">
		<a href={`/agent/${$page.params.name}`} class="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</a>
		<button type="submit" disabled={uploading} class="rounded-lg bg-slate-800 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60">
			{uploading ? 'Saving...' : 'Save Profile'}
		</button>
	</div>
</form>
