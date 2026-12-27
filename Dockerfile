# Use --build-arg MIRROR=docker.1ms.run to specify a mirror registry
ARG MIRROR

# CI overrides this stage with --build-context builder=... containing the verified /app/dist.
# Plain docker builds still compile the China site from source.
FROM ${MIRROR:+${MIRROR}/}node:24-alpine AS builder

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@10.13.1 --activate

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY docs-site/package.json ./docs-site/package.json

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build the Chinese mainland deployment
RUN pnpm build:cn && pnpm docs:verify

ARG MIRROR

# Stage 2: Production
FROM ${MIRROR:+${MIRROR}/}nginx:alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built files from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Precompress immutable bundles once. Keep the originals for clients without gzip.
RUN cd /usr/share/nginx/html && \
    find assets docs/_next/static -type f \( -name '*.js' -o -name '*.css' -o -name '*.svg' \) \
      -size +1024c -exec gzip -9k {} +

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
