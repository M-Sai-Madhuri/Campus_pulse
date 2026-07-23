import os
from datetime import datetime
from fastapi import FastAPI, Query
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import pandas as pd
import numpy as np

app = FastAPI(title="Campus Pulse API", description="API to serve student satisfaction survey analytics")

# Add CORS middleware to support cross-origin requests if needed
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global dataset path
DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "student_satisfaction.csv")

def get_df():
    """Helper to load and preprocess the dataset on demand."""
    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError("Dataset CSV not found. Run generate_data.py first.")
    
    df = pd.read_csv(DATA_PATH)
    # Preprocess
    df['timestamp'] = pd.to_datetime(df['timestamp'])
    
    def categorize_score(score):
        if score in [1, 2]:
            return "Low"
        elif score == 3:
            return "Medium"
        else:
            return "High"
            
    df['satisfaction_level'] = df['satisfaction_score'].apply(categorize_score)
    df['month_year'] = df['timestamp'].dt.to_period('M').astype(str)
    return df

def filter_dataframe(df, facility=None, major=None, academic_year=None):
    """Filters the dataframe based on query parameters."""
    filtered_df = df.copy()
    if facility:
        filtered_df = filtered_df[filtered_df['facility_rated'] == facility]
    if major:
        filtered_df = filtered_df[filtered_df['major'] == major]
    if academic_year:
        filtered_df = filtered_df[filtered_df['academic_year'] == academic_year]
    return filtered_df

@app.get("/api/filters")
def get_filters():
    """Returns list of unique values for filters."""
    try:
        df = get_df()
        return {
            "facilities": sorted(df['facility_rated'].unique().tolist()),
            "majors": sorted(df['major'].unique().tolist()),
            "academic_years": sorted(df['academic_year'].unique().tolist())
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/metrics")
def get_metrics(
    facility: str = Query(None),
    major: str = Query(None),
    academic_year: str = Query(None)
):
    """Returns key metrics based on applied filters."""
    try:
        df = get_df()
        filtered = filter_dataframe(df, facility, major, academic_year)
        
        total_responses = len(filtered)
        if total_responses == 0:
            return {
                "overall_average_score": 0.0,
                "total_responses": 0,
                "highest_performing_facility": {"facility": "N/A", "score": 0.0},
                "lowest_performing_facility": {"facility": "N/A", "score": 0.0}
            }
            
        overall_avg = float(filtered['satisfaction_score'].mean())
        
        # Facility stats
        facility_groups = filtered.groupby('facility_rated')['satisfaction_score'].mean()
        if not facility_groups.empty:
            highest_facility = facility_groups.idxmax()
            highest_score = float(facility_groups.max())
            lowest_facility = facility_groups.idxmin()
            lowest_score = float(facility_groups.min())
        else:
            highest_facility = "N/A"
            highest_score = 0.0
            lowest_facility = "N/A"
            lowest_score = 0.0
            
        return {
            "overall_average_score": round(overall_avg, 2),
            "total_responses": total_responses,
            "highest_performing_facility": {
                "facility": highest_facility,
                "score": round(highest_score, 2)
            },
            "lowest_performing_facility": {
                "facility": lowest_facility,
                "score": round(lowest_score, 2)
            }
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/charts/facility-breakdown")
def get_facility_breakdown(
    facility: str = Query(None),
    major: str = Query(None),
    academic_year: str = Query(None)
):
    """Returns data for facility comparison chart."""
    try:
        df = get_df()
        filtered = filter_dataframe(df, facility, major, academic_year)
        
        if filtered.empty:
            return []
            
        facility_stats = filtered.groupby('facility_rated')['satisfaction_score'].agg(['mean', 'count']).reset_index()
        facility_stats = facility_stats.sort_values(by='mean', ascending=False)
        
        return [
            {
                "facility": row['facility_rated'],
                "average_score": round(row['mean'], 2),
                "response_count": int(row['count'])
            }
            for _, row in facility_stats.iterrows()
        ]
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/charts/sentiment-distribution")
def get_sentiment_distribution(
    facility: str = Query(None),
    major: str = Query(None),
    academic_year: str = Query(None)
):
    """Returns low/medium/high counts for the doughnut chart."""
    try:
        df = get_df()
        filtered = filter_dataframe(df, facility, major, academic_year)
        
        counts = filtered['satisfaction_level'].value_counts().to_dict()
        
        # Ensure all levels are present
        result = [
            {"sentiment": "High", "count": int(counts.get("High", 0))},
            {"sentiment": "Medium", "count": int(counts.get("Medium", 0))},
            {"sentiment": "Low", "count": int(counts.get("Low", 0))}
        ]
        return result
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/charts/trend")
def get_trend(
    facility: str = Query(None),
    major: str = Query(None),
    academic_year: str = Query(None)
):
    """Returns chronological average satisfaction trend (monthly)."""
    try:
        df = get_df()
        filtered = filter_dataframe(df, facility, major, academic_year)
        
        if filtered.empty:
            return []
            
        trend = filtered.groupby('month_year')['satisfaction_score'].mean().reset_index()
        trend = trend.sort_values(by='month_year')
        
        return [
            {
                "month": row['month_year'],
                "average_score": round(row['satisfaction_score'], 2)
            }
            for _, row in trend.iterrows()
        ]
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/charts/major-comparison")
def get_major_comparison(
    facility: str = Query(None),
    major: str = Query(None),
    academic_year: str = Query(None)
):
    """Returns satisfaction average by major."""
    try:
        df = get_df()
        filtered = filter_dataframe(df, facility, major, academic_year)
        
        if filtered.empty:
            return []
            
        major_stats = filtered.groupby('major')['satisfaction_score'].mean().reset_index()
        major_stats = major_stats.sort_values(by='satisfaction_score', ascending=False)
        
        return [
            {
                "major": row['major'],
                "average_score": round(row['satisfaction_score'], 2)
            }
            for _, row in major_stats.iterrows()
        ]
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/responses")
def get_responses(
    facility: str = Query(None),
    major: str = Query(None),
    academic_year: str = Query(None),
    q: str = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100)
):
    """Returns paginated student survey responses with dynamic search."""
    try:
        df = get_df()
        filtered = filter_dataframe(df, facility, major, academic_year)
        
        # Apply search query if present
        if q:
            q_lower = q.lower()
            filtered = filtered[
                filtered['student_id'].str.lower().str.contains(q_lower) |
                filtered['feedback_comment'].str.lower().str.contains(q_lower)
            ]
            
        total_count = len(filtered)
        
        # Calculate pagination
        start_idx = (page - 1) * limit
        end_idx = start_idx + limit
        
        paginated_df = filtered.iloc[start_idx:end_idx]
        
        # Format response lists
        responses = []
        for _, row in paginated_df.iterrows():
            responses.append({
                "student_id": row['student_id'],
                "academic_year": row['academic_year'],
                "major": row['major'],
                "facility_rated": row['facility_rated'],
                "satisfaction_score": int(row['satisfaction_score']),
                "satisfaction_level": row['satisfaction_level'],
                "timestamp": row['timestamp'].strftime("%Y-%m-%d %H:%M"),
                "feedback_comment": row['feedback_comment']
            })
            
        return {
            "total_records": total_count,
            "page": page,
            "limit": limit,
            "total_pages": int(np.ceil(total_count / limit)) if total_count > 0 else 0,
            "data": responses
        }
    except Exception as e:
        return {"error": str(e)}


class FeedbackSubmission(BaseModel):
    student_id: str = Field(..., min_length=3, max_length=20)
    academic_year: str = Field(...)
    major: str = Field(...)
    facility_rated: str = Field(...)
    satisfaction_score: int = Field(..., ge=1, le=5)
    feedback_comment: str = Field(..., min_length=5, max_length=500)

@app.post("/api/feedback")
def submit_feedback(submission: FeedbackSubmission):
    """Saves a new student feedback survey response to the CSV dataset."""
    try:
        if not os.path.exists(DATA_PATH):
            return {"error": "Dataset CSV not found."}
            
        # Read dataset, append new row, and write back
        df = pd.read_csv(DATA_PATH)
        
        new_row = {
            "student_id": submission.student_id,
            "academic_year": submission.academic_year,
            "major": submission.major,
            "facility_rated": submission.facility_rated,
            "satisfaction_score": int(submission.satisfaction_score),
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "feedback_comment": submission.feedback_comment
        }
        
        df = pd.concat([df, pd.DataFrame([new_row])], ignore_index=True)
        df.to_csv(DATA_PATH, index=False)
        
        return {"status": "success", "message": "Feedback submitted successfully."}
    except Exception as e:
        return {"error": str(e)}

# Mount the frontend directory to serve UI assets
frontend_dir = os.path.join(os.path.dirname(__file__), "..", "frontend")
if os.path.exists(frontend_dir):
    app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")
else:
    print(f"Warning: Frontend directory '{frontend_dir}' does not exist yet. Please create it.")
