<script>
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import Map from './Map.svelte';
	import BedIcon from '$lib/components/icons/BedIcon.svelte';

	let { property, showAgent = false } = $props();

	const mediaItems = property.media_urls?.length > 0 
		? property.media_urls.map(url => {
				const isVideo = url.includes('/videos/') || /\.(mp4|webm|ogg|mov|avi|mkv)(\?|$)/i.test(url);
				return { type: isVideo ? 'video' : 'image', url };
		  })
		: property.image_url 
		? [{ type: 'image', url: property.image_url }] 
		: [{ type: 'image', url: '/placeholder.jpg' }];
	
	const images = mediaItems; // Keep backward compatibility
	
	const propertyType = property.property_type?.name || 'Property';
	const listingLabel = property.listing_type === 'rent' ? 'For Rent' : 'For Sale';
	
	let currentImageIndex = $state(0);
	let showMap = $state(false);
	let isFavorite = $state(false);

	function nextImage(e) {
		e.preventDefault();
		e.stopPropagation();
		currentImageIndex = (currentImageIndex + 1) % images.length;
	}

	function prevImage(e) {
		e.preventDefault();
		e.stopPropagation();
		currentImageIndex = currentImageIndex === 0 ? images.length - 1 : currentImageIndex - 1;
	}

	function toggleMap(e) {
		e.preventDefault();
		e.stopPropagation();
		showMap = !showMap;
	}

	function toggleFavorite(e) {
		e.preventDefault();
		e.stopPropagation();
		isFavorite = !isFavorite;
	}
</script>

<a
	href={resolve(`/property/${property.property_type?.slug || 'property'}/${property.id}`)}
	class="group block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
>
	<!-- Image or Map -->
	<div class="relative aspect-video overflow-hidden bg-slate-100">
		{#if showMap && property.latitude && property.longitude}
			<div class="h-full w-full">
				<Map 
					center={{ lat: property.latitude, lng: property.longitude }} 
					zoom={15}
					marker={{ lat: property.latitude, lng: property.longitude }}
					interactive={false}
				/>
			</div>
		{:else}
			{#if mediaItems[currentImageIndex].type === 'video'}
				<video
					src={mediaItems[currentImageIndex].url}
					class="h-full w-full object-cover"
					preload="metadata"
					muted
					loop
					onmouseenter={(e) => e.target.play()}
					onmouseleave={(e) => e.target.pause()}
				>
					<track kind="captions" />
				</video>
				<div class="absolute inset-0 flex items-center justify-center pointer-events-none">
					<svg class="h-12 w-12 text-white/80" fill="currentColor" viewBox="0 0 20 20">
						<path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
					</svg>
				</div>
			{:else}
				<img
					src={mediaItems[currentImageIndex].url}
					alt={property.title}
					class="h-full w-full object-cover transition group-hover:scale-105"
				/>
			{/if}
			
			<!-- Photo Navigation Arrows (only if multiple images) -->
			{#if images.length > 1}
				<button
					type="button"
					onsclick={prevImage}
					class="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-md transition hover:bg-white opacity-0 group-hover:opacity-100"
					aria-label="Previous image"
				>
					<svg class="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
					</svg>
				</button>
				<button
					type="button"
					onclick={nextImage}
					class="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-md transition hover:bg-white opacity-0 group-hover:opacity-100"
					aria-label="Next image"
				>
					<svg class="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
					</svg>
				</button>
				
				<!-- Image Counter -->
				<div class="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-1 text-xs text-white">
					{currentImageIndex + 1}/{images.length}
				</div>
			{/if}
		{/if}
		
		<!-- Top Badges -->
		{#if property.property_type}
			<span
				class="absolute left-3 top-3 rounded-full bg-slate-800/80 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
			>
				{propertyType}
			</span>
		{/if}
		{#if property.listing_type}
			<span
				class="absolute left-3 top-10 rounded-full bg-emerald-600/90 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
			>
				{listingLabel}
			</span>
		{/if}
		{#if property.rooms}
			<span
				class="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-slate-700 backdrop-blur-sm"
			>
				{property.rooms}
				<BedIcon size={16} />
			</span>
		{/if}
		
		<!-- Action Icons -->
		<div class="absolute bottom-3 left-3 flex gap-2">
			<!-- Map Toggle (only if coordinates exist) -->
			{#if property.latitude && property.longitude}
				<button
					type="button"
					onclick={toggleMap}
					class="rounded-full bg-white/90 p-2 shadow-md transition hover:bg-white backdrop-blur-sm"
					aria-label={showMap ? 'Show photos' : 'Show map'}
				>
					{#if showMap}
						<svg class="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
						</svg>
					{:else}
						<svg class="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
						</svg>
					{/if}
				</button>
			{/if}
			
			<!-- Favorite Toggle -->
			<button
				type="button"
				onclick={toggleFavorite}
				class="rounded-full bg-white/90 p-2 shadow-md transition hover:bg-white backdrop-blur-sm"
				aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
			>
				<svg 
					class="w-5 h-5 transition {isFavorite ? 'text-red-500 fill-red-500' : 'text-slate-700'}" 
					fill={isFavorite ? 'currentColor' : 'none'} 
					stroke="currentColor" 
					viewBox="0 0 24 24"
				>
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
				</svg>
			</button>
		</div>
	</div>

	<!-- Content -->
	<div class="p-5">
		<h3 class="line-clamp-1 text-lg font-semibold text-slate-800">
			{property.title}
		</h3>
		<p class="mt-1 line-clamp-2 text-sm text-slate-500">
			{property.description || 'No description available'}
		</p>

		<!-- Location -->
		{#if property.location}
			<p class="mt-2 flex items-center gap-1 text-sm text-slate-500">
				<span>📍</span>
				<span class="line-clamp-1">{property.location}</span>
			</p>
		{/if}

		<!-- Details -->
		<div class="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
			{#if property.m2_living}
				<span class="flex items-center gap-1">
					<span class="font-medium">{property.m2_living}m²</span>
					<span class="text-slate-400">Living</span>
				</span>
			{/if}
			{#if property.year_built}
				<span class="flex items-center gap-1">
					<span class="font-medium">{property.year_built}</span>
					<span class="text-slate-400">Built</span>
				</span>
			{/if}
		</div>

		<!-- Price -->
		<div class="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
			<span class="text-2xl font-bold text-slate-800">
				${property.price?.toLocaleString()}{property.listing_type === 'rent' ? '/mo' : ''}
			</span>
			{#if showAgent && property.agent}
				<span class="text-sm text-slate-400">by {property.agent.email}</span>
			{/if}
		</div>
	</div>
</a>
