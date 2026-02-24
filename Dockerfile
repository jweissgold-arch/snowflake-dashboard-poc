# Stage 1: Build the React frontend
FROM node:18-alpine AS frontend-build
WORKDIR /app
COPY client/package*.json ./
COPY client/ ./
RUN rm -rf node_modules
RUN npm install
RUN npm run build

# Stage 2: Final image with Python and Nginx
FROM python:3.11-slim

RUN apt-get update && apt-get install -y \
    nginx \
    supervisor \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY server/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install --no-cache-dir gunicorn

COPY server/ ./server/
RUN rm -rf server/venv

COPY --from=frontend-build /app/dist /usr/share/nginx/html

RUN echo 'server {\
    listen 3000;\
    server_name localhost;\
    root /usr/share/nginx/html;\
    index index.html;\
    \
    location / {\
        try_files $uri $uri/ /index.html;\
    }\
    \
    location /socket.io/ {\
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\
        proxy_set_header Host $host;\
        proxy_pass http://127.0.0.1:5000/socket.io/;\
        proxy_http_version 1.1;\
        proxy_set_header Upgrade $http_upgrade;\
        proxy_set_header Connection "upgrade";\
        proxy_buffering off;\
        proxy_cache_bypass $http_upgrade;\
        proxy_read_timeout 86400;\
    }\
}' > /etc/nginx/sites-available/default

RUN ln -sf /etc/nginx/sites-available/default /etc/nginx/sites-enabled/default

RUN echo '[supervisord]\n\
nodaemon=true\n\
user=root\n\
\n\
[program:nginx]\n\
command=nginx -g "daemon off;"\n\
autostart=true\n\
autorestart=true\n\
\n\
[program:flask]\n\
directory=/app/server\n\
command=gunicorn --worker-class gthread --threads 100 --timeout 600 --bind 0.0.0.0:5000 run:app\n\
autostart=true\n\
autorestart=true\n\
environment=PORT="5000",FLASK_DEBUG="false"\n\
stdout_logfile=/dev/stdout\n\
stdout_logfile_maxbytes=0\n\
stderr_logfile=/dev/stderr\n\
stderr_logfile_maxbytes=0' > /etc/supervisor/conf.d/supervisord.conf

EXPOSE 3000

CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
