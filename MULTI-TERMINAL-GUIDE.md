# 多终端工作指南

## 快速开始

### 在当前 Mac 上推送到 GitHub

```bash
cd /Users/charlie/Desktop/Qoder/h5-survey

# 方法1: 使用 GitHub CLI (推荐)
gh repo create h5-survey --public --source=. --push

# 方法2: 手动设置
# 1. 在 GitHub.com 创建新仓库
# 2. 执行以下命令:
# git remote add origin https://github.com/你的用户名/h5-survey.git
# git branch -M main
# git push -u origin main
```

### 在新终端上继续工作

```bash
# 1. 克隆仓库
git clone https://github.com/你的用户名/h5-survey.git
cd h5-survey

# 2. 如果需要部署，安装 Vercel CLI
npm install -g vercel

# 3. 登录 Vercel (首次部署需要)
vercel login

# 4. 开始工作...
# 修改代码、添加图片等

# 5. 提交更改
git add .
git commit -m "描述更改"
git push

# 6. 重新部署
node .vercel-tmp/vercel-deploy.cjs
# 或
vercel --prod
```

## 日常同步流程

### 切换终端前（在离开的终端）
```bash
git add .
git commit -m "保存进度"
git push
```

### 开始工作时（在新的终端）
```bash
git pull
```

## 常用命令

```bash
# 查看状态
git status

# 查看更改
git diff

# 查看历史
git log --oneline

# 撤销未提交的更改
git checkout -- 文件名

# 查看远程仓库
git remote -v
```

## 项目结构

```
h5-survey/
├── index.html           # 主页面
├── survey.js            # JavaScript 逻辑
├── history.html         # 历史记录页面
├── images/              # 图片资源目录
│   ├── incisal_wear/   # 切端磨耗图片
│   ├── corner_shape/   # 切角形态图片
│   ├── ridge_texture/  # 边缘嵴纹理图片
│   ├── cervical_color/ # 颈缘颜色图片
│   └── README.md       # 图片说明
├── .vercel-tmp/         # Vercel 部署脚本
└── API-SERVER.md        # 后端API说明
```

## 添加图片

1. 将图片放入对应的 images 子目录
2. 按照 README.md 中的命名规则
3. 提交并推送：
   ```bash
   git add images/
   git commit -m "添加标准图片"
   git push
   ```
4. 重新部署：
   ```bash
   node .vercel-tmp/vercel-deploy.cjs
   ```

## 访问链接

- 生产环境: https://h5-survey.vercel.app
- 历史记录: https://h5-survey.vercel.app/history.html
