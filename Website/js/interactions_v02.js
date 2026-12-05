/*
 * AI Prompt Summary (ChatGPT):
 * - How can we filter road-user data by the selected period?
 * - How can we highlight the corresponding bars for a selected
 *   road-user category?
 * - How can we support mouse, keyboard and touch interactions?
 */

/* =========================================================
   V02 - YEAR DROPDOWN FILTER
   ========================================================= */
const populateV02Filter = (data) => {

    // Select the dropdown element
    const dropdown = d3.select("#v02_filter");

    // Create dropdown options
    dropdown.selectAll("option")
        .data(periodsV02)
        .join("option")
        .attr("value", d => d)
        .text(d => d === "All years"
            ? "All years (2011–2021)"
            : d
        );

    // Set the default selected period
    dropdown.property("value", "All years");

    // Update the chart when the selected period changes
    dropdown.on("change", (e) => {
        const selectedPeriod = e.target.value;
        console.log("V02 selected period:", selectedPeriod);

        // drawV02(data, selectedPeriod);
        updateV02(data, selectedPeriod);
    });
};

/* =========================================================
   V02 - LINKED ROAD-USER HIGHLIGHTING
   ========================================================= */
const handleV02Interactions = () => {

    const rows = d3.select("#v02_chart")
        .selectAll(".road-user-row");

    const detail = d3.select("#v02_detail");

    // Store the current interaction states
    let hoveredGroup = null;
    let focusedGroup = null;
    let selectedGroup = null;

    // Update highlighting and the interactive detail strip
    const updateHighlight = () => {

        const activeGroup =
            hoveredGroup || focusedGroup || selectedGroup;

        rows.classed("is-muted", d =>
            activeGroup !== null &&
            d.road_user_group !== activeGroup
        );

        rows.classed("is-focused", d =>
            d.road_user_group === activeGroup
        );

        rows.attr("aria-pressed", d =>
            d.road_user_group === selectedGroup
        );

        // Find the data for the active road-user group
        const activeData = rows.data().find(d =>
            d.road_user_group === activeGroup
        );

        if (activeData) {

            detail.text(
                `${activeData.road_user_group} — ` +
                `Hospitalisations: ` +
                `${activeData.hospitalisation_share_pct.toFixed(1)}% ` +
                `(${d3.format(",d")(activeData.hospitalisations)}) | ` +
                `Bed days: ` +
                `${activeData.bed_day_share_pct.toFixed(1)}% ` +
                `(${d3.format(",d")(activeData.bed_days_group)})`
            );

        } else {

            detail.text(
                "Hover, tap or use Tab to explore a road-user group."
            );
        }
    };

    // Make each row accessible by keyboard
    rows.attr("tabindex", 0)
        .attr("role", "button")
        .attr("aria-label", d =>
            `${d.road_user_group}: ` +
            `${d.hospitalisation_share_pct.toFixed(1)}% hospitalisations, ` +
            `${d.bed_day_share_pct.toFixed(1)}% bed days`
        )

        // Highlight a row when the mouse enters
        .on("mouseenter", (e, d) => {

            hoveredGroup = d.road_user_group;
            updateHighlight();
        })

        // Remove the temporary hover highlight
        .on("mouseleave", () => {

            hoveredGroup = null;
            updateHighlight();
        })

        // Support keyboard focus
        .on("focus", (e, d) => {

            focusedGroup = d.road_user_group;
            updateHighlight();
        })

        // Remove highlighting when keyboard focus leaves
        .on("blur", () => {

            focusedGroup = null;
            updateHighlight();
        })

        // Support click and touch selection
        .on("click", (e, d) => {

            selectedGroup =
                selectedGroup === d.road_user_group
                ? null
                : d.road_user_group;

            updateHighlight();
        })

        // Support Enter, Space and Escape keys
        .on("keydown", (e, d) => {

            if (e.key === "Enter" || e.key === " ") {

                e.preventDefault();
                selectedGroup =
                    selectedGroup === d.road_user_group
                    ? null
                    : d.road_user_group;

                updateHighlight();
            }

            if (e.key === "Escape") {

                hoveredGroup = null;
                focusedGroup = null;
                selectedGroup = null;

                updateHighlight();
            }
        });

    // Clear the selection when clicking outside a road-user row
    d3.select(document).on("click.v02", (e) => {

        if (!e.target.closest("#v02_chart .road-user-row")) {

            hoveredGroup = null;
            focusedGroup = null;
            selectedGroup = null;

            const activeElement = document.activeElement;

            if (activeElement.closest("#v02_chart .road-user-row")) {
                activeElement.blur();
            }

            updateHighlight();
        }
    });

    // Set the initial interaction state
    updateHighlight();
};
