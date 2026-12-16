package com.skillswap.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.skillswap.entity.ExchangeRequest;
import com.skillswap.entity.Review;
import com.skillswap.entity.Skill;
import com.skillswap.entity.SkillLevel;
import com.skillswap.entity.SkillType;
import com.skillswap.entity.SwapStatus;
import com.skillswap.entity.User;
import com.skillswap.entity.UserSkill;
import com.skillswap.repository.ExchangeRequestRepository;
import com.skillswap.repository.ReviewRepository;
import com.skillswap.repository.SkillRepository;
import com.skillswap.repository.UserRepository;
import com.skillswap.repository.UserSkillRepository;

/**
 * OPTIONAL demo data so the app looks alive in a presentation.
 * It only runs when the environment variable SEED_DEMO_DATA=true, and only once
 * (it skips itself if the demo students already exist). All demo accounts use the
 * password "Demo@12345" and emails like priya.verma@demo.edu.
 */
@Component
@Order(2) // after SkillDataSeeder
public class DemoDataSeeder implements CommandLineRunner {

    private static final String DEMO_PASSWORD = "Demo@12345";
    private static final String MARKER_EMAIL = "priya.verma@demo.edu";
    private static final String UNIVERSITY_A = "Greenfield Institute of Technology";
    private static final String UNIVERSITY_B = "Lakeside University";
    private static final String UNIVERSITY_C = "Northbridge University";

    private final boolean enabled;
    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final UserSkillRepository userSkillRepository;
    private final ExchangeRequestRepository swapRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoDataSeeder(@Value("${app.seed-demo-data:false}") boolean enabled,
                          UserRepository userRepository,
                          SkillRepository skillRepository,
                          UserSkillRepository userSkillRepository,
                          ExchangeRequestRepository swapRepository,
                          ReviewRepository reviewRepository,
                          PasswordEncoder passwordEncoder) {
        this.enabled = enabled;
        this.userRepository = userRepository;
        this.skillRepository = skillRepository;
        this.userSkillRepository = userSkillRepository;
        this.swapRepository = swapRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled || userRepository.existsByEmail(MARKER_EMAIL)) {
            return;
        }

        String hash = passwordEncoder.encode(DEMO_PASSWORD);

        User priya = user("Priya Verma", MARKER_EMAIL, UNIVERSITY_A, "B.Tech Computer Science", 3,
                "Backend enthusiast who loves explaining Python to beginners. Looking to finally learn guitar and get comfortable on stage.", hash);
        User rohan = user("Rohan Mehta", "rohan.mehta@demo.edu", UNIVERSITY_B, "B.Des Interaction Design", 2,
                "Designer who sketches interfaces on every napkin. Happy to trade design feedback for help with front-end code.", hash);
        User sara = user("Sara Khan", "sara.khan@demo.edu", UNIVERSITY_C, "BA English Literature", 3,
                "Debate club captain and language nerd. I can help with French, Spanish and confident public speaking.", hash);
        User karan = user("Karan Singh", "karan.singh@demo.edu", UNIVERSITY_A, "B.Tech Information Technology", 4,
                "Final-year student preparing for placements. Strong with Java and databases, and I want to learn piano before graduation.", hash);
        User ananya = user("Ananya Iyer", "ananya.iyer@demo.edu", UNIVERSITY_B, "BA Music", 3,
                "Guitarist and pianist. I teach by playing songs you actually like. Curious about coding and data.", hash);
        User dev = user("Dev Patel", "dev.patel@demo.edu", UNIVERSITY_C, "BBA Marketing", 2,
                "I edit videos for the campus media club. Want to pick up Python for marketing analytics and some Spanish for travel.", hash);
        User meera = user("Meera Nair", "meera.nair@demo.edu", UNIVERSITY_A, "BSc Mathematics", 3,
                "Maths tutor who makes calculus feel less scary. Interested in learning web development and guitar.", hash);
        User arjun = user("Arjun Rao", "arjun.rao@demo.edu", UNIVERSITY_B, "B.Tech Electronics", 1,
                "First-year student building small web projects. Keen to learn Java and basic photo editing.", hash);

        offers(priya, "Python", "Programming", SkillLevel.ADVANCED);
        offers(priya, "Data Analysis", "Programming", SkillLevel.INTERMEDIATE);
        wants(priya, "Guitar", "Music");
        wants(priya, "Public Speaking", "Communication");

        offers(rohan, "UI/UX Design", "Design", SkillLevel.ADVANCED);
        offers(rohan, "Photoshop", "Design", SkillLevel.INTERMEDIATE);
        wants(rohan, "React", "Programming");
        wants(rohan, "Python", "Programming");

        offers(sara, "French", "Languages", SkillLevel.ADVANCED);
        offers(sara, "Spanish", "Languages", SkillLevel.INTERMEDIATE);
        offers(sara, "Public Speaking", "Communication", SkillLevel.ADVANCED);
        wants(sara, "Video Editing", "Media");
        wants(sara, "UI/UX Design", "Design");

        offers(karan, "Java", "Programming", SkillLevel.ADVANCED);
        offers(karan, "SQL", "Programming", SkillLevel.ADVANCED);
        wants(karan, "Piano", "Music");
        wants(karan, "French", "Languages");

        offers(ananya, "Guitar", "Music", SkillLevel.ADVANCED);
        offers(ananya, "Piano", "Music", SkillLevel.INTERMEDIATE);
        wants(ananya, "Python", "Programming");
        wants(ananya, "SQL", "Programming");

        offers(dev, "Video Editing", "Media", SkillLevel.INTERMEDIATE);
        offers(dev, "Photoshop", "Design", SkillLevel.INTERMEDIATE);
        wants(dev, "Python", "Programming");
        wants(dev, "Spanish", "Languages");

        offers(meera, "Calculus", "Academics", SkillLevel.ADVANCED);
        offers(meera, "Data Analysis", "Programming", SkillLevel.INTERMEDIATE);
        wants(meera, "React", "Programming");
        wants(meera, "Guitar", "Music");

        offers(arjun, "React", "Programming", SkillLevel.INTERMEDIATE);
        offers(arjun, "SQL", "Programming", SkillLevel.BEGINNER);
        wants(arjun, "Java", "Programming");
        wants(arjun, "Photoshop", "Design");

        // Finished swaps, each with reviews in both directions
        ExchangeRequest guitarForPython = swap(ananya, priya, "Guitar", "Python", SwapStatus.COMPLETED,
                "Hi Priya! I can teach you guitar basics in exchange for Python fundamentals.");
        review(guitarForPython, ananya, priya, 5, "Priya explained loops and functions really clearly.");
        review(guitarForPython, priya, ananya, 5, "Patient teacher, I played my first song in two sessions.");

        ExchangeRequest designForReact = swap(rohan, arjun, "UI/UX Design", "React", SwapStatus.COMPLETED,
                "I would love to learn React. In return I can review your designs.");
        review(designForReact, rohan, arjun, 4, "Good at breaking React down into small steps.");
        review(designForReact, arjun, rohan, 5, "Rohan gave great feedback on my layouts.");

        ExchangeRequest speakingForVideo = swap(sara, dev, "Public Speaking", "Video Editing", SwapStatus.COMPLETED,
                "I can coach your presentation skills if you teach me video editing.");
        review(speakingForVideo, sara, dev, 5, "Dev made editing feel easy.");
        review(speakingForVideo, dev, sara, 4, "Practical tips I used in my next presentation.");

        ExchangeRequest calculusForReact = swap(meera, arjun, "Calculus", "React", SwapStatus.COMPLETED,
                "Calculus revision for a React walkthrough?");
        review(calculusForReact, meera, arjun, 4, "Clear, friendly, and patient.");

        // Open requests so the Requests page has something to show
        swap(dev, priya, "Video Editing", "Python", SwapStatus.PENDING,
                "I can edit videos for your projects if you teach me Python basics.");
        swap(karan, sara, "Java", "French", SwapStatus.PENDING,
                "Java tutoring for French lessons? I am free on weekends.");
        swap(rohan, ananya, "Photoshop", "Guitar", SwapStatus.ACCEPTED,
                "Photoshop help in return for guitar lessons?");
    }

    // ---------- small helpers ----------

    private User user(String name, String email, String university, String major, int year, String bio, String hash) {
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setUniversity(university);
        user.setMajor(major);
        user.setYear(year);
        user.setBio(bio);
        user.setPasswordHash(hash);
        return userRepository.save(user);
    }

    private Skill skill(String name, String category) {
        return skillRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> skillRepository.save(new Skill(name, category)));
    }

    private void offers(User user, String skillName, String category, SkillLevel level) {
        userSkillRepository.save(new UserSkill(user, skill(skillName, category), SkillType.OFFERED, level));
    }

    private void wants(User user, String skillName, String category) {
        userSkillRepository.save(new UserSkill(user, skill(skillName, category), SkillType.WANTED, SkillLevel.BEGINNER));
    }

    private ExchangeRequest swap(User requester, User receiver, String offeredSkill, String requestedSkill,
                                 SwapStatus status, String message) {
        ExchangeRequest request = new ExchangeRequest(requester, receiver,
                skill(offeredSkill, "Other"), skill(requestedSkill, "Other"), message);
        request.setStatus(status);
        return swapRepository.save(request);
    }

    private void review(ExchangeRequest swap, User reviewer, User reviewee, int rating, String comment) {
        reviewRepository.save(new Review(swap, reviewer, reviewee, rating, comment));
    }
}
