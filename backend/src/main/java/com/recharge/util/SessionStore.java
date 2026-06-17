package com.recharge.util;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 内存 Session 存储管理器。
 * 维护管理员登录 Token → 会话信息的映射关系，Token 有效期 30 分钟。
 */
@Component
public class SessionStore {

    /** Token 有效期：30 分钟（毫秒） */
    private static final long SESSION_TTL_MS = 30 * 60 * 1000L;

    /** Token → 会话信息存储 */
    private final Map<String, SessionInfo> store = new ConcurrentHashMap<>();

    /**
     * 创建一个新的管理员会话，返回生成的 Token。
     */
    public String createSession(String username, String nickname) {
        // 移除该用户名下所有旧 Session，保持单点登录
        store.entrySet().removeIf(e -> username.equals(e.getValue().getUsername()));

        String token = "ADM_" + UUID.randomUUID().toString().replace("-", "").toUpperCase();
        store.put(token, new SessionInfo(username, nickname, System.currentTimeMillis() + SESSION_TTL_MS));
        return token;
    }

    /**
     * 校验 Token 是否合法有效。合法则刷新有效期并返回会话信息，否则返回 null。
     */
    public SessionInfo validateSession(String token) {
        if (token == null || token.isBlank()) return null;
        SessionInfo info = store.get(token);
        if (info == null) return null;
        if (System.currentTimeMillis() > info.getExpireTime()) {
            store.remove(token);
            return null;
        }
        // 滑动窗口：每次有效访问刷新有效期
        info.setExpireTime(System.currentTimeMillis() + SESSION_TTL_MS);
        return info;
    }

    /**
     * 销毁指定 Token 的会话（退出登录）。
     */
    public void removeSession(String token) {
        if (token != null) {
            store.remove(token);
        }
    }

    // ========================== 内部会话信息类 ==========================

    public static class SessionInfo {
        private final String username;
        private final String nickname;
        private long expireTime;

        public SessionInfo(String username, String nickname, long expireTime) {
            this.username = username;
            this.nickname = nickname;
            this.expireTime = expireTime;
        }

        public String getUsername() { return username; }
        public String getNickname() { return nickname; }
        public long getExpireTime() { return expireTime; }
        public void setExpireTime(long expireTime) { this.expireTime = expireTime; }
    }
}
