/*
 * AI Prompt Summary (ChatGPT):
 * - How can we create aligned bar charts for hospitalisations
 *   and hospital bed days using separate numerical scales?
 * - How can we display breakdown data for the selected state,
 *   year and category?
 * - How can we distinguish missing observations from recorded zeros?
 * - How can we use D3 data joins and transitions to update
 *   the charts smoothly?
 */

const drawV05Panel = (containerId, rows, allRows, metric) => {

    // 1. Select the chart container
    const container = d3.select(containerId);

    // 2. Set chart dimensions
    const width = Math.max(
        240,
        container.node().clientWidth
    );

    const height = marginV05.top
        + rows.length * rowHeightV05
        + marginV05.bottom;

    const innerWidth =
        width - marginV05.left - marginV05.right;

    const innerHeight =
        height - marginV05.top - marginV05.bottom;

    // 3. Select the numerical scale and colour
    const isCount = metric === "hospitalisations_excl_died";

    const xScale = isCount
        ? xScaleCountV05
        : xScaleBedDaysV05;

    const barColor = isCount
        ? hospitalisationColor
        : bedDayColor;

    const labelColor = isCount
        ? hospitalisationColor
        : bedDayTextColor;

    // 4. Set the scales
    xScale
        .domain([0, d3.max(allRows, d => d[metric]) || 1])
        .nice(4)
        .range([0, innerWidth]);

    yScaleV05
        .domain(rows.map(d => d.category))
        .range([0, innerHeight]);

    // 5. Create the SVG
    const svg = container.selectAll("svg")
        .data([null])
        .join("svg")
        .attr("viewBox", `0 0 ${width} ${height}`);

    const innerChart = svg.selectAll(".v05-inner-chart")
        .data([null])
        .join("g")
        .attr("class", "v05-inner-chart")
        .attr("transform",
            `translate(${marginV05.left}, ${marginV05.top})`
        );

    // 6. Create category rows
    const groups = innerChart.selectAll(".v05-row")
        .data(rows, d => d.category)
        .join("g")
        .attr("class", "v05-row")
        .attr("transform", d =>
            `translate(0, ${yScaleV05(d.category)})`
        );

    // 7. Add category labels
    groups.selectAll(".category-label")
        .data(d => [d])
        .join("text")
        .attr("class", "category-label")
        .attr("x", 0)
        .attr("y", 13)
        .text(d => shortLabelsV05[d.category] || d.category);

    // 8. Draw horizontal bars
    groups.selectAll(".v05-bar")
        .data(d => d[metric] === null ? [] : [d])
        .join("rect")
        .attr("class", "v05-bar")
        .attr("x", 0)
        .attr("y", 22)
        .attr("height", 23)
        .attr("rx", 4)
        .attr("fill", barColor)
        .interrupt()
        .transition()
        .duration(280)
        .ease(d3.easeCubicOut)
        .attr("width", d => xScale(d[metric]));

    // 9. Add value labels
    groups.selectAll(".value-label")
    .data(d => [d])
    .join("text")
    .attr("class", "value-label")
    .attr("y", 38)
    .style("fill", labelColor)
    .text(d =>
        d[metric] === null
            ? "No data"
            : d3.format(",d")(d[metric])
    )
    .interrupt()
    .transition()
    .duration(280)
    .ease(d3.easeCubicOut)
    .attr("x", d =>
        d[metric] === null
            ? 0
            : xScale(d[metric]) + 6
    );

    // 10. Add horizontal axis
    innerChart.selectAll(".v05-x-axis")
        .data([null])
        .join("g")
        .attr("class", "v05-x-axis")
        .attr("transform", `translate(0, ${innerHeight})`)
        .call(
            d3.axisBottom(xScale)
                .ticks(4)
                .tickFormat(d3.format("~s"))
                .tickSizeOuter(0)
        );

    // 11. Add the axis label
    svg.selectAll(".axis-label")
        .data([null])
        .join("text")
        .attr("class", "axis-label")
        .attr("x", marginV05.left + innerWidth / 2)
        .attr("y", height - 7)
        .attr("text-anchor", "middle")
        .text(isCount
            ? "Hospitalisations (count)"
            : "Bed days (count)"
        );
};

const drawV05 = (category, state, year) => {

    const breakdown = breakdownsV05[category];

    // No state selected
    if (!state) {
        d3.select("#v05_context")
            .text("Select a state or territory above to explore its breakdown.");

        d3.select("#v05_chart_title")
            .text("Hospitalisations and Bed Days by " + breakdown.label);

        d3.select("#v05_chart_context").text("");

        d3.selectAll("#v05_count_chart svg, #v05_bed_days_chart svg")
            .remove();

        d3.select("#v05_note").text("");
        return;
    }
    const allRows = dataV05[category];

    // Filter by selected state and year
    const selectedRows = allRows.filter(d =>
        d.state === state && d.year === Number(year)
    );

    const stateName = stateNamesV04[state] || state;

    // Update chart headings
    d3.select("#v05_context")
        .text(stateName + " · " + year
            + " | Choose one breakdown at a time.");

    d3.select("#v05_chart_title")
        .text("Hospitalisations and Bed Days by "
            + breakdown.label);

    d3.select("#v05_chart_context")
        .text(breakdown.label + " · "
            + stateName + " · " + year);

    // Handle unavailable data
    if (selectedRows.length === 0) {

        d3.select("#v05_count_chart")
            .selectAll("svg").remove();

        d3.select("#v05_bed_days_chart")
            .selectAll("svg").remove();

        d3.select("#v05_note")
            .text("No breakdown data available for the selected state and year.");

        return;
    }

    d3.select("#v05_note").text("");

    // Keep a consistent category order, including any extra categories
    const order = [...new Set([
        ...breakdown.order,
        ...selectedRows.map(d => d.category)
    ])];

    const rows = order.map(categoryName =>

        selectedRows.find(d => d.category === categoryName)
        || {
            category: categoryName,
            hospitalisations_excl_died: null,
            bed_days: null
        }
    );

    // Draw Hospitalisations
    drawV05Panel(
        "#v05_count_chart",
        rows,
        allRows,
        "hospitalisations_excl_died"
    );

    // Draw Bed Days
    drawV05Panel(
        "#v05_bed_days_chart",
        rows,
        allRows,
        "bed_days"
    );
};