FROM node:20

WORKDIR /app
COPY . .

RUN npm install

CMD ["node", "--loader", "ts-node/esm", "server.ts"]
