# ---- Football pitch booking app ----
FROM node:20-alpine

WORKDIR /app

# Install dependencies first so Docker can cache this layer
COPY package*.json ./
RUN npm ci --omit=dev

# Copy the rest of the project
COPY . .

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "server.js"]
