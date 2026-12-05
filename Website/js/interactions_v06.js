/*
 * AI Prompt Summary (ChatGPT):
 * - How can we create a custom SVG tooltip for the indexed line chart?
 * - How can we display both indexed values and hospitalisation counts?
 * - How can we prevent tooltips from extending outside the chart?
 * - How can we support mouse, keyboard and touch interactions?
 */

// Create an initially hidden tooltip for V06
const createV06Tooltip = (innerChart) => {

    const tooltip = innerChart
        .append("g")
        .attr("class", "v06-tooltip")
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

// Handle interactions with V06 data points
const handleV06Interactions = (
    innerChart, innerWidth, innerHeight, margin, data
) => {

    const tooltip = createV06Tooltip(innerChart);
    const points = innerChart.selectAll(".trend-point");

    const baseline = data.find(d => d.year === baselineYear);
    const chartWidth = innerWidth + margin.left + margin.right;

    // Use a smaller font on very narrow charts
    if (chartWidth < 240) {
        tooltip.select("text")
            .style("font-size", "11px");
    }

    // Prepare tooltip content
    const tooltipLines = (d) => {

        // Both population groups start at index 100 in 2011
        if (d.year === baselineYear) {
            return [
                "2011 baseline",
                "Index: 100",
                `First Nations: ${d3.format(",")(baseline.first_nations_count)}`,
                `Non-Indigenous: ${d3.format(",")(baseline.non_indigenous_count)}`
            ];
        }

        const index = d3.format(".1f")(d.index);
        const count = d3.format(",")(d.count);

        // Split long labels on narrow screens
        if (chartWidth < 340) {
            return [
                d.group,
                `Year: ${d.year} | Index: ${index}`,
                "Recorded hospitalisations:",
                count
            ];
        }

        return [
            `${d.group} — ${d.year}`,
            `Index: ${index}`,
            `Recorded hospitalisations: ${count}`
        ];
    };

    // Show the tooltip
    const showTooltip = (e, d) => {

        // Highlight the selected point
        points.classed("is-focused", false);

        d3.select(e.currentTarget)
            .classed("is-focused", true);

        const lines = tooltipLines(d);

        // Display each value on a separate line
        tooltip.select("text")
            .selectAll("tspan")
            .data(lines)
            .join("tspan")
            .attr("x", 10)
            .attr("y", (line, i) => 18 + i * 17)
            .style("font-weight", (line, i) => i === 0 ? 600 : 400)
            .text(line => line);

        // Calculate the tooltip dimensions
        const textBox = tooltip.select("text")
            .node()
            .getBBox();

        const tooltipWidth = Math.ceil(textBox.width) + 20;
        const tooltipHeight = lines.length * 17 + 12;

        // Adjust the background to fit the text
        tooltip.select("rect")
            .attr("width", tooltipWidth)
            .attr("height", tooltipHeight);

        // Position the tooltip above the selected point
        let x = xScaleV06(d.year) - tooltipWidth / 2;
        let y = yScaleV06(d.index) - tooltipHeight - 12;

        // Keep the tooltip inside the SVG horizontally
        x = Math.max(
            -margin.left + 4,
            Math.min(x, innerWidth + margin.right - tooltipWidth - 4)
        );

        // Position below the point if there is not enough space above
        if (y < 0) {
            y = yScaleV06(d.index) + 12;
        }

        // Keep the tooltip inside the chart vertically
        y = Math.max(
            0,
            Math.min(y, innerHeight - tooltipHeight)
        );

        // Display the tooltip above other SVG elements
        tooltip
            .attr("transform", `translate(${x}, ${y})`)
            .style("opacity", 1)
            .raise();
    };

    // Hide the tooltip and remove highlighting
    const hideTooltip = () => {

        tooltip.style("opacity", 0);

        points.classed("is-focused", false);
    };

    // Support mouse, keyboard and touch interactions
    points
        .attr("tabindex", 0)
        .attr("aria-label", d => tooltipLines(d).join(". "))
        .on("mouseenter", showTooltip)
        .on("mouseleave", hideTooltip)
        .on("focus", showTooltip)
        .on("blur", hideTooltip)
        .on("click", showTooltip)

        // Allow users to dismiss the tooltip with Escape
        .on("keydown", (e) => {
            if (e.key === "Escape") {
                hideTooltip();
            }
        });

    // Close the tooltip when clicking outside a data point
    d3.select(document)
        .on("pointerdown.v06tooltip", (e) => {
            if (!e.target.closest("#v06_chart .trend-point")) {
                hideTooltip();
            }
        });
};
