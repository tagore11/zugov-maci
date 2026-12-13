# syntax=docker/dockerfile:1
# Build context is this directory (apps/zugov-mvp). The app has its own lockfile
# and is not part of the pnpm workspace, so nothing from the monorepo is needed.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# The /ag rewrite onto the governance backend is fixed when the app is built,
# so the backend's address is a build argument, not something to change later.
ARG ZUGOV_API_URL=http://backend:3001
ENV ZUGOV_API_URL=$ZUGOV_API_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ARG ZUGOV_API_URL=http://backend:3001
ENV ZUGOV_API_URL=$ZUGOV_API_URL
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/package.json /app/next.config.ts ./
EXPOSE 3400
CMD ["node_modules/.bin/next", "start", "--port", "3400"]
