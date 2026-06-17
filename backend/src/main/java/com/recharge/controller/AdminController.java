package com.recharge.controller;

import com.recharge.model.*;
import com.recharge.service.RechargeService;
import com.recharge.util.SessionStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final RechargeService rechargeService;
    private final SessionStore sessionStore;

    @Autowired
    public AdminController(RechargeService rechargeService, SessionStore sessionStore) {
        this.rechargeService = rechargeService;
        this.sessionStore = sessionStore;
    }

    // ========================== 认证 ==========================

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");
        Map<String, Object> resp = new HashMap<>();
        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            resp.put("code", 400); resp.put("message", "账号及密码不可为空");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(resp);
        }
        SystemUser user = rechargeService.verifyAdminUser(username, password);
        if (user != null) {
            String token = sessionStore.createSession(username, user.getNickname());
            resp.put("code", 200); resp.put("message", "登录验证通过");
            resp.put("nickname", user.getNickname()); resp.put("username", username); resp.put("token", token);
            return ResponseEntity.ok(resp);
        }
        resp.put("code", 401); resp.put("message", "账号或密码匹配错误，请重新输入");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(resp);
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(@RequestHeader(value = "X-Admin-Token", required = false) String token) {
        sessionStore.removeSession(token);
        return ResponseEntity.ok(Map.of("code", 200, "message", "已安全退出登录"));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser(@RequestHeader(value = "X-Admin-Token", required = false) String token) {
        SessionStore.SessionInfo session = sessionStore.validateSession(token);
        if (session == null) return ResponseEntity.status(401).body(Map.of("code", 401, "message", "身份凭证无效"));
        return ResponseEntity.ok(Map.of("code", 200, "nickname", session.getNickname(), "username", session.getUsername()));
    }

    // ========================== 看板统计 ==========================

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        return ResponseEntity.ok(rechargeService.getSystemStats());
    }

    // ========================== 开发者账号 CRUD ==========================

    @GetMapping("/developers")
    public ResponseEntity<Map<String, Object>> getDevelopers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        List<DeveloperAccount> list = rechargeService.getDevelopersByPage(page, size);
        long total = rechargeService.countDevelopers();
        Map<String, Object> resp = new HashMap<>();
        resp.put("list", list); resp.put("total", total); resp.put("page", page);
        resp.put("size", size); resp.put("totalPages", (int) Math.ceil((double) total / size));
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/developers")
    public ResponseEntity<Map<String, Object>> createDeveloper(@RequestBody DeveloperAccount account) {
        Map<String, Object> resp = new HashMap<>();
        if (account.getAppKey() == null || account.getAppKey().isBlank() || account.getAppName() == null || account.getAppName().isBlank()) {
            resp.put("code", 400); resp.put("message", "AppKey 和应用名称不可为空");
            return ResponseEntity.status(400).body(resp);
        }
        if (account.getStatus() == null) account.setStatus("ACTIVE");
        if (account.getAppSecret() == null || account.getAppSecret().isBlank()) {
            account.setAppSecret("sec_" + java.util.UUID.randomUUID().toString().replace("-", "").substring(0, 18));
        }
        try {
            rechargeService.createDeveloper(account);
            resp.put("code", 200); resp.put("message", "开发者账号创建成功"); resp.put("appSecret", account.getAppSecret());
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            resp.put("code", 500); resp.put("message", "AppKey 已存在或创建失败：" + e.getMessage());
            return ResponseEntity.status(500).body(resp);
        }
    }

    @PutMapping("/developers/{appKey}")
    public ResponseEntity<Map<String, Object>> updateDeveloper(@PathVariable String appKey, @RequestBody DeveloperAccount account) {
        account.setAppKey(appKey);
        rechargeService.updateDeveloper(account);
        return ResponseEntity.ok(Map.of("code", 200, "message", "开发者账号更新成功"));
    }

    @DeleteMapping("/developers/{appKey}")
    public ResponseEntity<Map<String, Object>> deleteDeveloper(@PathVariable String appKey) {
        rechargeService.deleteDeveloper(appKey);
        return ResponseEntity.ok(Map.of("code", 200, "message", "开发者账号已删除"));
    }

    @PostMapping("/developers/{appKey}/reset-secret")
    public ResponseEntity<Map<String, Object>> resetDeveloperSecret(@PathVariable String appKey) {
        String newSecret = rechargeService.resetDeveloperSecret(appKey);
        return ResponseEntity.ok(Map.of("code", 200, "message", "密钥已重置", "appSecret", newSecret));
    }

    // ========================== 充值商品 CRUD ==========================

    @GetMapping("/products")
    public ResponseEntity<Map<String, Object>> getProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        List<RechargeProduct> list = rechargeService.getProductsByPage(page, size);
        long total = rechargeService.countProducts();
        Map<String, Object> resp = new HashMap<>();
        resp.put("list", list); resp.put("total", total); resp.put("page", page);
        resp.put("size", size); resp.put("totalPages", (int) Math.ceil((double) total / size));
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/products")
    public ResponseEntity<Map<String, Object>> createProduct(@RequestBody Map<String, Object> body) {
        Map<String, Object> resp = new HashMap<>();
        try {
            RechargeProduct p = new RechargeProduct();
            p.setId((String) body.get("id"));
            p.setName((String) body.get("name"));
            p.setFaceValue(new BigDecimal(body.get("faceValue").toString()));
            p.setCategory((String) body.get("category"));
            p.setStatus(body.getOrDefault("status", "ACTIVE").toString());
            if (p.getId() == null || p.getId().isBlank() || p.getName() == null || p.getName().isBlank()) {
                resp.put("code", 400); resp.put("message", "商品ID和名称不可为空");
                return ResponseEntity.status(400).body(resp);
            }
            rechargeService.createProduct(p);
            resp.put("code", 200); resp.put("message", "商品创建成功");
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            resp.put("code", 500); resp.put("message", "商品ID已存在或创建失败：" + e.getMessage());
            return ResponseEntity.status(500).body(resp);
        }
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<Map<String, Object>> updateProduct(@PathVariable String id, @RequestBody Map<String, Object> body) {
        RechargeProduct p = new RechargeProduct();
        p.setId(id);
        p.setName((String) body.get("name"));
        p.setFaceValue(new BigDecimal(body.get("faceValue").toString()));
        p.setCategory((String) body.get("category"));
        p.setStatus((String) body.get("status"));
        rechargeService.updateProduct(p);
        return ResponseEntity.ok(Map.of("code", 200, "message", "商品更新成功"));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Map<String, Object>> deleteProduct(@PathVariable String id) {
        rechargeService.deleteProduct(id);
        return ResponseEntity.ok(Map.of("code", 200, "message", "商品已删除"));
    }

    // ========================== 充值订单 ==========================

    @GetMapping("/orders")
    public ResponseEntity<Map<String, Object>> getOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        List<RechargeOrder> list = rechargeService.getOrdersByPage(page, size);
        long total = rechargeService.countOrders();
        Map<String, Object> resp = new HashMap<>();
        resp.put("list", list); resp.put("total", total); resp.put("page", page);
        resp.put("size", size); resp.put("totalPages", (int) Math.ceil((double) total / size));
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/orders/{orderId}")
    public ResponseEntity<Map<String, Object>> deleteOrder(@PathVariable String orderId) {
        rechargeService.deleteOrder(orderId);
        return ResponseEntity.ok(Map.of("code", 200, "message", "订单已删除"));
    }

    @PostMapping("/orders")
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody Map<String, Object> body) {
        Map<String, Object> resp = new HashMap<>();
        try {
            String appKey = (String) body.get("appKey");
            String userId = (String) body.get("userId");
            String productId = (String) body.get("productId");
            Object amountObj = body.get("amount");
            String status = (String) body.get("status");
            String errorMsg = (String) body.get("errorMsg");

            if (appKey == null || appKey.isBlank() || userId == null || userId.isBlank() || productId == null || productId.isBlank()) {
                resp.put("code", 400); resp.put("message", "AppKey、充值账号和商品不可为空");
                return ResponseEntity.status(400).body(resp);
            }

            DeveloperAccount developer = rechargeService.getDeveloperAccount(appKey);
            if (developer == null) {
                resp.put("code", 400); resp.put("message", "开发者账号 AppKey 不存在");
                return ResponseEntity.status(400).body(resp);
            }

            RechargeProduct product = rechargeService.getProduct(productId);
            if (product == null) {
                resp.put("code", 400); resp.put("message", "商品 ID 不存在");
                return ResponseEntity.status(400).body(resp);
            }

            BigDecimal amount = amountObj != null ? new BigDecimal(amountObj.toString()) : product.getFaceValue();
            if (amount.compareTo(BigDecimal.ZERO) <= 0) {
                resp.put("code", 400); resp.put("message", "金额必须大于零");
                return ResponseEntity.status(400).body(resp);
            }

            String orderId = (String) body.get("orderId");
            if (orderId == null || orderId.isBlank()) {
                orderId = "ORD" + java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + (int)((Math.random() * 9000) + 1000);
            } else {
                if (rechargeService.getOrder(orderId) != null) {
                    resp.put("code", 400); resp.put("message", "订单号已存在");
                    return ResponseEntity.status(400).body(resp);
                }
            }

            RechargeOrder order = new RechargeOrder();
            order.setOrderId(orderId);
            order.setAppKey(appKey);
            order.setUserId(userId);
            order.setProductId(productId);
            order.setProductName(product.getName());
            order.setAmount(amount);
            order.setStatus(status != null ? status : "SUCCESS");
            order.setErrorMsg(errorMsg);
            order.setCreatedTime(java.time.LocalDateTime.now());
            order.setUpdatedTime(java.time.LocalDateTime.now());

            rechargeService.saveOrder(order);
            resp.put("code", 200); resp.put("message", "充值订单创建成功");
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            resp.put("code", 500); resp.put("message", "创建订单失败：" + e.getMessage());
            return ResponseEntity.status(500).body(resp);
        }
    }

    @PutMapping("/orders/{orderId}")
    public ResponseEntity<Map<String, Object>> updateOrder(@PathVariable String orderId, @RequestBody Map<String, Object> body) {
        Map<String, Object> resp = new HashMap<>();
        try {
            RechargeOrder order = rechargeService.getOrder(orderId);
            if (order == null) {
                resp.put("code", 404); resp.put("message", "订单不存在");
                return ResponseEntity.status(404).body(resp);
            }

            String appKey = (String) body.get("appKey");
            String userId = (String) body.get("userId");
            String productId = (String) body.get("productId");
            Object amountObj = body.get("amount");
            String status = (String) body.get("status");
            String errorMsg = (String) body.get("errorMsg");

            if (appKey != null && !appKey.isBlank()) {
                DeveloperAccount developer = rechargeService.getDeveloperAccount(appKey);
                if (developer == null) {
                    resp.put("code", 400); resp.put("message", "开发者账号 AppKey 不存在");
                    return ResponseEntity.status(400).body(resp);
                }
                order.setAppKey(appKey);
            }
            if (userId != null && !userId.isBlank()) {
                order.setUserId(userId);
            }
            if (productId != null && !productId.isBlank()) {
                RechargeProduct product = rechargeService.getProduct(productId);
                if (product == null) {
                    resp.put("code", 400); resp.put("message", "商品 ID 不存在");
                    return ResponseEntity.status(400).body(resp);
                }
                order.setProductId(productId);
                order.setProductName(product.getName());
            }
            if (amountObj != null) {
                BigDecimal amount = new BigDecimal(amountObj.toString());
                if (amount.compareTo(BigDecimal.ZERO) <= 0) {
                    resp.put("code", 400); resp.put("message", "金额必须大于零");
                    return ResponseEntity.status(400).body(resp);
                }
                order.setAmount(amount);
            }
            if (status != null && !status.isBlank()) {
                order.setStatus(status);
            }
            order.setErrorMsg(errorMsg);

            rechargeService.updateOrder(order);
            resp.put("code", 200); resp.put("message", "订单更新成功");
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            resp.put("code", 500); resp.put("message", "更新订单失败：" + e.getMessage());
            return ResponseEntity.status(500).body(resp);
        }
    }

    // ========================== API 日志 ==========================

    @GetMapping("/logs")
    public ResponseEntity<Map<String, Object>> getLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        List<ApiLog> list = rechargeService.getLogsByPage(page, size);
        long total = rechargeService.countLogs();
        Map<String, Object> resp = new HashMap<>();
        resp.put("list", list); resp.put("total", total); resp.put("page", page);
        resp.put("size", size); resp.put("totalPages", (int) Math.ceil((double) total / size));
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/logs/{id}")
    public ResponseEntity<Map<String, Object>> deleteLog(@PathVariable Long id) {
        rechargeService.deleteLog(id);
        return ResponseEntity.ok(Map.of("code", 200, "message", "日志已删除"));
    }

    @DeleteMapping("/logs")
    public ResponseEntity<Map<String, Object>> clearLogs() {
        rechargeService.clearAllLogs();
        return ResponseEntity.ok(Map.of("code", 200, "message", "全部日志已清空"));
    }
}
