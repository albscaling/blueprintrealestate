<script>
	import Header from '$lib/components/Header.svelte';

	let query = '';
	function search(e) {
		e.preventDefault();
		alert(`(Demo) Kërkim: ${query}`);
	}
</script>

<!-- HEADER -->
<Header />

<!-- HERO SECTION -->
<section class="relative isolate overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 text-white">
	<div class="absolute inset-0 pointer-events-none">
		<div class="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl"></div>
		<div class="absolute top-1/2 -right-32 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl"></div>
	</div>

	<div class="relative mx-auto max-w-7xl px-4 py-36 sm:px-6 lg:px-8">
		<div class="max-w-2xl">
			<h1 class="text-5xl font-extrabold tracking-tight sm:text-6xl leading-tight">
				Zgjidhje të zgjuara për blerje, shitje dhe investime
			</h1>
			<p class="mt-6 text-lg text-blue-100 leading-relaxed">
				Ne i japim formë të ardhmes së pronës suaj — me të dhëna të qarta, analiza të sakta dhe
				zgjidhje moderne për tregun shqiptar të pasurive të paluajtshme.
			</p>

			<!-- Search -->
			<form on:submit={search} class="mt-10 flex flex-col gap-4 sm:flex-row">
				<input
					bind:value={query}
					type="text"
					placeholder="Kërko sipas qytetit, llojit të pronës..."
					class="flex-1 rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-white placeholder-white/60 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-blue-300"
				/>
				<button
					class="rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 shadow hover:bg-blue-50 transition">
					Kërko
				</button>
			</form>
		</div>
	</div>
</section>

<!-- WHY BLUEPRINT -->
<section class="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
	<h2 class="text-3xl font-bold mb-6">Pse Blueprint Real Estate?</h2>

	<p class="text-gray-600 max-w-3xl leading-relaxed">
		Blueprint Real Estate ndihmon blerësit, shitësit dhe investitorët të marrin vendime të sigurta falë
		analizave të sakta, listimeve të përzgjedhura dhe sinjaleve të tregut në kohë reale.
	</p>

	<div class="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
		<div class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition">
			<h3 class="text-xl font-semibold mb-2">Analiza Inteligjente</h3>
			<p class="text-gray-600">
				Algoritme të avancuara që zbulojnë tendenca çmimesh dhe zona me potencial të lartë.
			</p>
		</div>

		<div class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition">
			<h3 class="text-xl font-semibold mb-2">Eksperiencë Moderne</h3>
			<p class="text-gray-600">
				Platformë e shpejtë, intuitive dhe e dizajnuar për përdorues të çdo niveli.
			</p>
		</div>

		<div class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition">
			<h3 class="text-xl font-semibold mb-2">Siguri & Privatësi</h3>
			<p class="text-gray-600">
				Të dhënat tuaja ruhen dhe trajtohen me standarde të larta sigurie dhe transparence.
			</p>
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
					<p class="text-gray-600 mt-1">Tiranë • 95 m²</p>
				</div>
			</div>

			<div class="rounded-2xl overflow-hidden border bg-white shadow hover:shadow-lg transition">
				<div class="h-48 bg-gray-200"></div>
				<div class="p-5">
					<h3 class="font-semibold text-xl">Vilë Familjare</h3>
					<p class="text-gray-600 mt-1">Durrës • 230 m²</p>
				</div>
			</div>

			<div class="rounded-2xl overflow-hidden border bg-white shadow hover:shadow-lg transition">
				<div class="h-48 bg-gray-200"></div>
				<div class="p-5">
					<h3 class="font-semibold text-xl">Garsonierë Komode</h3>
					<p class="text-gray-600 mt-1">Vlorë • 42 m²</p>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- CTA -->
<section class="py-24">
	<div class="mx-auto max-w-4xl text-center px-4">
		<h2 class="text-4xl font-bold">
			Rritni strategjinë tuaj të pasurive të paluajtshme me mjetet tona profesionale.
		</h2>
		<p class="text-gray-600 mt-4">
			Ne ju ndihmojmë të merrni vendime më të zgjuara dhe të sigurta.
		</p>

		<div class="mt-10 flex justify-center gap-6">
			<a
				href="/properties"
				class="rounded-xl bg-blue-600 px-8 py-3 text-white font-semibold shadow hover:bg-blue-700 transition">
				Shiko më shumë prona
			</a>

			<a
				href="/admin"
				class="rounded-xl border border-gray-300 px-8 py-3 text-gray-800 font-semibold hover:bg-gray-100 transition">
				Menaxho listimet (Admin)
			</a>
		</div>
	</div>
</section>