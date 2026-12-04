FROM node:20-alpine
WORKDIR /app

# 复制所有代码（包括 package.json, 源码等）
COPY . .

# 安装依赖（全量安装）
RUN npm ci

# 在云端构建 Next.js（会自动生成 .next 目录）
RUN npm run build

# 暴露端口
EXPOSE 3000

# 启动
CMD ["npm", "start"]