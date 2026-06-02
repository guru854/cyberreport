FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY prisma ./prisma
RUN npx prisma generate
COPY src ./src
COPY server.js .
RUN mkdir -p uploads
EXPOSE 5000
CMD ["node", "server.js"]
