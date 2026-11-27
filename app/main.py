"""从心 Web Demo - FastAPI 入口

启动：python -m uvicorn app.main:app --reload
访问：http://localhost:8000

路由：
  POST /api/chat              对话推荐（用户兴趣 → Agent 回复 + 推荐专业）
  GET  /api/major/{name}      指定专业完整名片
  GET  /api/modules/{name}    指定专业知识模块列表
  GET  /api/roadmap/{name}    指定专业路线图
  GET  /                      前端对话界面
  /static/*                   静态资源
"""
from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from . import database, recommender

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时初始化数据库并导入 output/ 下的名片与路线图
    database.init_db()
    imported = database.import_all_cards(force_verified=True)
    print(f"[从心] 已导入 {len(imported)} 个专业: {imported}")
    imported_rm = database.import_all_roadmaps(force_verified=True)
    print(f"[从心] 已导入 {len(imported_rm)} 个路线图: {imported_rm}")
    yield


app = FastAPI(title="从心 Agent · 对话式专业发现", lifespan=lifespan)


class ChatRequest(BaseModel):
    message: str


@app.post("/api/chat")
def chat(req: ChatRequest):
    """对话推荐：用户描述兴趣 → Agent 回复 + 推荐专业列表"""
    majors = database.get_all_majors(verified_only=True)
    recs = recommender.recommend(req.message, majors)
    reply = recommender.agent_reply(req.message, recs)
    return {
        "reply": reply,
        "recommendations": [
            {
                "name": m["name"],
                "direction": m.get("direction", ""),
                "summary": m.get("summary", ""),
            }
            for _, m in recs
        ],
    }


@app.get("/api/major/{name}")
def get_major(name: str):
    """返回指定专业的完整名片内容"""
    major = database.get_major(name)
    if not major:
        raise HTTPException(status_code=404, detail="专业不存在")
    return major


@app.get("/api/modules/{major_name}")
def get_modules(major_name: str):
    """返回该专业的知识模块列表"""
    return database.get_modules(major_name)


@app.get("/api/roadmap/{major_name}")
def get_roadmap(major_name: str):
    """返回该专业的路线图（暂无则给友好提示）"""
    roadmap = database.get_roadmap(major_name)
    if not roadmap:
        return {
            "major_name": major_name,
            "content": "",
            "verified": 0,
            "note": "路线图生产中，敬请期待。先看看名片和入门模块，尝一口它的味道。",
        }
    return roadmap


@app.get("/")
def index():
    """前端对话界面"""
    return FileResponse(STATIC_DIR / "index.html")


# 静态资源挂载（放在最后，避免拦截 / 路由）
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")