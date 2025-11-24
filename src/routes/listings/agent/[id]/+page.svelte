<script>
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import PropertyCard from '$lib/components/PropertyCard.svelte';
	import Map from '$lib/components/Map.svelte';

	let { data } = $props();
	
	const agent = $derived(data.agent);
	const properties = $derived(data.properties);
	const stats = $derived(data.stats);
</script>

<svelte:head>
	<title>{agent ? `${agent.full_name || 'Agent'}'s Listings` : 'Agent Listings'} | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="public" />

	<!-- Agent Header -->
	<div class="bg-white border-b border-slate-200 pt-20">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
			<div class="flex items-center gap-6">
				{#if agent.profile_image_url}
					<img
						src={agent.profile_image_url}
						alt={agent.full_name || 'Agent'}
						class="w-24 h-24 rounded-full object-cover border-4 border-slate-200"
					/>
				{:else}
					<div class="w-24 h-24 rounded-full bg-slate-200 flex items-center justify-center text-3xl font-bold text-slate-700">
						{(agent.full_name || agent.email || 'A')[0].toUpperCase()}
					</div>
				{/if}
				
				<div class="flex-1">
					<h1 class="text-3xl font-bold text-slate-900">
						{agent.full_name || agent.email || 'Agent'}
					</h1>
					<p class="text-slate-600 mt-1">{agent.email}</p>
						
						{#if agent.phone || agent.city}
							<div class="flex items-center gap-4 mt-2 text-sm text-slate-600">
								{#if agent.phone}
									<span class="flex items-center gap-1">
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
										</svg>
										{agent.phone}
									</span>
								{/if}
								{#if agent.city}
									<span class="flex items-center gap-1">
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
										</svg>
										{agent.city}
									</span>
								{/if}
							</div>
						{/if}
					</div>

					{#if stats}
						<div class="flex gap-8">
							<div class="text-center">
								<div class="text-3xl font-bold text-slate-800">{stats.propertyCount}</div>
								<div class="text-sm text-slate-600 mt-1">Properties</div>
							</div>
						</div>
					{/if}
				</div>

				{#if agent.bio}
					<div class="mt-6 p-4 bg-slate-50 rounded-lg">
						<p class="text-slate-700">{agent.bio}</p>
					</div>
				{/if}

				<!-- Agent Location Map -->
				{#if agent.latitude && agent.longitude}
					<div class="mt-6">
						<h2 class="text-lg font-semibold text-slate-900 mb-3">Office Location</h2>
						<div class="h-64 rounded-lg overflow-hidden border border-slate-200">
							<Map
								interactive={false}
								latitude={agent.latitude}
								longitude={agent.longitude}
								zoom={13}
								marker={{ lat: agent.latitude, lng: agent.longitude }}
							/>
						</div>
						{#if agent.address}
							<p class="mt-2 text-sm text-slate-600">{agent.address}</p>
						{/if}
					</div>
				{/if}
			</div>
		</div>

		<!-- Properties Section -->
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
		<h2 class="text-2xl font-bold text-slate-900 mb-6">
			{properties.length} {properties.length === 1 ? 'Property' : 'Properties'}
		</h2>

		{#if properties.length === 0}
			<div class="bg-white rounded-xl shadow-sm p-12 text-center">
				<svg class="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
				</svg>
				<h3 class="text-xl font-semibold text-slate-900 mb-2">No Properties Yet</h3>
				<p class="text-slate-600">This agent hasn't listed any properties yet.</p>
			</div>
		{:else}
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{#each properties as property}
					<PropertyCard {property} />
				{/each}
			</div>
		{/if}
	</div>

	<Footer />
</div>
