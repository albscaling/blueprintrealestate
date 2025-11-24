<script>
	import { page } from '$app/stores';
	import MediaGallery from '$lib/components/MediaGallery.svelte';
	import Map from '$lib/components/Map.svelte';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import AgentContactCard from '$lib/components/agent/AgentContactCard.svelte';
	import PropertyCard from '$lib/components/PropertyCard.svelte';
	import PropertyFeatures from '$lib/components/property/PropertyFeatures.svelte';

	let { data } = $props();

	const property = $derived(data.property);
	const agent = $derived(data.agent);
	const similarProperties = $derived(data.similarProperties);
</script>

<svelte:head>
	<title>{property ? property.title : 'Property'} | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="public" />

	<!-- Property Header -->
	<div class="bg-white border-b border-slate-200 pt-20">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
			<div class="flex items-start justify-between">
				<div>
					<div class="flex items-center gap-3">
						<h1 class="text-3xl font-bold text-slate-900">{property.title}</h1>
						{#if property.property_type}
							<span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-slate-100 text-slate-800">
								{property.property_type.name}
							</span>
						{/if}
					</div>
					<p class="mt-2 text-slate-600 flex items-center gap-2">
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
						</svg>
						{property.location}
					</p>
				</div>
				<div class="text-right">
					<div class="text-3xl font-bold text-slate-800">
						€{property.price?.toLocaleString()}
					</div>
					{#if property.m2_living}
						<div class="mt-1 text-sm text-slate-500">
							€{(property.price / property.m2_living).toFixed(0)}/m²
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>

	<!-- Main Content -->
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
		<div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
			<!-- Left Column - Property Details -->
			<div class="lg:col-span-2 space-y-8">
			<!-- Media Gallery (Photos & Videos) -->
			{#if property.media_urls && property.media_urls.length > 0}
				<div class="bg-white rounded-xl shadow-sm overflow-hidden">
					<MediaGallery 
						media={property.media_urls}
						title={property.title}
					/>
				</div>
			{:else if property.image_urls && property.image_urls.length > 0}
				<!-- Fallback for old data -->
				<div class="bg-white rounded-xl shadow-sm overflow-hidden">
					<MediaGallery 
						media={property.image_urls}
						title={property.title}
					/>
				</div>
			{/if}				<!-- Key Features & Additional Details -->
				<PropertyFeatures {property} />

			<!-- Description -->
			{#if property.description}
				<div class="bg-white rounded-xl shadow-sm p-6">
					<h2 class="text-xl font-bold text-slate-900 mb-4">Description</h2>
					<p class="text-slate-700 leading-relaxed whitespace-pre-line">{property.description}</p>
				</div>
			{/if}

			<!-- Map -->
			{#if property.latitude && property.longitude}
				<div class="bg-white rounded-xl shadow-sm p-6">
					<h2 class="text-xl font-bold text-slate-900 mb-4">Location</h2>
						<div class="h-96 rounded-lg overflow-hidden border border-slate-200">
							<Map
								interactive={false}
								latitude={property.latitude}
								longitude={property.longitude}
								zoom={15}
								marker={{ lat: property.latitude, lng: property.longitude }}
							/>
						</div>
					</div>
				{/if}
			</div>

			<!-- Right Column - Agent Info & Contact -->
			<div class="lg:col-span-1 space-y-6">
				<!-- Agent Contact Card -->
				<div class="sticky top-6">
					<AgentContactCard {agent} showMap={false} />
				</div>

			<!-- Property Info -->
			<div class="bg-white rounded-xl shadow-sm p-6">
				<h3 class="text-lg font-bold text-slate-900 mb-4">Property Details</h3>
				<div class="text-sm text-slate-600 space-y-2">
					<div class="flex justify-between py-2 border-b border-slate-200">
						<span>Property ID:</span>
						<span class="font-medium text-slate-900">{property.id.substring(0, 8)}</span>
					</div>
					{#if property.created_at}
						<div class="flex justify-between py-2 border-b border-slate-200">
							<span>Listed:</span>
								<span class="font-medium text-slate-900">
									{new Date(property.created_at).toLocaleDateString()}
								</span>
							</div>
						{/if}
					{#if property.status}
						<div class="flex justify-between py-2">
							<span>Status:</span>
							<span class="font-medium text-slate-900 capitalize">{property.status}</span>
						</div>
					{/if}
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Similar Listings -->
	{#if similarProperties && similarProperties.length > 0}
		<div class="bg-white border-t border-slate-200">
			<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
				<div class="mb-8">
					<h2 class="text-2xl font-bold text-slate-900">Similar Properties</h2>
					<p class="mt-2 text-slate-600">Other properties that might interest you</p>
				</div>
				
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{#each similarProperties as similarProperty}
						<PropertyCard property={similarProperty} />
					{/each}
				</div>
			</div>
		</div>
	{/if}

	<Footer />
</div>
