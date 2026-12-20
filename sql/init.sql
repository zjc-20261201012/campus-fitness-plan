-- =============================================================
-- 校园健身训练计划分享平台 数据库脚本
-- 数据库：MySQL 8.0+（5.7 亦可运行）
-- 使用方式：mysql -u root -p < sql/init.sql
-- =============================================================

CREATE DATABASE IF NOT EXISTS campus_fit
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE campus_fit;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS plan_logs;
DROP TABLE IF EXISTS plan_collects;
DROP TABLE IF EXISTS plan_likes;
DROP TABLE IF EXISTS plans;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- -------------------------------------------------------------
-- 1. 用户表
-- -------------------------------------------------------------
CREATE TABLE users (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  username    VARCHAR(32)  NOT NULL COMMENT '登录账号',
  password    VARCHAR(100) NOT NULL COMMENT 'bcrypt 加密后的密码',
  nickname    VARCHAR(32)  NOT NULL COMMENT '昵称',
  avatar      VARCHAR(255) DEFAULT NULL COMMENT '头像地址',
  role        ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色：user普通用户 / admin管理员',
  status      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1启用 0禁用',
  bio         VARCHAR(200) DEFAULT NULL COMMENT '个人简介',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_username (username),
  KEY idx_users_role_status (role, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- -------------------------------------------------------------
-- 2. 训练分类表
-- -------------------------------------------------------------
CREATE TABLE categories (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(32)  NOT NULL COMMENT '分类名称',
  description VARCHAR(200) DEFAULT NULL COMMENT '分类说明',
  sort        INT          NOT NULL DEFAULT 0 COMMENT '排序值，越小越靠前',
  status      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1启用 0停用',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='训练分类表';

-- -------------------------------------------------------------
-- 3. 训练计划表（核心业务主体）
-- -------------------------------------------------------------
CREATE TABLE plans (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title         VARCHAR(80)  NOT NULL COMMENT '计划标题',
  cover         VARCHAR(255) DEFAULT NULL COMMENT '封面图地址',
  category_id   INT UNSIGNED NOT NULL COMMENT '所属分类',
  level         ENUM('beginner','intermediate','advanced') NOT NULL DEFAULT 'beginner' COMMENT '难度',
  duration      INT          NOT NULL DEFAULT 30 COMMENT '单次时长（分钟）',
  frequency     VARCHAR(32)  DEFAULT NULL COMMENT '建议频率，如 每周3次',
  target        VARCHAR(64)  DEFAULT NULL COMMENT '训练部位，如 胸/背/腿',
  content       TEXT         NOT NULL COMMENT '训练内容（动作、组数、次数）',
  tags          VARCHAR(120) DEFAULT NULL COMMENT '标签，逗号分隔',
  author_id     INT UNSIGNED NOT NULL COMMENT '作者ID',
  status        ENUM('draft','pending','published','rejected','offline') NOT NULL DEFAULT 'draft' COMMENT '草稿/待审核/已发布/已驳回/已下架',
  reject_reason VARCHAR(200) DEFAULT NULL COMMENT '驳回原因',
  view_count    INT UNSIGNED NOT NULL DEFAULT 0,
  like_count    INT UNSIGNED NOT NULL DEFAULT 0,
  collect_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_plans_category (category_id),
  KEY idx_plans_author (author_id),
  KEY idx_plans_status_created (status, created_at),
  KEY idx_plans_title (title),
  CONSTRAINT fk_plans_category FOREIGN KEY (category_id) REFERENCES categories (id),
  CONSTRAINT fk_plans_author   FOREIGN KEY (author_id)   REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='训练计划表';

-- -------------------------------------------------------------
-- 4. 点赞表（用户-计划 多对多）
-- -------------------------------------------------------------
CREATE TABLE plan_likes (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  plan_id    INT UNSIGNED NOT NULL,
  user_id    INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_like_plan_user (plan_id, user_id),
  KEY idx_like_user (user_id),
  CONSTRAINT fk_like_plan FOREIGN KEY (plan_id) REFERENCES plans (id) ON DELETE CASCADE,
  CONSTRAINT fk_like_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='计划点赞表';

-- -------------------------------------------------------------
-- 5. 收藏表
-- -------------------------------------------------------------
CREATE TABLE plan_collects (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  plan_id    INT UNSIGNED NOT NULL,
  user_id    INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_collect_plan_user (plan_id, user_id),
  KEY idx_collect_user (user_id),
  CONSTRAINT fk_collect_plan FOREIGN KEY (plan_id) REFERENCES plans (id) ON DELETE CASCADE,
  CONSTRAINT fk_collect_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='计划收藏表';

-- -------------------------------------------------------------
-- 6. 状态流转日志表
-- -------------------------------------------------------------
CREATE TABLE plan_logs (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  plan_id     INT UNSIGNED NOT NULL,
  operator_id INT UNSIGNED NOT NULL,
  from_status VARCHAR(16) NOT NULL,
  to_status   VARCHAR(16) NOT NULL,
  remark      VARCHAR(200) DEFAULT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_logs_plan (plan_id),
  CONSTRAINT fk_logs_plan     FOREIGN KEY (plan_id) REFERENCES plans (id) ON DELETE CASCADE,
  CONSTRAINT fk_logs_operator FOREIGN KEY (operator_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='计划状态流转日志';

-- =============================================================
-- 初始化数据
-- 所有账号密码均为 123456（管理员 admin / 123456 见下方说明）
-- 密码为 bcrypt 哈希，明文：123456
-- =============================================================

INSERT INTO users (username, password, nickname, role, status, bio) VALUES
('admin', '$2a$10$dVvDdgSFyr5WzXQetkVWou8.DKmHa0bko5GTxPQdqi3rEqEY3jM/O', '平台管理员', 'admin', 1, '负责计划审核与平台运营'),
('linxiaoyu', '$2a$10$dVvDdgSFyr5WzXQetkVWou8.DKmHa0bko5GTxPQdqi3rEqEY3jM/O', '林小雨', 'user', 1, '大二，正在减脂，目标是体测800米及格'),
('chenhao', '$2a$10$dVvDdgSFyr5WzXQetkVWou8.DKmHa0bko5GTxPQdqi3rEqEY3jM/O', '陈浩', 'user', 1, '校田径队，练了两年力量'),
('wangjing', '$2a$10$dVvDdgSFyr5WzXQetkVWou8.DKmHa0bko5GTxPQdqi3rEqEY3jM/O', '王静', 'user', 0, '账号因发布广告被禁用');

INSERT INTO categories (name, description, sort) VALUES
('增肌训练', '以肌肉围度增长为目标的抗阻训练', 1),
('减脂塑形', '有氧 + 力量结合，降低体脂', 2),
('核心力量', '腰腹稳定与核心控制', 3),
('体测冲刺', '针对大学生体质测试项目的训练', 4),
('拉伸放松', '训练后恢复与柔韧性提升', 5),
('宿舍徒手', '无器械、小空间可完成的训练', 6);

INSERT INTO plans
(title, cover, category_id, level, duration, frequency, target, content, tags, author_id, status, view_count, like_count, collect_count, created_at) VALUES
('宿舍 20 分钟徒手燃脂（无器械）', NULL, 6, 'beginner', 20, '每周4次', '全身',
 '1. 开合跳 40 秒 × 3 组\n2. 深蹲 15 次 × 3 组\n3. 跪姿俯卧撑 10 次 × 3 组\n4. 臀桥 15 次 × 3 组\n5. 平板支撑 40 秒 × 3 组\n组间休息 30 秒，全程保持呼吸节奏，不憋气。',
 '徒手,宿舍,零基础', 1, 'published', 326, 5, 3, DATE_SUB(NOW(), INTERVAL 18 DAY)),

('新手健身房推拉腿三分化（一周版）', NULL, 1, 'intermediate', 60, '每周3次', '胸/背/腿',
 '周一 推：杠铃卧推 8-10 次 × 4 组；上斜哑铃卧推 10 次 × 3 组；绳索下压 12 次 × 3 组\n周三 拉：高位下拉 10 次 × 4 组；坐姿划船 12 次 × 3 组；哑铃弯举 12 次 × 3 组\n周五 腿：深蹲 8 次 × 4 组；腿举 12 次 × 3 组；提踵 15 次 × 4 组\n每次训练前动态热身 10 分钟，主项重量以最后两次略吃力为准。',
 '健身房,三分化,增肌', 2, 'published', 512, 4, 5, DATE_SUB(NOW(), INTERVAL 15 DAY)),

('体测 1000 米 4 周提升计划', NULL, 4, 'intermediate', 40, '每周4次', '心肺/下肢',
 '第1周：400 米间歇 × 4，配速略快于目标配速，间歇走 2 分钟\n第2周：600 米节奏跑 × 3，间歇 3 分钟\n第3周：800 米 × 2 + 200 米冲刺 × 2\n第4周：赛前减量，只做 200 米 × 3 激活\n注意：跑前热身、跑后拉伸小腿与髂胫束，出现膝盖刺痛立即停止。',
 '体测,跑步,心肺', 2, 'published', 289, 3, 4, DATE_SUB(NOW(), INTERVAL 12 DAY)),

('久坐学生党 10 分钟肩颈放松', NULL, 5, 'beginner', 10, '每天1次', '肩颈',
 '1. 颈部侧屈拉伸 每侧 30 秒\n2. 胸小肌门框拉伸 每侧 30 秒\n3. 弹力带面拉 15 次 × 2 组\n4. 肩胛后缩 15 次 × 2 组\n5. 猫牛式 10 次\n晚自习回宿舍后做一遍，缓解低头玩手机带来的圆肩。',
 '拉伸,肩颈,久坐', 1, 'published', 198, 6, 2, DATE_SUB(NOW(), INTERVAL 9 DAY)),

('腹肌撕裂者：8 分钟核心循环', NULL, 3, 'intermediate', 8, '隔天1次', '腰腹',
 '1. 卷腹 20 次\n2. 俄罗斯转体 20 次\n3. 仰卧抬腿 15 次\n4. 登山跑 30 秒\n5. 平板支撑 45 秒\n以上为一轮，做 2 轮，轮间休息 60 秒。腰部不适者把仰卧抬腿换成屈膝抬腿。',
 '核心,腹肌,徒手', 3, 'published', 421, 2, 3, DATE_SUB(NOW(), INTERVAL 7 DAY)),

('女生宿舍哑铃塑形（2kg 起步）', NULL, 2, 'beginner', 30, '每周3次', '臀腿/手臂',
 '1. 哑铃高脚杯深蹲 12 次 × 3 组\n2. 哑铃罗马尼亚硬拉 12 次 × 3 组\n3. 侧平举 15 次 × 3 组\n4. 臀桥夹哑铃 15 次 × 3 组\n5. 站姿提踵 20 次 × 3 组\n重量轻、次数多，动作放慢，感受肌肉发力。',
 '哑铃,塑形,女生', 1, 'published', 175, 2, 1, DATE_SUB(NOW(), INTERVAL 5 DAY)),

('晨跑 5 公里配速养成计划', NULL, 4, 'beginner', 35, '每周5次', '心肺',
 '第1-2周：走跑结合，跑 3 分钟走 1 分钟，重复 6 次\n第3-4周：连续慢跑 20 分钟，配速 7分30秒/公里\n第5-6周：连续慢跑 30 分钟\n第7-8周：完成 5 公里，配速控制在 7分/公里以内\n早餐前跑需先喝 200ml 温水，低血糖同学先吃半根香蕉。',
 '晨跑,5公里,耐力', 2, 'published', 143, 1, 2, DATE_SUB(NOW(), INTERVAL 3 DAY)),

('增肌期食堂饮食搭配参考（附训练日加餐）', NULL, 1, 'beginner', 0, '每天', '饮食',
 '早餐：鸡蛋 2 个 + 牛奶 250ml + 包子 1 个\n午餐：米饭 1 两 + 鸡腿去皮 + 两份绿叶菜\n训练后 30 分钟内：乳清蛋白 1 勺 或 酸奶 + 香蕉\n晚餐：杂粮饭 + 鱼/牛肉 + 蔬菜\n每日蛋白质目标：体重(kg) × 1.6 克，食堂打菜尽量选蒸、煮、炖。',
 '饮食,增肌,食堂', 2, 'pending', 0, 0, 0, DATE_SUB(NOW(), INTERVAL 2 DAY)),

('考试周 15 分钟解压拉伸', NULL, 5, 'beginner', 15, '每天1次', '全身',
 '1. 婴儿式 60 秒\n2. 坐姿体前屈 60 秒\n3. 仰卧扭转 每侧 45 秒\n4. 靠墙抬腿 3 分钟\n5. 深呼吸 10 次\n复习间隙做，别在刚吃饱后立即做体前屈。',
 '拉伸,解压,考试周', 3, 'pending', 0, 0, 0, DATE_SUB(NOW(), INTERVAL 1 DAY)),

('宿舍弹力带全身循环（进阶）', NULL, 6, 'advanced', 25, '每周3次', '全身',
 '1. 弹力带深蹲 20 次\n2. 弹力带划船 15 次\n3. 弹力带推举 12 次\n4. 弹力带侧向走 20 步\n5. 弹力带硬拉 15 次\n动作间休息 20 秒，完成 4 轮。弹力带固定点要牢固，避免回弹伤人。',
 '弹力带,进阶,宿舍', 2, 'draft', 0, 0, 0, DATE_SUB(NOW(), INTERVAL 1 DAY)),

('零基础小白第一周适应训练', NULL, 1, 'beginner', 30, '每周3次', '全身',
 '内容待补充：先记录自己一周的运动习惯，再确定训练量。',
 '新手,适应期', 1, 'rejected', 0, 0, 0, DATE_SUB(NOW(), INTERVAL 4 DAY)),

('校园田径场间歇跑（旧版）', NULL, 4, 'advanced', 50, '每周2次', '心肺',
 '旧版本计划，已被新版 1000 米计划替代。',
 '跑步,间歇', 2, 'offline', 87, 0, 0, DATE_SUB(NOW(), INTERVAL 20 DAY));

-- 状态流转日志
INSERT INTO plan_logs (plan_id, operator_id, from_status, to_status, remark, created_at) VALUES
(1, 1, 'draft', 'pending', '作者提交审核', DATE_SUB(NOW(), INTERVAL 19 DAY)),
(1, 1, 'pending', 'published', '审核通过', DATE_SUB(NOW(), INTERVAL 18 DAY)),
(8, 2, 'draft', 'pending', '作者提交审核', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(9, 3, 'draft', 'pending', '作者提交审核', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(11, 1, 'pending', 'rejected', '内容过于简略，请补充具体动作与组数', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(12, 2, 'published', 'offline', '已被新版计划替代，管理员下架', DATE_SUB(NOW(), INTERVAL 6 DAY));

-- 点赞 / 收藏 示例数据
INSERT INTO plan_likes (plan_id, user_id) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (2, 1), (2, 3), (2, 4), (3, 1), (3, 4),
(4, 2), (4, 3), (4, 4), (5, 1), (5, 4), (6, 2), (6, 3), (7, 1);

INSERT INTO plan_collects (plan_id, user_id) VALUES
(1, 2), (1, 3), (1, 4), (2, 1), (2, 4), (3, 1), (3, 3), (5, 1), (5, 4), (7, 2);
