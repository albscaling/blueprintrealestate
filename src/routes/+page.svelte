<script>
	import { onMount } from 'svelte';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import SearchBar from '$lib/components/SearchBar.svelte';
	import PropertyCard from '$lib/components/PropertyCard.svelte';
	import { getPropertyTypes, getFeaturedProperties, getRecentProperties, getPropertiesByType } from '$lib/services/search';

	// Import gallery images and hero video so the bundler includes them
	import heroVideo from '$lib/assets/content/videos/video1.mp4';
	import img1 from '$lib/assets/content/images/img1.jpeg';
	import img2 from '$lib/assets/content/images/img2.jpeg';
	import img3 from '$lib/assets/content/images/img3.jpeg';
	import img4 from '$lib/assets/content/images/img4.jpeg';
	import img5 from '$lib/assets/content/images/img5.jpeg';
	import img6 from '$lib/assets/content/images/img6.jpeg';
	import img7 from '$lib/assets/content/images/img7.jpeg';
	import img8 from '$lib/assets/content/images/img8.jpeg';
	import img9 from '$lib/assets/content/images/img9.jpeg';
	import img10 from '$lib/assets/content/images/img10.jpeg';
	import img11 from '$lib/assets/content/images/img11.jpeg';
	import img12 from '$lib/assets/content/images/img12.jpeg';
	import img13 from '$lib/assets/content/images/img13.jpeg';
	import img14 from '$lib/assets/content/images/img14.jpeg';

	let propertyTypes = $state([]);
	let featuredProperties = $state([]);
	let recentProperties = $state([]);
	let propertiesByType = $state({});
	let loading = $state(true);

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
		img1,
		img2,
		img3,
		img4,
		img5,
		img6,
		img7,
		img8,
		img9,
		img10,
		img11,
		img12,
		img13,
		img14
	];

	// Simple 5-column layout with strategic larger tiles (15 items = 3 rows x 5 cols)
	const patternClasses = [
		'wide','small','big','small','small',
		'small','tall','small','tall','small',
		'small','small','big','small','wide'
	];
	
	// Use exactly 15 images for clean 5x3 grid
	const galleryImages = [...showcaseImages, showcaseImages[0]];

	// lightbox
	let lightboxOpen = $state(false);
	let lightboxSrc = $state('');
	let lightboxAlt = $state('');
	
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
	<title>Blueprint Real Estate | Find Your Ideal Property</title>
	<meta name="description" content="Search and discover the perfect property in Albania. Browse apartments, houses, villas, and commercial real estate." />
		<style>
		/* ===== Symmetrical varied gallery (rectangle, mirrored sizes) ===== */
		.gallery { max-width:1200px; margin:0 auto; padding:0 1rem; }
		.gallery-grid { display:grid; grid-template-columns:repeat(5,1fr); grid-auto-rows:200px; gap:1rem; }
		.item { position:relative; width:100%; height:100%; overflow:hidden; border-radius:1rem; background:linear-gradient(150deg,#ffffff,#f1f5f9); box-shadow:0 10px 32px rgba(2,6,23,0.06); cursor:pointer; animation:fadeIn .6s both; }
		.item img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; transition:transform .65s cubic-bezier(.2,.8,.2,1), filter .65s; filter:saturate(1.06) contrast(1.05); }
		.item:hover img { transform:scale(1.08); }
		.item::after { content:"View"; position:absolute; inset:0; background:linear-gradient(to top,rgba(15,23,42,0.55),rgba(15,23,42,0)); display:flex; align-items:flex-end; justify-content:flex-start; padding:.75rem 1rem; font-size:.7rem; font-weight:600; letter-spacing:.05em; color:#fff; opacity:0; transition:opacity .35s ease; }
		.item:hover::after { opacity:1; }
		.item.wide { grid-column:span 2; }
		.item.tall { grid-row:span 2; }
		.item.big { grid-column:span 2; grid-row:span 2; }
		@keyframes fadeIn { from { opacity:0; transform:scale(.96); } to { opacity:1; transform:scale(1); } }
		.gallery-grid .item { will-change:transform; }
		@media (max-width:1000px){ .gallery-grid { grid-template-columns:repeat(4,1fr); } }
		@media (max-width:800px){ .gallery-grid { grid-template-columns:repeat(3,1fr); } }
		@media (max-width:640px){ .gallery-grid { grid-template-columns:repeat(2,1fr); grid-auto-rows:180px; } .item { border-radius:.75rem; } .item.wide,.item.tall,.item.big{ grid-column:span 1; grid-row:span 1; } }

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
	<section class="relative isolate overflow-hidden text-slate-800 pt-20">
		<div class="pointer-events-none absolute inset-x-0 -top-20 flex justify-center" aria-hidden="true">
			<div class="h-48 w-48 rounded-full bg-emerald-200/40 blur-3xl"></div>
		</div>
		<div class="pointer-events-none absolute -right-10 top-1/3" aria-hidden="true">
			<div class="h-40 w-40 rounded-full bg-indigo-200/40 blur-3xl"></div>
		</div>

		<div class="absolute inset-0 overflow-hidden">
			<video autoplay muted loop playsinline class="h-full w-full object-cover opacity-30">
				<source src={heroVideo} type="video/mp4" />
			</video>
		</div>

		<div class="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
			<div class="mx-auto max-w-4xl text-center">
			<span class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
				<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z"/></svg>
				Trusted Local Market
			</span>
			<h1 class="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight lg:text-6xl">Find Your Ideal Property</h1>
			<p class="mt-5 text-base sm:text-lg text-slate-600">Discover homes, apartments, and commercial spaces across Albania—with clear details and modern search.</p>				<div class="mt-10"><SearchBar propertyTypes={propertyTypes} /></div>

			<div class="mt-10 grid grid-cols-3 gap-3 sm:gap-6 max-w-2xl mx-auto">
				<div class="rounded-xl p-3 sm:p-4 ring-1 ring-slate-200">
					<div class="text-2xl sm:text-3xl font-bold text-slate-800">{(featuredProperties.length + recentProperties.length) || 0}+</div>
					<div class="text-xs sm:text-sm text-slate-500 mt-1">Properties</div>
				</div>
				<div class="rounded-xl p-3 sm:p-4 ring-1 ring-slate-200">
					<div class="text-2xl sm:text-3xl font-bold text-slate-800">{propertyTypes.length}</div>
					<div class="text-xs sm:text-sm text-slate-500 mt-1">Categories</div>
				</div>
				<div class="rounded-xl p-3 sm:p-4 ring-1 ring-slate-200">
					<div class="text-2xl sm:text-3xl font-bold text-slate-800">100+</div>
					<div class="text-xs sm:text-sm text-slate-500 mt-1">Happy Clients</div>
				</div>
			</div>			</div>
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
		<!-- ======= Modern Gallery ======= -->
		<section class="py-20 bg-slate-100">
			<div class="text-center mb-12">
				<h2 class="text-3xl font-bold text-slate-900">Explore Our Properties</h2>
				<p class="mt-2 text-slate-600">Click any image to view larger</p>
			</div>
			<div class="gallery">
				<div class="gallery-grid" role="list">
					{#each galleryImages as img, i}
						<!-- svelte-ignore a11y_click_events_have_key_events -->
						<button
							type="button"
							class="item {patternClasses[i] || 'small'}"
							aria-label={`View property image ${i+1}`}
							onclick={() => openLightbox(img, `Property image ${i+1}`)}>
							<img src={img} alt={`Property image ${i+1}`} loading="lazy" />
						</button>
					{/each}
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
							<div class="mb-3 flex justify-center">
								{#if type.icon}
									<span class="text-3xl">{type.icon}</span>
								{:else}
									<svg class="w-9 h-9 text-slate-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5L12 4l9 7.5" /><path d="M5 10v10h14V10" /><path d="M9 21v-6h6v6" /></svg>
								{/if}
							</div>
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
							<p class="mt-2 text-slate-600">Premium properties carefully selected for you</p>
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
							<h2 class="text-3xl font-bold text-slate-900">Recently Added</h2>
							<p class="mt-2 text-slate-600">New properties added to our platform</p>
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
					<h2 class="text-3xl sm:text-4xl font-bold">Ready to Find Your Ideal Property?</h2>
					<p class="mt-4 text-base sm:text-lg text-slate-600">Start your search today and discover the perfect home or investment opportunity</p>
					<div class="mt-8 flex flex-col sm:flex-row justify-center gap-4">
						<a href="/listings" class="bg-slate-800 text-white px-6 sm:px-8 py-3 rounded-lg font-semibold hover:bg-slate-700 transition">Browse All Properties</a>
						<a href="/login" class="border-2 border-slate-800 text-slate-800 px-6 sm:px-8 py-3 rounded-lg font-semibold hover:bg-slate-200 transition">List Your Property</a>
					</div>
				</div>
			</div>
		</section>

		<!-- Contact CTA: Buy, Rent, or Sell -->
		<section class="py-20 bg-white">
			<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div class="text-center mb-12">
					<h2 class="text-3xl font-bold text-slate-900">Want to Buy, Rent, or Sell?</h2>
					<p class="mt-2 text-slate-600">Tell us what you need — we'll respond quickly.</p>
				</div>

				<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
					<div class="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm hover:shadow-md transition">
						<div class="mb-4"><svg class="w-10 h-10 text-slate-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5L12 4l9 7.5" /><path d="M5 10v10h14V10" /><path d="M9 21v-6h6v6" /></svg></div>
						<h3 class="text-xl font-semibold text-slate-900">Buy a Property</h3>
						<p class="mt-2 text-slate-600">Get curated listings and expert guidance tailored to your needs.</p>
						<a href="/contact?intent=buy" class="mt-4 inline-block rounded-lg bg-slate-800 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700">Contact Us</a>
					</div>

					<div class="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm hover:shadow-md transition">
						<div class="mb-4"><svg class="w-10 h-10 text-slate-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4" /><path d="M12 13l6-6 3 3-6 6" /><path d="M14 11l2 2" /></svg></div>
						<h3 class="text-xl font-semibold text-slate-900">Rent a Place</h3>
						<p class="mt-2 text-slate-600">Short-term or long-term rentals in prime locations across Albania.</p>
						<a href="/contact?intent=rent" class="mt-4 inline-block rounded-lg bg-slate-800 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700">Contact Us</a>
					</div>

					<div class="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm hover:shadow-md transition">
						<div class="mb-4"><svg class="w-10 h-10 text-slate-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 001 1h2l4 5v-5h4l6 3V6l-6 3H7V7a1 1 0 00-1-1H4a1 1 0 00-1 1v4z" /></svg></div>
						<h3 class="text-xl font-semibold text-slate-900">Sell Your Property</h3>
						<p class="mt-2 text-slate-600">Professional valuation, marketing, and negotiation to maximize value.</p>
						<a href="/contact?intent=sell" class="mt-4 inline-block rounded-lg bg-slate-800 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700">Contact Us</a>
					</div>
				</div>
			</div>
		</section>
	{/if}

	<Footer />
</div>