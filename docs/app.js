/* 从心 · 纯静态版 — 天赋推导+多轮引导+兜底哲学，零后端依赖 */
(function () {
  "use strict";

  /* ===== 天赋特质关键词库 ===== */
  var TRAIT_KW = {
    "逻辑分析型": ["魔方","数独","逻辑","推理","谜题","棋","数学","算法","解谜","编程","代码","分析","钻研","琢磨","原理","规律"],
    "创造表达型": ["画画","绘画","设计","音乐","创作","写故事","拍视频","摄影","艺术","手工","创意","美","审美","编曲","写作"],
    "社交沟通型": ["聊天","交友","组织","活动","团队","演讲","辩论","主持","社交","沟通","协调","带人","聚会","朋友"],
    "动手实践型": ["拆","装","修","做","实验","制造","加工","搭建","动手","操作","机器","车","工具","焊接","拼"],
    "数据钻研型": ["数据","表格","统计","数字","记账","整理","分类","归纳","调查","考证","报表","明细","核对"],
    "帮助服务型": ["帮助","教","照顾","辅导","志愿","公益","服务","护理","咨询","倾听","陪伴","耐心","关心"],
    "商业决策型": ["买卖","创业","投资","理财","管理","决策","谈判","营销","推广","赚钱","生意","市场","竞争"],
    "探索发现型": ["好奇","探索","发现","旅行","阅读","学习","尝试","体验","未知","为什么","新鲜","观察","思考"]
  };

  /* ===== 特质→职业方向映射 ===== */
  var TRAIT_CAREER = {
    "逻辑分析型": ["计算机科学与技术","软件工程","人工智能","信息安全","数据分析师","研究员"],
    "创造表达型": ["建筑学","广告学","设计师","摄影师","新闻学"],
    "社交沟通型": ["市场营销","工商管理","运营","销售","产品经理"],
    "动手实践型": ["机械工程","土木工程","电子信息工程","自动化","厨师"],
    "数据钻研型": ["会计学","金融学","经济学","数据分析师","产品经理"],
    "帮助服务型": ["教师","护士","心理咨询师","公务员"],
    "商业决策型": ["金融学","工商管理","产品经理","市场营销"],
    "探索发现型": ["人工智能","研究员","数据分析师","新闻学"]
  };

  /* ===== 反向查找表：职业 → 特质列表（修复天赋推导得分 bug） ===== */
  var CAREER_TRAITS = {};
  for (var _t in TRAIT_CAREER) {
    TRAIT_CAREER[_t].forEach(function (career) {
      if (!CAREER_TRAITS[career]) CAREER_TRAITS[career] = [];
      CAREER_TRAITS[career].push(_t);
    });
  }

  /* ===== 其他职业介绍（无入门课程，只有概览） ===== */
  var OTHER_CAREERS = {
    "数据分析师": {summary:"从海量数据中挖掘规律、支撑决策的职业",work:"用 SQL/Python 处理数据，做报表、看板、预测模型，帮团队用数据说话",pros:"需求大、薪资好、跨行业通用",cons:"要持续学新工具、有时清洗数据很枯燥",env:"互联网/金融/零售/政务都需要，远程机会多"},
    "研究员": {summary:"在某一领域深入探索、产出新知识的职业",work:"读文献、做实验/调研、写论文、申请课题",pros:"自由度高、成就感强、探索未知",cons:"周期长、发论文压力大、收入起步不高",env:"高校/科研院所/企业研究院"},
    "设计师": {summary:"用视觉语言解决信息传达和体验问题的职业",work:"做 UI/品牌/插画/排版，跟产品经理和开发协作",pros:"创造力变现、作品可见、灵活接单",cons:"改稿多、审美主观、竞争激烈",env:"互联网/广告/品牌设计公司/自由职业"},
    "摄影师": {summary:"用镜头记录和表达的职业",work:"拍人像/商品/纪实/风光，后期修图交付",pros:"审美变现、时间灵活、见多识广",cons:"器材贵、收入不稳、体力消耗大",env:"影楼/媒体/电商/自由职业"},
    "产品经理": {summary:"在用户需求和技术之间找平衡的职业",work:"调研需求、写文档、画原型、推动落地",pros:"视野宽、影响力大、离用户近",cons:"背锅多、协调累、门槛模糊",env:"互联网/软件/智能硬件"},
    "运营": {summary:"让产品被更多人用起来、用得好的职业",work:"做活动/内容/社群/数据分析，拉新促活留存",pros:"入门快、见效直观、跨行业",cons:"琐碎、KPI 压力、容易背锅",env:"互联网/电商/内容平台"},
    "销售": {summary:"把价值传递给客户并促成交易的职业",work:"找客户、建关系、讲方案、谈合同",pros:"收入上限高、锻炼人脉和表达",cons:"被拒多、压力大、收入波动",env:"所有行业都需要"},
    "教师": {summary:"把知识和方法传递给下一代的职业",work:"备课、上课、批改、辅导、做教研",pros:"稳定、有寒暑假、成就感强",cons:"收入有限、琐事多、情绪劳动重",env:"学校/培训机构/在线教育"},
    "护士": {summary:"在医疗一线照顾患者身心健康的职业",work:"输液换药、监测体征、健康宣教、配合医生",pros:"稳定、受人尊敬、救死扶伤",cons:"倒班辛苦、情绪压力大、收入一般",env:"医院/社区诊所/养老机构"},
    "心理咨询师": {summary:"用专业方法帮人理顺情绪和关系的职业",work:"倾听、评估、做咨询/治疗、写记录",pros:"助人自助、越老越吃香、灵活",cons:"前期投入大、接负面情绪、资质要求高",env:"咨询机构/医院心理科/EAP/私人执业"},
    "公务员": {summary:"在政府机关从事公共管理和服务的职业",work:"写材料、办业务、跑现场、做协调",pros:"稳定、福利好、社会认可",cons:"晋升慢、约束多、收入天花板低",env:"各级政府机关/事业单位"},
    "厨师": {summary:"用食材和火候创造美味和记忆的职业",work:"研发菜品、把控品质、管理后厨",pros:"手艺变现、创业门槛低、永远饿不着",cons:"站立久、高温、节假日最忙",env:"餐厅/酒店/食堂/自主创业"}
  };

  /* ===== 兴趣关键词组（兼容旧推荐逻辑） ===== */
  var INTEREST_GROUPS = {
    "编程开发": ["编程","代码","程序","开发","软件","算法","写代码","计算机","电脑","黑客","人工智能","ai","AI","机器学习","深度学习"],
    "数据财务": ["数字","数据","财务","会计","记账","账","报表","凭证","审计","成本","税","钱","算账"],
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
    "计算机科学与技术": ["编程开发"],
    "软件工程": ["编程开发"],
    "人工智能": ["编程开发","数据财务"],
    "机械工程": ["机械制造"],
    "土木工程": ["建筑土木"],
    "电子信息工程": ["电子通信"]
  };

  /* ===== 天赋推导核心 ===== */
  function deriveTraits(text) {
    var traits = [];
    for (var t in TRAIT_KW) {
      var kws = TRAIT_KW[t];
      for (var i = 0; i < kws.length; i++) {
        if (text.indexOf(kws[i]) >= 0) { traits.push(t); break; }
      }
    }
    return traits;
  }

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

  /* 综合推荐：天赋推导 + 关键词匹配 */
  function recommend(text, majors, allCareers, topN, exclude) {
    topN = topN || 3;
    exclude = exclude || [];
    var traits = deriveTraits(text);
    var hits = hitGroups(text);
    var pool = (allCareers || []).concat(majors || []);
    var scored = pool.map(function (c) {
      var name = c.name;
      /* 排除已推荐过的 */
      if (exclude.indexOf(name) >= 0) return { score: -999, career: c, hasDetail: !!(c.learn || c.modules), reason: "" };
      var score = 0;
      var reasonParts = [];
      /* 天赋推导得分（修复：用反向表 CAREER_TRAITS 查找） */
      var ct = CAREER_TRAITS[name] || (c.traits || []);
      var matchedTraits = [];
      for (var i = 0; i < traits.length; i++) {
        if (ct.indexOf(traits[i]) >= 0) { score += 8; matchedTraits.push(traits[i]); }
      }
      if (matchedTraits.length) reasonParts.push("你展现了「" + matchedTraits.join("、") + "」特质");
      /* 关键词匹配得分 */
      var mi = MAJOR_INTEREST[name] || [];
      var matchedGroups = [];
      for (var j = 0; j < mi.length; j++) { if (hits[mi[j]]) { score += 5; matchedGroups.push(mi[j]); } }
      if (matchedGroups.length) reasonParts.push("你的兴趣和「" + matchedGroups.join("、") + "」相关");
      /* 文档直接命中 */
      var doc = (name||"") + (c.direction||"") + (c.summary||"") + (c.fit||"");
      for (var g in INTEREST_GROUPS) {
        var kws = INTEREST_GROUPS[g];
        for (var k = 0; k < kws.length; k++) {
          if (text.indexOf(kws[k]) >= 0 && doc.indexOf(kws[k]) >= 0) score += 2;
        }
      }
      /* 中文单字兜底 */
      for (var m = 0; m < text.length; m++) {
        var ch = text[m];
        if (ch >= "\u4e00" && ch <= "\u9fff" && (c.summary||"").indexOf(ch) >= 0) score += 1;
      }
      /* 生成推荐理由 */
      var reason = reasonParts.join("，");
      if (!reason) {
        if (score > 0) reason = "你的描述中和这个方向有些关联";
        else reason = "一个值得了解的方向";
      }
      return { score: score, career: c, hasDetail: !!(c.learn || c.modules), reason: reason };
    });
    scored.sort(function (a, b) {
      return b.score - a.score || (b.hasDetail ? 1 : 0) - (a.hasDetail ? 1 : 0) || a.career.name.localeCompare(b.career.name);
    });
    return scored.slice(0, topN);
  }

  /* ===== Agent 回复生成（多轮引导） ===== */
  var chatHistory = [];
  var roundCount = 0;

  function agentReply(text, recs) {
    roundCount++;
    var topScore = recs.length ? recs[0].score : 0;
    var topName = recs.length ? recs[0].career.name : "";
    var clean = text.trim() || "你说的";
    var traits = deriveTraits(text);

    /* 用户表达不喜欢/没感觉 */
    var negWords = ["不喜欢","没感觉","不是","不对","不想","无聊","没意思","换"];
    var isNeg = negWords.some(function (w) { return text.indexOf(w) >= 0; });
    if (isNeg && roundCount > 1) {
      if (roundCount >= 4) {
        return "我问了这么多轮还没帮你找到——但这恰恰说明一件事：你身上可能有一种目前还没有被充分定义和发展的天赋。这个世界上还有更多的发现没有被发展出来，你的天赋，应该就是未来发展的方向。先看看我挑的这几个方向，有没有哪个让你觉得「虽然不完全是我，但有点意思」？";
      }
      return "没关系，我们慢慢来。换个角度——你平时做什么事情的时候会忘记时间？或者，朋友一般会因为什么来找你帮忙？这些细节里藏着你的天赋线索。";
    }

    if (topScore === 0) {
      if (roundCount >= 3) {
        return "我还没能从你的描述里锁定一个明确方向——但这不是你的问题，是我的知识边界。这个世界上还有更多的发现没有被发展出来，你的天赋，应该就是未来发展的方向。先看看我备好的几个方向，点开感受一下？";
      }
      return "你说的「" + clean + "」我还不太确定对应哪个方向。能再具体一点吗？比如——你平时喜欢做什么事？做什么事的时候会忘记时间？或者朋友常找你帮什么忙？";
    }

    if (topScore >= 16) {
      var traitStr = traits.length ? "（" + traits.join("、") + "）" : "";
      return "听你这么说，我感觉到你身上有很明显的" + (traits[0] || "某种") + "特质" + traitStr + "。「" + topName + "」可能和你很合拍——点开看看它的名片，学什么、毕业干什么、适合什么人，有入门模块可以「尝一口」。" + (recs[0].hasDetail ? "" : "（这个方向暂时只有介绍，入门课程还在建设中）");
    }

    if (topScore >= 8) {
      return "你说的我大概懂一点，感觉「" + topName + "」可能对你有感觉。我挑了几个方向给你对比着看，点开名片感受一下，有没有哪个让你眼前一亮？要是觉得「好像不太对」，告诉我，我换个方向继续找。";
    }

    return "先给你看看「" + topName + "」和其他几个方向。你点开看看，要是觉得「好像有点意思」就告诉我，要是「没感觉」也直接说——我继续帮你找。";
  }

  /* ===== 工具函数 ===== */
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

  /* ===== 全局状态 ===== */
  var DATA = null;
  var excludedNames = [];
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
    chatHistory.push(msg);
    msgInput.value = "";
    sendBtn.disabled = true;
    excludedNames = []; /* 新一轮对话，重置排除列表 */

    /* 合并所有对话历史作为推导输入 */
    var fullText = chatHistory.join(" ");
    var allCareers = Object.keys(OTHER_CAREERS).map(function (name) {
      var c = OTHER_CAREERS[name];
      return { name: name, summary: c.summary, direction: "其他职业", _intro: c };
    });
    var recs = recommend(fullText, DATA.majors, allCareers);
    var reply = agentReply(msg, recs);
    addMsg(reply, "agent");
    renderRecs(recs);
    sendBtn.disabled = false;
  }

  function renderRecs(list) {
    if (!list.length) { recArea.hidden = true; return; }
    var html = '<div class="rec-title">我挑了这几个方向，点开看看</div><div class="rec-cards">';
    list.forEach(function (r) {
      var m = r.career;
      var badge = r.hasDetail ? '<span class="rc-badge">有入门课</span>' : '<span class="rc-badge intro">仅介绍</span>';
      html += '<div class="rec-card" data-name="' + esc(m.name) + '" data-detail="' + r.hasDetail + '">' +
        '<div><span class="rc-name">' + esc(m.name) + "</span>" + badge +
        (m.direction ? '<span class="rc-dir">' + esc(m.direction) + "</span>" : "") + "</div>" +
        '<div class="rc-sum">' + esc(m.summary || "") + "</div>" +
        '<div class="rc-reason">💡 ' + esc(r.reason || "") + "</div></div>";
    });
    html += "</div>";
    html += '<div class="rec-actions"><button class="btn-refresh" id="refreshBtn">换一批 →</button></div>';
    recArea.innerHTML = html;
    recArea.hidden = false;
    recArea.querySelectorAll(".rec-card").forEach(function (card) {
      card.addEventListener("click", function () {
        showDetail(card.dataset.name, card.dataset.detail === "true");
      });
    });
    var refreshBtn = document.getElementById("refreshBtn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        list.forEach(function (r) { excludedNames.push(r.career.name); });
        var fullText = chatHistory.join(" ");
        var allCareers = Object.keys(OTHER_CAREERS).map(function (name) {
          var c = OTHER_CAREERS[name];
          return { name: name, summary: c.summary, direction: "其他职业", _intro: c };
        });
        var newRecs = recommend(fullText, DATA.majors, allCareers, 3, excludedNames);
        if (newRecs.length === 0 || newRecs[0].score < 0) {
          addMsg("暂时没有更多方向了——不过这恰恰说明，你身上可能有一种还没被充分定义的天赋。先看看已有的这几个方向，有没有哪个让你觉得「有点意思」？", "agent");
          refreshBtn.disabled = true;
          refreshBtn.textContent = "没有更多了";
        } else {
          renderRecs(newRecs);
        }
      });
    }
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

  function showDetail(name, hasDetail) {
    detailArea.hidden = false;
    var m = findMajor(name);
    var intro = OTHER_CAREERS[name];

    if (m) {
      /* 有完整数据的职业方向 */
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
    } else if (intro) {
      /* 只有介绍的职业 */
      var html2 = '<div class="detail-panel">' +
        '<div class="detail-head"><h2>' + esc(name) + ' · 职业介绍</h2>' +
        '<button class="close-btn" id="closeDetail">×</button></div>' +
        '<div class="detail-summary">' + esc(intro.summary || "") + "</div>" +
        '<div class="section"><h3>主要工作</h3><div class="body md">' + renderMd(intro.work) + "</div></div>" +
        '<div class="section"><h3>优势</h3><div class="body md">' + renderMd(intro.pros) + "</div></div>" +
        '<div class="section"><h3>挑战</h3><div class="body md">' + renderMd(intro.cons) + "</div></div>" +
        '<div class="section"><h3>就业环境</h3><div class="body md">' + renderMd(intro.env) + "</div></div>" +
        '<div class="section"><h3>入门课程</h3><div class="body"><p>这个方向的入门课程还在建设中，敬请期待。如果你感兴趣，可以先看看有入门课的方向，很多底层能力是相通的。</p></div></div>' +
        '</div>';
      detailArea.innerHTML = html2;
      document.getElementById("closeDetail").addEventListener("click", function () { detailArea.hidden = true; });
    }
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

  /* ===== 初始化 ===== */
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