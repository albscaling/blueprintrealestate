<script>
	import { resolve } from '$app/paths';
	import Map from '$lib/components/Map.svelte';

	export let agent = null;
	export let showMap = true;
</script>

{#if agent}
	<div class="bg-white rounded-xl shadow-lg overflow-hidden border border-slate-200">
		<div class="bg-linear-to-r from-slate-800 to-slate-700 px-6 py-4">
			<h3 class="text-lg font-bold text-white">Contact Agent</h3>
		</div>

		<div class="p-6 space-y-6">
			<!-- Agent Profile -->
			<div class="flex items-start gap-4">
				{#if agent.profile_image_url}
					<img
						src={agent.profile_image_url}
						alt={agent.full_name || agent.email || 'Agent'}
						class="w-20 h-20 rounded-full object-cover border-2 border-slate-200"
					/>
				{:else}
					<div class="w-20 h-20 rounded-full bg-slate-200 flex items-center justify-center text-2xl font-bold text-slate-700">
						{(agent.full_name || agent.email || 'A')[0].toUpperCase()}
					</div>
				{/if}

				<div class="flex-1 min-w-0">
					<h4 class="text-xl font-bold text-slate-900">{agent.full_name || 'Agent'}</h4>
					{#if agent.bio}
						<p class="mt-2 text-sm text-slate-600 line-clamp-3">{agent.bio}</p>
					{/if}
				</div>
			</div>

			<!-- Contact Details -->
			<div class="space-y-3 pt-4 border-t border-slate-200">
				{#if agent.email}
					<div class="flex items-center gap-3">
						<div class="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
							<svg class="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
							</svg>
						</div>
						<div class="min-w-0 flex-1">
							<p class="text-xs text-slate-500 font-medium">Email</p>
							<a href="mailto:{agent.email}" class="text-sm text-slate-900 hover:text-slate-700 font-medium truncate block">
								{agent.email}
							</a>
						</div>
					</div>
				{/if}

				{#if agent.phone}
					<div class="flex items-center gap-3">
						<div class="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
							<svg class="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
							</svg>
						</div>
						<div class="min-w-0 flex-1">
							<p class="text-xs text-slate-500 font-medium">Phone</p>
							<a href="tel:{agent.phone}" class="text-sm text-slate-900 hover:text-slate-700 font-medium">
								{agent.phone}
							</a>
						</div>
					</div>
				{/if}

				{#if agent.city}
					<div class="flex items-center gap-3">
						<div class="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
							<svg class="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
							</svg>
						</div>
						<div class="min-w-0 flex-1">
							<p class="text-xs text-slate-500 font-medium">Location</p>
							<p class="text-sm text-slate-900 font-medium">
								{agent.city}
								{#if agent.address}
									<span class="text-slate-600"> • {agent.address}</span>
								{/if}
							</p>
						</div>
					</div>
				{/if}
			</div>

			<!-- Office Location Map -->
			{#if showMap && agent.latitude && agent.longitude}
				<div class="pt-4 border-t border-slate-200">
					<p class="text-sm font-medium text-slate-700 mb-3">Office Location</p>
					<div class="h-48 rounded-lg overflow-hidden border border-slate-300">
						<Map
							interactive={false}
							center={{ lat: parseFloat(agent.latitude), lng: parseFloat(agent.longitude) }}
							zoom={14}
							marker={{ lat: parseFloat(agent.latitude), lng: parseFloat(agent.longitude) }}
						/>
					</div>
				</div>
			{/if}

			<!-- View Profile Button -->
			{#if agent.id}
				<a
					href={resolve(`/listings/agent/${agent.id}`)}
					class="block w-full text-center bg-slate-800 text-white py-3 rounded-lg hover:bg-slate-700 font-semibold transition-colors"
				>
					View All Properties
				</a>
			{/if}
		</div>
	</div>
{:else}
	<div class="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
		<p class="text-slate-600 text-center">Agent information not available</p>
	</div>
{/if}
