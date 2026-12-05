/*
 * AI Prompt Summary (ChatGPT):
 * - How can we visualise indexed hospitalisation trends for
 *   two population groups using 2011 as the baseline?
 * - How can we distinguish the two lines using colours,
 *   line styles and point shapes?
 * - How can we add baseline references, comparability
 *   annotations and final index labels?
 * - How can we make the chart responsive on smaller screens?
 */

const drawV06 = (data) => {

    // 1. Sort data chronologically
    const sortedData = data.slice()
        .sort((a, b) => a.year - b.year);


    // 2. Set responsive chart dimensions
    const container = d3.select("#v06_chart");

    const chartWidth = Math.min(
        widthV06,
        container.node().clientWidth
    );

    if (chartWidth < 180) {
        return;
    }

    const isMobile = chartWidth < 600;
    const chartHeight = isMobile ? 340 : heightV06;

    const margin = {
        top: marginV06.top,
        right: isMobile ? 55 : marginV06.right,
        bottom: marginV06.bottom,
        left: isMobile ? 43 : marginV06.left
    };

    const innerWidth = chartWidth - margin.left - margin.right;
    const innerHeight = chartHeight - margin.top - margin.bottom;

    // 3. Create the SVG
    container.selectAll("svg").remove();

    const svg = container
        .append("svg")
        .attr("viewBox", `0 0 ${chartWidth} ${chartHeight}`)
        // .attr("role", "img")
        .attr("role", "group")
        .attr("aria-describedby", "v06_note")
        .attr("aria-label",
            "Indexed hospitalisation trends by population group, 2011 to 2021"
        );

    const innerChart = svg
        .append("g")
        .attr("transform",
            `translate(${margin.left}, ${margin.top})`
        );

    // 4. Set the numerical scales
    xScaleV06
        .domain([2011, 2021])
        .range([0, innerWidth]);

    yScaleV06
        .domain([80, 210])
        .range([innerHeight, 0]);

    const yTicks = [80, 100, 120, 140, 160, 180, 200];

    // 5. Add horizontal gridlines
    innerChart.append("g")
        .attr("class", "chart-grid")
        .call(
            d3.axisLeft(yScaleV06)
                .tickValues(yTicks)
                .tickSize(-innerWidth)
                .tickFormat(() => "")
        );

    // 6. Add the x-axis
    const xTicks = isMobile
        ? [2011, 2014, 2017, 2021]
        : sortedData.map(d => d.year);

    innerChart.append("g")
        .attr("transform", `translate(0, ${innerHeight})`)
        .call(
            d3.axisBottom(xScaleV06)
                .tickValues(xTicks)
                .tickFormat(d3.format("d"))
        );

    // 7. Add the y-axis
    innerChart.append("g")
        .call(
            d3.axisLeft(yScaleV06)
                .tickValues(yTicks)
        );

    // 8. Add axis labels
    svg.append("text")
        .attr("class", "axis-label")
        .attr("x", margin.left)
        .attr("y", 16)
        .text("Index (2011 = 100)");

    svg.append("text")
        .attr("class", "axis-label")
        .attr("x", chartWidth / 2)
        .attr("y", chartHeight - 10)
        .attr("text-anchor", "middle")
        .text("Calendar year");

    // 9. Add the baseline reference line
    innerChart.append("line")
        .attr("x1", 0)
        .attr("x2", innerWidth)
        .attr("y1", yScaleV06(baselineIndex))
        .attr("y2", yScaleV06(baselineIndex))
        .attr("stroke", textColor)
        .attr("stroke-width", 1.5)
        .attr("stroke-dasharray", "6,4");

    innerChart.append("text")
        .attr("class", "axis-label")
        .attr("x", innerWidth - 4)
        .attr("y", yScaleV06(baselineIndex) + 18)
        .attr("text-anchor", "end")
        .text("2011 baseline");

    // 9.1 Add comparability annotations
    const comparabilityYears = [
        { year: 2012, label: "2012 VIC", shortLabel: "VIC" },
        { year: 2017, label: "2017 NSW", shortLabel: "NSW" }
    ];

    // Keep annotations behind the data lines and points
    const annotations = innerChart.append("g")
        .attr("class", "v06-comparability")
        .attr("aria-hidden", "true");

    comparabilityYears.forEach(d => {
    
        const x = xScaleV06(d.year);
        // Draw the vertical reference line
        annotations.append("line")
            .attr("class", "comparability-line")
            .attr("x1", x)
            .attr("x2", x)
            .attr("y1", 0)
            .attr("y2", innerHeight);

        // Label the year and state
        annotations.append("text")
            .attr("class", "comparability-label")
            .attr("x", x + 5)
            .attr("y", 12)
            .text(chartWidth < 240 ? d.shortLabel : d.label);
    });

    // 10. Define the two population groups
    const populationGroups = [
        {
            name: "First Nations peoples",
            key: "first_nations",
            countKey: "first_nations_count",
            color: firstNationsColor,
            lineStyle: "solid"
        },
        {
            name: "Non-Indigenous Australians",
            key: "non_indigenous",
            countKey: "non_indigenous_count",
            color: nonIndigenousColor,
            lineStyle: "dashed"
        }
    ];

    // 11. Create the line generator
    const lineGenerator = d3.line()
        .x(d => xScaleV06(d.year))
        .y(d => yScaleV06(d.index));

    // 12. Draw lines and data points for both groups
    populationGroups.forEach(group => {

        // Prepare annual data for each population group
        const groupData = sortedData.map(d => ({
            year: d.year,
            group: group.name,
            index: d[group.key],
            count: d[group.countKey],
            color: group.color
        }));

        // Draw the indexed line
        innerChart.append("path")
            .datum(groupData)
            .attr("class", "trend-line")
            .attr("d", lineGenerator)
            .attr("fill", "none")
            .attr("stroke", group.color)
            .attr("stroke-width", 3)
            .attr("stroke-dasharray",
                group.lineStyle === "dashed" ? "7,4" : null
            );

        // Create a group for each annual data point
        const points = innerChart.append("g")
            .selectAll(".trend-point")
            .data(groupData)
            .join("g")
            .attr("class", "trend-point")
            .attr("transform", d =>
                `translate(${xScaleV06(d.year)}, ${yScaleV06(d.index)})`
        );

        // Add an invisible hit area to make points easier to select
        points.append("circle")
            .attr("class", "point-hit-area")
            .attr("r", Math.min(12, innerWidth / 20))
            .attr("fill", "transparent");

        // Circle markers for First Nations peoples
        if (group.key === "first_nations") {

            points.append("circle")
                .attr("class", "point-marker")
                .attr("r", d => d.year === 2011 ? 7 : 4.5)
                .attr("fill", backgroundColor)
                .attr("stroke", group.color)
                .attr("stroke-width", 2.5);
        } else {
            // Diamond markers for Non-Indigenous Australians
            points.append("path")
                .attr("class", "point-marker")
                .attr("d",
                    d3.symbol()
                        .type(d3.symbolDiamond)
                        .size(40)
                )
                .attr("fill", backgroundColor)
                .attr("stroke", group.color)
                .attr("stroke-width", 2);
        }

        // Add the final index value
        const lastPoint = groupData[groupData.length - 1];

        innerChart.append("text")
            .attr("class", "value-label")
            .attr("x", xScaleV06(lastPoint.year) + 9)
            .attr("y", yScaleV06(lastPoint.index) + 4)
            .style("fill", group.key === "non_indigenous"
                ? nonIndigenousTextColor
                : firstNationsColor
            )
            .text(lastPoint.index.toFixed(1));
    });

    // 13. Create the legend
    const legend = d3.select("#v06_legend");

    legend.selectAll("*").remove();
    populationGroups.forEach(group => {

        const legendItem = legend
            .append("span")
            .attr("class", "legend-item");

        legendItem.append("span")
            .attr("class", "legend-line")
            .style("border-top-color", group.color)
            .style("border-top-style", group.lineStyle);

        legendItem.append("span")
            .text(group.name);
    });

// 14. Enable tooltip interactions after drawing the chart
    handleV06Interactions(
        innerChart,
        innerWidth,
        innerHeight,
        margin,
        sortedData
    );
};