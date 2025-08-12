# React build stage
FROM node:20 AS builder
WORKDIR /app
COPY ./frontend ./
RUN npm install
RUN npm run build

# Nginx serving stage
FROM nginx:alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/certs /etc/nginx/certs
COPY --from=builder /app/dist /usr/share/nginx/html
