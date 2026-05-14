FROM node:20-alpine

WORKDIR /app

# Install dependencies for sharp and better-sqlite3
RUN apk add --no-cache \
  python3 \
  make \
  g++ \
  vips-dev

COPY package*.json ./
RUN npm install

COPY . .

# Build frontend
RUN npm run build

# Create data directory
RUN mkdir -p data public/uploads

EXPOSE 3456 3457

ENV NODE_ENV=production
ENV PORT=3457

CMD ["npm", "run", "server:dev"]
