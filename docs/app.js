/* 从心 · 纯静态版 — 推荐逻辑+数据加载+渲染，零后端依赖 */
(function () {
  "use strict";

  // ---- 兴趣关键词组（从 recommender.py 移植）----
  var INTEREST_GROUPS = {
    "编程开发": ["编程","代码","程序","开发","软件","算法","写代码","计算机","电脑","黑客","人工智能","ai","AI","机器学习","深度学习"],
    "数据财务": ["数字","数据","财务","会计","记账","账","报表","凭证","审计","成本","税","钱","算账","记账本"],
    "表格细心": ["表格","excel","Excel","细心","耐心","认真","核对","整理","规律","规则","准则","标准","细致"],
    "金融投资": ["金融","投资","股票","基金","理财","市场","经济","证券","银行","货币","期货"],
    "机械制造": ["机械","机器","制造","零件","工厂","加工","车床","机器人","设备","数控","3d打印","3D打印"],
    "建筑土木": ["建筑","土木","施工","结构","工程","房子","桥梁","道路","设计图","造价","测绘"],
    "电子通信": ["电子","信息","通信","信号","电路","硬件","芯片","单片机","plc","PLC","嵌入式","射频"],
    "创造表达": ["设计","创意","写作","表达","创造","艺术","文案","传播","媒体","广告","新闻"],
    "管理组织": ["管理","组织","领导","协调","沟通","团队","项目","策划","运营"],
    "化学材料": ["化学","材料","实验","反应","合成","高分子","金属","晶体","纳米"]
  };

  var MAJOR_INTEREST = {
    "会计学": ["数据财务","表格细心","金融投资"],
    "金融学": ["金融投资","数据财务"],
    "金融工程": ["金融投资&","数据财务","编程开发"],
    "经济学": ["金融投资","数据财务"],
    "计算机科学与技术": ["编程开发"],
    "软件工程(": ["编程开发"],
    "人工智能": ["编程开发","数据财务"],
    "数据科学与大数据技术": ["编程开发","数据财务"],
    "信息安全": ["编程开发"],
    "机械工程": ["机械制造"],
    "机械设计制造及其自动化": ["机械制造"],
    "机器人工程": ["机械制造","编程开发"],
    "自动化": ["电子通信","机械制造"],
    "电气工程及其自动化": ["电子通信"],
    "土木工程": ["建筑土木"],
    "建筑学": ["建筑土木","创造表达"],
    "电子信息工程": ["电子通信"],
    "通信工程": ["电子通信"],
    "材料科学与工程": ["化学材料"],
    "化学工程与工艺": ["化学材料"],
    "工商管理": ["管理组织"],
    "市场营销": ["管理组织","创造表达"],
    "新闻学": ["创造表达"],
    "广告学": ["创造表达","管理组织"]
  };

  // ---- 推荐逻辑 ----
  function hitGroups(text) {
    var hits = {};
    for (var g in INTEREST_GROUPS) {
      var kws = INTEREST_GROUPS[g];
      for (var i = 0; i < kws.length; i++) {
        if (text.indexOf(kws[i]) >= 0) { hits[g] = true; break; }
      }
    }
    return hits;
  }

  function recommend(text, majors, topN) {
    topN = topN || 3;
    if (!majors.length) return [];
    var hits = hitGroups(text);
    var scored = majors.map(function (m) {
      var score = 0;
      var mg = MAJOR_INTEREST[m.name] || [];
      for (var i = 0; i < mg.length; i++) { if (hits[mg[i]]) score += 5; }
      var doc = (m.name||"") + (m.direction||"") + (m.summary||"") + (m.fit||"");
      for (var g in INTEREST_GROUPS) {
        var kws = INTEREST_GROUPS[g];
        for (var j = 0; j < kws.length; j++) {
          if (text.indexOf(kws[j]) >= 0 && doc.indexOf(kws[j]) >= 0) score += 2;
        }
      }
      for (var k = 0; k < text.length; k++) {
        var ch = text[k];
        if (ch >= "\u4e00" && ch <= "\u9fff" && (m.summary||"").indexOf(ch) >= 0) score += 1;
      }
      return { score: score, major: m };
    });
    scored.sort(function (a, b) { return b.score - a.score || a.major.name.localeCompare(b.major.name); });
    return scored.slice(0, topN);
  }

  function agentReply(text, recs) {
    if (!recs.length) return "我还在学习中，知识库暂时是空的。";
    var top = recs[0], name = top.major.name, clean = text.trim() || "你说的";
    if (top.score === 0)
      return "你说的「" + clean + "」我还不太确定对应哪个方向——我知识库里已经备好的是「" + name + "」，先给你看看它的名片？或者你可以描述得更具体一些，比如「我喜欢和数字打交道」「我想做和编程有关的事」「我对钱怎么流动好奇」。";
    if (top.score >= 10)
      return "听你这么说，感觉你和「" + name + "」挺合拍的——我从知识库里挑了几个最可能对你胃口的方向，先看看名片？点开就能了解它学什么、毕业干什么、适合什么人，还能「尝一口」入门模块。";
    if (top.score >= 5)
      return "你说的我大概懂一点，感觉「" + name + "」可能对你有感觉。我挑了几个方向给你对比着看，点开名片感受一下，有没有哪个让你眼前一亮？";
    return "先给你看看「" + name + "」和其他几个方向。你点开名片看看，要是觉得「好像有点意思」，可以再告诉我你具体喜欢什么，我帮你细找。";
  }

  // ---- 工具函数 ----
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function renderMd(text) {
    if (!text) return "";
    var lines = esc(text).split("\n"), out = [], i = 0, inUl = false, tbl = [];
    function closeUl() { if (inUl) { out.push("</ul>"); inUl = false; } }
    function flushTbl() {
      if (!tbl.length) return;
      var rows = tbl.map(function (r) {
        return r.split("|").map(function (c) { return c.trim(); }).filter(function (c) { return c !== ""; });
      });
      var h = '<table><thead><tr>' + rows[0].map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>";
      for (var k = 1; k < rows.length; k++) h += "<tr>" + rows[k].map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
      out.push(h + "</tbody></table>"); tbl = [];
    }
    while (i < lines.length) {
      var t = lines[i].trim();
      if (t === "") { closeUl(); flushTbl(); i++; continue; }
      if (t.indexOf("|") >= 0 && !t.startsWith("- ")) {
        if (/^\|?[\s\-:|]+\|?$/.test(t)) { i++; continue; }
        closeUl(); tbl.push(t); i++; continue;
      }
      flushTbl();
      if (t.startsWith("### ")) { closeUl(); out.push('<h3>' + t.slice(4) + "</h3>"); }
      else if (t.startsWith("## ")) { closeUl(); out.push('<h2>' + t.slice(3) + "</h2>"); }
      else if (t.startsWith("> ")) { closeUl(); out.push('<blockquote>' + t.slice(2) + "</blockquote>"); }
      else if (t.startsWith("- ") || t.startsWith("* ")) {
        if (!inUl) { out.push("<ul>"); inUl = true; }
        out.push("<li>" + t.slice(2) + "</li>");
      } else { closeUl(); out.push("<p>" + t + "</p>"); }
      i++;
    }
    closeUl(); flushTbl();
    return out.join("").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }

  // ---- 全局数据 ----
  var DATA = null;
  var chatArea = document.getElementById("chatArea");
  var recArea = document.getElementById("recArea");
  var detailArea = document.getElementById("detailArea");
  var msgInput = document.getElementById("msgInput");
  var sendBtn = document.getElementById("sendBtn");

  function addMsg(text, who) {
    var d = document.createElement("div");
    d.className = "msg " + who;
    d.innerHTML = '<div class="avatar">' + (who === "agent" ? "心" : "你") + "</div>" +
      '<div class="bubble">' + esc(text) + "</div>";
    chatArea.appendChild(d);
    chatArea.scrollTop = chatArea.scrollHeight;
  }

  function send() {
    var msg = msgInput.value.trim();
    if (!msg) return;
    addMsg(msg, "user");
    msgInput.value = "";
    sendBtn.disabled = true;
    var recs = recommend(msg, DATA.majors);
    var reply = agentReply(msg, recs);
    addMsg(reply, "agent");
    renderRecs(recs.map(function (r) { return r.major; }));
    sendBtn.disabled = false;
  }

  function renderRecs(list) {
    if (!list.length) { recArea.hidden = true; return; }
    var html = '<div class="rec-title">我挑了这几个方向，点开看看名片</div><div class="rec-cards">';
    list.forEach(function (m) {
      html += '<div class="rec-card" data-name="' + esc(m.name) + '">' +
        '<div><span class="rc-name">' + esc(m.name) + "</span>" +
        (m.direction ? '<span class="rc-dir">' + esc(m.direction) + "</span>" : "") + "</div>" +
        '<div class="rc-sum">' + esc(m.summary || "") + "</div></div>";
    });
    html += "</div>";
    recArea.innerHTML = html;
    recArea.hidden = false;
    recArea.querySelectorAll(".rec-card").forEach(function (card) {
      card.addEventListener("click", function () { showDetail(card.dataset.name); });
    });
  }

  function findMajor(name) {
    for (var i = 0; i < DATA.majors.length; i++)
      if (DATA.majors[i].name === name) return DATA.majors[i];
    return null;
  }

  function findRoadmap(name) {
    for (var i = 0; i < DATA.roadmaps.length; i++)
      if (DATA.roadmaps[i].name === name) return DATA.roadmaps[i];
    return null;
  }

  function showDetail(name) {
    var m = findMajor(name);
    if (!m) return;
    detailArea.hidden = false;
    var mods = m.modules || [];
    var html = '<div class="detail-panel">' +
      '<div class="detail-head"><h2>' + esc(m.name) + (m.direction ? ' · ' + esc(m.direction) : "") + '</h2>' +
      '<button class="close-btn" id="closeDetail">×</button></div>' +
      '<div class="detail-summary">' + esc(m.summary || "") + "</div>" +
      '<div class="section"><h3>学什么（核心知识模块）</h3><div class="body">' + renderModules(mods) + "</div></div>" +
      '<div class="section"><h3>毕业干什么</h3><div class="body md">' + renderMd(m.jobs) + "</div></div>" +
      '<div class="section"><h3>优缺点</h3><div class="body md">' + renderMd(m.pros_cons) + "</div></div>" +
      '<div class="section"><h3>适合什么人</h3><div class="body md">' + renderMd(m.fit) + "</div></div>" +
      '<div class="section"><h3>报考与转专业提示</h3><div class="body md">' + renderMd(m.tips) + "</div></div>" +
      '<div class="actions"><button class="btn" id="roadmapBtn">想继续学？看完整路线图 →</button></div>' +
      '<div id="roadmapBox"></div></div>';
    detailArea.innerHTML = html;
    document.getElementById("closeDetail").addEventListener("click", function () { detailArea.hidden = true; });
    document.getElementById("roadmapBtn").addEventListener("click", function () { showRoadmap(name); });
    detailArea.scrollIntoView({ behavior: "smooth" });
  }

  function renderModules(mods) {
    if (!mods.length) return '<p>模块生产中。</p>';
    var html = '<div class="module-list">';
    mods.forEach(function (mod, idx) {
      html += '<div class="module-item' + (idx === 0 ? " open" : "") + '">' +
        '<div class="module-head"><span>' + esc(mod.title) + '</span><span class="toggle">▶</span></div>' +
        '<div class="module-body md">' + renderMd(mod.content) + "</div></div>";
    });
    return html + "</div>";
  }

  document.addEventListener("click", function (e) {
    var head = e.target.closest(".module-head");
    if (head) head.parentElement.classList.toggle("open");
  });

  function showRoadmap(name) {
    var box = document.getElementById("roadmapBox");
    var rm = findRoadmap(name);
    if (rm && rm.content) {
      box.innerHTML = '<div class="roadmap-box">' +
        '<div class="rm-title">📚 「' + esc(name) + '」学习路线图</div>' +
        '<div class="md">' + renderMd(rm.content) + "</div></div>";
    } else {
      box.innerHTML = '<div class="roadmap-box">路线图生产中，敬请期待。先看看名片和入门模块，尝一口它的味道。</div>';
    }
  }

  // ---- 初始化：加载 data.json ----
  fetch("./data.json")
    .then(function (r) { return r.json(); })
    .then(function (d) {
      DATA = d;
      sendBtn.addEventListener("click", send);
      msgInput.addEventListener("keydown", function (e) { if (e.key === "Enter") send(); });
      msgInput.focus();
    })
    .catch(function (e) {
      addMsg("数据加载失败：" + e.message + " — 请确保 data.json 与本文件在同一目录。", "agent");
    });
})();