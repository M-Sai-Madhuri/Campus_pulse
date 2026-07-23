import os
import json
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Set style for visualizations
sns.set_theme(style="whitegrid")
plt.rcParams['figure.figsize'] = (10, 6)

def run_eda(data_path="../data/student_satisfaction.csv", output_dir="."):
    """
    Performs Exploratory Data Analysis on student satisfaction data.
    """
    print(f"Starting EDA on '{data_path}'...")
    
    # 1. Load Data
    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Dataset not found at {data_path}. Please run generate_data.py first.")
        
    df = pd.read_csv(data_path)
    
    # 2. Initial Exploration & Info
    print("\n--- Data Info ---")
    print(df.info())
    
    print("\n--- Missing Values ---")
    print(df.isnull().sum())
    
    print("\n--- Descriptive Statistics ---")
    print(df.describe())
    
    # 3. Data Preprocessing & Feature Engineering
    # Add satisfaction level category
    def categorize_score(score):
        if score in [1, 2]:
            return "Low"
        elif score == 3:
            return "Medium"
        else:
            return "High"
            
    df['satisfaction_level'] = df['satisfaction_score'].apply(categorize_score)
    df['timestamp'] = pd.to_datetime(df['timestamp'])
    
    # Create charts output directory
    charts_dir = os.path.join(output_dir, "charts")
    os.makedirs(charts_dir, exist_ok=True)
    
    # 4. Visualizations
    # Chart 1: Distribution of Satisfaction Scores
    plt.figure()
    sns.countplot(x='satisfaction_score', data=df, palette='viridis')
    plt.title('Distribution of Satisfaction Scores')
    plt.xlabel('Satisfaction Score (1-5)')
    plt.ylabel('Count')
    plt.tight_layout()
    plt.savefig(os.path.join(charts_dir, 'score_distribution.png'))
    plt.close()
    
    # Chart 2: Average Score per Facility
    plt.figure()
    facility_avg = df.groupby('facility_rated')['satisfaction_score'].mean().sort_values(ascending=False).reset_index()
    sns.barplot(x='satisfaction_score', y='facility_rated', data=facility_avg, palette='coolwarm')
    plt.title('Average Satisfaction Score per Facility')
    plt.xlabel('Average Satisfaction Score')
    plt.ylabel('Facility')
    plt.xlim(1, 5)
    plt.tight_layout()
    plt.savefig(os.path.join(charts_dir, 'avg_score_by_facility.png'))
    plt.close()
    
    # Chart 3: Satisfaction by Academic Year
    plt.figure()
    sns.boxplot(x='academic_year', y='satisfaction_score', data=df, palette='Set2')
    plt.title('Satisfaction Score Distribution across Academic Years')
    plt.xlabel('Academic Year')
    plt.ylabel('Satisfaction Score')
    plt.tight_layout()
    plt.savefig(os.path.join(charts_dir, 'score_by_year.png'))
    plt.close()
    
    # 5. Key Metrics Calculation
    overall_avg = float(df['satisfaction_score'].mean())
    total_responses = int(len(df))
    
    facility_scores = df.groupby('facility_rated')['satisfaction_score'].mean()
    highest_facility = facility_scores.idxmax()
    highest_score = float(facility_scores.max())
    lowest_facility = facility_scores.idxmin()
    lowest_score = float(facility_scores.min())
    
    level_counts = df['satisfaction_level'].value_counts().to_dict()
    level_percentages = {k: float(v / total_responses * 100) for k, v in level_counts.items()}
    
    summary = {
        "overall_average_score": round(overall_avg, 2),
        "total_responses": total_responses,
        "highest_performing_facility": {
            "facility": highest_facility,
            "score": round(highest_score, 2)
        },
        "lowest_performing_facility": {
            "facility": lowest_facility,
            "score": round(lowest_score, 2)
        },
        "sentiment_distribution": level_counts,
        "sentiment_percentages": {k: round(v, 2) for k, v in level_percentages.items()}
    }
    
    # Save summary as JSON
    summary_path = os.path.join(output_dir, "eda_summary.json")
    with open(summary_path, 'w') as f:
        json.dump(summary, f, indent=4)
        
    print(f"\nEDA completed successfully. Summary saved to '{summary_path}'.")
    print(f"Charts saved in '{charts_dir}' directory.")
    return summary

if __name__ == "__main__":
    run_eda()
