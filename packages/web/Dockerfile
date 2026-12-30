# Build context is the repo root (pnpm workspace): docker build -f packages/web/Dockerfile .
FROM node:24-alpine AS base
RUN npm i -g pnpm@11.7.0
WORKDIR /repo
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY packages/web/package.json packages/web/

FROM base AS build
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_OUTPUT=standalone
RUN pnpm install --frozen-lockfile --filter web
COPY packages/web packages/web
# The owl clips are shared with the mobile app.
COPY packages/app/assets/mascot packages/app/assets/mascot
RUN pnpm --filter web build \
  # next/image is not used: its native library is 19 MB of dead weight.
  && rm -rf packages/web/.next/standalone/node_modules/.pnpm/sharp@* packages/web/.next/standalone/node_modules/.pnpm/@img+* \
  && apk add --no-cache binutils && strip -o /node "$(command -v node)"

# Plain Alpine plus the one binary the server needs: no npm, yarn or corepack. Same release as node:24-alpine.
FROM alpine:3.25 AS runtime
RUN apk add --no-cache libstdc++ && addgroup -g 1000 node && adduser -u 1000 -G node -D node
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build /node /usr/local/bin/node
COPY --from=build /repo/packages/web/.next/standalone ./
COPY --from=build /repo/packages/web/.next/static packages/web/.next/static
USER node
EXPOSE 3000
CMD ["node", "packages/web/server.js"]
