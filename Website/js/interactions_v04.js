/* =========================================================
   V04 - INTERACTIONS
   ========================================================= */
const handleV04Interactions = (data, geoData) => {

    let selectedState = null;
    let selectedMetric = "hospitalisations_excl_died";

    // Get available years from CSV
    const years = [...new Set(data.map(d => d.year))]
        .sort((a, b) => a - b);

    let selectedYear = d3.max(years);

    // Initialise year slider
    d3.select("#v04_year")
        .attr("min", d3.min(years))
        .attr("max", d3.max(years))
        .attr("step", 1)
        .property("value", selectedYear)
        .property("disabled", years.length === 1)
        .attr("aria-valuetext", selectedYear);

    d3.select("#v04_selected_year")
        .text(selectedYear);

    d3.select("#v04_year_start")
        .text(years[0]);

    d3.select("#v04_year_mid")
        .text(years[Math.floor((years.length - 1) / 2)]);

    d3.select("#v04_year_end")
        .text(years[years.length - 1]);

    d3.select("#v04_year_note")
        .text(years.length === 1
            ? "Available data: " + selectedYear
            : "Move the slider to update both charts."
        );

    // Update selected state
    const selectState = state => {

        selectedState = state;

        window.v04Selection = {
            state: selectedState,
            year: selectedYear
        };

        document.dispatchEvent(
            new CustomEvent("v04:selection", {
            detail: window.v04Selection
            })
        );

        d3.selectAll("#v04 .v04-selectable")
            .classed("is-selected", function() {
                return this.dataset.state === selectedState;
            })
            .attr("aria-pressed", function() {
                return this.dataset.state === selectedState;
            });

    // Draw selected state outline above other regions
    const mapSvg = d3.select("#v04_map svg");
        mapSvg.selectAll(".v04-selection-outline").remove();

    const selectedPath = mapSvg.select(
        ".v04-region.is-selected path.v04-map-shape"
    );

    if (selectedState !== null &&
        selectedState !== "ACT" &&
        !selectedPath.empty()) {

        mapSvg.insert("path", '.v04-region[data-state="ACT"]')
            .attr("class", "v04-selection-outline")
            .attr("d", selectedPath.attr("d"))
            .attr("aria-hidden", "true");
    }

        // Reset detail when no state is selected
        if (selectedState === null) {
            d3.select("#v04_detail")
                .text("Select a bar or a state on the map to explore its data.");
            return;
        }

        const row = data.find(d =>
            d.year === selectedYear &&
            d.state === selectedState
        );

        const name = stateNamesV04[selectedState];

        if (row) {

            d3.select("#v04_detail")
                .text(
                    name + " (" + selectedYear + ")" +
                    " — Hospitalisations: " +
                    (row.hospitalisations_excl_died === null
                        ? "No data"
                        : formatV04(row.hospitalisations_excl_died)) +
                    " | Bed days: " +
                    (row.bed_days === null
                        ? "No data"
                        : formatV04(row.bed_days))
                );
        } else {
            d3.select("#v04_detail")
                .text(name + " — No data available for this year.");
        }
    };

    // Update both visualisations
    const updateV04 = () => {

        const metric = metricsV04[selectedMetric];

        const filteredData = data.filter(d =>
            d.year === selectedYear
        );

        // Keep all eight jurisdictions
        const rows = Object.keys(stateNamesV04)
            .map(state => {

                const row = filteredData.find(d =>
                    d.state === state
                );

                return {
                    state: state,
                    value: row ? row[selectedMetric] : null
                };

            });

        // Fixed maximum across available years
        const maxValue = d3.scaleLinear()
            .domain([
                0,
                d3.max(data, d => d[selectedMetric]) || 1
            ])
            .nice(5)
            .domain()[1];

        // Classified sequential colour scale
        const colorScale = d3.scaleThreshold()
            .domain(metric.thresholds)
            .range(metric.colors);

        drawV04Map(geoData, rows, colorScale);

        drawV04Ranking(
            rows,
            selectedMetric,
            maxValue,
            colorScale
        );

        // Update chart title
        d3.select("#v04_rank_title")
            .text(metric.label + " by State");

        // Update colour legend
        d3.select("#v04_legend_title")
            .text(metric.label + " (count)");

        const legendData = metric.colors.map(color => {
            const [min, max] = colorScale.invertExtent(color);
            return {
                color: color,
                label: max === undefined
                    ? formatV04(min) + "+"
                    : formatV04(min ?? 0) + "–" + formatV04(max - 1)
            };
        });

        const legendItems = d3.select("#v04_colour_scale")
            .selectAll(".v04-legend-item")
            .data(legendData)
            .join("div")
            .attr("class", "v04-legend-item");

        legendItems.selectAll(".v04-legend-swatch")
            .data(d => [d])
            .join("span")
            .attr("class", "v04-legend-swatch")
            .style("background-color", d => d.color);

        legendItems.selectAll(".v04-legend-text")
            .data(d => [d])
            .join("span")
            .attr("class", "v04-legend-text")
            .text(d => d.label);


        // Enable linked selection
        d3.selectAll("#v04 .v04-selectable")
            .on("click", function() {

                selectState(this.dataset.state);

            })
            .on("keydown", function(event) {

                if (event.key === "Enter" ||
                    event.key === " ") {

                    event.preventDefault();

                    selectState(this.dataset.state);
                }
            });
        selectState(selectedState);
    };

    // Year selection
    d3.select("#v04_year")
    .on("input", function() {

        selectedYear = +this.value;

        d3.select("#v04_selected_year")
            .text(selectedYear);

        d3.select(this)
            .attr("aria-valuetext", selectedYear);

        updateV04();
    });

    // Metric selection
    d3.selectAll("#v04_metric_filters button")
        .on("click", function() {

            selectedMetric = this.dataset.metric;

            d3.selectAll("#v04_metric_filters button")
                .classed("active", function() {
                    return this.dataset.metric === selectedMetric;
                })
                .attr("aria-pressed", function() {
                    return this.dataset.metric === selectedMetric;
                });

            updateV04();
        });

    // Clear selection when clicking outside
    d3.select(document)
        .on("click.v04-clear", function(event) {

            if (!event.target.closest(
                "#v04 .v04-selectable, #v04_year, #v04_metric_filters, #v05"
            )) {
                selectState(null);
            }
        });

    // Responsive redraw
    let resizeTimer;

    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(updateV04, 150);
    });

    // Initial draw
    updateV04();
};