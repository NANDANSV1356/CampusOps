package com.campusops;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MatchEngineTest {

    private final ItemReport lost = new ItemReport(
            "lost", "Black wallet", "Wallet", "Library",
            LocalDate.of(2026, 12, 14),
            "Black leather wallet with college ID card");

    private final ItemReport found = new ItemReport(
            "found", "Black leather wallet", "Wallet", "Library",
            LocalDate.of(2026, 12, 14),
            "Found black wallet near library entrance with ID card");

    @Test
    void strongPairScoresAtLeast80() {
        assertTrue(MatchEngine.matchScore(lost, found) >= 80);
    }

    @Test
    void sameTypeNeverMatches() {
        ItemReport anotherLost = new ItemReport(
                "lost", "Black wallet", "Wallet", "Library",
                LocalDate.of(2026, 12, 14), "Black leather wallet");
        assertEquals(0, MatchEngine.matchScore(lost, anotherLost));
    }

    @Test
    void differentCategoryAndLocationScoreLow() {
        ItemReport keys = new ItemReport(
                "found", "Metal keys", "Keys", "Canteen",
                LocalDate.of(2026, 12, 14), "Bunch of keys");
        assertTrue(MatchEngine.matchScore(lost, keys) < 50);
    }

    @Test
    void nullInputScoresZero() {
        assertEquals(0, MatchEngine.matchScore(null, found));
        assertEquals(0, MatchEngine.matchScore(lost, null));
    }
}
