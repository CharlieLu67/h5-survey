# 美学修复问卷 - 云端存储部署指南

## 概述
问卷已支持云端存储，需要配置后端API来接收和保存数据。

## 快速开始

### 方案1：使用 Node.js + Express（推荐）

#### 1. 初始化项目
```bash
mkdir survey-api && cd survey-api
npm init -y
npm install express cors body-parser
```

#### 2. 创建服务器文件 `server.js`
```javascript
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(bodyParser.json());

// 数据存储文件
const DATA_FILE = path.join(__dirname, 'survey-data.json');

// 读取数据
function readData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('读取数据失败:', error);
  }
  return [];
}

// 保存数据
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// 提交问卷接口
app.post('/api/survey/submit', (req, res) => {
  try {
    const surveyData = req.body;

    // 添加ID和服务器时间
    const record = {
      id: Date.now().toString(),
      ...surveyData,
      serverTime: new Date().toISOString()
    };

    // 读取现有数据
    const allData = readData();

    // 添加新记录
    allData.push(record);

    // 保存
    saveData(allData);

    console.log('收到新问卷提交:', record.id);

    res.json({
      success: true,
      message: '提交成功',
      id: record.id
    });
  } catch (error) {
    console.error('处理提交失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

// 查看历史记录接口（可选，需要认证）
app.get('/api/survey/history', (req, res) => {
  const allData = readData();
  res.json({
    success: true,
    count: allData.length,
    data: allData
  });
});

// 统计数据接口（可选）
app.get('/api/survey/stats', (req, res) => {
  const allData = readData();

  const stats = {
    totalSubmissions: allData.length,
    averageAge: 0,
    genderDistribution: {},
    colorPreferences: {}
  };

  // 计算平均年龄
  const ages = allData.filter(d => d.age).map(d => parseInt(d.age));
  if (ages.length > 0) {
    stats.averageAge = Math.round(ages.reduce((a, b) => a + b, 0) / ages.length);
  }

  // 性别分布
  allData.forEach(d => {
    if (d.gender) {
      stats.genderDistribution[d.gender] = (stats.genderDistribution[d.gender] || 0) + 1;
    }
  });

  // 颜色偏好
  allData.forEach(d => {
    if (d.color) {
      stats.colorPreferences[d.color] = (stats.colorPreferences[d.color] || 0) + 1;
    }
  });

  res.json({
    success: true,
    stats
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`问卷API服务器运行在 http://localhost:${PORT}`);
});
```

#### 3. 运行服务器
```bash
node server.js
```

#### 4. 更新前端配置
修改 `survey.js` 中的 `API_CONFIG`:
```javascript
const API_CONFIG = {
  submitUrl: 'http://localhost:3000/api/survey/submit',
  historyUrl: 'http://localhost:3000/api/survey/history'
};
```

---

### 方案2：使用 Python + Flask

#### 1. 安装依赖
```bash
pip install flask flask-cors
```

#### 2. 创建 `app.py`
```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

DATA_FILE = 'survey-data.json'

def read_data():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return []

def save_data(data):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

@app.route('/api/survey/submit', methods=['POST'])
def submit_survey():
    try:
        survey_data = request.json

        record = {
            'id': str(int(datetime.now().timestamp() * 1000)),
            **survey_data,
            'serverTime': datetime.now().isoformat()
        }

        all_data = read_data()
        all_data.append(record)
        save_data(all_data)

        print(f'收到新问卷提交: {record["id"]}')

        return jsonify({
            'success': True,
            'message': '提交成功',
            'id': record['id']
        })
    except Exception as e:
        print(f'处理提交失败: {e}')
        return jsonify({
            'success': False,
            'message': '服务器错误'
        }), 500

@app.route('/api/survey/history', methods=['GET'])
def get_history():
    all_data = read_data()
    return jsonify({
        'success': True,
        'count': len(all_data),
        'data': all_data
    })

if __name__ == '__main__':
    app.run(port=3000, debug=True)
```

#### 3. 运行
```bash
python app.py
```

---

### 方案3：使用云服务平台（无需自建服务器）

#### 选项A：使用 LeanCloud
1. 注册 LeanCloud 账号
2. 创建应用
3. 在前端使用 LeanCloud SDK 直接保存数据

#### 选项B：使用 Firebase
1. 创建 Firebase 项目
2. 启用 Firestore 数据库
3. 在前端使用 Firebase SDK

#### 选项C：使用 Vercel + Serverless Functions
1. 将项目部署到 Vercel
2. 使用 Vercel 的 API Routes
3. 连接数据库（如 MongoDB Atlas）

---

## 数据结构

提交的问卷数据格式：
```json
{
  "age": "25",
  "gender": "female",
  "occupation": "设计师",
  "habits": ["colored_drinks"],
  "makeup": "light",
  "camera_need": "daily_photo",
  "smile_curve": "3",
  "smile_tooth": "3",
  "realism": "5",
  "color": "1M1",
  "incisal_wear": "2",
  "corner_shape": "oval",
  "incisal_gap": "3",
  "ridge_texture": "4",
  "cervical_color": "4",
  "submitTime": "2026-06-09T12:00:00.000Z",
  "timestamp": 1717920000000
}
```

---

## 部署到生产环境

### 使用 Heroku（免费）
```bash
# 安装 Heroku CLI
# 登录
heroku login

# 创建应用
heroku create survey-api

# 部署
git push heroku main

# 获取URL
heroku apps:info
```

### 使用 Railway
1. 访问 https://railway.app
2. 连接 GitHub 仓库
3. 自动部署

### 使用阿里云/腾讯云
1. 购买云服务器
2. 安装 Node.js
3. 使用 PM2 管理进程
```bash
npm install -g pm2
pm2 start server.js --name survey-api
pm2 startup
pm2 save
```

---

## 安全建议

1. **添加认证**：使用 API Key 或 JWT
2. **速率限制**：防止滥用
3. **数据验证**：在后端再次验证数据
4. **HTTPS**：生产环境必须使用 HTTPS
5. **备份**：定期备份数据

---

## 测试

使用 curl 测试 API：
```bash
curl -X POST http://localhost:3000/api/survey/submit \
  -H "Content-Type: application/json" \
  -d '{
    "age": "25",
    "gender": "female",
    "color": "1M1"
  }'
```

---

## 常见问题

**Q: 本地测试时跨域怎么办？**
A: 确保后端已启用 CORS（示例代码已包含）

**Q: 数据保存在哪里？**
A: 默认保存在 `survey-data.json` 文件中，可以改为数据库

**Q: 如何导出Excel？**
A: 可以使用 `json2csv` 或 `exceljs` 库转换格式

---

## 联系方式
如有问题，请查看代码注释或参考官方文档。
