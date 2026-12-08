"use client";

import React, {useEffect, useMemo, useState} from 'react';
import {Skeleton} from '@/app/components/Skeleton';
import {Filters} from '@/app/components/Filters';
import {Map as LeafletMap} from 'leaflet';
import {FilterState} from '@/app/types';
import Map from "@/app/components/Map";
import {useTheme} from '@/app/context/ThemeContext';
import {filterFromParams, filterToParams} from '@/app/lib/filterParams';
import "../styles/skeleton.scss";
import "../styles/filters.scss";
import "../styles/popup.scss";
import "../styles/details-panel.scss";
import "../styles/app.scss";


const daysBack = (days: number) => {
	const date = new Date(Date.now() - days * 1000 * 60 * 60 * 24);
	return date.toISOString().split('T')[0];
};


export default function MapWrapper() {
	const {theme, toggleTheme} = useTheme();
	const today = new Date().toISOString().split('T')[0];
	const [center, setCenter] = useState<[number, number] | null>(null);
	const [isSidebarOpen, setisSidebarOpen] = useState(false);
	const [map, setMap] = useState<LeafletMap | null>(null);
	const [hydrated, setHydrated] = useState(false);
	const defaults = useMemo<FilterState>(() => ({
		from: daysBack(365 * 5),
		to: today,
		mapStyle: "road",
		country: null,
		limit: 999999,
		source: "all",
		name: null
	}), [today]);
	const [filter, setFilter] = useState<FilterState>(defaults);

	useEffect(() => {
		setFilter(filterFromParams(defaults));
		setHydrated(true);
	}, [defaults]);

	useEffect(() => {
		if (!hydrated) return;
		window.history.replaceState(null, "", filterToParams(filter, defaults));
	}, [filter, defaults, hydrated]);

	
	useEffect(() => {
		const fetchLocation = async () => {
			try {
				let latitude: number | null = null;
				let longitude: number | null = null;
				let country: string | null = null;

				// Try ipregistry.co
				try {
					const response = await fetch('https://api.ipregistry.co/?key=tryout');
					const data = await response.json();
					if (data.location) {
						latitude = data.location.latitude;
						longitude = data.location.longitude;
						country = data.location.country.name;
					}
				} catch (error) {
					console.error('Failed to fetch from ipregistry:', error);
				}

				// If not found, try ipapi.co
				if (latitude === null || longitude === null) {
					try {
						const res = await fetch('https://ipapi.co/json/');
						const d = await res.json();
						if (d.latitude) {
							latitude = d.latitude;
							longitude = d.longitude;
							country = d.country_name || null;
						}
					} catch (error) {
						console.error('Failed to fetch from ipapi.co:', error);
					}
				}

				// If not found, try ipify.org then ipapi.co
				if (latitude === null || longitude === null) {
					try {
						const res_ = await fetch('https://api.ipify.org?format=json');
						const d_ = await res_.json();
						const res__ = await fetch(`https://ipapi.co/${d_.ip}/json/`);
						const d__ = await res__.json();
						if (d__.latitude) {
							latitude = d__.latitude;
							longitude = d__.longitude;
							country = d__.country_name || null;
						}
					} catch (error) {
						console.error('Failed to fetch from ipify/ipapi.co (fallback):', error);
					}
				}

				if (latitude !== null && longitude !== null) {
					setCenter([latitude, longitude]);
					setFilter((prev) => prev.country ? prev : ({
						...prev,
						country: country || "Sweden"
					}));
				} else {
					console.log('Default center used: [50, 15]');
					setCenter([50, 15]);
					setFilter((prev) => prev.country ? prev : ({
						...prev,
						country: "Sweden"
					}));
				}
			}

			catch (error) {
				console.error('Error in location API route:', error);
			}
		};
		fetchLocation();
	}, []);


	useEffect(() => {
		if (!filter.country || !map) return;

		const fetchCountryCoordinates = async (country: string) => {
			try {
				const response = await fetch(`https://nominatim.openstreetmap.org/search?country=${encodeURIComponent(country)}&format=json&limit=1`);
				const data = await response.json();
				if (data && data.length > 0) {
					const { lat, lon } = data[0];
					const newCenter: [number, number] = [parseFloat(lat), parseFloat(lon)];
					map.flyTo(newCenter, 5);
				}
			} 
			
			catch (error) {
				console.error('Failed to fetch country coordinates:', error);
			}
		};

		fetchCountryCoordinates(filter.country);
	}, [filter.country, map]);


	if (center === null)
		return <Skeleton/>;


	return <div className="app-shell">
		<header className="topbar">
			<div className="brand">
				<div className="brand-mark" aria-hidden="true">
					<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/><path d="m15 7-5.5 7.5 7.5-2.5z"/></svg>
				</div>
				<div><div className="brand-name">Orienteering Maps Database</div><div className="brand-caption">Explore maps · Find events</div></div>
			</div>
			<div className="top-actions">
				<button className="filter-toggle-button" onClick={() => setisSidebarOpen(true)} aria-expanded={isSidebarOpen} aria-controls="filter-panel">
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10m-7 6h4"/></svg>Filters
				</button>
				<button onClick={toggleTheme} className="theme-toggle-button" aria-label={theme === 'light' ? "Switch to dark mode" : "Switch to light mode"} title={theme === 'light' ? "Dark mode" : "Light mode"}>
					{theme === 'light' ? <svg className="moon-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>}
				</button>
			</div>
		</header>
		<Filters filter={filter} setFilter={setFilter} mobileOpen={isSidebarOpen} onClose={() => setisSidebarOpen(false)}/>
		<button className={`filter-scrim ${isSidebarOpen ? 'open' : ''}`} onClick={() => setisSidebarOpen(false)} aria-label="Close filters" tabIndex={isSidebarOpen ? 0 : -1}/>
		<div className="map-container">
			<Map center={center} filter={filter} map={map} setMap={setMap}/>
		</div>
	</div>
}
