<script>
	import Header from '$lib/components/Header.svelte';

	let name = "";
	let email = "";
	let message = "";

	function submit(e) {
		e.preventDefault();
		alert("Mesazhi u dërgua me sukses!");
	}
</script>

<Header />

<section class="bg-gray-50 py-24">
	<div class="mx-auto max-w-4xl bg-white rounded-2xl shadow px-8 py-12">
		<h1 class="text-4xl font-bold text-center mb-6">Na kontaktoni</h1>
		<p class="text-gray-600 text-center max-w-2xl mx-auto mb-10">
			Keni pyetje, kërkesa, ose dëshironi të bashkëpunoni?  
			Na shkruani dhe ne do t'ju kthejmë përgjigje sa më shpejt.
		</p>

		<form on:submit={submit} class="grid gap-6">
			
			<div>
				<!-- svelte-ignore a11y_label_has_associated_control -->
				<label class="block font-medium text-gray-700 mb-1">Emri</label>
				<input
					bind:value={name}
					type="text"
					class="w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
					required
				/>
			</div>

			<div>
				<!-- svelte-ignore a11y_label_has_associated_control -->
				<label class="block font-medium text-gray-700 mb-1">Email</label>
				<input
					bind:value={email}
					type="email"
					class="w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
					required
				/>
			</div>

			<div>
				<!-- svelte-ignore a11y_label_has_associated_control -->
				<label class="block font-medium text-gray-700 mb-1">Mesazhi</label>
				<textarea
					bind:value={message}
					rows="6"
					class="w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
					required
				></textarea>
			</div>

			<button
				class="mt-4 rounded-xl bg-blue-600 text-white font-semibold px-6 py-3 hover:bg-blue-700 transition">
				Dërgo mesazhin →
			</button>
		</form>
	</div>
</section>