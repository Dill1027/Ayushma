FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-bookworm-slim
WORKDIR /app
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/dist dist
COPY --from=build /app/frontend/dist frontend/dist
COPY package.json ./
COPY backend/*.sql backend/
ENV NODE_ENV=production PORT=4080
USER node
EXPOSE 4080
CMD ["node","dist/server.js"]
