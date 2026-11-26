/* =========================================================
   1. SHARED COLOURS
   ========================================================= */

// Hospitalisation and bed-day measures
const hospitalisationColor = "#336d9e";
const bedDayColor = "#b17b2e";
const bedDayTextColor = "#79501c";

// Population groups - V06
const firstNationsColor = "#377e78";
const nonIndigenousColor = "#537fa8";

// Remoteness categories - V07
const majorCitiesColor = "#336d9e";
const regionalColor = "#3b827b";
const remoteColor = "#b17b2e";

// General chart colours
const textColor = "#24374d";
const backgroundColor = "#ffffff";
const gridColor = "#dce5ed";


/* =========================================================
   2. V02 - PAIRED HORIZONTAL BARS
   ========================================================= */

// Chart dimensions
const marginV02 = {
    top: 30,
    right: 70,
    bottom: 50,
    left: 140
};

const widthV02 = 1000;
const heightV02 = 400;

// Scales
const xScaleV02 = d3.scaleLinear();
const yScaleV02 = d3.scaleBand();

// Period options for the year dropdown
const periodsV02 = [
    "All years",
    "2011", "2012", "2013", "2014",
    "2015", "2016", "2017", "2018",
    "2019", "2020", "2021"
];

// Road-user category order
const roadUserGroups = [
    "Car occupants",
    "Motorcyclists",
    "Pedal cyclists",
    "Pedestrians",
    "Other users"
];


/* =========================================================
   3. V03 - ALIGNED BAR CHARTS
   ========================================================= */

// Chart dimensions
const marginV03 = {
    top: 20,
    right: 65,
    bottom: 50,
    left: 65
};

const widthV03 = 480;
const heightV03 = 400;

// Separate numerical scales and a shared categorical scale
const xScaleCountV03 = d3.scaleLinear();
const xScaleRatioV03 = d3.scaleLinear();
const yScaleV03 = d3.scaleBand();

// Age-group order
const ageGroups = [
    "0-7",
    "8-16",
    "17-25",
    "26-39",
    "40-64",
    "65-74",
    "75+"
];

// Period filter buttons
const filtersV03 = [
    { id: "All years", label: "All years", isActive: true },
    { id: "2018", label: "2018", isActive: false },
    { id: "2019", label: "2019", isActive: false },
    { id: "2020", label: "2020", isActive: false },
    { id: "2021", label: "2021", isActive: false }
];


/* =========================================================
   4. V06 - INDEXED LINE CHART
   ========================================================= */

// Chart dimensions
const marginV06 = {
    top: 30,
    right: 70,
    bottom: 50,
    left: 55
};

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
const remotenessKeys = [
    "major_cities",
    "regional",
    "remote"
];

// Map remoteness categories to their colours
const colorScaleV07 = d3.scaleOrdinal()
    .domain(remotenessKeys)
    .range([
        majorCitiesColor,
        regionalColor,
        remoteColor
    ]);