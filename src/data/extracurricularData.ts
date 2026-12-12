import { INTEREST_OPTIONS, type CareerEntry, type InterestId } from "./pathlightData";

export type OpportunityCategory =
  | "hackathon"
  | "research"
  | "competition"
  | "summer-program"
  | "fellowship-mentorship"
  | "volunteering-leadership"
  | "academic-enrichment";

export type OpportunityStatus = "Open" | "Upcoming" | "Rolling" | "Closed";

export type OpportunityCostTier =
  | "Free"
  | "Free / Financial Aid"
  | "Paid (Aid Available)"
  | "Paid";

export interface ExtracurricularOpportunity {
  id: string;
  name: string;
  organizer: string;
  category: OpportunityCategory;
  categoryLabel: string;
  subjects: string[];
  summary: string;
  eligibilitySummary: string;
  ageRange: string;
  minAge?: number;
  maxAge?: number;
  academicLevels: ("middle-school" | "high-school" | "undergraduate-gap")[];
  botswanaEligible: "yes" | "no" | "check-local";
  countryScope: string;
  locationFormat: "Online" | "In-person" | "Hybrid";
  locationDetail: string;
  status: OpportunityStatus;
  deadlineText: string;
  programDatesText: string;
  costTier: OpportunityCostTier;
  costDetails: string;
  whatYouGain: string;
  officialUrl: string;
  sourceCitation: string;
  lastVerified: string;
  matchingInterests: InterestId[];
  keywords: string[];
}

export const OPPORTUNITY_CATEGORY_LABELS: Record<OpportunityCategory, string> = {
  hackathon: "Hackathons & Innovation Challenges",
  research: "Research Competitions & Programmes",
  competition: "STEM Competitions & Olympiads",
  "summer-program": "Student Programmes, Summer Schools & Workshops",
  "fellowship-mentorship": "Internships, Mentorships & Fellowships",
  "volunteering-leadership": "Volunteering, Leadership & Community",
  "academic-enrichment": "Writing, Scholarships & Academic Enrichment",
};

export const EXTRACURRICULAR_OPPORTUNITIES: ExtracurricularOpportunity[] = [
  {
    id: "technovation-girls",
    name: "Technovation Girls",
    organizer: "Technovation",
    category: "hackathon",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.hackathon,
    subjects: ["Computer Science & AI", "Entrepreneurship & Innovation"],
    summary:
      "Global youth technology entrepreneurship challenge where teams identify a community problem and build a mobile or AI app solution with mentor support.",
    eligibilitySummary:
      "Ages 8–18 (Beginner 8–12, Junior 13–15, Senior 16–18). Girls Track open to girls, nonbinary, gender-fluid, and transgender youth; Co-ed track also offered. Open worldwide including Botswana.",
    ageRange: "8–18",
    minAge: 8,
    maxAge: 18,
    academicLevels: ["middle-school", "high-school"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Online",
    locationDetail: "Online global curriculum with local chapter events where available",
    status: "Open",
    deadlineText: "Season registration typically runs October – March (final submission in Spring)",
    programDatesText: "Annual season August – May",
    costTier: "Free",
    costDetails: "100% free to join and submit.",
    whatYouGain:
      "Build a working mobile/AI app, business plan, and pitch video; receive mentor feedback and compete for regional and global recognition.",
    officialUrl: "https://technovationchallenge.org/get-involved/students/",
    sourceCitation: "Technovation Girls Official Student Page",
    lastVerified: "2026-12-12",
    matchingInterests: ["making-things", "helping-people", "solving-puzzles"],
    keywords: ["app", "ai", "coding", "entrepreneurship", "team", "community", "hackathon"],
  },
  {
    id: "diamond-challenge",
    name: "Diamond Challenge",
    organizer: "University of Delaware · Horn Entrepreneurship",
    category: "hackathon",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.hackathon,
    subjects: ["Entrepreneurship & Innovation", "Social Impact & Business"],
    summary:
      "International high school entrepreneurship and innovation competition featuring Business Innovation and Social Innovation tracks.",
    eligibilitySummary:
      "High school students aged 14–18 worldwide (including Botswana) competing in teams of 2–4 with an adult advisor aged 21+.",
    ageRange: "14–18",
    minAge: 14,
    maxAge: 18,
    academicLevels: ["high-school"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Hybrid",
    locationDetail: "Online global qualifiers; Limitless World Summit in Delaware, USA (optional travel for finalists)",
    status: "Open",
    deadlineText: "Concept submission deadline: January 14, 2027 (5:00 PM EST)",
    programDatesText: "Submissions Sep 16, 2026 – Jan 14, 2027; Summit April 29–30, 2027",
    costTier: "Free",
    costDetails: "Free to enter. Finalist teams traveling in person cover their own travel and lodging.",
    whatYouGain:
      "Write a structured concept pitch, receive judge feedback, and compete for cash awards and venture funding.",
    officialUrl: "https://diamondchallenge.org/",
    sourceCitation: "University of Delaware Diamond Challenge",
    lastVerified: "2026-12-12",
    matchingInterests: ["making-things", "helping-people", "stories-and-art"],
    keywords: ["entrepreneurship", "innovation", "social impact", "business", "pitch", "startup"],
  },
  {
    id: "conrad-challenge",
    name: "Conrad Challenge",
    organizer: "Space Center Houston",
    category: "hackathon",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.hackathon,
    subjects: ["Engineering & Aerospace", "Science & Environment"],
    summary:
      "Multi-stage STEM and innovation competition challenging student teams to design commercially viable solutions in Aerospace, Cyber-Technology, Energy & Environment, or Health & Nutrition.",
    eligibilitySummary:
      "Students aged 13–18 globally (including Botswana) in teams of 2–5 with an adult coach aged 18+.",
    ageRange: "13–18",
    minAge: 13,
    maxAge: 18,
    academicLevels: ["high-school"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Hybrid",
    locationDetail: "Online Activation & Innovation rounds; Innovation Summit at Space Center Houston, USA",
    status: "Closed",
    deadlineText: "2026–27 Activation Stage closed late Oct 2026 (Phase 2 due Jan 7, 2027 for advancing teams; next cycle TBA)",
    programDatesText: "2026–27 Summit: April 21–24, 2027",
    costTier: "Paid (Aid Available)",
    costDetails: "Phase 1 Activation is free; Phase 2 Innovation Stage has a ~$499/team entry fee (fee waivers available); finalists fund summit travel.",
    whatYouGain:
      "Develop a Lean Canvas, scientific innovation brief, and patent/commercialization pitch judged by STEM professionals.",
    officialUrl: "https://conrad.spacecenter.org/",
    sourceCitation: "Space Center Houston · Conrad Challenge",
    lastVerified: "2026-12-12",
    matchingInterests: ["making-things", "how-things-work", "exploring-nature"],
    keywords: ["aerospace", "engineering", "health", "climate", "energy", "innovation", "space"],
  },
  {
    id: "nasa-space-apps",
    name: "NASA International Space Apps Challenge",
    organizer: "NASA & Global Space Agency Partners",
    category: "hackathon",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.hackathon,
    subjects: ["Space & Astrophysics", "Computer Science & AI", "Science & Environment"],
    summary:
      "Annual 48-hour global hackathon where participants use open NASA and partner space-agency datasets to tackle Earth and space challenges.",
    eligibilitySummary:
      "Open to all ages and skill levels worldwide (including Botswana). Participants under 18 require parent/guardian consent where applicable.",
    ageRange: "All ages (under 18 with guardian consent)",
    academicLevels: ["middle-school", "high-school", "undergraduate-gap"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Hybrid",
    locationDetail: "Global Universal Event online + local city hubs worldwide",
    status: "Closed",
    deadlineText: "2026 hackathon concluded Nov 14–15, 2026 (2027 registration typically opens late August; exact dates TBA)",
    programDatesText: "Annual 48-hour event (typically Oct/Nov; 2027 dates unannounced)",
    costTier: "Free",
    costDetails: "Completely free to participate.",
    whatYouGain:
      "Collaborate with peers globally on open satellite, climate, astrophysics, and software challenges using official NASA datasets.",
    officialUrl: "https://www.spaceappschallenge.org/",
    sourceCitation: "NASA Space Apps Challenge",
    lastVerified: "2026-12-12",
    matchingInterests: ["solving-puzzles", "how-things-work", "exploring-nature", "making-things"],
    keywords: ["nasa", "space", "astrophysics", "data", "hackathon", "satellites", "earth", "coding"],
  },
  {
    id: "mlh-hackathons",
    name: "Major League Hacking (MLH) Student Hackathons",
    organizer: "Major League Hacking",
    category: "hackathon",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.hackathon,
    subjects: ["Computer Science & AI", "Web & Software Development"],
    summary:
      "Official global student hackathon league hosting online and in-person weekend build events plus the MLH Fellowship for software engineering.",
    eligibilitySummary:
      "Open to student developers globally (including Botswana). Individual hackathons set minimum ages (often 13+ or 18+); MLH Fellowship targets university/advanced teen builders.",
    ageRange: "13+ (varies by event)",
    minAge: 13,
    academicLevels: ["high-school", "undergraduate-gap"],
    botswanaEligible: "yes",
    countryScope: "Global (filter by Digital / Online)",
    locationFormat: "Hybrid",
    locationDetail: "Digital online hackathons accessible anywhere + campus events globally",
    status: "Rolling",
    deadlineText: "Rolling weekend hackathons year-round; Fellowship cohorts open seasonally",
    programDatesText: "Year-round seasonal leagues (2026–2027 schedule active)",
    costTier: "Free",
    costDetails: "Hackathons are free; Fellowship is free and offers need-based stipends to accepted fellows.",
    whatYouGain:
      "Ship a working software or hardware prototype in 24–48 hours, attend workshops, and build a public project portfolio.",
    officialUrl: "https://www.mlh.com/",
    sourceCitation: "Major League Hacking Official League",
    lastVerified: "2026-12-12",
    matchingInterests: ["making-things", "solving-puzzles", "how-things-work"],
    keywords: ["hackathon", "software", "web development", "ai", "coding", "fellowship"],
  },
  {
    id: "yale-yyas",
    name: "Yale Young African Scholars (YYAS)",
    organizer: "Yale University",
    category: "summer-program",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["summer-program"],
    subjects: ["Leadership & Global Affairs", "STEM & College Readiness"],
    summary:
      "Intensive academic enrichment and university-guidance programme introducing African secondary students to global challenges, university applications, and leadership.",
    eligibilitySummary:
      "Ages 14–18 (by Jul 15, 2027), African citizens/residents attending secondary school in an African country including Botswana (Grade 10/11 or equivalent; Southern Hemisphere graduating Nov/Dec 2027–2028).",
    ageRange: "14–18",
    minAge: 14,
    maxAge: 18,
    academicLevels: ["high-school"],
    botswanaEligible: "yes",
    countryScope: "African countries (including Botswana)",
    locationFormat: "Hybrid",
    locationDetail: "Choice of Online College Prep Workshop OR Residential Summit in Rwanda",
    status: "Open",
    deadlineText: "Regular Decision deadline: January 20, 2027 (Early Action Oct 20, 2026 closed)",
    programDatesText: "Online: July 15–20, 2027 · Residential Summit (Rwanda): August 7–15, 2027",
    costTier: "Free",
    costDetails: "100% free tuition. Residential track covers housing and meals plus need-based travel grants.",
    whatYouGain:
      "Seminars with Yale mentors, peer collaboration across Africa, and structured guidance on international university admissions and financial aid.",
    officialUrl: "https://africanscholars.yale.edu/",
    sourceCitation: "Yale Young African Scholars Official Site",
    lastVerified: "2026-12-12",
    matchingInterests: ["helping-people", "stories-and-art", "solving-puzzles"],
    keywords: ["yale", "africa", "botswana", "leadership", "university", "summer program", "college prep"],
  },
  {
    id: "yale-yygs",
    name: "Yale Young Global Scholars (YYGS)",
    organizer: "Yale University",
    category: "summer-program",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["summer-program"],
    subjects: ["STEM & Innovation", "Politics, Law & Economics", "Arts & Humanities"],
    summary:
      "Two-week residential academic summer programme at Yale University offering sessions in Innovations in Science & Technology, Literature/Philosophy, Politics/Law/Economics, and Solving Global Challenges.",
    eligibilitySummary:
      "Ages 16–18 (high school sophomores/juniors, or international equivalent graduating May/Jun 2028 or Nov/Dec 2027–2028) from any country including Botswana.",
    ageRange: "16–18",
    minAge: 16,
    maxAge: 18,
    academicLevels: ["high-school"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "In-person",
    locationDetail: "Yale University campus, New Haven, Connecticut, USA",
    status: "Open",
    deadlineText: "Regular Decision deadline: January 6, 2027 (financial aid must be submitted with application)",
    programDatesText: "Summer 2027 (multiple two-week sessions June–August 2027)",
    costTier: "Paid (Aid Available)",
    costDetails: "Tuition is $7,500 USD (includes housing & meals; flights not included). Need-based financial aid up to 100% of tuition is open equally to international students.",
    whatYouGain:
      "Attend university-level lectures and seminars, complete a capstone team project, and collaborate with peers from 150+ countries.",
    officialUrl: "https://globalscholars.yale.edu/",
    sourceCitation: "Yale Young Global Scholars Official Site",
    lastVerified: "2026-12-12",
    matchingInterests: ["solving-puzzles", "how-things-work", "stories-and-art", "helping-people"],
    keywords: ["yale", "summer school", "stem", "global challenges", "research", "financial aid"],
  },
  {
    id: "girls-who-code",
    name: "Girls Who Code Programs",
    organizer: "Girls Who Code",
    category: "summer-program",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["summer-program"],
    subjects: ["Computer Science & AI", "Web & Software Development"],
    summary:
      "Free computer science clubs, 2-week Summer Immersion Program (live virtual), and self-paced Pathways covering AI, web development, data science, and cybersecurity.",
    eligibilitySummary:
      "Girls and non-binary students, no prior coding required. Clubs: Grades 3–12. Pathways & SIP: U.S. Grades 9–12 or international students aged 14–18 (check regional availability on portal).",
    ageRange: "8–18 (Pathways/SIP: 14–18)",
    minAge: 8,
    maxAge: 18,
    academicLevels: ["middle-school", "high-school"],
    botswanaEligible: "check-local",
    countryScope: "U.S. & International (check Pathways/Clubs regional availability)",
    locationFormat: "Online",
    locationDetail: "Live virtual or self-paced online tracks; school-based clubs",
    status: "Rolling",
    deadlineText: "Clubs enroll year-round; Summer/Fall/Spring Pathways & SIP deadlines announced seasonally",
    programDatesText: "School-year clubs + 2-week Summer Immersion / 6–7 week Pathways cohorts",
    costTier: "Free",
    costDetails: "100% free; equipment/need grants offered for qualifying Summer Immersion students.",
    whatYouGain:
      "Build real projects in HTML/CSS/JavaScript, Python, data science, and AI alongside a peer community and industry mentors.",
    officialUrl: "https://girlswhocode.com/programs",
    sourceCitation: "Girls Who Code Official Programs Page",
    lastVerified: "2026-12-12",
    matchingInterests: ["making-things", "solving-puzzles", "stories-and-art"],
    keywords: ["coding", "python", "web development", "ai", "cybersecurity", "summer program"],
  },
  {
    id: "mit-bwsi",
    name: "MIT Beaver Works Summer Institute (BWSI)",
    organizer: "MIT Lincoln Laboratory & MIT School of Engineering",
    category: "summer-program",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["summer-program"],
    subjects: ["Computer Science & AI", "Engineering & Robotics"],
    summary:
      "Rigorous four-week project-based STEM engineering institute covering autonomous vehicles, AI, quantum software, cybersecurity, and assistive technology.",
    eligibilitySummary:
      "U.S. restriction: Open only to rising high school seniors (currently Grade 10–11) who live and physically attend high school in the United States. (Not open to international residents outside the U.S.)",
    ageRange: "15–18 (Grades 10–11 in U.S.)",
    minAge: 15,
    maxAge: 18,
    academicLevels: ["high-school"],
    botswanaEligible: "no",
    countryScope: "United States residents/schools only",
    locationFormat: "Hybrid",
    locationDetail: "Online spring prerequisite courses + summer virtual or MIT Cambridge, MA campus",
    status: "Upcoming",
    deadlineText: "Online prerequisites open Feb 1, 2027; summer application due March 31, 2027",
    programDatesText: "Summer institute: July 5 – August 1, 2027",
    costTier: "Paid (Aid Available)",
    costDetails: "Online prereqs are free. Summer tuition is $3,000 USD, waived (100% free) for families with household income & assets under $200,000 (housing not provided).",
    whatYouGain:
      "Complete intensive MIT-designed hardware/software team engineering projects and earn course completion credentials.",
    officialUrl: "https://bwsi.mit.edu/",
    sourceCitation: "MIT Beaver Works Summer Institute",
    lastVerified: "2026-12-12",
    matchingInterests: ["how-things-work", "making-things", "solving-puzzles"],
    keywords: ["mit", "robotics", "ai", "quantum", "engineering", "summer school", "united states"],
  },
  {
    id: "nyas-junior-academy",
    name: "The Junior Academy (NYAS)",
    organizer: "The New York Academy of Sciences",
    category: "research",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.research,
    subjects: ["Science & Research", "Computer Science & AI", "Environment & Health"],
    summary:
      "Virtual STEM research and innovation challenge platform where international student teams collaborate with STEM mentors on 10-week real-world science challenges.",
    eligibilitySummary:
      "Students aged 13–17. Note: Check active semester terms, as recent cohorts accept students either globally or through designated regions/partner tracks.",
    ageRange: "13–17",
    minAge: 13,
    maxAge: 17,
    academicLevels: ["middle-school", "high-school"],
    botswanaEligible: "check-local",
    countryScope: "International (check current cycle regional partner roster)",
    locationFormat: "Online",
    locationDetail: "Virtual global collaboration on NYAS Launchpad",
    status: "Upcoming",
    deadlineText: "Spring/Fall cohort windows open periodically; check NYAS portal for upcoming 2027 dates",
    programDatesText: "10-week challenge terms (Spring and Fall)",
    costTier: "Free",
    costDetails: "Completely free for accepted students.",
    whatYouGain:
      "Conduct structured team research with STEM industry mentors and join the NYAS student research network.",
    officialUrl: "https://www.nyas.org/learning/school-community-programs/",
    sourceCitation: "New York Academy of Sciences School & Community Programs",
    lastVerified: "2026-12-12",
    matchingInterests: ["solving-puzzles", "exploring-nature", "helping-people"],
    keywords: ["research", "science", "mentorship", "stem", "online", "challenge"],
  },
  {
    id: "lumiere-research",
    name: "Lumiere Research Scholar Program",
    organizer: "Lumiere Education & Lumiere Research Inclusion Foundation",
    category: "research",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.research,
    subjects: ["Science & Research", "Computer Science & AI", "Humanities & Economics"],
    summary:
      "12-week online 1-on-1 independent research mentorship pairing high school students with PhD researchers to author a university-level research paper.",
    eligibilitySummary:
      "High school students worldwide (including Botswana). Selection based on academic curiosity and commitment; financial aid open globally via the Inclusion Foundation.",
    ageRange: "14–18",
    minAge: 14,
    maxAge: 18,
    academicLevels: ["high-school"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Online",
    locationDetail: "100% online remote 1-on-1 sessions",
    status: "Open",
    deadlineText: "Rolling cohorts: Winter Cohort II deadline late Dec 2026; Spring/Summer 2027 dates open",
    programDatesText: "12+ weeks across Winter, Spring, Summer, or Fall cohorts",
    costTier: "Paid (Aid Available)",
    costDetails: "Paid programme: Individual Research starts around $2,990–$3,390 USD (higher for extended/publication tracks). Need-based financial aid (up to full scholarships) available on main application.",
    whatYouGain:
      "Write an independent research paper with PhD mentorship and guidance on submitting to high-school or peer-reviewed journals.",
    officialUrl: "https://www.lumiere-education.com/",
    sourceCitation: "Lumiere Education Official Website",
    lastVerified: "2026-12-12",
    matchingInterests: ["solving-puzzles", "how-things-work", "stories-and-art"],
    keywords: ["research paper", "phd mentor", "astrophysics", "ai", "economics", "high school"],
  },
  {
    id: "mit-think",
    name: "MIT THINK Scholars Program",
    organizer: "Massachusetts Institute of Technology (MIT TechX)",
    category: "research",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.research,
    subjects: ["Science & Research", "Engineering & Technology"],
    summary:
      "Student-run science, research, and innovation programme offering funding and MIT undergraduate mentorship to high schoolers with original research proposals.",
    eligibilitySummary:
      "U.S. restriction: Full-time high school students (Grades 9–12) living and attending school in the United States. (Not open to applicants outside the U.S.)",
    ageRange: "14–18 (U.S. high school)",
    minAge: 14,
    maxAge: 18,
    academicLevels: ["high-school"],
    botswanaEligible: "no",
    countryScope: "United States residents only",
    locationFormat: "Hybrid",
    locationDetail: "Online proposal & mentorship + funded finalist visit to MIT in Cambridge, USA",
    status: "Open",
    deadlineText: "2026–27 Application deadline: January 1, 2027",
    programDatesText: "Finalists announced Feb 2027; project execution Spring–June 2027",
    costTier: "Free",
    costDetails: "Free to apply; selected finalists receive up to $1,000 in project funding and paid travel to MIT.",
    whatYouGain:
      "Turn an early-stage research proposal into a funded experiment or prototype guided by MIT student mentors.",
    officialUrl: "https://think.mit.edu/",
    sourceCitation: "MIT THINK Scholars Official Portal",
    lastVerified: "2026-12-12",
    matchingInterests: ["making-things", "solving-puzzles", "how-things-work"],
    keywords: ["mit", "research", "proposal", "funding", "science", "engineering", "united states"],
  },
  {
    id: "regeneron-isef",
    name: "Regeneron ISEF (via Affiliated National Fairs)",
    organizer: "Society for Science",
    category: "research",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.research,
    subjects: ["Science & Research", "Engineering & Environment", "Mathematics & Computing"],
    summary:
      "World's largest pre-college international STEM research fair; students conduct independent scientific or engineering projects and advance from affiliated regional/national fairs.",
    eligibilitySummary:
      "Grades 9–12 worldwide. Students cannot apply directly—must qualify through a Society for Science-affiliated local or national science fair (check Find-a-Fair for active Botswana affiliation).",
    ageRange: "14–18 (Grades 9–12)",
    minAge: 14,
    maxAge: 18,
    academicLevels: ["high-school"],
    botswanaEligible: "check-local",
    countryScope: "Global via affiliated national/regional science fairs",
    locationFormat: "In-person",
    locationDetail: "Local/national affiliated fair leading to annual ISEF Finals in the USA",
    status: "Upcoming",
    deadlineText: "Qualifying fair timelines depend on local affiliated fair schedule",
    programDatesText: "Annual May International Finals following local/national qualifiers",
    costTier: "Free",
    costDetails: "No direct Society for Science application fee; affiliated fair entry fees and travel support vary by local sponsor.",
    whatYouGain:
      "Design an independent research project, defend methodology to PhD judges, and compete for global scholarships and research awards.",
    officialUrl: "https://www.societyforscience.org/isef/",
    sourceCitation: "Society for Science · Regeneron ISEF",
    lastVerified: "2026-12-12",
    matchingInterests: ["solving-puzzles", "exploring-nature", "how-things-work", "making-things"],
    keywords: ["isef", "science fair", "research", "biology", "physics", "engineering", "olympiad"],
  },
  {
    id: "breakthrough-junior-challenge",
    name: "Breakthrough Junior Challenge",
    organizer: "Breakthrough Prize Foundation",
    category: "competition",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.competition,
    subjects: ["Physics & Astronomy", "Mathematics", "Life Sciences"],
    summary:
      "Annual global competition inviting students to create an original 2-minute video explaining a big concept in physics, life sciences, or mathematics.",
    eligibilitySummary:
      "Students aged 13–18 worldwide (including Botswana) who have not yet started an undergraduate degree.",
    ageRange: "13–18",
    minAge: 13,
    maxAge: 18,
    academicLevels: ["middle-school", "high-school"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Online",
    locationDetail: "Online video submission and peer review",
    status: "Upcoming",
    deadlineText: "2027 cycle dates TBA (typically opens April/May and closes June)",
    programDatesText: "Annual summer submission and autumn judging cycle",
    costTier: "Free",
    costDetails: "Free to enter. Grand prize winner receives a $250,000 college scholarship plus school science lab and teacher prizes.",
    whatYouGain:
      "Master complex physics, math, or biology concepts and strengthen scientific communication and visual storytelling skills.",
    officialUrl: "https://breakthroughjuniorchallenge.org/",
    sourceCitation: "Breakthrough Junior Challenge Official Site",
    lastVerified: "2026-12-12",
    matchingInterests: ["stories-and-art", "how-things-work", "solving-puzzles"],
    keywords: ["physics", "astrophysics", "math", "biology", "video", "science communication", "scholarship"],
  },
  {
    id: "imo-botswana-mab",
    name: "Botswana Maths Olympiad & IMO Pathway",
    organizer: "MAB Trust Botswana & International Mathematical Olympiad",
    category: "competition",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.competition,
    subjects: ["Mathematics", "Problem Solving"],
    summary:
      "Botswana's national primary, junior, and senior secondary mathematics olympiad pathway administered by MAB Trust, selecting national representatives for the International Mathematical Olympiad (IMO).",
    eligibilitySummary:
      "School students in Botswana (Primary, Junior Secondary, and Senior Secondary divisions); national team advances to global IMO (high school under age 20).",
    ageRange: "10–19",
    minAge: 10,
    maxAge: 19,
    academicLevels: ["middle-school", "high-school"],
    botswanaEligible: "yes",
    countryScope: "Botswana (leading to Global IMO)",
    locationFormat: "In-person",
    locationDetail: "Participating schools & test centers in Botswana; IMO international host city",
    status: "Upcoming",
    deadlineText: "Check MAB Trust Botswana directly for 2027 school registration & round dates",
    programDatesText: "Annual school-year national rounds leading to July IMO finals",
    costTier: "Free / Financial Aid",
    costDetails: "Verify nominal school registration details via MAB Trust; IMO national team participation is supported through national coordinators.",
    whatYouGain:
      "Build proof-based mathematical problem solving and compete at national and international olympiad level.",
    officialUrl: "https://mabtrust.co.bw/",
    sourceCitation: "MAB Trust Botswana & IMO Official Directory (imo-official.org)",
    lastVerified: "2026-12-12",
    matchingInterests: ["solving-puzzles", "how-things-work"],
    keywords: ["math", "maths", "olympiad", "botswana", "imo", "problem solving", "proofs"],
  },
  {
    id: "wro-robotics",
    name: "World Robot Olympiad (WRO)",
    organizer: "World Robot Olympiad Association",
    category: "competition",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.competition,
    subjects: ["Engineering & Robotics", "Computer Science & AI"],
    summary:
      "Global youth robotics competition where teams design, build, and program autonomous robots across RoboMission, Future Innovators, Future Engineers, and RoboSports challenges.",
    eligibilitySummary:
      "Youth aged 8–19 (elementary, junior, senior categories) via National Organizers. Check WRO member map for Botswana local coordinators and WRO Special Invitational Africa.",
    ageRange: "8–19",
    minAge: 8,
    maxAge: 19,
    academicLevels: ["middle-school", "high-school"],
    botswanaEligible: "check-local",
    countryScope: "Global (including WRO Africa Invitational 2027 in Bulawayo, Zimbabwe)",
    locationFormat: "In-person",
    locationDetail: "National/regional qualifiers + WRO Africa Invitational (Jun–Jul 2027, Zimbabwe) & 2027 Finals (India)",
    status: "Upcoming",
    deadlineText: "2027 season rules typically launch Jan 2027; local registration varies by National Organizer",
    programDatesText: "WRO Africa Invitational: June 30 – July 3, 2027; International Final: Autumn 2027",
    costTier: "Paid (Aid Available)",
    costDetails: "Requires robotics kit/team equipment and any local organizer/travel fees (often sponsored by schools or STEM clubs).",
    whatYouGain:
      "Gain hands-on robotics engineering, sensor integration, coding, and teamwork skills in international competition.",
    officialUrl: "https://wro-association.org/",
    sourceCitation: "World Robot Olympiad Association",
    lastVerified: "2026-12-12",
    matchingInterests: ["making-things", "how-things-work", "solving-puzzles"],
    keywords: ["robotics", "engineering", "coding", "africa", "botswana", "olympiad"],
  },
  {
    id: "bebras-challenge",
    name: "Bebras International Computational Thinking Challenge",
    organizer: "Bebras International Community",
    category: "competition",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.competition,
    subjects: ["Computer Science & AI", "Logic & Mathematics"],
    summary:
      "International informatics and computational thinking challenge featuring short, engaging logic and algorithmic puzzles requiring no prior programming experience.",
    eligibilitySummary:
      "School students aged ~8–18 worldwide. Run through national coordinators and participating schools—check the Bebras countries directory for Botswana or regional online access.",
    ageRange: "8–18",
    minAge: 8,
    maxAge: 18,
    academicLevels: ["middle-school", "high-school"],
    botswanaEligible: "check-local",
    countryScope: "60+ countries (check local coordinator directory)",
    locationFormat: "Online",
    locationDetail: "45-minute online school-proctored challenge",
    status: "Upcoming",
    deadlineText: "Annual challenge week typically takes place in November; verify country coordinator schedule",
    programDatesText: "Annual November challenge window",
    costTier: "Free",
    costDetails: "Free for students via participating schools and national organizers.",
    whatYouGain:
      "Practice algorithmic thinking, pattern decomposition, and computer science logic without needing coding prerequisites.",
    officialUrl: "https://www.bebras.org/",
    sourceCitation: "Bebras International Community",
    lastVerified: "2026-12-12",
    matchingInterests: ["solving-puzzles", "how-things-work"],
    keywords: ["logic", "informatics", "computer science", "puzzles", "coding", "olympiad"],
  },
  {
    id: "kaggle-competitions",
    name: "Kaggle Machine Learning & Data Science Competitions",
    organizer: "Kaggle (Google)",
    category: "competition",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS.competition,
    subjects: ["Computer Science & AI", "Data Science & Mathematics"],
    summary:
      "Open global platform for data science and AI competitions, free GPU notebooks, public science datasets (including astrophysics and climate), and beginner challenges.",
    eligibilitySummary:
      "Open globally including Botswana. Users under 18 should verify age/parental consent terms in Kaggle rules (prize eligibility may require 18+ or guardian sign-off depending on competition).",
    ageRange: "13+ (check individual competition age rules)",
    minAge: 13,
    academicLevels: ["high-school", "undergraduate-gap"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Online",
    locationDetail: "100% online with free browser Python/R notebooks",
    status: "Open",
    deadlineText: "Ongoing Getting Started tracks + continuous monthly/seasonal competitions",
    programDatesText: "Year-round",
    costTier: "Free",
    costDetails: "100% free computing notebooks, courses, and competition entry.",
    whatYouGain:
      "Build reproducible Python, statistics, and machine-learning notebooks using real scientific and industry datasets.",
    officialUrl: "https://www.kaggle.com/competitions",
    sourceCitation: "Kaggle Competitions Official Portal",
    lastVerified: "2026-12-12",
    matchingInterests: ["solving-puzzles", "how-things-work"],
    keywords: ["ai", "machine learning", "data science", "python", "statistics", "astrophysics", "online"],
  },
  {
    id: "african-leadership-academy",
    name: "African Leadership Academy (ALA) Diploma Programme",
    organizer: "African Leadership Academy",
    category: "fellowship-mentorship",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["fellowship-mentorship"],
    subjects: ["Leadership & Global Affairs", "Entrepreneurship & STEM"],
    summary:
      "Two-year residential pre-university diploma programme in Johannesburg uniting young African leaders for Entrepreneurial Leadership, African Studies, and Cambridge A-Level academics.",
    eligibilitySummary:
      "Citizens/residents of African countries (including Botswana) aged 15–18 (born on or after Sep 1, 2007 for Class of 2027 intake) who have completed at least Grade 10.",
    ageRange: "15–18",
    minAge: 15,
    maxAge: 18,
    academicLevels: ["high-school"],
    botswanaEligible: "yes",
    countryScope: "All African countries (including Botswana)",
    locationFormat: "In-person",
    locationDetail: "Residential campus in Johannesburg, South Africa",
    status: "Open",
    deadlineText: "Class of 2027 Regular Decision deadline: January 15, 2027",
    programDatesText: "Results April 2027; two-year residential programme begins August 2027",
    costTier: "Paid (Aid Available)",
    costDetails: "Full annual cost is ~$30,900 USD (all-inclusive). Approximately 97% of admitted students receive need-based financial aid or scholarships.",
    whatYouGain:
      "Gain Cambridge A-Level preparation, run real student social enterprises, and join a lifelong pan-African leadership and university-placement network.",
    officialUrl: "https://www.africanleadershipacademy.org/",
    sourceCitation: "African Leadership Academy Official Admissions",
    lastVerified: "2026-12-12",
    matchingInterests: ["helping-people", "making-things", "stories-and-art"],
    keywords: ["africa", "botswana", "leadership", "entrepreneurship", "diploma", "south africa", "financial aid"],
  },
  {
    id: "non-trivial-fellowship",
    name: "Non-Trivial Fellowship",
    organizer: "Non-Trivial",
    category: "fellowship-mentorship",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["fellowship-mentorship"],
    subjects: ["Science & Research", "Computer Science & AI", "Ethics & Global Policy"],
    summary:
      "Selective online research and project incubator helping ambitious young people design high-impact research or policy/technical projects with mentorship and funding.",
    eligibilitySummary:
      "Teenagers aged 14–20 globally (including Botswana) with strong analytical curiosity and written English fluency.",
    ageRange: "14–20",
    minAge: 14,
    maxAge: 20,
    academicLevels: ["high-school", "undergraduate-gap"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Online",
    locationDetail: "100% online cohort",
    status: "Upcoming",
    deadlineText: "Cohorts run periodically; check official portal for next 2027 application window",
    programDatesText: "Multi-week online research cohort",
    costTier: "Free",
    costDetails: "Free to participate; provides scholarships/stipends to fellows.",
    whatYouGain:
      "Produce an original research paper, policy proposal, or technical prototype with structured feedback and scholarship support.",
    officialUrl: "https://www.non-trivial.org/",
    sourceCitation: "Non-Trivial Official Website",
    lastVerified: "2026-12-12",
    matchingInterests: ["solving-puzzles", "helping-people", "how-things-work"],
    keywords: ["research", "ai", "fellowship", "scholarship", "online", "policy", "global"],
  },
  {
    id: "anzisha-fellowship",
    name: "Anzisha Fellowship (Anzisha Prize)",
    organizer: "African Leadership Academy & Mastercard Foundation",
    category: "fellowship-mentorship",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["fellowship-mentorship"],
    subjects: ["Entrepreneurship & Innovation", "Leadership & Social Impact"],
    summary:
      "Multi-year fellowship for very young African entrepreneurs who are actively running a business or community venture, offering stipends, coaching, and venture prizes.",
    eligibilitySummary:
      "African citizens aged 15–22 (including Botswana) who are founders/co-founders actively running an operational business or social enterprise (20+ hrs/week; ideas alone are not eligible).",
    ageRange: "15–22",
    minAge: 15,
    maxAge: 22,
    academicLevels: ["high-school", "undergraduate-gap"],
    botswanaEligible: "yes",
    countryScope: "African countries (including Botswana)",
    locationFormat: "Hybrid",
    locationDetail: "Remote coaching + pan-African fellowship summits",
    status: "Closed",
    deadlineText: "2027 cohort closed November 10, 2026 (next cycle typically opens September)",
    programDatesText: "2027 fellows announced May 2027",
    costTier: "Free",
    costDetails: "Free to apply; selected fellows receive cash stipends and compete for a $40,000 USD prize pool.",
    whatYouGain:
      "Receive business mentorship, milestone funding, and pan-African founder peer support.",
    officialUrl: "https://anzisha.org/",
    sourceCitation: "Anzisha Fellowship Official Portal",
    lastVerified: "2026-12-12",
    matchingInterests: ["making-things", "helping-people"],
    keywords: ["entrepreneurship", "africa", "botswana", "business", "fellowship", "startup"],
  },
  {
    id: "techgirls-exchange",
    name: "TechGirls International STEM Exchange",
    organizer: "U.S. Department of State & Legacy International",
    category: "fellowship-mentorship",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["fellowship-mentorship"],
    subjects: ["Computer Science & AI", "Engineering & Leadership"],
    summary:
      "Fully funded summer U.S. exchange and tech mentorship programme empowering young women in STEM through university tech camps and community follow-on projects.",
    eligibilitySummary:
      "Female citizens aged 15–17 from designated participating countries (e.g., Cameroon, Kenya, Nigeria, Rwanda, South Africa, Zambia in Sub-Saharan Africa). Note: Botswana is NOT currently on the eligible country roster.",
    ageRange: "15–17",
    minAge: 15,
    maxAge: 17,
    academicLevels: ["high-school"],
    botswanaEligible: "no",
    countryScope: "Select rotating countries (South Africa, Kenya, Nigeria, Zambia, etc.; Botswana not currently listed)",
    locationFormat: "In-person",
    locationDetail: "Virginia Tech & U.S. host cities",
    status: "Upcoming",
    deadlineText: "Cycles typically open Dec – Jan (check techgirlsglobal.org annually for rotating country roster)",
    programDatesText: "Summer U.S. exchange (~3–4 weeks) + 7-month community project",
    costTier: "Free",
    costDetails: "100% funded by the U.S. Department of State (visa, flights, housing, meals covered).",
    whatYouGain:
      "Complete intensive university coding/tech workshops and lead a local STEM community action project back home.",
    officialUrl: "https://techgirlsglobal.org/",
    sourceCitation: "TechGirls Official Country Eligibility & Program Site",
    lastVerified: "2026-12-12",
    matchingInterests: ["making-things", "helping-people", "how-things-work"],
    keywords: ["girls in stem", "coding", "exchange", "leadership", "south africa", "kenya", "nigeria"],
  },
  {
    id: "girl-up-leadership",
    name: "Girl Up Youth Leadership & Advocacy Clubs",
    organizer: "Girl Up (founded by UN Foundation)",
    category: "volunteering-leadership",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["volunteering-leadership"],
    subjects: ["Leadership & Advocacy", "Community Impact & STEM Equity"],
    summary:
      "Global youth-led movement offering free club registration, STEM for Social Good toolkits, leadership summits, and advocacy campaigns in schools and communities worldwide.",
    eligibilitySummary:
      "Youth and student leaders worldwide aged ~13–24 (including Botswana) who want to join or register a school/community club.",
    ageRange: "13–24",
    minAge: 13,
    maxAge: 24,
    academicLevels: ["middle-school", "high-school", "undergraduate-gap"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Hybrid",
    locationDetail: "Online global community + local school/community clubs",
    status: "Open",
    deadlineText: "Open year-round for club registration & online leadership resources",
    programDatesText: "Year-round + annual Leadership Summit",
    costTier: "Free",
    costDetails: "Free to join and register a club.",
    whatYouGain:
      "Lead local community service, public speaking, fundraising, and STEM-for-social-good workshops with global toolkits.",
    officialUrl: "https://girlup.org/",
    sourceCitation: "Girl Up Official Portal",
    lastVerified: "2026-12-12",
    matchingInterests: ["helping-people", "stories-and-art"],
    keywords: ["leadership", "volunteering", "advocacy", "clubs", "botswana", "community"],
  },
  {
    id: "unv-online-volunteering",
    name: "UN Volunteers (UNV) Online Volunteering",
    organizer: "United Nations Volunteers (UNV)",
    category: "volunteering-leadership",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["volunteering-leadership"],
    subjects: ["Community Impact", "Research, Translation, Design & Tech"],
    summary:
      "Official UN platform connecting volunteers remotely with UN agencies, governments, and nonprofits for assignments in research, data analysis, web design, writing, and teaching.",
    eligibilitySummary:
      "Open globally including Botswana. Standard UNV Online Volunteering accounts generally require applicants aged 18+ (older high school graduates / university students).",
    ageRange: "18+ (check individual assignment criteria)",
    minAge: 18,
    academicLevels: ["undergraduate-gap"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Online",
    locationDetail: "100% remote online assignments",
    status: "Open",
    deadlineText: "Rolling assignment deadlines posted daily on portal",
    programDatesText: "Flexible (typically 2–12 weeks per assignment)",
    costTier: "Free",
    costDetails: "Free to register and volunteer (unpaid volunteer service).",
    whatYouGain:
      "Contribute real writing, web, research, or mapping work to global sustainable-development projects and receive official UNV certificates.",
    officialUrl: "https://www.unv.org/",
    sourceCitation: "United Nations Volunteers Official Portal",
    lastVerified: "2026-12-12",
    matchingInterests: ["helping-people", "stories-and-art", "exploring-nature"],
    keywords: ["un", "volunteering", "online", "research", "design", "writing", "botswana"],
  },
  {
    id: "hack-club",
    name: "Hack Club Global Coding Community",
    organizer: "Hack Club (501(c)(3) Nonprofit)",
    category: "volunteering-leadership",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["volunteering-leadership"],
    subjects: ["Computer Science & AI", "Hardware & Maker Projects"],
    summary:
      "International nonprofit network of high school coding clubs and teen makers building open-source software, electronics/PCB hardware, and student-led hackathons.",
    eligibilitySummary:
      "Teenagers and high school students aged 13–18 worldwide (including Botswana) able to participate in English-language community channels.",
    ageRange: "13–18",
    minAge: 13,
    maxAge: 18,
    academicLevels: ["middle-school", "high-school"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Hybrid",
    locationDetail: "Online global Slack + student-led school clubs worldwide",
    status: "Open",
    deadlineText: "Open year-round to join or start a school Hack Club",
    programDatesText: "Year-round events, YSWS (‘You Ship, We Ship’) hardware grants & clubs",
    costTier: "Free",
    costDetails: "100% free; offers hardware & hackathon grants for eligible student projects.",
    whatYouGain:
      "Lead a coding club at your school, ship real web/hardware builds, and collaborate with teen builders worldwide.",
    officialUrl: "https://hackclub.com/",
    sourceCitation: "Hack Club Official Website",
    lastVerified: "2026-12-12",
    matchingInterests: ["making-things", "how-things-work", "solving-puzzles"],
    keywords: ["coding", "club", "hardware", "open source", "leadership", "web development", "botswana"],
  },
  {
    id: "john-locke-essay",
    name: "John Locke Institute Global Essay Prize",
    organizer: "John Locke Institute (Oxford & Princeton academics)",
    category: "academic-enrichment",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["academic-enrichment"],
    subjects: ["Philosophy, Politics & Economics", "Writing & Humanities"],
    summary:
      "International academic essay competition challenging students to write persuasive arguments across Philosophy, Politics, Economics, History, Psychology, Theology, and Law.",
    eligibilitySummary:
      "Students worldwide under 19 (Junior Prize under 15; Senior Prize 15–18), including Botswana.",
    ageRange: "Under 19 (Junior <15, Senior 15–18)",
    maxAge: 18,
    academicLevels: ["middle-school", "high-school"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Online",
    locationDetail: "Online essay submission (optional awards ceremony in London)",
    status: "Upcoming",
    deadlineText: "2027 cycle registration & prompts typically launch February 2027 (check portal)",
    programDatesText: "Typically February – May/June submission cycle",
    costTier: "Free / Financial Aid",
    costDetails: "Free for standard on-time submission (late-deadline extensions carry an administrative fee).",
    whatYouGain:
      "Develop university-style argumentative writing and critical reasoning; winners receive course scholarships ($1,000–$5,000+) and academic commendations.",
    officialUrl: "https://www.johnlockeinstitute.com/",
    sourceCitation: "John Locke Institute Official Website",
    lastVerified: "2026-12-12",
    matchingInterests: ["stories-and-art", "solving-puzzles"],
    keywords: ["essay", "debate", "writing", "economics", "law", "philosophy", "global"],
  },
  {
    id: "immerse-essay",
    name: "Immerse Education Essay Competition",
    organizer: "Immerse Education",
    category: "academic-enrichment",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["academic-enrichment"],
    subjects: ["Science, Medicine & Engineering", "Writing & Humanities"],
    summary:
      "Global academic essay competition awarding 100% full and partial scholarships toward university-style residential or online summer academic courses.",
    eligibilitySummary:
      "Students worldwide aged 13–18 (including Botswana).",
    ageRange: "13–18",
    minAge: 13,
    maxAge: 18,
    academicLevels: ["middle-school", "high-school"],
    botswanaEligible: "yes",
    countryScope: "Global (including Botswana)",
    locationFormat: "Online",
    locationDetail: "Online essay submission for Oxford/Cambridge/Sydney/Online summer courses",
    status: "Closed",
    deadlineText: "Last cycle closed Oct 25, 2026; next cycle typically opens August (exact 2027 dates TBA)",
    programDatesText: "Scholarships apply to subsequent summer academic courses",
    costTier: "Free / Financial Aid",
    costDetails: "Free to enter essay competition; non-scholarship summer tuition is paid (£3,000+), so target 100% awards if seeking full funding.",
    whatYouGain:
      "Practice discipline-specific academic essay writing across engineering, physics, AI, medicine, or humanities.",
    officialUrl: "https://www.immerse.education/",
    sourceCitation: "Immerse Education Official Website",
    lastVerified: "2026-12-12",
    matchingInterests: ["stories-and-art", "how-things-work"],
    keywords: ["essay", "writing", "scholarship", "summer school", "oxford", "cambridge"],
  },
  {
    id: "swe-scholarships",
    name: "Society of Women Engineers (SWE) Scholarships",
    organizer: "Society of Women Engineers",
    category: "academic-enrichment",
    categoryLabel: OPPORTUNITY_CATEGORY_LABELS["academic-enrichment"],
    subjects: ["Engineering & Technology", "Computer Science"],
    summary:
      "Single-portal scholarship application evaluating women in ABET-accredited (or select SWE Global Affiliate / India NBA-accredited) undergraduate and graduate engineering and computing degrees.",
    eligibilitySummary:
      "Women pursuing full-time engineering, engineering technology, or computing degrees at eligible accredited universities (min ~3.0/4.0 GPA). Open to non-members.",
    ageRange: "17+ (Incoming college, undergraduate & graduate)",
    minAge: 17,
    academicLevels: ["high-school", "undergraduate-gap"],
    botswanaEligible: "check-local",
    countryScope: "U.S. ABET-accredited programs & select Global Affiliates (incl. India)",
    locationFormat: "Online",
    locationDetail: "Online application portal for university degree funding",
    status: "Open",
    deadlineText: "Collegiate/Grad typically open Dec 1 – Feb 1; Incoming First-Year typically Mar – late Mar/May",
    programDatesText: "Annual tuition awards for the following academic year",
    costTier: "Free",
    costDetails: "Free to apply; awards range from $1,000 to $20,000+.",
    whatYouGain:
      "Gain multi-award scholarship consideration with one application plus access to a global engineering professional network.",
    officialUrl: "https://swe.org/apply-for-a-swe-scholarship/",
    sourceCitation: "Society of Women Engineers Official Scholarship Portal",
    lastVerified: "2026-12-12",
    matchingInterests: ["making-things", "how-things-work", "helping-people"],
    keywords: ["engineering", "computer science", "scholarship", "women in stem", "university"],
  },
];

export interface OpportunityRankingInput {
  selectedInterests: InterestId[];
  interestsText?: string;
  skillsText?: string;
  achievementsText?: string;
  profileText: string;
  careerMatches?: Pick<CareerEntry, "id" | "title" | "matchingInterests" | "interestKeywords" | "skillKeywords">[];
  selectedCountry: string;
  ageGroup: string;
  academicLevel: string;
  preferredFormat?: string;
}

export interface OpportunityEligibilityAssessment {
  badge: "Likely eligible" | "Check local eligibility" | "Not eligible" | "Confirm age & stage";
  tone: "positive" | "caution" | "ineligible" | "neutral";
  explanation: string;
}

export interface RecommendedOpportunity extends ExtracurricularOpportunity {
  matchScore: number;
  interestScore: number;
  isRecommendedMatch: boolean;
  isInterdisciplinary: boolean;
  whyRecommended: string;
  matchedInterestsList: string[];
  connectedCareers: string[];
  eligibilityAssessment: OpportunityEligibilityAssessment;
  matchReasons: string[];
}

interface DomainCluster {
  label: string;
  terms: string[];
}

const DOMAIN_CLUSTERS: DomainCluster[] = [
  {
    label: "Astrophysics & Space",
    terms: ["astrophysics", "astronomy", "space", "stars", "planets", "cosmology", "telescope", "aerospace", "nasa", "satellites"],
  },
  {
    label: "Physics & Mathematics",
    terms: ["physics", "math", "mathematics", "calculus", "statistics", "probability", "olympiad", "proofs", "simulation", "quantum"],
  },
  {
    label: "AI & Data Science",
    terms: ["ai", "artificial intelligence", "machine learning", "data science", "data", "analytics", "kaggle"],
  },
  {
    label: "Software, Web & CS",
    terms: ["coding", "programming", "python", "software", "web development", "web", "html", "css", "javascript", "app", "cybersecurity", "informatics", "computer science", "hackathon", "open source"],
  },
  {
    label: "Engineering & Robotics",
    terms: ["engineering", "robotics", "robot", "hardware", "electronics", "sensors", "machines", "prototyping", "maker"],
  },
  {
    label: "Biology & Health Sciences",
    terms: ["biology", "biomedical", "medicine", "medical", "health", "life sciences", "prosthetic", "neuroscience"],
  },
  {
    label: "Environment & Earth Science",
    terms: ["environment", "climate", "ecology", "conservation", "wildlife", "nature", "sustainability", "energy", "earth"],
  },
  {
    label: "Innovation & Entrepreneurship",
    terms: ["innovation", "entrepreneurship", "startup", "venture", "social impact", "business", "pitch"],
  },
  {
    label: "Research & Academic Writing",
    terms: ["research", "research paper", "science fair", "essay", "writing", "humanities", "economics", "policy", "law", "philosophy", "science communication"],
  },
  {
    label: "Leadership & Community",
    terms: ["leadership", "volunteering", "community", "advocacy", "teaching", "mentorship", "clubs"],
  },
];

function normalizeTokensText(value: string): string {
  return ` ${value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\bmaths\b/g, "math")
    .replace(/\bai development\b/g, "ai")
    .replace(/\bai orchestration\b/g, "ai")
    .trim()} `;
}

function containsWholeTerm(normalizedText: string, term: string): boolean {
  const cleanTerm = term
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\bmaths\b/g, "math")
    .trim();
  return cleanTerm.length > 0 && normalizedText.includes(` ${cleanTerm} `);
}

function extractClusters(normalizedText: string): DomainCluster[] {
  return DOMAIN_CLUSTERS.filter((cluster) =>
    cluster.terms.some((term) => containsWholeTerm(normalizedText, term))
  );
}

export function rankOpportunitiesForUser(
  opportunities: ExtracurricularOpportunity[],
  user: OpportunityRankingInput
): RecommendedOpportunity[] {
  const interestLabelMap = new Map(INTEREST_OPTIONS.map((i) => [i.id, i.label]));
  const primaryUserText = normalizeTokensText(
    [user.interestsText ?? "", user.skillsText ?? "", user.profileText].join(" ")
  );
  const secondaryAchievementsText = normalizeTokensText(user.achievementsText ?? "");
  const careerKeywordsText = normalizeTokensText(
    (user.careerMatches ?? [])
      .map((c) => `${c.title} ${c.interestKeywords.join(" ")} ${c.skillKeywords.join(" ")}`)
      .join(" ")
  );

  const userPrimaryClusters = extractClusters(`${primaryUserText} ${careerKeywordsText}`);
  const hasAnyInterestInput =
    user.selectedInterests.length > 0 ||
    primaryUserText.trim().length > 0 ||
    secondaryAchievementsText.trim().length > 0 ||
    (user.careerMatches?.length ?? 0) > 0;

  const countryLower = user.selectedCountry.trim().toLowerCase();
  const isBotswana = countryLower.includes("botswana");
  const isUS = countryLower === "united states" || countryLower === "usa" || countryLower === "us";
  const preferredFormatLower = (user.preferredFormat ?? "").trim().toLowerCase();
  const numericAge = user.ageGroup ? Number(user.ageGroup) : NaN;

  return opportunities
    .map((opp): RecommendedOpportunity => {
      const oppSurface = normalizeTokensText(
        `${opp.name} ${opp.subjects.join(" ")} ${opp.keywords.join(" ")} ${opp.summary}`
      );
      const oppClusters = extractClusters(oppSurface);

      // 1. Direct written subject/keyword matches (from Interests & Skills first, light weight for achievements)
      const directKeywordHits: string[] = [];
      for (const kw of opp.keywords) {
        if (containsWholeTerm(primaryUserText, kw)) {
          directKeywordHits.push(kw);
        }
      }
      const achievementKeywordHits: string[] = [];
      if (secondaryAchievementsText.trim()) {
        for (const kw of opp.keywords) {
          if (containsWholeTerm(secondaryAchievementsText, kw) && !directKeywordHits.includes(kw)) {
            achievementKeywordHits.push(kw);
          }
        }
      }

      // 2. Domain / STEM subject overlaps (including interdisciplinary connections)
      const matchedDomains = oppClusters.filter((oc) =>
        userPrimaryClusters.some((uc) => uc.label === oc.label)
      );

      // 3. Explore Interests quick-prompt overlap
      const quickInterestHits = opp.matchingInterests
        .filter((id) => user.selectedInterests.includes(id))
        .map((id) => interestLabelMap.get(id) ?? id);

      // 4. Connected Pathlight Careers (linking Exploration -> Careers -> Opportunities)
      const connectedCareers: string[] = [];
      for (const career of user.careerMatches ?? []) {
        const careerSurface = normalizeTokensText(
          `${career.title} ${career.interestKeywords.join(" ")} ${career.skillKeywords.join(" ")}`
        );
        const careerClusters = extractClusters(careerSurface);
        const sharesDomain = oppClusters.some((oc) =>
          careerClusters.some((cc) => cc.label === oc.label)
        );
        const sharesKeyword = opp.keywords.some((kw) => containsWholeTerm(careerSurface, kw));
        if (sharesDomain || sharesKeyword) {
          connectedCareers.push(career.title);
        }
      }

      // Compute strict interest-alignment score (kept strictly separate from logistics)
      const domainPoints = matchedDomains.length * 5;
      const directKeywordPoints = Math.min(directKeywordHits.length, 4) * 4;
      const quickPromptPoints = quickInterestHits.length > 0 ? 3 + (quickInterestHits.length - 1) * 2 : 0;
      const careerBridgePoints = Math.min(connectedCareers.length, 2) * 3;
      const achievementPoints = Math.min(achievementKeywordHits.length, 2);

      const interestScore =
        domainPoints +
        directKeywordPoints +
        quickPromptPoints +
        careerBridgePoints +
        achievementPoints;

      const isInterdisciplinary =
        matchedDomains.length >= 2 ||
        (matchedDomains.length >= 1 && quickInterestHits.length >= 1 && opp.subjects.length >= 2);

      // 5. Evaluate verified eligibility for this user
      let eligibilityAssessment: OpportunityEligibilityAssessment;
      let eligibilityScoreDelta = 0;

      const countryRestrictedForUser =
        (isBotswana && opp.botswanaEligible === "no") ||
        (Boolean(countryLower) &&
          !isUS &&
          opp.countryScope.toLowerCase().includes("united states") &&
          opp.countryScope.toLowerCase().includes("only"));

      const ageMismatch =
        !Number.isNaN(numericAge) &&
        ((opp.minAge !== undefined && numericAge < opp.minAge) ||
          (opp.maxAge !== undefined && numericAge > opp.maxAge));

      const stageMismatch =
        Boolean(user.academicLevel) &&
        !opp.academicLevels.includes(user.academicLevel as never);

      if (countryRestrictedForUser) {
        eligibilityAssessment = {
          badge: "Not eligible",
          tone: "ineligible",
          explanation: isBotswana
            ? `Current verified country rules exclude Botswana (${opp.countryScope}).`
            : `Restricted to ${opp.countryScope}.`,
        };
        eligibilityScoreDelta -= 25;
      } else if (ageMismatch) {
        eligibilityAssessment = {
          badge: "Not eligible",
          tone: "ineligible",
          explanation: `Requires ages ${opp.ageRange} based on verified eligibility criteria.`,
        };
        eligibilityScoreDelta -= 20;
      } else if (stageMismatch) {
        eligibilityAssessment = {
          badge: "Not eligible",
          tone: "ineligible",
          explanation: `Targeted at ${opp.academicLevels.map((l) => l.replace(/-/g, " ")).join(" / ")} students.`,
        };
        eligibilityScoreDelta -= 15;
      } else if (isBotswana && opp.botswanaEligible === "check-local") {
        eligibilityAssessment = {
          badge: "Check local eligibility",
          tone: "caution",
          explanation: `Confirm whether a participating school or local affiliate in Botswana is active for this cycle (Ages ${opp.ageRange}).`,
        };
        eligibilityScoreDelta += 1;
      } else if (isBotswana || user.academicLevel || !Number.isNaN(numericAge)) {
        const parts = [`Ages ${opp.ageRange}`];
        if (isBotswana && opp.botswanaEligible === "yes") parts.push("open to Botswana");
        if (user.academicLevel) parts.push("fits your study stage");
        eligibilityAssessment = {
          badge: "Likely eligible",
          tone: "positive",
          explanation: `Meets your known profile rules (${parts.join(", ")}; ${opp.locationFormat}). Verify cycle dates before applying.`,
        };
        eligibilityScoreDelta += isBotswana && opp.botswanaEligible === "yes" ? 5 : 3;
      } else {
        eligibilityAssessment = {
          badge: "Confirm age & stage",
          tone: "neutral",
          explanation: `Verified criteria: ages ${opp.ageRange}, ${opp.countryScope}. Select your age band or country above to auto-check fit.`,
        };
      }

      // 6. Participation format & status alignment
      let logisticalScore = eligibilityScoreDelta;
      if (preferredFormatLower) {
        const oppFmt = opp.locationFormat.toLowerCase();
        if (oppFmt === preferredFormatLower || (preferredFormatLower === "online" && oppFmt === "hybrid")) {
          logisticalScore += 3;
        }
      }
      if (isUS && opp.countryScope.toLowerCase().includes("united states")) {
        logisticalScore += 3;
      } else if (countryLower && !isBotswana && opp.botswanaEligible === "yes") {
        logisticalScore += 1;
      }

      if (opp.status === "Open") logisticalScore += 2;
      else if (opp.status === "Rolling") logisticalScore += 2;
      else if (opp.status === "Upcoming") logisticalScore += 1;
      else if (opp.status === "Closed") logisticalScore -= 2;

      const hasSpecificDomainSignal = userPrimaryClusters.length > 0;
      const hasSubstantiveMatch =
        matchedDomains.length > 0 ||
        directKeywordHits.length > 0 ||
        connectedCareers.length > 0;

      const isRecommendedMatch =
        hasAnyInterestInput &&
        interestScore >= 3 &&
        eligibilityAssessment.tone !== "ineligible" &&
        (!hasSpecificDomainSignal || hasSubstantiveMatch);

      // 7. Build explicit 4-point reasoning fields
      const matchedInterestsList = [
        ...matchedDomains.map((d) => d.label),
        ...directKeywordHits.map((k) => k.charAt(0).toUpperCase() + k.slice(1)),
        ...quickInterestHits,
      ].filter((item, idx, arr) => arr.indexOf(item) === idx).slice(0, 5);

      let whyRecommended: string;
      if (matchedDomains.length > 0 && connectedCareers.length > 0) {
        whyRecommended = `Directly connects ${matchedDomains.map((d) => d.label).slice(0, 2).join(" and ")} with your ${connectedCareers[0]} pathway${isInterdisciplinary ? " through an interdisciplinary format" : ""}.`;
      } else if (matchedDomains.length > 0) {
        whyRecommended = `Directly matches your interest in ${matchedDomains.map((d) => d.label).slice(0, 2).join(" & ")}${opp.botswanaEligible === "yes" && isBotswana ? " and is accessible from Botswana" : ""}.`;
      } else if (connectedCareers.length > 0) {
        whyRecommended = `Builds relevant experience toward your ${connectedCareers[0]} career match (${opp.subjects[0] ?? opp.categoryLabel}).`;
      } else if (quickInterestHits.length > 0 && isRecommendedMatch) {
        whyRecommended = `Aligns with your Explore interest in ${quickInterestHits.slice(0, 2).join(" & ")} through ${opp.categoryLabel.toLowerCase()}.`;
      } else if (achievementKeywordHits.length > 0 && isRecommendedMatch) {
        whyRecommended = `Builds on things you have tried (${achievementKeywordHits.slice(0, 2).join(", ")}).`;
      } else {
        whyRecommended = `Outside your current selected interests — shown only in full directory browse mode.`;
      }

      const matchReasons: string[] = [];
      if (matchedDomains.length > 0) {
        matchReasons.push(matchedDomains.slice(0, 2).map((d) => d.label).join(" + "));
      } else if (quickInterestHits.length > 0) {
        matchReasons.push(quickInterestHits.slice(0, 2).join(", "));
      }
      if (connectedCareers.length > 0) {
        matchReasons.push(`Career link: ${connectedCareers[0]}`);
      }
      if (isBotswana && opp.botswanaEligible === "yes") {
        matchReasons.push("Open in Botswana");
      }

      return {
        ...opp,
        matchScore: interestScore + logisticalScore,
        interestScore,
        isRecommendedMatch,
        isInterdisciplinary,
        whyRecommended,
        matchedInterestsList,
        connectedCareers: [...new Set(connectedCareers)].slice(0, 3),
        eligibilityAssessment,
        matchReasons: matchReasons.slice(0, 3),
      };
    })
    .sort((a, b) => {
      // Strictly keep recommended eligible matches above non-matching / ineligible ones
      if (a.isRecommendedMatch !== b.isRecommendedMatch) {
        return a.isRecommendedMatch ? -1 : 1;
      }
      if (b.interestScore !== a.interestScore) {
        return b.interestScore - a.interestScore;
      }
      return b.matchScore - a.matchScore || a.name.localeCompare(b.name);
    });
}
