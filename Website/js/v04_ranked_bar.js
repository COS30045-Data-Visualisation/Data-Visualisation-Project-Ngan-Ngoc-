/*
 * AI Prompt Summary (ChatGPT):
 * - How can we create horizontal bars using the same colour
 *   scale as the choropleth map?
 * - How can we maintain a fixed jurisdiction order when the
 *   selected year or metric changes?
 * - How can we update bars using smooth D3 transitions?
 * - How can we display exact numerical values beside the bars?
 */

const drawV04Ranking = (rows, metric, maxValue, colorScale) => {

    const container = d3.select("#v04_ranking");

    const width = Math.max(
        300,
        container.node().clientWidth
    );

    const height = 400;

    const margin = {
        top: 15,
        right: 70,
        bottom: 40,
        left: 50
    };

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Keep a fixed state order
    const stateOrder = [
        "NSW", "VIC", "QLD", "WA",
        "SA", "TAS", "ACT", "NT"
    ];

    const rankedData = rows.slice()
        .sort((a, b) =>
            stateOrder.indexOf(a.state) -
            stateOrder.indexOf(b.state)
        );

    const xScale = d3.scaleLinear()
        .domain([0, maxValue])
        .range([0, innerWidth]);

    const yScale = d3.scaleBand()
        .domain(rankedData.map(d => d.state))
        .range([0, innerHeight])
        .padding(0.3);

    // Create SVG
    const svg = container.selectAll("svg")
        .data([null])
        .join("svg")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .attr("role", "group")
        .attr("aria-label", metricsV04[metric].label + " by state");

    const chart = svg.selectAll(".v04-inner-chart")
        .data([null])
        .join("g")
        .attr("class", "v04-inner-chart")
        .attr("transform",
            `translate(${margin.left}, ${margin.top})`
        );

    // D3 update pattern
    const groups = chart.selectAll(".v04-rank-row")
        .data(rankedData, d => d.state)
        .join("g")
        .attr("class", "v04-rank-row v04-selectable")
        .attr("data-state", d => d.state)
        .attr("role", "button")
        .attr("tabindex", 0)
        .attr("aria-label", d =>
            stateNamesV04[d.state] + ": " +
            (d.value === null
                ? "No data"
                : formatV04(d.value))
        )
        .attr("transform",
            d => `translate(0, ${yScale(d.state)})`
        );

    // Horizontal bars
    groups.selectAll("rect")
        .data(d => [d])
        .join("rect")
        .attr("class", "v04-rank-bar")
        .attr("height", yScale.bandwidth())
        .attr("rx", 4)
        .interrupt()
        .transition()
        .duration(280)
        .ease(d3.easeCubicOut)
        .attr("width", d => xScale(d.value ?? 0))
        .attr("fill", d => d.value === null
            ? missingColorV04
            : colorScale(d.value)
        );
        
    // State labels
    groups.selectAll(".v04-state-label")
        .data(d => [d])
        .join("text")
        .attr("class", "v04-state-label category-label")
        .attr("x", -10)
        .attr("y", yScale.bandwidth() / 2)
        .attr("text-anchor", "end")
        .attr("dy", "0.35em")
        .text(d => d.state);

    // Recorded values
    groups.selectAll(".v04-value-label")
        .data(d => [d])
        .join("text")
        .attr("class", "v04-value-label value-label")
        .attr("y", yScale.bandwidth() / 2)
        .attr("dy", "0.35em")
        .text(d => d.value === null
            ? "No data"
            : formatV04(d.value)
        )
        .interrupt()
        .transition()
        .duration(280)
        .ease(d3.easeCubicOut)
        .attr("x", d => xScale(d.value ?? 0) + 6);

    // Horizontal axis
    chart.selectAll(".v04-x-axis")
        .data([null])
        .join("g")
        .attr("class", "v04-x-axis")
        .attr("transform", `translate(0, ${innerHeight})`)
        .call(
            d3.axisBottom(xScale)
                .ticks(4)
                .tickFormat(d3.format("~s"))
        );
};