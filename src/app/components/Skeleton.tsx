import React from 'react';


export function Skeleton() {
	return <div className="app-shell">
		<header className="topbar"><div className="brand"><div className="brand-mark"/><div className="skeleton-brand"/></div><div className="skeleton-theme"/></header>
		<div className="workspace-head"><div className="skeleton-title"/></div>
		<div className="filters skeleton-filters"><div className="skeleton-filter-item"/><div className="skeleton-filter-item"/><div className="skeleton-filter-item"/><div className="skeleton-filter-item"/></div>
		<div className="map-container"><div className="map skeleton-map"/></div>
	</div>
}
