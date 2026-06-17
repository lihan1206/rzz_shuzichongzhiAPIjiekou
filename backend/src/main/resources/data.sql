-- 写入商品目录数据 (13条真实商品数据)
INSERT INTO recharge_product (id, name, face_value, category, status) VALUES 
('SP_PHONE_CN_50', '中国移动话费直充50元', 50.00, 'MOBILE', 'ACTIVE'),
('SP_PHONE_CN_100', '中国联通话费直充100元', 100.00, 'MOBILE', 'ACTIVE'),
('SP_PHONE_CN_200', '中国电信话费直充200元', 200.00, 'MOBILE', 'ACTIVE'),
('SP_VIDEO_TENCENT_1M', '腾讯视频VIP会员月卡', 30.00, 'VIDEO', 'ACTIVE'),
('SP_VIDEO_TENCENT_1Y', '腾讯视频VIP会员年卡', 258.00, 'VIDEO', 'ACTIVE'),
('SP_VIDEO_IQIYI_1M', '爱奇艺黄金VIP会员月卡', 30.00, 'VIDEO', 'ACTIVE'),
('SP_VIDEO_IQIYI_1Y', '爱奇艺黄金VIP会员年卡', 248.00, 'VIDEO', 'ACTIVE'),
('SP_VIDEO_YOUKU_1M', '优酷VIP会员月卡', 30.00, 'VIDEO', 'ACTIVE'),
('SP_GAME_STEAM_100', 'Steam礼品充值卡100元', 100.00, 'GAME', 'ACTIVE'),
('SP_GAME_STEAM_500', 'Steam礼品充值卡500元', 500.00, 'GAME', 'ACTIVE'),
('SP_GAME_NETEASE_50', '网易通用一卡通50元', 50.00, 'GAME', 'ACTIVE'),
('SP_GAME_NETEASE_100', '网易通用一卡通100元', 100.00, 'GAME', 'ACTIVE'),
('SP_GAME_TENCENT_100', '腾讯Q币充值100元', 100.00, 'GAME', 'ACTIVE');

-- 写入合作开发者账号 (5个开发者)
INSERT INTO developer_account (app_key, app_name, app_secret, status) VALUES 
('dev_platform_lightning', '闪电互娱运营平台', 'sec_4a7b9c2d8e1f0a3b6c', 'ACTIVE'),
('dev_agency_juxin', '聚信科技服务终端', 'sec_8f2e1a3b5c7d9e0f2a', 'ACTIVE'),
('dev_game_tianma', '天马游戏发行平台', 'sec_9e2f1a3b5c7d8e0f2a', 'ACTIVE'),
('dev_life_meituan', '美好生活本地服务', 'sec_1a3b5c7d9e0f2a8f2e', 'ACTIVE'),
('dev_app_read', '阅文小说阅读平台', 'sec_5c7d9e0f2a8f2e1a3b', 'ACTIVE');

-- 写入系统管理员用户 (密码为 admin123 的 MD5 摘要: 0192023a7bbd73250516f069df18b500)
INSERT INTO system_user (username, password, nickname) VALUES 
('admin', '0192023a7bbd73250516f069df18b500', '系统超级管理员'),
('manager', '0192023a7bbd73250516f069df18b500', '业务运营总监'),
('tech', '0192023a7bbd73250516f069df18b500', '平台技术支持'),
('auditor', '0192023a7bbd73250516f069df18b500', '财务风控审计');

-- 写入充值交易流水订单表 (15条记录)
INSERT INTO recharge_order (order_id, app_key, user_id, product_id, product_name, amount, status, error_msg, created_time, updated_time) VALUES 
('ORD_202606090001', 'dev_platform_lightning', '13812345678', 'SP_PHONE_CN_50', '中国移动话费直充50元', 50.00, 'SUCCESS', NULL, '2026-06-08 10:15:22', '2026-06-08 10:15:24'),
('ORD_202606090002', 'dev_agency_juxin', 'wx_889900', 'SP_VIDEO_TENCENT_1M', '腾讯视频VIP会员月卡', 30.00, 'SUCCESS', NULL, '2026-06-08 11:20:30', '2026-06-08 11:20:32'),
('ORD_202606090003', 'dev_game_tianma', 'player_9921', 'SP_GAME_STEAM_100', 'Steam礼品充值卡100元', 100.00, 'FAILED', '商品库存不足，网关拦截', '2026-06-08 14:05:10', '2026-06-08 14:05:11'),
('ORD_202606090004', 'dev_life_meituan', '13988776655', 'SP_PHONE_CN_100', '中国联通话费直充100元', 100.00, 'SUCCESS', NULL, '2026-06-08 15:30:45', '2026-06-08 15:30:48'),
('ORD_202606090005', 'dev_platform_lightning', '13700112233', 'SP_PHONE_CN_200', '中国电信话费直充200元', 200.00, 'SUCCESS', NULL, '2026-06-08 16:12:33', '2026-06-08 16:12:35'),
('ORD_202606090006', 'dev_app_read', 'read_user_102', 'SP_VIDEO_IQIYI_1M', '爱奇艺黄金VIP会员月卡', 30.00, 'SUCCESS', NULL, '2026-06-09 08:22:15', '2026-06-09 08:22:16'),
('ORD_202606090007', 'dev_agency_juxin', '13655443322', 'SP_PHONE_CN_50', '中国移动话费直充50元', 50.00, 'SUCCESS', NULL, '2026-06-09 09:10:05', '2026-06-09 09:10:07'),
('ORD_202606090008', 'dev_game_tianma', 'steam_gamer_x', 'SP_GAME_STEAM_500', 'Steam礼品充值卡500元', 500.00, 'FAILED', '签名校验失败或账户存在风险', '2026-06-09 09:45:20', '2026-06-09 09:45:20'),
('ORD_202606090009', 'dev_platform_lightning', 'qq_8888888', 'SP_GAME_TENCENT_100', '腾讯Q币充值100元', 100.00, 'SUCCESS', NULL, '2026-06-09 10:30:40', '2026-06-09 10:30:42'),
('ORD_202606090010', 'dev_life_meituan', '13800001111', 'SP_PHONE_CN_100', '中国联通话费直充100元', 100.00, 'SUCCESS', NULL, '2026-06-09 11:15:55', '2026-06-09 11:15:58'),
('ORD_202606090011', 'dev_app_read', 'user_abc_321', 'SP_VIDEO_YOUKU_1M', '优酷VIP会员月卡', 30.00, 'FAILED', '目标账号不存在或格式异常', '2026-06-09 12:05:12', '2026-06-09 12:05:13'),
('ORD_202606090012', 'dev_agency_juxin', '13911223344', 'SP_PHONE_CN_50', '中国移动话费直充50元', 50.00, 'SUCCESS', NULL, '2026-06-09 13:20:22', '2026-06-09 13:20:25'),
('ORD_202606090013', 'dev_game_tianma', 'netease_hero', 'SP_GAME_NETEASE_100', '网易通用一卡通100元', 100.00, 'SUCCESS', NULL, '2026-06-09 14:40:35', '2026-06-09 14:40:37'),
('ORD_202606090014', 'dev_platform_lightning', 'wx_776655', 'SP_VIDEO_TENCENT_1Y', '腾讯视频VIP会员年卡', 258.00, 'SUCCESS', NULL, '2026-06-09 15:10:10', '2026-06-09 15:10:13'),
('ORD_202606090015', 'dev_life_meituan', '13599887766', 'SP_PHONE_CN_200', '中国电信话费直充200元', 200.00, 'SUCCESS', NULL, '2026-06-09 16:05:50', '2026-06-09 16:05:52');

-- 写入接口调用监控日志表 (10条记录)
INSERT INTO api_log (request_time, client_ip, api_path, params, http_status, duration, response_msg) VALUES 
('2026-06-09 14:40:34', '192.168.1.105', '/api/recharge', '{"appKey":"dev_game_tianma", "productId":"SP_GAME_NETEASE_100"}', 200, 145, '{"code":200, "message":"交易已成功受理"}'),
('2026-06-09 14:45:10', '192.168.1.112', '/api/products', '{}', 200, 45, '{"code":200, "message":"获取名录成功"}'),
('2026-06-09 15:10:09', '10.0.0.55', '/api/recharge', '{"appKey":"dev_platform_lightning", "productId":"SP_VIDEO_TENCENT_1Y"}', 200, 210, '{"code":200, "message":"交易已成功受理"}'),
('2026-06-09 15:15:22', '10.0.0.55', '/api/admin/login', '{"username":"admin"}', 200, 85, '{"code":200, "message":"登录鉴权成功"}'),
('2026-06-09 15:30:10', '192.168.1.101', '/api/recharge', '{"appKey":"dev_app_read", "productId":"SP_VIDEO_YOUKU_1M"}', 400, 32, '{"code":400, "message":"签名校验失败"}'),
('2026-06-09 15:45:05', '192.168.1.101', '/api/admin/stats', '{}', 200, 120, '{"code":200, "message":"获取看板指标成功"}'),
('2026-06-09 16:05:48', '172.16.0.4', '/api/recharge', '{"appKey":"dev_life_meituan", "productId":"SP_PHONE_CN_200"}', 200, 180, '{"code":200, "message":"交易已成功受理"}'),
('2026-06-09 16:10:20', '172.16.0.4', '/api/admin/orders', '{}', 200, 95, '{"code":200, "message":"加载流水成功"}'),
('2026-06-09 16:25:35', '192.168.1.105', '/api/recharge', '{"appKey":"dev_game_tianma", "productId":"SP_GAME_STEAM_500"}', 400, 40, '{"code":400, "message":"账户存在异常风险"}'),
('2026-06-09 16:30:10', '10.0.0.55', '/api/admin/logs', '{}', 200, 110, '{"code":200, "message":"日志查询成功"}');
