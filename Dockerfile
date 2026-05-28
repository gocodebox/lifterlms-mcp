FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY src ./src
USER node
ENTRYPOINT ["node", "src/index.js"]
