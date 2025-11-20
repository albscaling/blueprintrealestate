<script>
	import { onMount } from 'svelte';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import SearchBar from '$lib/components/SearchBar.svelte';
	import PropertyCard from '$lib/components/PropertyCard.svelte';
	import { getPropertyTypes, getFeaturedProperties, getRecentProperties, getPropertiesByType } from '$lib/services/search';

	let propertyTypes = [];
	let featuredProperties = [];
	let recentProperties = [];
	let propertiesByType = {};
	let loading = true;

	async function loadData() {
		const typesResult = await getPropertyTypes();
		if (typesResult?.data) propertyTypes = typesResult.data;

		const featuredResult = await getFeaturedProperties(6);
		if (featuredResult?.data) featuredProperties = featuredResult.data;

		const recentResult = await getRecentProperties(6);
		if (recentResult?.data) recentProperties = recentResult.data;

		for (const type of propertyTypes.slice(0, 4)) {
			const result = await getPropertiesByType(type.slug, 4);
			if (result?.data && result.data.length > 0) {
				propertiesByType[type.slug] = { type, properties: result.data };
			}
		}

		loading = false;
	}
	onMount(loadData);

	const showcaseImages = [
		'/src/lib/assets/content/images/img1.jpeg',
		'/src/lib/assets/content/images/img2.jpeg',
		'/src/lib/assets/content/images/img3.jpeg',
		'/src/lib/assets/content/images/img4.jpeg',
		'/src/lib/assets/content/images/img5.jpeg',
		'/src/lib/assets/content/images/img6.jpeg',
		'/src/lib/assets/content/images/img7.jpeg',
		'/src/lib/assets/content/images/img8.jpeg',
		'/src/lib/assets/content/images/img12.jpeg',
		'/src/lib/assets/content/images/img13.jpeg'
	];

	// lightbox
	let lightboxOpen = false;
	let lightboxSrc = '';
	let lightboxAlt = '';
	function openLightbox(src, alt='') {
		lightboxSrc = src;
		lightboxAlt = alt;
		lightboxOpen = true;
	}
	function closeLightbox() {
		lightboxOpen = false;
		lightboxSrc = '';
		lightboxAlt = '';
	}
</script>

<svelte:head>
	<title>Blueprint Real Estate | Find Your Dream Property</title>
	<meta name="description" content="Search and discover the perfect property in Albania. Browse apartments, houses, villas, and commercial real estate." />
	<style>
		/* ===== Dense, symmetric grid using named areas =====
		   - No gaps: every grid cell is assigned by template-areas
		   - Desktop: 6 columns, tidy balanced composition
		   - Tablet/mobile: simplified area templates
		*/
		.gallery {
			max-width: 1200px;
			margin: 0 auto;
			padding: 0 1rem;
		}

		.grid-areas {
			display: grid;
			grid-template-columns: repeat(6, 1fr);
			grid-template-rows: repeat(4, 1fr);
			gap: 1rem;
			/* define areas (6 columns x 4 rows) */
			grid-template-areas:
				"a a a b b c"
				"a a a d e c"
				"f f g h i c"
				"j j g h i c";
		}

		/* Map each tile to an area name */
		.tile { overflow: hidden; border-radius: 0.9rem; background: #fff; box-shadow: 0 8px 30px rgba(2,6,23,0.06); cursor: pointer; position: relative; }
		.tile img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .45s cubic-bezier(.2,.9,.2,1); }
		.tile:hover img { transform: scale(1.04); }
		.tile:hover { transform: translateY(-6px); box-shadow: 0 22px 60px rgba(2,6,23,0.12); }

		.tile.a { grid-area: a; }
		.tile.b { grid-area: b; }
		.tile.c { grid-area: c; }
		.tile.d { grid-area: d; }
		.tile.e { grid-area: e; }
		.tile.f { grid-area: f; }
		.tile.g { grid-area: g; }
		.tile.h { grid-area: h; }
		.tile.i { grid-area: i; }
		.tile.j { grid-area: j; }

		/* Make rows taller on wide screens for a bolder look */
		@media (min-width: 1100px) {
			.grid-areas { grid-auto-rows: 140px; }
		}
		@media (min-width: 1400px) {
			.grid-areas { grid-auto-rows: 160px; }
		}

		/* Tablet: simpler 4-column symmetric layout */
		@media (max-width: 1100px) {
			.grid-areas { grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(6, 1fr); gap: 0.9rem; grid-template-areas:
				"a a b b"
				"a a c c"
				"d e f f"
				"g h i i"
				"j j j j"
				". . . ."; /* last row placeholder */
			}
			.grid-areas { grid-auto-rows: 140px; }
		}

		/* Mobile: single column stacked, uniform comfortable heights */
		@media (max-width: 640px) {
			.grid-areas { display: block; }
			.grid-areas .tile { margin-bottom: 0.75rem; border-radius: 0.75rem; overflow: hidden; }
			.grid-areas .tile img { height: 260px; width: 100%; object-fit: cover; }
		}

		/* Lightbox */
		.lightbox {
			position: fixed;
			inset: 0;
			background: rgba(0,0,0,0.75);
			z-index: 60;
			display: flex;
			justify-content: center;
			align-items: center;
			padding: 1.25rem;
		}
		.lightbox .panel {
			width: 100%;
			max-width: 1100px;
			border-radius: 0.75rem;
			overflow: hidden;
			background: white;
			position: relative;
		}
		.lightbox img { width: 100%; height: auto; display: block; }
		.lightbox .close {
			position: absolute;
			right: 1rem;
			top: 1rem;
			background: rgba(255,255,255,0.95);
			border-radius: 999px;
			padding: .5rem;
			box-shadow: 0 8px 20px rgba(2,6,23,0.12);
		}
	</style>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="public" />

	<!-- HERO SECTION (same as before) -->
	<section class="relative isolate overflow-hidden bg-linear-to-b from-slate-50 via-slate-100 to-slate-50 text-slate-800">
		<div class="pointer-events-none absolute inset-x-0 -top-20 flex justify-center" aria-hidden="true">
			<div class="h-48 w-48 rounded-full bg-emerald-200/40 blur-3xl"></div>
		</div>
		<div class="pointer-events-none absolute -right-10 top-1/3" aria-hidden="true">
			<div class="h-40 w-40 rounded-full bg-indigo-200/40 blur-3xl"></div>
		</div>

		<div class="absolute inset-0 overflow-hidden">
			<video autoplay muted loop playsinline class="h-full w-full object-cover opacity-30">
				<source src="/src/lib/assets/content/videos/video1.mp4" type="video/mp4" />
			</video>
			<div class="absolute inset-0 bg-slate-50/40"></div>
		</div>

		<div class="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
			<div class="mx-auto max-w-4xl text-center">
				<span class="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 backdrop-blur">
					<span>✨</span> Trusted local marketplace
				</span>
				<h1 class="mt-4 text-5xl font-extrabold tracking-tight sm:text-6xl">Find Your Dream Property</h1>
				<p class="mt-5 text-lg text-slate-600">Discover homes, apartments, and commercial spaces across Albania—with clear details and modern search.</p>

				<div class="mt-10"><SearchBar propertyTypes={propertyTypes} /></div>

				<div class="mt-10 grid grid-cols-3 gap-6 max-w-2xl mx-auto">
					<div class="rounded-xl bg-white/70 p-4 ring-1 ring-slate-200 backdrop-blur">
						<div class="text-3xl font-bold text-slate-800">{(featuredProperties.length + recentProperties.length) || 0}+</div>
						<div class="text-sm text-slate-500 mt-1">Properties</div>
					</div>
					<div class="rounded-xl bg-white/70 p-4 ring-1 ring-slate-200 backdrop-blur">
						<div class="text-3xl font-bold text-slate-800">{propertyTypes.length}</div>
						<div class="text-sm text-slate-500 mt-1">Categories</div>
					</div>
					<div class="rounded-xl bg-white/70 p-4 ring-1 ring-slate-200 backdrop-blur">
						<div class="text-3xl font-bold text-slate-800">100+</div>
						<div class="text-sm text-slate-500 mt-1">Happy Clients</div>
					</div>
				</div>

				<div class="mt-8 flex flex-wrap justify-center gap-2 text-sm">
					{#each ['Tirana', 'Shkodër', 'Durrës', 'Vlorë', 'Sarandë'] as city}
						<span class="rounded-full bg-white/70 px-3 py-1 text-slate-700 ring-1 ring-slate-200 backdrop-blur">{city}</span>
					{/each}
				</div>
			</div>
		</div>
	</section>

	{#if loading}
		<div class="flex items-center justify-center py-24">
			<div class="text-center">
				<div class="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-800 mx-auto"></div>
				<p class="mt-4 text-slate-600">Loading properties...</p>
			</div>
		</div>
	{:else}
		<!-- ======= Symmetric gallery (named grid areas) ======= -->
		<section class="py-20 bg-slate-100">
			<div class="text-center mb-12">
				<h2 class="text-3xl font-bold text-slate-900">Explore Our Properties</h2>
				<p class="mt-2 text-slate-600">A polished, symmetric gallery — click any image to view larger</p>
			</div>

			<div class="gallery">
				<div class="grid-areas" role="list">
					<!-- map each image to a named tile a..j (ensures no gaps) -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<div class="tile a" role="listitem" onclick={() => openLightbox(showcaseImages[0], 'Image 1')}><img src={showcaseImages[0]} alt="Property 1" loading="lazy" /></div>
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<div class="tile b" role="listitem" onclick={() => openLightbox(showcaseImages[1], 'Image 2')}><img src={showcaseImages[1]} alt="Property 2" loading="lazy" /></div>
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<div class="tile c" role="listitem" onclick={() => openLightbox(showcaseImages[2], 'Image 3')}><img src={showcaseImages[2]} alt="Property 3" loading="lazy" /></div>
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<div class="tile d" role="listitem" onclick={() => openLightbox(showcaseImages[3], 'Image 4')}><img src={showcaseImages[3]} alt="Property 4" loading="lazy" /></div>
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<div class="tile e" role="listitem" onclick={() => openLightbox(showcaseImages[4], 'Image 5')}><img src={showcaseImages[4]} alt="Property 5" loading="lazy" /></div>
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<div class="tile f" role="listitem" onclick={() => openLightbox(showcaseImages[5], 'Image 6')}><img src={showcaseImages[5]} alt="Property 6" loading="lazy" /></div>
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<div class="tile g" role="listitem" onclick={() => openLightbox(showcaseImages[6], 'Image 7')}><img src={showcaseImages[6]} alt="Property 7" loading="lazy" /></div>
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<div class="tile h" role="listitem" onclick={() => openLightbox(showcaseImages[7], 'Image 8')}><img src={showcaseImages[7]} alt="Property 8" loading="lazy" /></div>
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<div class="tile i" role="listitem" onclick={() => openLightbox(showcaseImages[8], 'Image 9')}><img src={showcaseImages[8]} alt="Property 9" loading="lazy" /></div>
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<div class="tile j" role="listitem" onclick={() => openLightbox(showcaseImages[9], 'Image 10')}><img src={showcaseImages[9]} alt="Property 10" loading="lazy" /></div>
				</div>
			</div>

			{#if lightboxOpen}
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<div class="lightbox" onclick={closeLightbox}>
					<div class="panel relative">
						<img src={lightboxSrc} alt={lightboxAlt} />
						<button class="close" onclick={closeLightbox} aria-label="Close">
							<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
								<path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
							</svg>
						</button>
					</div>
				</div>
			{/if}
		</section>

		<!-- Browse by Category -->
		<section class="py-16 bg-white">
			<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div class="text-center mb-12">
					<h2 class="text-3xl font-bold text-slate-900">Browse by Category</h2>
					<p class="mt-2 text-slate-600">Explore properties that match your needs</p>
				</div>

				<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
					{#each propertyTypes as type}
						<a href="/listings?type={type.id}" class="bg-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow border border-slate-200 hover:border-slate-300">
							<div class="text-4xl mb-3">{type.icon || '🏠'}</div>
							<div class="font-semibold text-slate-900">{type.name}</div>
						</a>
					{/each}
				</div>
			</div>
		</section>

		<!-- Featured & Recent & CTA (unchanged) -->
		{#if featuredProperties.length > 0}
			<section class="py-16 bg-white">
				<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
					<div class="flex items-center justify-between mb-8">
						<div>
							<h2 class="text-3xl font-bold text-slate-900">Featured Properties</h2>
							<p class="mt-2 text-slate-600">Handpicked premium properties for you</p>
						</div>
						<a href="/listings?sort=price&order=desc" class="text-slate-700 hover:text-slate-900 font-semibold flex items-center gap-2">
							View all
							<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
							</svg>
						</a>
					</div>

					<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{#each featuredProperties as property}
							<PropertyCard {property} />
						{/each}
					</div>
				</div>
			</section>
		{/if}

		{#if recentProperties.length > 0}
			<section class="py-16 bg-white">
				<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
					<div class="flex items-center justify-between mb-8">
						<div>
							<h2 class="text-3xl font-bold text-slate-900">Recently Listed</h2>
							<p class="mt-2 text-slate-600">Fresh properties just added to our platform</p>
						</div>
						<a href="/listings" class="text-slate-700 hover:text-slate-900 font-semibold flex items-center gap-2">
							View all
							<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
							</svg>
						</a>
					</div>

					<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{#each recentProperties as property}
							<PropertyCard {property} />
						{/each}
					</div>
				</div>
			</section>
		{/if}

		<section class="py-16 bg-slate-100 text-slate-800">
			<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div class="text-center max-w-3xl mx-auto">
					<h2 class="text-4xl font-bold">Ready to Find Your Dream Property?</h2>
					<p class="mt-4 text-lg text-slate-600">Start your search today and discover the perfect home or investment opportunity</p>
					<div class="mt-8 flex justify-center gap-4">
						<a href="/listings" class="bg-slate-800 text-white px-8 py-3 rounded-lg font-semibold hover:bg-slate-700 transition">Browse All Properties</a>
						<a href="/login" class="border-2 border-slate-800 text-slate-800 px-8 py-3 rounded-lg font-semibold hover:bg-slate-200 transition">List Your Property</a>
					</div>
				</div>
			</div>
		</section>
	{/if}

	<Footer />
</div>