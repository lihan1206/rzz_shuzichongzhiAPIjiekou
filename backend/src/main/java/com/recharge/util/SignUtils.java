package com.recharge.util;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

public class SignUtils {

    /**
     * 计算充值请求的数字签名，用以保障传输层数据防篡改及真实性验证。
     * 采用固定字段顺序拼接后进行MD5摘要运算。
     */
    public static String calculateSign(String appKey, String userId, String productId, String amount, String timestamp, String appSecret) {
        try {
            String rawString = String.format("appKey=%s&userId=%s&productId=%s&amount=%s&timestamp=%s&appSecret=%s",
                    appKey, userId, productId, amount, timestamp, appSecret);
            
            MessageDigest digest = MessageDigest.getInstance("MD5");
            byte[] hash = digest.digest(rawString.getBytes(StandardCharsets.UTF_8));
            
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString().toLowerCase();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("MD5签名计算模块初始化异常", e);
        }
    }

    /**
     * 校验请求传入的签名串与根据本地凭证算出的签名串是否一致。
     */
    public static boolean verifySign(String appKey, String userId, String productId, String amount, String timestamp, String appSecret, String inputSign) {
        if (inputSign == null || inputSign.trim().isEmpty()) {
            return false;
        }
        String calculated = calculateSign(appKey, userId, productId, amount, timestamp, appSecret);
        return calculated.equalsIgnoreCase(inputSign);
    }
}
