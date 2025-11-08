<script>
  let query = $state('');
  function search(e) {
    e.preventDefault();
    alert(`(Demo) Searching for: ${query}`);
  }
</script>

<section class="relative isolate overflow-hidden bg-linear-to-br from-blue-600 via-indigo-600 to-slate-900 text-white">
  <div class="absolute inset-0 pointer-events-none" aria-hidden="true">
    <div class="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl"></div>
    <div class="absolute top-1/2 -right-32 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl"></div>
  </div>
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-32 relative">
    <div class="max-w-2xl">
      <h1 class="text-4xl sm:text-5xl font-semibold tracking-tight">Blueprint Real Estate</h1>
      <p class="mt-6 text-lg text-blue-100">Data-driven real estate solutions for buyers, sellers, investors, and renters. Discover properties and market insights with clarity.</p>
      <form onsubmit={search} class="mt-8 flex flex-col sm:flex-row gap-4">
        <div class="flex-1 relative">
          <input bind:value={query} type="text" placeholder="Search city, ZIP, or address" class="w-full rounded-lg border border-white/30 bg-white/10 backdrop-blur px-4 py-3 text-sm placeholder-blue-100 text-white focus:outline-none focus:ring-2 focus:ring-white/70" />
          <div class="absolute inset-y-0 right-3 flex items-center pointer-events-none">
            <svg class="h-5 w-5 text-blue-100" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
        </div>
        <button class="sm:w-auto w-full inline-flex items-center justify-center gap-2 rounded-lg bg-white/95 text-blue-700 font-semibold px-6 py-3 text-sm shadow hover:bg-white">Search</button>
      </form>
    </div>
  </div>
</section>

<section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20" id="solutions">
  <div class="max-w-3xl mb-12">
    <h2 class="text-3xl font-semibold tracking-tight text-slate-900">Why Blueprint?</h2>
    <p class="mt-4 text-slate-600">We simplify complex decisions with accessible analytics, curated listings, and real-time market signals.</p>
  </div>
  <div class="grid gap-10 md:grid-cols-3">
    <div class="group p-6 rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition">
      <div class="h-10 w-10 rounded bg-blue-600 text-white grid place-items-center mb-4 shadow-md">AI</div>
      <h3 class="font-semibold text-slate-900 mb-2">Insight Engine</h3>
      <p class="text-sm text-slate-600">Automated analytics highlight pricing patterns and emerging neighborhoods.</p>
    </div>
    <div class="group p-6 rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition">
      <div class="h-10 w-10 rounded bg-indigo-600 text-white grid place-items-center mb-4 shadow-md">UX</div>
      <h3 class="font-semibold text-slate-900 mb-2">Modern Experience</h3>
      <p class="text-sm text-slate-600">Fast, frictionless interface that feels built for professionals and simple for newcomers.</p>
    </div>
    <div class="group p-6 rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition">
      <div class="h-10 w-10 rounded bg-slate-800 text-white grid place-items-center mb-4 shadow-md">SEC</div>
      <h3 class="font-semibold text-slate-900 mb-2">Secure & Private</h3>
      <p class="text-sm text-slate-600">We prioritize data protection and transparent usage policies.</p>
    </div>
  </div>
</section>

<section class="bg-slate-50 py-20" id="highlights">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div class="flex items-center justify-between mb-8">
      <h2 class="text-2xl font-semibold text-slate-900">Featured Highlights</h2>
  <a href="/login" class="text-sm font-medium text-blue-600 hover:text-blue-700">Explore more →</a>
    </div>
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {#each Array(6) as _, i}
        <div class="group rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition">
          <div class="aspect-video bg-linear-to-br from-slate-200 to-slate-300 group-hover:opacity-90"></div>
          <div class="p-4">
            <h3 class="font-medium text-slate-900 mb-1">Showcase Property {i + 1}</h3>
            <p class="text-sm text-slate-600 mb-2">Prime location • Great ROI potential</p>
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
    <div class="rounded-2xl bg-linear-to-br from-blue-600 via-indigo-600 to-slate-900 p-10 md:p-16 text-white relative overflow-hidden">
      <div class="absolute -top-10 -left-10 h-40 w-40 bg-blue-400/30 rounded-full blur-2xl"></div>
      <div class="absolute bottom-0 -right-10 h-56 w-56 bg-indigo-400/30 rounded-full blur-3xl"></div>
      <div class="relative">
        <h2 class="text-3xl font-semibold tracking-tight">Elevate your real estate strategy</h2>
        <p class="mt-4 text-blue-100 max-w-xl">Log in to access admin tools, manage listings, and unlock premium analytics.</p>
        <div class="mt-8 flex flex-col sm:flex-row gap-4">
          <a href="/login" class="inline-flex items-center justify-center rounded-lg bg-white text-blue-700 font-semibold px-6 py-3 text-sm shadow hover:bg-blue-50">Admin Login</a>
          <a href="#highlights" class="inline-flex items-center justify-center rounded-lg bg-blue-500/30 backdrop-blur px-6 py-3 text-sm font-medium text-white hover:bg-blue-500/40">View Highlights</a>
        </div>
      </div>
    </div>
  </div>
</section>