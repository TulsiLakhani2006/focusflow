
package com.focusflow.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.focusflow.dto.GoalProgressResponse;
import com.focusflow.dto.GoalRequest;
import com.focusflow.dto.GoalResponse;
import com.focusflow.dto.QuoteResponse;
import com.focusflow.dto.TipResponse;
import com.focusflow.entity.DailyGoal;
import com.focusflow.repository.DailyGoalRepository;
@Service
@Transactional
public class MotivationService {

    private final DailyGoalRepository goalRepository;

    public MotivationService(DailyGoalRepository goalRepository) {
        this.goalRepository = goalRepository;
    }

    // ---------------- QUOTES ----------------
    
    private record Quote(String text, String author) {}

    private final List<Quote> quotes = List.of(
        new Quote(
            "Great things are done by a series of small things brought together.",
            "Vincent van Gogh"
        ),
        new Quote(
            "Believe you can and you're halfway there.",
            "Theodore Roosevelt"
        ),
        new Quote(
            "The secret of getting ahead is getting started.",
            "Mark Twain"
        ),
        new Quote(
            "It always seems impossible until it's done.",
            "Nelson Mandela"
        ),
        new Quote(
            "Success is the sum of small efforts repeated day in and day out.",
            "Robert Collier"
        ),
        new Quote(
            "Your limitation—it’s only your imagination.",
            "Unknown"
        ),
        new Quote(
            "Do something today that your future self will thank you for.",
            "Sean Patrick Flanery"
        ),
        new Quote(
            "Dream big and dare to fail.",
            "Norman Vaughan"
        ),
        new Quote(
            "Great things never come from comfort zones.",
            "Unknown"
        ),
        new Quote(
            "Small progress is still progress.",
            "Unknown"
        )
    );
// Store the last displayed quote index for each user
private final Map<Long, Integer> lastQuoteIndex =
        new ConcurrentHashMap<>();
    private int dailyQuoteIndex() {
        return Math.floorMod(LocalDate.now().toEpochDay(), quotes.size());
    }

    public QuoteResponse getDailyQuote() {

    int index = dailyQuoteIndex();

    Quote quote = quotes.get(index);

    return new QuoteResponse(
        quote.text(),
        quote.author()
    );
}

    // public QuoteResponse refreshQuote() {

    //     int dailyIndex = dailyQuoteIndex();

    //     int randomIndex = ThreadLocalRandom.current()
    //             .nextInt(quotes.size() - 1);

    //     if (randomIndex >= dailyIndex) {
    //         randomIndex++;
    //     }

    //     Quote quote = quotes.get(randomIndex);

    //     return new QuoteResponse(
    //         quote.text(),
    //         quote.author()
    //     );
    // }

    // ---------------- PRODUCTIVITY TIPS ----------------
public QuoteResponse refreshQuote(Long userId) {

    int dailyIndex = dailyQuoteIndex();

    int previousIndex = lastQuoteIndex.getOrDefault(
            userId,
            dailyIndex
    );

    int newIndex;

    do {
        newIndex = ThreadLocalRandom.current()
                .nextInt(quotes.size());
    } while (
        newIndex == previousIndex ||
        newIndex == dailyIndex
    );

    lastQuoteIndex.put(userId, newIndex);

    Quote quote = quotes.get(newIndex);

    return new QuoteResponse(
            quote.text(),
            quote.author()
    );
}
    private final List<String> tips = List.of(
        "Start your day by completing your most important task.",
        "Avoid multitasking and focus on one thing at a time.",
        "Take short breaks between focus sessions.",
        "Keep your workspace organized.",
        "Follow the Pomodoro technique.",
        "Set realistic goals for each day.",
        "Turn off unnecessary notifications.",
        "Plan your next day before going to sleep.",
        "Break large tasks into smaller steps.",
        "Stay hydrated and take care of your health.",
        "Use a daily checklist to track your progress.",
        "Avoid procrastination by starting with just five minutes.",
        "Prioritize tasks based on importance.",
        "Keep your phone away while studying.",
        "Review your achievements at the end of each day."
    );

    public TipResponse getDailyTip() {

        int index = Math.floorMod(
            LocalDate.now().toEpochDay(),
            tips.size()
        );

        return new TipResponse(tips.get(index));
    }

    // ---------------- DAILY GOALS ----------------

    public List<GoalResponse> getGoals(Long userId) {

        List<DailyGoal> goals =
            goalRepository
                .findAllByUserIdAndGoalDateOrderByCreatedAtDesc(
                    userId,
                    LocalDate.now()
                );

        return goals.stream()
                .map(this::convertToResponse)
                .toList();
    }

    public GoalResponse addGoal(Long userId, GoalRequest request) {

        DailyGoal goal = new DailyGoal();

        goal.setUserId(userId);
        goal.setTitle(request.getTitle().trim());
        goal.setDescription(request.getDescription());
        goal.setGoalDate(LocalDate.now());
        goal.setCompleted(false);

        DailyGoal savedGoal = goalRepository.save(goal);

        return convertToResponse(savedGoal);
    }

    public GoalResponse updateGoal(
            Long userId, Long goalId, GoalRequest request) {

        DailyGoal goal = findUserGoal(userId, goalId);

        goal.setTitle(request.getTitle().trim());
        goal.setDescription(request.getDescription());

        DailyGoal updatedGoal = goalRepository.save(goal);

        return convertToResponse(updatedGoal);
    }

    public GoalResponse toggleGoal(Long userId, Long goalId) {

        DailyGoal goal = findUserGoal(userId, goalId);

        goal.setCompleted(!Boolean.TRUE.equals(goal.getCompleted()));

        DailyGoal updatedGoal = goalRepository.save(goal);

        return convertToResponse(updatedGoal);
    }

    public void deleteGoal(Long userId, Long goalId) {

        DailyGoal goal = findUserGoal(userId, goalId);

        goalRepository.delete(goal);
    }

    public GoalProgressResponse getProgress(Long userId) {

        List<DailyGoal> goals =
            goalRepository
                .findAllByUserIdAndGoalDateOrderByCreatedAtDesc(
                    userId,
                    LocalDate.now()
                );

        int total = goals.size();

        int completed = (int) goals.stream()
                .filter(goal ->
                    Boolean.TRUE.equals(goal.getCompleted()))
                .count();

        return new GoalProgressResponse(total, completed);
    }

    private DailyGoal findUserGoal(Long userId, Long goalId) {

        return goalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() ->
                    new RuntimeException("Goal not found")
                );
    }

    private GoalResponse convertToResponse(DailyGoal goal) {

        return new GoalResponse(
            goal.getId(),
            goal.getTitle(),
            goal.getDescription(),
            goal.getGoalDate(),
            goal.getCompleted(),
            goal.getCreatedAt()
        );
    }
}
