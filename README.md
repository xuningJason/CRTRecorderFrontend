# CRTRecorderFrontend

库仑特记账管理系统前端，基于 Vue 2、Element UI 和若依后台框架，提供项目与合同管理、支出记录、发票管理、回款及年度金额统计，支持附件上传、预览和下载。

## 本地运行

安装 Node.js 和 npm 后，在项目根目录执行：

```bash
npm install
npm run dev
```

较新版本 npm 如遇到旧工具链的依赖版本冲突，可使用 `npm install --legacy-peer-deps` 安装。

默认访问 http://localhost:80，以终端实际输出地址为准。需要连接可用的后端服务：

- `.env.development`：开发环境接口地址（`VUE_APP_BASE_API`）。
- `vue.config.js`：开发端口及代理配置，代理目标默认为 `http://localhost:8080`。

## 生产打包

确认 `.env.production` 中的接口配置后执行：

```bash
npm run build:prod
```

产物输出到 `dist/`，部署至 Web 服务器的 `/administration/` 路径。若部署路径不同，需修改 `vue.config.js` 中的 `publicPath` 后重新打包。生产环境的接口访问或反向代理需在部署环境配置，开发代理不会随打包生效。

## 其他命令

```bash
npm run build:stage # 测试环境打包，使用 .env.staging
npm run lint        # 代码检查
```

项目开发进度、接口约定及待验证事项见 [AGENTS.md](AGENTS.md)，后续开发时持续维护。
