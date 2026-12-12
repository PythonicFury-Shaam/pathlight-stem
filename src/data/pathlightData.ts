export type InterestId =
  | "making-things"
  | "solving-puzzles"
  | "helping-people"
  | "exploring-nature"
  | "stories-and-art"
  | "how-things-work";

export interface InterestOption {
  id: InterestId;
  label: string;
  cue: string;
}

export interface CareerEntry {
  id: string;
  title: string;
  involves: string;
  skills: string[];
  nextStep: string;
  matchingInterests: InterestId[];
  interestKeywords: string[];
  skillKeywords: string[];
  market: {
    growthPercent: number;
    sourceLabel: string;
    sourceUrl: string;
    basis?: string;
  };
  exampleFeatured?: boolean;
}

export interface OpportunityEntry {
  id: string;
  name: string;
  summary: string;
  note: string;
  url: string;
}

export interface SequenceFrameConfig {
  id: string;
  src: string;
  alt: string;
  caption: string;
}

/**
 * Easy-to-update image sequence configuration.
 * Configured with all 150 frames from the book-to-landscape journey sequence.
 */
const SEQUENCE_FRAME_COUNT = 150;

const MILESTONE_CAPTIONS: { upToFrame: number; caption: string; alt: string }[] = [
  {
    upToFrame: 20,
    caption: "A closed book opens the journey",
    alt: "A closed book on a desk beside a brass armillary, with a university beyond the window.",
  },
  {
    upToFrame: 42,
    caption: "A paper landscape rises from the open pages",
    alt: "An open book unfolds into a miniature landscape with a domed observatory and scientific details.",
  },
  {
    upToFrame: 68,
    caption: "A winding way leads across the landscape",
    alt: "A bright winding road crosses a paper landscape above soft clouds toward a distant city.",
  },
  {
    upToFrame: 150,
    caption: "A bright city comes into view",
    alt: "A sunlit city skyline at the end of the winding road, with clouds across the horizon.",
  },
];

function describeFrame(index: number) {
  const match =
    MILESTONE_CAPTIONS.find((m) => index <= m.upToFrame) ??
    MILESTONE_CAPTIONS[MILESTONE_CAPTIONS.length - 1];
  return match;
}

export const PATHLIGHT_SEQUENCE_CONFIG = {
  frameCount: SEQUENCE_FRAME_COUNT,
  frames: Array.from({ length: SEQUENCE_FRAME_COUNT }, (_, idx): SequenceFrameConfig => {
    const frameNumber = idx + 1;
    const padded = String(frameNumber).padStart(3, "0");
    const meta = describeFrame(frameNumber);
    return {
      id: `frame-${padded}`,
      src: `/assets/book-journey/frame-${padded}.webp`,
      alt: meta.alt,
      caption: meta.caption,
    };
  }),
};

export const INTEREST_OPTIONS: InterestOption[] = [
  {
    id: "making-things",
    label: "Making things",
    cue: "Prototypes, hands-on craft, building tools",
  },
  {
    id: "solving-puzzles",
    label: "Solving puzzles",
    cue: "Patterns, logic, debugging tricky problems",
  },
  {
    id: "helping-people",
    label: "Helping people",
    cue: "Care, accessibility, community impact",
  },
  {
    id: "exploring-nature",
    label: "Exploring nature",
    cue: "Ecosystems, outdoors, planetary health",
  },
  {
    id: "stories-and-art",
    label: "Stories & art",
    cue: "Visual clarity, narrative, human expression",
  },
  {
    id: "how-things-work",
    label: "How things work",
    cue: "Systems, sensors, machines, curiosity",
  },
];

export const CAREERS_CATALOG: CareerEntry[] = [
  {
    id: "biomedical-engineer",
    title: "Biomedical engineer",
    involves:
      "Designs medical tools, prosthetics, wearable sensors, and diagnostic equipment that help doctors and patients heal more safely and comfortably.",
    skills: ["Human biology basics", "3D sketching & prototyping", "Sensor testing", "Empathetic design"],
    nextStep:
      "Pick one everyday object—like a medicine bottle or water thermos—and sketch three changes that would make it easier for someone with sore hands to use.",
    matchingInterests: ["helping-people", "making-things", "how-things-work", "solving-puzzles"],
    interestKeywords: ["biology", "health", "medicine", "medical", "body", "prosthetic", "rehabilitation"],
    skillKeywords: ["biology", "engineering", "design", "3d", "prototype", "sensor", "medical device"],
    market: { growthPercent: 8, sourceLabel: "Bioengineers and biomedical engineers", sourceUrl: "https://www.bls.gov/ooh/architecture-and-engineering/biomedical-engineers.htm" },
    exampleFeatured: true,
  },
  {
    id: "environmental-scientist",
    title: "Environmental scientist",
    involves:
      "Studies water, soil, air, and living habitats to understand how ecosystems shift and how neighborhoods can protect clean resources.",
    skills: ["Field observation", "Sample & data tracking", "Pattern analysis", "Clear science writing"],
    nextStep:
      "Choose a park, garden, or street corner near you and keep a five-minute notebook log of weather, insects, and plants across three days.",
    matchingInterests: ["exploring-nature", "helping-people", "solving-puzzles"],
    interestKeywords: ["environment", "climate", "nature", "water", "plants", "animals", "ecosystem", "sustainability"],
    skillKeywords: ["fieldwork", "research", "data", "statistics", "science writing", "mapping"],
    market: { growthPercent: 6, sourceLabel: "Environmental scientists and specialists", sourceUrl: "https://www.bls.gov/ooh/life-physical-and-social-science/environmental-scientists-and-specialists.htm" },
  },
  {
    id: "ux-designer",
    title: "UX designer",
    involves:
      "Shapes apps, websites, and learning tools so people can find what they need clearly without confusion or friction.",
    skills: ["Visual layout", "Listening & interviewing", "Wireframe sketching", "Accessible typography"],
    nextStep:
      "Find one screen on a school portal or public transit app that feels confusing and redraw it on paper with clearer labels and fewer steps.",
    matchingInterests: ["stories-and-art", "helping-people", "solving-puzzles", "making-things"],
    interestKeywords: ["design", "art", "visual", "creative", "accessibility", "people", "interface"],
    skillKeywords: ["web development", "websites", "wireframe", "prototyping", "research", "accessibility", "front end", "frontend"],
    market: { growthPercent: 6, sourceLabel: "Web and digital interface designers", sourceUrl: "https://www.bls.gov/ooh/computer-and-information-technology/web-developers.htm", basis: "Closest BLS category" },
    exampleFeatured: true,
  },
  {
    id: "robotics-engineer",
    title: "Robotics engineer",
    involves:
      "Builds and programs physical machines—from assistive arms to ocean explorers—that sense their surroundings and carry out precise tasks.",
    skills: ["Mechanical linkages", "Basic coding logic", "Microcontrollers", "Patient troubleshooting"],
    nextStep:
      "Open a free online circuit or robotics simulator like Tinkercad Circuits or MakeCode and build a virtual light that responds to a button press.",
    matchingInterests: ["how-things-work", "making-things", "solving-puzzles"],
    interestKeywords: ["robot", "robotics", "machines", "electronics", "engineering", "automation"],
    skillKeywords: ["programming", "coding", "ai", "sensors", "mechanics", "prototyping", "engineering"],
    market: { growthPercent: 11, sourceLabel: "Mechanical engineers", sourceUrl: "https://www.bls.gov/ooh/architecture-and-engineering/mechanical-engineers.htm", basis: "Closest broad engineering category" },
  },
  {
    id: "data-journalist",
    title: "Data journalist",
    involves:
      "Investigates public numbers and community records, uncovers meaningful trends, and turns complex evidence into readable visual stories.",
    skills: ["Spreadsheet sorting", "Visual storytelling", "Fact-checking", "Plain-language writing"],
    nextStep:
      "Look up a small public dataset—such as local rainfall or library checkouts—and sketch one simple chart that answers a question you care about.",
    matchingInterests: ["stories-and-art", "solving-puzzles", "helping-people"],
    interestKeywords: ["writing", "journalism", "stories", "news", "communication", "research"],
    skillKeywords: ["data", "analysis", "charts", "writing", "research", "fact checking", "visualization"],
    market: { growthPercent: -6, sourceLabel: "News analysts, reporters, and journalists", sourceUrl: "https://www.bls.gov/ooh/media-and-communication/reporters-correspondents-and-broadcast-news-analysts.htm" },
  },
  {
    id: "conservation-technologist",
    title: "Conservation technologist",
    involves:
      "Combines rugged field sensors, acoustic recorders, mapping software, and camera traps to monitor wildlife and protect fragile habitats.",
    skills: ["Field hardware care", "Digital mapping", "Ecological curiosity", "Creative problem-solving"],
    nextStep:
      "Download a community science tool like iNaturalist or Merlin Bird ID on a short walk to see how local sightings feed real conservation maps.",
    matchingInterests: ["exploring-nature", "how-things-work", "making-things"],
    interestKeywords: ["wildlife", "conservation", "nature", "biodiversity", "animals", "habitats", "forests"],
    skillKeywords: ["mapping", "gis", "sensors", "data", "fieldwork", "coding", "technology"],
    market: { growthPercent: 5, sourceLabel: "Conservation scientists", sourceUrl: "https://www.bls.gov/ooh/life-physical-and-social-science/conservation-scientists.htm", basis: "Closest BLS category" },
    exampleFeatured: true,
  },
  {
    id: "computational-astrophysicist",
    title: "Computational astrophysicist",
    involves: "Uses physics, mathematics, code, and telescope data to model stars, galaxies, black holes, and the evolution of the universe. Research roles often require advanced study.",
    skills: ["Physics and calculus", "Python or another programming language", "Data analysis", "Scientific modeling"],
    nextStep: "Use a free astronomy dataset or planetarium app to graph how a planet’s position changes, then write a short note on the pattern you notice.",
    matchingInterests: ["solving-puzzles", "how-things-work", "exploring-nature"],
    interestKeywords: ["astrophysics", "astronomy", "space", "physics", "math", "mathematics", "cosmology", "stars", "universe", "planets"],
    skillKeywords: ["python", "programming", "coding", "ai", "machine learning", "data", "simulation", "physics", "math", "web development", "orchestration"],
    market: { growthPercent: 7, sourceLabel: "Physicists and astronomers", sourceUrl: "https://www.bls.gov/ooh/life-physical-and-social-science/physicists-and-astronomers.htm", basis: "Closest BLS category" },
  },
  {
    id: "scientific-ai-analyst",
    title: "Scientific AI analyst",
    involves: "Combines scientific questions with AI and data analysis, checking whether model outputs make sense and helping researchers find patterns in complex evidence.",
    skills: ["AI and data literacy", "Math and statistics", "Clear documentation", "Careful source checking"],
    nextStep: "Pick a small public science dataset, ask an AI tool to summarize one pattern, and check the result against a simple chart you make yourself.",
    matchingInterests: ["solving-puzzles", "how-things-work", "stories-and-art"],
    interestKeywords: ["ai", "artificial intelligence", "science", "physics", "math", "mathematics", "research", "analysis", "data"],
    skillKeywords: ["ai development", "ai orchestration", "machine learning", "programming", "coding", "web development", "data", "statistics", "python", "physics"],
    market: { growthPercent: 35, sourceLabel: "Data scientists", sourceUrl: "https://www.bls.gov/ooh/math/data-scientists.htm", basis: "Closest BLS category" },
  },
  {
    id: "ai-research-scientist",
    title: "AI research scientist",
    involves: "Studies new ways for computers to learn, reason, and help solve problems. Research positions often require graduate study in computer science, math, or a related field.",
    skills: ["Programming", "Linear algebra and statistics", "Experiment design", "Reading research"],
    nextStep: "Train a tiny image or text classifier with a beginner-friendly notebook, then change one input and compare how its output changes.",
    matchingInterests: ["solving-puzzles", "how-things-work", "making-things"],
    interestKeywords: ["ai", "artificial intelligence", "machine learning", "computer science", "math", "mathematics", "research"],
    skillKeywords: ["ai development", "ai orchestration", "programming", "coding", "python", "statistics", "physics", "machine learning"],
    market: { growthPercent: 22, sourceLabel: "Computer and information research scientists", sourceUrl: "https://www.bls.gov/ooh/computer-and-information-technology/computer-and-information-research-scientists.htm", basis: "Closest BLS category" },
  },
  {
    id: "machine-learning-engineer",
    title: "Machine learning engineer",
    involves: "Builds software that trains, tests, and runs machine-learning systems, then monitors how well those systems work in real settings.",
    skills: ["Programming", "Algebra and statistics", "Data preparation", "Testing and debugging"],
    nextStep: "Make a small rule-based or beginner ML project, document what data it uses, and test it on examples it has not seen before.",
    matchingInterests: ["making-things", "solving-puzzles", "how-things-work"],
    interestKeywords: ["ai", "artificial intelligence", "machine learning", "math", "mathematics", "systems"],
    skillKeywords: ["ai development", "ai orchestration", "programming", "coding", "python", "software", "web development", "debugging", "data"],
    market: { growthPercent: 10, sourceLabel: "Software developers", sourceUrl: "https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm", basis: "Closest BLS category" },
  },
  {
    id: "data-scientist",
    title: "Data scientist",
    involves: "Uses statistics, code, and machine learning to find useful patterns in large datasets and explain what those patterns can and cannot show.",
    skills: ["Statistics", "Programming", "Data visualization", "Clear explanations"],
    nextStep: "Choose a public dataset about something you care about, make one chart, and write down one conclusion plus one question the data cannot answer.",
    matchingInterests: ["solving-puzzles", "stories-and-art", "how-things-work"],
    interestKeywords: ["ai", "data", "math", "mathematics", "statistics", "research", "patterns", "science"],
    skillKeywords: ["ai development", "ai orchestration", "programming", "coding", "python", "web development", "statistics", "analysis", "machine learning"],
    market: { growthPercent: 35, sourceLabel: "Data scientists", sourceUrl: "https://www.bls.gov/ooh/math/data-scientists.htm" },
  },
  {
    id: "computational-physicist",
    title: "Computational physicist",
    involves: "Writes programs and builds simulations to explore physical systems that are difficult, expensive, or impossible to test directly.",
    skills: ["Physics", "Mathematics", "Programming", "Simulation and data analysis"],
    nextStep: "Use a simple simulation to explore gravity or projectile motion, then change one variable and describe the effect.",
    matchingInterests: ["solving-puzzles", "how-things-work", "making-things"],
    interestKeywords: ["physics", "math", "mathematics", "space", "astrophysics", "science", "simulation"],
    skillKeywords: ["programming", "coding", "python", "ai", "machine learning", "math", "physics", "data", "web development"],
    market: { growthPercent: 7, sourceLabel: "Physicists", sourceUrl: "https://www.bls.gov/ooh/life-physical-and-social-science/physicists-and-astronomers.htm", basis: "Closest BLS category" },
  },
  {
    id: "scientific-software-developer",
    title: "Scientific software developer",
    involves: "Builds and maintains reliable software, research tools, and data pipelines that help scientists run experiments and analyze results.",
    skills: ["Programming", "Testing", "Understanding scientific data", "Team communication"],
    nextStep: "Write a short script that reads a small table and calculates one value, then add a note explaining how you checked the result.",
    matchingInterests: ["making-things", "solving-puzzles", "how-things-work"],
    interestKeywords: ["programming", "coding", "software", "science", "physics", "math", "tools"],
    skillKeywords: ["ai development", "ai orchestration", "programming", "coding", "web development", "python", "software", "debugging", "data"],
    market: { growthPercent: 10, sourceLabel: "Software developers", sourceUrl: "https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm", basis: "Closest BLS category" },
  },
  {
    id: "astronomical-data-scientist",
    title: "Astronomical data scientist",
    involves: "Works with telescope and space-mission data, using statistics and code to detect objects, compare observations, and test astronomy questions.",
    skills: ["Astronomy", "Statistics", "Programming", "Data visualization"],
    nextStep: "Explore a public telescope image or star catalogue and make a small annotated chart of one pattern you find.",
    matchingInterests: ["exploring-nature", "solving-puzzles", "stories-and-art"],
    interestKeywords: ["astronomy", "astrophysics", "space", "stars", "physics", "math", "data", "science"],
    skillKeywords: ["ai", "machine learning", "programming", "coding", "python", "data", "statistics", "web development", "analysis"],
    market: { growthPercent: 35, sourceLabel: "Data scientists", sourceUrl: "https://www.bls.gov/ooh/math/data-scientists.htm", basis: "Closest BLS category" },
  },
  {
    id: "aerospace-engineer",
    title: "Aerospace engineer",
    involves: "Designs and tests aircraft, spacecraft, satellites, and related systems, using physics, maths, computing, and careful safety checks.",
    skills: ["Physics and calculus", "Engineering design", "Programming and simulation", "Testing"],
    nextStep: "Build a paper glider, change one design feature at a time, and record how far each version travels.",
    matchingInterests: ["making-things", "how-things-work", "solving-puzzles"],
    interestKeywords: ["space", "physics", "math", "mathematics", "aircraft", "satellites", "engineering"],
    skillKeywords: ["programming", "coding", "ai", "web development", "physics", "math", "simulation", "engineering"],
    market: { growthPercent: 8, sourceLabel: "Aerospace engineers", sourceUrl: "https://www.bls.gov/ooh/architecture-and-engineering/aerospace-engineers.htm" },
  },
  {
    id: "operations-research-analyst",
    title: "Operations research analyst",
    involves: "Uses mathematics, statistics, and computing to compare possible solutions and help organizations make better decisions.",
    skills: ["Applied mathematics", "Statistics", "Optimization", "Explaining results"],
    nextStep: "Compare two routes or schedules using a simple table, choose a rule for what ‘best’ means, and explain your trade-off.",
    matchingInterests: ["solving-puzzles", "how-things-work"],
    interestKeywords: ["math", "mathematics", "optimization", "logic", "systems", "data", "decisions"],
    skillKeywords: ["programming", "coding", "ai", "statistics", "analysis", "math", "web development", "data"],
    market: { growthPercent: 12, sourceLabel: "Operations research analysts", sourceUrl: "https://www.bls.gov/ooh/math/operations-research-analysts.htm" },
  },
  {
    id: "statistician",
    title: "Statistician",
    involves: "Designs studies and uses statistical methods to distinguish meaningful patterns from noise in science, health, government, and industry.",
    skills: ["Probability", "Statistics", "Programming", "Clear explanations"],
    nextStep: "Collect a small anonymous set of measurements, calculate the average and range, and notice how a single unusual value changes the average.",
    matchingInterests: ["solving-puzzles", "how-things-work"],
    interestKeywords: ["math", "mathematics", "statistics", "probability", "data", "science", "research"],
    skillKeywords: ["programming", "coding", "ai", "python", "statistics", "analysis", "math", "data"],
    market: { growthPercent: 10, sourceLabel: "Mathematicians and statisticians", sourceUrl: "https://www.bls.gov/ooh/math/mathematicians-and-statisticians.htm", basis: "Broad BLS category" },
  },
  {
    id: "web-developer",
    title: "Web developer",
    involves: "Builds and maintains websites and web applications, bringing together code, design, accessibility, and performance.",
    skills: ["HTML, CSS, and JavaScript", "Problem solving", "Accessible design", "Testing"],
    nextStep: "Make a one-page site about a science question you enjoy and check that its text and controls still work on a phone.",
    matchingInterests: ["making-things", "stories-and-art", "solving-puzzles"],
    interestKeywords: ["web", "websites", "design", "technology", "apps", "building", "software"],
    skillKeywords: ["web development", "programming", "coding", "ai development", "ai orchestration", "html", "css", "javascript", "front end", "frontend"],
    market: { growthPercent: 5, sourceLabel: "Web developers and digital designers", sourceUrl: "https://www.bls.gov/ooh/computer-and-information-technology/web-developers.htm" },
  },
];

export const OPPORTUNITIES_CATALOG: OpportunityEntry[] = [
  {
    id: "technovation-girls",
    name: "Technovation Girls",
    summary:
      "Free global program for ages 8–18 where teams identify a community problem and build a technology solution with mentor support.",
    note: "Confirm current season registration dates and local team details on the official site.",
    url: "https://technovationchallenge.org/get-involved/students/",
  },
  {
    id: "girls-who-code",
    name: "Girls Who Code programs",
    summary:
      "Coding and technology opportunities across clubs, summer experiences, and pathways; availability and eligibility vary by program.",
    note: "Confirm open programs, age requirements, and regional availability directly on the official page.",
    url: "https://girlswhocode.com/programs",
  },
  {
    id: "swe-scholarships",
    name: "Society of Women Engineers scholarships",
    summary:
      "Scholarship directory supporting students pursuing engineering and technology; eligibility varies by award, study stage, and location.",
    note: "Confirm current application windows, study stage criteria, and official guidelines on SWE's site.",
    url: "https://swe.org/apply-for-a-swe-scholarship/",
  },
];

export interface WomenRoleModel {
  id: string;
  name: string;
  title: string;
  contribution: string;
  sourceLabel: string;
  sourceUrl: string;
  careerIds: string[];
  opportunityIds: string[];
}

export const WOMEN_ROLE_MODELS: WomenRoleModel[] = [
  {
    id: "gladys-west",
    name: "Dr. Gladys West",
    title: "Mathematician & Geodesist",
    contribution: "Created precise mathematical modeling of the Earth's shape and gravitational fields that formed the foundational calculations for GPS satellite navigation.",
    sourceLabel: "NASA / U.S. Air Force Hall of Fame",
    sourceUrl: "https://www.nasa.gov/general/gladys-west-profile/",
    careerIds: ["statistician", "data-scientist", "operations-research-analyst"],
    opportunityIds: ["kaggle-competitions", "nyas-junior-academy"],
  },
  {
    id: "katie-bouman",
    name: "Dr. Katie Bouman",
    title: "Computer Scientist & Imaging Expert",
    contribution: "Led the development of the algorithmic imaging framework that captured the first-ever photograph of a supermassive black hole with the Event Horizon Telescope.",
    sourceLabel: "MIT News / Event Horizon Telescope",
    sourceUrl: "https://news.mit.edu/2019/katie-bouman-black-hole-image-0411",
    careerIds: ["computational-astrophysicist", "astronomical-data-scientist", "ai-research-scientist"],
    opportunityIds: ["nasa-space-apps", "breakthrough-junior-challenge"],
  },
  {
    id: "fei-fei-li",
    name: "Dr. Fei-Fei Li",
    title: "Computer Scientist & AI Pioneer",
    contribution: "Co-creator of ImageNet and pioneer in human-centered artificial intelligence; co-founder of AI4ALL to expand STEM and AI educational access for diverse youth.",
    sourceLabel: "Stanford University HAI",
    sourceUrl: "https://ai.stanford.edu/",
    careerIds: ["machine-learning-engineer", "ai-research-scientist", "web-developer"],
    opportunityIds: ["girls-who-code", "mlh-hackathons"],
  },
  {
    id: "mae-jemison",
    name: "Dr. Mae Jemison",
    title: "Engineer, Physician & NASA Astronaut",
    contribution: "First African American woman in space, engineer, and physician who leads international initiatives connecting science education with sustainable futures.",
    sourceLabel: "NASA Official Biography",
    sourceUrl: "https://www.nasa.gov/history/dr-mae-c-jemison/",
    careerIds: ["aerospace-engineer", "biomedical-engineer", "environmental-scientist"],
    opportunityIds: ["conrad-challenge", "yale-yygs"],
  },
  {
    id: "jane-goodall",
    name: "Dr. Jane Goodall",
    title: "Primatologist & Conservation Scientist",
    contribution: "Pioneering long-term chimpanzee and ecological research that transformed our understanding of habitat protection, animal cognition, and conservation technology.",
    sourceLabel: "Jane Goodall Institute",
    sourceUrl: "https://www.janegoodall.org/",
    careerIds: ["conservation-technologist", "environmental-scientist"],
    opportunityIds: ["nyas-junior-academy", "girl-up-leadership"],
  },
];

export function rankCareersByInterests(selected: InterestId[]): {
  careers: (CareerEntry & { matchCount: number; matchedLabels: string[] })[];
  isPersonalized: boolean;
} {
  const interestLabelMap = new Map(INTEREST_OPTIONS.map((i) => [i.id, i.label]));

  if (selected.length === 0) {
    const examples = CAREERS_CATALOG.filter((c) => c.exampleFeatured)
      .slice(0, 3)
      .map((c) => ({
        ...c,
        matchCount: 0,
        matchedLabels: c.matchingInterests
          .slice(0, 2)
          .map((id) => interestLabelMap.get(id) ?? id),
      }));
    return { careers: examples, isPersonalized: false };
  }

  const scored = CAREERS_CATALOG.map((career) => {
    const overlap = career.matchingInterests.filter((id) => selected.includes(id));
    return {
      ...career,
      matchCount: overlap.length,
      matchedLabels: overlap.map((id) => interestLabelMap.get(id) ?? id),
    };
  })
    .filter((item) => item.matchCount > 0)
    .sort((a, b) => {
      if (b.matchCount !== a.matchCount) return b.matchCount - a.matchCount;
      return b.matchingInterests.length - a.matchingInterests.length;
    });

  return {
    careers: scored.slice(0, 3),
    isPersonalized: true,
  };
}
