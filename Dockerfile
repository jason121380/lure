# LURE 吸引力 v2 — Railway 部署用
FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# build 時連不到 DB 也不會失敗（自動改用內建內容）
RUN npm run build

FROM node:22-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000
COPY --from=build /app ./
EXPOSE 3000
# 啟動前：migration → 內容同步（data.ts → DB，不覆蓋後台修改）→ next start（監聽 $PORT）
CMD ["npm", "run", "start:prod"]
