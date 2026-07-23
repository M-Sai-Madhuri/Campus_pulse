import os
import random
import pandas as pd
from datetime import datetime, timedelta

def generate_synthetic_data(output_path="student_satisfaction.csv", num_records=600):
    """
    Generates a synthetic dataset of student satisfaction survey responses.
    """
    # Create target directory if it doesn't exist
    dir_name = os.path.dirname(output_path)
    if dir_name:
        os.makedirs(dir_name, exist_ok=True)
    
    # Selection lists
    majors = [
        "Computer Science", 
        "Mechanical Engineering", 
        "Business Administration", 
        "Psychology", 
        "Biology", 
        "Art & Design"
    ]
    
    academic_years = [
        "1st Year", 
        "2nd Year", 
        "3rd Year", 
        "4th Year", 
        "Postgraduate"
    ]
    
    facilities = [
        "Library", 
        "Cafeteria", 
        "Sports Center", 
        "Student Union", 
        "Computer Labs", 
        "Health Center"
    ]
    
    # Facility-specific satisfaction distributions (to make data realistic)
    # Weights for scores [1, 2, 3, 4, 5]
    facility_weights = {
        "Library": [0.02, 0.05, 0.15, 0.40, 0.38],      # Highly satisfied
        "Cafeteria": [0.20, 0.30, 0.25, 0.15, 0.10],    # Poor satisfaction
        "Sports Center": [0.05, 0.10, 0.20, 0.35, 0.30],# Good satisfaction
        "Student Union": [0.05, 0.15, 0.30, 0.30, 0.20],# Medium satisfaction
        "Computer Labs": [0.03, 0.07, 0.20, 0.45, 0.25],# High satisfaction
        "Health Center": [0.10, 0.15, 0.35, 0.25, 0.15] # Average satisfaction
    }
    
    # Comments based on satisfaction level
    comments_pool = {
        5: [
            "Excellent facilities and helpful staff!",
            "Exceeded my expectations, keep it up.",
            "Absolutely love using this facility. Highly recommended.",
            "Modern, clean, and extremely useful for my studies.",
            "Always a great experience here."
        ],
        4: [
            "Good service and clean environment.",
            "Very useful, though it gets a bit crowded during peak hours.",
            "Satisfied with the available resources.",
            "Staff is friendly and the equipment is in good condition.",
            "Great place, no major complaints."
        ],
        3: [
            "Decent, but there is definitely room for improvement.",
            "Average experience. Sometimes good, sometimes mediocre.",
            "Okay, but needs better maintenance.",
            "Services are standard, nothing exceptional.",
            "It's fine, but could be updated."
        ],
        2: [
            "Needs improvement. The service is too slow.",
            "Equipment is often broken or outdated.",
            "Understaffed and crowded. Not a great experience.",
            "Cleanliness could be much better.",
            "Dissatisfied with how this facility is managed."
        ],
        1: [
            "Terrible service. Needs immediate attention from the admin.",
            "Completely unusable. Frustrated with the lack of resources.",
            "Extremely dirty and outdated. Avoid if possible.",
            "Unfriendly staff and horrible facilities.",
            "Very disappointed. A waste of campus fees."
        ]
    }
    
    # Generate records
    data = []
    start_date = datetime.now() - timedelta(days=365) # past 12 months
    
    random.seed(42) # For reproducible data generation
    
    for idx in range(1, num_records + 1):
        student_id = f"STU-{2023 + random.randint(0, 2)}-{idx:04d}"
        academic_year = random.choice(academic_years)
        major = random.choice(majors)
        facility_rated = random.choice(facilities)
        
        # Pick score based on weights
        weights = facility_weights[facility_rated]
        satisfaction_score = random.choices([1, 2, 3, 4, 5], weights=weights)[0]
        
        # Pick realistic timestamp
        random_days = random.randint(0, 364)
        random_hours = random.randint(0, 23)
        random_minutes = random.randint(0, 59)
        timestamp = start_date + timedelta(days=random_days, hours=random_hours, minutes=random_minutes)
        
        # Select comment matching the score
        comment = random.choice(comments_pool[satisfaction_score])
        
        data.append({
            "student_id": student_id,
            "academic_year": academic_year,
            "major": major,
            "facility_rated": facility_rated,
            "satisfaction_score": satisfaction_score,
            "timestamp": timestamp.strftime("%Y-%m-%d %H:%M:%S"),
            "feedback_comment": comment
        })
        
    # Create DataFrame and save
    df = pd.DataFrame(data)
    # Sort by timestamp
    df = df.sort_values(by="timestamp").reset_index(drop=True)
    df.to_csv(output_path, index=False)
    print(f"Successfully generated {num_records} synthetic survey records at '{output_path}'.")

if __name__ == "__main__":
    generate_synthetic_data(output_path="student_satisfaction.csv", num_records=600)
