package com.recharge.controller;

import com.recharge.model.*;
import com.recharge.service.RechargeService;
import com.recharge.util.SignUtils;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class RechargeController {

    private final RechargeService rechargeService;

    @Autowired
    public RechargeController(RechargeService rechargeService) {
        this.rechargeService = rechargeService;
    }

    /**
     * 数字商品充值对外标准网关接口。
     * 对调用方进行身份鉴权、参数风控、数据签名校验，并实时入账。
     */
    @PostMapping("/recharge")
    public ResponseEntity<Map<String, Object>> processRecharge(
            @RequestBody Map<String, Object> requestBody,
            HttpServletRequest request) {

        long startTime = System.currentTimeMillis();
        Map<String, Object> responseMap = new HashMap<>();

        // 参数提取
        String appKey = (String) requestBody.get("appKey");
        String userId = (String) requestBody.get("userId");
        String productId = (String) requestBody.get("productId");
        Object amountObj = requestBody.get("amount");
        Object timestampObj = requestBody.get("timestamp");
        String inputSign = (String) requestBody.get("sign");

        String amountStr = amountObj != null ? amountObj.toString() : "";
        String timestampStr = timestampObj != null ? timestampObj.toString() : "";

        // 日志记录基础信息
        ApiLog apiLog = new ApiLog();
        apiLog.setRequestTime(LocalDateTime.now());
        apiLog.setClientIp(request.getRemoteAddr());
        apiLog.setApiPath("/api/recharge");
        apiLog.setParams(String.format("appKey=%s, userId=%s, productId=%s, amount=%s", appKey, userId, productId, amountStr));

        // 1. 基础非空校验
        if (appKey == null || appKey.trim().isEmpty() ||
            userId == null || userId.trim().isEmpty() ||
            productId == null || productId.trim().isEmpty() ||
            amountStr.trim().isEmpty() || timestampStr.trim().isEmpty()) {
            
            return errorResponse(400, "接口参数完整性校验未通过", startTime, responseMap, apiLog);
        }

        // 2. 金额格式及数值有效性校验
        BigDecimal amount;
        try {
            amount = new BigDecimal(amountStr);
            if (amount.compareTo(BigDecimal.ZERO) <= 0) {
                return errorResponse(400, "充值金额必须大于零", startTime, responseMap, apiLog);
            }
        } catch (NumberFormatException e) {
            return errorResponse(400, "充值金额数值格式不合法", startTime, responseMap, apiLog);
        }

        // 3. 校验合作开发者凭证状态
        DeveloperAccount developer = rechargeService.getDeveloperAccount(appKey);
        if (developer == null) {
            return errorResponse(400, "应用标识 appKey 不存在", startTime, responseMap, apiLog);
        }
        if (!"ACTIVE".equals(developer.getStatus())) {
            return errorResponse(403, "合作方账号已被封禁或未生效", startTime, responseMap, apiLog);
        }

        // 4. 校验商品是否存在且处于上线状态
        RechargeProduct product = rechargeService.getProduct(productId);
        if (product == null) {
            return errorResponse(400, "充值产品标识不存在", startTime, responseMap, apiLog);
        }
        if (!"ACTIVE".equals(product.getStatus())) {
            return errorResponse(400, "该充值商品已下线", startTime, responseMap, apiLog);
        }

        // 5. 校验接口数字签名（防数据篡改）
        boolean isSignValid = SignUtils.verifySign(appKey, userId, productId, amountStr, timestampStr, developer.getAppSecret(), inputSign);
        if (!isSignValid) {
            return errorResponse(401, "接口数字签名（sign）校验失败", startTime, responseMap, apiLog);
        }

        // 6. 执行充值订单入账处理
        String orderId = "ORD" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + (int)((Math.random() * 9000) + 1000);
        
        RechargeOrder order = new RechargeOrder();
        order.setOrderId(orderId);
        order.setAppKey(appKey);
        order.setUserId(userId);
        order.setProductId(productId);
        order.setProductName(product.getName());
        order.setAmount(amount);
        order.setStatus("SUCCESS");
        order.setCreatedTime(LocalDateTime.now());
        order.setUpdatedTime(LocalDateTime.now());

        try {
            rechargeService.saveOrder(order);
            
            // 构建返回结果
            responseMap.put("code", 200);
            responseMap.put("message", "充值请求已受理并交易成功");
            
            Map<String, Object> data = new HashMap<>();
            data.put("orderId", orderId);
            data.put("userId", userId);
            data.put("productId", productId);
            data.put("amount", amount);
            data.put("status", "SUCCESS");
            data.put("timestamp", System.currentTimeMillis());
            responseMap.put("data", data);

            // 保存审计日志
            long duration = System.currentTimeMillis() - startTime;
            apiLog.setHttpStatus(200);
            apiLog.setDuration((int) duration);
            apiLog.setResponseMsg("成功: " + orderId);
            rechargeService.saveApiLog(apiLog);

            return ResponseEntity.ok(responseMap);
        } catch (Exception e) {
            // 数据库写入异常或者充值网关异常处理
            order.setStatus("FAILED");
            order.setErrorMsg(e.getMessage());
            order.setUpdatedTime(LocalDateTime.now());
            rechargeService.saveOrder(order);

            return errorResponse(500, "充值网关系统内部处理异常", startTime, responseMap, apiLog);
        }
    }

    /**
     * 获取全量充值商品目录。
     */
    @GetMapping("/products")
    public ResponseEntity<List<RechargeProduct>> getProductCatalog() {
        return ResponseEntity.ok(rechargeService.getAllProducts());
    }

    private ResponseEntity<Map<String, Object>> errorResponse(
            int code, String message, long startTime, 
            Map<String, Object> responseMap, ApiLog apiLog) {
        
        responseMap.put("code", code);
        responseMap.put("message", message);

        long duration = System.currentTimeMillis() - startTime;
        apiLog.setHttpStatus(code);
        apiLog.setDuration((int) duration);
        apiLog.setResponseMsg("失败: " + message);
        rechargeService.saveApiLog(apiLog);

        return ResponseEntity.status(code).body(responseMap);
    }
}
