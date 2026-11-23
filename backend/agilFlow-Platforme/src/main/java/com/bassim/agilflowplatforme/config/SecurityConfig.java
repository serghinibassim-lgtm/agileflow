package com.bassim.agilflowplatforme.config;


import com.bassim.agilflowplatforme.security.CustomAccessDeniedHandler;
import com.bassim.agilflowplatforme.security.CustomAuthenticationEntryPoint;
import com.bassim.agilflowplatforme.services.CustomUserDetailsService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.security.oauth2.server.resource.web.DefaultBearerTokenResolver;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.www.BasicAuthenticationFilter;
import org.springframework.security.web.csrf.*;
import org.springframework.util.StringUtils;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.function.Supplier;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final CustomUserDetailsService userDetailes;
    private final PasswordEncoder passwordEncoder;
    private final CustomAuthenticationEntryPoint customAuthenticationEntryPoint;
    private final CustomAccessDeniedHandler accessDeniedHandler;

    public SecurityConfig(CustomUserDetailsService customUserDetailsService, PasswordEncoder passwordEncoder, CustomAuthenticationEntryPoint customAuthenticationEntryPoint, CustomAccessDeniedHandler accessDeniedHandler) {
        this.userDetailes = customUserDetailsService;
        this.passwordEncoder = passwordEncoder;
        this.customAuthenticationEntryPoint = customAuthenticationEntryPoint;
        this.accessDeniedHandler = accessDeniedHandler;
    }


    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf
                        .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                        .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler())
                        .ignoringRequestMatchers("/api/auth/login", "/api/auth/register")
                )
                .addFilterAfter(new CsrfCookieFilter(), BasicAuthenticationFilter.class)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Endpoints publics
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/", "/api/auth/**").permitAll()
                        .requestMatchers("/swagger-ui/**", "/v3/api-docs/**", "/swagger-ui.html").permitAll()
                        

                        // 1. ORGANISATIONS (Module 1/Architecture : réservé à ADMIN_SYS ; lecture autorisée pour ADMIN_ORGANISATION)
                        .requestMatchers(HttpMethod.GET, "/organizations/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION")
                        .requestMatchers("/organizations/**").hasRole("ADMIN_SYS")

                        // 2. UTILISATEURS (Module 1 : gestion des comptes par ADMIN_SYS et ADMIN_ORGANISATION)
                        // Lecture accessible aux utilisateurs authentifiés (pour l'assignation des tâches et affichage des membres)
                        .requestMatchers(HttpMethod.GET, "/users/**").authenticated()
                        .requestMatchers("/users/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION")

                        // 3. RÔLES (ADMIN_SYS et ADMIN_ORGANISATION)
                        .requestMatchers("/roles/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION")

                        // 4. PROJETS (Module 2 : création/suppression par ADMIN_SYS et ADMIN_ORGANISATION, modification par ADMINs et PRODUCT_OWNER)
                        .requestMatchers(HttpMethod.GET, "/projects/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/projects/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION")
                        .requestMatchers(HttpMethod.PUT, "/projects/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION", "PRODUCT_OWNER")
                        .requestMatchers(HttpMethod.DELETE, "/projects/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION")

                        // 5. MEMBRES DE PROJETS : gérés par ADMIN_SYS et ADMIN_ORGANISATION
                        .requestMatchers(HttpMethod.GET, "/project-members/**").authenticated()
                        .requestMatchers("/project-members/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION")

                        // 6. ÉQUIPES (Module 3 : création, modification, suppression par ADMIN_SYS, ADMIN_ORGANISATION, SCRUM_MASTER)
                        .requestMatchers(HttpMethod.GET, "/teams/**").authenticated()
                        .requestMatchers("/teams/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION", "SCRUM_MASTER")

                        // 7. MEMBRES D'ÉQUIPES : gérés par ADMIN_SYS, ADMIN_ORGANISATION, SCRUM_MASTER
                        .requestMatchers(HttpMethod.GET, "/team-members/**").authenticated()
                        .requestMatchers("/team-members/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION", "SCRUM_MASTER")

                        // 8. PRODUCT BACKLOG & CRITÈRES D'ACCEPTATION (Module 4 : gérés par PRODUCT_OWNER, ADMIN_SYS, ADMIN_ORGANISATION)
                        .requestMatchers(HttpMethod.GET, "/product-backlog/**").authenticated()
                        .requestMatchers("/product-backlog/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION", "PRODUCT_OWNER")
                        .requestMatchers(HttpMethod.GET, "/acceptance-criteria/**").authenticated()
                        .requestMatchers("/acceptance-criteria/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION", "PRODUCT_OWNER")

                        // 9. SPRINTS & SPRINT BACKLOG (Module 5 : gérés par SCRUM_MASTER, PRODUCT_OWNER, ADMIN_SYS, ADMIN_ORGANISATION)
                        .requestMatchers(HttpMethod.GET, "/sprints/**").authenticated()
                        .requestMatchers("/sprints/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION", "SCRUM_MASTER", "PRODUCT_OWNER")
                        .requestMatchers(HttpMethod.GET, "/sprint-backlog/**").authenticated()
                        .requestMatchers("/sprint-backlog/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION", "SCRUM_MASTER", "PRODUCT_OWNER")

                        // 10. TÂCHES (Module 6 : création/mise à jour par DEVELOPPER, SCRUM_MASTER, PRODUCT_OWNER, ADMINs)
                        .requestMatchers(HttpMethod.GET, "/tasks/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/tasks/**").hasAnyRole("DEVELOPPER", "SCRUM_MASTER", "PRODUCT_OWNER", "ADMIN_ORGANISATION", "ADMIN_SYS")
                        .requestMatchers(HttpMethod.PUT, "/tasks/**").hasAnyRole("DEVELOPPER", "SCRUM_MASTER", "PRODUCT_OWNER", "ADMIN_ORGANISATION", "ADMIN_SYS")
                        .requestMatchers(HttpMethod.DELETE, "/tasks/**").hasAnyRole("DEVELOPPER", "SCRUM_MASTER", "PRODUCT_OWNER", "ADMIN_ORGANISATION", "ADMIN_SYS")

                        // 11. COMMENTAIRES & NOTIFICATIONS (Modules 6 & 8 : tous utilisateurs connectés)
                        .requestMatchers("/comments/**").authenticated()
                        .requestMatchers("/notifications/**").authenticated()

                        // 12. HISTORIQUES : consultation authentifiée, suppression admin
                        .requestMatchers(HttpMethod.GET, "/task-history/**").authenticated()
                        .requestMatchers("/task-history/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION")
                        .requestMatchers(HttpMethod.GET, "/activity-history/**").authenticated()
                        .requestMatchers("/activity-history/**").hasAnyRole("ADMIN_SYS", "ADMIN_ORGANISATION")


                        .anyRequest().authenticated()
                ).exceptionHandling(exception ->
                        exception
                                .authenticationEntryPoint(customAuthenticationEntryPoint)
                                .accessDeniedHandler(accessDeniedHandler)
                )
                .oauth2ResourceServer(oauth2 -> oauth2
                        .authenticationEntryPoint(customAuthenticationEntryPoint)
                        .bearerTokenResolver(bearerTokenResolver())
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter()))
                );
        return http.build();
    }

    private static final class CsrfCookieFilter extends OncePerRequestFilter {
        @Override
        protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
                throws ServletException, IOException {
            CsrfToken csrfToken = (CsrfToken) request.getAttribute(CsrfToken.class.getName());
            if (csrfToken != null) {
                csrfToken.getToken();
            }
            filterChain.doFilter(request, response);
        }

    }

    private static final class SpaCsrfTokenRequestHandler implements CsrfTokenRequestHandler {
        private final CsrfTokenRequestHandler plain = new CsrfTokenRequestAttributeHandler();
        private final CsrfTokenRequestHandler xor = new XorCsrfTokenRequestAttributeHandler();
        @Override
        public void handle(HttpServletRequest request, HttpServletResponse response, Supplier<CsrfToken> csrfToken) {
            this.xor.handle(request, response, csrfToken);
            csrfToken.get();
        }
        @Override
        public String resolveCsrfTokenValue(HttpServletRequest request, CsrfToken csrfToken) {
            String headerValue = request.getHeader(csrfToken.getHeaderName());
            return (StringUtils.hasText(headerValue) ? this.plain : this.xor).resolveCsrfTokenValue(request, csrfToken);
        }
    }

    @Bean
    public BearerTokenResolver bearerTokenResolver() {
        DefaultBearerTokenResolver defaultResolver = new DefaultBearerTokenResolver();
        return request -> {
            String token = defaultResolver.resolve(request);
            if (token != null) {
                return token;
            }
            if (request.getCookies() != null) {
                for (Cookie cookie : request.getCookies()) {
                    if ("ACCESS_TOKEN".equals(cookie.getName())) {
                        return cookie.getValue();
                    }
                }
            }
            return null;
        };
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter authoritiesConverter = new JwtGrantedAuthoritiesConverter();
        authoritiesConverter.setAuthoritiesClaimName("roles");
        authoritiesConverter.setAuthorityPrefix("");
        JwtAuthenticationConverter jwtConverter = new JwtAuthenticationConverter();
        jwtConverter.setJwtGrantedAuthoritiesConverter(authoritiesConverter);
        return jwtConverter;
    }


    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailes);
        provider.setPasswordEncoder(passwordEncoder);
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration)
            throws Exception {

        return configuration.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(java.util.List.of("http://localhost:4200", "http://127.0.0.1:4200"));
        configuration.setAllowedMethods(java.util.List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(java.util.List.of("*"));
        configuration.setExposedHeaders(java.util.List.of("Set-Cookie"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

}
