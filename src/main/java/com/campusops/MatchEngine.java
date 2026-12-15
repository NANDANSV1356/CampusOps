package com.campusops;

import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/**
 * Scores how likely a lost report and a found report describe the same item.
 * Category 40 + location 25 + date proximity 15 + keyword overlap 20 = 100.
 * The browser uses the same rules in app-logic.js.
 */
public final class MatchEngine {

    private MatchEngine() {
    }

    public static int matchScore(ItemReport lost, ItemReport found) {
        if (lost == null || found == null || lost.type().equalsIgnoreCase(found.type())) {
            return 0;
        }
        int score = 0;
        if (normalize(lost.category()).equals(normalize(found.category()))) {
            score += 40;
        }
        if (normalize(lost.location()).equals(normalize(found.location()))) {
            score += 25;
        }
        score += dateScore(lost, found);
        score += keywordScore(lost, found);
        return Math.min(score, 100);
    }

    private static int dateScore(ItemReport lost, ItemReport found) {
        if (lost.date() == null || found.date() == null) {
            return 0;
        }
        long days = Math.abs(ChronoUnit.DAYS.between(lost.date(), found.date()));
        if (days <= 1) {
            return 15;
        }
        if (days <= 3) {
            return 10;
        }
        if (days <= 7) {
            return 5;
        }
        return 0;
    }

    private static int keywordScore(ItemReport lost, ItemReport found) {
        Set<String> lostWords = tokens(lost.title() + " " + lost.description());
        Set<String> foundWords = tokens(found.title() + " " + found.description());
        if (lostWords.isEmpty() || foundWords.isEmpty()) {
            return 0;
        }
        Set<String> common = new HashSet<>(lostWords);
        common.retainAll(foundWords);
        return (int) Math.round((double) common.size() / Math.max(lostWords.size(), foundWords.size()) * 20);
    }

    private static Set<String> tokens(String text) {
        Set<String> result = new HashSet<>();
        for (String token : normalize(text).split("[^a-z0-9]+")) {
            if (token.length() > 2) {
                result.add(token);
            }
        }
        return result;
    }

    private static String normalize(String text) {
        return text == null ? "" : text.toLowerCase(Locale.ROOT).trim().replaceAll("\\s+", " ");
    }
}
