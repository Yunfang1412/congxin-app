/* 从心 Web Demo - 前端交互（纯原生 JS，无框架，离线可跑）
   流程：输入 → /api/chat → Agent 回复 + 推荐卡片
        → 点卡片 → /api/major + /api/modules → 名片详情
        → 看路线图 → /api/roadmap
*/
(function () {
  "use strict";
  var chatArea = document.getElementById("chatArea");
  var recArea = document.getElementById("recArea");
  var detailArea = document.getElementById("detailArea");
  var msgInput = document.getElementById("msgInput");
  var sendBtn = document.getElementById("sendBtn");

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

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
    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg })
    }).then(function (r) { return r.json(); })
      .then(function (data) {
        addMsg(data.reply, "agent");
        renderRecs(data.recommendations || []);
        sendBtn.disabled = false;
      }).catch(function (e) {
        addMsg("网络出错了：" + e.message, "agent");
        sendBtn.disabled = false;
      });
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

  // ---- 极简 markdown 渲染（标题/列表/表格/引用/加粗/段落）----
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

  // ---- 名片详情 ----
  function showDetail(name) {
    detailArea.hidden = false;
    detailArea.innerHTML = '<div class="detail-panel">加载中…</div>';
    Promise.all([
      fetch("/api/major/" + encodeURIComponent(name)).then(function (r) { return r.json(); }),
      fetch("/api/modules/" + encodeURIComponent(name)).then(function (r) { return r.json(); })
    ]).then(function (res) {
      var m = res[0], mods = res[1] || [];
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
    }).catch(function (e) { detailArea.innerHTML = '<div class="detail-panel">加载失败：' + esc(e.message) + "</div>"; });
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

  // 事件委托：模块折叠
  document.addEventListener("click", function (e) {
    var head = e.target.closest(".module-head");
    if (head) head.parentElement.classList.toggle("open");
  });

  function showRoadmap(name) {
    var box = document.getElementById("roadmapBox");
    box.innerHTML = '<div class="roadmap-box">加载路线图…</div>';
    fetch("/api/roadmap/" + encodeURIComponent(name)).then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.content) {
          // content 是完整正文 markdown（含 ## 路线总览 / ## 阶段一… / ## 深入需自行继续），
          // 直接 renderMd 渲染最保真，保留阶段标题与"约 X 周"信息
          box.innerHTML = '<div class="roadmap-box">' +
            '<div class="rm-title">📚 「' + esc(name) + '」学习路线图</div>' +
            '<div class="md">' + renderMd(d.content) + "</div></div>";
        } else {
          box.innerHTML = '<div class="roadmap-box">' + esc(d.note || "路线图生产中。") + "</div>";
        }
      }).catch(function (e) {
        box.innerHTML = '<div class="roadmap-box">路线图加载失败：' + esc(e.message) + "</div>";
      });
  }

  sendBtn.addEventListener("click", send);
  msgInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") send();
  });
  msgInput.focus();
})();