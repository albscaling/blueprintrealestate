<script>
	import Header from '$lib/components/Header.svelte';

	let name = "";
	let email = "";
	let message = "";
	let sending = false;
	let success = "";
	let error = "";

	async function submit() {
		error = "";
		success = "";

		if (!name || !email || !message) {
			error = "Ju lutem plotësoni të gjitha fushat.";
			return;
		}

		sending = true;
		try {
			// Demo submission (replace with actual API logic)
			await new Promise((r) => setTimeout(r, 700));

			success = "Mesazhi u dërgua me sukses! Faleminderit.";
			name = "";
			email = "";
			message = "";
		} catch (err) {
			console.error("Contact submit error:", err);
			error = "Ndodhi një gabim gjatë dërgimit. Provoni përsëri më vonë.";
		} finally {
			sending = false;
		}
	}
</script>

<Header />

<section class="bg-gray-50 py-24">
	<div class="mx-auto max-w-4xl bg-white rounded-2xl shadow px-8 py-12">
		<h1 class="text-4xl font-bold text-center mb-6">Na kontaktoni</h1>
		<p class="text-gray-600 text-center max-w-2xl mx-auto mb-10">
			Keni pyetje, kërkesa, ose dëshironi të bashkëpunoni? Na shkruani dhe ne do t'ju kthejmë përgjigje sa më shpejt.
		</p>

		<div class="grid gap-12 sm:grid-cols-2">

			<!-- CONTACT FORM -->
			<form on:submit|preventDefault={submit} class="space-y-6">
				{#if error}
					<div class="p-3 rounded bg-red-50 text-red-700 border border-red-100">{error}</div>
				{/if}
				{#if success}
					<div class="p-3 rounded bg-green-50 text-green-700 border border-green-100">{success}</div>
				{/if}

				<div>
					<label for="contact-name" class="block font-medium text-gray-700 mb-1">Emri</label>
					<input
						id="contact-name"
						bind:value={name}
						type="text"
						class="w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-slate-600 outline-none"
						required
					/>
				</div>

				<div>
					<label for="contact-email" class="block font-medium text-gray-700 mb-1">Email</label>
					<input
						id="contact-email"
						bind:value={email}
						type="email"
						class="w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-slate-600 outline-none"
						required
					/>
				</div>

				<div>
					<label for="contact-message" class="block font-medium text-gray-700 mb-1">Mesazhi</label>
					<textarea
						id="contact-message"
						bind:value={message}
						rows="6"
						class="w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-slate-600 outline-none"
						required
					></textarea>
				</div>

				<button
					type="submit"
					class="rounded-xl bg-slate-800 text-white font-semibold px-6 py-3 hover:bg-slate-700 transition disabled:opacity-60"
					disabled={sending}
				>
					{sending ? 'Dërgo...' : 'Dërgo mesazhin →'}
				</button>
			</form>

			<!-- CONTACT INFO -->
			<div class="space-y-6">
				<h2 class="text-2xl font-semibold mb-4">Informacioni i Kontaktit</h2>

				<!-- Phone / WhatsApp -->
				<a
					href="https://wa.me/355694532020"
					target="_blank"
					class="flex items-center gap-3 hover:text-green-600 transition"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h2l3 7-1.5 1.5a16 16 0 006.5 6.5L14 16l7 3v2a2 2 0 01-2 2h-1C8.477 22 2 15.523 2 8V7a2 2 0 012-2z"/>
					</svg>
					<div>+355 69 453 2020</div>
				</a>

				<!-- Email -->
				<a href="mailto:ronronigjecaj13@gmail.com" class="flex items-center gap-3 hover:text-blue-600 transition">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12H8m0 0l-4 4m4-4l-4-4m16 4l-4-4m4 4l-4 4M8 16l-4-4"/>
					</svg>
					<div>ronronigjecaj13@gmail.com</div>
				</a>

				<!-- Instagram -->
				<a
					href="https://www.instagram.com/blue_print_real_estate/"
					target="_blank"
					class="flex items-center gap-3 hover:text-pink-500 transition"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-pink-500" viewBox="0 0 24 24" fill="currentColor">
						<path d="M7.75 2h8.5A5.75 5.75 0 0122 7.75v8.5A5.75 5.75 0 0116.25 22h-8.5A5.75 5.75 0 012 16.25v-8.5A5.75 5.75 0 017.75 2zm0 1.5A4.25 4.25 0 003.5 7.75v8.5A4.25 4.25 0 007.75 20.5h8.5a4.25 4.25 0 004.25-4.25v-8.5A4.25 4.25 0 0016.25 3.5h-8.5zm4.25 3a5.25 5.25 0 110 10.5 5.25 5.25 0 010-10.5zm0 1.5a3.75 3.75 0 100 7.5 3.75 3.75 0 000-7.5zm4.88-.63a1.13 1.13 0 110 2.25 1.13 1.13 0 010-2.25z"/>
					</svg>
					<div>@blue_print_real_estate</div>
				</a>

				<!-- Address -->
				<div class="flex items-start gap-3">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9l5 12H2L7 9m5-7v7"/>
					</svg>
					<div>Rruga Besnik Sykja, pranë rruges pedonale, përballe Eko Mendje, Shkodër</div>
				</div>

			</div>

		</div>
	</div>
</section>