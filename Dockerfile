# Build stage
FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source
COPY . .

# Build frontend
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install production dependencies only
COPY package*.json ./
RUN npm install --production && npm install tsx

# Copy build output and server source
COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server
COPY --from=build /app/package.json ./package.json

# Expose port
EXPOSE 5000

# Set environment variables (can be overridden at runtime)
ENV PORT=5000
ENV NODE_ENV=production

# Start the server
CMD ["npm", "run", "server"]
