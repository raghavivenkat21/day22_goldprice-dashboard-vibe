import urllib.request
import json
import pandas as pd
from datetime import datetime
import os

def download_data():
    print("Starting data fetch...")
    os.makedirs("data", exist_ok=True)
    
    # 1. Fetch Daily Gold Futures (GC=F) from Yahoo Finance
    # period1=0 to fetch max available daily history
    yf_url = "https://query1.finance.yahoo.com/v8/finance/chart/GC=F?period1=0&period2=1781568000&interval=1d"
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    print("Fetching daily gold futures data from Yahoo Finance...")
    req_yf = urllib.request.Request(yf_url, headers=headers)
    try:
        with urllib.request.urlopen(req_yf) as response:
            yf_data = json.loads(response.read().decode('utf-8'))
            
        result = yf_data['chart']['result'][0]
        timestamps = result['timestamp']
        indicators = result['indicators']['quote'][0]
        
        close_prices = indicators['close']
        open_prices = indicators.get('open', [None]*len(timestamps))
        high_prices = indicators.get('high', [None]*len(timestamps))
        low_prices = indicators.get('low', [None]*len(timestamps))
        volume = indicators.get('volume', [None]*len(timestamps))
        
        daily_records = []
        for i in range(len(timestamps)):
            # Skip records where close price is missing (non-trading days represented as None sometimes)
            if close_prices[i] is not None:
                dt = datetime.fromtimestamp(timestamps[i]).strftime('%Y-%m-%d')
                daily_records.append({
                    'date': dt,
                    'open': round(open_prices[i], 2) if open_prices[i] is not None else None,
                    'high': round(high_prices[i], 2) if high_prices[i] is not None else None,
                    'low': round(low_prices[i], 2) if low_prices[i] is not None else None,
                    'close': round(close_prices[i], 2),
                    'volume': int(volume[i]) if volume[i] is not None else 0
                })
        
        df_daily = pd.DataFrame(daily_records)
        df_daily = df_daily.sort_values('date').reset_index(drop=True)
        
        # Save as CSV & JSON
        df_daily.to_csv("data/gold_daily.csv", index=False)
        with open("data/gold_daily.json", "w") as f:
            json.dump(daily_records, f, indent=2)
            
        print(f"Daily Data: Fetched {len(df_daily)} rows from {df_daily['date'].min()} to {df_daily['date'].max()}")
    except Exception as e:
        print("Error fetching daily data from Yahoo Finance:", e)
        
    # 2. Fetch Monthly Gold Prices (World Bank via GitHub)
    github_url = "https://raw.githubusercontent.com/datasets/gold-prices/main/data/monthly.csv"
    print("Fetching monthly gold prices from World Bank dataset...")
    try:
        df_monthly = pd.read_csv(github_url)
        # Rename columns to standard lowercase
        df_monthly.columns = ['date', 'price']
        
        # Format monthly data
        df_monthly['price'] = df_monthly['price'].round(2)
        df_monthly = df_monthly.sort_values('date').reset_index(drop=True)
        
        # Save as CSV & JSON
        df_monthly.to_csv("data/gold_monthly.csv", index=False)
        
        monthly_records = df_monthly.to_dict(orient='records')
        with open("data/gold_monthly.json", "w") as f:
            json.dump(monthly_records, f, indent=2)
            
        print(f"Monthly Data: Fetched {len(df_monthly)} rows from {df_monthly['date'].min()} to {df_monthly['date'].max()}")
    except Exception as e:
        print("Error fetching monthly data:", e)

    print("Data download completed successfully!")

if __name__ == "__main__":
    download_data()
