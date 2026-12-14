# =====================================================================
# Dharma Setu — Production Dockerfile
# Two-stage build: install + build frontend, then run a slim runtime.
# =====================================================================

# ---- Stage 1: build ---------------------------------------------------
FROM node:20-alpine AS build

WORKDIR /app

# Install build dependencies in a single layer
COPY package*.json ./
RUN npm ci --no-audit --no-fund

# Copy source and build the frontend bundle
COPY . .
RUN npm run build:prod

# ---- Stage 2: runtime -------------------------------------------------
FROM node:20-alpine AS runtime

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5000

# Copy production node_modules and build output from the build stage
COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/backend ./backend
COPY --from=build /app/project_docs ./project_docs
COPY --from=build /app/ARCHITECTURE.md /app/DEPLOYMENT.md /app/DHARMA_SETU_ALGORITHMIC_PATENT_SPECIFICATION.md ./
COPY --from=build /app/frontend/public/data ./frontend/public/data

# Drop privileges
RUN addgroup -S app && adduser -S app -G app && chown -R app:app /app
USER app

EXPOSE 5000

# Healthcheck against the readiness endpoint
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:5000/api/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "backend/index.js"]
