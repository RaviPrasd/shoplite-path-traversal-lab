package com.shoplite.demo.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.security.Principal;

/** Demo-only session principal adapter. Login is deliberately limited to seeded demo users. */
@Component
public class SessionPrincipalFilter extends OncePerRequestFilter {
    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Object user = request.getSession(false) == null ? null : request.getSession(false).getAttribute("demoUser");
        if (user instanceof String username) {
            Principal principal = () -> username;
            HttpServletRequest wrapped = new jakarta.servlet.http.HttpServletRequestWrapper(request) {
                @Override public Principal getUserPrincipal() { return principal; }
            };
            chain.doFilter(wrapped, response);
        } else chain.doFilter(request, response);
    }
}
