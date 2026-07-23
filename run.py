import os
import sys
import subprocess
import threading
import time
import webbrowser

def install_dependencies():
    """Checks and installs missing requirements."""
    print("[1/4] Checking dependencies...")
    req_file = os.path.join(os.path.dirname(__file__), "backend", "requirements.txt")
    if not os.path.exists(req_file):
        print(f"Error: requirements.txt not found at {req_file}")
        return False
    
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", req_file])
        print("Dependencies verified.")
        return True
    except subprocess.CalledProcessError as e:
        print(f"Error installing dependencies: {e}")
        return False

def check_data():
    """Generates synthetic dataset if missing."""
    print("\n[2/4] Checking dataset...")
    data_dir = os.path.join(os.path.dirname(__file__), "data")
    csv_path = os.path.join(data_dir, "student_satisfaction.csv")
    gen_script = os.path.join(data_dir, "generate_data.py")
    
    if os.path.exists(csv_path):
        print(f"Dataset already exists at: {csv_path}")
        return True
        
    if not os.path.exists(gen_script):
        print(f"Error: Data generation script not found at {gen_script}")
        return False
        
    print("Dataset not found. Generating synthetic data...")
    try:
        subprocess.check_call([sys.executable, gen_script], cwd=data_dir)
        print("Dataset generated successfully.")
        return True
    except subprocess.CalledProcessError as e:
        print(f"Error generating data: {e}")
        return False

def check_analysis():
    """Runs EDA if summary is missing."""
    print("\n[3/4] Checking exploratory analysis...")
    analysis_dir = os.path.join(os.path.dirname(__file__), "analysis")
    summary_path = os.path.join(analysis_dir, "eda_summary.json")
    eda_script = os.path.join(analysis_dir, "eda.py")
    
    if os.path.exists(summary_path):
        print(f"EDA Summary already exists at: {summary_path}")
        return True
        
    if not os.path.exists(eda_script):
        print(f"Error: EDA script not found at {eda_script}")
        return False
        
    print("Running exploratory data analysis...")
    try:
        subprocess.check_call([sys.executable, eda_script], cwd=analysis_dir)
        print("EDA analysis completed.")
        return True
    except subprocess.CalledProcessError as e:
        print(f"Error running EDA: {e}")
        return False

def open_browser():
    """Opens the dashboard in the browser after a short delay."""
    time.sleep(2)
    url = "http://127.0.0.1:8000"
    print(f"\nOpening browser to dashboard: {url}")
    webbrowser.open(url)

def start_server():
    """Starts the FastAPI server with Uvicorn."""
    print("\n[4/4] Starting FastAPI backend server...")
    backend_dir = os.path.join(os.path.dirname(__file__), "backend")
    
    # Start thread to open browser
    threading.Thread(target=open_browser, daemon=True).start()
    
    # Run uvicorn
    try:
        # Add backend directory to path so uvicorn can find app.py
        sys.path.insert(0, backend_dir)
        import uvicorn
        uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=False, app_dir=backend_dir)
    except Exception as e:
        print(f"Failed to start FastAPI server: {e}")
        print("Please check that uvicorn is installed and port 8000 is available.")

if __name__ == "__main__":
    print("=" * 60)
    print("           CAMPUS PULSE SYSTEM INITIALIZER             ")
    print("=" * 60)
    
    # Run setup pipeline
    if install_dependencies() and check_data() and check_analysis():
        start_server()
    else:
        print("\nSetup failed. Please check the logs above.")
