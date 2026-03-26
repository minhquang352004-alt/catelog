FROM node:20.18.2-alpine

WORKDIR /app

COPY package*.json ./
RUN apk update \
	&& apk upgrade \
	&& npm install --omit=dev

COPY . .

ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", "src/server.js"]
