-- 商品表
CREATE TABLE IF NOT EXISTS recharge_product (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    face_value DECIMAL(10,2) NOT NULL,
    category VARCHAR(32) NOT NULL,
    status VARCHAR(16) NOT NULL
);

-- 开发者账号凭证表
CREATE TABLE IF NOT EXISTS developer_account (
    app_key VARCHAR(64) PRIMARY KEY,
    app_name VARCHAR(128) NOT NULL,
    app_secret VARCHAR(64) NOT NULL,
    status VARCHAR(16) NOT NULL
);

-- 充值交易流水订单表
CREATE TABLE IF NOT EXISTS recharge_order (
    order_id VARCHAR(64) PRIMARY KEY,
    app_key VARCHAR(64) NOT NULL,
    user_id VARCHAR(128) NOT NULL,
    product_id VARCHAR(64) NOT NULL,
    product_name VARCHAR(128) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(16) NOT NULL,
    error_msg VARCHAR(256),
    created_time TIMESTAMP NOT NULL,
    updated_time TIMESTAMP NOT NULL
);

-- 接口调用监控日志表
CREATE TABLE IF NOT EXISTS api_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_time TIMESTAMP NOT NULL,
    client_ip VARCHAR(64) NOT NULL,
    api_path VARCHAR(128) NOT NULL,
    params VARCHAR(2000) NOT NULL,
    http_status INT NOT NULL,
    duration INT NOT NULL,
    response_msg VARCHAR(256)
);

-- 管理员用户表
CREATE TABLE IF NOT EXISTS system_user (
    username VARCHAR(64) PRIMARY KEY,
    password VARCHAR(64) NOT NULL,
    nickname VARCHAR(64) NOT NULL
);
