/*
 * AI Prompt Summary (ChatGPT):
 * - How can we create paired horizontal bars to compare
 *   hospitalisation and bed-day shares across road-user categories?
 * - How can we maintain consistent category ordering and add
 *   readable percentage labels?
 * - How can we update the bars smoothly when the period changes?
 */

const drawV02 = (data, period = "All years") => {

    // 1. Filter data for the selected period
    const selectedData = data.filter(d => d.period === period)
        .sort((a, b) => a.road_user_order - b.road_user_order);

    console.log("V02 selected data:", selectedData);


    // 2. Set responsive chart dimensions
    const container = d3.select("#v02_chart");

    const chartWidth = Math.min(
          widthV02,
          container.node().clientWidth
    );

    // Prevent drawing when the container is temporarily too narrow
    if (chartWidth < 180) {
        return;
    }

    const isMobile = chartWidth < 600;

    const chartHeight = isMobile ? 510 : heightV02;

    const margin = {
        top: marginV02.top,
        right: isMobile ? 53 : marginV02.right,
        bottom: marginV02.bottom,
        left: isMobile ? 14 : marginV02.left
    };

    const innerWidth = chartWidth - margin.left - margin.right;
    const innerHeight = chartHeight - margin.top - margin.bottom;


    // 3. Remove the previous SVG before redrawing
    container.selectAll("svg").remove();

    const svg = container
        .append("svg")
        .attr("viewBox", `0 0 ${chartWidth} ${chartHeight}`)
        // .attr("role", "img")
        .attr("role", "group")
        .attr("aria-label",
            "Comparison of hospitalisation and bed-day shares by road-user group"
        );

    const innerChart = svg
        .append("g")
        .attr("transform", `translate(${margin.left}, ${margin.top})`);


    // 4. Set the numerical and categorical scales
    xScaleV02
        .domain([0, 50])
        .range([0, innerWidth]);

    yScaleV02
        .domain(roadUserGroups)
        .range([0, innerHeight])
        .padding(0.18);


    // 5. Create a group for each road-user category
    const rows = innerChart
        .selectAll(".road-user-row")
        .data(selectedData)
        .join("g")
        .attr("class", "road-user-row")
        .attr("transform",
            d => `translate(0, ${yScaleV02(d.road_user_group)})`
        );

    const barHeight = 18;
    const barGap = 6;
    const startY = isMobile ? 20 : 0;

    // Add an invisible interaction area for each road-user row
    rows.append("rect")
        .attr("class", "row-hit-area")
        .attr("x", -margin.left + 4)
        .attr("y", -4)
        .attr("width", chartWidth - 8)
        .attr("height", startY + barHeight * 2 + barGap + 8)
        .attr("rx", 5)
        .attr("fill", "transparent");


    // 6. Add road-user category labels
    rows.append("text")
        .attr("class", "category-label")
        .attr("x", isMobile ? 0 : -12)
        .attr("y", isMobile ? 13 : 26)
        .attr("text-anchor", isMobile ? "start" : "end")
        .text(d => d.road_user_group);


    // 7. Draw hospitalisation bars
    rows.append("rect")
        .attr("class", "hospitalisation-bar")
        .attr("x", 0)
        .attr("y", startY)
        .attr("width", d => xScaleV02(d.hospitalisation_share_pct))
        .attr("height", barHeight)
        .attr("rx", 3)
        .attr("fill", hospitalisationColor);


    // 8. Draw bed-day bars
    rows.append("rect")
        .attr("class", "bed-day-bar")
        .attr("x", 0)
        .attr("y", startY + barHeight + barGap)
        .attr("width", d => xScaleV02(d.bed_day_share_pct))
        .attr("height", barHeight)
        .attr("rx", 3)
        .attr("fill", bedDayColor);


    // 9. Add hospitalisation percentage labels
    rows.append("text")
        // .attr("class", "value-label")
        .attr("class", "value-label hospitalisation-value")
        .attr("x", d => xScaleV02(d.hospitalisation_share_pct) + 6)
        .attr("y", startY + 13)
        .style("fill", hospitalisationColor)
        .text(d => `${d.hospitalisation_share_pct.toFixed(1)}%`);


    // 10. Add bed-day percentage labels
    rows.append("text")
        // .attr("class", "value-label")
        .attr("class", "value-label bed-day-value")
        .attr("x", d => xScaleV02(d.bed_day_share_pct) + 6)
        .attr("y", startY + barHeight + barGap + 13)
        .style("fill", bedDayTextColor)
        .text(d => `${d.bed_day_share_pct.toFixed(1)}%`);


    // 11. Add the x-axis
    innerChart.append("g")
        .attr("transform", `translate(0, ${innerHeight})`)
        .call(
            d3.axisBottom(xScaleV02)
                .ticks(5)
                .tickFormat(d => `${d}%`)
        );


    // 12. Add the x-axis label
    svg.append("text")
        .attr("class", "axis-label")
        .attr("x", chartWidth / 2)
        .attr("y", chartHeight - 10)
        .attr("text-anchor", "middle")
        .text("Share of national total (%)");


    // 13. Create the legend
    const legendData = [
        {
            label: "Hospitalisations",
            color: hospitalisationColor
        },
        {
            label: "Bed days",
            color: bedDayColor
        }
    ];

    const legend = d3.select("#v02_legend");

    legend.selectAll("*").remove();

    legendData.forEach(d => {

        const legendItem = legend
            .append("span")
            .attr("class", "legend-item");

        legendItem.append("span")
            .attr("class", "legend-swatch")
            .style("background-color", d.color);

        legendItem.append("span")
            .text(d.label);
    });

    // Enable interactions after drawing the chart
    handleV02Interactions();
};

// Update V02 when the selected period changes
const updateV02 = (data, period) => {

    // 1. Filter the data
    const updatedData = data.filter(d => d.period === period);

    // 2. Create a transition
    const transition = d3.transition()
        .duration(400)
        .ease(d3.easeCubicInOut);

    // 3. Bind updated data to the existing rows
    const rows = d3.select("#v02_chart")
        .selectAll(".road-user-row")
        .data(updatedData, d => d.road_user_group);

    // 4. Update hospitalisation bars
    rows.select(".hospitalisation-bar")
        .transition(transition)
        .attr("width", d => 
            xScaleV02(d.hospitalisation_share_pct)
        );

    // 5. Update bed-day bars
    rows.select(".bed-day-bar")
        .transition(transition)
        .attr("width", d => 
            xScaleV02(d.bed_day_share_pct)
        );

    // 6. Update hospitalisation labels
    rows.select(".hospitalisation-value")
        .text(d => d.hospitalisation_share_pct.toFixed(1) + "%")
        .transition(transition)
        .attr("x", d =>
            xScaleV02(d.hospitalisation_share_pct) + 6
        );

    // 7. Update bed-day labels
    rows.select(".bed-day-value")
        .text(d => d.bed_day_share_pct.toFixed(1) + "%")
        .transition(transition)
        .attr("x", d =>
            xScaleV02(d.bed_day_share_pct) + 6
        );
};