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

# Build the application for production
RUN npx nx build buyer --prod

# Set the working directory to the build output directory
WORKDIR /app/dist/apps/buyer/.next

# Expose the application port (default Next.js port is 3000)
EXPOSE 4200

# Drop root: run the app as the unprivileged built-in "node" user
USER node

# Start the application
CMD ["npx", "next", "start"]
