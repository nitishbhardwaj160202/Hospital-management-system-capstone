from flask import Flask, request, jsonify
from flask_cors import CORS
import logging
import json
import os

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# In-memory store with persistence
doctors = {}
doctor_counter = 1

# Data file for persistence
DATA_FILE = 'data/doctors.json'

def load_data():
    """Load doctors data from file"""
    global doctors, doctor_counter
    try:
        if os.path.exists(DATA_FILE):
            with open(DATA_FILE, 'r') as f:
                data = json.load(f)
                doctors = {int(k): v for k, v in data.get('doctors', {}).items()}
                doctor_counter = data.get('counter', 1)
        else:
            # Initialize with sample data
            initialize_sample_data()
    except Exception as e:
        logger.error(f"Error loading data: {str(e)}")
        initialize_sample_data()

def save_data():
    """Save doctors data to file"""
    try:
        os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
        with open(DATA_FILE, 'w') as f:
            json.dump({
                'doctors': doctors,
                'counter': doctor_counter
            }, f, indent=2)
    except Exception as e:
        logger.error(f"Error saving data: {str(e)}")

def initialize_sample_data():
    """Initialize with sample doctors"""
    global doctors, doctor_counter

    sample_doctors = [
        {
            "name": "Dr. Sarah Wilson",
            "specialization": "Cardiology",
            "available_times": [
                "2025-08-25 09:00", "2025-08-25 10:00", "2025-08-25 11:00",
                "2025-08-25 14:00", "2025-08-25 15:00", "2025-08-26 09:00",
                "2025-08-26 10:00", "2025-08-26 14:00"
            ]
        },
        {
            "name": "Dr. Robert Chen",
            "specialization": "Endocrinology",
            "available_times": [
                "2025-08-25 10:00", "2025-08-25 11:00", "2025-08-25 13:00",
                "2025-08-25 14:00", "2025-08-25 16:00", "2025-08-26 10:00",
                "2025-08-26 11:00", "2025-08-26 15:00"
            ]
        },
        {
            "name": "Dr. Emily Davis",
            "specialization": "Pulmonology",
            "available_times": [
                "2025-08-25 09:00", "2025-08-25 10:30", "2025-08-25 13:30",
                "2025-08-25 15:00", "2025-08-25 16:30", "2025-08-26 09:30",
                "2025-08-26 14:00", "2025-08-26 16:00"
            ]
        },
        {
            "name": "Dr. Michael Torres",
            "specialization": "Neurology",
            "available_times": [
                "2025-08-25 08:30", "2025-08-25 10:00", "2025-08-25 14:30",
                "2025-08-25 16:00", "2025-08-26 09:00", "2025-08-26 13:00"
            ]
        }
    ]

    doctors = {}
    doctor_counter = 1

    for doc_data in sample_doctors:
        doctor_id = doctor_counter
        doctors[doctor_id] = {
            "doctor_id": doctor_id,
            **doc_data
        }
        doctor_counter += 1

    save_data()
    logger.info(f"Initialized with {len(sample_doctors)} sample doctors")

# Load data on startup
load_data()

@app.route("/doctors", methods=["POST"])
def add_doctor():
    global doctor_counter

    try:
        data = request.get_json() or {}
        required = ["name", "specialization"]
        missing = [k for k in required if k not in data]

        if missing:
            return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

        # Validate available_times if provided
        available_times = data.get("available_times", [])
        if available_times and not isinstance(available_times, list):
            return jsonify({"error": "available_times must be a list of strings"}), 400

        doctor_id = doctor_counter
        doctors[doctor_id] = {
            "doctor_id": doctor_id,
            "name": data["name"],
            "specialization": data["specialization"],
            "available_times": available_times
        }
        doctor_counter += 1

        save_data()
        logger.info(f"Doctor added: {data['name']} (ID: {doctor_id})")

        return jsonify(doctors[doctor_id]), 201

    except Exception as e:
        logger.error(f"Error adding doctor: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/doctors", methods=["GET"])
def list_doctors():
    try:
        return jsonify(list(doctors.values())), 200
    except Exception as e:
        logger.error(f"Error listing doctors: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/doctors/<int:doctor_id>", methods=["GET"])
def get_doctor(doctor_id):
    try:
        d = doctors.get(doctor_id)
        if not d:
            return jsonify({"error": "Doctor not found"}), 404
        return jsonify(d), 200
    except Exception as e:
        logger.error(f"Error fetching doctor {doctor_id}: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/doctors/<int:doctor_id>", methods=["PUT"])
def update_doctor(doctor_id):
    try:
        d = doctors.get(doctor_id)
        if not d:
            return jsonify({"error": "Doctor not found"}), 404

        data = request.get_json() or {}

        # Partial update allowed
        if "name" in data:
            d["name"] = data["name"]
        if "specialization" in data:
            d["specialization"] = data["specialization"]
        if "available_times" in data:
            # Expect full list; replace in place
            if not isinstance(data["available_times"], list):
                return jsonify({"error": "available_times must be a list of strings"}), 400
            d["available_times"] = data["available_times"]

        save_data()
        logger.info(f"Doctor updated: {d['name']} (ID: {doctor_id})")

        return jsonify(d), 200

    except Exception as e:
        logger.error(f"Error updating doctor {doctor_id}: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/doctors/<int:doctor_id>", methods=["DELETE"])
def delete_doctor(doctor_id):
    try:
        if doctor_id not in doctors:
            return jsonify({"error": "Doctor not found"}), 404

        removed = doctors.pop(doctor_id)
        save_data()
        logger.info(f"Doctor deleted: {removed['name']} (ID: {doctor_id})")

        return jsonify({"message": "Doctor deleted successfully", "doctor": removed}), 200

    except Exception as e:
        logger.error(f"Error deleting doctor {doctor_id}: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/health", methods=["GET"])
def health_check():
    try:
        return jsonify({
            "status": "healthy",
            "service": "doctor-service",
            "doctors_count": len(doctors),
            "total_available_slots": sum(len(doc.get("available_times", [])) for doc in doctors.values())
        }), 200
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return jsonify({
            "status": "unhealthy",
            "service": "doctor-service",
            "error": str(e)
        }), 503

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5003, debug=True)