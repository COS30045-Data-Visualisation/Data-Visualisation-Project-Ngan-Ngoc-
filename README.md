# Beyond the Crash

**The Human and Healthcare Burden of Road Injuries in Australia**

A data visualisation project developed for COS30045 – Data Visualisation.

## Project Overview

Beyond the Crash is an interactive website that explores road crash hospitalisations and their associated healthcare burden in Australia. The project brings together national, state and territory, and First Nations hospitalised injury data to help the general public understand patterns that go beyond hospitalisation counts alone.

## Website Features

The website presents seven interactive visualisations across four chapters:

| Chapter | Visualisations |
| --- | --- |
| 01 – The Scale of Road Trauma | V01: Aligned line charts of annual hospitalisations and hospital bed days. |
| 02 – Who Bears the Burden? | V02: Paired bars comparing road-user shares of hospitalisations and bed days. V03: Aligned bar charts comparing age groups by hospitalisations and bed-day ratio. |
| 03 – A Closer Look at Your State | V04: Linked choropleth map and bar chart for comparing states and territories. V05: Detailed breakdowns by road user, sex, age group and counterparty. |
| 04 – Different Communities, Different Experiences | V06: Indexed hospitalisation trends for First Nations peoples and non-Indigenous Australians. V07: 100% stacked bars comparing residential remoteness distributions. |

Users can explore the data through year filters, metric toggles, linked selections, breakdown tabs and interactive tooltips. Consistent colours, direct labels, annotations and methodological notes support interpretation.

## Technologies Used

- **HTML5 and CSS3** – Website structure, layout and styling.
- **JavaScript and D3.js (v7)** – Data visualisations and interactive features.
- **KNIME Analytics Platform** – Data cleaning, transformation, aggregation and validation.
- **Git and GitHub** – Version control and team collaboration.

## Data Source

The project uses the [Hospitalised Injury datasets](https://www.bitre.gov.au/resource/road-safety/hospitalised-injury) published by the Bureau of Infrastructure and Transport Research Economics (BITRE), covering national, state and territory, and First Nations data for 2011–2021.

The age-group visualisation (V03) uses the 2018–2021 period to support more consistent comparisons following changes in hospital admission criteria.

Recorded hospitalisations and bed days are not population-adjusted injury rates. The website provides contextual notes about data limitations and changes in reporting methods.

Geographical boundaries used in V04 are sourced from the [Australian Bureau of Statistics (ASGS 2021)](https://geo.abs.gov.au/arcgis/rest/services/ASGS2021/STE/FeatureServer/1).

## Live Website

[View Beyond the Crash on Mercury](http://mercury.swin.edu.au/cos30045/s106390804/beyond-the-crash/index.html)

## Repository Structure

- `Data/` – Project datasets.
- `Documentation/` – Project documentation.
- `Evidence/` – Supporting project evidence.
- `KNIME/` – Data processing workflows.
- `Website/` – Website source code and visualisations.

## Team Members

- Trần Bảo Ngọc
- Tống Mỹ Thanh Ngân

**Unit:** COS30045 – Data Visualisation  
**Semester:** Semester 3, 2026