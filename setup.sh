#!/bin/bash

echo "🏥 Hospital Management System - Complete Setup"
echo "=============================================="

# Check prerequisites
if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker first."
    echo "   Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose not found. Please install Docker Compose first."
    echo "   Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Prerequisites check passed"
echo ""

# Clean up existing containers
echo "🧹 Cleaning up existing containers..."
docker-compose down --remove-orphans --volumes

# Build and start services
echo "🔨 Building and starting all services..."
docker-compose up --build -d

# Wait for services to start
echo "⏳ Waiting for services to initialize..."
sleep 30

# Health checks
echo "🔍 Checking service health..."
echo ""

services=("patient-service:5001" "doctor-service:5003" "appointment-service:5002")
for service in "${services[@]}"; do
    IFS=':' read -ra ADDR <<< "$service"
    service_name="${ADDR[0]}"
    port="${ADDR[1]}"

    if curl -f http://localhost:$port/health &>/dev/null; then
        echo "✅ $service_name is healthy (Port $port)"
    else
        echo "❌ $service_name is not responding (Port $port)"
    fi
done

echo ""
echo "🎉 Hospital Management System is now running!"
echo ""
echo "🌐 Access Points:"
echo "   📱 Frontend Application:   http://localhost:4200"
echo "   🏥 Patient Service API:    http://localhost:5001"
echo "   👨‍⚕️ Doctor Service API:     http://localhost:5003"
echo "   📅 Appointment Service API: http://localhost:5002"
echo ""
echo "📊 Sample Data:"
echo "   The system includes sample patients, doctors, and appointments"
echo ""
echo "🔧 Management Commands:"
echo "   View logs:     docker-compose logs [service-name]"
echo "   Stop system:   docker-compose down"
echo "   Restart:       docker-compose restart [service-name]"
echo "   Rebuild:       docker-compose up --build"
echo ""
echo "📋 Service Status:"
docker-compose ps

echo ""
echo "🚀 Setup complete! Your Hospital Management System is ready to use."
echo "📚 Check the README.md for detailed usage instructions."