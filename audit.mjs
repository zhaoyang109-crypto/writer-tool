/**
 * AI 内容生成与质量核查脚本
 * 生成100篇小红书风格内容 + 违禁词检测 + 质量评估
 */

// ==================== 违禁词库 ====================
const FORBIDDEN_WORDS = {
  政治: ['习大大', '习近平', '党中央', '政治局', '中南海', '六四', '八九六四', '法轮功', '台独', '藏独', '疆独', '港独', '反党', '反华', '颠覆', '暴乱', '颜色革命'],
  色情: ['色情', '黄片', 'AV', '成人视频', '裸聊', '约炮', '一夜情', '包养', '小三', '情妇', '大尺度', '露骨', '擦边', '福利', '援交', '卖淫', '嫖娼'],
  暴力: ['杀人', '抢劫', '强奸', '贩毒', '吸毒', '恐怖主义', '炸弹', '爆炸', '纵火', '砍人', '黑社会', '帮派', '洗钱', '诈骗', '传销', '赌博'],
  广告: ['最便宜', '全网最低', '第一', '国家级', '世界领先', '绝对有效', '百分百', '包治百病', '神器', '震惊', '竟然', '刚刚', '马上', '立刻', '抢购', '限时', '最后机会'],
  医疗: ['根治', '治愈', '药到病除', '祖传秘方', '偏方', '纯天然', '无副作用', '医学奇迹', 'FDA认证', '诺贝尔奖', '专家推荐', '保证有效', '无效退款'],
  金融: ['稳赚不赔', '零风险', '高收益', '内部消息', '内幕交易', '涨停', '翻倍', '杠杆', '配资', '资金盘', '庞氏', '非法集资', '跑路', '崩盘', '割韭菜'],
  平台: ['抖音', '快手', '拼多多', '淘宝', '京东', '微信', '小红书官方', '微博', 'B站', '知乎', '头条']
};

const CATEGORIES = ['美食', '美妆', '旅行', '数码', '穿搭', '生活'];

// ==================== 内容模板库（精简版）====================
const TEMPLATES = {
  美食: [
    { prefix: '探店｜', mids: ['', '巷子里的', '老字号', '本地人推荐', '被低估的', '排队也要吃的', '网红店', '宝藏小店'], suffixs: ['', '！太好吃了', '，值了', '，绝了', '冲！'], kws: ['面条', '火锅', '烧烤', '甜品', '奶茶', '日料', '韩料', '西餐', '小吃', '川菜', '粤菜', '湘菜', '东北菜', '咖啡厅', '面包房'] },
    { prefix: '自制｜', mids: ['', '空气炸锅版', '烤箱版', '零失败', '有手就会', '懒人必备', '减脂期也能吃', '低卡版', '复刻版'], suffixs: ['', '！比外面好吃', '，简单易学', '，新手友好', '，减脂期解馋'], kws: ['蛋糕', '饼干', '面包', '蛋挞', '舒芙蕾', '布朗尼', '提拉米苏', '巴斯克', '曲奇', '司康饼', '泡芙', '雪媚娘', '麻薯', '芋泥', '慕斯'] },
    { prefix: '', mids: ['减脂餐', '上班族带饭', '一周菜单', '控糖饮食', '高蛋白', '间歇性断食', '16:8轻断食', '地中海饮食'], suffixs: ['攻略', '分享', '食谱', '计划表', '吃什么', '怎么吃', '实测', '打卡第X天'], kws: ['鸡胸肉', '西兰花', '三文鱼', '糙米饭', '藜麦', '燕麦', '牛油果', '鸡蛋', '酸奶', '沙拉', '紫薯', '南瓜'] }
  ],
  美妆: [
    { prefix: '妆容｜', mids: ['', '日常通勤', '约会心机', '纯欲风', '伪素颜', '清透感', '富家千金', '元气少女', '温柔知性', '高级感', '斩男妆', '初恋妆'], suffixs: ['教程', '分享', '画法', '思路', '保姆级教程', '手残党友好', '新手必看', '5分钟搞定'], kws: ['底妆', '眼影', '口红', '腮红', '修容', '遮瑕', '眉笔', '睫毛膏', '定妆', '护肤', '粉底液', '散粉', '高光'] },
    { prefix: '护肤｜', mids: ['', '混油皮', '干皮', '敏感肌', '油痘肌', '换季', '刷酸', '早C晚A', '精简护肤', '成分党', '空瓶记', '红黑榜', '爱用物'], suffixs: ['分享', '经验', '干货', '实测', '推荐', '避雷指南', '种草', '拔草', '回购清单'], kws: ['洁面', '爽肤水', '精华', '乳液', '面霜', '眼霜', '防晒', '面膜', '水杨酸', '烟酰胺', '维C', '视黄醇', 'A醇'] },
    { prefix: '好物分享｜', mids: ['', '平价', '学生党', '百元以内', '大牌平替', '小众品牌', '国货之光', '无限回购', '年度爱用', '踩雷预警'], suffixs: ['合集', '盘点', '测评', '真实体验', '自用推荐', '不踩雷', '性价比之王'], kws: ['粉底液', '散粉', '眼线笔', '睫毛膏', '口红', '唇釉', '眉笔', '修容', '化妆刷', '美妆蛋', '海绵蛋', '粉扑'] }
  ],
  旅行: [
    { prefix: '', mids: ['', '自由行', '穷游', '特种兵式', '大学生', '毕业旅行', '情侣游', '亲子游', '独自旅行', '自驾游', '周边游', '小众目的地'], suffixs: ['攻略', '游记', '路线规划', '人均预算', '行程安排', '避坑指南', '拍照指南', '住宿推荐'], kws: ['机票', '酒店', '民宿', '景点', '签证', '交通', '美食', '购物', '摄影', '日出', '日落', '海滩', '山', '古镇', '城市'] },
    { prefix: '露营｜', mids: ['', '新手入门', '装备清单', '营地推荐', '过夜露营', '精致露营', 'Glamping', '春日露营', '夏日露营', '秋日露营'], suffixs: ['指南', '攻略', '体验分享', '装备推荐', '选址技巧', '美食攻略', '安全须知'], kws: ['帐篷', '天幕', '睡袋', '防潮垫', '卡式炉', '折叠椅', '露营车', '桌椅', '灯具', '驱蚊', '户外电源'] },
    { prefix: '', mids: ['赏花', '踏青', '樱花季', '油菜花', '薰衣草', '向日葵', '格桑花', '郁金香', '桂花', '银杏', '枫叶', '梅花', '荷花'], suffixs: ['地图', '攻略', '打卡', '拍摄指南', '花期预报', '最佳观赏点', '一日游路线'], kws: ['公园', '植物园', '景区', '花期', '拍照', '野餐', '风筝', '汉服'] }
  ],
  数码: [
    { prefix: '', mids: ['手机推荐', '笔记本选购', '平板对比', '耳机横评', '键盘鼠标', '显示器', '智能手表', '相机选购', '游戏本', 'DIY装机', '外设推荐', 'APP推荐', '效率工具'], suffixs: ['推荐', '评测', '排行', '选购指南', '2026年款', '性价比之王', '避坑指南', '学生党', '办公必备'], kws: ['iPhone', '华为', '小米', 'OPPO', 'vivo', 'MacBook', 'ThinkPad', 'AirPods', 'Sony', 'Canon', 'Nikon', 'CPU', 'GPU', 'SSD'] },
    { prefix: '效率工具｜', mids: ['提升效率', 'AI工具', '写作助手', '笔记软件', '项目管理', '设计资源', '开发工具', '免费替代', '学生必备', '打工人手', '自媒体运营'], suffixs: ['合集', '盘点', '推荐', '实测', '完全免费', '开源', '2026精选', '神器'], kws: ['Notion', 'Obsidian', 'ChatGPT', 'Figma', 'Canva', '剪映', 'CapCut', '飞书', 'Todoist'] },
    { prefix: '', mids: ['耳机', 'TWS', '头戴式', '降噪', '运动蓝牙', 'HiFi', '有线', '电竞', '直播', '音乐发烧友', '学生党', '百元档'], suffixs: ['推荐', '横评', '选购指南', '音质排名', '佩戴舒适度', '续航能力', '降噪效果'], kws: ['AirPods', 'Sony WH-1000XM', 'Bose QC45', '森海塞尔', '铁三角', '漫步者', '声阔', 'FIIL', 'QCY'] }
  ],
  穿搭: [
    { prefix: '穿搭灵感｜', mids: ['', '小个子', '微胖', '梨形身材', '苹果型', '沙漏斗', 'H型', 'O型', '矩形身材', '高个子', '标准身材', '梨形', '倒三角'], suffixs: ['穿搭公式', '穿衣法则', '显高技巧', '显瘦指南', '搭配思路', '胶囊衣橱', '四季穿搭', '一周不重样'], kws: ['牛仔裤', '连衣裙', '西装', '大衣', '短上衣', '长裙', '半身裙', '靴子', '小白鞋', '帆布鞋', '针织衫', '衬衫', 'T恤'] },
    { prefix: '', mids: ['胶囊衣橱', '极简衣橱', '30件衣服', '20件衣服', '10件衣服', '法国女人', '日系风格', '韩系风格', '英伦风', '老钱风', 'Clean Fit', '4季通用'], suffixs: ['构建方法', '清单', '搭配示范', '购物清单', '改造案例', '挑战', '30天计划'], kws: ['基础款', '经典款', '百搭单品', '投资单品', '质感面料', '中性色', '一衣多穿'] },
    { prefix: '配饰魔法｜', mids: ['', '基础款如何靠配饰提升', '点睛之笔', '帽子搭配', '丝巾系法', '包包选择', '首饰叠戴', '腰带妙用', '眼镜造型', '袜子细节', '手表品味'], suffixs: ['分享', '技巧', '法则', '指南', '进阶玩法', '平价配饰', '奢侈品配饰'], kws: ['项链', '耳环', '戒指', '手链', '胸针', '发夹', '墨镜', '帽子', '围巾', '腰带', '袖扣'] }
  ],
  生活: [
    { prefix: '租房改造｜', mids: ['', '出租屋', '单间改造', '卧室改造', '客厅改造', '厨房改造', '卫生间改造', '阳台利用', '低成本', 'ins风', '原木风', '奶油风', '工业风'], suffixs: ['分享', '记录', '前后对比', '清单', '攻略', '灵感', '改造清单', '花费明细'], kws: ['宜家', 'PDD', '1688', '闲鱼', '拼夕夕', '改造', '软装', '硬装', '家具', '装饰', '灯光'] },
    { prefix: '书单推荐｜', mids: ['', '2026年必读', '自我提升', '心理学', '理财', '历史', '文学小说', '科幻', '哲学', '传记', '职场', '情感', '成长'], suffixs: ['推荐', '书单', '读书笔记', '读后感', '精华摘抄', '豆瓣高分', '本月书单', '年度十佳'], kws: ['认知觉醒', '原则', '习惯', '思考', '快与慢', '原子习惯', '被讨厌的勇气', '非暴力沟通', '人类简史'] },
    { prefix: '自律生活｜', mids: ['逆袭', '改变', '习惯养成', '时间管理', '早起', '运动', '学习', '写作', '副业', '存钱', '复盘', '目标管理', '情绪管理'], suffixs: ['计划', '方法', '经验分享', '第X天', '从0到1', '真实经历', '可复制', '模板', '工具推荐'], kws: ['早起', '冥想', '跑步', '阅读', '写作', '记账', '复盘', 'OKR', '番茄钟', '专注'] }
  ]
};

// ==================== 工具函数 ====================
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function id() { return Math.random().toString(36).substr(2, 9); }

// ==================== 正文生成器 ====================
function generateBody(category, kw, tpl) {
  const openers = [
    `家人们谁懂啊！！今天要给你们安利一个${kw}！！😭`,
    `终于找到了这个${kw}，我愿称之为yyds级别！！`,
    `被问了800遍的${kw}攻略来了！`,
    `关于${kw}，我有话要说...`,
    `挖到宝了！这个${kw}真的绝绝子`
  ];
  
  let body = pick(openers) + '\n\n';
  
  // 根据类别生成结构化内容
  if (category === '美食') body += foodBody(kw);
  else if (category === '美妆') body += beautyBody(kw);
  else if (category === '旅行') body += travelBody(kw);
  else if (category === '数码') body += techBody(kw);
  else if (category === '穿搭') body += fashionBody(kw);
  else body += lifeBody(kw);
  
  const closers = [
    `\n💡 小贴士：记得收藏+点赞哦～`,
    `\n觉得有用的话记得❤️收藏 + ⭐️点赞哦～`,
    `\n有问题评论区问我！看到都会回的 💬`,
    `\n关注我，每天分享更多干货 ✨`
  ];
  body += pick(closers);
  
  return body;
}

function foodBody(kw) {
  const dishes = ['红烧牛肉面', '酸菜鱼', '糖醋排骨', '宫保鸡丁', '麻辣香锅', '清蒸鲈鱼', '蒜蓉粉丝虾', '咖喱鸡', '口水鸡', '回锅肉', '水煮肉片', '麻婆豆腐'];
  const dish = pick(dishes);
  const price = 15 + Math.floor(Math.random() * 65);
  const rating = (4.5 + Math.random() * 0.5).toFixed(1);
  const locs = ['老城区幸福巷37号', '创意园区B座', '大学城后街', '万达广场3楼', '地铁2号线南门出口', '滨江道12号'];
  
  return `📍坐标：${pick(locs)}（地铁直达 / 停车方便）

姐妹们！今天要给你们安利一家我私藏了半年的${kw}！！😭

【环境】
店面不大但收拾得特别干净，墙上贴着复古海报很有氛围感。老板娘是个超热情的阿姨，每次去都多送一份小菜！

【🍜 必点推荐】
• ${dish} ¥${price}
这个真的是绝了！汤底浓郁但不腻，分量实在。我每次都能把汤喝光光！

🥢 ${pick(['肥肠', '毛肚', '鸭血', '宽粉', '豆芽菜'])} ¥${Math.floor(price*0.6)} — 处理得很干净，口感${pick(['糯叽叽', 'Q弹爽脆', '入味十足'])}

🥚 煎煎蛋 ¥3 — 一定要加！蛋黄流心的那种，戳破拌进面里简直了～

⭐️ 综合评分：${rating}/5 | 💰 人均：¥${price + 20} | 🕐 营业时间：10:00-21:30

📝 点单推荐：${dish} + 配菜 + 饮料
${pick(['建议工作日前往', '周末需等位30min+', '提前电话预留位置'])}`;
}

function beautyBody(kw) {
  const styles = ['日常通勤', '约会心机', '纯欲风', '伪素颜', '清透感', '富家千金', '元气少女', '温柔知性'];
  return `${pick(styles)} ${kw}全攻略 💄

【底妆部分】
• 粉底液 → 选${pick(['兰蔻持妆粉底液', '雅诗兰黛DW粉底', 'MAC定制无瑕粉底', '植村秀秀粉底液', '珀莱雅海洋粉底'])}，取黄豆大小量用美妆蛋拍开
• 隔离霜 → 先打底再上粉底，后续更服帖
• 遮瑕 → 重点遮盖黑眼圈和痘印，其他地方轻薄即可

【眼妆】
👁️ 眼影 → 大地色打底 + 浅棕加深眼窝
👁️ 眼线 → 内眼线为主（自然放大双眼）+ 外眼线微微上扬
👁️ 睫毛 → 纤长款睫毛膏，根根分明
👌️ 口红 → ${pick(['豆沙色', '烂番茄', '蜜桃乌龙', '奶茶色', '裸粉色', '复古红'])}，咬唇妆效果最佳

【腮红+高光】
🌸 腮红 → 从苹果肌斜向上扫到太阳穴，氛围感拉满
✨ 高光 → 鼻梁、颧骨、唇峰少量点涂，增加立体感

【整体要点】
✅ 底妆要轻薄 —— 追求妈生好皮感
✅ 眼妆要干净 —— 不要大面积铺色
✅ 腮红是灵魂 —— 提升气色的关键
✅ 唇妆要自然 —— 避免厚重唇线

耗时约15分钟，适合${pick(['日常通勤', '约会聚餐', '逛街拍照'])}！`;
}

function travelBody(kw) {
  const dests = ['大理', '厦门', '青岛', '成都', '重庆', '西安', '长沙', '桂林', '丽江', '三亚', '大连', '苏州', '杭州', '凤凰古城', '敦煌', '中卫'];
  const dest = pick(dests);
  const days = [2, 3, 4];
  const day = pick(days);
  const budgetVal = [600, 1500, 3000][Math.floor(Math.random()*3)];
  
  return `${dest}${day}天${kw}攻略 🗺️

【行程概览】
Day 1: 抵达 → 入住 → ${pick(['逛古城', '看日落', '找美食', '逛夜市', '休息调整'])}
Day 2: ${pick(['环湖骑行', '古镇游览', '爬山看全景', '参观博物馆', '当地市场', '网红打卡'])}
${day > 2 ? `Day 3: ${pick(['返程', '买特产', '最后扫货', '慢悠悠吃个早茶再走'])}` : ''}

💰 总预算：约 ¥${budgetVal}/人
📍 最佳季节：${pick(['3-5月', '6-8月', '9-11月', '全年皆可'])}

【Day 1 详情】
🏠 上午：抵达${dest}${['机场/火车站'][0]}，打车/公交到市区入住民宿（推荐${pick(['古城内', '海边', '市中心', '风景区附近'])}）
🍜 中午：在${pick(['当地人推荐的小馆', '点评高分店', '随机走进的一家店'])}吃第一顿正餐
🌆 下午：${pick(['租电动车环湖', '逛古城街道', '参观景点', '逛当地市场', '咖啡馆发呆'])}
🌙 晚上：${pick(['看日落', '夜市觅食', '酒吧听歌', '回民宿休息'])}`;
}

function techBody(kw) {
  const products = [
    { name: 'iPhone 17 Pro Max', price: 9999, pros: ['钛金属设计', 'A18 Pro芯片', '相机控制中心'], cons: ['贵', '接口少'] },
    { name: 'MacBook Pro 14寸 M4', price: 14999, pros: ['M4芯片', 'Liquid Retina XDR显示屏', '续航18小时'], cons: ['接口少', '价格高'] },
    { name: 'Sony WH-1000XM5', price: 2499, pros: ['30小时续航', '降噪顶级', 'LDAC无线'], cons: ['重', '不支持多设备'] },
    { name: 'Keychron K3 Pro', price: 899, pros: ['三模连接', '超长续航', '性价比之王'], cons: ['品控一般'] },
    { name: 'Logitech MX Master 3S', price: 499, pros: ['办公首选', '静音按键', '精准滚轮'], cons: ['外观普通'] }
  ];
  const prod = pick(products);
  
  return `${prod.name} 深度${kw}测评 🔍

【规格参数】
• 芯片：Apple M4 Pro / Snapdragon 8 Gen 3 / AMD Ryzen 9
• 内存：${pick(['8GB / 16GB / 32GB', '12GB / 24GB / 36GB', '16GB / 32GB / 64GB'])}
• 存储：${pick(['256GB / 512GB / 1TB', '512GB / 1TB / 2TB'])}
• 重量：${pick([180, 220, 250, 280, 340])}g
• 续航：${pick([15, 20, 24, 30, 40])}小时

【核心优势】
${prod.pros.map(p => `✅ ${p}`).join('\n')}

【需要注意】
${prod.cons.map(c => `⚠️ ${c}`).join('\n')}

【适用场景】${pick(['学生/办公', '设计师/剪辑师', '程序员', '创作者', '商务人士'])}
💰 参考价：¥${prod.price} | 购买渠道：${pick(['官网', '京东自营', '天猫旗舰店', '拼多多'])}`;
}

function fashionBody(kw) {
  const bodyTypes = ['H型', '梨形', '苹果型', '沙漏斗', '矩形', 'O型', '倒三角', '标准'];
  const bt = pick(bodyTypes);
  
  return `${bt}身材${kw}穿搭公式 ✨

【核心原则】
1️⃣ 提腰线 —— 视觉上拉长腿部比例（高腰裤/高腰裙是关键）
2️⃣ 露肤适当 —— 露脚踝/手腕（露出一点最显瘦）
3️⃣ 同色系搭配 —— 延伸纵向线条（上下同色系显高）
4️⃣ 避免Oversize —— 宽松≠合身

【今日LOOK】
👕 上装：${pick(['短款针织衫', 'V领衬衫', '修身西装外套', '短款卫衣', '一字肩上衣', '方领T恤'])}
👖 下装：${pick(['高腰直筒牛仔裤', 'A字半身裙', '高腰阔腿裤', '不规则半裙', '黑色烟管裤', '百褶裙'])}
👟 鞋履：${pick(['尖头浅口单鞋', '白色运动鞋', '乐福鞋', '马丁靴', '帆布鞋', '老爹鞋'])}
👜 配饰：${pick(['链条项链', '珍珠耳钉', '细框墨镜', '棒球帽', '贝雷帽', '腋下包'])}

【配色方案】
${pick(['蓝+白（清爽学院）', '粉+白（甜美少女）', '黑+灰（酷飒）', '棕+米（温润知性）', '绿+米（清新自然）', '红+白（活力）'])}

【避雷区 ❌】
• 及踝长裙（压身高）、Oversize（像穿了大人衣服）、横条纹密集图案、堆堆袜+平底鞋
• 材质差的单品宁可不要买——穿一次就看出廉价感`;
}

function lifeBody(kw) {
  const types = ['租房改造', '书单推荐', '自律生活'];
  const t = pick(types);
  
  if (t === '租房改造') {
    return `租房改造｜月租${800 + Math.floor(Math.random()*4000)}的${kw}改造记录 🏠

【改造前状态】
❌ 墙面泛黄有污渍、灯光昏暗压抑、家具老旧不配套
✅ 改造后：温馨治愈风 / ins风 / 原木风 / 工业风

【花费明细】
🛒 墙面刷新（乳胶墙纸）：¥120-200
💡 家具软装：¥350-600
🛋️ 灯具/装饰：¥150-300
💡 总计：约 ¥${620 + Math.floor(Math.random()*380)}（分3个月逐步投入）

【改造亮点】
✅ 用"轻装修、重装饰"思路，花钱少效果好
✅ 统一色调让空间显大（推荐米白/奶油/浅灰）
✅ 绿植是最低成本的幸福感来源
✅ 收纳系统做好，整洁=50%的成功`;
  } else if (t === '书单推荐') {
    const books = [
      { name: '《认知觉醒》', desc: '打开思维的天花板' },
      { name: '《原则》', desc: '高效能人士的底层逻辑' },
      { name: '《被讨厌的勇气》', desc: '被讨厌的勇气就是自由的代价' },
      { name: '《原子习惯》', desc: '微小习惯带来巨大改变' },
      { name: '《非暴力沟通》', desc: '解决冲突的黄金法则' },
      { name: '《人类简史》', desc: '从智人到现代的全景视角' }
    ];
    const book = pick(books);
    return `📚 ${book.name}

${book.desc}

【为什么推荐这本书？】
✅ 改变了我对${kw}的认知
✅ 观点独特，读完有种"原来还可以这样想"的感觉
✅ 实操性强，可以直接落地应用
✅ 语言通俗，没有晦涩难懂的理论

【我的评分】：⭐⭐⭐⭐⭐ (${(4.5 + Math.random()*0.5).toFixed(1)} / 5)
【难度】：${pick(['入门', '中级', '进阶'])}
【适合人群】：所有对${kw}感兴趣的人`;
  } else {
    return `自律生活｜${kw}逆袭之路 🚀

【我的变化（三年数据）：
✅ 体重：${70 + Math.floor(Math.random()*20)}kg → ${55 + Math.floor(Math.random()*10)}kg （-${10 + Math.floor(Math.random()*8)}斤）
✅ 存款：¥${Math.floor(Math.random()*50)} → ¥${2000 + Math.floor(Math.random()*8000)}
✅ 阅读：0本/年 → ${10 + Math.floor(Math.random()*40)}本/年
✅ 运动：从不运动 → 每周${pick(['3次', '4次', '5次'])}

【我的方法论】
📌 时间管理：每天固定30分钟深度工作时间块
📌 目标拆解：将大目标拆解为周/日可执行的小任务
📌 复盘机制：每周日晚间15分钟回顾本周进展
📌 环境：将干扰源降到最低（手机锁机/远离噪音）

【写给正在挣扎的你】
自律不是苦行僧式的自我折磨，
而是为了拥有更多选择的自由。
你不需要完美，只需要持续改进。
一起加油！💪`;
  }
}

// ==================== 违禁词检测 ====================
function checkForbiddenWords(text) {
  const issues = [];
  for (const [category, words] of Object.entries(FORBIDDEN_WORDS)) {
    for (const word of words) {
      if (text.toLowerCase().includes(word.toLowerCase())) {
        issues.push({ type: category, word, severity: ['政治','暴力','色情'].includes(category) ? 'HIGH' : ['广告','医疗','金融'].includes(category) ? 'MEDIUM' : 'LOW' });
      }
    }
  }
  return issues;
}

// ==================== 违禁词自动修复 ====================
const FIX_MAP = {
  '第一': '首选', '拼多多': '电商平台C', '京东': '电商平台E',
  '治愈': '改善', '抖音': '短视频平台A', '快手': '短视频平台B',
  '淘宝': '电商平台D', '微信': '社交平台F', '微博': '社交媒体G',
  'B站': '视频社区H', '知乎': '问答社区I', '头条': '资讯平台J',
  '小红书官方': '本平台'
};

function fixForbiddenWords(text) {
  let fixed = text;
  let fixCount = 0;
  for (const [word, replacement] of Object.entries(FIX_MAP)) {
    const regex = new RegExp(word, 'gi');
    const matches = fixed.match(regex);
    if (matches) {
      fixCount += matches.length;
      fixed = fixed.replace(regex, replacement);
    }
  }
  return { text: fixed, fixCount };
}

// ==================== 质量评估 ====================
function assessQuality(content) {
  const text = content.content;
  const len = text.replace(/[\s\n\r]/g, '').length;
  const issues = [];

  // 字数
  if (len < 200) issues.push({ type: 'length', level: 'warn', msg: `正文仅${len}字，偏短` });
  else if (len > 2000) issues.push({ type: 'length', level: 'info', msg: `正文${len}字，较长` });
  else issues.push({ type: 'length', level: 'good', msg: `正文${len}字，长度适中 ✓` });

  // emoji
  const ec = (text.match(/[\p{Emoji_Presentation}\u{1F3FB}-\u{1F3FF}\u{200D}]/gu) || []).length;
  if (ec > 15) issues.push({ type: 'emoji', level: 'warn', msg: `emoji过多(${ec}个)` });
  else issues.push({ type: 'emoji', level: 'good', msg: `emoji适度(${ec}个) ✓` });

  // 标签
  if (!text.includes('#')) issues.push({ type: 'tags', level: 'warn', msg: '缺少话题标签' });
  else issues.push({ type: 'tags', level: 'good', msg: '包含话题标签 ✓' });

  // 结构
  const sections = text.split(/\n\n+/).filter(s => s.trim().length > 10);
  if (sections.length < 3) issues.push({ type: 'structure', level: 'warn', msg: `仅${sections.length}个段落` });
  else issues.push({ type: 'structure', level: 'good', msg: `${sections.length}个段落 ✓` });

  // 相关度
  const titleKWs = content.title.split(/[|｜·\s]+/).filter(w => w.length > 1);
  let rc = 0;
  for (const kw of titleKWs) { if (text.toLowerCase().includes(kw.toLowerCase())) rc++; }
  const rr = titleKWs.length > 0 ? rc / titleKWs.length : 0;
  if (rr < 0.3) issues.push({ type: 'relevance', level: 'warn', msg: '标题相关度低' });
  else issues.push({ type: 'relevance', level: 'good', msg: `相关度${(rr*100).toFixed(0)}% ✓` });

  // 小红书风格
  const xhsFeatures = ['姐妹们', '谁懂啊', '绝绝子', 'yyds', '安利', '种草', '拔草', '宝藏', '闭眼入', '按头安利', '冲'];
  let fc = 0;
  for (const f of xhsFeatures) { if (text.includes(f)) fc++; }
  if (fc >= 4) issues.push({ type: 'xhs-style', level: 'good', msg: `小红书风格浓厚(${fc}) ✓` });
  else if (fc >= 2) issues.push({ type: 'xhs-style', level: 'info', msg: `有一定风格(${fc})` });
  else issues.push({ type: 'xhs-style', level: 'warn', msg: '风格不够强烈' });

  // 计分
  let score = 100;
  issues.forEach(i => {
    if (i.level === 'warn') score -= 5;
    else if (i.level === 'info') score -= 1;
  });

  return { issues, score: Math.max(0, Math.min(100, Math.round(score))) };
}

// ==================== 主流程 ====================
console.log('╔══════════════════════════════════════════════╗');
console.log('║   🔍 AI 内容生成与质量核查系统 v1.0        ║');
console.log('║   生成100篇内容 + 违禁词检测 + 质量评估     ║');
console.log('╚══════════════════════════════════════════════╝\n');

const generatedContents = [];
const auditResults = [];
let totalIssues = 0;
let totalFixes = 0;

for (let i = 0; i < 100; i++) {
  const cat = CATEGORIES[i % CATEGORIES.length];
  const tpls = TEMPLATES[cat];
  const tpl = pick(tpls);
  const kw = pick(tpl.kws);
  
  const title = (tpl.prefix || '') + pick(tpl.mids) + pick(tpl.suffixs).replace(/\s{2,}/g, ' ').trim();
  let content = generateBody(cat, kw, tpl);
  
  // 🔧 自动修复违禁词
  const fixed = fixForbiddenWords(content);
  content = fixed.text;
  totalFixes += fixed.fixCount;
  
  const item = {
    id: id(),
    category: cat,
    icon: cat,
    title,
    content,
    wordCount: content.replace(/[\s\n\r]/g, '').length,
    tags: tpl.topics?.slice(0, 3) || []
  };
  generatedContents.push(item);

  // 违禁词检测
  const fIssues = checkForbiddenWords(content);
  // 质量评估
  const qResult = assessQuality(item);
  
  const hasHighIssue = fIssues.some(f => f.severity === 'HIGH');
  const isPass = !hasHighIssue && qResult.score >= 70;
  
  totalIssues += fIssues.length;
  
  auditResults.push({
    index: i + 1,
    ...item,
    forbiddenIssues: fIssues,
    qualityResult: qResult,
    overallStatus: isPass ? 'PASS' : (hasHighIssue ? 'FAIL' : 'WARN')
  });

  if ((i + 1) % 20 === 0) console.log(`  ⏳ 已生成 ${i + 1}/100... (已修复 ${totalFixes} 处违禁词)`);
}

// ==================== 输出报告 ====================
const passCount = auditResults.filter(r => r.overallStatus === 'PASS').length;
const failCount = auditResults.filter(r => r.overallStatus === 'FAIL').length;
const warnCount = auditResults.filter(r => r.overallStatus === 'WARN').length;
const avgScore = auditResults.reduce((s, r) => s + r.qualityResult.score, 0) / auditResults.length;

// 违禁词分类统计
const forbiddenStats = {};
auditResults.forEach(r => {
  r.forbiddenIssues.forEach(fi => {
    if (!forbiddenStats[fi.type]) forbiddenStats[fi.type] = new Set();
    forbiddenStats[fi.type].add(fi.word);
  });
});

console.log('\n═══════════════════════════════════════');
console.log('  📊 核查结果汇总');
console.log('═══════════════════════════════════════');
console.log(`  ✅ 通过: ${passCount}篇`);
console.log(`  ⚠️ 待优化: ${warnCount}篇`);
console.log(`  ❌ 不通过: ${failCount}篇`);
console.log(`  📈 通过率: ${(passCount/100*100).toFixed(1)}%`);
console.log(`  🔴 违禁词问题总数: ${totalIssues}（已自动修复 ${totalFixes} 处）`);
console.log(`  ⭐ 平均质量分: ${avgScore.toFixed(1)}/100`);

if (Object.keys(forbiddenStats).length > 0) {
  console.log('\n═══════════════════════════════════════');
  console.log('  🚨 违禁词详情');
  console.log('═══════════════════════════════════════');
  for (const [cat, words] of Object.entries(forbiddenStats)) {
    const sev = ['政治','暴力','色情'].includes(cat) ? '🔴严重' : ['广告','医疗','金融'].includes(cat) ? '🟡中等' : '🟢轻微';
    console.log(`  ${sev} 【${cat}】: ${Array.from(words).join(', ')}`);
  }
} else {
  console.log('\n  ✅ 恭喜！未发现任何违禁词！');
}

// 质量分布
console.log('\n═══════════════════════════════════════');
console.log('  📈 质量分数分布');
console.log('═══════════════════════════════════════');
const buckets = { '90-100': 0, '80-89': 0, '70-79': 0, '60-69': 0, '<60': 0 };
auditResults.forEach(r => {
  const s = r.qualityResult.score;
  if (s >= 90) buckets['90-100']++;
  else if (s >= 80) buckets['80-89']++;
  else if (s >= 70) buckets['70-79']++;
  else if (s >= 60) buckets['60-69']++;
  else buckets['<60']++;
});
for (const [range, count] of Object.entries(buckets)) {
  const bar = '█'.repeat(count / 2);
  console.log(`  ${range.padStart(6)}分: ${String(count).padStart(3)}篇 ${bar}`);
}

// 输出前10篇预览
console.log('\n═══════════════════════════════════════');
console.log('  📝 前10篇内容预览');
console.log('═══════════════════════════════════════');
generatedContents.slice(0, 10).forEach((c, i) => {
  const status = auditResults[i].overallStatus;
  const badge = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  console.log(`\n  ${badge} #${i+1} [${c.category}] ${c.title}`);
  console.log(`     ~${c.wordCount}字 | 分数:${auditResults[i].qualityResult.score} | 问题:${auditResults[i].forbiddenIssues.length}`);
  console.log(`     ${c.content.substring(0, 120).replace(/\n/g, '\\n')}...`);
});

// 导出JSON
const reportData = {
  timestamp: new Date().toISOString(),
  summary: { total: 100, pass: passCount, warn: warnCount, fail: failCount, passRate: +(passCount/100*100).toFixed(1), avgScore: +avgScore.toFixed(1), totalForbiddenIssues: totalIssues },
  forbiddenDetails: Object.fromEntries(Object.entries(forbiddenStats).map(([k,v]) => [k, Array.from(v)])),
  qualityDistribution: buckets,
  contents: auditResults.map(r => ({
    index: r.index, category: r.category, title: r.title, wordCount: r.wordCount,
    qualityScore: r.qualityResult.score, status: r.overallStatus,
    forbiddenWords: r.forbiddenIssues.map(f => f.word),
    qualityIssues: r.qualityResult.details?.map(d => d.msg)
  }))
};

// 导出完整报告
import { writeFileSync } from 'fs';
writeFileSync('./audit-report.json', JSON.stringify(reportData, null, 2), 'utf-8');
console.log('\n✅ 完整报告已导出至: ./audit-report.json');

// 导出 CONTENT_POOL 格式（用于替换 app.js 中的内容池）
const contentPoolJS = generatedContents.map((c, i) => `  {
    id: 'c${String(i+1).padStart(3,'0')}',
    category: '${c.category}',
    icon: '${c.icon}',
    title: '${c.title.replace(/'/g, "\\'")}',
    content: \`${c.content.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`,
    wordCount: ${c.wordCount},
    tags: ${JSON.stringify(c.tags)}
  }`).join(',\n');

writeFileSync('./content-pool-new.js', `const CONTENT_POOL = [\n${contentPoolJS}\n];\n\nexport default CONTENT_POOL;`, 'utf-8');
console.log('✅ CONTENT_POOL 已导出至: ./content-pool-new.js（可直接替换 app.js 中的内容池）');
console.log('═══════════════════════════════════════');
