# Gold Price Historical Dashboard (1996 - 2026)

An interactive, premium single-page dataset dashboard analyzing Gold Spot and Futures price history over the past 30 years.

## Features

- **Interactive Charts**: Responsive charts for daily gold futures (from 2000) and monthly macro trends (from 1996) using **ApexCharts.js**. Includes support for timeframe zoom (1M, 6M, 1Y, 5Y, 10Y, 30Y, All) and interactive zoom/panning.
- **Key Performance Indicators (KPIs)**: Live price tracking, 30-Year Absolute Return, 30-Year Compound Annual Growth Rate (CAGR), All-Time High (ATH) recording, and 1-Year trailing returns.
- **Seasonality Return Matrix**: A conditional monthly returns heatmap (Year vs. Month) illustrating seasonality and historical monthly performance since 1996.
- **Seasonality Analysis**: Aggregated monthly performance charts showing which months are historically the most bullish (e.g., gold standard seasonality peaks) and bearish.
- **Macroeconomic Timeline & Event Spotlights**: Displays major economic crises (e.g., 1997 Asian crisis, 2000 Dot-com crash, 9/11 attacks, 2008 Lehman collapse, 2011 Debt crisis, 2020 COVID outbreak, 2022 Inflation shocks, 2024-2026 central bank de-dollarization rally) and their direct impact on gold prices.
- **Data Explorer Grid**: A paginated, searchable, and sortable historical pricing grid supporting custom date-range queries.
- **Clean Data Exporter**: Quick utility to download filtered daily or monthly datasets directly as a CSV file.
- **Modern Glassmorphic Dark UI**: Highly polished, glowing dashboard assets supporting a native Dark / Light mode toggle.

## Tech Stack

- **Core**: HTML5, Vanilla JavaScript (ES6+), Vanilla CSS3.
- **Data Visualizations**: ApexCharts.js.
- **Icons**: Lucide Icons.
- **Data Preparation**: Python (Pandas).

## Running the Project Locally

To launch the dashboard on your machine, follow these steps:

### Prerequisites
Make sure you have **Node.js** and **Python** installed.

### Setup and Start

1. Open a terminal inside the project directory:
   ```bash
   cd gold-price-dashboard
   ```
2. Run the Python data fetching script (optional, as datasets are pre-fetched):
   ```bash
   python scripts/fetch_data.py
   ```
3. Start the local server:
   ```bash
   npm run dev
   ```
4. Open your web browser and navigate to:
   [http://localhost:3000](http://localhost:3000)
