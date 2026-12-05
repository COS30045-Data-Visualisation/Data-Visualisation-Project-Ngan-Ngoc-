/*
 * AI Prompt Summary (ChatGPT):
 * - How can we create two aligned line charts with a shared
 *   time scale and separate numerical scales?
 * - How can we display methodological changes using annotations?
 * - How can we highlight the selected year in both charts?
 * - How can we add custom tooltips so users can access exact
 *   annual values directly within each chart?
 */

const drawV01Panel = (containerId, data, isHospitalisations) => {

    // 1. Set responsive chart dimensions
    const container = d3.select(containerId);

    const chartWidth = Math.min(
        widthV01,
        container.node().clientWidth);

    if (chartWidth < 180) {
        return;
    }

    const chartHeight = heightV01;
    const innerWidth = chartWidth - marginV01.left - marginV01.right;
    const innerHeight = chartHeight - marginV01.top - marginV01.bottom;

    // 2. Select the measure and chart properties
    const key = isHospitalisations
        ? "total_hospitalisations"
        : "total_bed_days";

    const color = isHospitalisations
        ? hospitalisationColor
        : bedDayColor;

    const axisLabel = isHospitalisations
        ? "Hospitalisations (count)"
        : "Hospital bed days";

    const yScale = isHospitalisations
        ? yScaleCountV01
        : yScaleBedsV01;

    // 3. Create the SVG
    container.selectAll("svg").remove();

    const svg = container.append("svg")
        .attr("viewBox", `0 0 ${chartWidth} ${chartHeight}`)
        .attr("role", "img")
        .attr("aria-label",
            axisLabel + " by calendar year, 2011 to 2021"
        )
        .attr("aria-describedby",
            isHospitalisations ? "v01_hosp_note" : "v01_beds_note"
        );

    const innerChart = svg.append("g")
        .attr("transform",
            `translate(${marginV01.left}, ${marginV01.top})`
        );

    // 4. Set the numerical scales
    xScaleV01
        .domain([2011, 2021])
        .range([0, innerWidth]);

    yScale
        .domain(isHospitalisations
            ? [30000, 42000]
            : [120000, 240000]
        )
        .range([innerHeight, 0]);

    const yTicks = isHospitalisations
        ? [30000, 34000, 38000, 42000]
        : [120000, 160000, 200000, 240000];

    const xTicks = chartWidth < 600
        ? [2011, 2014, 2017, 2021]
        : data.map(d => d.year);

    // 5. Add horizontal gridlines
    innerChart.append("g")
        .attr("class", "chart-grid")
        .call(
            d3.axisLeft(yScale)
                .tickValues(yTicks)
                .tickSize(-innerWidth)
                .tickFormat(() => "")
        );

    // 6. Add the x-axis
    innerChart.append("g")
        .attr("transform", `translate(0, ${innerHeight})`)
        .call(
            d3.axisBottom(xScaleV01)
                .tickValues(xTicks)
                .tickFormat(d3.format("d"))
        );

    // 7. Add the y-axis
    innerChart.append("g")
        .call(
            d3.axisLeft(yScale)
                .tickValues(yTicks)
                .tickFormat(d => d / 1000 + "k")
        );

    // 8. Add the x-axis label
    svg.append("text")
        .attr("class", "axis-label")
        .attr("x", marginV01.left + innerWidth / 2)
        .attr("y", chartHeight - 8)
        .attr("text-anchor", "middle")
        .text("Calendar year");

    // 9. Add comparability annotations
    const changes = isHospitalisations
        ? [{ year: 2012, label: "2012 · VIC" }, { year: 2017, label: "2017 · NSW" }]
        : [{ year: 2015, label: "2015 · method change" }];

    changes.forEach(d => {
        innerChart.append("line")
            .attr("x1", xScaleV01(d.year))
            .attr("x2", xScaleV01(d.year))
            .attr("y1", -6)
            .attr("y2", innerHeight)
            .attr("stroke", "#8395a7")
            .attr("stroke-dasharray", "4,4");

        innerChart.append("text")
            .attr("class", "axis-label")
            .attr("x", xScaleV01(d.year))
            .attr("y", -16)
            .attr("text-anchor", "middle")
            .style("font-weight", "700")
            .style("fill", isHospitalisations
                ? "#50657a"
                : bedDayTextColor)
            .text(d.label);
    });

    // 10. Add the selected-year reference line
    innerChart.append("line")
        .attr("class", "v01-focus-line")
        .attr("y1", 0)
        .attr("y2", innerHeight)
        .attr("stroke", textColor)
        .attr("stroke-width", 1.5)
        .attr("opacity", 0.65);

    // 11. Create the line generator
    const lineGenerator = d3.line()
        .x(d => xScaleV01(d.year))
        .y(d => yScale(d[key]));

    // 12. Draw the line
    innerChart.append("path")
        .datum(data)
        .attr("d", lineGenerator)
        .attr("fill", "none")
        .attr("stroke", color)
        .attr("stroke-width", 3.5)
        .attr("stroke-linecap", "round")
        .attr("stroke-linejoin", "round");

    // 13. Draw annual data points
    const points = innerChart
        .selectAll(".v01-point")
        .data(data)
        .join("circle")
        .attr("class", "v01-point")
        .attr("cx", d => xScaleV01(d.year))
        .attr("cy", d => yScale(d[key]))
        .attr("r", 4)
        .attr("fill", color)
        .attr("stroke", backgroundColor)
        .attr("stroke-width", 1.5);

    // 14. Create a tooltip
    const tooltip = innerChart.append("g")
        .attr("class", "v01-tooltip")
        .attr("aria-hidden", "true")
        .style("pointer-events", "none")
        .style("opacity", 0);

    tooltip.append("rect")
        .attr("rx", 5)
        .attr("fill", "#1c3046")
        .attr("fill-opacity", 0.95);

    tooltip.append("text")
        .attr("fill", "white")
        .style("font-size", "12px");

    // Show tooltip
    const showTooltip = (event, d) => {
        const lines = [`${d.year}`, `${isHospitalisations ? "Hospitalisations" : "Bed days"}: ${d3.format(",d")(d[key])}`];

        tooltip.select("text")
            .selectAll("tspan")
            .data(lines)
            .join("tspan")
            .attr("x", 10)
            .attr("y", (line, i) => 18 + i * 17)
            .style("font-weight", (line, i) => i === 0 ? 700 : 400)
            .text(line => line);

        const textBox = tooltip.select("text").node().getBBox();
        const tooltipWidth = Math.ceil(textBox.width) + 20;
        const tooltipHeight = 46;

        tooltip.select("rect")
            .attr("width", tooltipWidth)
            .attr("height", tooltipHeight);

        // Get the position of the selected point
        const pointX = +event.currentTarget.getAttribute("cx");
        const pointY = +event.currentTarget.getAttribute("cy");

        let x = pointX - tooltipWidth / 2;
        let y = pointY - tooltipHeight - 12;

        // Prevent horizontal overflow
        x = Math.max(-marginV01.left + 4, Math.min(x, innerWidth + marginV01.right - tooltipWidth - 4))
        // Display below the point if necessary
        if (y < 0) {y = pointY + 12;}

        tooltip
            .attr("transform", `translate(${x}, ${y})`)
            .style("opacity", 1)
            .raise();
    };

    // Hide tooltip
    const hideTooltip = () => {tooltip.style("opacity", 0);};

    // Mouse, keyboard and touch interactions
    points
        .attr("tabindex", 0)
        .attr("aria-label", d => `${d.year}: ${d3.format(",d")(d[key])} ${
            isHospitalisations ? "hospitalisations" : "bed days"}`)

        .style("cursor", "pointer")
        .on("mouseenter", showTooltip)
        .on("mouseleave", hideTooltip)
        .on("focus", showTooltip)
        .on("blur", hideTooltip)
        .on("click", showTooltip)
        .on("keydown", event => {
            if (event.key === "Escape") {hideTooltip();}});
};


/* =========================================================
   DRAW BOTH V01 PANELS
   ========================================================= */
const drawV01 = (data) => {

    // Sort data chronologically
    const sortedData = data.slice()
        .sort((a, b) => a.year - b.year);

    // Calculate full-period hospitalisation total
    d3.select("#v01_total_hosp")
        .text(
            d3.format(",d")(
                d3.sum(sortedData, d => d.total_hospitalisations)
            )
        );

    // Calculate full-period bed-day total
    d3.select("#v01_total_beds")
        .text(
            d3.format(",d")(
                d3.sum(sortedData, d => d.total_bed_days)
            )
        );

    // Draw the two line charts
    drawV01Panel("#v01_hosp_chart", sortedData, true);
    drawV01Panel("#v01_beds_chart", sortedData, false);

    // Highlight the currently selected year
    const selectedYear = +d3.select("#v01_year")
        .property("value");

    updateV01Focus(sortedData, selectedYear);
};