package com.campusops;

import java.time.LocalDate;

public record ItemReport(
        String type,
        String title,
        String category,
        String location,
        LocalDate date,
        String description) {
}
