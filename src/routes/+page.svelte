<script>
	import Header from '$lib/components/Header.svelte';
	import { goto } from '$app/navigation';

	let query = '';

	function search(e) {
		e.preventDefault();
		if (!query.trim()) {
			alert("Ju lutem shkruani diçka.");
			return;
		}
		alert(`(Demo) Kërkim: ${query}`);
		// Or real redirect:
		// goto(`/search?q=${encodeURIComponent(query)}`);
	}
</script>

<Header />

<!-- HERO -->
<section class="relative isolate overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 text-white">
	<div class="absolute inset-0 pointer-events-none">
		<div class="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl"></div>
		<div class="absolute top-1/2 -right-32 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl"></div>
	</div>

	<div class="relative mx-auto max-w-7xl px-4 py-40 sm:px-6 lg:px-8">
		<div class="max-w-2xl">
			<h1 class="text-5xl font-extrabold tracking-tight sm:text-6xl">
				Zgjidhje të zgjuara për blerje, shitje dhe investime
			</h1>

			<p class="mt-6 text-lg text-blue-100">
				Ne i japim formë të ardhmes së pronës suaj me analiza të sakta, listime të përzgjedhura dhe
				mjete moderne për tregun shqiptar.
			</p>

			<div class="mt-10 flex flex-col sm:flex-row gap-4">
				<!-- SEARCH -->
				<form on:submit={search} class="flex-1 flex gap-4">
					<input
						bind:value={query}
						type="text"
						placeholder="Kërko sipas qytetit, llojit të pronës..."
						class="flex-1 rounded-xl bg-white/10 border border-white/30 px-4 py-3 text-white backdrop-blur focus:ring-2 focus:ring-blue-300 placeholder-white/60"
					/>

					<button
						type="submit"
						class="rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 shadow hover:bg-blue-50 transition">
						Kërko
					</button>
				</form>
			</div>

			<!-- CONTACT BUTTON -->
			<a
				sveltekit:prefetch
				href="/contact"
				class="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-500 px-7 py-3 font-semibold text-white shadow hover:bg-blue-600 transition">
				Na kontaktoni
				<span class="text-xl">→</span>
			</a>
		</div>
	</div>
</section>

<!-- WHY BLUEPRINT -->
<section class="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
	<h2 class="text-3xl font-bold mb-6">Pse Blueprint Real Estate?</h2>

	<p class="text-gray-600 max-w-3xl">
		Blueprint Real Estate ndihmon blerësit, shitësit dhe investitorët të marrin vendime të sigurta falë
		analizave të sakta dhe sinjaleve të tregut në kohë reale.
	</p>

	<div class="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
		<div class="rounded-2xl border p-6 bg-white shadow hover:shadow-md transition">
			<h3 class="text-xl font-semibold mb-2">Analiza Inteligjente</h3>
			<p class="text-gray-600">Zbuloni zona me potencial të lartë dhe tendenca të çmimeve.</p>
		</div>

		<div class="rounded-2xl border p-6 bg-white shadow hover:shadow-md transition">
			<h3 class="text-xl font-semibold mb-2">Eksperiencë Moderne</h3>
			<p class="text-gray-600">Platformë intuitive dhe funksionale për të gjithë përdoruesit.</p>
		</div>

		<div class="rounded-2xl border p-6 bg-white shadow hover:shadow-md transition">
			<h3 class="text-xl font-semibold mb-2">Siguri & Privatësi</h3>
			<p class="text-gray-600">Të dhënat ruhen dhe trajtohen me standarde të larta sigurie.</p>
		</div>
	</div>
</section>

<!-- FEATURED -->
<section class="bg-gray-50 py-24">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<h2 class="text-3xl font-bold mb-6">Pronat e Spikatura</h2>
		<p class="text-gray-600 mb-10">Pronat më të mira të momentit — të përzgjedhura me kujdes.</p>

		<div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
			<div class="rounded-2xl overflow-hidden border bg-white shadow hover:shadow-lg transition">
				<div class="h-48 bg-gray-200"></div>
				<div class="p-5">
					<h3 class="font-semibold text-xl">Apartament Modern</h3>
					<p class="text-gray-600">Tiranë • 95 m²</p>
				</div>
			</div>

			<div class="rounded-2xl overflow-hidden border bg-white shadow hover:shadow-lg transition">
				<div class="h-48 bg-gray-200"></div>
				<div class="p-5">
					<h3 class="font-semibold text-xl">Vilë Familjare</h3>
					<p class="text-gray-600">Durrës • 230 m²</p>
				</div>
			</div>

			<div class="rounded-2xl overflow-hidden border bg-white shadow hover:shadow-lg transition">
				<div class="h-48 bg-gray-200"></div>
				<div class="p-5">
					<h3 class="font-semibold text-xl">Garsonierë Komode</h3>
					<p class="text-gray-600">Vlorë • 42 m²</p>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- CTA -->
<section class="py-24">
	<div class="mx-auto max-w-4xl px-4 text-center">
		<h2 class="text-4xl font-bold">Gati të filloni?</h2>
		<p class="text-gray-600 mt-3">
			Na kontaktoni dhe filloni rrugëtimin tuaj në botën e pasurive të paluajtshme.
		</p>

		<a
			sveltekit:prefetch
			href="/contact"
			class="mt-8 inline-block rounded-xl bg-blue-600 px-8 py-3 text-white font-semibold hover:bg-blue-700 transition">
			Na kontaktoni →
		</a>
	</div>
</section>