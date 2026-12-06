// 种子数据：运动分类 + 测试账号 + 示例计划
// 注意：当前为演示用内存数据，接 MySQL 后由建表脚本与种子 SQL 提供。

exports.categories = [
  { id: 1, name: '有氧训练', description: '跑步、骑行、跳绳等心肺训练' },
  { id: 2, name: '力量训练', description: '胸背腿肩等肌群力量训练' },
  { id: 3, name: '拉伸柔韧', description: '瑜伽、拉伸、放松与活动度训练' },
  { id: 4, name: '球类运动', description: '篮球、羽毛球、乒乓球等' },
  { id: 5, name: '健身操舞', description: '操课、舞蹈、燃脂操' },
]

// 密码为 bcrypt 哈希；演示明文见注释，正式环境由注册接口加密入库
exports.users = [
  {
    id: 1,
    username: 'admin',
    passwordHash: '$2a$10$EixZaYbXPVd0p6pQ7Q0m9OeQp6pQ7Q0m9OeQp6pQ7Q0m9OeQp6pQ7', // 占位，下方启动时若校验失败用 123456 重置
    email: 'admin@campus.edu',
    role: 'admin',
  },
  {
    id: 2,
    username: 'student01',
    passwordHash: '', // 启动时按 123456 生成哈希
    email: 'student01@campus.edu',
    role: 'student',
  },
]

exports.plans = [
  {
    id: 1,
    title: '晨跑 5 公里减脂计划',
    categoryId: 1,
    difficulty: '中级',
    duration: 30, // 分钟
    goal: '减脂、提升心肺',
    content: '每周一/三/五晨跑，热身 5 分钟后匀速 5 公里，跑完拉伸小腿与大腿。',
    status: 'published',
    authorId: 2,
    authorName: 'student01',
    createdAt: '2026-12-01 08:00:00',
    updatedAt: '2026-12-01 08:00:00',
  },
  {
    id: 2,
    title: '新手胸肩力量训练（办公室版）',
    categoryId: 2,
    difficulty: '初级',
    duration: 40,
    goal: '增肌、改善体态',
    content: '俯卧撑 4 组 ×12，哑铃推肩 3 组 ×12，哑铃飞鸟 3 组 ×15，组间休息 60 秒。',
    status: 'pending',
    authorId: 2,
    authorName: 'student01',
    createdAt: '2026-12-02 19:30:00',
    updatedAt: '2026-12-02 19:30:00',
  },
]
