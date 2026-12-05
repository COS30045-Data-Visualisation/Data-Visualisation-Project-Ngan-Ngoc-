/*
 * AI Prompt Summary (ChatGPT):
 * - How can we render Australian state and territory boundaries
 *   using GeoJSON and D3 geographic projections?
 * - How can we match geographic features with state-level CSV data?
 * - How can we apply quantitative colour encoding to the map?
 * - How can we improve ACT visibility and selected-state outlines?
 */

// Prepare geographic boundaries for D3
const prepareV04Map = geoData => {

    geoData.features.forEach(feature => {

        const geometry = feature.geometry;
        const polygons = geometry.type === "Polygon"
            ? [geometry.coordinates]
            : geometry.coordinates;

        polygons.forEach(polygon => {

            const area = d3.geoArea({
                type: "Polygon",
                coordinates: polygon
            });

            if (area > 2 * Math.PI) {

                polygon.forEach(ring => ring.reverse());

            }
        });
    });
    return geoData;
};

const drawV04Map = (geoData, rows, colorScale) => {

    const width = 520;
    const height = 400;

    const svg = d3.select("#v04_map")
        .selectAll("svg")
        .data([null])
        .join("svg")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .attr("role", "group")
        .attr("aria-label", "Interactive map of Australia");

    // Geographic projection
    const projection = d3.geoConicEqualArea()
        .rotate([-134, 0])
        .center([0, -25])
        .parallels([-18, -36])
        .fitExtent(
            [[20, 20], [width - 20, height - 20]],
            geoData
        );

    const path = d3.geoPath().projection(projection);

    // Connect geographic features with CSV data
    const mapData = geoData.features.map(feature => {

        const state = stateCodesV04[
            feature.properties.state_code_2021
        ];

        const row = rows.find(d => d.state === state);

        return {
            feature: feature,
            state: state,
            value: row ? row.value : null
        };

    });

    // Draw each state
    const regions = svg.selectAll(".v04-region")
        .data(mapData, d => d.state)
        .join("g")
        .attr("class", "v04-region v04-selectable")
        .attr("data-state", d => d.state)
        .attr("role", "button")
        .attr("tabindex", 0)
        .attr("aria-label", d => stateNamesV04[d.state]);

    regions.selectAll("path")
        .data(d => [d])
        .join("path")
        .attr("class", "v04-map-shape")
        .attr("d", d => path(d.feature))
        .attr("fill", d => d.value === null
            ? missingColorV04
            : colorScale(d.value)
        );

    // State abbreviations
    regions.selectAll("text")
        .data(d => d.state === "ACT" ? [] : [d])
        .join("text")
        .attr("class", "v04-map-label")
        .attr("x", d => path.centroid(d.feature)[0])
        .attr("y", d => path.centroid(d.feature)[1])
        .attr("text-anchor", "middle")
        .attr("dy", "0.35em")
        .text(d => d.state);

    // ACT location marker
    regions.selectAll("circle")
        .data(d => d.state === "ACT" ? [d] : [])
        .join("circle")
        .attr("class", "v04-map-shape")
        .attr("cx", d => path.centroid(d.feature)[0])
        .attr("cy", d => path.centroid(d.feature)[1])
        .attr("r", 7)
        .attr("fill", d => d.value === null
            ? missingColorV04
            : colorScale(d.value)
        );

    // Native tooltip
    regions.selectAll("title")
        .data(d => [d])
        .join("title")
        .text(d => stateNamesV04[d.state] + ": " +
            (d.value === null
                ? "No data"
                : formatV04(d.value))
        );

    // Keep ACT marker above NSW
    regions.filter(d => d.state === "ACT").raise();
};