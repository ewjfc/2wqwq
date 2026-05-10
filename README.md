# 人生不过三万天 Web App

这是可部署到 Vercel 的静态网页版本，不依赖服务器，不依赖构建工具，数据保存在浏览器本地 `localStorage`。

## 本地预览

```bash
python3 -m http.server 4173
```

然后打开：

```text
http://localhost:4173
```

## 部署到 Vercel

如果本机已安装并登录 Vercel CLI：

```bash
vercel --prod
```

如果没有安装：

```bash
npm i -g vercel
vercel login
vercel --prod
```

