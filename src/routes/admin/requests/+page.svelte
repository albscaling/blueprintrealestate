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
	let declineModal = $state(null);
	let declineComment = $state('');
	let agentGroups = $state([]);
	let loading = $state(true);
	let errorMessage = $state('');
	let processingRequestId = $state(null);

	async function checkAuth() {
		const { data: authData } = await supabase.auth.getUser();
		user = authData?.user || null;
		const role = extractRole(user);
		console.log('Admin user:', user);
		console.log('Admin role:', role);

		if (!user || role !== 'admin') {
			goto(resolve('/login'));
			return;
		}
		const sess = await supabase.auth.getSession();
		accessToken = sess.data.session?.access_token || '';
		console.log('Access token:', accessToken ? 'Present' : 'Missing');

		// Add small delay to ensure session is set in client
		await new Promise((resolve) => setTimeout(resolve, 100));

		// Fetch requests client-side
		await loadRequests();
	}

	async function loadRequests() {
		loading = true;
		errorMessage = '';

		// Simplified query - just get the requests
		console.log('Fetching property requests...');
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

		console.log('Loaded requests:', requests);

		// Group by agent
		const grouped = (requests || []).reduce((groups, request) => {
			const agentId = request.agent_id;
			if (!groups[agentId]) {
				groups[agentId] = {
					agentId: agentId,
					requests: []
				};
			}
			groups[agentId].requests.push(request);
			return groups;
		}, {});

		agentGroups = Object.entries(grouped);
		loading = false;
	}

	function openDeclineModal(requestId) {
		declineModal = requestId;
		declineComment = '';
	}

	onMount(checkAuth);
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
			<p class="mt-2 text-slate-600">Approve or decline agent property submissions</p>
		</div>

		{#if loading}
			<div class="rounded-xl border border-slate-200 bg-white p-8 text-center">
				<p class="text-slate-600">Loading requests...</p>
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
		{:else if agentGroups.length === 0}
			<div class="rounded-xl border border-slate-200 bg-white p-8 text-center">
				<p class="text-slate-600">No pending requests at the moment.</p>
			</div>
	{:else}
		{#each agentGroups as [, group] (group.agentId)}
			<div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
				<h2 class="mb-4 text-lg font-semibold text-slate-900">
					Agent ID: {group.agentId}
				</h2>

				<div class="space-y-4">
					{#each group.requests as req (req.id)}
						<div
							class="rounded-lg border border-slate-200 bg-slate-50 p-4 {req.status !== 'pending'
								? 'opacity-60'
								: ''}"
						>
							<div class="flex items-start justify-between gap-4">
								<div class="flex-1">
									<h3 class="font-semibold text-slate-900">{req.title}</h3>
									<p class="mt-1 text-sm text-slate-600">{req.description || 'No description'}</p>
									
									<div class="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-700">
										<div><strong>Price:</strong> ${req.price?.toLocaleString()}</div>
										<div><strong>Location:</strong> {req.location || 'N/A'}</div>
										{#if req.rooms}
											<div><strong>Rooms:</strong> {req.rooms}</div>
										{/if}
										{#if req.m2_living}
											<div><strong>Living Area:</strong> {req.m2_living} m²</div>
										{/if}
										{#if req.m2_neto}
											<div><strong>Net Area:</strong> {req.m2_neto} m²</div>
										{/if}
										{#if req.year_built}
											<div><strong>Year Built:</strong> {req.year_built}</div>
										{/if}
										{#if req.month_built}
											<div><strong>Month Built:</strong> {req.month_built}</div>
										{/if}
										{#if req.latitude && req.longitude}
											<div class="col-span-2"><strong>Coordinates:</strong> {req.latitude.toFixed(4)}, {req.longitude.toFixed(4)}</div>
										{/if}
										{#if req.agent_phone}
											<div><strong>Agent Phone:</strong> {req.agent_phone}</div>
										{/if}
										{#if req.agent_email}
											<div><strong>Agent Email:</strong> {req.agent_email}</div>
										{/if}
									</div>

									{#if req.image_urls && req.image_urls.length > 0}
										<div class="mt-3">
											<p class="text-sm font-medium text-slate-700 mb-2">
												Images ({req.image_urls.length}):
											</p>
											<div class="grid grid-cols-3 gap-2">
												{#each req.image_urls as imageUrl, idx (imageUrl)}
												<a
													href={imageUrl}
													target="_blank"
													class="group relative aspect-video overflow-hidden rounded-lg border border-slate-300 hover:border-slate-700"
												>
														<img
															src={imageUrl}
															alt="Property {idx + 1}"
															class="h-full w-full object-cover transition group-hover:scale-105"
														/>
														<div class="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition"></div>
													</a>
												{/each}
											</div>
										</div>
									{:else if req.image_url}
										<div class="mt-3">
											<a
												href={req.image_url}
												target="_blank"
												class="group relative block aspect-video w-48 overflow-hidden rounded-lg border border-slate-300 hover:border-slate-700"
											>
												<img
													src={req.image_url}
													alt="Property"
													class="h-full w-full object-cover transition group-hover:scale-105"
												/>
											</a>
										</div>
									{/if}
									<div class="mt-3">
										<span
											class="inline-block rounded-full px-2 py-1 text-xs font-medium {req.status ===
											'approved'
												? 'bg-green-100 text-green-800'
												: req.status === 'declined'
													? 'bg-red-100 text-red-800'
													: 'bg-yellow-100 text-yellow-800'}"
										>
											{req.status}
										</span>
									</div>
								</div>

								{#if req.status === 'pending'}
									<div class="flex flex-col gap-2">
										<form
											method="post"
											action="?/approve"
											use:enhance={() => {
												processingRequestId = req.id;
												return async ({ result, update }) => {
													await update();
													if (result.type === 'success') {
														// Reload the requests list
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
												class="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-green-400"
											>
												{processingRequestId === req.id ? 'Processing...' : 'Approve'}
											</button>
										</form>
										<button
											type="button"
											onclick={() => openDeclineModal(req.id)}
											disabled={processingRequestId === req.id}
											class="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-400"
										>
											Decline
										</button>
									</div>
								{/if}
					</div>

					{#if req.status === 'declined' && req.admin_comment}
						<div class="mt-3 rounded bg-red-50 p-3 text-sm text-red-700">
							<strong>Decline Reason:</strong>
							{req.admin_comment}
						</div>
					{/if}
				</div>
			{/each}
		</div>
	</div>
{/each}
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