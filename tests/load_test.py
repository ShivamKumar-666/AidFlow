import concurrent.futures
import time
import requests
import statistics

URL = "http://127.0.0.1:8001/api/donations/list/"
NUM_REQUESTS = 100
CONCURRENCY = 10

def make_request(i):
    start = time.time()
    try:
        res = requests.get(URL, timeout=5)
        status = res.status_code
    except Exception:
        status = 0
    duration = time.time() - start
    return status, duration

def run_load_test():
    print(f"Starting load test on {URL} with {NUM_REQUESTS} requests (Concurrency: {CONCURRENCY})")
    start_time = time.time()
    
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=CONCURRENCY) as executor:
        futures = [executor.submit(make_request, i) for i in range(NUM_REQUESTS)]
        for future in concurrent.futures.as_completed(futures):
            results.append(future.result())
            
    total_time = time.time() - start_time
    
    statuses = [r[0] for r in results]
    durations = [r[1] for r in results]
    
    success_count = sum(1 for s in statuses if s != 0) 
    
    if len(durations) > 0:
        avg_time = statistics.mean(durations) * 1000
        p95_time = statistics.quantiles(durations, n=20)[18] * 1000 if len(durations) > 20 else max(durations) * 1000
    else:
        avg_time = p95_time = 0
        
    print("\n--- Load Test Results ---")
    print(f"Total Requests: {NUM_REQUESTS}")
    print(f"Successful Server Responses: {success_count}/{NUM_REQUESTS}")
    print(f"Total Time Elapsed: {total_time:.2f} seconds")
    print(f"Requests per Second: {NUM_REQUESTS/total_time:.2f} RPS")
    print(f"Average Latency: {avg_time:.2f} ms")
    print(f"P95 Latency: {p95_time:.2f} ms")
    print(f"Status codes seen: {set(statuses)}")
    print("-------------------------\n")

if __name__ == "__main__":
    run_load_test()
