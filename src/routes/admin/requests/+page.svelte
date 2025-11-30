<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { extractRole } from '$lib/services/auth';
	import { enhance } from '$app/forms';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let user = $state(null);
	let accessToken = $state('');
	let activeTab = $state('pending');
	let declineModal = $state(null);
	let declineComment = $state('');
	let pending = $state([]);
	let approved = $state([]);
	let declined = $state([]);
	let loading = $state(true);
	let errorMessage = $state('');
	let processingRequestId = $state(null);

	async function checkAuth() {
		const { data: authData } = await supabase.auth.getUser();
		user = authData?.user || null;
		const role = extractRole(user);

		if (!user || role !== 'admin') {
			goto(resolve('/login'));
			return;
		}
		const sess = await supabase.auth.getSession();
		accessToken = sess.data.session?.access_token || '';

		await loadRequests();
	}

	async function loadRequests() {
		loading = true;
		errorMessage = '';

		const { data: requests, error } = await supabase
			.from('property_requests')
			.select('*')
			.order('created_at', { ascending: false });

		if (error) {
			console.error('Error loading requests:', error);
			errorMessage = `Failed to load requests: ${error.message}`;
			loading = false;
			return;
		}

		pending = requests?.filter((r) => r.status === 'pending') || [];
		approved = requests?.filter((r) => r.status === 'approved') || [];
		declined = requests?.filter((r) => r.status === 'declined') || [];
		loading = false;
	}

	function openDeclineModal(requestId) {
		declineModal = requestId;
		declineComment = '';
	}

	onMount(checkAuth);

	const tabs = $derived([
		{ id: 'pending', label: 'Pending', count: pending.length, color: 'amber' },
		{ id: 'approved', label: 'Approved', count: approved.length, color: 'green' },
		{ id: 'declined', label: 'Declined', count: declined.length, color: 'red' }
	]);

	const currentRequests = $derived(
		activeTab === 'pending' ? pending : activeTab === 'approved' ? approved : declined
	);
</script>

<svelte:head>
	<title>Review Requests | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />

	<div class="mx-auto max-w-7xl px-4 pt-28 pb-8 sm:px-6 lg:px-8">
		<div class="mb-8">
			<a href={resolve('/admin')} class="text-sm text-slate-700 hover:text-slate-900 font-medium"
				>← Back to Dashboard</a
			>
			<h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900">Review Requests</h1>
			<p class="mt-2 text-slate-600">Manage agent property submissions</p>
		</div>

		{#if loading}
			<div class="rounded-xl border border-slate-200 bg-white p-8 text-center">
				<div class="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-slate-800"></div>
				<p class="mt-4 text-slate-600">Loading requests...</p>
			</div>
		{:else if errorMessage}
			<div class="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
				<p class="text-red-700">{errorMessage}</p>
				<button
					onclick={() => loadRequests()}
					class="mt-4 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
				>
					Retry
				</button>
			</div>
		{:else}
			<!-- Tabs -->
			<div class="mb-6 border-b border-slate-200 bg-white rounded-t-xl">
				<nav class="flex px-6">
					{#each tabs as tab (tab.id)}
						<button
							type="button"
							onclick={() => (activeTab = tab.id)}
							class="relative border-b-2 px-6 py-4 text-sm font-semibold transition {activeTab === tab.id
								? tab.color === 'amber' ? 'border-amber-500 text-amber-700' :
								  tab.color === 'green' ? 'border-green-500 text-green-700' :
								  'border-red-500 text-red-700'
								: 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'}"
						>
							{tab.label}
							<span
								class="ml-2 rounded-full px-2.5 py-0.5 text-xs font-medium {activeTab === tab.id
									? tab.color === 'amber' ? 'bg-amber-100 text-amber-800' :
									  tab.color === 'green' ? 'bg-green-100 text-green-800' :
									  'bg-red-100 text-red-800'
									: 'bg-slate-100 text-slate-600'}"
							>
								{tab.count}
							</span>
						</button>
					{/each}
				</nav>
			</div>

			<!-- Content -->
			{#if currentRequests.length === 0}
				<div class="rounded-xl border border-slate-200 bg-white p-12 text-center">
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
									<span
										class="mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold {req.status === 'approved'
											? 'bg-green-100 text-green-800'
											: req.status === 'declined'
												? 'bg-red-100 text-red-800'
												: 'bg-amber-100 text-amber-800'}"
									>
										{req.status.toUpperCase()}
									</span>
								</div>

								{#if activeTab === 'pending'}
									<div class="flex gap-2">
										<form
											method="post"
											action="?/approve"
											use:enhance={() => {
												processingRequestId = req.id;
												return async ({ result, update }) => {
													await update();
													if (result.type === 'success') {
														await loadRequests();
													}
													processingRequestId = null;
												};
											}}
										>
											<input type="hidden" name="access_token" value={accessToken} />
											<input type="hidden" name="requestId" value={req.id} />
											<button
												type="submit"
												disabled={processingRequestId === req.id}
												class="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-green-400 transition"
											>
												{processingRequestId === req.id ? 'Processing...' : '✓ Approve'}
											</button>
										</form>
										<button
											type="button"
											onclick={() => openDeclineModal(req.id)}
											disabled={processingRequestId === req.id}
											class="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-400 transition"
										>
											✕ Decline
										</button>
									</div>
								{/if}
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

							<!-- Agent Contact -->
							{#if req.agent_phone || req.agent_email}
								<div class="mb-6 bg-slate-50 rounded-lg p-4">
									<h4 class="text-sm font-semibold text-slate-700 mb-3">Agent Contact</h4>
									<div class="space-y-2 text-sm">
										{#if req.agent_phone}
											<div class="flex items-center gap-2">
												<span class="text-slate-600">📞</span>
												<a href="tel:{req.agent_phone}" class="font-medium text-blue-600 hover:text-blue-800">
													{req.agent_phone}
												</a>
											</div>
										{/if}
										{#if req.agent_email}
											<div class="flex items-center gap-2">
												<span class="text-slate-600">✉️</span>
												<a href="mailto:{req.agent_email}" class="font-medium text-blue-600 hover:text-blue-800">
													{req.agent_email}
												</a>
											</div>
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

							<!-- Property Documents (admin only) -->
							{#if req.document_urls && req.document_urls.length > 0}
								<div class="mb-6">
									<h4 class="text-sm font-semibold text-slate-700 mb-3">
										Documents ({req.document_urls.length})
									</h4>
									<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
										{#each req.document_urls as docUrl, i}
											<div class="border rounded-lg p-4 bg-slate-50 flex flex-col items-start">
												<div class="flex items-center gap-2 mb-2">
													<svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
														<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
													</svg>
													<span class="font-medium text-slate-800 truncate">Document {i+1}</span>
												</div>
												<div class="flex gap-3 mb-2">
													{#if docUrl.endsWith('.pdf')}
														<a href={docUrl} target="_blank" rel="noopener noreferrer" class="text-blue-600 underline text-xs" title="Preview">Preview</a>
													{:else if docUrl.endsWith('.docx') || docUrl.endsWith('.doc')}
														<a href={docUrl} target="_blank" rel="noopener noreferrer" class="text-blue-600 underline text-xs" title="Preview">Preview</a>
													{:else}
														<a href={docUrl} target="_blank" rel="noopener noreferrer" class="text-blue-600 underline text-xs" title="Open">Open</a>
													{/if}
													<button type="button" class="text-green-600 underline text-xs" title="Download" onclick={async () => {
														try {
															const response = await fetch(docUrl);
															const blob = await response.blob();
															const url = window.URL.createObjectURL(blob);
															const a = document.createElement('a');
															a.style.display = 'none';
															a.href = url;
															a.download = `document_${i+1}`;
															document.body.appendChild(a);
															a.click();
															window.URL.revokeObjectURL(url);
															document.body.removeChild(a);
														} catch (e) {
															alert('Failed to download file.');
														}
													}}>Download</button>
												</div>
												{#if docUrl.endsWith('.pdf')}
													<iframe src={docUrl} class="w-full h-40 border rounded bg-white mt-2" style="min-width:200px;" title="PDF Preview"></iframe>
												{:else if docUrl.endsWith('.docx') || docUrl.endsWith('.doc')}
													<div class="flex items-center gap-2 mt-2 text-xs text-slate-600">
														<svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
															<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
														</svg>
														<span>DOCX/DOC file preview not supported. Use Preview/Open to view.</span>
													</div>
												{:else}
													<div class="flex items-center gap-2 mt-2 text-xs text-slate-600">
														<svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
															<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
														</svg>
														<span>File preview not supported.</span>
													</div>
												{/if}
											</div>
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
	</div>

	{#if declineModal}
		<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
		<div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
			<h3 class="mb-4 text-lg font-semibold text-slate-900">Decline Request</h3>
			<form
				method="post"
				action="?/decline"
				use:enhance={() => {
					processingRequestId = declineModal;
					return async ({ result, update }) => {
						await update();
						if (result.type === 'success') {
							declineModal = null;
							declineComment = '';
							// Reload the requests list
							await loadRequests();
						}
						processingRequestId = null;
					};
				}}
			>
				<input type="hidden" name="access_token" value={accessToken} />
				<input type="hidden" name="requestId" value={declineModal} />
				<div>
					<label class="block text-sm font-medium text-slate-700" for="admin_comment">
						Reason (optional)
					</label>
					<textarea
						id="admin_comment"
						name="admin_comment"
						bind:value={declineComment}
						rows="3"
						class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
						placeholder="Explain why this request was declined..."
					></textarea>
				</div>
				<div class="mt-4 flex justify-end gap-3">
					<button
						type="button"
						onclick={() => (declineModal = null)}
						disabled={processingRequestId !== null}
						class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:bg-slate-100"
					>
						Cancel
					</button>
					<button
						type="submit"
					disabled={processingRequestId !== null}
					class="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-400"
				>
					{processingRequestId !== null ? 'Processing...' : 'Decline'}
				</button>
		</div>
	</form>
</div>
</div>
		{/if}

<Footer />
</div>