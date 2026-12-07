# Multi-stage Dockerfile for Digital Identity Verification Client (repo-root build context)
FROM node:20-alpine AS build
WORKDIR /app
COPY client/package*.json ./
RUN npm install
COPY client/ .

# VITE_API_BASE_URL is baked into the bundle at build time
ARG VITE_API_BASE_URL=http://localhost:8080
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# Stage 2: Serve via Nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
RUN printf 'server {\n    listen 8080;\n    server_name _;\n    root /usr/share/nginx/html;\n    index index.html;\n\n    location / {\n        try_files $uri $uri/ /index.html;\n    }\n}\n' > /etc/nginx/conf.d/default.conf

EXPOSE 8080
RUN printf '%s\n' \
  '#!/bin/sh' \
  'API_URL="${API_BASE_URL:-${VITE_API_BASE_URL:-}}"' \
  'if [ -n "$API_URL" ]; then' \
  '  printf "window.__ENV__ = { API_BASE_URL: \"%s\", VITE_API_BASE_URL: \"%s\" };\n" "$API_URL" "$API_URL" > /usr/share/nginx/html/env.js' \
  'else' \
  '  printf "window.__ENV__ = {};\n" > /usr/share/nginx/html/env.js' \
  'fi' \
  'exec nginx -g "daemon off;"' \
  > /docker-entrypoint.sh && chmod +x /docker-entrypoint.sh
ENTRYPOINT ["/docker-entrypoint.sh"]
