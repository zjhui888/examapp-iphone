# 中医肿瘤专硕｜西医肿瘤零基础学习库

面向中医背景肿瘤方向研究生的中文静态网站。MkDocs + Material，自带中文站内搜索，无后端、登录、表单采集或第三方分析脚本。

## 开发与检查

```sh
python -m pip install -r requirements.txt
mkdocs build --strict
mkdocs serve
```

本地访问 <http://127.0.0.1:8000/>。不能用 `file://` 双击首页来验证搜索，请通过本地 HTTP 或 GitHub Pages 访问。

## GitHub Pages

仓库 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**；提交到默认 `main` 分支后，工作流会构建和发布。独立站点使用 `SITE_URL` 环境变量适配实际 URL。本地站点产物由 `mkdocs build` 放到 `site/`。

模板与案例只可填写在院方授权环境或不对外的私有笔记中，不要向公开仓库提交真实病例、患者标识或有授权限制的指南全文。
