<script>
	import { enhance } from '$app/forms';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let name = $state("");
	let email = $state("");
	let message = $state("");
	let sending = $state(false);
	let success = $state("");
	let error = $state("");

	function handleSubmit() {
		sending = true;
		error = "";
		success = "";
		return async ({ result, update }) => {
			sending = false;
			if (result.type === 'success') {
				success = 'Message sent successfully! Thank you for contacting us.';
				error = '';
				name = '';
				email = '';
				message = '';
			} else if (result.type === 'failure') {
				error = result.data?.error || 'Failed to send message.';
				success = '';
			}
			await update();
		};
	}
</script>

<svelte:head>
	<title>Contact Us | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="public" />

	<!-- Page Header -->
	<div class="bg-white border-b border-slate-200 pt-20">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
			<h1 class="text-4xl font-bold text-slate-900">Contact Us</h1>
			<p class="mt-2 text-slate-600">
				Contact us for any questions or requests
			</p>
		</div>
	</div>

	<!-- Contact Section -->
	<section class="py-16">
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<div class="bg-white rounded-xl shadow-sm p-8">
				<div class="grid gap-12 lg:grid-cols-2">
				<!-- CONTACT FORM -->
				<div>
					<h2 class="text-2xl font-bold text-slate-900 mb-6">Send a Message</h2>						<form method="post" action="?/send" use:enhance={handleSubmit} class="space-y-6">
							{#if error}
								<div class="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200">{error}</div>
							{/if}
							{#if success}
								<div class="p-3 rounded-lg bg-green-50 text-green-700 border border-green-200">{success}</div>
							{/if}

						<div>
							<label for="contact-name" class="block font-medium text-slate-700 mb-2">Name</label>
								<input
									id="contact-name"
									name="name"
									bind:value={name}
									type="text"
									class="w-full rounded-lg border-slate-300 focus:border-slate-600 focus:ring-slate-600"
									required
								/>
							</div>

							<div>
								<label for="contact-email" class="block font-medium text-slate-700 mb-2">Email</label>
								<input
									id="contact-email"
									name="email"
									bind:value={email}
									type="email"
									class="w-full rounded-lg border-slate-300 focus:border-slate-600 focus:ring-slate-600"
									required
								/>
							</div>

						<div>
							<label for="contact-message" class="block font-medium text-slate-700 mb-2">Message</label>
								<textarea
									id="contact-message"
									name="message"
									bind:value={message}
									rows="6"
									class="w-full rounded-lg border-slate-300 focus:border-slate-600 focus:ring-slate-600"
									required
								></textarea>
							</div>

							<button
								type="submit"
								class="w-full rounded-lg bg-slate-800 text-white font-semibold px-6 py-3 hover:bg-slate-700 transition disabled:opacity-60"
								disabled={sending}
							>
								{sending ? 'Sending...' : 'Send Message'}
							</button>
						</form>
					</div>

					<!-- CONTACT INFO -->
					<div>
						<h2 class="text-2xl font-bold text-slate-900 mb-6">Contact Information</h2>
						<div class="space-y-6">
							<!-- Phone / WhatsApp -->
							<a
								href="https://wa.me/355694532020"
								target="_blank"
								class="flex items-center gap-4 p-4 rounded-lg hover:bg-slate-50 transition group"
							>
								<div class="rounded-full bg-green-100 p-3 group-hover:bg-green-200 transition">
									<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h2l3 7-1.5 1.5a16 16 0 006.5 6.5L14 16l7 3v2a2 2 0 01-2 2h-1C8.477 22 2 15.523 2 8V7a2 2 0 012-2z"/>
									</svg>
							</div>
							<div>
								<div class="font-semibold text-slate-900">Telefon / WhatsApp</div>
								<div class="text-slate-600">+355 69 453 2020</div>
								</div>
							</a>

							<!-- Email -->
							<a 
								href="mailto:ronronigjecaj13@gmail.com" 
								class="flex items-center gap-4 p-4 rounded-lg hover:bg-slate-50 transition group"
							>
								<div class="rounded-full bg-blue-100 p-3 group-hover:bg-blue-200 transition">
									<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
									</svg>
								</div>
								<div>
									<div class="font-semibold text-slate-900">Email</div>
									<div class="text-slate-600">ronronigjecaj13@gmail.com</div>
								</div>
							</a>

							<!-- Instagram -->
							<a
								href="https://www.instagram.com/blue_print_real_estate/"
								target="_blank"
								class="flex items-center gap-4 p-4 rounded-lg hover:bg-slate-50 transition group"
							>
								<div class="rounded-full bg-pink-100 p-3 group-hover:bg-pink-200 transition">
									<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-pink-600" viewBox="0 0 24 24" fill="currentColor">
										<path d="M7.75 2h8.5A5.75 5.75 0 0122 7.75v8.5A5.75 5.75 0 0116.25 22h-8.5A5.75 5.75 0 012 16.25v-8.5A5.75 5.75 0 017.75 2zm0 1.5A4.25 4.25 0 003.5 7.75v8.5A4.25 4.25 0 007.75 20.5h8.5a4.25 4.25 0 004.25-4.25v-8.5A4.25 4.25 0 0016.25 3.5h-8.5zm4.25 3a5.25 5.25 0 110 10.5 5.25 5.25 0 010-10.5zm0 1.5a3.75 3.75 0 100 7.5 3.75 3.75 0 000-7.5zm4.88-.63a1.13 1.13 0 110 2.25 1.13 1.13 0 010-2.25z"/>
									</svg>
								</div>
								<div>
									<div class="font-semibold text-slate-900">Instagram</div>
									<div class="text-slate-600">@blue_print_real_estate</div>
								</div>
							</a>

							<!-- Address -->
							<div class="flex items-start gap-4 p-4 rounded-lg bg-slate-50">
								<div class="rounded-full bg-slate-200 p-3">
									<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
									</svg>
							</div>
							<div>
								<div class="font-semibold text-slate-900">Adresa</div>
								<div class="text-slate-600">Rruga Besnik Sykja, pranë rruges pedonale, përballe Eko Mendje, Shkodër</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<Footer />
</div>