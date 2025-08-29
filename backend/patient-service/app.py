from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
import logging
import os
import datetime as dt
import bcrypt
import jwt

app = Flask(__name__)
CORS(app)

# Database configuration (ensure directory exists and use absolute path)
BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')
os.makedirs(DATA_DIR, exist_ok=True)
DB_PATH = os.path.join(DATA_DIR, 'patients.db')
app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{DB_PATH}"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    age = db.Column(db.Integer, nullable=False)
    gender = db.Column(db.String(10), nullable=False)
    contact = db.Column(db.String(50), unique=True, nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "age": self.age,
            "gender": self.gender,
            "contact": self.contact
        }

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.LargeBinary, nullable=False)

# Create tables and sample data
with app.app_context():
    db.create_all()

    # Add sample data if database is empty
    if Patient.query.count() == 0:
        sample_patients = [
            Patient(name="John Doe", age=35, gender="Male", contact="+1234567890"),
            Patient(name="Jane Smith", age=28, gender="Female", contact="+1234567891"),
            Patient(name="Mike Johnson", age=42, gender="Male", contact="+1234567892"),
            Patient(name="Sarah Wilson", age=31, gender="Female", contact="+1234567893")
        ]

        for patient in sample_patients:
            db.session.add(patient)

        db.session.commit()
        logger.info("Sample patients added to database")

    # Seed default admin if not present
    if User.query.filter_by(username="admin").first() is None:
        pwd = bcrypt.hashpw(b"admin123", bcrypt.gensalt())
        db.session.add(User(username="admin", password_hash=pwd))
        db.session.commit()
        logger.info("Seeded default admin user")

def create_token(username: str) -> str:
    payload = {
        "sub": username,
        "iat": int(dt.datetime.utcnow().timestamp()),
        "exp": int((dt.datetime.utcnow() + dt.timedelta(hours=12)).timestamp())
    }
    return jwt.encode(payload, os.environ.get("JWT_SECRET_KEY", "dev-secret"), algorithm="HS256")

def decode_token(token: str):
    try:
        return jwt.decode(token, os.environ.get("JWT_SECRET_KEY", "dev-secret"), algorithms=["HS256"])
    except jwt.PyJWTError:
        return None

@app.route("/auth/register", methods=["POST"])
def auth_register():
    data = request.get_json() or {}
    username = (data.get("username") or "").strip()
    password = (data.get("password") or "").encode()
    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400
    if User.query.filter_by(username=username).first():
        return jsonify({"error": "Username already exists"}), 409
    pwd_hash = bcrypt.hashpw(password, bcrypt.gensalt())
    db.session.add(User(username=username, password_hash=pwd_hash))
    db.session.commit()
    token = create_token(username)
    return jsonify({"token": token, "user": {"username": username}}), 201

@app.route("/auth/login", methods=["POST"])
def auth_login():
    data = request.get_json() or {}
    username = (data.get("username") or "").strip()
    password = (data.get("password") or "").encode()
    user = User.query.filter_by(username=username).first()
    if not user or not bcrypt.checkpw(password, user.password_hash):
        return jsonify({"error": "Invalid credentials"}), 401
    token = create_token(username)
    return jsonify({"token": token, "user": {"username": username}}), 200

@app.route("/auth/me", methods=["GET"])
def auth_me():
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return jsonify({"error": "Unauthorized"}), 401
    token = auth_header.split(" ", 1)[1]
    payload = decode_token(token)
    if not payload:
        return jsonify({"error": "Unauthorized"}), 401
    return jsonify({"user": {"username": payload.get("sub")}}), 200

@app.route("/patients", methods=["POST"])
def add_patient():
    try:
        data = request.get_json() or {}
        required = ["name", "age", "gender", "contact"]
        missing = [k for k in required if k not in data]

        if missing:
            return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

        # Validate age
        if not isinstance(data["age"], int) or data["age"] <= 0:
            return jsonify({"error": "Age must be a positive integer"}), 400

        # Validate gender
        if data["gender"] not in ["Male", "Female", "Other"]:
            return jsonify({"error": "Gender must be Male, Female, or Other"}), 400

        # Check if contact already exists
        existing_patient = Patient.query.filter_by(contact=data["contact"]).first()
        if existing_patient:
            return jsonify({"error": "Contact number already exists"}), 409

        p = Patient(
            name=data["name"],
            age=data["age"],
            gender=data["gender"],
            contact=data["contact"]
        )

        db.session.add(p)
        db.session.commit()

        logger.info(f"Patient added: {p.name} (ID: {p.id})")
        return jsonify({"message": "Patient added successfully", "id": p.id, "patient": p.to_dict()}), 201

    except Exception as e:
        logger.error(f"Error adding patient: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/patients", methods=["GET"])
def get_patients():
    try:
        patients = Patient.query.all()
        return jsonify([p.to_dict() for p in patients]), 200
    except Exception as e:
        logger.error(f"Error fetching patients: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/patients/<int:pid>", methods=["GET"])
def get_patient(pid):
    try:
        p = Patient.query.get(pid)
        if not p:
            return jsonify({"error": "Patient not found"}), 404
        return jsonify(p.to_dict()), 200
    except Exception as e:
        logger.error(f"Error fetching patient {pid}: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/patients/<int:pid>", methods=["PUT"])
def update_patient(pid):
    try:
        p = Patient.query.get(pid)
        if not p:
            return jsonify({"error": "Patient not found"}), 404

        data = request.get_json() or {}

        # Validate data if provided
        if "age" in data:
            if not isinstance(data["age"], int) or data["age"] <= 0:
                return jsonify({"error": "Age must be a positive integer"}), 400

        if "gender" in data:
            if data["gender"] not in ["Male", "Female", "Other"]:
                return jsonify({"error": "Gender must be Male, Female, or Other"}), 400

        if "contact" in data:
            # Check if contact already exists for another patient
            existing_patient = Patient.query.filter_by(contact=data["contact"]).first()
            if existing_patient and existing_patient.id != pid:
                return jsonify({"error": "Contact number already exists"}), 409

        # Update patient data
        p.name = data.get("name", p.name)
        p.age = data.get("age", p.age)
        p.gender = data.get("gender", p.gender)
        p.contact = data.get("contact", p.contact)

        db.session.commit()

        logger.info(f"Patient updated: {p.name} (ID: {p.id})")
        return jsonify({"message": "Patient updated successfully", "patient": p.to_dict()}), 200

    except Exception as e:
        logger.error(f"Error updating patient {pid}: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/patients/<int:pid>", methods=["DELETE"])
def delete_patient(pid):
    try:
        p = Patient.query.get(pid)
        if not p:
            return jsonify({"error": "Patient not found"}), 404

        patient_data = p.to_dict()
        db.session.delete(p)
        db.session.commit()

        logger.info(f"Patient deleted: {patient_data['name']} (ID: {pid})")
        return jsonify({"message": "Patient deleted successfully", "patient": patient_data}), 200

    except Exception as e:
        logger.error(f"Error deleting patient {pid}: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/health", methods=["GET"])
def health_check():
    try:
        # Check database connection
        db.session.execute(db.text('SELECT 1'))
        return jsonify({
            "status": "healthy",
            "service": "patient-service",
            "database": "connected",
            "patients_count": Patient.query.count()
        }), 200
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return jsonify({
            "status": "unhealthy",
            "service": "patient-service",
            "error": str(e)
        }), 503

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5001, debug=True)