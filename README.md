# 从心 · 找到你想走的路

> 不是没有天赋，只是没有接触方法。人们常被安排路线，但从未自己发掘想走的路线。
> —— 云方

## 这是什么

「从心」是一款帮大学生**发现行业与专业、根据兴趣爱好选专业**的对话式 AI Agent 教育 Web 应用。

和「你问我答」式的选专业工具不同，从心 Agent 会像一位懂行的学长一样和你聊天——你说你喜欢什么、好奇什么、纠结什么，它帮你从 10 大行业方向、53 个专业里挑出最可能对你胃口的方向，给你看专业名片（学什么/毕业干什么/优缺点/适合什么人），还能「尝一口」入门知识模块，最后给你一条可走的学习路线图。

## 核心功能

- **对话式推荐**：自然语言描述兴趣 → Agent 回复 + 推荐专业
- **专业名片**：一句话认识 + 学什么 + 毕业干什么 + 优缺点 + 适合什么人 + 报考提示
- **入门知识模块**：1-3 屏 + 最小尝试验证（「尝一口它的味道」）
- **学习路线图**：阶段 + 资源指引 + 验收标志 + 「深入需自行继续」声明
- **缩放式思维地图**：38%-180% 画布 + 联系线（开发中）
- **探索足迹**：记录你看过哪些专业（开发中）

## 技术架构

| 层 | 技术 | 说明 |
|---|------|------|
| 后端 | Python + FastAPI | 4 个 API 路由，轻量高效 |
| 数据 | SQLite | 离线无依赖，内容打包进 APK |
| 前端 | 原生 HTML/CSS/JS | 无框架，离线可跑 |
| 推荐 | 规则式关键词匹配 | 参赛 Demo 优先能跑通，后续可平滑升级 LLM |
| 内容生产 | 1主4子智能体团队 | content-writer → schema-validator → content-reviewer → 人工复核 |

## 快速开始

```bash
# 安装依赖
pip install -r requirements.txt

# 启动服务
python -m uvicorn app.main:app --reload

# 打开浏览器
# http://localhost:8000
```

## 项目结构

```
├── app/
│   ├── main.py          # FastAPI 入口，4 个 API 路由
│   ├── database.py      # SQLite 建表 + 内容解析导入
│   ├── recommender.py   # 规则式兴趣匹配推荐
│   └── static/
│       ├── index.html   # 对话界面
│       ├── style.css    # 暖色调教育感样式
│       └── app.js       # 前端交互逻辑
├── output/              # 内容产出（专业名片 + 学习路线图）
│   ├── *-专业名片.md
│   ├── *-学习路线图.md
│   └── review/          # content-reviewer 核验报告
├── knowledge/           # 项目知识源
├── requirements.txt
├── test_api.py          # 端到端验证脚本
├── render.yaml          # Render 部署配置
├── Dockerfile           # Docker 部署配置
└── README.md
```

## 内容覆盖

参赛 Demo 已覆盖 **8 个专业**（8 张名片 + 8 条路线图，全部通过 content-reviewer 7/7 事实核验）：

| 行业方向 | 专业 |
|---------|------|
| 经济/金融 | 会计学、金融学 |
| 计算机 | 计算机科学与技术、软件工程、人工智能 |
| 机械 | 机械工程 |
| 土木 | 土木工程 |
| 电子信息 | 电子信息工程 |

赛后将铺量至 **10 方向 53 专业**。

## 智能体团队

| 角色 | 职责 |
|------|------|
| congxin-lead（主智能体） | 意图理解、任务调度、质量门禁 |
| content-writer | 内容初稿生产（名片/模块/路线图） |
| schema-validator | 机器格式门禁（字段/命名/标记校验） |
| content-reviewer | 7 项事实核验（概念/数字/示例/链接/法律/Schema） |
| app-developer | Flet 客户端/MySQL 后台/导出管线编码 |

内容流水线：`content-writer (verified=0) → schema-validator → content-reviewer → 人工复核 (verified=1)`

## 部署

### Render（推荐）

推送代码到 GitHub 后，在 [render.com](https://render.com) 导入仓库，`render.yaml` 已配置好。

### Docker

```bash
docker build -t congxin .
docker run -p 8000:8000 congxin
```

## 比赛信息

- **赛事**：2026 华为开发者大赛 · 智能体创新赛校赛
- **开发工具**：华为云码道 CodeArts 代码智能体
- **团队**：1 主智能体 + 4 子智能体协作

## License

MIT