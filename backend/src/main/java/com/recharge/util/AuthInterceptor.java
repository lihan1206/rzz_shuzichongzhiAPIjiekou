package com.recharge.util;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * 管理后台 API 鉴权拦截器。
 * 拦截所有 /api/admin/** 请求（登录、退出接口除外），
 * 要求请求头携带合法的 X-Admin-Token，否则返回 401。
 */
@Component
public class AuthInterceptor implements HandlerInterceptor {

    private final SessionStore sessionStore;

    @Autowired
    public AuthInterceptor(SessionStore sessionStore) {
        this.sessionStore = sessionStore;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String path = request.getRequestURI();

        // 放行登录和退出接口本身
        if (path.endsWith("/api/admin/login") || path.endsWith("/api/admin/logout")) {
            return true;
        }

        String token = request.getHeader("X-Admin-Token");
        SessionStore.SessionInfo session = sessionStore.validateSession(token);

        if (session == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json; charset=UTF-8");
            response.getWriter().write("{\"code\":401,\"message\":\"身份凭证无效或已过期，请重新登录\"}");
            return false;
        }

        // 将登录用户信息注入请求属性，供下游 Controller 使用
        request.setAttribute("adminNickname", session.getNickname());
        request.setAttribute("adminUsername", session.getUsername());
        return true;
    }
}
