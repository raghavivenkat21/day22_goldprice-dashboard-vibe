/* ==========================================================================
   GOLD PRICE DASHBOARD CORE APPLICATION LOGIC
   ========================================================================== */

// --- GLOBAL VARIABLES & STATE ---
let dailyData = [];
let monthlyData = [];
let currentDataset = 'daily'; // 'daily' or 'monthly'
let mainChart = null;
let subChart = null;
let activeTimeframe = '30Y'; // Default timeframe selection

// Macroeconomic Events Definition
const macroEvents = [
    {
        id: 'ev-asian-crisis',
        date: '1997-07-02',
        title: 'Asian Financial Crisis',
        badge: 'Drop',
        badgeClass: 'neg',
        goldPrice: '$324.50',
        change: '-16.2%',
        desc: 'Following the collapse of the Thai Baht, a financial crisis swept East Asia. Central banks sold gold reserves to raise liquidity and defend their currencies, driving gold prices down to historical lows (~$280/oz).',
        dmaRange: '1997-06-01 to 1998-12-31'
    },
    {
        id: 'ev-dotcom-bubble',
        date: '2000-03-10',
        title: 'Dot-Com Bubble Burst',
        badge: 'Rally',
        badgeClass: 'pos',
        goldPrice: '$290.00',
        change: '+14.8%',
        desc: 'The NASDAQ peaked and crashed, wiping out trillions in stock market value. Investors fled speculative equities, marking the beginning of a multi-year secular bull market for gold as a hedge against equity volatility.',
        dmaRange: '2000-01-01 to 2001-12-31'
    },
    {
        id: 'ev-911-attacks',
        date: '2001-09-11',
        title: 'September 11 Attacks',
        badge: 'Spike',
        badgeClass: 'pos',
        goldPrice: '$287.00',
        change: '+6.1%',
        desc: 'The terrorist attacks in the United States triggered geopolitical panic. Gold prices spiked instantly as trading resumed, cementing its role as the ultimate crisis hedge in times of physical threat and war.',
        dmaRange: '2001-08-01 to 2001-11-30'
    },
    {
        id: 'ev-gfc-lehman',
        date: '2008-09-15',
        title: 'Lehman Brothers Collapse',
        badge: 'Rally',
        badgeClass: 'pos',
        goldPrice: '$787.00',
        change: '+35.6%',
        desc: 'The global financial system faced collapse after Lehman Brothers went bankrupt. After an initial liquidity squeeze, gold rallied dramatically as central banks initiated zero-rate policies and Quantitative Easing (QE).',
        dmaRange: '2008-08-01 to 2009-12-31'
    },
    {
        id: 'ev-euro-crisis',
        date: '2011-09-05',
        title: 'Eurozone Crisis & US Downgrade',
        badge: 'ATH Peak',
        badgeClass: 'pos',
        goldPrice: '$1,900.20',
        change: '+80.3%',
        desc: 'Fears of European sovereign defaults and the historic downgrade of US sovereign credit by S&P drove massive capital inflows into gold, pushing prices to a major historical peak of $1,900/oz.',
        dmaRange: '2010-06-01 to 2012-06-31'
    },
    {
        id: 'ev-bear-market',
        date: '2013-04-12',
        title: 'Gold Crash & Taper Tantrum',
        badge: 'Crash',
        badgeClass: 'neg',
        goldPrice: '$1,560.00',
        change: '-28.4%',
        desc: 'The Federal Reserve hinted at tapering its quantitative easing program. Rising real yields sparked a massive sell-off, causing gold to drop 15% in two trading days and entering a multi-year consolidation phase.',
        dmaRange: '2013-03-01 to 2014-12-31'
    },
    {
        id: 'ev-covid-pandemic',
        date: '2020-03-11',
        title: 'COVID-19 Pandemic Outbreak',
        badge: 'Rally',
        badgeClass: 'pos',
        goldPrice: '$1,650.00',
        change: '+25.8%',
        desc: 'Global lockdowns shut down economic activity. Central banks pumped trillions of dollars in liquidity to avert collapse, pushing gold past its previous 2011 peak to hit $2,075/oz in August 2020.',
        dmaRange: '2020-02-01 to 2020-10-31'
    },
    {
        id: 'ev-inflation-war',
        date: '2022-02-24',
        title: 'Ukraine Invasion & Surging Inflation',
        badge: 'Spike',
        badgeClass: 'pos',
        goldPrice: '$1,908.00',
        change: '+9.3%',
        desc: 'Russia invaded Ukraine, creating energy shocks and driving global inflation to 40-year highs. Central banks began aggressive rate hike cycles, capping golds upside but validating it as a safe asset.',
        dmaRange: '2022-01-01 to 2022-06-30'
    },
    {
        id: 'ev-secular-rally',
        date: '2024-03-01',
        title: 'Monumental Gold Secular Rally',
        badge: 'Super Rally',
        badgeClass: 'pos',
        goldPrice: '$2,080.00',
        change: '+109.8%',
        desc: 'Driven by massive central bank purchases (particularly China seeking de-dollarization), persistent global inflation, and fiscal deficit worries, gold broke out of its multi-year $2,000 ceiling to surge above $4,500/oz.',
        dmaRange: '2024-01-01 to 2026-06-15'
    }
];

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Lucide Icons
    lucide.createIcons();
    
    // Set default date picker values (past 30 years)
    const todayStr = '2026-06-15';
    const thirtyYearsAgoStr = '1996-06-15';
    document.getElementById('filter-end-date').value = todayStr;
    document.getElementById('filter-start-date').value = thirtyYearsAgoStr;
    
    // Set maximum limits on date pickers
    document.getElementById('filter-start-date').max = todayStr;
    document.getElementById('filter-end-date').max = todayStr;
    
    // Bind Event Listeners
    setupEventListeners();
    
    // Load Data
    await loadDashboardData();
});

// --- DATA INGESTION ---
async function loadDashboardData() {
    showLoaders(true);
    
    try {
        // Fetch datasets
        const [dailyRes, monthlyRes] = await Promise.all([
            fetch('data/gold_daily.json').then(r => r.json()),
            fetch('data/gold_monthly.json').then(r => r.json())
        ]);
        
        dailyData = dailyRes;
        monthlyData = monthlyRes;
        
        // Populate dashboard components
        calculateKPIs();
        renderMainPriceChart();
        renderSubChart();
        renderMonthlyHeatmap();
        renderSeasonalityAnalysis();
        renderEventsTimeline();
        renderExplorerTable();
        
        showLoaders(false);
    } catch (error) {
        console.error("Error loading dashboard data:", error);
        document.getElementById('data-status').innerText = "Error loading dataset";
        document.getElementById('data-status').parentElement.classList.remove('data-badge');
        document.getElementById('data-status').parentElement.style.backgroundColor = "rgba(239, 68, 68, 0.1)";
        document.getElementById('data-status').parentElement.style.color = "var(--accent-red)";
    }
}

function showLoaders(show) {
    const mainLoader = document.getElementById('main-chart-loader');
    const subLoader = document.getElementById('sub-chart-loader');
    
    if (mainLoader) mainLoader.style.opacity = show ? '1' : '0';
    if (subLoader) subLoader.style.opacity = show ? '1' : '0';
    
    // Disable elements after opacity transition
    setTimeout(() => {
        if (mainLoader) mainLoader.style.display = show ? 'flex' : 'none';
        if (subLoader) subLoader.style.display = show ? 'flex' : 'none';
    }, show ? 0 : 300);
}

// --- KEY PERFORMANCE INDICATORS ---
function calculateKPIs() {
    if (dailyData.length === 0 || monthlyData.length === 0) return;
    
    // 1. Current Spot Price (latest from daily data)
    const latestDaily = dailyData[dailyData.length - 1];
    const prevDaily = dailyData[dailyData.length - 2];
    const latestPrice = latestDaily.close;
    const dailyDiff = latestPrice - prevDaily.close;
    const dailyPct = (dailyDiff / prevDaily.close) * 100;
    
    document.getElementById('val-spot-price').innerText = `$${latestPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
    
    const spotBadge = document.getElementById('val-spot-change');
    spotBadge.innerText = `${dailyDiff >= 0 ? '+' : ''}${dailyPct.toFixed(2)}%`;
    spotBadge.className = `kpi-badge ${dailyDiff >= 0 ? 'positive' : 'negative'}`;
    spotBadge.innerHTML = `<i data-lucide="${dailyDiff >= 0 ? 'arrow-up-right' : 'arrow-down-right'}"></i> ${spotBadge.innerText}`;
    
    // 2. 30-Year Performance (using monthly data for June 1996 target)
    // 30 years ago from June 2026 is June 1996. Let's find June 1996 price.
    const start30YRecord = monthlyData.find(d => d.date === '1996-06') || monthlyData.find(d => d.date.startsWith('1996'));
    const startPrice30Y = start30YRecord ? start30YRecord.price : 385.27; // Fallback
    
    const growth30Y = ((latestPrice - startPrice30Y) / startPrice30Y) * 100;
    document.getElementById('val-total-return').innerText = `+${growth30Y.toFixed(0)}%`;
    document.getElementById('val-growth-dates').innerText = `Since ${start30YRecord ? formatMonthYear(start30YRecord.date) : 'June 1996'} ($${startPrice30Y.toFixed(2)})`;
    
    // 3. 30-Year CAGR
    // Formula: (latestPrice / startPrice) ^ (1/30) - 1
    const cagr = (Math.pow((latestPrice / startPrice30Y), 1/30) - 1) * 100;
    document.getElementById('val-cagr').innerText = `${cagr.toFixed(2)}%`;
    
    // 4. All-Time High in the 30-year window (since 1996)
    // We check the daily data which covers 2000-2026 (highest price is in this range anyway)
    let athPrice = 0;
    let athDate = '';
    
    dailyData.forEach(d => {
        if (d.high && d.high > athPrice) {
            athPrice = d.high;
            athDate = d.date;
        }
    });
    
    if (athPrice === 0) {
        // Fallback to close prices in monthly data if daily failed
        monthlyData.forEach(d => {
            if (d.price > athPrice) {
                athPrice = d.price;
                athDate = d.date + '-01';
            }
        });
    }
    
    document.getElementById('val-ath-price').innerText = `$${athPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
    document.getElementById('val-ath-date').innerText = `Recorded ${formatDate(athDate)}`;
    
    // 5. 1-Year Return (Trailing 12 Months)
    // Find daily record exactly 1 year ago (approx. June 15, 2025)
    const oneYearAgoTargetDate = '2025-06-15';
    let record1YrAgo = dailyData.find(d => d.date >= oneYearAgoTargetDate);
    if (!record1YrAgo) record1YrAgo = dailyData[dailyData.length - 252]; // Fallback to ~252 trading days ago
    
    const price1YrAgo = record1YrAgo.close;
    const diff1Yr = latestPrice - price1YrAgo;
    const pct1Yr = (diff1Yr / price1YrAgo) * 100;
    
    document.getElementById('val-1yr-return').innerText = `${diff1Yr >= 0 ? '+' : ''}${pct1Yr.toFixed(1)}%`;
    
    const ytdBadge = document.getElementById('val-1yr-change');
    ytdBadge.innerText = `$${diff1Yr.toFixed(2)} net`;
    ytdBadge.className = `kpi-badge ${diff1Yr >= 0 ? 'positive' : 'negative'}`;
    
    lucide.createIcons(); // Refresh icons inside populated components
}

// --- EVENT LISTENERS & SWITCHERS ---
function setupEventListeners() {
    // Sidebar Section Swaps
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('page-title');
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(i => i.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            item.classList.add('active');
            const target = item.getAttribute('data-target');
            document.getElementById(target).classList.add('active');
            
            // Update page title
            pageTitle.innerText = item.querySelector('span').innerText;
            
            // Re-render chart on tab select to fix dimensions issues with hidden containers
            if (target === 'dashboard') {
                if (mainChart) mainChart.windowResizeHandler();
                if (subChart) subChart.windowResizeHandler();
            }
        });
    });
    
    // Theme Toggle
    const themeBtn = document.getElementById('theme-toggle-btn');
    themeBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        
        // Re-render charts to apply theme-appropriate colors
        renderMainPriceChart();
        renderSubChart();
    });
    
    // Dataset Toggle (Daily vs Monthly)
    document.getElementById('btn-daily-data').addEventListener('click', (e) => {
        if (currentDataset === 'daily') return;
        toggleDataset('daily', e.target);
    });
    
    document.getElementById('btn-monthly-data').addEventListener('click', (e) => {
        if (currentDataset === 'monthly') return;
        toggleDataset('monthly', e.target);
    });
    
    // Timeframe Selector Buttons
    const tfButtons = document.querySelectorAll('.tf-btn');
    tfButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tfButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeTimeframe = btn.getAttribute('data-days');
            
            // Filter and update main chart
            updateChartTimeframe();
        });
    });
    
    // Data Explorer Filters
    document.getElementById('filter-dataset').addEventListener('change', () => {
        renderExplorerTable();
    });
    
    document.getElementById('filter-start-date').addEventListener('change', () => {
        renderExplorerTable();
    });
    
    document.getElementById('filter-end-date').addEventListener('change', () => {
        renderExplorerTable();
    });
    
    document.getElementById('filter-search').addEventListener('input', () => {
        renderExplorerTable();
    });
    
    // Export CSV Button
    document.getElementById('btn-export-csv').addEventListener('click', exportCleanCSV);
}

function toggleDataset(type, activeElement) {
    currentDataset = type;
    
    // Toggle active state in buttons
    document.querySelectorAll('.data-source-toggle .toggle-btn').forEach(btn => btn.classList.remove('active'));
    activeElement.classList.add('active');
    
    // Update main chart
    renderMainPriceChart();
    renderSubChart();
}

// --- INTERACTIVE PRICE CHART ---
function renderMainPriceChart() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    // Filter data according to selected dataset and timeframe
    let chartData = [];
    if (currentDataset === 'daily') {
        chartData = dailyData.map(d => ({ x: new Date(d.date).getTime(), y: d.close }));
    } else {
        // Filter monthly data since 1996
        chartData = monthlyData
            .filter(d => d.date >= '1996-06')
            .map(d => ({ x: new Date(d.date + '-01').getTime(), y: d.price }));
    }
    
    // Generate Event Annotations based on current dataset
    const annotations = [];
    macroEvents.forEach(evt => {
        const evtTime = new Date(evt.date).getTime();
        // Check if event lies in our dataset date range
        const dataMin = chartData[0].x;
        const dataMax = chartData[chartData.length - 1].x;
        
        if (evtTime >= dataMin && evtTime <= dataMax) {
            annotations.push({
                x: evtTime,
                borderColor: '#f59e0b',
                strokeDashArray: 4,
                borderWidth: 2,
                label: {
                    style: {
                        color: '#fff',
                        background: '#d97706',
                        fontSize: '10px',
                        fontFamily: 'Outfit',
                        fontWeight: 600,
                        padding: { left: 6, right: 6, top: 4, bottom: 4 }
                    },
                    text: evt.title.substring(0, 15) + '...',
                    orientation: 'horizontal',
                    position: 'top'
                }
            });
        }
    });

    const options = {
        series: [{
            name: 'Gold Price (USD/oz)',
            data: chartData
        }],
        chart: {
            type: 'area',
            height: 450,
            id: 'price-chart',
            foreColor: isDark ? '#9ca3af' : '#6b7280',
            toolbar: {
                show: true,
                autoSelected: 'pan',
                tools: {
                    download: true,
                    selection: true,
                    zoom: true,
                    zoomin: true,
                    zoomout: true,
                    pan: true,
                    reset: true
                }
            },
            animations: {
                enabled: true,
                easing: 'easeinout',
                speed: 800
            },
            events: {
                markerClick: function(event, chartContext, { seriesIndex, dataPointIndex, config }) {
                    // Spotting chart coordinate click
                },
                click: function(event, chartContext, config) {
                    // Check if clicked near an annotation/marker manually, 
                    // but it is simpler to hook into clicking the actual timeline nodes.
                }
            }
        },
        annotations: {
            xaxis: annotations
        },
        dataLabels: {
            enabled: false
        },
        stroke: {
            curve: 'smooth',
            width: 2.5,
            colors: ['#f59e0b']
        },
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: isDark ? 0.35 : 0.45,
                opacityTo: 0.0,
                stops: [0, 95],
                colorStops: [
                    {
                        offset: 0,
                        color: '#f59e0b',
                        opacity: isDark ? 0.35 : 0.45
                    },
                    {
                        offset: 100,
                        color: '#f59e0b',
                        opacity: 0.0
                    }
                ]
            }
        },
        grid: {
            borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
            xaxis: {
                lines: { show: false }
            },
            yaxis: {
                lines: { show: true }
            }
        },
        xaxis: {
            type: 'datetime',
            axisBorder: {
                show: true,
                color: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
            },
            axisTicks: {
                show: true,
                color: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
            }
        },
        yaxis: {
            labels: {
                formatter: function (value) {
                    return '$' + Math.round(value).toLocaleString();
                }
            },
            axisBorder: {
                show: false
            }
        },
        tooltip: {
            theme: isDark ? 'dark' : 'light',
            x: {
                format: 'dd MMM yyyy'
            },
            y: {
                formatter: function (value) {
                    return '$' + value.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' / oz';
                }
            }
        }
    };

    if (mainChart) {
        mainChart.destroy();
    }
    
    mainChart = new ApexCharts(document.querySelector("#chart-main-price"), options);
    mainChart.render();
    
    // Apply default timeframe filter
    updateChartTimeframe();
}

function updateChartTimeframe() {
    if (!mainChart) return;
    
    let chartData = [];
    if (currentDataset === 'daily') {
        chartData = dailyData;
    } else {
        chartData = monthlyData.filter(d => d.date >= '1996-06');
    }
    
    if (chartData.length === 0) return;
    
    const latestDateStr = chartData[chartData.length - 1].date;
    const latestDate = new Date(latestDateStr);
    let minDate = new Date(chartData[0].date);
    
    if (activeTimeframe === 'all') {
        // Use all available data
        minDate = new Date(chartData[0].date);
    } else if (activeTimeframe === '30' || activeTimeframe === '30Y') {
        // Limit to past 30 years (which is our full range here anyway)
        minDate = new Date(latestDate);
        minDate.setFullYear(latestDate.getFullYear() - 30);
    } else {
        const days = parseInt(activeTimeframe);
        minDate = new Date(latestDate);
        minDate.setDate(latestDate.getDate() - days);
    }
    
    mainChart.zoomX(
        minDate.getTime(),
        latestDate.getTime()
    );
}

// --- SUB CHART (VOLUME & VOLATILITY) ---
function renderSubChart() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const volumeContainer = document.querySelector("#chart-sub-volume");
    volumeContainer.innerHTML = '';
    
    if (currentDataset === 'monthly') {
        // Monthly data has no trading volume. Show a rolling 12-month volatility line instead!
        const volData = calculateMonthlyVolatility();
        
        const options = {
            series: [{
                name: '12-Month Volatility (%)',
                data: volData
            }],
            chart: {
                type: 'line',
                height: 200,
                foreColor: isDark ? '#9ca3af' : '#6b7280',
                sparkline: { enabled: false },
                toolbar: { show: false }
            },
            stroke: {
                curve: 'smooth',
                width: 2,
                colors: ['#3b82f6']
            },
            grid: {
                borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
            },
            xaxis: {
                type: 'datetime',
                axisBorder: { show: false },
                axisTicks: { show: false }
            },
            yaxis: {
                title: { text: 'Volatility %' },
                labels: {
                    formatter: function (value) {
                        return value.toFixed(1) + '%';
                    }
                }
            },
            tooltip: {
                theme: isDark ? 'dark' : 'light',
                x: { format: 'MMMM yyyy' }
            }
        };
        
        subChart = new ApexCharts(volumeContainer, options);
        subChart.render();
    } else {
        // Daily futures dataset has volume. Render Bar Chart.
        const volData = dailyData.map(d => ({ x: new Date(d.date).getTime(), y: d.volume }));
        
        const options = {
            series: [{
                name: 'Trading Volume',
                data: volData
            }],
            chart: {
                type: 'bar',
                height: 200,
                foreColor: isDark ? '#9ca3af' : '#6b7280',
                toolbar: { show: false },
                brush: {
                    target: 'price-chart',
                    enabled: true
                },
                selection: {
                    enabled: true
                }
            },
            colors: ['rgba(245, 158, 11, 0.45)'],
            grid: {
                borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
            },
            xaxis: {
                type: 'datetime',
                axisBorder: { show: false },
                axisTicks: { show: false }
            },
            yaxis: {
                labels: {
                    formatter: function (value) {
                        if (value >= 1e6) return (value / 1e6).toFixed(1) + 'M';
                        if (value >= 1e3) return (value / 1e3).toFixed(0) + 'K';
                        return value;
                    }
                }
            },
            tooltip: {
                theme: isDark ? 'dark' : 'light',
                x: { format: 'dd MMM yyyy' }
            }
        };
        
        subChart = new ApexCharts(volumeContainer, options);
        subChart.render();
    }
}

// Compute standard deviation of monthly returns (rolling 12 months)
function calculateMonthlyVolatility() {
    const volData = [];
    const windowSize = 12;
    
    // First calculate returns MoM
    const returns = [];
    for (let i = 1; i < monthlyData.length; i++) {
        const ret = ((monthlyData[i].price - monthlyData[i-1].price) / monthlyData[i-1].price) * 100;
        returns.push({ date: monthlyData[i].date, value: ret });
    }
    
    // Now compute rolling std dev
    for (let i = windowSize - 1; i < returns.length; i++) {
        const slice = returns.slice(i - windowSize + 1, i + 1).map(r => r.value);
        const mean = slice.reduce((a, b) => a + b, 0) / windowSize;
        const sqDiffs = slice.map(v => Math.pow(v - mean, 2));
        const variance = sqDiffs.reduce((a, b) => a + b, 0) / windowSize;
        const stdDev = Math.sqrt(variance);
        
        volData.push({
            x: new Date(returns[i].date + '-01').getTime(),
            y: stdDev
        });
    }
    
    return volData.filter(d => d.x >= new Date('1996-06-01').getTime());
}

// --- RETURNS HEATMAP ---
function renderMonthlyHeatmap() {
    const tbody = document.getElementById('heatmap-body');
    tbody.innerHTML = '';
    
    // Process monthly return structure
    // returns[year][month-1] = return percentage
    const years = {};
    const monthsRange = Array.from({length: 12}, (_, i) => i + 1);
    
    // Sort monthly data to ensure chronological order
    const sortedMonthly = [...monthlyData].sort((a, b) => a.date.localeCompare(b.date));
    
    for (let i = 1; i < sortedMonthly.length; i++) {
        const curr = sortedMonthly[i];
        const prev = sortedMonthly[i-1];
        
        const year = parseInt(curr.date.substring(0, 4));
        const month = parseInt(curr.date.substring(5, 7));
        
        // Only focus on 1996 - 2026 range
        if (year < 1996 || year > 2026) continue;
        
        const pctReturn = ((curr.price - prev.price) / prev.price) * 100;
        
        if (!years[year]) {
            years[year] = Array(12).fill(null);
        }
        years[year][month - 1] = pctReturn;
    }
    
    // Get list of years in reverse chronological order
    const sortedYears = Object.keys(years).map(Number).sort((a, b) => b - a);
    
    sortedYears.forEach(year => {
        const tr = document.createElement('tr');
        
        // Year Label Column
        const tdYear = document.createElement('td');
        tdYear.className = 'year-cell';
        tdYear.innerText = year;
        tr.appendChild(tdYear);
        
        // Monthly returns
        let ytdAccumulator = 1;
        let monthsCount = 0;
        
        for (let m = 0; m < 12; m++) {
            const tdMonth = document.createElement('td');
            const val = years[year][m];
            
            if (val !== null && val !== undefined) {
                tdMonth.innerText = val.toFixed(1) + '%';
                tdMonth.className = getHeatmapColorClass(val);
                ytdAccumulator *= (1 + val/100);
                monthsCount++;
            } else {
                tdMonth.innerText = '--';
                tdMonth.className = 'heat-zero';
            }
            tr.appendChild(tdMonth);
        }
        
        // YTD Return Column
        const tdYtd = document.createElement('td');
        tdYtd.className = 'ytd-cell';
        if (monthsCount > 0) {
            const ytdReturn = (ytdAccumulator - 1) * 100;
            tdYtd.innerText = ytdReturn.toFixed(1) + '%';
            tdYtd.className = 'ytd-cell ' + getHeatmapColorClass(ytdReturn);
        } else {
            tdYtd.innerText = '--';
        }
        tr.appendChild(tdYtd);
        tbody.appendChild(tr);
    });
}

function getHeatmapColorClass(val) {
    if (val === 0) return 'heat-zero';
    if (val > 0) {
        if (val > 4) return 'heat-high-pos';
        if (val > 1.5) return 'heat-med-pos';
        return 'heat-low-pos';
    } else {
        if (val < -4) return 'heat-high-neg';
        if (val < -1.5) return 'heat-med-neg';
        return 'heat-low-neg';
    }
}

// --- SEASONALITY ANALYSIS ---
function renderSeasonalityAnalysis() {
    const container = document.getElementById('seasonality-charts');
    container.innerHTML = '';
    
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthSums = Array(12).fill(0);
    const monthCounts = Array(12).fill(0);
    
    // Sort monthly data
    const sortedMonthly = [...monthlyData].sort((a, b) => a.date.localeCompare(b.date));
    
    // Calculate returns and aggregate by month (since 1996)
    for (let i = 1; i < sortedMonthly.length; i++) {
        const curr = sortedMonthly[i];
        const prev = sortedMonthly[i-1];
        
        const year = parseInt(curr.date.substring(0, 4));
        const month = parseInt(curr.date.substring(5, 7));
        
        if (year >= 1996 && year <= 2026) {
            const pctReturn = ((curr.price - prev.price) / prev.price) * 100;
            monthSums[month - 1] += pctReturn;
            monthCounts[month - 1]++;
        }
    }
    
    // Calculate averages and locate min/max
    const averages = monthSums.map((sum, i) => monthCounts[i] > 0 ? sum / monthCounts[i] : 0);
    
    let maxAvg = -999;
    let minAvg = 999;
    let bestMonthIdx = 0;
    let worstMonthIdx = 0;
    
    averages.forEach((avg, i) => {
        if (avg > maxAvg) { maxAvg = avg; bestMonthIdx = i; }
        if (avg < minAvg) { minAvg = avg; worstMonthIdx = i; }
    });
    
    document.getElementById('best-month-stat').innerText = `${monthNames[bestMonthIdx]} (+${maxAvg.toFixed(2)}%)`;
    document.getElementById('worst-month-stat').innerText = `${monthNames[worstMonthIdx]} (${minAvg.toFixed(2)}%)`;
    
    // Find the maximum absolute average value to scale the progress bars
    const maxAbsVal = Math.max(...averages.map(Math.abs));
    
    averages.forEach((avg, i) => {
        const row = document.createElement('div');
        row.className = 'season-row';
        
        // Month label
        const lbl = document.createElement('div');
        lbl.className = 'season-month-lbl';
        lbl.innerText = monthNames[i];
        row.appendChild(lbl);
        
        // Bar track
        const track = document.createElement('div');
        track.className = 'season-bar-track';
        
        // Progress bar fill
        const fill = document.createElement('div');
        fill.className = `season-bar-fill ${avg >= 0 ? 'positive' : 'negative'}`;
        
        // Scale bar width relative to maximum average return
        const widthPct = maxAbsVal > 0 ? (Math.abs(avg) / maxAbsVal) * 100 : 0;
        fill.style.width = `${widthPct}%`;
        
        // Position bars: align positive bars left and negative bars right?
        // For simplicity: fill from left, but color represents performance direction
        track.appendChild(fill);
        row.appendChild(track);
        
        // Value text
        const valText = document.createElement('div');
        valText.className = 'season-val';
        valText.innerText = `${avg >= 0 ? '+' : ''}${avg.toFixed(2)}%`;
        valText.style.color = avg >= 0 ? 'var(--accent-emerald)' : 'var(--accent-red)';
        row.appendChild(valText);
        
        container.appendChild(row);
    });
}

// --- HISTORICAL MACRO EVENTS TIMELINE ---
function renderEventsTimeline() {
    const container = document.getElementById('macro-timeline-list');
    container.innerHTML = '';
    
    macroEvents.forEach((evt, idx) => {
        const item = document.createElement('div');
        // Alternating timeline layouts: left vs right sides
        const positionClass = idx % 2 === 0 ? 'left' : 'right';
        item.className = `timeline-item ${positionClass}`;
        
        // Dot node
        const dot = document.createElement('div');
        dot.className = 'timeline-dot';
        item.appendChild(dot);
        
        // Card wrapper
        const card = document.createElement('div');
        card.className = 'timeline-card';
        
        // Event click behavior: zooms chart and opens spotlight
        card.addEventListener('click', () => {
            selectMacroEvent(evt);
        });
        
        card.innerHTML = `
            <div class="timeline-card-header">
                <span class="timeline-date">${formatDate(evt.date)}</span>
                <span class="timeline-badge ${evt.badgeClass}">${evt.badge} (${evt.change})</span>
            </div>
            <h3>${evt.title}</h3>
            <p>${evt.desc}</p>
        `;
        
        item.appendChild(card);
        container.appendChild(item);
    });
}

function selectMacroEvent(evt) {
    // 1. Update Spotlight Card Detail
    const spotlight = document.getElementById('event-spotlight-content');
    spotlight.innerHTML = `
        <div class="spotlight-content">
            <div class="spotlight-header-section">
                <div>
                    <span class="spotlight-date">${formatDate(evt.date)}</span>
                    <h4 class="spotlight-title">${evt.title}</h4>
                </div>
                <span class="kpi-badge ${evt.badgeClass}">${evt.badge}</span>
            </div>
            
            <div class="spotlight-stat-box">
                <div class="stat-item">
                    <span class="stat-label">Event Price</span>
                    <span class="stat-val gold-color">${evt.goldPrice}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Market Performance</span>
                    <span class="stat-val ${evt.badgeClass === 'pos' ? 'emerald-color' : 'red-color'}">${evt.change}</span>
                </div>
            </div>
            
            <p class="spotlight-desc">${evt.desc}</p>
        </div>
    `;
    
    // Re-create icons inside spotlight
    lucide.createIcons();
    
    // 2. Zoom Chart to Event Timeframe
    if (!mainChart) return;
    
    // Target event date
    const evtTime = new Date(evt.date).getTime();
    
    // Zoom around the event: +/- 6 months (approx 180 days)
    const padding = 180 * 24 * 60 * 60 * 1000; // 180 days in ms
    
    // Check if event lies in daily data window (2000+) or monthly data
    const hasDaily = evtTime >= new Date(dailyData[0].date).getTime();
    
    if (hasDaily && currentDataset !== 'daily') {
        // Switch to daily dataset for high resolution if available
        const activeBtn = document.getElementById('btn-daily-data');
        toggleDataset('daily', activeBtn);
    } else if (!hasDaily && currentDataset !== 'monthly') {
        // Fallback to monthly dataset
        const activeBtn = document.getElementById('btn-monthly-data');
        toggleDataset('monthly', activeBtn);
    }
    
    // Zoom the chart
    setTimeout(() => {
        mainChart.zoomX(
            evtTime - padding,
            evtTime + padding
        );
    }, 100);
    
    // 3. Scroll user up to the Dashboard/Chart if they are on mobile/timeline
    document.querySelector('.nav-item[data-target="dashboard"]').click();
}

// --- DATA EXPLORER & GRID ---
let explorerPage = 1;
const explorerRowsPerPage = 15;
let filteredExplorerData = [];

function renderExplorerTable() {
    const datasetType = document.getElementById('filter-dataset').value;
    const startDateVal = document.getElementById('filter-start-date').value;
    const endDateVal = document.getElementById('filter-end-date').value;
    const searchQuery = document.getElementById('filter-search').value.toLowerCase();
    
    const tableHeaders = document.getElementById('table-headers');
    const tableBody = document.getElementById('table-body');
    const loader = document.getElementById('table-loader');
    const emptyState = document.getElementById('table-empty');
    
    tableBody.innerHTML = '';
    
    let sourceData = [];
    if (datasetType === 'daily') {
        sourceData = dailyData;
        tableHeaders.innerHTML = `
            <th>Date</th>
            <th>Open</th>
            <th>High</th>
            <th>Low</th>
            <th>Close (USD)</th>
            <th>Volume</th>
            <th>Daily Return</th>
        `;
    } else {
        sourceData = monthlyData;
        tableHeaders.innerHTML = `
            <th>Date</th>
            <th>Price (USD)</th>
            <th>Monthly Return</th>
        `;
    }
    
    // Filter source data
    filteredExplorerData = sourceData.filter((row, idx) => {
        // Date range filter
        let rowDateStr = row.date;
        if (datasetType === 'monthly') {
            rowDateStr += '-01'; // Standardize monthly dates for range checks
        }
        
        if (startDateVal && rowDateStr < startDateVal) return false;
        if (endDateVal && rowDateStr > endDateVal) return false;
        
        // Search filter
        if (searchQuery) {
            const dateMatch = row.date.toLowerCase().includes(searchQuery);
            if (!dateMatch) return false;
        }
        
        return true;
    });
    
    // Show empty state if no records
    if (filteredExplorerData.length === 0) {
        emptyState.style.display = 'flex';
        document.getElementById('pagination-info').innerText = 'Showing 0 to 0 of 0 entries';
        document.getElementById('pagination-pages').innerHTML = '';
        return;
    } else {
        emptyState.style.display = 'none';
    }
    
    // Sort in descending order (newest first)
    filteredExplorerData.sort((a, b) => b.date.localeCompare(a.date));
    
    // Paginate
    const totalEntries = filteredExplorerData.length;
    const totalPages = Math.ceil(totalEntries / explorerRowsPerPage);
    
    if (explorerPage > totalPages) explorerPage = totalPages || 1;
    
    const startIndex = (explorerPage - 1) * explorerRowsPerPage;
    const endIndex = Math.min(startIndex + explorerRowsPerPage, totalEntries);
    const paginatedData = filteredExplorerData.slice(startIndex, endIndex);
    
    // Render rows
    paginatedData.forEach((row, idx) => {
        const tr = document.createElement('tr');
        
        // Locate index in original source data to calculate return percentage
        const originalIdx = sourceData.findIndex(item => item.date === row.date);
        let returnPct = 0;
        let returnText = '--';
        let returnClass = '';
        
        if (originalIdx > 0) {
            const prevClose = datasetType === 'daily' ? sourceData[originalIdx - 1].close : sourceData[originalIdx - 1].price;
            const currClose = datasetType === 'daily' ? row.close : row.price;
            returnPct = ((currClose - prevClose) / prevClose) * 100;
            returnText = `${returnPct >= 0 ? '+' : ''}${returnPct.toFixed(2)}%`;
            returnClass = returnPct >= 0 ? 'emerald-color' : 'red-color';
        }
        
        if (datasetType === 'daily') {
            tr.innerHTML = `
                <td><strong>${formatDate(row.date)}</strong></td>
                <td>$${row.open ? row.open.toFixed(2) : '--'}</td>
                <td>$${row.high ? row.high.toFixed(2) : '--'}</td>
                <td>$${row.low ? row.low.toFixed(2) : '--'}</td>
                <td><strong>$${row.close.toFixed(2)}</strong></td>
                <td>${row.volume ? row.volume.toLocaleString() : '0'}</td>
                <td class="${returnClass}">${returnText}</td>
            `;
        } else {
            tr.innerHTML = `
                <td><strong>${formatMonthYear(row.date)}</strong></td>
                <td><strong>$${row.price.toFixed(2)}</strong></td>
                <td class="${returnClass}">${returnText}</td>
            `;
        }
        
        tableBody.appendChild(tr);
    });
    
    // Update Pagination controls
    document.getElementById('pagination-info').innerText = `Showing ${startIndex + 1} to ${endIndex} of ${totalEntries} entries`;
    
    updatePaginationControls(totalPages);
}

function updatePaginationControls(totalPages) {
    const pageContainer = document.getElementById('pagination-pages');
    pageContainer.innerHTML = '';
    
    const prevBtn = document.getElementById('btn-page-prev');
    const nextBtn = document.getElementById('btn-page-next');
    
    prevBtn.disabled = explorerPage === 1;
    nextBtn.disabled = explorerPage === totalPages;
    
    // Prev click handler
    prevBtn.onclick = () => {
        if (explorerPage > 1) {
            explorerPage--;
            renderExplorerTable();
        }
    };
    
    // Next click handler
    nextBtn.onclick = () => {
        if (explorerPage < totalPages) {
            explorerPage++;
            renderExplorerTable();
        }
    };
    
    // Page number rendering window (show current, prev, next)
    const windowStart = Math.max(1, explorerPage - 2);
    const windowEnd = Math.min(totalPages, explorerPage + 2);
    
    for (let i = windowStart; i <= windowEnd; i++) {
        const btn = document.createElement('button');
        btn.className = `page-num ${i === explorerPage ? 'active' : ''}`;
        btn.innerText = i;
        btn.onclick = () => {
            explorerPage = i;
            renderExplorerTable();
        };
        pageContainer.appendChild(btn);
    }
}

// --- CSV EXPORTER ---
function exportCleanCSV() {
    if (filteredExplorerData.length === 0) return;
    
    const datasetType = document.getElementById('filter-dataset').value;
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Add Headers
    if (datasetType === 'daily') {
        csvContent += "Date,Open,High,Low,Close,Volume\n";
        filteredExplorerData.forEach(row => {
            csvContent += `${row.date},${row.open || ''},${row.high || ''},${row.low || ''},${row.close},${row.volume || 0}\n`;
        });
    } else {
        csvContent += "Date,Price\n";
        filteredExplorerData.forEach(row => {
            csvContent += `${row.date},${row.price}\n`;
        });
    }
    
    // Create Download Link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    
    const filename = `gold_prices_${datasetType}_${document.getElementById('filter-start-date').value}_to_${document.getElementById('filter-end-date').value}.csv`;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    
    link.click();
    document.body.removeChild(link);
}

// --- UTILITY FORMATTERS ---
function formatDate(dateStr) {
    if (!dateStr) return '--';
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatMonthYear(monthStr) {
    if (!monthStr) return '--';
    // Format "YYYY-MM" to "MMM YYYY"
    const [year, month] = monthStr.split('-');
    const date = new Date(year, parseInt(month) - 1, 1);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short' });
}
