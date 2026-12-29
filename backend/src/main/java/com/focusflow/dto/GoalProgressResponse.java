
package com.focusflow.dto;

public class GoalProgressResponse {

    private int totalGoals;
    private int completedGoals;
    private int pendingGoals;
    private double progressPercentage;

    public GoalProgressResponse(int totalGoals, int completedGoals) {
        this.totalGoals = totalGoals;
        this.completedGoals = completedGoals;
        this.pendingGoals = totalGoals - completedGoals;

        this.progressPercentage = totalGoals == 0
                ? 0
                : Math.round((completedGoals * 100.0 / totalGoals) * 100.0) / 100.0;
    }

    public int getTotalGoals() {
        return totalGoals;
    }

    public int getCompletedGoals() {
        return completedGoals;
    }

    public int getPendingGoals() {
        return pendingGoals;
    }

    public double getProgressPercentage() {
        return progressPercentage;
    }
}
