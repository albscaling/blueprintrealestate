<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { extractRole } from '$lib/services/auth';
	import { page } from '$app/stores';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import MediaGallery from '$lib/components/MediaGallery.svelte';

	let user = $state(null);
	let activeTab = $state('pending');
	let pending = $state([]);
	let approved = $state([]);
	let declined = $state([]);
	let loading = $state(true);

	async function checkAuth() {
		const { data: authData } = await supabase.auth.getUser();
		user = authData?.user || null;
		const role = extractRole(user);
		if (!user || role !== 'agent') {
			goto(resolve('/login'));
			return;
		}

		// Fetch requests client-side
		await loadRequests();
	}

	async function loadRequests() {
		loading = true;
		const { data: requests } = await supabase
			.from('property_requests')
			.select('*')
			.eq('agent_id', user.id)
			.order('created_at', { ascending: false });

		pending = requests?.filter((r) => r.status === 'pending') || [];
		approved = requests?.filter((r) => r.status === 'approved') || [];
		declined = requests?.filter((r) => r.status === 'declined') || [];
		loading = false;
	}

	onMount(checkAuth);

	const tabs = $derived([
		{ id: 'pending', label: 'Pending', count: pending.length },
		{ id: 'approved', label: 'Approved', count: approved.length },
		{ id: 'declined', label: 'Declined', count: declined.length }
	]);

	const currentRequests = $derived(
		activeTab === 'pending' ? pending : activeTab === 'approved' ? approved : declined
	);
</script>

<svelte:head>
	<title>My Requests - Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />
	
	<section class="mx-auto max-w-4xl space-y-6 px-4 pt-28 pb-12 sm:px-6 lg:px-8">
		<div>
			<a
				href={resolve(`/agent/${$page.params.name}`)}
				class="text-sm text-slate-700 hover:text-slate-900">← Back to Dashboard</a
			>
			<h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900">My Requests</h1>
		<p class="mt-2 text-slate-600">Track the status of your property submissions</p>
	</div>

	{#if loading}
		<div class="rounded-xl border border-slate-200 bg-white p-8 text-center">
			<p class="text-slate-600">Loading requests...</p>
		</div>
	{:else}
		<div class="border-b border-slate-200">
			<nav class="-mb-px flex gap-6">
				{#each tabs as tab (tab.id)}
					<button
						type="button"
						onclick={() => (activeTab = tab.id)}
						class="border-b-2 px-1 py-4 text-sm font-medium transition {activeTab === tab.id
							? 'border-slate-800 text-slate-800'
							: 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'}"
					>
						{tab.label}
						<span
							class="ml-2 rounded-full px-2 py-0.5 text-xs {activeTab === tab.id
								? 'bg-slate-100 text-slate-800'
								: 'bg-slate-100 text-slate-600'}"
						>
							{tab.count}
						</span>
					</button>
				{/each}
			</nav>
		</div>

		{#if currentRequests.length === 0}
			<div class="rounded-xl border border-slate-200 bg-white p-8 text-center">
				<svg class="mx-auto h-12 w-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
				</svg>
				<p class="mt-4 text-slate-600">No {activeTab} requests.</p>
			</div>
		{:else}
			<div class="space-y-4">
				{#each currentRequests as req (req.id)}
					<div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
						<!-- Header with Title and Status -->
						<div class="flex items-start justify-between gap-4 mb-4 pb-4 border-b border-slate-200">
							<div class="flex-1">
								<h3 class="text-xl font-bold text-slate-900">{req.title}</h3>
								<div class="mt-2 flex items-center gap-3">
									<span
										class="inline-block rounded-full px-3 py-1 text-xs font-semibold {req.status === 'approved'
											? 'bg-green-100 text-green-800'
											: req.status === 'declined'
												? 'bg-red-100 text-red-800'
												: 'bg-amber-100 text-amber-800'}"
									>
										{req.status.toUpperCase()}
									</span>
									<span class="text-xs text-slate-500">
										Submitted: {new Date(req.created_at).toLocaleDateString()}
										{#if req.reviewed_at}
											• Reviewed: {new Date(req.reviewed_at).toLocaleDateString()}
										{/if}
									</span>
								</div>
							</div>
						</div>

						<!-- Description -->
						{#if req.description}
							<div class="mb-6">
								<h4 class="text-sm font-semibold text-slate-700 mb-2">Description</h4>
								<p class="text-slate-600 leading-relaxed">{req.description}</p>
							</div>
						{/if}

						<!-- Property Details Grid -->
						<div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
							<!-- Price & Location -->
							<div class="space-y-3">
								<h4 class="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-2">
									Price & Location
								</h4>
								<div class="space-y-2 text-sm">
									<div class="flex justify-between">
										<span class="text-slate-600">Price:</span>
										<span class="font-semibold text-slate-900">${req.price?.toLocaleString()}</span>
									</div>
									<div class="flex justify-between">
										<span class="text-slate-600">Location:</span>
										<span class="font-medium text-slate-900">{req.location || 'N/A'}</span>
									</div>
									{#if req.listing_type}
										<div class="flex justify-between">
											<span class="text-slate-600">Listing Type:</span>
											<span class="font-medium text-slate-900 capitalize">{req.listing_type}</span>
										</div>
									{/if}
									{#if req.property_type}
										<div class="flex justify-between">
											<span class="text-slate-600">Property Type:</span>
											<span class="font-medium text-slate-900">{req.property_type}</span>
										</div>
									{/if}
									{#if req.latitude && req.longitude}
										<div class="flex justify-between">
											<span class="text-slate-600">Coordinates:</span>
											<span class="font-mono text-xs text-slate-700">
												{req.latitude.toFixed(4)}, {req.longitude.toFixed(4)}
											</span>
										</div>
									{/if}
								</div>
							</div>

							<!-- Rooms & Area -->
							<div class="space-y-3">
								<h4 class="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-2">
									Rooms & Area
								</h4>
								<div class="space-y-2 text-sm">
									{#if req.rooms}
										<div class="flex justify-between">
											<span class="text-slate-600">Total Rooms:</span>
											<span class="font-semibold text-slate-900">{req.rooms}</span>
										</div>
									{/if}
									{#if req.bedrooms}
										<div class="flex justify-between">
											<span class="text-slate-600">Bedrooms:</span>
											<span class="font-semibold text-slate-900">{req.bedrooms}</span>
										</div>
									{/if}
									{#if req.bathrooms}
										<div class="flex justify-between">
											<span class="text-slate-600">Bathrooms:</span>
											<span class="font-semibold text-slate-900">{req.bathrooms}</span>
										</div>
									{/if}
									{#if req.floors}
										<div class="flex justify-between">
											<span class="text-slate-600">Floors:</span>
											<span class="font-semibold text-slate-900">{req.floors}</span>
										</div>
									{/if}
								</div>
							</div>

							<!-- Measurements -->
							<div class="space-y-3">
								<h4 class="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-2">
									Measurements
								</h4>
								<div class="space-y-2 text-sm">
									{#if req.m2_living}
										<div class="flex justify-between">
											<span class="text-slate-600">Living Area:</span>
											<span class="font-semibold text-slate-900">{req.m2_living} m²</span>
										</div>
									{/if}
									{#if req.m2_neto}
										<div class="flex justify-between">
											<span class="text-slate-600">Net Area:</span>
											<span class="font-semibold text-slate-900">{req.m2_neto} m²</span>
										</div>
									{/if}
									{#if req.m2_bruto}
										<div class="flex justify-between">
											<span class="text-slate-600">Gross Area:</span>
											<span class="font-semibold text-slate-900">{req.m2_bruto} m²</span>
										</div>
									{/if}
								</div>
							</div>

							<!-- Building Info -->
							<div class="space-y-3">
								<h4 class="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-2">
									Building Information
								</h4>
								<div class="space-y-2 text-sm">
									{#if req.year_built}
										<div class="flex justify-between">
											<span class="text-slate-600">Year Built:</span>
											<span class="font-semibold text-slate-900">{req.year_built}</span>
										</div>
									{/if}
									{#if req.month_built}
										<div class="flex justify-between">
											<span class="text-slate-600">Month Built:</span>
											<span class="font-semibold text-slate-900">
												{['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][req.month_built - 1] || req.month_built}
											</span>
										</div>
									{/if}
								</div>
							</div>
						</div>

						<!-- Amenities -->
						{#if req.parking || req.garden || req.pool || req.balcony || req.elevator || req.furnished}
							<div class="mb-6">
								<h4 class="text-sm font-semibold text-slate-700 mb-3">Amenities</h4>
								<div class="flex flex-wrap gap-2">
									{#if req.parking}
										<span class="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
											🚗 Parking
										</span>
									{/if}
									{#if req.garden}
										<span class="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
											🌳 Garden
										</span>
									{/if}
									{#if req.pool}
										<span class="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-700">
											🏊 Pool
										</span>
									{/if}
									{#if req.balcony}
										<span class="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">
											🏡 Balcony
										</span>
									{/if}
									{#if req.elevator}
										<span class="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
											🛗 Elevator
										</span>
									{/if}
									{#if req.furnished}
										<span class="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
											🛋️ Furnished
										</span>
									{/if}
								</div>
							</div>
						{/if}

						<!-- Media Gallery -->
						{#if req.media_urls && req.media_urls.length > 0}
							<div class="mb-6">
								<h4 class="text-sm font-semibold text-slate-700 mb-3">
									Media ({req.media_urls.length})
								</h4>
								<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
									{#each req.media_urls as mediaUrl}
										<a
											href={mediaUrl}
											target="_blank"
											class="group relative aspect-video overflow-hidden rounded-lg border border-slate-300 hover:border-slate-400 transition"
										>
											{#if mediaUrl.includes('/videos/')}
												<video
													src={mediaUrl}
													class="h-full w-full object-cover"
													muted
													preload="metadata"
												></video>
												<div class="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition">
													<div class="rounded-full bg-white/90 p-2">
														<svg class="w-6 h-6 text-slate-700" fill="currentColor" viewBox="0 0 20 20">
															<path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
														</svg>
													</div>
												</div>
											{:else}
												<img
													src={mediaUrl}
													alt="Property media"
													class="h-full w-full object-cover group-hover:scale-105 transition"
												/>
											{/if}
										</a>
									{/each}
								</div>
							</div>
						{/if}

						<!-- Decline Reason (if declined) -->
						{#if req.status === 'declined' && req.admin_comment}
							<div class="rounded-lg bg-red-50 border border-red-200 p-4">
								<div class="flex items-start gap-3">
									<div class="shrink-0 text-red-500 text-xl">⚠️</div>
									<div>
										<h4 class="text-sm font-semibold text-red-900 mb-1">Decline Reason</h4>
										<p class="text-sm text-red-700">{req.admin_comment}</p>
									</div>
								</div>
							</div>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	{/if}
	</section>
	
	<Footer />
</div>
