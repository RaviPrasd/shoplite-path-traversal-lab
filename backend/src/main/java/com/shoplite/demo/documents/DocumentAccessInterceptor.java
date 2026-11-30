package com.shoplite.demo.documents;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import java.security.Principal;

@Component
public class DocumentAccessInterceptor implements HandlerInterceptor {
    @Override public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String[] values = request.getParameterValues("file");
        if (values == null) return true;
        Principal principal = request.getUserPrincipal();
        boolean allowed = principal != null && values.length == 1
                && DocumentCatalog.isOwnedBy(principal.getName(), values[0]);
        if (!allowed) {
            response.setStatus(HttpStatus.FORBIDDEN.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write("{\"error\":\"file not permitted\",\"control\":\"exact-match per-user allowlist\"}");
            return false;
        }
        return true;
    }
}
