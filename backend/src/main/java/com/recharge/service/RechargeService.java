package com.recharge.service;

import com.recharge.model.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.security.MessageDigest;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class RechargeService {

    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public RechargeService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // ==============================
    // 开发者账号相关
    // ==============================

    public DeveloperAccount getDeveloperAccount(String appKey) {
        String sql = "SELECT app_key, app_name, app_secret, status FROM developer_account WHERE app_key = ?";
        try {
            return jdbcTemplate.queryForObject(sql, (rs, rowNum) -> new DeveloperAccount(
                    rs.getString("app_key"), rs.getString("app_name"),
                    rs.getString("app_secret"), rs.getString("status")), appKey);
        } catch (Exception e) { return null; }
    }

    public List<DeveloperAccount> getAllDevelopers() {
        return jdbcTemplate.query(
            "SELECT app_key, app_name, app_secret, status FROM developer_account ORDER BY app_key",
            (rs, rowNum) -> new DeveloperAccount(
                rs.getString("app_key"), rs.getString("app_name"),
                rs.getString("app_secret"), rs.getString("status")));
    }

    public List<DeveloperAccount> getDevelopersByPage(int page, int size) {
        int offset = page * size;
        return jdbcTemplate.query(
            "SELECT app_key, app_name, app_secret, status FROM developer_account ORDER BY app_key LIMIT ? OFFSET ?",
            (rs, rowNum) -> new DeveloperAccount(
                rs.getString("app_key"), rs.getString("app_name"),
                rs.getString("app_secret"), rs.getString("status")),
            size, offset);
    }

    public long countDevelopers() {
        Long c = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM developer_account", Long.class);
        return c != null ? c : 0L;
    }

    public void createDeveloper(DeveloperAccount account) {
        jdbcTemplate.update(
            "INSERT INTO developer_account (app_key, app_name, app_secret, status) VALUES (?, ?, ?, ?)",
            account.getAppKey(), account.getAppName(), account.getAppSecret(), account.getStatus());
    }

    public void updateDeveloper(DeveloperAccount account) {
        jdbcTemplate.update(
            "UPDATE developer_account SET app_name = ?, status = ? WHERE app_key = ?",
            account.getAppName(), account.getStatus(), account.getAppKey());
    }

    public void deleteDeveloper(String appKey) {
        jdbcTemplate.update("DELETE FROM developer_account WHERE app_key = ?", appKey);
    }

    public String resetDeveloperSecret(String appKey) {
        String newSecret = "sec_" + UUID.randomUUID().toString().replace("-", "").substring(0, 18);
        jdbcTemplate.update("UPDATE developer_account SET app_secret = ? WHERE app_key = ?", newSecret, appKey);
        return newSecret;
    }

    // ==============================
    // 充值商品相关
    // ==============================

    public RechargeProduct getProduct(String productId) {
        String sql = "SELECT id, name, face_value, category, status FROM recharge_product WHERE id = ?";
        try {
            return jdbcTemplate.queryForObject(sql, (rs, rowNum) -> new RechargeProduct(
                    rs.getString("id"), rs.getString("name"),
                    rs.getBigDecimal("face_value"), rs.getString("category"), rs.getString("status")), productId);
        } catch (Exception e) { return null; }
    }

    public List<RechargeProduct> getAllProducts() {
        return jdbcTemplate.query(
            "SELECT id, name, face_value, category, status FROM recharge_product ORDER BY category, face_value",
            (rs, rowNum) -> new RechargeProduct(
                rs.getString("id"), rs.getString("name"),
                rs.getBigDecimal("face_value"), rs.getString("category"), rs.getString("status")));
    }

    public List<RechargeProduct> getProductsByPage(int page, int size) {
        int offset = page * size;
        return jdbcTemplate.query(
            "SELECT id, name, face_value, category, status FROM recharge_product ORDER BY category, face_value LIMIT ? OFFSET ?",
            (rs, rowNum) -> new RechargeProduct(
                rs.getString("id"), rs.getString("name"),
                rs.getBigDecimal("face_value"), rs.getString("category"), rs.getString("status")),
            size, offset);
    }

    public long countProducts() {
        Long c = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM recharge_product", Long.class);
        return c != null ? c : 0L;
    }

    public void createProduct(RechargeProduct product) {
        jdbcTemplate.update(
            "INSERT INTO recharge_product (id, name, face_value, category, status) VALUES (?, ?, ?, ?, ?)",
            product.getId(), product.getName(), product.getFaceValue(),
            product.getCategory(), product.getStatus());
    }

    public void updateProduct(RechargeProduct product) {
        jdbcTemplate.update(
            "UPDATE recharge_product SET name = ?, face_value = ?, category = ?, status = ? WHERE id = ?",
            product.getName(), product.getFaceValue(), product.getCategory(),
            product.getStatus(), product.getId());
    }

    public void deleteProduct(String id) {
        jdbcTemplate.update("DELETE FROM recharge_product WHERE id = ?", id);
    }

    // ==============================
    // 充值订单相关
    // ==============================

    public void saveOrder(RechargeOrder order) {
        jdbcTemplate.update(
            "INSERT INTO recharge_order (order_id, app_key, user_id, product_id, product_name, amount, status, error_msg, created_time, updated_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            order.getOrderId(), order.getAppKey(), order.getUserId(), order.getProductId(),
            order.getProductName(), order.getAmount(), order.getStatus(), order.getErrorMsg(),
            Timestamp.valueOf(order.getCreatedTime()), Timestamp.valueOf(order.getUpdatedTime()));
    }

    public List<RechargeOrder> getRecentOrders(int limit) {
        return jdbcTemplate.query(
            "SELECT order_id, app_key, user_id, product_id, product_name, amount, status, error_msg, created_time, updated_time FROM recharge_order ORDER BY created_time DESC LIMIT ?",
            (rs, rowNum) -> mapOrder(rs), limit);
    }

    public List<RechargeOrder> getOrdersByPage(int page, int size) {
        int offset = page * size;
        return jdbcTemplate.query(
            "SELECT order_id, app_key, user_id, product_id, product_name, amount, status, error_msg, created_time, updated_time FROM recharge_order ORDER BY created_time DESC LIMIT ? OFFSET ?",
            (rs, rowNum) -> mapOrder(rs), size, offset);
    }

    public long countOrders() {
        Long c = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM recharge_order", Long.class);
        return c != null ? c : 0L;
    }

    public void deleteOrder(String orderId) {
        jdbcTemplate.update("DELETE FROM recharge_order WHERE order_id = ?", orderId);
    }

    public RechargeOrder getOrder(String orderId) {
        String sql = "SELECT order_id, app_key, user_id, product_id, product_name, amount, status, error_msg, created_time, updated_time FROM recharge_order WHERE order_id = ?";
        try {
            return jdbcTemplate.queryForObject(sql, (rs, rowNum) -> mapOrder(rs), orderId);
        } catch (Exception e) { return null; }
    }

    public void updateOrder(RechargeOrder order) {
        jdbcTemplate.update(
            "UPDATE recharge_order SET app_key = ?, user_id = ?, product_id = ?, product_name = ?, amount = ?, status = ?, error_msg = ?, updated_time = ? WHERE order_id = ?",
            order.getAppKey(), order.getUserId(), order.getProductId(), order.getProductName(),
            order.getAmount(), order.getStatus(), order.getErrorMsg(), Timestamp.valueOf(LocalDateTime.now()), order.getOrderId());
    }

    private RechargeOrder mapOrder(java.sql.ResultSet rs) throws java.sql.SQLException {
        RechargeOrder order = new RechargeOrder();
        order.setOrderId(rs.getString("order_id"));
        order.setAppKey(rs.getString("app_key"));
        order.setUserId(rs.getString("user_id"));
        order.setProductId(rs.getString("product_id"));
        order.setProductName(rs.getString("product_name"));
        order.setAmount(rs.getBigDecimal("amount"));
        order.setStatus(rs.getString("status"));
        order.setErrorMsg(rs.getString("error_msg"));
        order.setCreatedTime(rs.getTimestamp("created_time").toLocalDateTime());
        order.setUpdatedTime(rs.getTimestamp("updated_time").toLocalDateTime());
        return order;
    }

    // ==============================
    // API 日志相关
    // ==============================

    public void saveApiLog(ApiLog log) {
        jdbcTemplate.update(
            "INSERT INTO api_log (request_time, client_ip, api_path, params, http_status, duration, response_msg) VALUES (?, ?, ?, ?, ?, ?, ?)",
            Timestamp.valueOf(log.getRequestTime()), log.getClientIp(), log.getApiPath(),
            log.getParams(), log.getHttpStatus(), log.getDuration(), log.getResponseMsg());
    }

    public List<ApiLog> getRecentLogs(int limit) {
        return jdbcTemplate.query(
            "SELECT id, request_time, client_ip, api_path, params, http_status, duration, response_msg FROM api_log ORDER BY request_time DESC LIMIT ?",
            (rs, rowNum) -> mapLog(rs), limit);
    }

    public List<ApiLog> getLogsByPage(int page, int size) {
        int offset = page * size;
        return jdbcTemplate.query(
            "SELECT id, request_time, client_ip, api_path, params, http_status, duration, response_msg FROM api_log ORDER BY request_time DESC LIMIT ? OFFSET ?",
            (rs, rowNum) -> mapLog(rs), size, offset);
    }

    public long countLogs() {
        Long c = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM api_log", Long.class);
        return c != null ? c : 0L;
    }

    public void deleteLog(Long id) {
        jdbcTemplate.update("DELETE FROM api_log WHERE id = ?", id);
    }

    public void clearAllLogs() {
        jdbcTemplate.update("DELETE FROM api_log");
    }

    private ApiLog mapLog(java.sql.ResultSet rs) throws java.sql.SQLException {
        ApiLog log = new ApiLog();
        log.setId(rs.getLong("id"));
        log.setRequestTime(rs.getTimestamp("request_time").toLocalDateTime());
        log.setClientIp(rs.getString("client_ip"));
        log.setApiPath(rs.getString("api_path"));
        log.setParams(rs.getString("params"));
        log.setHttpStatus(rs.getInt("http_status"));
        log.setDuration(rs.getInt("duration"));
        log.setResponseMsg(rs.getString("response_msg"));
        return log;
    }

    // ==============================
    // 系统管理员相关
    // ==============================

    public SystemUser verifyAdminUser(String username, String password) {
        String hashedPassword = md5(password);
        try {
            return jdbcTemplate.queryForObject(
                "SELECT username, password, nickname FROM system_user WHERE username = ? AND password = ?",
                (rs, rowNum) -> new SystemUser(rs.getString("username"), rs.getString("password"), rs.getString("nickname")),
                username, hashedPassword);
        } catch (Exception e) { return null; }
    }

    // ==============================
    // 统计看板
    // ==============================

    /**
     * 汇聚平台核心交易与请求处理核心统计指标数据。
     * 使用 Number 基类接收数值，避免 H2 不同版本返回 Integer/Long/Double 导致的 ClassCastException。
     */
    public Map<String, Object> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();

        // 累计充值金额与笔数
        String sqlTotal = "SELECT SUM(amount) as total_amount, COUNT(order_id) as total_count FROM recharge_order WHERE status = 'SUCCESS'";
        Map<String, Object> totalResult = jdbcTemplate.queryForMap(sqlTotal);
        Object rawAmount = totalResult.get("total_amount");
        BigDecimal totalAmount = rawAmount instanceof BigDecimal ? (BigDecimal) rawAmount
                : (rawAmount instanceof Number ? BigDecimal.valueOf(((Number) rawAmount).doubleValue()) : BigDecimal.ZERO);
        Number totalCountNum = (Number) totalResult.get("total_count");
        stats.put("totalAmount", totalAmount);
        stats.put("totalOrders", totalCountNum != null ? totalCountNum.longValue() : 0L);

        // 接口请求成功率 & 平均耗时
        String sqlApi = "SELECT COUNT(*) as total_calls, SUM(CASE WHEN http_status = 200 THEN 1 ELSE 0 END) as success_calls, AVG(duration) as avg_duration FROM api_log";
        Map<String, Object> apiResult = jdbcTemplate.queryForMap(sqlApi);
        Number totalCallsNum   = (Number) apiResult.get("total_calls");
        Number successCallsNum = (Number) apiResult.get("success_calls");
        Number avgDurationNum  = (Number) apiResult.get("avg_duration");
        long totalCalls   = totalCallsNum   != null ? totalCallsNum.longValue()   : 0L;
        long successCalls = successCallsNum != null ? successCallsNum.longValue()  : 0L;
        double avgDuration = avgDurationNum != null ? avgDurationNum.doubleValue() : 0.0;

        stats.put("totalApiCalls", totalCalls);
        double successRate = totalCalls > 0 ? (double) successCalls / totalCalls * 100.0 : 0.0;
        stats.put("apiSuccessRate", String.format("%.2f", successRate));
        stats.put("avgDuration", String.format("%.0f", avgDuration));

        // 商品分类占比分布 —— 通过 JOIN recharge_product 获取商品的真实分类并进行金额统计
        String sqlCategory = "SELECT p.category AS cat, SUM(o.amount) AS cat_sum FROM recharge_order o JOIN recharge_product p ON o.product_id = p.id WHERE o.status = 'SUCCESS' GROUP BY p.category";
        List<Map<String, Object>> catList;
        try {
            catList = jdbcTemplate.queryForList(sqlCategory);
        } catch (Exception e) {
            catList = new java.util.ArrayList<>();
        }
        Map<String, BigDecimal> categories = new HashMap<>();
        for (Map<String, Object> catMap : catList) {
            Object cat = catMap.getOrDefault("cat", catMap.get("CAT"));
            Object sumObj = catMap.getOrDefault("cat_sum", catMap.get("CAT_SUM"));
            if (cat != null) {
                BigDecimal sum = sumObj instanceof BigDecimal ? (BigDecimal) sumObj
                        : (sumObj instanceof Number ? BigDecimal.valueOf(((Number) sumObj).doubleValue()) : BigDecimal.ZERO);
                categories.put(cat.toString(), sum);
            }
        }
        stats.put("categoryStats", categories);

        return stats;
    }

    // ==============================
    // 工具方法
    // ==============================

    public static String md5(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] bytes = md.digest(input.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new RuntimeException("MD5计算失败", e);
        }
    }
}
