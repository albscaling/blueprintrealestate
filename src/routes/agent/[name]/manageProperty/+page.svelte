<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { extractRole } from '$lib/services/auth';
	import { page } from '$app/stores';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let user = $state(null);
	let properties = $state([]);
	let loading = $state(true);

	async function checkAuth() {
		const { data } = await supabase.auth.getUser();
		user = data?.user || null;
		const role = extractRole(user);

		if (!user || role !== 'agent') {
			goto(resolve('/login'));
			return;
		}

		await loadProperties();
	}

	async function loadProperties() {
		if (!user) return;

		const { data, error } = await supabase
			.from('properties')
			.select(`
				*,
				property_type:property_type_id (id, name, slug, icon)
			`)
			.eq('created_by', user.id)
			.order('created_at', { ascending: false });

		if (error) {
			console.error('Error loading properties:', error);
		} else {
			properties = data || [];
		}
		loading = false;
	}

	async function deleteProperty(propertyId) {
		if (!confirm('Are you sure you want to delete this property?')) {
			return;
		}

		const { error } = await supabase
			.from('properties')
			.delete()
			.eq('id', propertyId)
			.eq('created_by', user.id);

		if (error) {
			alert('Error deleting property: ' + error.message);
		} else {
			properties = properties.filter(p => p.id !== propertyId);
		}
	}

	onMount(checkAuth);
</script>

<svelte:head>
	<title>Manage Properties | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />

	<div class="mx-auto max-w-7xl px-4 pt-28 pb-8 sm:px-6 lg:px-8">
		<div class="mb-8">
			<a
				href={resolve(`/agent/${$page.params.name}`)}
				class="text-sm text-slate-700 hover:text-slate-900 font-medium">← Back to Dashboard</a
			>
			<h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900">Manage My Properties</h1>
			<p class="mt-2 text-slate-600">Edit or delete your approved properties</p>
		</div>

	{#if loading}
		<div class="rounded-xl border border-slate-200 bg-white p-8 text-center">
			<p class="text-slate-600">Loading properties...</p>
		</div>
	{:else if properties.length === 0}
		<div class="rounded-xl border border-slate-200 bg-white p-8 text-center">
			<p class="text-slate-600">You don't have any properties yet.</p>
			<a
				href={resolve(`/agent/${$page.params.name}/addProperty`)}
				class="mt-4 inline-block rounded-lg bg-slate-800 px-4 py-2 text-white hover:bg-slate-700"
			>
				Add Your First Property
			</a>
		</div>
	{:else}
		<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{#each properties as property (property.id)}
				{@const firstMedia = property.media_urls?.[0]}
				{@const isVideo = firstMedia && (firstMedia.includes('/videos/') || /\.(mp4|webm|ogg)$/i.test(firstMedia))}
				<div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
					<!-- Media Gallery -->
					{#if property.media_urls && property.media_urls.length > 0}
						<div class="space-y-2">
							
							<!-- Show first media (video or image) -->
							{#if isVideo}
								<video
									src={firstMedia}
									controls
									class="h-48 w-full rounded-lg object-cover"
									preload="metadata"
								>
									<track kind="captions" />
								</video>
							{:else}
								<img
									src={firstMedia}
									alt={property.title}
									class="h-48 w-full rounded-lg object-cover"
								/>
							{/if}
							
							<!-- Media count badge -->
							{#if property.media_urls.length > 1}
								<div class="flex gap-2 text-xs text-slate-600">
									<span class="flex items-center gap-1">
										<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
											<path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"/>
										</svg>
										{property.media_urls.length} item{property.media_urls.length > 1 ? 's' : ''}
									</span>
								</div>
							{/if}
						</div>
					{:else}
						<div class="h-48 w-full rounded-lg bg-slate-200 flex items-center justify-center">
							<span class="text-slate-400">No media</span>
						</div>
					{/if}
					
					<div class="mt-4">
						<h3 class="font-semibold text-slate-900">{property.title}</h3>
						<p class="mt-1 text-sm text-slate-600">{property.location || 'N/A'}</p>
						<p class="mt-2 text-lg font-bold text-blue-600">
							${property.price?.toLocaleString()}
						</p>
						<div class="mt-4 flex gap-2">
							<a
								href={resolve(`/agent/${$page.params.name}/manageProperty/${property.id}`)}
								class="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-blue-700"
							>
								Edit
							</a>
							<button
								type="button"
								onclick={() => deleteProperty(property.id)}
								class="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
							>
								Delete
							</button>
						</div>
					</div>
			</div>
		{/each}
	</div>
{/if}
	</div>

	<Footer />
</div>