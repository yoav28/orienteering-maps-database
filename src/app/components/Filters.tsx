"use client";

import React from 'react';
import {useCountries} from '@/app/hooks/useCountries';
import {displayCountry} from '@/app/lib/countries';
import {FilterState} from '@/app/types';


interface FiltersProps {
	filter: FilterState;
	setFilter: React.Dispatch<React.SetStateAction<FilterState>>;
	mobileOpen: boolean;
	onClose: () => void;
}


export function Filters({filter, setFilter, mobileOpen, onClose}: FiltersProps) {
	const countries = useCountries();
	const sources = [
		['all', 'All sources'],
		['livelox', 'Livelox'],
		['loggator', 'Loggator'],
		['omaps', 'Omaps Sweden'],
		['omaps-no', 'Omaps Norway'],
		['omaps-au', 'Omaps Australia'],
	];

	return <section id="filter-panel" className={`filters ${mobileOpen ? 'open' : ''}`} role="region" aria-label="Map filters">
		<div className="mobile-filter-head"><strong>Map filters</strong><button type="button" onClick={onClose} aria-label="Close filters">×</button></div>
		<div className="filter-field country-field">
			<label htmlFor="country">Country</label>
			<select id="country" name="country" value={filter.country ?? "Sweden"} onChange={(e) => setFilter((prev) => ({...prev, country: e.target.value}))}>
				{countries.map((country) => <option key={country} value={country}>{displayCountry(country)}</option>)}
				<option value="all">All Countries</option>
			</select>
		</div>
		<div className="filter-field date-field">
			<label htmlFor="from">Date range</label>
			<div className="date-pair">
				<input id="from" name="from" type="date" value={filter.from} aria-label="Start date" onChange={(e) => setFilter((prev) => ({...prev, from: e.target.value || "2000-01-01"}))}/>
				<span>to</span>
				<input id="to" name="to" type="date" value={filter.to} aria-label="End date" onChange={(e) => setFilter((prev) => ({...prev, to: e.target.value || new Date().toISOString().split("T")[0]}))}/>
			</div>
		</div>
		<div className="filter-field source-field">
			<label htmlFor="source">Source</label>
			<select id="source" name="source" value={filter.source} onChange={(e) => {
				const value = e.target.value;
				if (value === "omaps-au") return setFilter((prev) => ({...prev, country: "Australia", source: value}));
				if (value === "omaps-no") return setFilter((prev) => ({...prev, country: "Norway", source: value}));
				if (value === "omaps") return setFilter((prev) => ({...prev, country: "Sweden", source: value}));
				setFilter((prev) => ({...prev, source: value}));
			}}>
				{sources.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
			</select>
		</div>
		<div className="filter-field style-field">
			<label htmlFor="mapStyle">Map style</label>
			<select id="mapStyle" name="mapStyle" value={filter.mapStyle} onChange={(e) => setFilter((prev) => ({...prev, mapStyle: e.target.value}))}>
				<option value="topographic">Topographic</option>
				<option value="road">Road</option>
				<option value="satellite">Satellite</option>
			</select>
		</div>
		<div className="filter-field limit-field">
			<label htmlFor="limit">Result limit</label>
			<select id="limit" name="limit" value={filter.limit} onChange={(e) => setFilter((prev) => ({...prev, limit: parseInt(e.target.value, 10)}))}>
				<option value="999999">No limit</option>
				<option value="1000">1,000</option>
				<option value="10000">10,000</option>
				<option value="50000">50,000</option>
			</select>
		</div>
		<label className="filter-field filter-search" htmlFor="map-search">
			<span>Search maps</span>
			<span className="search-input-wrap"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg><input id="map-search" type="search" value={filter.name ?? ""} placeholder="Name or place" onChange={(e) => setFilter((prev) => ({...prev, name: e.target.value || null}))}/></span>
		</label>
		<button className="mobile-filter-apply" type="button" onClick={onClose}>Show results</button>
	</section>
}
