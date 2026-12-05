/*
 * AI Prompt Summary (ChatGPT):
 * - How can we create a 100% stacked horizontal bar chart
 *   using D3's stack generator?
 * - How can we maintain consistent segment ordering and
 *   improve colour accessibility?
 * - How can we display percentage labels within the segments?
 * - How can we position the 2.1% label above its narrow segment
 *   without affecting the keyboard focus outline?
 */

const drawV07 = (data) => {

    // 1. Define the population groups and their display names
    const populationOrder = [
        "First Nations people",
        "Non-Indigenous"
    ];

    const populationNames = {
        "First Nations people": "First Nations peoples",
        "Non-Indigenous": "Non-Indigenous Australians"
    };

    const remotenessNames = {
        major_cities: "Major Cities",
        regional: "Regional",
        remote: "Remote"
    };

    // Keep the population groups in a consistent order
    const sortedData = data.slice().sort((a, b) =>
        populationOrder.indexOf(a.first_nations_status) -
        populationOrder.indexOf(b.first_nations_status)
    );

    // 2. Set responsive chart dimensions
    const container = d3.select("#v07_chart");

    const chartWidth = Math.min(
        widthV07,
        container.node().clientWidth
    );

    if (chartWidth < 180) {
        return;
    }

    const isMobile = chartWidth < 600;
    const chartHeight = isMobile ? 240 : heightV07;

    const margin = {
        top: marginV07.top,
        right: isMobile ? 16 : marginV07.right,
        bottom: marginV07.bottom,
        left: isMobile ? 16 : marginV07.left
    };

    const innerWidth =
        chartWidth - margin.left - margin.right;
    const innerHeight =
        chartHeight - margin.top - margin.bottom;

    // 3. Create the SVG
    container.selectAll("svg").remove();

    const svg = container
        .append("svg")
        .attr("viewBox", `0 0 ${chartWidth} ${chartHeight}`)
        // .attr("role", "img")
        .attr("role", "group")
        .attr("aria-label",
            "Distribution of classified hospitalisations " +
            "by residential remoteness and population group"
        );

    const innerChart = svg.append("g")
        .attr("transform",
            `translate(${margin.left}, ${margin.top})`
        );

    // 4. Set the scales
    xScaleV07
        .domain([0, 100])
        .range([0, innerWidth]);

    yScaleV07
        .domain(populationOrder)
        .range([0, innerHeight])
        .paddingInner(0.5)
        .paddingOuter(0.12);

    // 5. Prepare the stacked data
    const stackedData = d3.stack()
        .keys(remotenessKeys)(sortedData);

    console.log("V07 stacked data:", stackedData);

    // 6. Draw the stacked bar segments
    stackedData.forEach(series => {

        const category = series.key;

        const segmentData = series.map(d => ({
            group: d.data.first_nations_status,
            category: category,
            percentage: d.data[category],
            count: d.data[category + "_count"],
            start: d[0],
            end: d[1]
        }));

        const segments = innerChart.append("g")
            .selectAll(".remoteness-segment")
            .data(segmentData)
            .join("g")
            .attr("class", "remoteness-segment");

        segments.append("rect")
            .attr("class", "remoteness-bar")
            .attr("x", d => xScaleV07(d.start))
            .attr("y", d => yScaleV07(d.group))
            .attr("width", d =>
                xScaleV07(d.end) - xScaleV07(d.start)
            )
            .attr("height", yScaleV07.bandwidth())
            .attr("fill", d => colorScaleV07(d.category))
            .attr("stroke", backgroundColor)
            .attr("stroke-width", 1);

        // 7. Add percentage labels inside the segments
        segments
            .filter(d => !(d.group === "Non-Indigenous" && d.category === "remote"))
            .append("text")
            .attr("class", "value-label")
            .attr("x", d => (xScaleV07(d.start) + xScaleV07(d.end)) / 2)
            .attr("y", d => yScaleV07(d.group) + yScaleV07.bandwidth() / 2 + 4)
            .attr("text-anchor", "middle")
            .style("fill", d => d.category === "remote" ? "#111820" : "#ffffff")
            .style("pointer-events", "none")
            .text(d => d.percentage.toFixed(1) + "%");

        // Add percentage label above the narrow Remote segment
        innerChart.append("g")
            .selectAll("text")
            .data(segmentData.filter(d => d.group === "Non-Indigenous" && d.category === "remote"))
            .join("text")
            .attr("class", "value-label")
            .attr("x", d => xScaleV07(d.end))
            .attr("y", d => yScaleV07(d.group) - (isMobile ? 22 : 8))
            .attr("text-anchor", "end")
            .style("fill", "#79501C")
            .style("pointer-events", "none")
            .text(d => d.percentage.toFixed(1) + "%");
    });

    // 8. Add population group labels
    innerChart.selectAll(".population-label")
        .data(sortedData)
        .join("text")
        .attr("class", "category-label population-label")
        .attr("x", isMobile ? 0 : -12)
        .attr("y", d => {

            const y = yScaleV07(d.first_nations_status);

            return isMobile
                ? y - 8
                : y + yScaleV07.bandwidth() / 2 + 4;
        })
        .attr("text-anchor", isMobile ? "start" : "end")
        .text(d => populationNames[d.first_nations_status]);

    // 9. Add the percentage axis
    innerChart.append("g")
        .attr("transform",
            `translate(0, ${innerHeight})`
        )
        .call(
            d3.axisBottom(xScaleV07)
                .tickValues([0, 25, 50, 75, 100])
                .tickFormat(d => d + "%")
                .tickSizeOuter(0)
        );

    // 10. Add the x-axis label
    svg.append("text")
        .attr("class", "axis-label")
        .attr("x", isMobile
            ? chartWidth / 2
            : margin.left + innerWidth / 2
        )
        .attr("y", chartHeight - 10)
        .attr("text-anchor", "middle")
        .text("Share of classified hospitalisations (%)");

    // 11. Create the legend
    const legend = d3.select("#v07_legend");

    legend.selectAll("*").remove();

    remotenessKeys.forEach(category => {

        const legendItem = legend
            .append("span")
            .attr("class", "legend-item");

        legendItem.append("span")
            .attr("class", "legend-swatch")
            .style("background-color",
                colorScaleV07(category)
            );

        legendItem.append("span")
            .text(remotenessNames[category]);
    });

    // 12. Enable tooltip interactions
    handleV07Interactions(
        innerChart,
        innerWidth,
        innerHeight,
        margin,
        populationNames,
        remotenessNames
    );
};
