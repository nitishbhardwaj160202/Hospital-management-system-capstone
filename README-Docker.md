# Hospital Management System - Docker Setup

This guide explains how to run the Hospital Management System using Docker.

## Prerequisites

- Docker and Docker Compose installed on your system
- Git (to clone the repository)

## Quick Start

### Development Environment

1. **Clone and navigate to the project:**
   ```bash
   cd hospital-management-system-FINAL
   ```

2. **Create environment file:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set your JWT secret key and other configurations.

3. **Start all services:**
   ```bash
   docker-compose up --build
   ```

4. **Access the application:**
   - Frontend: http://localhost:4200
   - Patient Service: http://localhost:5001
   - Appointment Service: http://localhost:5002
   - Doctor Service: http://localhost:5003

### Production Environment

1. **Set environment variables:**
   ```bash
   export JWT_SECRET_KEY="your-production-secret-key"
   ```

2. **Start production services:**
   ```bash
   docker-compose -f docker-compose.prod.yml up --build -d
   ```

3. **Access the application:**
   - Frontend: http://localhost (port 80)
   - APIs available through nginx proxy at `/api/`

## Services Overview

### Backend Services
- **Patient Service** (Port 5001): Manages patient data and authentication
- **Doctor Service** (Port 5003): Manages doctor information
- **Appointment Service** (Port 5002): Handles appointment scheduling

### Frontend
- **Angular Application**: Modern web interface with Bootstrap styling
- **Development**: Hot-reload enabled on port 4200
- **Production**: Nginx-served static files on port 80

## Docker Commands

### Development
```bash
# Start all services
docker-compose up

# Start services in background
docker-compose up -d

# Rebuild and start
docker-compose up --build

# Stop all services
docker-compose down

# View logs
docker-compose logs -f [service-name]

# Access service shell
docker-compose exec [service-name] sh
```

### Production
```bash
# Start production environment
docker-compose -f docker-compose.prod.yml up -d

# Stop production environment
docker-compose -f docker-compose.prod.yml down

# View production logs
docker-compose -f docker-compose.prod.yml logs -f
```

## Health Checks

All backend services include health check endpoints:
- Patient Service: http://localhost:5001/health
- Doctor Service: http://localhost:5003/health
- Appointment Service: http://localhost:5002/health

## Data Persistence

Data is persisted using Docker volumes:
- `patient-db`: Patient service database
- `doctor-db`: Doctor service database  
- `appointment-db`: Appointment service database

## Default Credentials

- **Username**: admin
- **Password**: admin123

## Environment Variables

Key environment variables (set in `.env` file):

- `JWT_SECRET_KEY`: Secret key for JWT token signing
- `FLASK_ENV`: Flask environment (development/production)
- `FLASK_DEBUG`: Enable/disable Flask debug mode

## Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 4200, 5001, 5002, 5003 are available
2. **Permission issues**: On Linux/Mac, you may need to adjust file permissions
3. **Build failures**: Clear Docker cache with `docker system prune -a`

### Logs and Debugging

```bash
# View all service logs
docker-compose logs

# View specific service logs
docker-compose logs patient-service

# Follow logs in real-time
docker-compose logs -f
```

### Rebuilding Services

```bash
# Rebuild specific service
docker-compose build patient-service

# Rebuild all services
docker-compose build

# Force rebuild (no cache)
docker-compose build --no-cache
```

## Development Workflow

1. Make code changes in your local files
2. Changes are automatically reflected in development containers (volume mounts)
3. For frontend changes, Angular dev server will hot-reload
4. For backend changes, Flask will auto-restart in debug mode

## Production Deployment

The production setup uses:
- Multi-stage Docker builds for optimized images
- Nginx for serving frontend and API proxying
- Resource limits for better performance
- Health checks for service monitoring
- Automatic restart policies

## Security Considerations

- Change default JWT secret key in production
- Use strong passwords for admin accounts
- Consider using HTTPS in production
- Regularly update Docker images
- Monitor service logs for security issues
