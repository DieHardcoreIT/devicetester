# Build Stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# RUN npm run build # Old command
RUN npx vite build   # New command: directly uses vite via npx

# Production Stage
FROM nginx:stable-alpine AS production
# Assuming vite's default output directory 'dist' is correct
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]