package com.campusops;

import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Browser test for Experiment 6. Excluded from the default Maven test run.
 * Start the portal first, then run:
 * mvn test -Dgroups=selenium -Dselenium.excludedGroups=disabled
 */
@Tag("selenium")
class CampusOpsSeleniumTest {

    @Test
    void portalLoadsAndSearchWorks() {
        String baseUrl = System.getProperty("campusops.baseUrl", "http://localhost:8080");
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--headless=new", "--no-sandbox", "--disable-dev-shm-usage");
        WebDriver driver = new ChromeDriver(options);
        try {
            driver.get(baseUrl);
            assertTrue(driver.getTitle().contains("CampusOps"));
            driver.findElement(By.id("searchInput")).sendKeys("wallet");
            String results = driver.findElement(By.id("itemsGrid")).getText().toLowerCase();
            assertTrue(results.contains("wallet"));
        } finally {
            driver.quit();
        }
    }
}
