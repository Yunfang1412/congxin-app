"""从心 Web Demo - 端到端 API 验证脚本

自包含：自动启动 FastAPI 服务（若 8000 未被占用）→ 测试全部接口 → 关闭服务。
运行：python test_api.py
"""
import subprocess, time, urllib.request, json, sys, os
from urllib.parse import quote

BASE = "http://127.0.0.1:8000"
ROOT = os.path.dirname(os.path.abspath(__file__))
proc = None


def server_up():
    try:
        urllib.request.urlopen(BASE + "/", timeout=1)
        return True
    except Exception:
        return False


def get(path):
    return json.loads(urllib.request.urlopen(BASE + path).read())


def post(path, data):
    req = urllib.request.Request(
        BASE + path,
        data=json.dumps(data).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    return json.loads(urllib.request.urlopen(req).read())


# 启动或复用服务
if not server_up():
    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8000"],
        cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    for _ in range(20):
        time.sleep(0.5)
        if server_up():
            break
    else:
        print("❌ 服务启动失败")
        sys.exit(1)
    print("→ 已启动新服务")
else:
    print("→ 复用已有服务")

try:
    # 1. 首页
    code = urllib.request.urlopen(BASE + "/").status
    print(f"[1] GET /            首页状态码: {code}")

    # 2. chat - 编程类输入
    r = post("/api/chat", {"message": "我喜欢编程"})
    print(f"[2] POST /api/chat   输入「我喜欢编程」")
    print(f"    Agent 回复: {r['reply']}")
    print(f"    推荐专业: {[m['name'] for m in r['recommendations']]}")

    # 3. chat - 财务细心类输入
    r2 = post("/api/chat", {"message": "我喜欢和数字打交道，做事细心，喜欢规则清晰的工作"})
    print(f"[3] POST /api/chat   输入「喜欢数字、细心、规则清晰」")
    print(f"    Agent 回复: {r2['reply']}")
    print(f"    推荐专业: {[m['name'] for m in r2['recommendations']]}")

    # 4. 名片详情
    m = get("/api/major/" + quote("会计学"))
    print(f"[4] GET /api/major/会计学  方向={m['direction']}  verified={m['verified']}  summary长度={len(m['summary'])}")

    # 5. 知识模块
    mods = get("/api/modules/" + quote("会计学"))
    print(f"[5] GET /api/modules/会计学 {len(mods)}个模块, 首个「{mods[0]['title']}」")

    # 6. 路线图
    rm = get("/api/roadmap/" + quote("会计学"))
    note = rm.get("note") or (rm.get("content", "")[:30] + "…")
    print(f"[6] GET /api/roadmap/会计学 {note}")

    print("\n✅ 全部接口测试通过")
finally:
    if proc:
        proc.terminate()
        proc.wait()
        print("→ 服务已关闭")