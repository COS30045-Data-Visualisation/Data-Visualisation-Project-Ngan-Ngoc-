/*
 * AI Prompt Summary (ChatGPT):
 * - How can we display tooltips containing the population group,
 *   remoteness category, percentage and hospitalisation count?
 * - How can we support mouse, keyboard and touch interactions
 *   for individual stacked bar segments?
 * - How can we improve segment highlighting and keyboard focus?
 */

/* =========================================================
   V07 - INTERACTIVE TOOLTIPS
   ========================================================= */
// 1. Create an initially hidden tooltip
const createV07Tooltip = (innerChart) => {

    const tooltip = innerChart
        .append("g")
        .attr("class", "v07-tooltip")
        .attr("aria-hidden", "true")
        .style("pointer-events", "none")
        .style("opacity", 0);

    // Add the tooltip background
    tooltip.append("rect")
        .attr("rx", 5)
        .attr("ry", 5)
        .attr("fill", "#1c3046")
        .attr("fill-opacity", 0.95);

    // Add tooltip text
    tooltip.append("text")
        .attr("fill", "white")
        .style("font-size", "12px");

    return tooltip;
};

// 2. Handle interactions with remoteness segments
const handleV07Interactions = (
    innerChart,
    innerWidth,
    innerHeight,
    margin,
    populationNames,
    remotenessNames
) => {

    const tooltip = createV07Tooltip(innerChart);

    const segments = innerChart
        .selectAll(".remoteness-segment");

    const chartWidth = innerWidth + margin.left + margin.right;

    // Use smaller text on very narrow screens
    if (chartWidth < 240) {
        tooltip.select("text").style("font-size", "10px");
    }

    // 3. Prepare the tooltip content
    const tooltipLines = d => [
        populationNames[d.group],
        `${remotenessNames[d.category]}`,
        `Share: ${d.percentage.toFixed(1)}%`,
        `Hospitalisations: ${d3.format(",d")(d.count)}`
    ];

    // 4. Show the tooltip
    const showTooltip = (e, d) => {

        const lines = tooltipLines(d);

        // Display each value on a separate line
        tooltip.select("text")
            .selectAll("tspan")
            .data(lines)
            .join("tspan")
            .attr("x", 10)
            .attr("y", (line, i) => 18 + i * 17)
            .style("font-weight", (line, i) =>
                i === 0 ? 600 : 400
            )
            .text(line => line);

        // Adjust the background to fit the text
        const textBox = tooltip.select("text").node().getBBox();

        const tooltipWidth = Math.ceil(textBox.width) + 20;
        const tooltipHeight = lines.length * 17 + 12;

        tooltip.select("rect")
            .attr("width", tooltipWidth)
            .attr("height", tooltipHeight);

        // Position the tooltip above the selected segment
        let x = (xScaleV07(d.start) + xScaleV07(d.end)) / 2
            - tooltipWidth / 2;

        let y = yScaleV07(d.group) - tooltipHeight - 8;

        // Keep the tooltip inside the SVG horizontally
        x = Math.max(
            -margin.left + 4,
            Math.min(x, innerWidth + margin.right - tooltipWidth - 4)
        );

        // Move the tooltip below the bar if necessary
        if (y < -margin.top + 4) {
            y = yScaleV07(d.group) + yScaleV07.bandwidth() + 8;
        }

        // Keep the tooltip inside the SVG vertically
        y = Math.max(
            -margin.top + 4,
            Math.min(y, innerHeight + margin.bottom - tooltipHeight - 4)
        );

        tooltip
            .attr("transform", `translate(${x}, ${y})`)
            .style("opacity", 1)
            .raise();
    };

    // 5. Hide the tooltip
    const hideTooltip = () => {
        tooltip.style("opacity", 0);
    };

    // 6. Support mouse, keyboard and touch interactions
    segments
        .attr("tabindex", 0)
        .attr("role", "img")
        .attr("aria-label", d => tooltipLines(d).join(". "))
        .on("mouseenter", showTooltip)
        .on("mouseleave", hideTooltip)
        .on("focus", showTooltip)
        .on("blur", hideTooltip)
        .on("click", showTooltip)
        .on("keydown", (e) => {

            if (e.key === "Escape") {
                hideTooltip();
            }
        });

    // 7. Close the tooltip when clicking outside a segment
    d3.select(document)
        .on("pointerdown.v07tooltip", (e) => {

            if (!e.target.closest("#v07_chart .remoteness-segment")) {
                hideTooltip();
            }
        });
};
