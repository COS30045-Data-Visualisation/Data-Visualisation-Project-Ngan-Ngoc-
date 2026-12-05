/*
 * AI Prompt Summary (ChatGPT):
 * - How can we create period filter buttons for the age-group charts?
 * - How can we update both chart panels when a period is selected?
 * - How can we synchronise category highlighting across both panels?
 */

/* =========================================================
   V03 - PERIOD FILTER BUTTONS
   ========================================================= */
const populateV03Filters = (data) => {

    // Create period filter buttons
    const buttons = d3.select("#v03_filters")
        .selectAll(".filter")
        .data(filtersV03)
        .join("button")
        .attr("type", "button")
        .attr("class", d => `filter ${d.isActive ? "active" : ""}`)
        .attr("aria-pressed", d => d.isActive)
        .text(d => d.id === "All years"
            ? "All years (2018–2021)"
            : d.label
        );

    // Add click event listeners
    buttons.on("click", (e, d) => {
        console.log("V03 selected period:", d.id);

        // Update the active state of the filter buttons
        filtersV03.forEach(filter => {
            filter.isActive = filter.id === d.id;
        });

        // Update button appearance and accessibility state
        buttons
            .classed("active", filter => filter.isActive)
            .attr("aria-pressed", filter => filter.isActive);

        // Update both panels with animation
        updateV03(data, d.id);
    });
};

/* =========================================================
   V03 - LINKED AGE-GROUP HIGHLIGHTING
   ========================================================= */
const handleV03Interactions = () => {

    // Select age-group rows from both panels
    const rows = d3.select("#v03")
        .selectAll(".age-group-row");

    const detail = d3.select("#v03_detail");

    let hoveredGroup = null;
    let focusedGroup = null;
    let selectedGroup = null;

    // Update both panels and the detail strip
    const updateHighlight = () => {

        const activeGroup =
            hoveredGroup || focusedGroup || selectedGroup;

        rows.classed("is-muted", d =>
            activeGroup !== null &&
            d.age_group !== activeGroup
        );

        rows.classed("is-focused", d =>
            d.age_group === activeGroup
        );

        rows.attr("aria-pressed", d =>
            d.age_group === selectedGroup
        );

        // Find the selected age-group data
        const activeData = rows.data().find(d =>
            d.age_group === activeGroup
        );

        if (activeData) {

            detail.text(
                `Age ${activeData.age_group} — ` +
                `Hospitalisations: ` +
                `${d3.format(",d")(activeData.hospitalisations)} | ` +
                `Bed days per hospitalisation: ` +
                `${activeData.bed_days_per_hospitalisation.toFixed(2)}`
            );
        } else {

            detail.text(
                "Hover, tap or use Tab to compare an age group across both panels."
            );
        }
    };

    // Enable keyboard access
    rows.attr("tabindex", 0)
        .attr("role", "button")
        .attr("aria-label", d =>
            `Age ${d.age_group}: ` +
            `${d3.format(",d")(d.hospitalisations)} hospitalisations, ` +
            `${d.bed_days_per_hospitalisation.toFixed(2)} bed days per hospitalisation`
        )

        // Highlight the same age group in both panels
        .on("mouseenter", (e, d) => {

            hoveredGroup = d.age_group;
            updateHighlight();
        })

        .on("mouseleave", () => {

            hoveredGroup = null;
            updateHighlight();
        })

        // Keyboard focus
        .on("focus", (e, d) => {

            focusedGroup = d.age_group;
            updateHighlight();
        })

        .on("blur", () => {

            focusedGroup = null;
            updateHighlight();
        })

        // Click or touch selection
        .on("click", (e, d) => {

            selectedGroup =
                selectedGroup === d.age_group
                ? null
                : d.age_group;

            updateHighlight();
        })

        // Keyboard selection and reset
        .on("keydown", (e, d) => {
            if (e.key === "Enter" || e.key === " ") {

                e.preventDefault();

                selectedGroup =
                    selectedGroup === d.age_group
                    ? null
                    : d.age_group;

                updateHighlight();
            }

            if (e.key === "Escape") {

                hoveredGroup = null;
                focusedGroup = null;
                selectedGroup = null;

                updateHighlight();
            }
        });

    // Clear selection when clicking outside an age-group row
    d3.select(document).on("click.v03", (e) => {
        if (!e.target.closest("#v03 .age-group-row")) {

            hoveredGroup = null;
            focusedGroup = null;
            selectedGroup = null;

            const activeElement = document.activeElement;

            if (activeElement &&
                activeElement.closest("#v03 .age-group-row")) {

                activeElement.blur();
            }
            updateHighlight();
        }
    });

    // Set the initial interaction state
    updateHighlight();
};