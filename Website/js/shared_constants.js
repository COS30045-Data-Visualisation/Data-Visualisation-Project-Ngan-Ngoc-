/*
 * AI Prompt Summary (ChatGPT):
 * - How can we organise shared colours, chart dimensions,
 *   scales and category orders?
 * - How can we maintain consistent visual encodings across charts?
 * - How can we define fixed colour thresholds for V04 and
 *   improve colour differentiation in V07?
 */

/* =========================================================
   SHARED COLOURS
   ========================================================= */
// Hospitalisation and bed-day measures
const hospitalisationColor = "#336d9e";
const bedDayColor = "#b17b2e";
const bedDayTextColor = "#79501c";

// Population groups - V06
const firstNationsColor = "#377e78";
const nonIndigenousColor = "#537fa8";
const nonIndigenousTextColor = "#3c678f";

// Remoteness categories - V07
const majorCitiesColor = "#336d9e";
const regionalColor = "#0A1C31";
const remoteColor = "#b17b2e";

// General chart colours
const textColor = "#24374d";
const backgroundColor = "#ffffff";
const gridColor = "#dce5ed";

/* =========================================================
   V01 - TWO ALIGNED LINE CHARTS
   ========================================================= */
// Chart dimensions
const marginV01 = {top: 36, right: 16, bottom: 43, left: 48};
const widthV01 = 1000;
const heightV01 = 270;

// Shared time scale
const xScaleV01 = d3.scaleLinear();

// Separate numerical scales
const yScaleCountV01 = d3.scaleLinear();
const yScaleBedsV01 = d3.scaleLinear();

/* =========================================================
   2. V02 - PAIRED HORIZONTAL BARS
   ========================================================= */
// Chart dimensions
const marginV02 = {top: 30, right: 70, bottom: 50, left: 140};
const widthV02 = 1000;
const heightV02 = 400;

// Scales
const xScaleV02 = d3.scaleLinear();
const yScaleV02 = d3.scaleBand();

// Period options for the year dropdown
const periodsV02 = ["All years","2011", "2012", "2013", "2014","2015", "2016", "2017", "2018","2019", "2020", "2021"];

// Road-user category order
const roadUserGroups = ["Car occupants","Motorcyclists","Pedal cyclists","Pedestrians","Other users"];

/* =========================================================
   3. V03 - ALIGNED BAR CHARTS
   ========================================================= */
// Chart dimensions
const marginV03 = {top: 20, right: 65, bottom: 50, left: 65};
const widthV03 = 480;
const heightV03 = 400;

// Separate numerical scales and a shared categorical scale
const xScaleCountV03 = d3.scaleLinear();
const xScaleRatioV03 = d3.scaleLinear();
const yScaleV03 = d3.scaleBand();

// Age-group order
const ageGroups = ["0-7","8-16","17-25","26-39","40-64","65-74","75+"];

// Period filter buttons
const filtersV03 = [
    { id: "All years", label: "All years", isActive: true },
    { id: "2018", label: "2018", isActive: false },
    { id: "2019", label: "2019", isActive: false },
    { id: "2020", label: "2020", isActive: false },
    { id: "2021", label: "2021", isActive: false }
];

/* =========================================================
   V04 - CHOROPLETH MAP AND RANKED BAR CHART
   ========================================================= */
// Match ABS state codes with CSV state abbreviations
const stateCodesV04 = {"1": "NSW","2": "VIC","3": "QLD","4": "SA","5": "WA","6": "TAS","7": "NT","8": "ACT"};

// Full state and territory names
const stateNamesV04 = {NSW: "New South Wales",VIC: "Victoria",QLD: "Queensland",SA: "South Australia",
                       WA: "Western Australia", TAS: "Tasmania",NT: "Northern Territory",ACT: "Australian Capital Territory"};

// Selected metrics and their colour schemes
const metricsV04 = {
    hospitalisations_excl_died: {label: "Hospitalisations", thresholds: [2000, 5000, 8000, 10000, 11000], 
        colors: ["#E3EDF5",
                 "#B3CCE2",
                 "#7EABD0",
                 "#336D9E",
                 "#214D78",
                 "#0A1C31"]},

    bed_days: {label: "Bed days", thresholds: [10000, 20000, 30000, 45000, 60000], 
        colors: ["#FBF0DC",
                 "#F0D3A3",
                 "#DDB576",
                 "#B17B2E",
                 "#865419",
                 "#53300A"]}
};

// Colour for missing data
const missingColorV04 = "#d5d9dd";

// Number formatting
const formatV04 = d3.format(",");

/* =========================================================
   V05 - ALIGNED HORIZONTAL BAR CHARTS
   ========================================================= */
// Chart dimensions
const marginV05 = {top: 8, right: 68, bottom: 44, left: 8};
const rowHeightV05 = 55;

// Separate numerical scales
const xScaleCountV05 = d3.scaleLinear();
const xScaleBedDaysV05 = d3.scaleLinear();

// Shared categorical scale
const yScaleV05 = d3.scaleBand();

// Breakdown categories and their display order
const breakdownsV05 = {
    road_user: {
        file: "V05_road_user.csv",
        label: "Road User",
        order: ["Car driver, passenger or unknown position","Motorcyclist","Pedal cyclist","Pedestrian",
            "Heavy transport driver, passenger or unknown position","Pick-up truck or van occupant","Bus occupant","Other or unknown"]
    },

    sex: {
        file: "V05_sex.csv",
        label: "Sex",
        order: ["Male","Female"]
    },

    age_group: {
        file: "V05_age_group.csv",
        label: "Age Group",
        order: ["0-7","8-16","17-25","26-39","40-64","65-74","75+"]
    },

    counterparty: {
        file: "V05_counterparty.csv",
        label: "Counterparty",
        order: ["Car, pick-up truck or van","Fixed or stationary object","Non-collision transport accident","Other"]
    }
};

// Short labels for long road-user categories
const shortLabelsV05 = {
    "Car driver, passenger or unknown position":
        "Car occupants",

    "Heavy transport driver, passenger or unknown position":
        "Heavy transport occupants"
};

/* =========================================================
   4. V06 - INDEXED LINE CHART
   ========================================================= */
// Chart dimensions
const marginV06 = {top: 30, right: 70, bottom: 50, left: 55};

const widthV06 = 1000;
const heightV06 = 400;

// Scales
const xScaleV06 = d3.scaleLinear();
const yScaleV06 = d3.scaleLinear();

// Index reference
const baselineYear = 2011;
const baselineIndex = 100;

/* =========================================================
   5. V07 - 100% STACKED HORIZONTAL BARS
   ========================================================= */
// Chart dimensions
const marginV07 = {
    top: 30,
    right: 50,
    bottom: 50,
    left: 180
};

const widthV07 = 1000;
const heightV07 = 260;

// Scales
const xScaleV07 = d3.scaleLinear();
const yScaleV07 = d3.scaleBand();

// Remoteness categories in the CSV file
const remotenessKeys = ["major_cities","regional","remote"];

// Map remoteness categories to their colours
const colorScaleV07 = d3.scaleOrdinal()
    .domain(remotenessKeys)
    .range([
        majorCitiesColor,
        regionalColor,
        remoteColor
    ]);

