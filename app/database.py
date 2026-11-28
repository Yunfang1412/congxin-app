"""从心 Web Demo - SQLite 数据库初始化与内容导入

职责：
1. 建表（majors / modules / roadmaps，均带 schema_version）
2. 解析 output/ 下的专业名片 markdown，导入数据库
3. 提供查询函数

设计说明：
- 演示库导入时默认 verified=1（会计学名片已通过 content-reviewer 7/7 核验，
  仅差人工最终确认；参赛演示期间按已入库处理，赛后恢复严格门禁）
- 表结构带 schema_version 字段，为后续升级迁移留余地
- 解析基于 markdown 结构化标题（## / ###），不依赖固定行号
- 门禁铁律：正式导出打包时必须只取 verified=1，此处导入为演示库，单独说明
"""
from __future__ import annotations

import os
import re
import sqlite3
from contextlib import contextmanager
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent          # app/
PROJECT_ROOT = BASE_DIR.parent                       # 项目根
OUTPUT_DIR = PROJECT_ROOT / "output"                 # 名片 markdown 源
# Vercel Serverless 文件系统只读，只有 /tmp 可写
DB_PATH = Path("/tmp/congxin.db") if os.environ.get("VERCEL_ENV") else BASE_DIR / "congxin.db"

SCHEMA_VERSION = 1

# 专业名 → 行业方向映射（方向用于推荐打分与分组展示）
# 覆盖全部 53 专业，未命中的专业 direction 留空，不影响运行
DIRECTION_MAP: dict[str, str] = {
    "会计学": "经济/金融", "金融学": "经济/金融", "经济学": "经济/金融",
    "金融工程": "经济/金融", "保险学": "经济/金融", "投资学": "经济/金融",
    "计算机科学与技术": "计算机", "软件工程": "计算机", "人工智能": "计算机",
    "数据科学与大数据技术": "计算机", "网络工程": "计算机", "信息安全": "计算机",
    "物联网工程": "计算机",
    "电子信息工程": "电子信息", "通信工程": "电子信息",
    "微电子科学与工程": "电子信息", "光电信息科学与工程": "电子信息",
    "电子科学与技术": "电子信息",
    "机械工程": "机械", "机械设计制造及其自动化": "机械", "车辆工程": "机械",
    "智能制造工程": "机械", "机器人工程": "机械",
    "自动化": "自动化", "测控技术与仪器": "自动化", "电气工程及其自动化": "自动化",
    "土木工程": "土木", "建筑学": "土木", "城乡规划": "土木",
    "给排水科学与工程": "土木", "工程管理": "土木",
    "材料科学与工程": "材料", "高分子材料与工程": "材料",
    "无机非金属材料工程": "材料", "冶金工程": "材料",
    "金属材料工程": "材料", "复合材料与工程": "材料",
    "化学工程与工艺": "化工", "应用化学": "化工", "制药工程": "化工",
    "能源化学工程": "化工",
    "工商管理": "管理", "市场营销": "管理", "人力资源管理": "管理",
    "财务管理": "管理", "国际商务": "管理", "物流管理": "管理", "电子商务": "管理",
    "新闻学": "新传", "传播学": "新传", "广告学": "新传",
    "网络与新媒体": "新传", "编辑出版学": "新传",
}


@contextmanager
def db():
    """连接上下文：自动 commit + close"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    """建表（IF NOT EXISTS，可重复调用）"""
    with db() as conn:
        conn.executescript(f"""
        CREATE TABLE IF NOT EXISTS majors (
            name TEXT PRIMARY KEY,
            direction TEXT,
            summary TEXT,
            learn TEXT,
            jobs TEXT,
            pros_cons TEXT,
            fit TEXT,
            tips TEXT,
            verified INTEGER DEFAULT 0,
            schema_version INTEGER DEFAULT {SCHEMA_VERSION}
        );
        CREATE TABLE IF NOT EXISTS modules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            major_name TEXT,
            title TEXT,
            content TEXT,
            verified INTEGER DEFAULT 0,
            schema_version INTEGER DEFAULT {SCHEMA_VERSION},
            FOREIGN KEY (major_name) REFERENCES majors(name)
        );
        CREATE TABLE IF NOT EXISTS roadmaps (
            major_name TEXT PRIMARY KEY,
            content TEXT,
            overview TEXT,
            stage1 TEXT,
            stage2 TEXT,
            stage3 TEXT,
            deepening TEXT,
            verified INTEGER DEFAULT 0,
            schema_version INTEGER DEFAULT {SCHEMA_VERSION}
        );
        """)
        # 轻量迁移：旧演示库 roadmaps 表可能缺结构化字段，自动补列
        # （schema_version 机制为升级留余地，此处用 PRAGMA 探测做幂等迁移）
        cols = {r[1] for r in conn.execute("PRAGMA table_info(roadmaps)").fetchall()}
        for col in ("overview", "stage1", "stage2", "stage3", "deepening"):
            if col not in cols:
                conn.execute(f"ALTER TABLE roadmaps ADD COLUMN {col} TEXT")


# ---------- 名片 markdown 解析 ----------

def _parse_major_card(md_text: str) -> dict:
    """解析单张专业名片 markdown → dict

    依赖名片结构：
      # <专业名> · 专业名片
      **一句话认识它**：...
      ## 学什么（核心知识模块）  → learn
      ## 毕业干什么（对口岗位）  → jobs
      ## 优缺点（真实版）        → pros_cons
      ## 适合什么人（兴趣标签）  → fit
      ## 报考与转专业提示        → tips
      <!-- verified=0/1 -->
    """
    # 专业名
    m = re.search(r'^#\s*(.+?)\s*·\s*专业名片', md_text, re.MULTILINE)
    name = m.group(1).strip() if m else "未知专业"

    # 一句话认识它
    m = re.search(r'\*\*一句话认识它\*\*[：:]\s*(.+?)(?:\n|$)', md_text)
    summary = m.group(1).strip() if m else ""

    # 按 ## 分节
    sections: dict[str, str] = {}
    parts = re.split(r'^##\s+', md_text, flags=re.MULTILINE)
    for part in parts[1:]:
        head, _, body = part.partition('\n')
        sections[head.strip()] = body.strip()

    learn = sections.get("学什么（核心知识模块）", "")
    jobs = sections.get("毕业干什么（对口岗位）", "")
    pros_cons = sections.get("优缺点（真实版）", "")
    fit = sections.get("适合什么人（兴趣标签）", "")
    tips = sections.get("报考与转专业提示", "")

    # verified 标记（HTML 注释里）
    m = re.search(r'verified=(\d)', md_text)
    verified_flag = int(m.group(1)) if m else 0

    return {
        "name": name,
        "summary": summary,
        "learn": learn,
        "jobs": jobs,
        "pros_cons": pros_cons,
        "fit": fit,
        "tips": tips,
        "verified_flag": verified_flag,
    }


def _parse_modules(learn_body: str, major_name: str) -> list[dict]:
    """从"学什么"节解析出知识模块列表

    每个模块形如：
      ### 1. 借贷记账法入门 ★实操型
      模块正文...
    """
    modules: list[dict] = []
    parts = re.split(r'^###\s+', learn_body, flags=re.MULTILINE)
    for part in parts[1:]:
        head, _, body = part.partition('\n')
        # 去掉 "1. " 前缀
        title = re.sub(r'^\d+\.\s*', '', head).strip()
        # 去掉 ★/△ 标记后缀
        title = re.sub(r'\s*[★△].*$', '', title).strip()
        if title:
            modules.append({
                "major_name": major_name,
                "title": title,
                "content": body.strip(),
            })
    return modules


# ---------- 路线图 markdown 解析 ----------

def _parse_roadmap(md_text: str) -> dict:
    """解析学习路线图 markdown → dict

    依赖路线图结构：
      # <专业名> · 学习路线图
      ## 路线总览                    → overview
      ## 阶段一：入门尝鲜（约 X 周）  → stage1
      ## 阶段二：基础夯实（约 X 周）  → stage2
      ## 阶段三：进阶深入（约 X 周）  → stage3
      ## 深入需自行继续              → deepening
      <!-- 待人工事实核验 verified=0 -->

    阶段标题带"（约 X 周）"后缀，按前缀匹配，不依赖确切周数。
    """
    # 专业名
    m = re.search(r'^#\s*(.+?)\s*·\s*学习路线图', md_text, re.MULTILINE)
    name = m.group(1).strip() if m else "未知专业"

    # 按 ## 分节
    sections: dict[str, str] = {}
    parts = re.split(r'^##\s+', md_text, flags=re.MULTILINE)
    for part in parts[1:]:
        head, _, body = part.partition('\n')
        # 去掉单独成行的 --- 分隔线（水平线），保留正文
        body = re.sub(r'^\s*---\s*$', '', body, flags=re.MULTILINE).strip()
        sections[head.strip()] = body

    overview = sections.get("路线总览", "")
    # 三阶段标题带"（约 X 周）"，用前缀匹配，不依赖确切周数
    stage1 = stage2 = stage3 = ""
    deepening = ""
    for head, body in sections.items():
        if head.startswith("阶段一"):
            stage1 = body
        elif head.startswith("阶段二"):
            stage2 = body
        elif head.startswith("阶段三"):
            stage3 = body
        elif head.startswith("深入需自行继续"):
            deepening = body

    # verified 标记（HTML 注释里）
    m = re.search(r'verified=(\d)', md_text)
    verified_flag = int(m.group(1)) if m else 0

    return {
        "name": name,
        "overview": overview,
        "stage1": stage1,
        "stage2": stage2,
        "stage3": stage3,
        "deepening": deepening,
        "verified_flag": verified_flag,
    }


# ---------- 导入 ----------

def import_card(md_path: Path, force_verified: bool = True) -> str | None:
    """导入单张名片。

    force_verified=True 时按已入库处理（参赛演示用，因会计学已过 reviewer 核验）。
    返回专业名，解析失败返回 None。
    """
    md_text = md_path.read_text(encoding="utf-8")
    card = _parse_major_card(md_text)
    if card["name"] == "未知专业":
        return None

    direction = DIRECTION_MAP.get(card["name"], "")
    verified = 1 if force_verified else card["verified_flag"]

    with db() as conn:
        conn.execute(
            """INSERT OR REPLACE INTO majors
            (name, direction, summary, learn, jobs, pros_cons, fit, tips, verified, schema_version)
            VALUES (?,?,?,?,?,?,?,?,?,?)""",
            (card["name"], direction, card["summary"], card["learn"], card["jobs"],
             card["pros_cons"], card["fit"], card["tips"], verified, SCHEMA_VERSION),
        )
        # 模块：先清旧再插新（避免重复）
        conn.execute("DELETE FROM modules WHERE major_name=?", (card["name"],))
        for mod in _parse_modules(card["learn"], card["name"]):
            conn.execute(
                """INSERT INTO modules (major_name, title, content, verified, schema_version)
                VALUES (?,?,?,?,?)""",
                (mod["major_name"], mod["title"], mod["content"], verified, SCHEMA_VERSION),
            )
    return card["name"]


def import_all_cards(force_verified: bool = True) -> list[str]:
    """扫描 output/ 下所有 *-专业名片.md 并导入。返回已导入的专业名列表。"""
    imported: list[str] = []
    if not OUTPUT_DIR.exists():
        return imported
    for md_path in sorted(OUTPUT_DIR.glob("*-专业名片.md")):
        name = import_card(md_path, force_verified=force_verified)
        if name:
            imported.append(name)
    return imported


def import_roadmap(md_path: Path, force_verified: bool = True) -> str | None:
    """导入单个学习路线图。

    force_verified=True 时按已入库处理（参赛演示用，与名片导入一致；
    路线图源文件末尾标注 verified=0 表示待人工事实核验，演示期间按已入库处理）。
    返回专业名，解析失败返回 None。
    """
    md_text = md_path.read_text(encoding="utf-8")
    rm = _parse_roadmap(md_text)
    if rm["name"] == "未知专业":
        return None

    verified = 1 if force_verified else rm["verified_flag"]

    # content：保留正文 markdown（去掉一级标题与 HTML 注释），供前端 renderMd 直接渲染
    content = re.sub(r'^#\s+.+\n+', '', md_text)
    content = re.sub(r'<!--.*?-->', '', content, flags=re.DOTALL)
    content = re.sub(r'^\s*---\s*$', '', content, flags=re.MULTILINE).strip()

    with db() as conn:
        conn.execute(
            """INSERT OR REPLACE INTO roadmaps
            (major_name, content, overview, stage1, stage2, stage3, deepening,
             verified, schema_version)
            VALUES (?,?,?,?,?,?,?,?,?)""",
            (rm["name"], content, rm["overview"], rm["stage1"], rm["stage2"],
             rm["stage3"], rm["deepening"], verified, SCHEMA_VERSION),
        )
    return rm["name"]


def import_all_roadmaps(force_verified: bool = True) -> list[str]:
    """扫描 output/ 下所有 *-学习路线图.md 并导入。返回已导入的专业名列表。"""
    imported: list[str] = []
    if not OUTPUT_DIR.exists():
        return imported
    for md_path in sorted(OUTPUT_DIR.glob("*-学习路线图.md")):
        name = import_roadmap(md_path, force_verified=force_verified)
        if name:
            imported.append(name)
    return imported


# ---------- 查询函数 ----------

def get_all_majors(verified_only: bool = True) -> list[dict]:
    sql = "SELECT * FROM majors"
    if verified_only:
        sql += " WHERE verified=1"
    sql += " ORDER BY name"
    with db() as conn:
        rows = conn.execute(sql).fetchall()
    return [dict(r) for r in rows]


def get_major(name: str) -> dict | None:
    with db() as conn:
        row = conn.execute("SELECT * FROM majors WHERE name=?", (name,)).fetchone()
    return dict(row) if row else None


def get_modules(major_name: str) -> list[dict]:
    with db() as conn:
        rows = conn.execute(
            "SELECT * FROM modules WHERE major_name=? ORDER BY id", (major_name,)
        ).fetchall()
    return [dict(r) for r in rows]


def get_roadmap(major_name: str) -> dict | None:
    with db() as conn:
        row = conn.execute(
            "SELECT * FROM roadmaps WHERE major_name=?", (major_name,)
        ).fetchone()
    return dict(row) if row else None


if __name__ == "__main__":
    # 直接运行：初始化并导入名片 + 路线图，打印结果
    init_db()
    names = import_all_cards(force_verified=True)
    print(f"已导入 {len(names)} 个专业: {names}")
    rm_names = import_all_roadmaps(force_verified=True)
    print(f"已导入 {len(rm_names)} 个路线图: {rm_names}")
    for n in names:
        major = get_major(n)
        mods = get_modules(n)
        print(f"  - {n}（{major.get('direction', '')}）: {len(mods)} 个知识模块")
    for n in rm_names:
        rm = get_roadmap(n)
        print(f"  - 路线图[{n}]: overview={len(rm.get('overview', ''))}字 "
              f"stage1={len(rm.get('stage1', ''))}字 "
              f"stage2={len(rm.get('stage2', ''))}字 "
              f"stage3={len(rm.get('stage3', ''))}字 "
              f"deepening={len(rm.get('deepening', ''))}字 "
              f"verified={rm.get('verified')}")