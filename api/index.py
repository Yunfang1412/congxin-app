"""Vercel Serverless 入口 — 导出 FastAPI app

Vercel 的 @vercel/python runtime 会自动检测 ASGI app 并用自带 adapter 运行。
"""
from app.main import app