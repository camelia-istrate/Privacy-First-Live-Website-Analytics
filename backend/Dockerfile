FROM node:24-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci

COPY backend/ ./
COPY tracking-sdk/tracker.js /tracking-sdk/tracker.js

RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npm run build

EXPOSE 3000

CMD ["npm", "start"]
