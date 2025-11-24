<script>
	import { onMount, onDestroy } from 'svelte';

	// Accept both old and new prop names for backward compatibility
	let { 
		latitude = undefined,
		longitude = undefined,
		center = undefined, // {lat, lng}
		zoom = 13,
		interactive = false,
		marker = undefined, // {lat, lng} or true to use center
		markers = [], // Legacy support
		onLocationSelect = null,
		class: className = ''
	} = $props();

	let mapContainer = $state();
	let map = $state();
	let currentMarker = $state();
	let L = $state(); // Leaflet instance

	// Normalize coordinates - Default to Shkodër, Albania
	const lat = $derived(center?.lat ?? latitude ?? 42.0687);
	const lng = $derived(center?.lng ?? longitude ?? 19.5126);
	const markerPos = $derived(marker?.lat ? marker : (marker === true ? { lat, lng } : null));

	onMount(async () => {
		// Dynamically import Leaflet (client-side only)
		L = (await import('leaflet')).default;

		// Create map
		map = L.map(mapContainer, {
			scrollWheelZoom: interactive,
			dragging: interactive,
			touchZoom: interactive,
			doubleClickZoom: interactive,
			boxZoom: interactive,
			keyboard: interactive,
			zoomControl: interactive
		}).setView([lat, lng], zoom);

		// Add tile layer
		L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			attribution: '© OpenStreetMap contributors',
			maxZoom: 19
		}).addTo(map);

		// Force map to invalidate size after render
		setTimeout(() => {
			if (map) {
				map.invalidateSize();
			}
		}, 100);

		// Add marker if specified
		if (markerPos) {
			currentMarker = L.marker([markerPos.lat, markerPos.lng]).addTo(map);
		}

		// Legacy markers support
		if (markers.length > 0) {
			markers.forEach((m) => {
				L.marker([m.lat, m.lng])
					.addTo(map)
					.bindPopup(m.title || 'Location');
			});
		}

		// If interactive, allow clicking to set location
		if (interactive) {
			map.on('click', (e) => {
				const { lat: clickLat, lng: clickLng } = e.latlng;

				// Remove existing marker
				if (currentMarker) {
					map.removeLayer(currentMarker);
				}

				// Add new marker
				currentMarker = L.marker([clickLat, clickLng]).addTo(map);

				// Call callback
				if (onLocationSelect) {
					onLocationSelect({ lat: clickLat, lng: clickLng });
				}
			});
		}
	});

	onDestroy(() => {
		if (map) {
			map.remove();
		}
	});

	// Update map when coordinates change
	$effect(() => {
		if (map && L && lat && lng) {
			map.setView([lat, lng], zoom);
			if (currentMarker && markerPos) {
				currentMarker.setLatLng([markerPos.lat, markerPos.lng]);
			} else if (!currentMarker && markerPos && L) {
				currentMarker = L.marker([markerPos.lat, markerPos.lng]).addTo(map);
			}
			// Ensure map renders correctly
			setTimeout(() => {
				if (map) {
					map.invalidateSize();
				}
			}, 100);
		}
	});
</script>

<svelte:head>
	<link
		rel="stylesheet"
		href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
		integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
		crossorigin=""
	/>
</svelte:head>

<div bind:this={mapContainer} class="h-full w-full rounded-lg {className}"></div>

<style>
	:global(.leaflet-container) {
		height: 100%;
		width: 100%;
		z-index: 0;
	}
</style>
