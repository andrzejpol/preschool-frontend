FROM node:20-alpine3.20

WORKDIR /app

COPY package*.json ./
COPY apps/shell/package.json apps/shell/
COPY apps/groups/package.json apps/groups/
COPY apps/messages/package.json apps/messages/
COPY packages/ui/package.json packages/ui/
COPY packages/auth/package.json packages/auth/
COPY packages/i18n/package.json packages/i18n/

RUN npm install

COPY . .

EXPOSE 5173 5174 5175

CMD ["npm", "run", "dev"]
