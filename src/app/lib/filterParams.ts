import {FilterState} from "@/app/types";

const sources = ["all", "livelox", "loggator", "omaps", "omaps-no", "omaps-au"];
const mapStyles = ["road", "satellite", "topographic"];
const limits = [999999, 1000, 10000, 50000];
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export const filterFromParams = (defaults: FilterState): FilterState => {
	if (typeof window === "undefined") return defaults;

	const params = new URLSearchParams(window.location.search);
	const country = params.get("country");
	const source = params.get("source");
	const mapStyle = params.get("mapStyle");
	const limit = parseInt(params.get("limit") ?? "", 10);
	const from = params.get("from");
	const to = params.get("to");
	const name = params.get("name");

	return {
		country: country || defaults.country,
		source: source && sources.includes(source) ? source : defaults.source,
		from: from && datePattern.test(from) ? from : defaults.from,
		to: to && datePattern.test(to) ? to : defaults.to,
		limit: limits.includes(limit) ? limit : defaults.limit,
		mapStyle: mapStyle && mapStyles.includes(mapStyle) ? mapStyle : defaults.mapStyle,
		name: name || defaults.name,
	};
};

export const filterToParams = (filter: FilterState, defaults: FilterState) => {
	const params = new URLSearchParams();

	if (filter.country) params.set("country", filter.country);
	if (filter.from !== defaults.from) params.set("from", filter.from);
	if (filter.to !== defaults.to) params.set("to", filter.to);
	if (filter.source !== defaults.source) params.set("source", filter.source);
	if (filter.mapStyle !== defaults.mapStyle) params.set("mapStyle", filter.mapStyle);
	if (filter.limit !== defaults.limit) params.set("limit", String(filter.limit));
	if (filter.name) params.set("name", filter.name);

	const query = params.toString();
	return `${window.location.pathname}${query ? `?${query}` : ""}`;
};
