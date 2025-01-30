# Use the Node.js Alpine image
FROM node:18-alpine

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose the application port (adjust if the app uses a different port)
EXPOSE 4200

# Start the application
CMD ["npx", "nx", "serve", "buyer"]
