FROM node:20-alpine3.20

WORKDIR /app

COPY package*.json ./
COPY apps/shell/package.json apps/shell/
COPY apps/groups/package.json apps/groups/
COPY packages/ui/package.json packages/ui/
COPY packages/auth/package.json packages/auth/

RUN npm install

COPY . .

EXPOSE 5173 5174

CMD ["npm", "run", "dev"]
