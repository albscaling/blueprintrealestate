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
	import { getAgentProfile } from '$lib/services/agents';

	let { form } = $props();

	let user = $state(null);
	let accessToken = $state('');
	let profile = $state(null);
	let loading = $state(true);
	let selectedFile = $state(null);
	let uploading = $state(false);
	let selectedLocation = $state(null);

	function handleFileSelect(event) {
		const file = event.target.files?.[0];
		if (file) {
			selectedFile = file;
		}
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

		// Load profile
		const { data: profileData } = await getAgentProfile(user.id);
		if (profileData) {
			profile = profileData;
			if (profileData.latitude && profileData.longitude) {
				selectedLocation = {
					lat: parseFloat(profileData.latitude),
					lng: parseFloat(profileData.longitude)
				};
			}
		}
		loading = false;
	}

	onMount(checkAuth);
</script>

<svelte:head>
	<title>Edit Profile | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />

	<div class="mx-auto max-w-7xl px-4 pt-28 pb-8 sm:px-6 lg:px-8">
		<div class="mb-8">
			<a
				href={resolve(`/agent/${$page.params.name}`)}
				class="text-sm text-slate-700 hover:text-slate-900 font-medium">← Back to Dashboard</a
			>
			<h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900">Edit Profile</h1>
			<p class="mt-2 text-slate-600">Update your agent profile information</p>
		</div>

		{#if form?.success}
			<div class="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 mb-6">
				Profile updated successfully!
			</div>
		{:else if form?.message}
			<div class="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 mb-6">
				{form.message}
			</div>
		{/if}

		{#if loading}
			<div class="flex items-center justify-center py-12">
				<div class="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-800"></div>
			</div>
		{:else}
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
				{#if profile?.profile_image_url}
					<div class="mb-4">
						<img
							src={profile.profile_image_url}
							alt="Current profile"
							class="w-24 h-24 rounded-full object-cover border-2 border-slate-200"
						/>
					</div>
				{/if}
				<input
					id="profile_image"
					name="profile_image"
					type="file"
					accept="image/*"
					onchange={handleFileSelect}
					class="w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
				/>
				{#if selectedFile}
					<p class="mt-2 text-sm text-slate-600">New image selected</p>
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
					class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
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
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>

				<div>
					<label for="city" class="block text-sm font-medium text-slate-700">City</label>
					<input
						id="city"
						name="city"
						value={profile?.city || ''}
						placeholder="Tirana"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>

				<div>
					<label for="address" class="block text-sm font-medium text-slate-700">Office Address</label>
					<input
						id="address"
						name="address"
						value={profile?.address || ''}
						placeholder="Street, Building"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
					/>
				</div>
			</div>

			<!-- Location Map -->
			<div>
				<div class="block text-sm font-medium text-slate-700 mb-2">
					Office Location on Map
					{#if selectedLocation}
						<span class="text-green-600 text-xs ml-2">
							✓ Location selected
						</span>
					{/if}
				</div>
				<div class="rounded-lg overflow-hidden border border-slate-300 h-96 relative z-0">
					<Map 
						interactive={true}
						latitude={selectedLocation?.lat ?? 42.0687}
						longitude={selectedLocation?.lng ?? 19.5126}
						zoom={12}
						marker={selectedLocation}
						onLocationSelect={handleLocationSelect}
					/>
				</div>
				<p class="mt-1 text-xs text-slate-500">Click on the map to set your office location</p>
			</div>

			<!-- Submit Button -->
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
				{uploading ? 'Saving...' : 'Save Profile'}
			</button>
		</div>
	</form>
{/if}
	</div>

	<Footer />
</div>