/*
 * AI Prompt Summary (ChatGPT):
 * - How can we create two aligned horizontal bar charts
 *   with a shared categorical scale and separate numerical scales?
 * - How can we display hospitalisation counts and bed-day ratios
 *   using appropriate value labels?
 * - How can we update bar widths and labels when the selected
 *   period changes?
 */

const drawV03Panel = (containerId, data, isCount) => {

    // 1. Set responsive chart dimensions
    const container = d3.select(containerId);

    const chartWidth = Math.min(
        widthV03,
        container.node().clientWidth
    );

    // Prevent drawing when the container is too narrow
    if (chartWidth < 180) {
        return;
    }

    const chartHeight = heightV03;

    const margin = {
        top: marginV03.top,
        right: marginV03.right,
        bottom: marginV03.bottom,
        left: chartWidth < 360 ? 60 : marginV03.left
    };

    const innerWidth = chartWidth - margin.left - margin.right;
    const innerHeight = chartHeight - margin.top - margin.bottom;

    // 2. Select the measure and corresponding chart properties
    const xScale = isCount
        ? xScaleCountV03
        : xScaleRatioV03;

    const barColor = isCount
        ? hospitalisationColor
        : bedDayColor;

    const getValue = d => isCount
        ? d.hospitalisations
        : d.bed_days_per_hospitalisation;

    const formatValue = isCount
        ? d3.format(",d")
        : d3.format(".2f");

    const axisLabel = isCount
        ? "Hospitalisations (count)"
        : "Bed days per hospitalisation";


    // 3. Remove the previous SVG before redrawing
    container.selectAll("svg").remove();

    const svg = container
        .append("svg")
        .attr("viewBox", `0 0 ${chartWidth} ${chartHeight}`)
        // .attr("role", "img")
        .attr("role", "group")
        .attr("aria-label", axisLabel + " by age group");

    const innerChart = svg
        .append("g")
        .attr("transform",
            `translate(${margin.left}, ${margin.top})`
        );

    // 4. Set the numerical scales
    // Use a separate scale for the pooled period
    const isAllYears = data[0].period === "All years";
    const maxCount = isAllYears ? 60000 : 14000;

    if (isCount) {
        // Keep the same scale for all individual years
        xScale
            .domain([0, maxCount])
            .range([0, innerWidth]);
    } else {
        // Keep the same bed-day ratio scale for all periods
        xScale
            .domain([0, 12])
            .range([0, innerWidth]);
    }

    // 5. Set the shared categorical scale
    yScaleV03
        .domain(ageGroups)
        .range([0, innerHeight])
        .padding(0.3);

    // 6. Create a group for each age category
    const rows = innerChart
        .selectAll(".age-group-row")
        .data(data)
        .join("g")
        .attr("class", "age-group-row")
        .attr("transform",
            d => `translate(0, ${yScaleV03(d.age_group)})`
        );

    // Add an invisible interaction area for each age-group row
    rows.append("rect")
        .attr("class", "age-hit-area")
        .attr("x", -margin.left + 4)
        .attr("y", -4)
        .attr("width", chartWidth - 8)
        .attr("height", yScaleV03.bandwidth() + 8)
        .attr("rx", 5)
        .attr("fill", "transparent");

    // 7. Draw horizontal bars
    rows.append("rect")
        .attr("class", "age-bar")
        .attr("x", 0)
        .attr("y", 0)
        .attr("width", d => xScale(getValue(d)))
        .attr("height", yScaleV03.bandwidth())
        .attr("rx", 3)
        .attr("fill", barColor);

    // 8. Add age-group labels
    rows.append("text")
        .attr("class", "category-label")
        .attr("x", -10)
        .attr("y", yScaleV03.bandwidth() / 2)
        .attr("dy", "0.35em")
        .attr("text-anchor", "end")
        .text(d => d.age_group);

    // 9. Add value labels
    rows.append("text")
        .attr("class", "value-label")
        .attr("x", d => xScale(getValue(d)) + 6)
        .attr("y", yScaleV03.bandwidth() / 2)
        .attr("dy", "0.35em")
        .style("fill", isCount
            ? hospitalisationColor
            : bedDayTextColor
        )
        .text(d => formatValue(getValue(d)));

    // 10. Add the x-axis
    const xAxis = d3.axisBottom(xScale)
        .ticks(chartWidth < 360 ? 3 : 5)
        .tickFormat(isCount ? d3.format("~s") : d3.format("d"));

    // Set consistent tick values for hospitalisation counts
    if (isCount) {
        const tickStep = isAllYears ? 10000 : 2000;
        const tickValues = chartWidth < 360
            ? [0, maxCount / 2, maxCount]
            : d3.range(0, maxCount + 1, tickStep);
        xAxis.tickValues(tickValues);
    }

    innerChart.append("g")
        .attr("class", "v03-x-axis")
        .attr("transform", `translate(0, ${innerHeight})`)
        .call(xAxis);

    // 11. Add the x-axis label
    svg.append("text")
        .attr("class", "axis-label")
        .attr("x", chartWidth / 2)
        .attr("y", chartHeight - 10)
        .attr("text-anchor", "middle")
        .text(axisLabel);
};


/* =========================================================
   V03 - DRAW BOTH ALIGNED BAR CHARTS
   ========================================================= */
const drawV03 = (data, period = "All years") => {

    // Filter data for the selected period
    const selectedData = data.filter(d => d.period === period);

    console.log("V03 selected data:", selectedData);

    // Check that all numerical values are valid
    if (selectedData.some(d =>
        !Number.isFinite(d.bed_days_per_hospitalisation)
    )) {
        console.error("Invalid V03 bed-day ratio values.");
        return;
    }

    // Draw the hospitalisation count panel
    drawV03Panel("#v03_count_chart", selectedData, true);

    // Draw the bed-day ratio panel
    drawV03Panel("#v03_ratio_chart", selectedData, false);

    // Enable linked interactions between both panels
    handleV03Interactions();
};  

// Update an existing V03 panel
const updateV03Panel = (containerId, data, isCount, transition) => {

    // 1. Select the numerical scale
    const xScale = isCount
        ? xScaleCountV03
        : xScaleRatioV03;

    // 2. Get the value for each panel
    const getValue = d => isCount
        ? d.hospitalisations
        : d.bed_days_per_hospitalisation;

    // 3. Bind updated data to the existing rows
    const rows = d3.select(containerId)
        .selectAll(".age-group-row")
        .data(data, d => d.age_group);

    // 4. Update bar widths
    rows.select(".age-bar")
        .transition(transition)
        .attr("width", d => xScale(getValue(d)));

    // 5. Update value labels
    rows.select(".value-label")
        .text(d => isCount
            ? d3.format(",")(getValue(d))
            : getValue(d).toFixed(2)
        )
        .transition(transition)
        .attr("x", d => xScale(getValue(d)) + 6);
};

/* =========================================================
   V03 - UPDATE BOTH ALIGNED BAR CHARTS
   ========================================================= */
const updateV03 = (data, period) => {

    // 1. Filter the data
    const updatedData = data.filter(d => d.period === period);

    // 2. Create a transition
    const transition = d3.transition()
        .duration(500)
        .ease(d3.easeCubicInOut);

    // 3. Update the hospitalisation count scale
    const isAllYears = period === "All years";
    const maxCount = isAllYears ? 60000 : 14000;

    xScaleCountV03.domain([0, maxCount]);

    // 4. Get the current chart width
    const chartWidth = Math.min(
        widthV03,
        d3.select("#v03_count_chart").node().clientWidth
    );

    // 5. Set consistent tick values
    const tickStep = isAllYears ? 10000 : 2000;

    const tickValues = chartWidth < 360
        ? [0, maxCount / 2, maxCount]
        : d3.range(0, maxCount + 1, tickStep);

    // 6. Update the count axis with animation
    const xAxis = d3.axisBottom(xScaleCountV03)
        .tickValues(tickValues)
        .tickFormat(d3.format("~s"));

    d3.select("#v03_count_chart")
        .select(".v03-x-axis")
        .transition(transition)
        .call(xAxis);

    // 7. Update the hospitalisation count panel
    updateV03Panel(
        "#v03_count_chart",
        updatedData,
        true,
        transition
    );

    // 8. Update the bed-day ratio panel
    updateV03Panel(
        "#v03_ratio_chart",
        updatedData,
        false,
        transition
    );

    // 9. Refresh linked interactions and accessibility labels
    handleV03Interactions();
};