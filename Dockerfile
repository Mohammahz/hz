# ============================================================
# Stage 1: Build the frontend and bundle the backend server
# ============================================================
FROM node:22-alpine AS build

WORKDIR /app

# Install dependencies (cached layer)
COPY package.json package-lock.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# ============================================================
# Stage 2: Production runtime
# ============================================================
FROM node:22-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Install only production dependencies (cached layer)
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy the built artifacts from the build stage
COPY --from=build /app/dist ./dist

# Non-root user for security
RUN addgroup -S app && adduser -S app -G app
USER app

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health > /dev/null || exit 1

CMD ["node", "dist/server.cjs"]