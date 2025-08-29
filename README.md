# Hospital Management System - Full Stack Application

A comprehensive Hospital Management System built with Flask microservices backend and Angular frontend.

## 🏗️ Architecture

### Backend Services (Flask)
- **Patient Service** (Port 5001): SQLite database for patient management
- **Doctor Service** (Port 5003): In-memory storage for doctor management
- **Appointment Service** (Port 5002): Inter-service communication for appointment booking

### Frontend (Angular)
- **Responsive Dashboard**: Real-time statistics and overview
- **Patient Management**: Complete CRUD operations
- **Doctor Management**: Manage doctors and availability
- **Appointment Booking**: Smart booking with department selection

## 🚀 Quick Start

### Option 1: Docker (Recommended)
```bash
# Clone/extract the project
cd hospital-management-system

# Start all services
docker-compose up --build

# Access the application
# Frontend: http://localhost:4200
# Backend APIs: 5001, 5002, 5003
```

### Option 2: Manual Setup

#### Backend Services
```bash
# Terminal 1 - Patient Service
cd backend/patient-service
pip install -r requirements.txt
python app.py

# Terminal 2 - Doctor Service
cd backend/doctor-service  
pip install -r requirements.txt
python app.py

# Terminal 3 - Appointment Service
cd backend/appointment-service
pip install -r requirements.txt
python app.py
```

#### Frontend
```bash
cd frontend
npm install
ng serve
```

## 📊 Features

### Patient Management
- ✅ Add, edit, delete patients
- ✅ SQLite database storage
- ✅ Form validation
- ✅ Search and filter

### Doctor Management
- ✅ Manage doctor profiles
- ✅ Set specializations
- ✅ Configure available time slots
- ✅ Real-time availability updates

### Appointment Booking
- ✅ Department-based selection
- ✅ Patient validation via inter-service calls
- ✅ Doctor availability checking
- ✅ Automatic slot management

### Dashboard
- ✅ Real-time statistics
- ✅ Recent activity
- ✅ Appointment overview
- ✅ Responsive design

## 🔧 Technology Stack

**Backend:**
- Flask 2.3.2
- SQLAlchemy 3.0.5
- SQLite Database
- Inter-service HTTP communication
- CORS enabled

**Frontend:**
- Angular 16
- TypeScript
- Bootstrap 5
- Font Awesome
- Reactive Forms
- HTTP Client

**DevOps:**
- Docker & Docker Compose
- Multi-container orchestration
- Volume persistence
- Health checks

## 📡 API Endpoints

### Patient Service (Port 5001)
- `GET /patients` - Get all patients
- `POST /patients` - Create patient
- `GET /patients/<id>` - Get specific patient
- `PUT /patients/<id>` - Update patient
- `DELETE /patients/<id>` - Delete patient

### Doctor Service (Port 5003)
- `GET /doctors` - Get all doctors
- `POST /doctors` - Create doctor
- `GET /doctors/<id>` - Get specific doctor
- `PUT /doctors/<id>` - Update doctor
- `DELETE /doctors/<id>` - Delete doctor

### Appointment Service (Port 5002)
- `GET /appointments` - Get all appointments
- `POST /appointments` - Create appointment
- `GET /appointments/<id>` - Get specific appointment
- `DELETE /appointments/<id>` - Delete appointment

## 🗄️ Database Schema

### Patients (SQLite)
```sql
CREATE TABLE patient (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(120) NOT NULL,
    age INTEGER NOT NULL,
    gender VARCHAR(10) NOT NULL,
    contact VARCHAR(50) UNIQUE NOT NULL
);
```

### Doctors (In-Memory)
```json
{
    "doctor_id": 1,
    "name": "Dr. Smith",
    "specialization": "Cardiology",
    "available_times": ["2025-08-25 10:00", "2025-08-25 11:00"]
}
```

### Appointments (In-Memory)
```json
{
    "appointment_id": 1,
    "patient_id": 1,
    "doctor_id": 1,
    "doctor_name": "Dr. Smith",
    "department": "Cardiology",
    "time_slot": "2025-08-25 10:00"
}
```

## 🔒 Security Features
- Input validation on all endpoints
- CORS configuration
- Error handling and logging
- SQL injection prevention
- XSS protection in frontend

## 📱 Responsive Design
- Mobile-first approach
- Bootstrap grid system
- Professional medical theme
- Accessible UI components

## 🧪 Testing

### Backend Testing
```bash
# Test Patient Service
curl -X GET http://localhost:5001/patients
curl -X POST http://localhost:5001/patients \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "age": 30, "gender": "Male", "contact": "+1234567890"}'

# Test Doctor Service
curl -X GET http://localhost:5003/doctors
curl -X POST http://localhost:5003/doctors \
  -H "Content-Type: application/json" \
  -d '{"name": "Dr. Smith", "specialization": "Cardiology", "available_times": ["2025-08-25 10:00"]}'

# Test Appointment Service
curl -X GET http://localhost:5002/appointments
curl -X POST http://localhost:5002/appointments \
  -H "Content-Type: application/json" \
  -d '{"patient_id": 1, "department": "Cardiology", "time_slot": "2025-08-25 10:00"}'
```

### Frontend Testing
```bash
cd frontend
ng test
ng e2e
```

## 🚀 Production Deployment

### Environment Configuration
- Configure production database URLs
- Set up environment variables
- Enable HTTPS
- Configure reverse proxy

### Docker Production
```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 📈 Monitoring & Logging
- Application logs in all services
- Error tracking and reporting
- Performance monitoring
- Health check endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

---

**Hospital Management System** - A modern, scalable healthcare management solution.