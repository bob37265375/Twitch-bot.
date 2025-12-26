FROM node:18-slim
WORKDIR /app

# Install deps
COPY package.json package-lock.json* ./
RUN npm ci --only=production || npm i --only=production

# Copy files
COPY . .

ENV NODE_ENV=production

CMD ["npm", "start"]
