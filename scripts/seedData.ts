/**
 * 一天完整假数据：10 个选题，每题 2~3 条来源热搜 + 1~2 条爆款视频，至少 1 条黑马。
 * 供 scripts/seed.ts 落库使用，也方便后续单测 / UI 参照。
 */

export interface SeedVideo {
  platform: string;
  url: string;
  title: string;
  author_name: string;
  follower_count: number;
  like_count: number;
  comment_count: number;
  share_count: number;
  transcript?: string;
  published_at: string;
}

export interface SeedHotItem {
  platform: string;
  title: string;
  url: string;
  raw_heat: string;
}

export interface SeedTopic {
  rank: number;
  title: string;
  angle: string;
  summary: string;
  category: string;
  heat_score: number;
  source_platforms: string[];
  suitable_forms: string[];
  hot_items: SeedHotItem[];
  videos: SeedVideo[];
}

export const seedTopics: SeedTopic[] = [
  {
    rank: 1,
    title: '领导突然问"你怎么看"：3 秒接话术',
    angle: '打工人嘴替视角，把内心 OS 翻译成体面话',
    summary: '开会被点名、领导抛回问题时的高情商接话模板，分"先稳住—给框架—留余地"三步。',
    category: '职场',
    heat_score: 95,
    source_platforms: ['weibo', 'douyin'],
    suitable_forms: ['口播', '剧情'],
    hot_items: [
      { platform: 'weibo', title: '#开会被领导点名怎么办#', url: 'https://s.weibo.com/weibo?q=开会被领导点名', raw_heat: '热度 482万' },
      { platform: 'douyin', title: '职场接话术上热门', url: 'https://www.douyin.com/search/职场接话术', raw_heat: '12.3w 讨论' },
    ],
    videos: [
      {
        platform: 'douyin',
        url: 'https://www.douyin.com/video/fake-breakout-1',
        title: '领导问你怎么看，千万别第一句就说想法',
        author_name: '职场阿May',
        follower_count: 3200,
        like_count: 86000, // 黑马：点赞远超粉丝
        comment_count: 2100,
        share_count: 9400,
        published_at: '2026-06-10',
        transcript:
          '领导在会上突然点你名，问"你怎么看"，最忌讳的就是张口就报方案。记住三步：第一步先稳住，"这个问题挺关键的，我说说我的初步想法"，给自己两秒喘息；第二步给框架，别堆细节，就讲"我从短期和长期两个角度看"；第三步一定要留余地，"具体落地还得跟相关同事再对一下"。你不是没想法，你是会把想法包装得让领导觉得稳。下次再被点名，照着说，试试。',
      },
      {
        platform: 'xiaohongshu',
        url: 'https://www.xiaohongshu.com/explore/fake-2',
        title: '被领导突然提问，这样接话显得很专业',
        author_name: '上班那些事儿',
        follower_count: 45000,
        like_count: 12000,
        comment_count: 380,
        share_count: 560,
        published_at: '2026-06-11',
      },
    ],
  },
  {
    rank: 2,
    title: '异地恋撑过 2 年的人，都做对了什么',
    angle: '采访式真实分享，反鸡汤、讲具体动作',
    summary: '不灌"相信爱情"的鸡汤，而是拆固定视频通话、共同账本、见面节奏这些可复制的具体做法。',
    category: '情感',
    heat_score: 88,
    source_platforms: ['weibo', 'xiaohongshu'],
    suitable_forms: ['vlog', '口播'],
    hot_items: [
      { platform: 'weibo', title: '#异地恋分手率#', url: 'https://s.weibo.com/weibo?q=异地恋分手率', raw_heat: '热度 311万' },
      { platform: 'xiaohongshu', title: '异地恋怎么维持', url: 'https://www.xiaohongshu.com/search?q=异地恋怎么维持', raw_heat: '8.6w 笔记' },
    ],
    videos: [
      {
        platform: 'xiaohongshu',
        url: 'https://www.xiaohongshu.com/explore/fake-3',
        title: '异地 3 年没崩，我们只做了这 4 件小事',
        author_name: '小满和阿树',
        follower_count: 28000,
        like_count: 41000, // 黑马
        comment_count: 1500,
        share_count: 2200,
        published_at: '2026-06-09',
        transcript:
          '都说异地恋活不过两年，我们活过来了，靠的不是嘴上说爱你。第一，固定一个通话时间，雷打不动，哪怕只聊十分钟；第二，搞一个共同账本，一起攒下次见面的机票钱，有目标就不空；第三，把见面节奏定死，比如每六周一次，不见面的日子才熬得住；第四，吵架不过夜，再气也先把"我在乎你"说出来。距离不是问题，没有具体动作才是。',
      },
    ],
  },
  {
    rank: 3,
    title: '黄黑皮闭眼入的 5 支平价口红',
    angle: '真实试色对比 + 肤色适配，不恰饭话术',
    summary: '针对黄黑皮试色，强调显白原理（冷调/正红规避），价格全部百元内，重体验轻广告。',
    category: '美妆',
    heat_score: 90,
    source_platforms: ['xiaohongshu', 'douyin'],
    suitable_forms: ['图文', '口播'],
    hot_items: [
      { platform: 'xiaohongshu', title: '黄黑皮显白口红', url: 'https://www.xiaohongshu.com/search?q=黄黑皮显白口红', raw_heat: '15.2w 笔记' },
      { platform: 'douyin', title: '平价口红试色', url: 'https://www.douyin.com/search/平价口红试色', raw_heat: '20.1w 讨论' },
    ],
    videos: [
      {
        platform: 'xiaohongshu',
        url: 'https://www.xiaohongshu.com/explore/fake-4',
        title: '黄黑皮姐妹冲！这 5 支显白到发光',
        author_name: '柠檬不酸',
        follower_count: 120000,
        like_count: 33000,
        comment_count: 900,
        share_count: 1800,
        published_at: '2026-06-08',
      },
    ],
  },
  {
    rank: 4,
    title: '千元机别乱买：这 3 个参数才决定流畅度',
    angle: '把参数讲成人话，帮小白避坑',
    summary: '不看跑分看体验：处理器制程、运存机制（虚拟内存别当真）、屏幕刷新率，三点定流畅。',
    category: '数码',
    heat_score: 85,
    source_platforms: ['douyin', 'baidu'],
    suitable_forms: ['口播'],
    hot_items: [
      { platform: 'baidu', title: '千元机推荐', url: 'https://www.baidu.com/s?wd=千元机推荐', raw_heat: '搜索指数 6.2万' },
      { platform: 'douyin', title: '买手机避坑', url: 'https://www.douyin.com/search/买手机避坑', raw_heat: '9.8w 讨论' },
    ],
    videos: [
      {
        platform: 'douyin',
        url: 'https://www.douyin.com/video/fake-5',
        title: '千元机看这三点就够了，别被参数忽悠',
        author_name: '数码老张',
        follower_count: 560000,
        like_count: 78000,
        comment_count: 3200,
        share_count: 5100,
        published_at: '2026-06-07',
      },
    ],
  },
  {
    rank: 5,
    title: '当代年轻人下班后的"电子断食"',
    angle: '夸张演绎下班后戒手机的真实状态，制造共鸣',
    summary: '用剧情演出"想戒手机又戒不掉"的拉扯，结尾给一个真能落地的小方法。',
    category: '剧情',
    heat_score: 80,
    source_platforms: ['weibo', 'douyin'],
    suitable_forms: ['剧情'],
    hot_items: [
      { platform: 'weibo', title: '#电子断食#', url: 'https://s.weibo.com/weibo?q=电子断食', raw_heat: '热度 256万' },
    ],
    videos: [
      {
        platform: 'douyin',
        url: 'https://www.douyin.com/video/fake-6',
        title: '我发誓今晚不碰手机（三分钟后）',
        author_name: '阿杰日常',
        follower_count: 89000,
        like_count: 25000,
        comment_count: 700,
        share_count: 1300,
        published_at: '2026-06-11',
      },
    ],
  },
  {
    rank: 6,
    title: '存款 10 万和负债 10 万的人，思维差在哪',
    angle: '对比叙事，把财务习惯讲到小白能懂',
    summary: '不谈投资玄学，对比两类人在消费决策、风险态度、信息获取上的具体差别。',
    category: '知识',
    heat_score: 82,
    source_platforms: ['weibo', 'baidu'],
    suitable_forms: ['口播', '图文'],
    hot_items: [
      { platform: 'weibo', title: '#年轻人存钱方式#', url: 'https://s.weibo.com/weibo?q=年轻人存钱方式', raw_heat: '热度 198万' },
      { platform: 'baidu', title: '如何攒下第一个十万', url: 'https://www.baidu.com/s?wd=如何攒下第一个十万', raw_heat: '搜索指数 4.1万' },
    ],
    videos: [
      {
        platform: 'douyin',
        url: 'https://www.douyin.com/video/fake-7',
        title: '存得下钱的人，都戒掉了这个习惯',
        author_name: '钱袋子研究所',
        follower_count: 210000,
        like_count: 56000,
        comment_count: 2400,
        share_count: 6800,
        published_at: '2026-06-06',
      },
    ],
  },
  {
    rank: 7,
    title: '打工人快手早餐：5 分钟搞定还上镜',
    angle: '实拍跟做 + 全程计时，强调可复制',
    summary: '三款 5 分钟早餐，边做边计时，镜头突出"好看且不耽误打卡"。',
    category: '美食',
    heat_score: 78,
    source_platforms: ['xiaohongshu', 'douyin'],
    suitable_forms: ['vlog', '图文'],
    hot_items: [
      { platform: 'xiaohongshu', title: '快手早餐', url: 'https://www.xiaohongshu.com/search?q=快手早餐', raw_heat: '22.4w 笔记' },
    ],
    videos: [
      {
        platform: 'xiaohongshu',
        url: 'https://www.xiaohongshu.com/explore/fake-8',
        title: '上班族早餐 | 5 分钟出片还管饱',
        author_name: '早安厨房',
        follower_count: 76000,
        like_count: 19000,
        comment_count: 540,
        share_count: 2900,
        published_at: '2026-06-10',
      },
    ],
  },
  {
    rank: 8,
    title: '猫主子半夜跑酷，铲屎官的崩溃实录',
    angle: '第一视角吐槽 + 萌宠名场面',
    summary: '记录猫深夜暴走名场面，配铲屎官独白吐槽，结尾给一个止跑酷小妙招。',
    category: '萌宠',
    heat_score: 76,
    source_platforms: ['douyin', 'weibo'],
    suitable_forms: ['剧情', 'vlog'],
    hot_items: [
      { platform: 'weibo', title: '#猫半夜跑酷#', url: 'https://s.weibo.com/weibo?q=猫半夜跑酷', raw_heat: '热度 167万' },
    ],
    videos: [
      {
        platform: 'douyin',
        url: 'https://www.douyin.com/video/fake-9',
        title: '凌晨三点，我家猫开始了它的演唱会',
        author_name: '橘座的铲屎官',
        follower_count: 15000,
        like_count: 44000, // 黑马
        comment_count: 1900,
        share_count: 3300,
        published_at: '2026-06-12',
      },
    ],
  },
  {
    rank: 9,
    title: '租房党花 199 把出租屋改成 ins 风',
    angle: '改造前后对比 + 可抄作业清单',
    summary: '低成本、不破坏原装修的软装改造，给出可直接照搬的购物清单。',
    category: '生活',
    heat_score: 84,
    source_platforms: ['xiaohongshu', 'douyin'],
    suitable_forms: ['vlog', '图文'],
    hot_items: [
      { platform: 'xiaohongshu', title: '出租屋改造', url: 'https://www.xiaohongshu.com/search?q=出租屋改造', raw_heat: '31.7w 笔记' },
      { platform: 'douyin', title: '租房改造低成本', url: 'https://www.douyin.com/search/租房改造低成本', raw_heat: '14.5w 讨论' },
    ],
    videos: [
      {
        platform: 'xiaohongshu',
        url: 'https://www.xiaohongshu.com/explore/fake-10',
        title: '199 改造出租屋，房东看了想涨租',
        author_name: '小屋日记',
        follower_count: 98000,
        like_count: 27000,
        comment_count: 820,
        share_count: 4100,
        published_at: '2026-06-09',
      },
    ],
  },
  {
    rank: 10,
    title: '工资到账先转走这 3 笔，才存得下钱',
    angle: '实操步骤 + 反消费主义',
    summary: '发薪当天先做三笔自动转账（应急、目标、固定支出），剩下的才是可花的钱。',
    category: '财经',
    heat_score: 79,
    source_platforms: ['weibo', 'baidu'],
    suitable_forms: ['口播', '图文'],
    hot_items: [
      { platform: 'weibo', title: '#工资到账先存后花#', url: 'https://s.weibo.com/weibo?q=工资到账先存后花', raw_heat: '热度 143万' },
      { platform: 'baidu', title: '强制储蓄方法', url: 'https://www.baidu.com/s?wd=强制储蓄方法', raw_heat: '搜索指数 3.6万' },
    ],
    videos: [
      {
        platform: 'douyin',
        url: 'https://www.douyin.com/video/fake-11',
        title: '发工资当天就该做的三笔转账',
        author_name: '理财小白进阶',
        follower_count: 134000,
        like_count: 31000,
        comment_count: 1100,
        share_count: 3700,
        published_at: '2026-06-08',
      },
    ],
  },
];
