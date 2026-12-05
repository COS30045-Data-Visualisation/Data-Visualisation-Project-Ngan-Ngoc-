/*
 * AI Prompt Summary (ChatGPT):
 * - How can we connect a year slider to both national line charts?
 * - How can we update annual figures and highlight the selected
 *   year without changing the overall totals?
 */

/* =========================================================
   V01 - SHARED YEAR SELECTION
   ========================================================= */
const updateV01Focus = (data, selectedYear) => {
    
    // 1. Find data for the selected year
    const row = data.find(d => d.year === selectedYear);

    if (!row) {
        return;
    }

    // 2. Update the selected-year labels
    d3.select("#v01_selected_year")
        .text(selectedYear);

    d3.selectAll("#v01 .v01-year-label")
        .text(selectedYear);

    // 3. Update the selected-year values
    d3.select("#v01_selected_hosp")
        .text(d3.format(",d")(row.total_hospitalisations));

    d3.select("#v01_selected_beds")
        .text(d3.format(",d")(row.total_bed_days));

    // 4. Update the selected points in both charts
    d3.select("#v01")
        .selectAll("svg")
        .each(function () {

            const chart = d3.select(this);
            const points = chart.selectAll(".v01-point");

            // Enlarge the point for the selected year
            points.attr("r", d =>
                d.year === selectedYear ? 7 : 4
            );

            // Find the selected point
            const selectedPoint = points.filter(d =>
                d.year === selectedYear
            );

            // 5. Move the vertical reference line
            if (!selectedPoint.empty()) {

                const x = selectedPoint.attr("cx");

                chart.select(".v01-focus-line")
                    .attr("x1", x)
                    .attr("x2", x);
            }
        });
};

/* =========================================================
   YEAR SLIDER EVENT
   ========================================================= */
const handleV01Interactions = (data) => {

    d3.select("#v01_year")
        .on("input", function () {
            const selectedYear = +this.value;
            updateV01Focus(data, selectedYear);
        });
};