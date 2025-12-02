#!/usr/bin/env python3
"""Initialize default departments in the database"""

import requests
import json

API_BASE = "http://localhost:8000/api"

# Default departments
DEPARTMENTS = [
    {
        "name": "Public Works",
        "extension": "101",
        "email": "publicworks@municipality.gov"
    },
    {
        "name": "Sanitation",
        "extension": "102",
        "email": "sanitation@municipality.gov"
    },
    {
        "name": "Urban Planning",
        "extension": "103",
        "email": "planning@municipality.gov"
    },
    {
        "name": "Finance",
        "extension": "104",
        "email": "finance@municipality.gov"
    },
    {
        "name": "Customer Service",
        "extension": "100",
        "email": "service@municipality.gov"
    }
]

def create_departments():
    """Create default departments"""
    print("Creating departments...")
    
    for dept in DEPARTMENTS:
        try:
            response = requests.post(
                f"{API_BASE}/employees/departments",
                json=dept,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 201:
                result = response.json()
                print(f"✓ Created: {dept['name']} (ID: {result['department_id']})")
            elif response.status_code == 400 and "already exists" in response.text:
                print(f"⚠ Already exists: {dept['name']}")
            else:
                print(f"✗ Failed to create {dept['name']}: {response.status_code}")
                print(f"  Response: {response.text}")
        except Exception as e:
            print(f"✗ Error creating {dept['name']}: {e}")
    
    print("\nDone! Checking created departments...")
    
    # Verify departments were created
    try:
        response = requests.get(f"{API_BASE}/employees/departments/all")
        if response.status_code == 200:
            departments = response.json()
            print(f"\nTotal departments: {len(departments)}")
            for dept in departments:
                print(f"  - {dept['name']} (ID: {dept['department_id']}, Staff: {dept['staff_count']})")
        else:
            print(f"Failed to retrieve departments: {response.status_code}")
    except Exception as e:
        print(f"Error retrieving departments: {e}")

if __name__ == "__main__":
    create_departments()
