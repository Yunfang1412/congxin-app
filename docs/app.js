/* 从心 · 纯静态版 — 天赋推导+多轮引导+兜底哲学，零后端依赖 */
(function () {
  "use strict";

  /* ===== 天赋特质关键词库 ===== */
  var TRAIT_KW = {
    "逻辑分析型": ["魔方","数独","逻辑","推理","谜题","棋","数学","算法","解谜","编程","代码","分析","钻研","琢磨","原理","规律","打游戏","游戏","策略","桌游","下棋","解密","破案","动脑","思考","理性","条理","严密","数理","思辨","辩证","推演","找规律","解题","算数","计算"],
    "创造表达型": ["画画","绘画","设计","音乐","创作","写故事","拍视频","摄影","艺术","手工","创意","美","审美","编曲","写作","写日记","唱歌","弹琴","剪纸","折纸","编","拍","脑洞","想象","灵感","美学","作曲","编舞","写诗","小说","编剧","导演","表演","演绎","搭配","配色","排版"],
    "社交沟通型": ["聊天","交友","组织","活动","团队","演讲","辩论","主持","社交","沟通","协调","带人","聚会","朋友","说话","分享","认识人","打交道","带团队","人脉","外向","开朗","健谈","热心","爱说话","能说会道","善于表达","联络","应酬","串门","拉关系","混圈子"],
    "动手实践型": ["拆","装","修","做","实验","制造","加工","搭建","动手","操作","机器","车","工具","焊接","拼","做饭","烹饪","运动","跑步","健身","diy","做模型","种花","养花","实干","修东西","做手工","组装","拆卸","动手能力强","修理","改造","打磨","雕刻","木工","电焊","开车","驾驶"],
    "数据钻研型": ["数据","表格","统计","数字","记账","整理","分类","归纳","调查","考证","报表","明细","核对","收集","记录","清单","盘点","梳理","精确","严谨","一丝不苟","条理分明","善整理","明细账","对账","核算","量化","细致","认真","仔细","毫不含糊"],
    "帮助服务型": ["帮助","教","照顾","辅导","志愿","公益","服务","护理","咨询","倾听","陪伴","耐心","关心","帮忙","养宠物","志愿者","支教","捐款","热心肠","乐于助人","善解人意","有爱心","体谅","关怀","照料","开导","安慰","鼓励","同理心","感同身受"],
    "商业决策型": ["买卖","创业","投资","理财","管理","决策","谈判","营销","推广","赚钱","生意","市场","竞争","炒股","基金","做生意","摆摊","开店","倒卖","有商业头脑","敏锐","机会","利润","成本","估值","商业模式","搞钱","致富","财商","变现","引流","获客"],
    "探索发现型": ["好奇","探索","发现","旅行","阅读","学习","尝试","体验","未知","为什么","新鲜","观察","思考","看书","纪录片","科普","旅游","逛博物馆","逛展","历史","求知欲","爱问为什么","刨根问底","见多识广","涉猎","好学","求知","探索欲","好奇心","爱钻研","爱琢磨","研究"]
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

  /* ===== 职业能力画像库（每个职业的完整能力需求，Agent 据此推导） ===== */
  var CAREER_PROFILES = {
    "计算机科学与技术": {
      traits: ["逻辑分析型","探索发现型"],
      abilities: ["逻辑思维","抽象建模","系统设计","耐心调试"],
      interests: ["编程","代码","算法","解谜","计算机","电脑","软件","技术","逻辑","数据结构","程序","开发","黑客","debug","修bug"],
      fitDesc: "喜欢用逻辑解决问题、对「怎么让机器按人的意图工作」好奇"
    },
    "软件工程": {
      traits: ["逻辑分析型","社交沟通型"],
      abilities: ["逻辑思维","团队协作","项目规划","沟通表达"],
      interests: ["编程","开发","软件","项目","团队","协作","工程","架构","代码","系统","做产品","做app","做应用","工程化"],
      fitDesc: "喜欢做东西、也愿意跟人一起把东西做出来"
    },
    "人工智能": {
      traits: ["逻辑分析型","探索发现型","数据钻研型"],
      abilities: ["数学建模","数据分析","逻辑思维","持续学习"],
      interests: ["ai","AI","人工智能","机器学习","深度学习","算法","数据","模型","训练","神经网络","智能","让机器学习","识别","自动"],
      fitDesc: "对「怎么让机器学会判断」好奇、不怕数学"
    },
    "会计学": {
      traits: ["数据钻研型","逻辑分析型"],
      abilities: ["细心严谨","数字敏感","规范意识","逻辑核对"],
      interests: ["数字","账","表格","记账","财务","核对","整理","规范","准确","细心","报表","凭证","算账","明细","审计","严谨"],
      fitDesc: "做事细心、对数字敏感、喜欢有规有矩"
    },
    "金融学": {
      traits: ["数据钻研型","商业决策型"],
      abilities: ["数量分析","风险判断","决策思维","市场敏感"],
      interests: ["金融","投资","股票","基金","理财","市场","经济","风险","货币","证券","利率","银行","钱生钱","买卖","行情"],
      fitDesc: "对「钱怎么生钱」好奇、能承受不确定性"
    },
    "机械工程": {
      traits: ["动手实践型","逻辑分析型"],
      abilities: ["空间想象","动手能力","机械制图","物理直觉"],
      interests: ["机械","机器","零件","制造","拆","装","修","车","工具","设备","机器人","3d","齿轮","发动机","力学","加工","数控"],
      fitDesc: "喜欢拆装东西、对「力怎么变成运动」好奇"
    },
    "土木工程": {
      traits: ["动手实践型","逻辑分析型"],
      abilities: ["空间想象","结构计算","实地勘测","绘图"],
      interests: ["建筑","土木","施工","结构","桥梁","道路","房子","工程","测绘","设计图","混凝土","钢筋","建造","造价","基建"],
      fitDesc: "喜欢看建筑、对「东西怎么站住不倒」好奇"
    },
    "电子信息工程": {
      traits: ["动手实践型","逻辑分析型","探索发现型"],
      abilities: ["电路分析","信号处理","动手实验","系统调试"],
      interests: ["电子","电路","信号","通信","芯片","硬件","单片机","嵌入式","射频","天线","焊","电","频率","蓝牙","wifi","物联网"],
      fitDesc: "喜欢捣鼓电路、对「信号怎么传信息」好奇"
    },
    "数据分析师": {
      traits: ["数据钻研型","逻辑分析型","探索发现型"],
      abilities: ["统计分析","编程能力","数据可视化","商业洞察"],
      interests: ["数据","统计","分析","表格","图表","规律","趋势","sql","python","报表","挖掘","可视化","看板","大数据"],
      fitDesc: "喜欢从数据里找规律、用数据说话"
    },
    "研究员": {
      traits: ["探索发现型","逻辑分析型"],
      abilities: ["深度思考","文献阅读","实验设计","论文写作"],
      interests: ["研究","探索","发现","为什么","好奇","学习","阅读","实验","理论","未知","深挖","钻研","科研","学术"],
      fitDesc: "好奇心强、愿意深挖一个问题"
    },
    "设计师": {
      traits: ["创造表达型"],
      abilities: ["审美能力","创意思维","用户同理心","工具熟练"],
      interests: ["设计","美","审美","创意","画画","ui","品牌","排版","色彩","视觉","插画","好看","好看的设计","界面"],
      fitDesc: "对美敏感、喜欢用视觉解决问题"
    },
    "摄影师": {
      traits: ["创造表达型","探索发现型"],
      abilities: ["审美能力","观察力","技术操作","后期处理"],
      interests: ["摄影","拍照","镜头","光影","构图","记录","表达","美","画面","瞬间","快门","修图","街拍"],
      fitDesc: "喜欢用镜头记录世界、对光影敏感"
    },
    "产品经理": {
      traits: ["社交沟通型","商业决策型","探索发现型"],
      abilities: ["需求洞察","沟通协调","优先级判断","文档表达"],
      interests: ["产品","需求","用户","体验","规划","协调","沟通","项目","设计","商业","做产品","琢磨用户","用户调研","原型"],
      fitDesc: "喜欢琢磨「用户要什么」、能在多方之间找平衡"
    },
    "运营": {
      traits: ["社交沟通型","商业决策型","数据钻研型"],
      abilities: ["活动策划","内容创作","数据分析","执行力"],
      interests: ["运营","活动","内容","社群","增长","拉新","留存","转化","策划","营销","搞活动","写文案","粉丝"],
      fitDesc: "喜欢做活动、爱琢磨「怎么让更多人用起来」"
    },
    "销售": {
      traits: ["社交沟通型","商业决策型"],
      abilities: ["沟通表达","关系建立","抗压能力","谈判技巧"],
      interests: ["销售","买卖","客户","谈判","说服","沟通","交友","赚钱","业务","推广","成交","跑业务","谈合作"],
      fitDesc: "喜欢跟人打交道、不怕被拒绝、享受成交的快感"
    },
    "教师": {
      traits: ["帮助服务型","社交沟通型"],
      abilities: ["表达能力","耐心","知识组织","情绪管理"],
      interests: ["教","教书","讲课","辅导","传授","知识","帮助","耐心","关心","培养","分享","备课","教育"],
      fitDesc: "喜欢把知识讲明白、享受帮助别人成长"
    },
    "护士": {
      traits: ["帮助服务型","动手实践型"],
      abilities: ["细心操作","情绪稳定","体力耐力","快速反应"],
      interests: ["护理","照顾","帮助","关心","病人","健康","医疗","耐心","细心","责任","救人","输液","换药"],
      fitDesc: "想直接帮助人、细心、能扛住压力"
    },
    "心理咨询师": {
      traits: ["帮助服务型","探索发现型"],
      abilities: ["倾听共情","洞察力","情绪管理","专业方法"],
      interests: ["心理","倾听","帮助","情绪","关系","理解","共情","谈话","陪伴","洞察","内心","感受","开导"],
      fitDesc: "善于倾听、对人的内心世界好奇"
    },
    "公务员": {
      traits: ["帮助服务型","社交沟通型","数据钻研型"],
      abilities: ["文字表达","规则执行","协调能力","耐心细致"],
      interests: ["公务","公共","服务","政府","文字","材料","协调","稳定","规范","管理","体制","办事","写材料","基层"],
      fitDesc: "做事规范、愿意服务公众、追求稳定"
    },
    "厨师": {
      traits: ["动手实践型","创造表达型"],
      abilities: ["味觉嗅觉","火候控制","创新菜品","体力耐力"],
      interests: ["做菜","烹饪","美食","味道","厨房","食材","调味","火","刀","创意菜","好吃","料理","炒","烘焙"],
      fitDesc: "喜欢做菜、对味道敏感、享受创造美味"
    }
  };

  /* ===== 其他职业介绍（无入门课程，只有概览） ===== */
  var OTHER_CAREERS = {
    "数据分析师": {summary:"从海量数据中挖掘规律、支撑决策的职业",work:"用 SQL/Python 处理数据，做报表、看板、预测模型，帮团队用数据说话",pros:"需求大、薪资好、跨行业通用",cons:"要持续学新工具、有时清洗数据很枯燥",env:"互联网/金融/零售/政务都需要，远程机会多"},
    "产品经理": {summary:"在用户需求和技术之间找平衡的职业",work:"调研需求、写文档、画原型、推动落地",pros:"视野宽、影响力大、离用户近",cons:"背锅多、协调累、门槛模糊",env:"互联网/软件/智能硬件"}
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

  /* 构建完整推荐池：OTHER_CAREERS + DATA.careers + DATA.majors */
  function buildAllCareers() {
    var all = Object.keys(OTHER_CAREERS).map(function (name) {
      var c = OTHER_CAREERS[name];
      return { name: name, summary: c.summary, direction: "其他职业", _intro: c };
    });
    if (DATA && DATA.careers) {
      DATA.careers.forEach(function (c) {
        all.push({ name: c.name, summary: c.summary || "", direction: c.direction || "", _career: c });
      });
    }
    return all;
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
      if (exclude.indexOf(name) >= 0) return { score: -999, career: c, hasDetail: !!(c.learn || c.modules), reason: "" };
      var score = 0;
      var reasonParts = [];
      var profile = CAREER_PROFILES[name];

      /* 1. 天赋特质匹配（权重 8）—— 用画像 traits + 兼容旧 CAREER_TRAITS */
      var profileTraits = (profile && profile.traits) ? profile.traits : (CAREER_TRAITS[name] || c.traits || []);
      var matchedTraits = [];
      for (var i = 0; i < traits.length; i++) {
        if (profileTraits.indexOf(traits[i]) >= 0) { score += 8; matchedTraits.push(traits[i]); }
      }
      if (matchedTraits.length) reasonParts.push("你展现了「" + matchedTraits.join("、") + "」特质");

      /* 2. 职业兴趣关键词匹配（权重 5）—— 用户输入直接命中职业画像的兴趣词 */
      if (profile && profile.interests) {
        var matchedKw = [];
        for (var i2 = 0; i2 < profile.interests.length; i2++) {
          var kw = profile.interests[i2];
          if (text.toLowerCase().indexOf(kw.toLowerCase()) >= 0) { score += 5; matchedKw.push(kw); }
        }
        if (matchedKw.length) reasonParts.push("你提到的「" + matchedKw.slice(0, 3).join("、") + "」和这个方向直接相关");
      }

      /* 3. 能力画像匹配（权重 3）—— 用画像 abilities 做软匹配 */
      if (profile && profile.abilities) {
        var abilityKw = {
          "逻辑思维":["逻辑","推理","分析","思考","动脑"],"审美能力":["美","审美","好看","漂亮","设计","色彩"],
          "沟通表达":["沟通","表达","说话","聊天","讲","说"],"动手能力":["动手","做","拆","装","修","操作","实干"],
          "细心严谨":["细心","认真","仔细","严谨","准确","一丝不苟"],"数字敏感":["数字","算","计算","数学","数"],
          "空间想象":["空间","立体","三维","想象","图形","结构"],"创意思维":["创意","创新","点子","灵感","想象"],
          "团队协作":["团队","合作","协作","一起","配合"],"风险判断":["风险","不确定","权衡","利弊","得失"],
          "需求洞察":["需求","用户要什么","痛点","琢磨用户"],"倾听共情":["倾听","听","理解","共情","感同身受"],
          "味觉嗅觉":["味道","闻","尝","香","好吃"],"观察能力":["观察","看","留意","注意到","细节"],
          "表达能力":["讲","说","表达","写","描述"],"耐心":["耐心","坚持","不急","慢慢来"]
        };
        var matchedAbi = [];
        for (var a = 0; a < profile.abilities.length; a++) {
          var abi = profile.abilities[a];
          var akws = abilityKw[abi] || [];
          for (var a2 = 0; a2 < akws.length; a2++) {
            if (text.indexOf(akws[a2]) >= 0) { score += 3; matchedAbi.push(abi); break; }
          }
        }
        if (matchedAbi.length) reasonParts.push("你具备「" + matchedAbi.slice(0, 2).join("、") + "」的潜质");
      }

      /* 4. 兼容旧关键词匹配 */
      var mi = MAJOR_INTEREST[name] || [];
      for (var j = 0; j < mi.length; j++) { if (hits[mi[j]]) score += 5; }

      /* 5. 文档直接命中 */
      var doc = (name||"") + (c.direction||"") + (c.summary||"") + (c.fit||"");
      for (var g in INTEREST_GROUPS) {
        var kws = INTEREST_GROUPS[g];
        for (var k = 0; k < kws.length; k++) {
          if (text.indexOf(kws[k]) >= 0 && doc.indexOf(kws[k]) >= 0) score += 2;
        }
      }

      /* 6. 中文单字兜底 */
      for (var m = 0; m < text.length; m++) {
        var ch = text[m];
        if (ch >= "\u4e00" && ch <= "\u9fff" && (c.summary||"").indexOf(ch) >= 0) score += 1;
      }

      /* 6.5 无画像职业的 summary/fit/jobs 关键词匹配 */
      if (!profile) {
        var sf = (c.summary || "") + " " + (c.fit || "") + " " + (c.jobs || "");
        var uWords = text.split(/[\s，。、？！的和了在是也都很非常比较挺]/).filter(function (w) { return w.length >= 2; });
        var matchedSf = [];
        uWords.forEach(function (w) {
          if (sf.indexOf(w) >= 0) { score += 3; matchedSf.push(w); }
        });
        if (matchedSf.length && !reasonParts.length) reasonParts.push("你的描述和这个方向有关联");
      }

      /* 生成推荐理由 */
      var reason = reasonParts.join("；");
      if (!reason) {
        if (profile && profile.fitDesc) reason = profile.fitDesc;
        else if (score > 0) reason = "你的描述中和这个方向有些关联";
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

    /* 闲聊/问候/无关问题——不触发推荐，自然回复 */
    var t = text.trim();
    if (/^(你好|您好|嗨|hi|hello|哈喽|在吗|在不在|早上好|下午好|晚上好|早安|晚安)/i.test(t)) {
      return "你好呀！我是「从心 Agent」，专门帮你从兴趣发现职业方向。告诉我——你平时喜欢做什么事？做什么事的时候会忘记时间？或者朋友常找你帮什么忙？随便说几句就行。";
    }
    if (/^(谢谢|感谢|多谢|辛苦了|好的|嗯嗯|嗯|哦|ok|OK|收到|明白|了解|知道了|好滴|可以|行)/i.test(t)) {
      return "不客气！还想继续聊聊吗？你可以告诉我你平时喜欢做什么，我帮你找找适合的方向。";
    }
    if (/(现在几点|几点了|今天星期|星期几|天气|你叫什么|你是谁|你是什么|吃饭了吗|吃了吗|睡了吗|无聊|发呆|测试|test|123|awdsa|asdf)/i.test(t)) {
      return "这个问题我回答不了😄 不过我可以帮你找找适合你的职业方向。你平时喜欢做什么事？做什么事的时候会忘记时间？或者朋友常找你帮什么忙？";
    }

    /* 用户表达不喜欢/没感觉 */
    var negWords = ["不喜欢","没感觉","不是","不对","不想","无聊","没意思","换"];
    var isNeg = negWords.some(function (w) { return text.indexOf(w) >= 0; });
    if (isNeg && roundCount > 1) {
      if (roundCount >= 4) {
        return "我问了这么多轮还没帮你找到——但这恰恰说明一件事：你身上可能有一种目前还没有被充分定义和发展的天赋。这个世界上还有更多的发现没有被发展出来，你的天赋，应该就是未来发展的方向。先看看我挑的这几个方向，有没有哪个让你觉得「虽然不完全是我，但有点意思」？";
      }
      return "没关系，我们慢慢来。换个角度——你平时做什么事情的时候会忘记时间？或者，朋友一般会因为什么来找你帮忙？这些细节里藏着你的天赋线索。";
    }

    if (topScore < 5) {
      if (roundCount >= 3) {
        return "我还没能从你的描述里锁定一个明确方向——但这不是你的问题，是我的知识边界。这个世界上还有更多的发现没有被发展出来，你的天赋，应该就是未来发展的方向。先看看我备好的几个方向，点开感受一下？";
      }
      return "你说的「" + clean + "」我还不太确定对应哪个方向。能再具体一点吗？比如——你平时喜欢做什么事？做什么事的时候会忘记时间？或者朋友常找你帮什么忙？";
    }

    if (topScore >= 16) {
      var traitStr = traits.length ? "（" + traits.join("、") + "）" : "";
      var profile = CAREER_PROFILES[topName];
      var fitInfo = profile ? "这个方向需要" + (profile.abilities || []).join("、") + "——" + profile.fitDesc : "";
      return "听你这么说，我感觉到你身上有很明显的" + (traits[0] || "某种") + "特质" + traitStr + "。「" + topName + "」可能和你很合拍——" + fitInfo + "。点开看看它的名片，学什么、毕业干什么、适合什么人。";
    }

    if (topScore >= 8) {
      var profile2 = CAREER_PROFILES[topName];
      var fitInfo2 = profile2 ? profile2.fitDesc : "";
      return "你说的我大概懂一点，感觉「" + topName + "」可能对你有感觉" + (fitInfo2 ? "——" + fitInfo2 : "") + "。我挑了几个方向给你对比着看，点开名片感受一下，有没有哪个让你眼前一亮？要是觉得「好像不太对」，告诉我，我换个方向继续找。";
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
  var viewedCareers = [];
  var chatLog = [];
  var lastCareer = null;
  var lastCareerHasDetail = false;
  var chatArea = document.getElementById("chatArea");
  var recArea = document.getElementById("recArea");
  var detailArea = document.getElementById("detailArea");
  var msgInput = document.getElementById("msgInput");
  var sendBtn = document.getElementById("sendBtn");

  /* 多会话持久化 */
  var SESSIONS_KEY = "congxin_sessions_v2";
  var CURRENT_SID_KEY = "congxin_current_sid";
  var currentSid = null;

  function loadSessions() {
    try {
      var s = localStorage.getItem(SESSIONS_KEY);
      if (s) return JSON.parse(s);
    } catch (e) {}
    return [];
  }
  function saveSessions(sessions) {
    try { localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions)); } catch (e) {}
  }
  function saveCurrentSession() {
    var sessions = loadSessions();
    var found = false;
    var title = chatHistory[0] ? chatHistory[0].slice(0, 18) : "新对话";
    for (var i = 0; i < sessions.length; i++) {
      if (sessions[i].id === currentSid) {
        sessions[i].chatHistory = chatHistory;
        sessions[i].chatLog = chatLog;
        sessions[i].viewedCareers = viewedCareers;
        sessions[i].lastCareer = lastCareer;
        sessions[i].lastCareerHasDetail = lastCareerHasDetail;
        sessions[i].title = title;
        found = true; break;
      }
    }
    if (!found) {
      sessions.push({
        id: currentSid, title: title,
        chatHistory: chatHistory, chatLog: chatLog,
        viewedCareers: viewedCareers,
        lastCareer: lastCareer, lastCareerHasDetail: lastCareerHasDetail,
        createdAt: Date.now()
      });
    }
    saveSessions(sessions);
  }
  function saveState() { saveCurrentSession(); }

  function newChat() {

    currentSid = "s" + Date.now();
    chatHistory = []; chatLog = []; viewedCareers = [];
    lastCareer = null; lastCareerHasDetail = false; excludedNames = [];
    chatArea.innerHTML = "";
    recArea.hidden = true;
    var fp = document.getElementById("footprintArea");
    if (fp) fp.hidden = true;
    var rb = document.getElementById("resumeBar");
    if (rb) rb.hidden = true;
    addMsg(WELCOME, "agent");
    saveCurrentSession();
    localStorage.setItem(CURRENT_SID_KEY, currentSid);
    renderChatList();
  }

  function switchSession(sid) {
    var sessions = loadSessions();
    var session = null;
    for (var i = 0; i < sessions.length; i++) {
      if (sessions[i].id === sid) { session = sessions[i]; break; }
    }
    if (!session) return;
    currentSid = sid;
    chatHistory = session.chatHistory || [];
    chatLog = session.chatLog || [];
    viewedCareers = session.viewedCareers || [];
    lastCareer = session.lastCareer || null;
    lastCareerHasDetail = session.lastCareerHasDetail || false;
    excludedNames = [];
    chatArea.innerHTML = "";
    chatLog.forEach(function (entry) {
      var div = document.createElement("div");
      div.className = "msg " + entry.who;
      var av = entry.who === "agent"
        ? '<div class="avatar"><img src="./avatar.svg?v=2" class="avatar-img" alt="从心"></div>'
        : '<div class="avatar">你</div>';
      div.innerHTML = av + '<div class="bubble">' + esc(entry.text) + "</div>";
      chatArea.appendChild(div);
    });
    chatArea.scrollTop = chatArea.scrollHeight;
    if (chatHistory.length) {
      var fullText = chatHistory.join(" ");
      var allCareers = Object.keys(OTHER_CAREERS).map(function (name) {
        var c = OTHER_CAREERS[name];
        return { name: name, summary: c.summary, direction: "其他职业", _intro: c };
      });
      var recs = recommend(fullText, DATA.majors, allCareers);
      renderRecs(recs);
    } else {
      recArea.hidden = true;
    }
    localStorage.setItem(CURRENT_SID_KEY, currentSid);
    renderChatList();
    renderFootprint();
  }

  function deleteSession(sid) {
    var sessions = loadSessions();
    sessions = sessions.filter(function (s) { return s.id !== sid; });
    saveSessions(sessions);
    if (currentSid === sid) { newChat(); } else { renderChatList(); }
  }

  /* 职业对话历史持久化 */
  var CAREER_CHAT_KEY = "congxin_career_chats_v2";
  var careerChats = {};
  function loadCareerChats() {
    try { var s = localStorage.getItem(CAREER_CHAT_KEY); if (s) return JSON.parse(s); } catch (e) {}
    return {};
  }
  function saveCareerChats() {
    try { localStorage.setItem(CAREER_CHAT_KEY, JSON.stringify(careerChats)); } catch (e) {}
  }

  function renderChatList() {
    var chatList = document.getElementById("chatList");
    if (!chatList) return;
    var sessions = loadSessions();
    sessions.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    var html = '<div class="sidebar-item new-chat" id="newChatBtn">➕ 开始新对话</div>';
    sessions.forEach(function (s) {
      var active = s.id === currentSid ? " active" : "";
      var title = s.title || "新对话";
      if (title.length > 16) title = title.slice(0, 16) + "…";
      html += '<div class="sidebar-item chat-item' + active + '" data-sid="' + esc(s.id) + '"><span class="chat-del" data-sid="' + esc(s.id) + '">×</span>' + esc(title) + '</div>';
    });
    chatList.innerHTML = html;
    var newBtn = document.getElementById("newChatBtn");
    if (newBtn) {
      newBtn.onclick = newChat;

    }
    chatList.querySelectorAll(".chat-item").forEach(function (item) {
      item.onclick = function () { switchSession(item.dataset.sid); };
    });
    chatList.querySelectorAll(".chat-del").forEach(function (del) {
      del.onclick = function (e) { e.stopPropagation(); deleteSession(del.dataset.sid); };
    });
  }

  function addMsg(text, who) {
    var d = document.createElement("div");
    d.className = "msg " + who;
    var avatarHtml = who === "agent"
      ? '<div class="avatar"><img src="./avatar.svg?v=2" class="avatar-img" alt="从心"></div>'
      : '<div class="avatar">你</div>';
    d.innerHTML = avatarHtml + '<div class="bubble">' + esc(text) + "</div>";
    chatLog.push({ text: text, who: who });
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
    saveState();
  }

  function renderRecs(list) {
    if (!list.length) { recArea.hidden = true; return; }
    var html = '<div class="rec-title">我挑了这几个方向，点开看看</div><div class="rec-cards">';
    list.forEach(function (r) {
      var m = r.career;
      var badge = r.hasDetail ? '<span class="rc-badge">有详情</span>' : '<span class="rc-badge intro">仅介绍</span>';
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
        var allCareers = buildAllCareers();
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

  function findCareer(name) {
    if (!DATA.careers) return null;
    for (var i = 0; i < DATA.careers.length; i++)
      if (DATA.careers[i].name === name) return DATA.careers[i];
    return null;
  }

  function findRoadmap(name) {
    for (var i = 0; i < DATA.roadmaps.length; i++)
      if (DATA.roadmaps[i].name === name) return DATA.roadmaps[i];
    return null;
  }

  /* ===== 职业 Agent 对话 ===== */
  var courseChat = null;
  var courseInput = null;
  var courseSendBtn = null;
  var currentCareerData = null;

  function showDetail(name, hasDetail, majorName) {
    /* 保存查看记录 */
    if (viewedCareers.indexOf(name) < 0) viewedCareers.push(name);
    lastCareer = name;
    lastCareerHasDetail = hasDetail;
    saveState();
    renderFootprint();

    /* 切换到职业对话视图 */
    document.getElementById("viewMain").hidden = true;
    document.getElementById("viewCourse").hidden = false;
    document.getElementById("courseTitle").textContent = name;

    /* 获取职业数据：优先从 careers 查找，再回退到专业数据和 OTHER_CAREERS */
    var careerData = findCareer(name);
    var careerKbName = name;
    /* 如果找不到（name是专业名如"计算机科学与技术"），从CAREER_CATEGORIES反查职业名 */
    if (!careerData) {
      for (var cat in CAREER_CATEGORIES) {
        for (var ci = 0; ci < CAREER_CATEGORIES[cat].length; ci++) {
          if (CAREER_CATEGORIES[cat][ci].major === name) {
            careerData = findCareer(CAREER_CATEGORIES[cat][ci].name);
            if (careerData) { careerKbName = CAREER_CATEGORIES[cat][ci].name; break; }
          }
        }
        if (careerData) break;
      }
    }
    var m = majorName ? findMajor(majorName) : findMajor(name);
    var intro = OTHER_CAREERS[name];
    if (careerData) {
      currentCareerData = careerData;
    } else if (m) {
      currentCareerData = m;
    } else if (intro) {
      currentCareerData = { name: name, summary: intro.summary, work: intro.work, pros: intro.pros, cons: intro.cons, env: intro.env, _intro: true };
    } else {
      currentCareerData = { name: name, _empty: true };
    }
    currentCareerData._displayName = careerKbName;

    /* 初始化对话区 */
    courseChat = document.getElementById("courseChat");
    courseInput = document.getElementById("courseInput");
    courseSendBtn = document.getElementById("courseSendBtn");
    courseChat.innerHTML = "";

    /* 恢复该职业的对话历史 */
    careerChats = loadCareerChats();
    var history = careerChats[name] || [];
    if (history.length) {
      history.forEach(function (entry) { addCourseMsgRaw(entry.text, entry.who); });
    } else {
      addCourseMsg(careerIntro(name, currentCareerData), "agent");
    }

    /* 绑定快捷按钮 */
    document.querySelectorAll(".cq-btn").forEach(function (btn) {
      btn.onclick = function () { courseInput.value = btn.dataset.q; courseSend(); };
    });
    courseSendBtn.onclick = courseSend;
    courseInput.onkeydown = function (e) { if (e.key === "Enter") courseSend(); };

    /* 清除职业对话 */
    var clearBtn = document.getElementById("courseClearBtn");
    if (clearBtn) {
      clearBtn.onclick = function () {
        careerChats[name] = [];
        saveCareerChats();
        courseChat.innerHTML = "";
        addCourseMsg(careerIntro(name, currentCareerData), "agent");
      };
    }
    courseInput.focus();
  }

  function addCourseMsgRaw(text, who) {
    var d = document.createElement("div");
    d.className = "msg " + who;
    var avatarHtml = who === "agent"
      ? '<div class="avatar"><img src="./avatar.svg?v=2" class="avatar-img" alt="从心"></div>'
      : '<div class="avatar">你</div>';
    d.innerHTML = avatarHtml + '<div class="bubble md">' + renderMd(text) + "</div>";
    courseChat.appendChild(d);
    courseChat.scrollTop = courseChat.scrollHeight;
  }

  function addCourseMsg(text, who) {
    var dn = currentCareerData ? currentCareerData._displayName : "";
    if (dn) {
      if (!careerChats[dn]) careerChats[dn] = [];
      careerChats[dn].push({ text: text, who: who });
      saveCareerChats();
    }
    addCourseMsgRaw(text, who);
  }

  function courseSend() {
    var q = courseInput.value.trim();
    if (!q) return;
    addCourseMsg(q, "user");
    courseInput.value = "";
    addCourseMsg(careerAnswer(q, currentCareerData), "agent");
  }

  function careerIntro(name, data) {
    if (data._empty) return "抱歉，关于「" + name + "」的详细信息还在准备中。你可以先看看其他职业方向。";
    var text = "你好！我们来聊聊「" + name + "」这个职业。\n\n";
    text += data.summary || "";
    text += "\n\n你可以问我：这个职业干什么、需要学什么、适合什么人、有什么优缺点、学习路线。";
    return text;
  }

  function buildCareerKB(data) {
    var kb = [];
    if (data.summary) kb.push({tags:["介绍","概括","什么","是","职业"], content:data.summary});
    if (data.jobs) kb.push({tags:["工作","岗位","干什么","做什么","就业","前景","薪资","工资","待遇"], content:data.jobs});
    if (data.learn) kb.push({tags:["学什么","课程","学习","内容","知识","入门"], content:data.learn});
    if (data.pros_cons) kb.push({tags:["优点","缺点","好","坏","优劣","利弊","优势","挑战"], content:data.pros_cons});
    if (data.fit) kb.push({tags:["适合","要求","条件","什么样","人"], content:data.fit});
    if (data.tips) kb.push({tags:["建议","注意","推荐","报考","提示"], content:data.tips});
    if (data.modules) data.modules.forEach(function(m) {
      kb.push({tags:[m.title,"课程","模块","学"], content:"### "+m.title+"\n"+m.content});
    });
    if (data.work) kb.push({tags:["工作","主要","做","干什么"], content:data.work});
    if (data.pros) kb.push({tags:["优势","优点","好"], content:data.pros});
    if (data.cons) kb.push({tags:["挑战","缺点","坏","难"], content:data.cons});
    if (data.env) kb.push({tags:["环境","就业","前景","市场"], content:data.env});
    if (data.roadmap) kb.push({tags:["路线","规划","学习路径","怎么学","阶段","步骤"], content:data.roadmap});
    return kb;
  }

  function searchKB(q, kb) {
    var bestScore = 0, bestContent = null;
    var stopWords = /[\s，。、？！的什么怎吗呢吧啊和与及或了在是有哪些个这那不也都很非常比较挺真确实]/g;
    var words = q.split(stopWords).filter(function(w){return w.length>=2;});
    kb.forEach(function(item) {
      var score = 0;
      item.tags.forEach(function(tag) {
        if (q.indexOf(tag) >= 0) score += 3;
        if (q.length >= 2 && tag.indexOf(q) >= 0) score += 2;
      });
      if (q.length >= 2 && item.content.indexOf(q) >= 0) score += 5;
      words.forEach(function(w) {
        if (item.content.indexOf(w) >= 0) score += 2;
        item.tags.forEach(function(tag) {
          if (tag.indexOf(w) >= 0 || w.indexOf(tag) >= 0) score += 1;
        });
      });
      if (score > bestScore) { bestScore = score; bestContent = item.content; }
    });
    return bestScore >= 3 ? bestContent : null;
  }

  function careerAnswer(q, data) {
    if (!data || data._empty) return "抱歉，这个职业的详细信息还在准备中。";

    /* 优先查扩展知识库（预设问答） */
    var displayName = data._displayName || data.name;
    var careerKB = typeof CAREER_KB !== "undefined" ? CAREER_KB[displayName] : null;
    if (careerKB) {
      for (var i = 0; i < careerKB.length; i++) {
        for (var j = 0; j < careerKB[i].tags.length; j++) {
          if (q.indexOf(careerKB[i].tags[j]) >= 0) return careerKB[i].a;
        }
      }
    }

    if (/干什么|工作|做啥|做什么|内容|职业是|主要做/.test(q)) {
      if (data.jobs) return data.jobs;
      if (data.work) return data.work;
      return data.summary || "这个职业的介绍还在准备中。";
    }
    if (/学什么|课程|入门|学哪些/.test(q)) {
      if (data.learn) return data.learn;
      if (data.modules && data.modules.length) {
        var text = "";
        data.modules.forEach(function (m, i) {
          text += "### " + (i + 1) + ". " + m.title + "\n" + m.content + "\n\n";
        });
        return text;
      }
      return "课程内容还在准备中。";
    }
    if (/适合|要求|条件|什么样的人/.test(q)) {
      if (data.fit) return data.fit;
      return "适合条件信息还在准备中。";
    }
    if (/优点|缺点|好|坏|优劣|利弊/.test(q)) {
      if (data.pros_cons) return data.pros_cons;
      if (data.pros && data.cons) return "### 优势\n" + data.pros + "\n\n### 挑战\n" + data.cons;
      return "优缺点信息还在准备中。";
    }
    if (/前景|薪资|工资|待遇|挣钱|赚钱|就业/.test(q)) {
      if (data.jobs) return data.jobs;
      if (data.env) return data.env;
      return "就业信息请参考职业介绍。";
    }
    if (/建议|注意|推荐|挑学校|报考/.test(q)) {
      if (data.tips) return data.tips;
      return "建议信息还在准备中。";
    }
    if (/路线|规划|学习路径|怎么学/.test(q)) {
      if (data.roadmap) return data.roadmap;
      var rm = findRoadmap(data.name);
      if (rm && rm.content) return rm.content;
      return "学习路线还在准备中。先看看职业介绍和适合什么人。";
    }
    /* 关键词没匹配到，用模糊搜索知识库 */
    var kb = buildCareerKB(data);
    var result = searchKB(q, kb);
    if (result) return result;
    return "这个问题我还没有准备好答案。你可以问我：\n- 这个职业干什么\n- 需要学什么\n- 适合什么人\n- 有什么优缺点\n- 学习路线是什么\n\n或者换个问法试试？";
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
      box.innerHTML = '<div class="roadmap-box">路线图生产中，敬请期待。先看看职业名片和适合什么人。</div>';
    }
  }

  /* 探索足迹渲染 */
  function renderFootprint() {
    var fpArea = document.getElementById("footprintArea");
    var fpList = document.getElementById("fpList");
    if (!fpArea || !fpList) return;
    if (!viewedCareers.length) { fpArea.hidden = true; return; }
    fpList.innerHTML = viewedCareers.map(function (name) {
      var hasDetail = !!findCareer(name) || !!findMajor(name);
      return '<span class="fp-item" data-name="' + esc(name) + '" data-detail="' + hasDetail + '">' + esc(name) + "</span>";
    }).join("");
    fpArea.hidden = false;
    fpList.querySelectorAll(".fp-item").forEach(function (item) {
      item.addEventListener("click", function () {
        showDetail(item.dataset.name, item.dataset.detail === "true");
      });
    });
    /* 清除足迹 */
    var fpClear = document.getElementById("fpClear");
    if (fpClear) {
      fpClear.onclick = function (e) {
        e.stopPropagation();
        viewedCareers = [];
        saveState();
        fpArea.hidden = true;
      };
    }
    /* 折叠/展开 */
    var fpHeader = document.getElementById("fpHeader");
    if (fpHeader) {
      fpHeader.onclick = function (e) {
        if (e.target.classList.contains("fp-clear")) return;
        fpArea.classList.toggle("collapsed");
      };
    }
  }

  /* 侧边栏职业分类：就业职业（非专业），major 映射到专业数据 */
  var CAREER_CATEGORIES = {
    "💻 计算机与信息技术": [
      {name:"软件工程师",major:"软件工程"},
      {name:"前端开发工程师",major:"软件工程"},
      {name:"后端开发工程师",major:"软件工程"},
      {name:"全栈工程师",major:"软件工程"},
      {name:"网络运维工程师",major:"计算机科学与技术"},
      {name:"算法工程师",major:"人工智能"},
      {name:"AI应用开发工程师",major:"人工智能"},
      {name:"数据分析师",major:"人工智能"},
      {name:"嵌入式工程师",major:"电子信息工程"},
      {name:"测试工程师",major:"软件工程"},
      {name:"DevOps工程师",major:"计算机科学与技术"},
      {name:"数据库管理员",major:"计算机科学与技术"},
      {name:"信息安全工程师",major:"计算机科学与技术"},
      {name:"云计算工程师",major:"计算机科学与技术"},
      {name:"大数据工程师",major:"人工智能"},
      {name:"技术支持工程师",major:"计算机科学与技术"}
    ],
    "💰 金融与财务": [
      {name:"会计师",major:"会计学"},
      {name:"审计师",major:"会计学"},
      {name:"金融分析师",major:"金融学"},
      {name:"财务经理",major:"会计学"},
      {name:"税务专员",major:"会计学"},
      {name:"风险控制专员",major:"金融学"},
      {name:"投资顾问",major:"金融学"},
      {name:"信贷专员",major:"金融学"}
    ],
    "⚙️ 工程与制造": [
      {name:"机械工程师",major:"机械工程"},
      {name:"土木工程师",major:"土木工程"},
      {name:"电气工程师",major:"电子信息工程"},
      {name:"化工工程师",major:null},
      {name:"质量工程师",major:"机械工程"},
      {name:"工艺工程师",major:"机械工程"},
      {name:"设备工程师",major:"机械工程"},
      {name:"汽车工程师",major:"机械工程"}
    ],
    "📊 数据与研究": [
      {name:"数据分析师",major:"人工智能"},
      {name:"数据科学家",major:"人工智能"},
      {name:"市场分析师",major:null},
      {name:"用户研究分析师",major:null}
    ],
    "🎨 创艺与设计": [
      {name:"UI/UX设计师",major:null},
      {name:"平面设计师",major:null},
      {name:"工业设计师",major:null},
      {name:"动画设计师",major:null},
      {name:"游戏设计师",major:null}
    ],
    "📈 商业与管理": [
      {name:"产品经理",major:null},
      {name:"运营专员",major:null},
      {name:"销售代表",major:null},
      {name:"市场专员",major:null},
      {name:"人力资源专员",major:null},
      {name:"项目经理",major:null},
      {name:"供应链管理",major:null},
      {name:"电商运营",major:null}
    ]
  };

  function renderSidebar() {
    var list = document.getElementById("careerList");
    if (!list) return;
    var html = '<div class="sidebar-search"><input type="text" id="careerSearch" placeholder="🔍 搜索职业..." autocomplete="off"></div>';
    for (var cat in CAREER_CATEGORIES) {
      html += '<div class="sidebar-subcat" data-cat="' + esc(cat) + '">' + esc(cat) + '<span class="cat-arrow">▼</span></div>';
      html += '<div class="cat-items collapsed" data-cat="' + esc(cat) + '">';
      CAREER_CATEGORIES[cat].forEach(function (career) {
        var hasDetail = !!findCareer(career.name) || !!findMajor(career.major) || !!OTHER_CAREERS[career.name];
        html += '<div class="sidebar-item" data-name="' + esc(career.name) + '" data-major="' + esc(career.major || "") + '" data-detail="' + hasDetail + '">' +
          esc(career.name) + '<span class="si-badge">' + (hasDetail ? "📖" : "📝") + '</span></div>';
      });
      html += "</div>";
    }
    list.innerHTML = html;
    list.querySelectorAll(".sidebar-subcat").forEach(function (cat) {
      cat.addEventListener("click", function () {
        var items = list.querySelector('.cat-items[data-cat="' + cat.dataset.cat + '"]');
        if (items) items.classList.toggle("collapsed");
        cat.classList.toggle("collapsed");
      });
    });
    list.querySelectorAll(".sidebar-item").forEach(function (item) {
      item.addEventListener("click", function () {
        onSidebarClick(item.dataset.name, item.dataset.detail === "true", item, item.dataset.major);
      });
    });
    var searchInput = document.getElementById("careerSearch");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        var q = searchInput.value.trim().toLowerCase();
        list.querySelectorAll(".sidebar-item").forEach(function (item) {
          var nm = (item.dataset.name || "").toLowerCase();
          item.style.display = (!q || nm.indexOf(q) >= 0) ? "" : "none";
        });
        if (q) {
          list.querySelectorAll(".cat-items").forEach(function (items) { items.classList.remove("collapsed"); });
          list.querySelectorAll(".sidebar-subcat").forEach(function (cat) {
            cat.classList.remove("collapsed");
            var ci = list.querySelector('.cat-items[data-cat="' + cat.dataset.cat + '"]');
            if (ci) { var vis = 0; ci.querySelectorAll(".sidebar-item").forEach(function (it) { if (it.style.display !== "none") vis++; }); cat.style.display = vis > 0 ? "" : "none"; }
          });
        } else {
          list.querySelectorAll(".cat-items").forEach(function (items) { items.classList.add("collapsed"); });
          list.querySelectorAll(".sidebar-subcat").forEach(function (cat) { cat.classList.add("collapsed"); cat.style.display = ""; });
        }
      });
    }
  }

  function onSidebarClick(name, hasDetail, item, majorName) {
    document.querySelectorAll(".sidebar-item").forEach(function (el) { el.classList.remove("active"); });
    if (item) item.classList.add("active");
    document.getElementById("viewMain").hidden = true;
    document.getElementById("viewCourse").hidden = false;
    showDetail(name, hasDetail, majorName);
    saveState();
  }

  /* ===== 初始化 ===== */
  var WELCOME = "你好呀，我是「从心 Agent」。告诉我你喜欢做什么事、擅长什么、或者对什么好奇——我会帮你推导你的天赋特质，找到可能适合你的职业方向。不用想太多，随便说几句就行。";
  fetch("./data.json?v=2")
    .then(function (r) { return r.json(); })
    .then(function (d) {
      DATA = d;
      sendBtn.addEventListener("click", send);
      msgInput.addEventListener("keydown", function (e) { if (e.key === "Enter") send(); });
      var clearChatBtn = document.getElementById("clearChatBtn");
      if (clearChatBtn) clearChatBtn.addEventListener("click", newChat);

      /* 手机端汉堡菜单 */
      var menuToggle = document.getElementById("menuToggle");
      var sidebar = document.getElementById("sidebar");
      var sidebarOverlay = document.getElementById("sidebarOverlay");
      if (menuToggle && sidebar) {
        menuToggle.onclick = function () {
          sidebar.classList.toggle("open");
          if (sidebarOverlay) sidebarOverlay.classList.toggle("show");
        };
      }
      if (sidebarOverlay) {
        sidebarOverlay.onclick = function () {
          sidebar.classList.remove("open");
          sidebarOverlay.classList.remove("show");
        };
      }

      /* 快捷兴趣标签折叠 */
      var qtHeader = document.getElementById("quickTagsHeader");
      var qtArea = document.getElementById("quickTags");
      if (qtHeader && qtArea) {
        qtHeader.onclick = function () {
          qtHeader.classList.toggle("collapsed");
          qtArea.hidden = !qtArea.hidden;
        };
      }

      /* 快捷标签点击 */
      document.querySelectorAll(".qt-tag").forEach(function (tag) {
        tag.addEventListener("click", function () {
          msgInput.value = tag.dataset.text;
          send();
        });
      });

      /* 渲染侧边栏职业列表 */
      renderSidebar();

      /* 返回按钮 */
      document.getElementById("btnBack").addEventListener("click", function () {
        document.getElementById("viewCourse").hidden = true;
        document.getElementById("viewMain").hidden = false;
      });

      /* 顶层侧边栏分类折叠 */
      document.querySelectorAll(".sidebar > .sidebar-cat").forEach(function (cat) {
        cat.addEventListener("click", function () {
          var items = document.querySelector('.sidebar > .cat-items[data-cat="' + cat.dataset.cat + '"]');
          if (items) items.classList.toggle("collapsed");
          cat.classList.toggle("collapsed");
        });
      });

      /* 恢复或创建会话 */
      var savedSid = localStorage.getItem(CURRENT_SID_KEY);
      var sessions = loadSessions();
      var sidExists = false;
      for (var i = 0; i < sessions.length; i++) {
        if (sessions[i].id === savedSid) { sidExists = true; break; }
      }
      if (savedSid && sidExists) {
        switchSession(savedSid);
      } else {
        newChat();
      }
      renderFootprint();
      msgInput.focus();
    })
    .catch(function (e) {
      addMsg("数据加载失败：" + e.message + " — 请确保 data.json 与本文件在同一目录。", "agent");
    });
})();