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

# Next.js inlines NEXT_PUBLIC_* values into the bundle at build time, and
# buyer prerenders Firebase-auth pages (/login, /forgot-password, /sso, ...),
# so a missing/empty key fails the build with auth/invalid-api-key. Pass the
# real project config via `docker build --build-arg ...` in CI; these
# placeholders only exist so a build without them still succeeds.
ARG NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyCI0build0verification0placeholder00000
ARG NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=ci-placeholder.firebaseapp.com
ARG NEXT_PUBLIC_FIREBASE_PROJECT_ID=ci-placeholder
ARG NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=ci-placeholder.appspot.com
ARG NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=000000000000
ARG NEXT_PUBLIC_FIREBASE_APP_ID=1:000000000000:web:0000000000000000000000
ARG NEXT_PUBLIC_FIREBASE_MEASURMENTID=G-0000000000
ENV NEXT_PUBLIC_FIREBASE_API_KEY=$NEXT_PUBLIC_FIREBASE_API_KEY \
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=$NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN \
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=$NEXT_PUBLIC_FIREBASE_PROJECT_ID \
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=$NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET \
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=$NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID \
    NEXT_PUBLIC_FIREBASE_APP_ID=$NEXT_PUBLIC_FIREBASE_APP_ID \
    NEXT_PUBLIC_FIREBASE_MEASURMENTID=$NEXT_PUBLIC_FIREBASE_MEASURMENTID

# buyer's webpack compile can exceed Node's default ~2GB heap and crash with
# "JavaScript heap out of memory" (see the mark-compact/allocation-failure
# trace this raises). Scoped to this RUN only, via inline env — not set as a
# persistent ENV, so it doesn't change the shipped container's runtime.
# Build the application for production
RUN NODE_OPTIONS="--max-old-space-size=4096" npx nx build buyer --prod

# Set the working directory to the build output directory
WORKDIR /app/dist/apps/buyer/.next

# Expose the application port (default Next.js port is 3000)
EXPOSE 4200

# Drop root: run the app as the unprivileged built-in "node" user
USER node

# Start the application
CMD ["npx", "next", "start"]
