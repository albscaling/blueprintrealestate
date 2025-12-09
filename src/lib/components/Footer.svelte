<script>
	import { resolve } from '$app/paths';

	const currentYear = new Date().getFullYear();
</script>

<footer class="border-t border-slate-200 bg-slate-50">
	<div class="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
		<div class="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
			<!-- Brand -->
			<div class="col-span-1 sm:col-span-2 md:col-span-2">
				<div class="flex items-center gap-3">
					<img src="/logo.jpg" alt="Blueprint Real Estate Logo" class="h-10 w-10 rounded-lg object-cover" />
					<span class="text-lg sm:text-xl font-bold text-slate-900">Blueprint Real Estate</span>
				</div>
				<p class="mt-4 text-sm text-slate-600">
					Your trusted partner in finding the perfect property. Professional real estate services
					with a focus on quality and customer satisfaction.
				</p>
			</div>

			<!-- Quick Links -->
			<div>
				<h3 class="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-900">
					Quick Links
				</h3>
				<ul class="space-y-2">
					<li>
						<a
							href={resolve('/')}
							class="text-sm text-slate-600 transition hover:text-blue-600"
						>
							Home
						</a>
					</li>
					<li>
						<a
							href={resolve('/listings')}
							class="text-sm text-slate-600 transition hover:text-blue-600"
						>
							Listings
						</a>
					</li>
					<li>
						<a
							href={resolve('/agents')}
							class="text-sm text-slate-600 transition hover:text-blue-600"
						>
							Our Agents
						</a>
					</li>
					<li>
						<a
							href={resolve('/about')}
							class="text-sm text-slate-600 transition hover:text-blue-600"
						>
							About Us
						</a>
					</li>
					<li>
						<a
							href={resolve('/contact')}
							class="text-sm text-slate-600 transition hover:text-blue-600"
						>
							Contact
						</a>
					</li>
				</ul>
			</div>

			<!-- Contact -->
			<div>
				<h3 class="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-900">Contact</h3>
				<ul class="space-y-2 text-sm text-slate-600">
					<li>📧 ronronigjecaj13@gmail.com</li>
					<li>📞 +355 69 453 2020</li>
					<li>📍 Shkodër, Albania</li>
				</ul>
			</div>
		</div>

		<!-- Bottom Bar -->
		<div class="mt-8 border-t border-slate-200 pt-8 text-center text-sm text-slate-600">
			<p>&copy; {currentYear} Blueprint Real Estate. All rights reserved.</p>
			<p class="mt-2">Powered by <a href="https://albscaling.vercel.app" class="text-blue-600 hover:underline">AlbScaling</a></p>
		</div>
	</div>
</footer>