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
		// Load property types
		const typesResult = await getPropertyTypes();
		if (typesResult.data) {
			propertyTypes = typesResult.data;
		}

		// Load featured properties
		const featuredResult = await getFeaturedProperties(6);
		if (featuredResult.data) {
			featuredProperties = featuredResult.data;
		}

		// Load recent properties
		const recentResult = await getRecentProperties(6);
		if (recentResult.data) {
			recentProperties = recentResult.data;
		}

		// Load properties by type (first 4 properties for each type)
		for (const type of propertyTypes.slice(0, 4)) {
			const result = await getPropertiesByType(type.slug, 4);
			if (result.data && result.data.length > 0) {
				propertiesByType[type.slug] = {
					type,
					properties: result.data
				};
			}
		}

		loading = false;
	}

	onMount(loadData);
</script>

<svelte:head>
	<title>Blueprint Real Estate | Find Your Dream Property</title>
	<meta name="description" content="Search and discover the perfect property in Albania. Browse apartments, houses, villas, and commercial real estate." />
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="public" />

	<!-- HERO SECTION with subtle gradient, accents, and details -->
	<section class="relative isolate overflow-hidden bg-linear-to-b from-slate-50 via-slate-100 to-slate-50 text-slate-800">
		<!-- Decorative blurred accents -->
		<div class="pointer-events-none absolute inset-x-0 -top-20 flex justify-center" aria-hidden="true">
			<div class="h-48 w-48 rounded-full bg-emerald-200/40 blur-3xl"></div>
		</div>
		<div class="pointer-events-none absolute -right-10 top-1/3" aria-hidden="true">
			<div class="h-40 w-40 rounded-full bg-indigo-200/40 blur-3xl"></div>
		</div>
		
		<!-- Background Video -->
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
				<h1 class="mt-4 text-5xl font-extrabold tracking-tight sm:text-6xl">
					Find Your Dream Property
				</h1>

				<p class="mt-5 text-lg text-slate-600">
					Discover homes, apartments, and commercial spaces across Albania—with clear details and modern search.
				</p>

				<!-- Search Bar Component -->
				<div class="mt-10">
					<SearchBar propertyTypes={propertyTypes} />
				</div>

				<!-- Quick Stats -->
				<div class="mt-10 grid grid-cols-3 gap-6 max-w-2xl mx-auto">
					<div class="rounded-xl bg-white/70 p-4 ring-1 ring-slate-200 backdrop-blur">
						<div class="text-3xl font-bold text-slate-800">{featuredProperties.length + recentProperties.length}+</div>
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

				<!-- Popular areas chips -->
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
		<!-- Property Image Gallery Showcase -->
		<section class="py-16 bg-slate-100">
			<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div class="text-center mb-12">
					<h2 class="text-3xl font-bold text-slate-900">Explore Our Properties</h2>
					<p class="mt-2 text-slate-600">Browse through our curated collection of premium real estate</p>
				</div>

				<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
					<div class="col-span-2 row-span-2">
						<img src="/src/lib/assets/content/images/img1.jpeg" alt="Property showcase" class="w-full h-full object-cover rounded-xl shadow-lg hover:shadow-xl transition-shadow" />
					</div>
					<div>
						<img src="/src/lib/assets/content/images/img2.jpeg" alt="Property showcase" class="w-full h-48 object-cover rounded-xl shadow-lg hover:shadow-xl transition-shadow" />
					</div>
					<div>
						<img src="/src/lib/assets/content/images/img3.jpeg" alt="Property showcase" class="w-full h-48 object-cover rounded-xl shadow-lg hover:shadow-xl transition-shadow" />
					</div>
					<div>
						<img src="/src/lib/assets/content/images/img4.jpeg" alt="Property showcase" class="w-full h-48 object-cover rounded-xl shadow-lg hover:shadow-xl transition-shadow" />
					</div>
					<div>
						<img src="/src/lib/assets/content/images/img5.jpeg" alt="Property showcase" class="w-full h-48 object-cover rounded-xl shadow-lg hover:shadow-xl transition-shadow" />
					</div>
					<div class="col-span-2">
						<img src="/src/lib/assets/content/images/img6.jpeg" alt="Property showcase" class="w-full h-48 object-cover rounded-xl shadow-lg hover:shadow-xl transition-shadow" />
					</div>
					<div>
						<img src="/src/lib/assets/content/images/img7.jpeg" alt="Property showcase" class="w-full h-48 object-cover rounded-xl shadow-lg hover:shadow-xl transition-shadow" />
					</div>
					<div>
						<img src="/src/lib/assets/content/images/img8.jpeg" alt="Property showcase" class="w-full h-48 object-cover rounded-xl shadow-lg hover:shadow-xl transition-shadow" />
					</div>
				</div>
			</div>
		</section>

		<!-- Browse by Category (first) -->
		<section class="py-16 bg-white">
			<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div class="text-center mb-12">
					<h2 class="text-3xl font-bold text-slate-900">Browse by Category</h2>
					<p class="mt-2 text-slate-600">Explore properties that match your needs</p>
				</div>

				<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
					{#each propertyTypes as type}
						<a
							href="/listings?type={type.id}"
							class="bg-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow border border-slate-200 hover:border-slate-300"
						>
							<div class="text-4xl mb-3">{type.icon || '🏠'}</div>
							<div class="font-semibold text-slate-900">{type.name}</div>
						</a>
					{/each}
				</div>
			</div>
		</section>

		<!-- Featured Properties Section -->
		{#if featuredProperties.length > 0}
			<section class="py-16 bg-white">
				<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
					<div class="flex items-center justify-between mb-8">
						<div>
							<h2 class="text-3xl font-bold text-slate-900">Featured Properties</h2>
							<p class="mt-2 text-slate-600">Handpicked premium properties for you</p>
						</div>
						<a
							href="/listings?sort=price&order=desc"
							class="text-slate-700 hover:text-slate-900 font-semibold flex items-center gap-2"
						>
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

		<!-- Removed individual category sections per request -->

		<!-- Recently Listed Properties -->
		{#if recentProperties.length > 0}
			<section class="py-16 bg-white">
				<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
					<div class="flex items-center justify-between mb-8">
						<div>
							<h2 class="text-3xl font-bold text-slate-900">Recently Listed</h2>
							<p class="mt-2 text-slate-600">Fresh properties just added to our platform</p>
						</div>
						<a
							href="/listings"
							class="text-slate-700 hover:text-slate-900 font-semibold flex items-center gap-2"
						>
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

		<!-- Browse by Category CTA -->
		<!-- Removed duplicate Browse by Category section (moved to top) -->

		<!-- Call to Action -->
		<section class="py-16 bg-slate-100 text-slate-800">
			<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div class="text-center max-w-3xl mx-auto">
					<h2 class="text-4xl font-bold">Ready to Find Your Dream Property?</h2>
					<p class="mt-4 text-lg text-slate-600">
						Start your search today and discover the perfect home or investment opportunity
					</p>
					<div class="mt-8 flex justify-center gap-4">
						<a
							href="/listings"
							class="bg-slate-800 text-white px-8 py-3 rounded-lg font-semibold hover:bg-slate-700 transition"
						>
							Browse All Properties
						</a>
						<a
							href="/login"
							class="border-2 border-slate-800 text-slate-800 px-8 py-3 rounded-lg font-semibold hover:bg-slate-200 transition"
						>
							List Your Property
						</a>
					</div>
				</div>
			</div>
		</section>
	{/if}

	<Footer />
</div>