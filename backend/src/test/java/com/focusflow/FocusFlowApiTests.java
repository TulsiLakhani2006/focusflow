package com.focusflow;

import com.focusflow.controller.AuthController;
import com.focusflow.controller.ClockController;
import com.focusflow.controller.FocusSessionController;
import com.focusflow.controller.HealthController;
import com.focusflow.controller.ProfileController;
import com.focusflow.dto.AuthResponse;
import com.focusflow.dto.ClockStatusResponse;
import com.focusflow.dto.FocusSessionResponse;
import com.focusflow.dto.FocusSummaryResponse;
import com.focusflow.dto.UserProfileResponse;
import com.focusflow.entity.SessionType;
import com.focusflow.entity.User;
import com.focusflow.security.CustomUserDetailsService;
import com.focusflow.security.JwtAuthenticationFilter;
import com.focusflow.security.JwtService;
import com.focusflow.security.SecurityConfig;
import com.focusflow.security.TokenBlacklistService;
import com.focusflow.security.UserPrincipal;
import com.focusflow.service.AuthService;
import com.focusflow.service.ClockService;
import com.focusflow.service.FocusSessionService;
import com.focusflow.service.ProfileService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {
        HealthController.class,
        AuthController.class,
        ProfileController.class,
        ClockController.class,
        FocusSessionController.class
})
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtService.class, TokenBlacklistService.class})
@TestPropertySource(properties = {
        "app.jwt.secret=focusflow-test-secret-key-at-least-32-characters-long",
        "app.jwt.expiration-ms=3600000"
})
class FocusFlowApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private ProfileService profileService;

    @MockitoBean
    private ClockService clockService;

    @MockitoBean
    private FocusSessionService focusSessionService;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    private UserProfileResponse sampleProfile() {
        return new UserProfileResponse(
                1L,
                "Alice Sharma",
                "alice@focusflow.com",
                "Software Engineer",
                "Engineering",
                "Focused on backend",
                "09:00",
                "18:00",
                8.0,
                25,
                5,
                15,
                4,
                true,
                true,
                LocalDateTime.now(),
                LocalDateTime.now()
        );
    }

    private String mockAuthenticatedUser() {
        User user = new User();
        user.setId(1L);
        user.setName("Alice Sharma");
        user.setEmail("alice@focusflow.com");
        user.setPassword("hashed");
        when(userDetailsService.loadUserByUsername("alice@focusflow.com"))
                .thenReturn(new UserPrincipal(user));
        return jwtService.generateToken(1L, "alice@focusflow.com");
    }

    @Test
    void healthEndpointIsPublic() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void registerReturnsCreatedWithToken() throws Exception {
        AuthResponse response = new AuthResponse("jwt-token", "Bearer", sampleProfile());
        when(authService.register(any())).thenReturn(response);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Alice Sharma",
                                  "email": "alice@focusflow.com",
                                  "password": "password123"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").value("jwt-token"))
                .andExpect(jsonPath("$.user.email").value("alice@focusflow.com"));
    }

    @Test
    void protectedEndpointsRequireJwt() throws Exception {
        mockMvc.perform(get("/api/profile"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void profileAndClockAndFocusTimerWorkWithValidJwt() throws Exception {
        String token = mockAuthenticatedUser();
        when(profileService.getProfile(1L)).thenReturn(sampleProfile());
        when(profileService.updateProfile(eq(1L), any())).thenReturn(sampleProfile());
        when(clockService.getTodayStatus(1L)).thenReturn(new ClockStatusResponse(
                LocalDateTime.now(),
                LocalDate.now(),
                "09:00",
                "18:00",
                8.0,
                "WORKING",
                LocalDateTime.now().minusHours(2),
                null,
                120L,
                "Sprint work"
        ));
        when(focusSessionService.createSession(eq(1L), any())).thenReturn(new FocusSessionResponse(
                10L,
                SessionType.FOCUS,
                "Pomodoro",
                25,
                1500,
                true,
                "Build APIs",
                LocalDateTime.now().minusMinutes(25),
                LocalDateTime.now()
        ));
        when(focusSessionService.getSummary(1L)).thenReturn(new FocusSummaryResponse(
                25, 1, 50, 2, List.of()
        ));

        mockMvc.perform(get("/api/profile")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Alice Sharma"));

        mockMvc.perform(put("/api/profile")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Alice Sharma",
                                  "workStartTime": "09:00",
                                  "workEndTime": "18:00",
                                  "dailyTargetHours": 8.0
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.workStartTime").value("09:00"));

        mockMvc.perform(get("/api/clock/today")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("WORKING"))
                .andExpect(jsonPath("$.loggedMinutesToday").value(120));

        mockMvc.perform(post("/api/focus-sessions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "sessionType": "FOCUS",
                                  "presetName": "Pomodoro",
                                  "plannedMinutes": 25,
                                  "actualSeconds": 1500,
                                  "completed": true,
                                  "taskTitle": "Build APIs"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.presetName").value("Pomodoro"));

        mockMvc.perform(get("/api/focus-sessions")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.todayFocusMinutes").value(25));
    }
}
