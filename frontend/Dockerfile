FROM node:22-alpine
RUN npm install -g serve@14.2.8
WORKDIR /app
COPY . .
EXPOSE 8080
CMD ["serve", "-l", "8080"]
