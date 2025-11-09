<script>
	import { resolve } from '$app/paths';
	let query = $state('');
	function search(e) {
		e.preventDefault();
		alert(`(Demo) Searching for: ${query}`);
	}
</script>

<section
	class="relative isolate overflow-hidden bg-linear-to-br from-blue-600 via-indigo-600 to-slate-900 text-white"
>
	<div class="pointer-events-none absolute inset-0" aria-hidden="true">
		<div class="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl"></div>
		<div class="absolute top-1/2 -right-32 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl"></div>
	</div>
	<div class="relative mx-auto max-w-7xl px-4 py-32 sm:px-6 lg:px-8">
		<div class="max-w-2xl">
			<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">Blueprint Real Estate</h1>
			<p class="mt-6 text-lg text-blue-100">
				Data-driven real estate solutions for buyers, sellers, investors, and renters. Discover
				properties and market insights with clarity.
			</p>
			<form onsubmit={search} class="mt-8 flex flex-col gap-4 sm:flex-row">
				<div class="relative flex-1">
					<input
						bind:value={query}
						type="text"
						placeholder="Search city, ZIP, or address"
						class="w-full rounded-lg border border-white/30 bg-white/10 px-4 py-3 text-sm text-white placeholder-blue-100 backdrop-blur focus:ring-2 focus:ring-white/70 focus:outline-none"
					/>
					<div class="pointer-events-none absolute inset-y-0 right-3 flex items-center">
						<svg
							class="h-5 w-5 text-blue-100"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg
						>
					</div>
				</div>
				<button
					class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white/95 px-6 py-3 text-sm font-semibold text-blue-700 shadow hover:bg-white sm:w-auto"
					>Search</button
				>
			</form>
		</div>
	</div>
</section>

<section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" id="solutions">
	<div class="mb-12 max-w-3xl">
		<h2 class="text-3xl font-semibold tracking-tight text-slate-900">Why Blueprint?</h2>
		<p class="mt-4 text-slate-600">
			We simplify complex decisions with accessible analytics, curated listings, and real-time
			market signals.
		</p>
	</div>
	<div class="grid gap-10 md:grid-cols-3">
		<div
			class="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
		>
			<div class="mb-4 grid h-10 w-10 place-items-center rounded bg-blue-600 text-white shadow-md">
				AI
			</div>
			<h3 class="mb-2 font-semibold text-slate-900">Insight Engine</h3>
			<p class="text-sm text-slate-600">
				Automated analytics highlight pricing patterns and emerging neighborhoods.
			</p>
		</div>
		<div
			class="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
		>
			<div
				class="mb-4 grid h-10 w-10 place-items-center rounded bg-indigo-600 text-white shadow-md"
			>
				UX
			</div>
			<h3 class="mb-2 font-semibold text-slate-900">Modern Experience</h3>
			<p class="text-sm text-slate-600">
				Fast, frictionless interface that feels built for professionals and simple for newcomers.
			</p>
		</div>
		<div
			class="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
		>
			<div class="mb-4 grid h-10 w-10 place-items-center rounded bg-slate-800 text-white shadow-md">
				SEC
			</div>
			<h3 class="mb-2 font-semibold text-slate-900">Secure & Private</h3>
			<p class="text-sm text-slate-600">
				We prioritize data protection and transparent usage policies.
			</p>
		</div>
	</div>
</section>

<section class="bg-slate-50 py-20" id="highlights">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<div class="mb-8 flex items-center justify-between">
			<h2 class="text-2xl font-semibold text-slate-900">Featured Highlights</h2>
			<a href={resolve('/login')} class="text-sm font-medium text-blue-600 hover:text-blue-700"
				>Explore more →</a
			>
		</div>
		<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{#each Array.from({ length: 6 }, (_, i) => i) as i (i)}
				<div
					class="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
				>
					<div
						class="aspect-video bg-linear-to-br from-slate-200 to-slate-300 group-hover:opacity-90"
					></div>
					<div class="p-4">
						<h3 class="mb-1 font-medium text-slate-900">Showcase Property {i + 1}</h3>
						<p class="mb-2 text-sm text-slate-600">Prime location • Great ROI potential</p>
						<div class="flex items-center justify-between text-sm">
							<span class="font-semibold text-blue-600">$800,000</span>
							<span class="text-slate-500">5 bed · 3 bath</span>
						</div>
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<section class="py-24" id="cta">
	<div class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
		<div
			class="relative overflow-hidden rounded-2xl bg-linear-to-br from-blue-600 via-indigo-600 to-slate-900 p-10 text-white md:p-16"
		>
			<div class="absolute -top-10 -left-10 h-40 w-40 rounded-full bg-blue-400/30 blur-2xl"></div>
			<div
				class="absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-indigo-400/30 blur-3xl"
			></div>
			<div class="relative">
				<h2 class="text-3xl font-semibold tracking-tight">Elevate your real estate strategy</h2>
				<p class="mt-4 max-w-xl text-blue-100">
					Log in to access admin tools, manage listings, and unlock premium analytics.
				</p>
				<div class="mt-8 flex flex-col gap-4 sm:flex-row">
					<a
						href={resolve('/login')}
						class="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-blue-700 shadow hover:bg-blue-50"
						>Admin Login</a
					>
					<a
						href="#highlights"
						class="inline-flex items-center justify-center rounded-lg bg-blue-500/30 px-6 py-3 text-sm font-medium text-white backdrop-blur hover:bg-blue-500/40"
						>View Highlights</a
					>
				</div>
			</div>
		</div>
	</div>
</section>
