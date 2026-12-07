FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev
COPY src ./src
ENV PORT=8787
ENV DB_PATH=/data/reclaim.sqlite
VOLUME /data
EXPOSE 8787
CMD ["node", "src/server.js"]
