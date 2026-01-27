# 后端服务 Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

# 安装构建依赖
RUN apk add --no-cache openssl

# 复制依赖文件
COPY package*.json ./
COPY prisma ./prisma/

# 安装所有依赖
RUN npm install --legacy-peer-deps

# 生成 Prisma Client
RUN npx prisma generate

# 复制源代码
COPY . .

# 构建应用
RUN npm run build

# 生产镜像
FROM node:18-alpine AS production

WORKDIR /app

# 安装运行时依赖
RUN apk add --no-cache openssl

# 从 builder 复制所需文件（包含已生成的 Prisma Client）
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package*.json ./

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=3000

# 暴露端口
EXPOSE 3000

# 启动命令（NestJS 输出到 dist/src/）
CMD ["node", "dist/src/main.js"]
