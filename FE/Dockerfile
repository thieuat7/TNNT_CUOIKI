# Stage 1: Build React App với Vite
# 👇 CẬP NHẬT: Nâng cấp lên node:20-alpine để sửa lỗi Vite requires Node 20+
FROM node:20-alpine as build

# Nhận biến từ docker-compose (Build time variables)
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

WORKDIR /app

# Copy package.json trước để tận dụng Docker layer caching
COPY package*.json ./

# Cài đặt dependencies
RUN npm install

# Copy toàn bộ source code
COPY . .

# Build ứng dụng
RUN npm run build

# Stage 2: Serve bằng Nginx
FROM nginx:alpine

# Copy kết quả build (folder dist) sang thư mục phục vụ của Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Copy cấu hình Nginx tùy chỉnh (Đảm bảo file này tồn tại trong project của bạn)
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]