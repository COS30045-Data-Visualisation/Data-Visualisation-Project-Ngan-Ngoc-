/* =========================================================
   V05 - INTERACTIONS
   ========================================================= */
let selectedBreakdownV05 = "road_user";
let selectedStateV05 = null;
let selectedYearV05 = null;

const handleV05Interactions = () => {

    const buttons = d3.selectAll("#v05_filters button");

    // Category selection
    buttons.on("click", function() {

        selectedBreakdownV05 = this.dataset.breakdown;

        buttons
            .classed("active", function() {
                return this.dataset.breakdown === selectedBreakdownV05;
            })
            .attr("aria-pressed", function() {
                return this.dataset.breakdown === selectedBreakdownV05;
            });

        drawV05(
            selectedBreakdownV05,
            selectedStateV05,
            selectedYearV05
        );
    });

    // Update the selected state and year from V04
    const updateV05Selection = selection => {

        selectedStateV05 = selection.state;
        selectedYearV05 = selection.year;

        drawV05(
            selectedBreakdownV05,
            selectedStateV05,
            selectedYearV05
        );
    };

    document.addEventListener("v04:selection", event => {

        if (event.detail.state === selectedStateV05 &&
            event.detail.year === selectedYearV05) {
            return;
        }

        updateV05Selection(event.detail);
    });

    // Initial selection
    updateV05Selection(window.v04Selection || {
        state: null,
        year: null
    });
};