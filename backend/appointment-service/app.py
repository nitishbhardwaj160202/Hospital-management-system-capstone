from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import logging
import json
import os

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configuration
PATIENT_SERVICE_URL = os.environ.get("PATIENT_SERVICE_URL", "http://localhost:5001")
DOCTOR_SERVICE_URL = os.environ.get("DOCTOR_SERVICE_URL", "http://localhost:5003")

# In-memory appointment store with persistence
appointments = {}
appointment_counter = 1

# Data file for persistence
DATA_FILE = 'data/appointments.json'

def load_data():
    """Load appointments data from file"""
    global appointments, appointment_counter
    try:
        if os.path.exists(DATA_FILE):
            with open(DATA_FILE, 'r') as f:
                data = json.load(f)
                appointments = {int(k): v for k, v in data.get('appointments', {}).items()}
                appointment_counter = data.get('counter', 1)
        else:
            # Initialize with empty data
            appointments = {}
            appointment_counter = 1
            save_data()
    except Exception as e:
        logger.error(f"Error loading appointments data: {str(e)}")
        appointments = {}
        appointment_counter = 1

def save_data():
    """Save appointments data to file"""
    try:
        os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
        with open(DATA_FILE, 'w') as f:
            json.dump({
                'appointments': appointments,
                'counter': appointment_counter
            }, f, indent=2)
    except Exception as e:
        logger.error(f"Error saving appointments data: {str(e)}")

# Load data on startup
load_data()

def fetch_doctors():
    """Fetch all doctors from doctor service"""
    try:
        resp = requests.get(f"{DOCTOR_SERVICE_URL}/doctors", timeout=5)
        if resp.status_code != 200:
            raise RuntimeError("Doctor service unavailable")
        return resp.json()
    except requests.RequestException as e:
        logger.error(f"Error fetching doctors: {str(e)}")
        raise RuntimeError("Doctor service unavailable")

def fetch_patient(pid: int):
    """Fetch patient details from patient service"""
    try:
        resp = requests.get(f"{PATIENT_SERVICE_URL}/patients/{pid}", timeout=5)
        return resp
    except requests.RequestException as e:
        logger.error(f"Error fetching patient {pid}: {str(e)}")
        raise

def fetch_doctor(did: int):
    """Fetch doctor details from doctor service"""
    try:
        return requests.get(f"{DOCTOR_SERVICE_URL}/doctors/{did}", timeout=5)
    except requests.RequestException as e:
        logger.error(f"Error fetching doctor {did}: {str(e)}")
        raise

def update_doctor(did: int, payload: dict):
    """Update doctor information in doctor service"""
    try:
        return requests.put(f"{DOCTOR_SERVICE_URL}/doctors/{did}", json=payload, timeout=5)
    except requests.RequestException as e:
        logger.error(f"Error updating doctor {did}: {str(e)}")
        raise

@app.route("/appointments", methods=["POST"])
def create_appointment():
    global appointment_counter

    try:
        data = request.get_json() or {}

        # Required: patient_id, department, time_slot
        required = ["patient_id", "department", "time_slot"]
        missing = [k for k in required if k not in data]

        if missing:
            return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

        patient_id = data["patient_id"]
        department = data["department"]
        time_slot = data["time_slot"]

        # 1) Validate patient exists
        try:
            presp = fetch_patient(patient_id)
            if presp.status_code != 200:
                return jsonify({"error": "Patient not found"}), 404
            patient_data = presp.json()
        except Exception:
            return jsonify({"error": "Patient service unavailable"}), 503

        # 2) Get all doctors, filter by department (specialization)
        try:
            all_doctors = fetch_doctors()
        except Exception as e:
            return jsonify({"error": str(e)}), 503

        dept_doctors = [
            d for d in all_doctors
            if d.get("specialization", "").lower() == department.lower()
        ]

        if not dept_doctors:
            return jsonify({"error": f"No doctors available in {department}"}), 404

        # 3) Find a doctor with requested time_slot available
        assigned = None
        
        # Parse the time_slot into date and time components
        time_slot_parts = time_slot.split(" ")
        if len(time_slot_parts) != 2:
            return jsonify({"error": "Invalid time slot format. Expected 'YYYY-MM-DD HH:MM'"}), 400
            
        date, time = time_slot_parts
        
        # First check using the new time_slots structure
        for d in dept_doctors:
            time_slots = d.get("time_slots", {})
            if date in time_slots and time in time_slots[date]:
                assigned = d
                break
        
        # Fallback to the old method if no doctor found
        if not assigned:
            for d in dept_doctors:
                if time_slot in d.get("available_times", []):
                    assigned = d
                    break

        if not assigned:
            return jsonify({"error": f"No available doctor in {department} at {time_slot}"}), 409

        doctor_id = assigned["doctor_id"]

        # 4) Remove slot from doctor's availability (optimistic update)
        new_times = [t for t in assigned.get("available_times", []) if t != time_slot]
        doc_update_payload = {
            "name": assigned["name"],
            "specialization": assigned["specialization"],
            "available_times": new_times
        }

        try:
            uresp = update_doctor(doctor_id, doc_update_payload)
            if uresp.status_code != 200:
                return jsonify({"error": "Failed to reserve doctor slot"}), 503
        except Exception:
            return jsonify({"error": "Failed to update doctor availability"}), 503

        # 5) Save appointment (prevent double-book in our store as guard)
        for appt in appointments.values():
            if appt["doctor_id"] == doctor_id and appt["time_slot"] == time_slot:
                # Return slot back (rollback)
                try:
                    update_doctor(doctor_id, assigned)  # restore original doc payload
                except Exception:
                    pass  # Log but don't fail the request
                return jsonify({"error": "Doctor already booked at this time"}), 409

        appt_id = appointment_counter
        appointments[appt_id] = {
            "appointment_id": appt_id,
            "patient_id": patient_id,
            "patient_name": patient_data.get("name", f"Patient {patient_id}"),
            "doctor_id": doctor_id,
            "doctor_name": assigned["name"],
            "department": department,
            "time_slot": time_slot,
            "status": "Confirmed"
        }

        appointment_counter += 1
        save_data()

        logger.info(f"Appointment created: Patient {patient_id} with Dr. {assigned['name']} at {time_slot}")

        return jsonify(appointments[appt_id]), 201

    except Exception as e:
        logger.error(f"Error creating appointment: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/appointments", methods=["GET"])
def list_appointments():
    try:
        return jsonify(list(appointments.values())), 200
    except Exception as e:
        logger.error(f"Error listing appointments: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/appointments/<int:appointment_id>", methods=["GET"])
def get_appointment(appointment_id):
    try:
        appt = appointments.get(appointment_id)
        if not appt:
            return jsonify({"error": "Appointment not found"}), 404
        return jsonify(appt), 200
    except Exception as e:
        logger.error(f"Error fetching appointment {appointment_id}: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/appointments/<int:appointment_id>", methods=["DELETE"])
def delete_appointment(appointment_id):
    try:
        appt = appointments.pop(appointment_id, None)
        if not appt:
            return jsonify({"error": "Appointment not found"}), 404

        # Restore the time_slot to the doctor's availability
        try:
            dresp = fetch_doctor(appt["doctor_id"])
            if dresp.status_code == 200:
                doc = dresp.json()
                times = doc.get("available_times", [])
                if appt["time_slot"] not in times:
                    times.append(appt["time_slot"])
                    times.sort()  # Keep times sorted

                payload = {
                    "name": doc["name"],
                    "specialization": doc["specialization"],
                    "available_times": times
                }

                update_doctor(doc["doctor_id"], payload)
                logger.info(f"Restored time slot {appt['time_slot']} for doctor {doc['name']}")
        except Exception as e:
            logger.error(f"Error restoring doctor availability: {str(e)}")
            # Don't fail the deletion if we can't restore the slot

        save_data()
        logger.info(f"Appointment deleted: ID {appointment_id}")

        return jsonify({"message": "Appointment deleted successfully", "appointment": appt}), 200

    except Exception as e:
        logger.error(f"Error deleting appointment {appointment_id}: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/health", methods=["GET"])
def health_check():
    try:
        # Test connectivity to other services
        services_status = {
            "patient_service": "unknown",
            "doctor_service": "unknown"
        }

        try:
            presp = requests.get(f"{PATIENT_SERVICE_URL}/health", timeout=2)
            services_status["patient_service"] = "connected" if presp.status_code == 200 else "error"
        except:
            services_status["patient_service"] = "disconnected"

        try:
            dresp = requests.get(f"{DOCTOR_SERVICE_URL}/health", timeout=2)
            services_status["doctor_service"] = "connected" if dresp.status_code == 200 else "error"
        except:
            services_status["doctor_service"] = "disconnected"

        return jsonify({
            "status": "healthy",
            "service": "appointment-service",
            "appointments_count": len(appointments),
            "services": services_status
        }), 200

    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return jsonify({
            "status": "unhealthy",
            "service": "appointment-service",
            "error": str(e)
        }), 503

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5002, debug=True)