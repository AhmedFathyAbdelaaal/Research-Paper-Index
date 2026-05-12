FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy application files
COPY . .

# Set environment variables for the container
ENV PORT=3000
# Store the data file in a dedicated /app/data folder so we can easily map a persistent volume to it
ENV DATA_FILE=/app/data/data.json

# Expose the default port
EXPOSE 3000

# Run the Node.js server
CMD ["node", "server.js"]
