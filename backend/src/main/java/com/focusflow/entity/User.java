package com.focusflow.entity;

import java.time.LocalDateTime;
import java.time.LocalTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 160)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(length = 120)
    private String jobTitle = "Employee";

    @Column(length = 120)
    private String department = "General";

    @Column(length = 500)
    private String bio = "";

    @Column(nullable = false)
    private LocalTime workStartTime = LocalTime.of(9, 0);

    @Column(nullable = false)
    private LocalTime workEndTime = LocalTime.of(18, 0);

    @Column(nullable = false)
    private Double dailyTargetHours = 8.0;

    @Column(nullable = false)
    private Integer focusDurationMinutes = 25;

    @Column(nullable = false)
    private Integer shortBreakMinutes = 5;

    @Column(nullable = false)
    private Integer longBreakMinutes = 15;

    @Column(nullable = false)
    private Integer cyclesBeforeLongBreak = 4;

    @Column(nullable = false)
    private Boolean breakRemindersEnabled = true;

    @Column(nullable = false)
    private Boolean soundEnabled = true;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String jobTitle) {
        this.jobTitle = jobTitle;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public LocalTime getWorkStartTime() {
        return workStartTime;
    }

    public void setWorkStartTime(LocalTime workStartTime) {
        this.workStartTime = workStartTime;
    }

    public LocalTime getWorkEndTime() {
        return workEndTime;
    }

    public void setWorkEndTime(LocalTime workEndTime) {
        this.workEndTime = workEndTime;
    }

    public Double getDailyTargetHours() {
        return dailyTargetHours;
    }

    public void setDailyTargetHours(Double dailyTargetHours) {
        this.dailyTargetHours = dailyTargetHours;
    }

    public Integer getFocusDurationMinutes() {
        return focusDurationMinutes;
    }

    public void setFocusDurationMinutes(Integer focusDurationMinutes) {
        this.focusDurationMinutes = focusDurationMinutes;
    }

    public Integer getShortBreakMinutes() {
        return shortBreakMinutes;
    }

    public void setShortBreakMinutes(Integer shortBreakMinutes) {
        this.shortBreakMinutes = shortBreakMinutes;
    }

    public Integer getLongBreakMinutes() {
        return longBreakMinutes;
    }

    public void setLongBreakMinutes(Integer longBreakMinutes) {
        this.longBreakMinutes = longBreakMinutes;
    }

    public Integer getCyclesBeforeLongBreak() {
        return cyclesBeforeLongBreak;
    }

    public void setCyclesBeforeLongBreak(Integer cyclesBeforeLongBreak) {
        this.cyclesBeforeLongBreak = cyclesBeforeLongBreak;
    }

    public Boolean getBreakRemindersEnabled() {
        return breakRemindersEnabled;
    }

    public void setBreakRemindersEnabled(Boolean breakRemindersEnabled) {
        this.breakRemindersEnabled = breakRemindersEnabled;
    }

    public Boolean getSoundEnabled() {
        return soundEnabled;
    }

    public void setSoundEnabled(Boolean soundEnabled) {
        this.soundEnabled = soundEnabled;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
