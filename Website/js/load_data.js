/*
 * AI Prompt Summary (ChatGPT):
 * - How can we troubleshoot incorrect file paths and loading errors?
 * - How can we initialise and redraw charts while preserving
 *   the selected filters?
 */

/* =========================================================
   V01 - NATIONAL HOSPITALISATION DATA
   ========================================================= */
d3.csv("data/V01_national.csv", d => ({
    year: +d.year,
    total_hospitalisations: +d.total_hospitalisations,
    total_bed_days: +d.total_bed_days
}))
.then(data => {

    console.log("V01 - Number of rows:", data.length);
    console.table(data);

    // Draw both line charts
    drawV01(data);

    // Enable the shared year slider
    handleV01Interactions(data);

    // Redraw the charts when the window is resized
    let resizeTimer;

    window.addEventListener("resize", () => {

        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            drawV01(data);

        }, 150);
    });
})
.catch(error => {
    console.error("Error loading V01 CSV:", error);
});

/* =========================================================
   V02 - ROAD USER DATA
   ========================================================= */
d3.csv("data/V02_road_user.csv", d => ({
    period: d.period,
    road_user_group: d.road_user_group,
    bed_days_group: +d.bed_days_group,
    hospitalisations: +d.hospitalisations,
    total_hospitalisations: +d.total_hospitalisations,
    total_bed_days: +d.total_bed_days,
    hospitalisation_share_pct: +d.hospitalisation_share_pct,
    bed_day_share_pct: +d.bed_day_share_pct,
    road_user_order: +d.road_user_order
}))
.then(data => {
    console.log("V02 - Number of rows:", data.length);
    console.table(data);

    // Create the year dropdown
    populateV02Filter(data);

    // Draw V02 using the full period by default
    drawV02(data);

    // Redraw after the user finishes resizing the window
    let resizeTimer;

    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            // Keep the current selected period
            const selectedPeriod = d3.select("#v02_filter")
                .property("value");

            drawV02(data, selectedPeriod);
        }, 150);
    });
})
.catch(error => {
    console.error("Error loading V02 CSV:", error);
});


/* =========================================================
   V03 - AGE GROUP DATA
   ========================================================= */
d3.csv("data/V03_age_group.csv", d => ({
    period: d.period,
    age_group: d.age_group,
    hospitalisations: +d.hospitalisations,
    bed_days_group: +d.bed_days_group,
    bed_days_per_hospitalisation: +d.bed_days_per_hospitalisation
}))
.then(data => {
    console.log("V03 - Number of rows:", data.length);
    console.table(data);

    // Create the period filter buttons
    populateV03Filters(data);

    // Draw both panels using the full period by default
    drawV03(data);

    // Redraw both panels when the window is resized
    let resizeTimer;

    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            // Keep the current selected period
            const selectedFilter = filtersV03.find(filter =>
                filter.isActive
            );
            drawV03(data, selectedFilter.id);
        }, 150);
    });
})

/* =========================================================
   V06 - HOSPITALISATION TREND DATA
   ========================================================= */
d3.csv("data/V06_hospitalisation_trend.csv", d => ({
    year: +d.year,
    first_nations: +d.first_nations,
    non_indigenous: +d.non_indigenous,
    first_nations_count: +d.first_nations_count,
    non_indigenous_count: +d.non_indigenous_count
}))
.then(data => {
    console.log("V06 - Number of rows:", data.length);
    console.table(data);

    // Draw the indexed line chart
    drawV06(data);

    // Redraw the chart when the window is resized
    let resizeTimer;

    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            drawV06(data);
        }, 150);
    });
})

/* =========================================================
   V04 - STATE AND TERRITORY DATA
   ========================================================= */
Promise.all([
    d3.csv("data/V04_state.csv", d => ({

        year: +d.year,
        state: d.state.trim().toUpperCase(),
        hospitalisations_excl_died:
            d.hospitalisations_excl_died.trim() === ""
                ? null
                : +d.hospitalisations_excl_died,

        bed_days:
            d.bed_days.trim() === ""
                ? null
                : +d.bed_days
    })),
    d3.json("data/australia_states.geojson")
])

.then(([data, geoData]) => {
    console.log("V04 - Number of rows:", data.length);
    console.table(data);
    console.log(
        "V04 - Geographic features:",
        geoData.features.length
    );

    const preparedMap = prepareV04Map(geoData);
    handleV04Interactions(data, preparedMap);
})

.catch(error => {

    console.error("Error loading V04:", error);
    d3.select("#v04_detail")
        .text("Unable to load state comparison data.");
});

/* =========================================================
   V07 - REMOTENESS DATA
   ========================================================= */
d3.csv("data/V07_remoteness_categories.csv", d => ({
    first_nations_status: d.first_nations_status,
    major_cities: +d.major_cities,
    regional: +d.regional,
    remote: +d.remote,
    major_cities_count: +d.major_cities_count,
    regional_count: +d.regional_count,
    remote_count: +d.remote_count
}))
.then(data => {

    console.log("V07 - Number of rows:", data.length);
    console.table(data);

    // Draw the 100% stacked horizontal bar chart
    drawV07(data);

    // Redraw the chart when the window is resized
    let resizeTimer;

    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            drawV07(data);
        }, 150);
    });
})
.catch(error => {
    console.error("Error loading V07 CSV:", error);
});

/* =========================================================
   V05 - STATE BREAKDOWN DATA
   ========================================================= */
// Convert valid values into numbers
const parseV05Value = value => {

    if (value == null || value.trim() === "") {
        return null;
    }

    const number = Number(value);

    return Number.isFinite(number) && number >= 0
        ? number
        : null;
};

// Load a breakdown CSV
const loadV05Data = category => {

    return d3.csv(
        "data/" + breakdownsV05[category].file,
        d => ({
            year: +d.year,
            state: d.state.trim().toUpperCase(),
            category: d[category].trim(),

            hospitalisations_excl_died:
                parseV05Value(d.hospitalisations_excl_died),

            bed_days:
                parseV05Value(d.bed_days)
        })
    );
};

// Store all V05 datasets
let dataV05 = {};

Promise.all([
    loadV05Data("road_user"),
    loadV05Data("sex"),
    loadV05Data("age_group"),
    loadV05Data("counterparty")
])
.then(([roadUser, sex, ageGroup, counterparty]) => {

    dataV05 = {
        road_user: roadUser,
        sex: sex,
        age_group: ageGroup,
        counterparty: counterparty
    };

    console.log("V05 - Road User:", roadUser.length);
    console.log("V05 - Sex:", sex.length);
    console.log("V05 - Age Group:", ageGroup.length);
    console.log("V05 - Counterparty:", counterparty.length);

    console.table(dataV05.road_user);
    handleV05Interactions();

})
.catch(error => {
    console.error("Error loading V05 CSV files:", error);
});