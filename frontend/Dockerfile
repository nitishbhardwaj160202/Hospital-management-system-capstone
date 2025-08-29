# Multi-stage build for production
FROM node:18-alpine AS build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including devDependencies for build)
RUN npm ci

# Copy source code
COPY . .

# Build the application for production
RUN npm run build:prod

# -------------------- Production Stage --------------------
FROM nginx:alpine AS production

# Copy built application from build stage
COPY --from=build /app/dist/hospital-management /usr/share/nginx/html

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]

# -------------------- Development Stage --------------------
FROM node:18-alpine AS development

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Install Angular CLI globally
RUN npm install -g @angular/cli@17

# Expose dev port
EXPOSE 4202

# Start Angular dev server on 4202
CMD ["ng", "serve", "--host", "0.0.0.0", "--port", "4202", "--proxy-config", "proxy.conf.json", "--disable-host-check"]
