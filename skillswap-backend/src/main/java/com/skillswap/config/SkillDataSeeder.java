package com.skillswap.config;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import com.skillswap.entity.Skill;
import com.skillswap.repository.SkillRepository;

/**
 * Runs once at startup. If the skills table is empty it adds a starter list, so the
 * suggestions and category chips in the app are not empty on day one.
 * It never touches an existing table, so it is safe to leave in.
 */
@Component
@Order(1) // runs before the demo data seeder
public class SkillDataSeeder implements CommandLineRunner {

    private final SkillRepository skillRepository;

    public SkillDataSeeder(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }

    @Override
    public void run(String... args) {
        if (skillRepository.count() > 0) {
            return;
        }
        skillRepository.saveAll(List.of(
                new Skill("Python", "Programming"),
                new Skill("React", "Programming"),
                new Skill("Java", "Programming"),
                new Skill("SQL", "Programming"),
                new Skill("Data Analysis", "Programming"),
                new Skill("Guitar", "Music"),
                new Skill("Piano", "Music"),
                new Skill("UI/UX Design", "Design"),
                new Skill("Photoshop", "Design"),
                new Skill("Spanish", "Languages"),
                new Skill("French", "Languages"),
                new Skill("Public Speaking", "Communication"),
                new Skill("Video Editing", "Media"),
                new Skill("Calculus", "Academics")));
    }
}
