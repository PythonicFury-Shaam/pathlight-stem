export interface CountryAidSummary {
  programName: string;
  agency: string;
  officialUrl: string;
  secondaryProgramName?: string;
  secondaryUrl?: string;
  summary: string;
  eligibility: string[];
  requirements: string[];
  applicationProcess: string;
  sourceCitation: string;
}

export interface CountryLabourSummary {
  agencyName: string;
  officialUrl: string;
  secondaryAgencyName?: string;
  secondaryUrl?: string;
  summary: string;
  sourceCitation: string;
}

export interface CountryProfile {
  code: string;
  name: string;
  aliases?: string[];
  region: string;
  degreeStepName: string;
  labour: CountryLabourSummary;
  aid: CountryAidSummary;
}

export const COUNTRY_PROFILES: CountryProfile[] = [
  {
    code: "US",
    name: "United States",
    aliases: ["USA", "United States of America", "America"],
    region: "North America",
    degreeStepName: "United States",
    labour: {
      agencyName: "U.S. Bureau of Labor Statistics (BLS)",
      officialUrl: "https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm",
      summary: "Publishes 10-year employment projections (2025–2035), typical entry-level education, and median pay across detailed STEM occupations in the Occupational Outlook Handbook.",
      sourceCitation: "U.S. Bureau of Labor Statistics · Occupational Outlook Handbook",
    },
    aid: {
      programName: "CareerOneStop Scholarship Finder & Federal Student Aid",
      agency: "U.S. Department of Labor & U.S. Department of Education",
      officialUrl: "https://www.careeronestop.org/Toolkit/Training/find-scholarships.aspx",
      secondaryProgramName: "Federal Student Aid (FAFSA)",
      secondaryUrl: "https://studentaid.gov/",
      summary: "CareerOneStop is a free, U.S. Department of Labor-sponsored directory tracking over 9,500 scholarships, fellowships, grants, and awards with no account required.",
      eligibility: [
        "Covers high school, vocational/certification, associate, bachelor's, graduate, and professional study levels.",
        "Individual awards vary by U.S. state of residence, field of study, academic standing, or background.",
        "Federal Pell Grants and loans via FAFSA apply to eligible U.S. citizens and eligible noncitizens.",
      ],
      requirements: [
        "No login or personal email is required to search CareerOneStop.",
        "Individual sponsors typically request transcripts, enrollment proof, essays, or recommendation letters.",
      ],
      applicationProcess: "Filter awards by keyword, level of study, and state on CareerOneStop, then follow each listing to the official sponsor's website to confirm current deadlines.",
      sourceCitation: "U.S. Department of Labor · CareerOneStop",
    },
  },
  {
    code: "ZA",
    name: "South Africa",
    aliases: ["RSA"],
    region: "Africa",
    degreeStepName: "South Africa",
    labour: {
      agencyName: "Department of Higher Education and Training (DHET) & Statistics South Africa",
      officialUrl: "https://www.gov.za/sites/default/files/gcis_document/202404/50510gen2414.pdf",
      secondaryAgencyName: "Statistics South Africa · Labour Force Survey",
      secondaryUrl: "https://www.statssa.gov.za/?page_id=1854&PPN=P0211",
      summary: "South Africa's 2024 National List of Occupations in High Demand identifies STEM roles—including Data Scientists, Software Developers, Statisticians, Environmental Scientists, and Engineers—showing strong national demand.",
      sourceCitation: "South African Government · 2024 National List of Occupations in High Demand",
    },
    aid: {
      programName: "National Student Financial Aid Scheme (NSFAS)",
      agency: "Department of Higher Education and Training",
      officialUrl: "https://www.nsfas.org.za/",
      secondaryProgramName: "myNSFAS Student Application Portal",
      secondaryUrl: "https://my.nsfas.org.za/",
      summary: "Provides government bursaries covering tuition and living allowances for eligible South African students at public universities and TVET colleges.",
      eligibility: [
        "Must be a South African citizen or permanent resident.",
        "Combined gross household income must not exceed R350,000 per year (or R600,000 per year for students living with a disability).",
        "SASSA grant beneficiaries automatically meet the financial eligibility threshold.",
        "Must be studying or planning to study an undergraduate qualification at a public TVET college or university, and meet academic progression (N+ Rule) for returning students.",
      ],
      requirements: [
        "Valid South African ID number (or unabridged birth certificate if under 16), active cellphone number, and email address.",
        "Completed and signed NSFAS Consent Form.",
        "Certified ID copies of parents/guardians/spouse and household income proof (payslips not older than 3 months, pension slips, or UIF documents if not a SASSA recipient).",
        "Disability Annexure A form if applying as a student with a disability.",
      ],
      applicationProcess: "Apply free online through the myNSFAS portal (my.nsfas.org.za) or nsfas.org.za during open application windows. Never pay anyone to submit an application on your behalf.",
      sourceCitation: "NSFAS · Official Application Guidelines (nsfas.org.za)",
    },
  },
  {
    code: "BW",
    name: "Botswana",
    aliases: ["Republic of Botswana", "BW"],
    region: "Africa",
    degreeStepName: "Botswana",
    labour: {
      agencyName: "Statistics Botswana & Ministry of Education and Skills Development",
      officialUrl: "https://www.statsbots.org.bw/",
      summary: "Statistics Botswana publishes national Quarterly Multi-Topic Survey (QMTS) labour force, youth employment, and ICT/STEM sector indicators across Botswana.",
      sourceCitation: "Statistics Botswana (statsbots.org.bw)",
    },
    aid: {
      programName: "Department of Tertiary Education Financing (DTEF) Sponsorship",
      agency: "Ministry of Education and Skills Development (Botswana)",
      officialUrl: "https://tef.gov.bw/",
      summary: "DTEF provides government tertiary loan-bursary sponsorships for eligible Botswana citizens studying accredited local, regional, or priority international programmes.",
      eligibility: [
        "Must be a citizen of Botswana holding a valid national identity card (Omang).",
        "Must have formal admission into an accredited local, regional, or international tertiary programme meeting current DTEF academic cut-off points.",
        "Must not be gainfully employed and generally expected to complete studies before age 35.",
        "Special entry provisions apply for Orphans and Vulnerable Children (OVC), Remote Area Communities (RAC), and students with Special Educational Needs (SEN).",
      ],
      requirements: [
        "Valid Omang (national ID) and certified BGCSE / IGCSE / academic transcripts.",
        "Official admission letter from an accredited tertiary institution.",
        "Online application submitted via tef.gov.bw (contact DTEF toll-free 0 800 600 185 for official support).",
      ],
      applicationProcess: "Apply directly through the official Department of Tertiary Education Financing portal at tef.gov.bw during announced sponsorship windows; prioritize critical-skills STEM programmes listed in national guidelines.",
      sourceCitation: "Department of Tertiary Education Financing Botswana (tef.gov.bw)",
    },
  },
  {
    code: "IN",
    name: "India",
    region: "Asia",
    degreeStepName: "India",
    labour: {
      agencyName: "Ministry of Labour and Employment · National Career Service & DGE",
      officialUrl: "https://ncs.gov.in/",
      secondaryAgencyName: "India Periodic Labour Force Survey (MoSPI)",
      secondaryUrl: "https://www.mospi.gov.in/themes/product/69-periodic-labour-force-survey-plfs",
      summary: "A Government of India parliamentary response citing NASSCOM projected India's AI talent pool to grow roughly 15% annually through 2027, while the National Career Service hosts active domestic STEM openings.",
      sourceCitation: "Government of India · DGE & National Career Service",
    },
    aid: {
      programName: "National Scholarship Portal (NSP)",
      agency: "Government of India",
      officialUrl: "https://scholarships.gov.in/All-Scholarships",
      secondaryProgramName: "Society of Women Engineers · India Scholarships",
      secondaryUrl: "https://swe.org/india/scholarships/",
      summary: "Centralizes central government, state government, and UGC-backed scholarship schemes from school level (Class 1) through undergraduate, postgraduate, and PhD study.",
      eligibility: [
        "Must be an Indian citizen enrolled in a recognized school, college, or university.",
        "Scheme-specific criteria apply for merit percentages (often 50%+ in prior exams), family income ceilings, or SC/ST/OBC/EWS/Minority/UDID categories.",
        "SWE India Scholarships separately support women studying at select NBA-accredited engineering/CS programs or SWE Global Affiliate institutions (applications typically Feb–Mar 31).",
      ],
      requirements: [
        "Mandatory One-Time Registration (OTR) generating a unique 14-digit number linked to Aadhaar or Aadhaar Enrolment ID (EID).",
        "Previous academic mark sheets, current fee receipt, passport photo, and caste/income certificate if applicable.",
        "Bank account seeded/linked with Aadhaar for Direct Benefit Transfer (DBT).",
      ],
      applicationProcess: "Complete OTR at scholarships.gov.in, use the Scholarship Eligibility tool to check matching schemes, upload documents, and submit before each scheme's closing date.",
      sourceCitation: "Government of India · National Scholarship Portal (scholarships.gov.in)",
    },
  },
  {
    code: "GB",
    name: "United Kingdom",
    aliases: ["UK", "Britain", "Great Britain", "England", "Scotland", "Wales", "Northern Ireland"],
    region: "Europe",
    degreeStepName: "United Kingdom",
    labour: {
      agencyName: "Skills England & UK National Careers Service",
      officialUrl: "https://www.gov.uk/government/publications/skills-england-annual-skills-report-and-sectoral-skills-needs-assessments-2026/skills-england-annual-skills-report-2026",
      secondaryAgencyName: "UK National Careers Service",
      secondaryUrl: "https://nationalcareers.service.gov.uk/explore-careers",
      summary: "Skills England 2026 projections identify around 192,000 additional programmer and software-development jobs and 70,700 IT analyst/systems designer roles by 2035, alongside priority demand for engineering professionals.",
      sourceCitation: "Skills England · 2026 Annual Skills Report",
    },
    aid: {
      programName: "GOV.UK Student Finance & UK Government Scholarships",
      agency: "UK Government · Student Finance / FCDO / British Council",
      officialUrl: "https://www.gov.uk/student-finance",
      secondaryProgramName: "Chevening & Commonwealth Scholarships",
      secondaryUrl: "https://www.chevening.org/",
      summary: "GOV.UK provides tuition fee loans, maintenance loans, and grants for eligible UK residents; Chevening and the Commonwealth Scholarship Commission fund international postgraduate study.",
      eligibility: [
        "GOV.UK Student Finance covers eligible UK citizens and settled/qualifying residents in England, Wales, Scotland, or Northern Ireland studying recognized higher education courses.",
        "Chevening Scholarships support international postgraduate applicants with leadership potential and work experience.",
        "Commonwealth Scholarships (FCDO) support applicants from eligible Commonwealth countries.",
      ],
      requirements: [
        "Proof of identity and residency/nationality status.",
        "Confirmed university/course details and household income information if applying for means-tested maintenance support.",
      ],
      applicationProcess: "Domestic residents apply via gov.uk/student-finance (or regional portals for Scotland/Wales/NI). International postgraduate applicants check chevening.org or cscuk.fcdo.gov.uk.",
      sourceCitation: "GOV.UK Student Finance & Chevening",
    },
  },
  {
    code: "CA",
    name: "Canada",
    region: "North America",
    degreeStepName: "Canada",
    labour: {
      agencyName: "Employment and Social Development Canada (ESDC · COPS)",
      officialUrl: "https://occupations.esdc.gc.ca/sppc-cops/",
      summary: "Canada's Canadian Occupational Projection System (COPS) tracks 2026–2035 projections: e.g., Software developers (NOC 21232, +15.4% / 67,600 openings), Data scientists (NOC 21211, +13.4% / 12,000 openings), and Physicists & astronomers (NOC 21100, +7.1% / 1,000 openings).",
      sourceCitation: "Employment and Social Development Canada · COPS (2026–2035)",
    },
    aid: {
      programName: "Canada Student Financial Assistance (NSLSC) & EduCanada",
      agency: "Government of Canada & Provincial Aid Offices",
      officialUrl: "https://www.csnpe-nslsc.canada.ca",
      secondaryProgramName: "EduCanada Scholarships Portal",
      secondaryUrl: "https://www.educanada.ca",
      summary: "Combines federal/provincial student grants and loans administered via provincial portals (such as OSAP in Ontario) and NSLSC, plus Global Affairs Canada scholarships for international students.",
      eligibility: [
        "Federal/provincial grants and loans require Canadian citizenship, permanent residence, or protected person status and enrollment at a designated institution.",
        "Financial need is assessed through provincial/territorial student aid applications.",
        "EduCanada lists international and outbound awards by country of citizenship and study level.",
      ],
      requirements: [
        "My Service Canada Account (MSCA) and provincial student aid portal profile.",
        "Social Insurance Number (SIN), enrollment confirmation, and household/personal income details.",
      ],
      applicationProcess: "Apply through your home province or territory's student aid office (which assesses both provincial and federal grants/loans), or browse international awards at educanada.ca.",
      sourceCitation: "Government of Canada · NSLSC & EduCanada",
    },
  },
  {
    code: "AU",
    name: "Australia",
    region: "Oceania",
    degreeStepName: "Australia",
    labour: {
      agencyName: "Jobs and Skills Australia",
      officialUrl: "https://www.jobsandskills.gov.au/data/employment-projections",
      summary: "Jobs and Skills Australia 2026 projections show the Professionals group growing 25.6% to February 2036, outpacing the 16.4% average growth across all Australian employment.",
      sourceCitation: "Jobs and Skills Australia · 2026 Employment Projections",
    },
    aid: {
      programName: "Study Assist (HELP) & Australia Awards",
      agency: "Australian Government Department of Education & DFAT",
      officialUrl: "https://www.studyaustralia.gov.au/",
      secondaryProgramName: "Study Assist (HELP Loans)",
      secondaryUrl: "https://www.studyassist.gov.au",
      summary: "Study Australia provides the official Australian Government scholarship search (including Australia Awards and Research Training Program); Study Assist covers HECS-HELP and FEE-HELP for domestic students.",
      eligibility: [
        "Australia Awards Scholarships support eligible international applicants from participating partner countries in the Indo-Pacific, Africa, and Middle East.",
        "HECS-HELP and FEE-HELP cover eligible Australian citizens and qualifying humanitarian/New Zealand Special Category visa holders at approved providers.",
      ],
      requirements: [
        "Academic transcripts, citizenship proof, and course offer for international/Australia Awards scholarships.",
        "Unique Student Identifier (USI) and Tax File Number (TFN) for domestic HELP loans.",
      ],
      applicationProcess: "Filter scholarships on studyaustralia.gov.au (typically Feb–Apr annual window for Australia Awards), or review domestic HELP eligibility via studyassist.gov.au.",
      sourceCitation: "Australian Government · Study Australia & Study Assist",
    },
  },
  {
    code: "NZ",
    name: "New Zealand",
    region: "Oceania",
    degreeStepName: "New Zealand",
    labour: {
      agencyName: "Stats NZ & Ministry of Business, Innovation and Employment (MBIE)",
      officialUrl: "https://www.mbie.govt.nz/",
      summary: "MBIE publishes New Zealand labour market outlooks and skills shortage lists, while Stats NZ provides official workforce and industry statistics.",
      sourceCitation: "MBIE & Stats NZ",
    },
    aid: {
      programName: "StudyLink & Manaaki New Zealand Scholarships",
      agency: "Ministry of Social Development & Education New Zealand",
      officialUrl: "https://www.studylink.govt.nz",
      secondaryProgramName: "Manaaki New Zealand Scholarships",
      secondaryUrl: "https://www.education.govt.nz",
      summary: "StudyLink administers student allowances, fees-free support, and student loans for eligible domestic learners; Manaaki scholarships fund international students from eligible partner countries.",
      eligibility: [
        "StudyLink supports New Zealand citizens and eligible permanent residents meeting residency and full-time/part-time study criteria.",
        "Manaaki Scholarships cover full tuition, living allowance, and travel for eligible partner-country citizens.",
      ],
      requirements: [
        "RealMe verified identity login, IRD number, bank account, and verified enrollment.",
      ],
      applicationProcess: "Apply online via studylink.govt.nz before your semester starts, or check partner-country windows for Manaaki scholarships.",
      sourceCitation: "StudyLink & Education New Zealand",
    },
  },
  {
    code: "DE",
    name: "Germany",
    aliases: ["Deutschland"],
    region: "Europe",
    degreeStepName: "Germany",
    labour: {
      agencyName: "Bundesagentur für Arbeit (BA) & Destatis",
      officialUrl: "https://www.arbeitsagentur.de/",
      secondaryAgencyName: "Institute for Employment Research (IAB)",
      secondaryUrl: "https://www.iab.de/",
      summary: "Germany's Federal Employment Agency (BA), IAB, and Destatis publish national skilled-labour bottleneck analyses (*Engpassanalyse*) and STEM workforce outlooks.",
      sourceCitation: "Bundesagentur für Arbeit & Destatis",
    },
    aid: {
      programName: "DAAD Scholarship Database & BAföG Digital",
      agency: "German Academic Exchange Service (DAAD) & Federal Ministry of Education",
      officialUrl: "https://www.daad.de/en/studying-in-germany/scholarships/",
      secondaryProgramName: "BAföG Digital (Domestic Aid)",
      secondaryUrl: "https://www.bafoeg-digital.de/",
      summary: "DAAD hosts the largest official directory of scholarships for international students and researchers in Germany; BAföG provides state grants/interest-free loans for domestic and qualifying resident students.",
      eligibility: [
        "DAAD awards vary by degree stage (bachelor's, master's, doctoral, research) and home country; many public German universities charge zero or low tuition.",
        "BAföG supports German citizens and eligible long-term EU/resident students based on personal/parental income.",
      ],
      requirements: [
        "Academic transcripts, CV, motivation letter, language proof (German or English depending on program), and reference letters.",
      ],
      applicationProcess: "Search matching awards in the DAAD database and check individual application deadlines; domestic/eligible residents apply digitally via bafoeg-digital.de.",
      sourceCitation: "DAAD & BAföG Digital",
    },
  },
  {
    code: "FR",
    name: "France",
    region: "Europe",
    degreeStepName: "France",
    labour: {
      agencyName: "INSEE & DARES / France Travail",
      officialUrl: "https://www.insee.fr/",
      summary: "DARES and France Travail publish national employment projections (*Les métiers en 2030*) and regional hiring needs (*BMO*), showing sustained demand in software, data, and engineering.",
      sourceCitation: "INSEE & DARES",
    },
    aid: {
      programName: "Campus Bourses & Eiffel Excellence Scholarships",
      agency: "Campus France & French Ministry for Europe and Foreign Affairs",
      officialUrl: "https://campusbourses.campusfrance.org/",
      secondaryProgramName: "Études en France Portal",
      secondaryUrl: "https://pastel.diplomatie.gouv.fr/etudesenfrance/",
      summary: "Campus Bourses indexes national, regional, and university scholarships for study in France, alongside the Eiffel Excellence program for international master's and PhD candidates.",
      eligibility: [
        "Campus Bourses lists awards filtered by nationality, study level (bachelor's, master's, doctorate), and field.",
        "Eiffel Excellence nominations are submitted through French higher education institutions for high-achieving international students.",
      ],
      requirements: [
        "Academic records, study plan, language proficiency, and Études en France dossier where required.",
      ],
      applicationProcess: "Search campusbourses.campusfrance.org by nationality and field, or contact the French university's international office for Eiffel nomination.",
      sourceCitation: "Campus France · Campus Bourses",
    },
  },
  {
    code: "NL",
    name: "Netherlands",
    aliases: ["Holland", "The Netherlands"],
    region: "Europe",
    degreeStepName: "Netherlands",
    labour: {
      agencyName: "UWV & CBS (Statistics Netherlands)",
      officialUrl: "https://www.cbs.nl/",
      summary: "UWV and CBS publish labour market tension indicators and regional occupational forecasts across ICT, engineering, and healthcare.",
      sourceCitation: "CBS & UWV",
    },
    aid: {
      programName: "DUO Student Finance & Study in NL Scholarship Finder",
      agency: "Dienst Uitvoering Onderwijs (DUO) & Nuffic",
      officialUrl: "https://www.studyinnl.nl/",
      secondaryProgramName: "DUO Official Portal",
      secondaryUrl: "https://www.duo.nl/",
      summary: "DUO manages Dutch and EU/EEA student finance (*studiefinanciering*), grants, and tuition loans; Study in NL lists NL Scholarships for non-EEA international students.",
      eligibility: [
        "DUO student finance applies to Dutch citizens and qualifying EU/EEA/Swiss students meeting residency or work-hour rules.",
        "NL Scholarships support incoming non-EEA bachelor's and master's students at participating Dutch universities.",
      ],
      requirements: [
        "DigiD login for DUO, university admission/application, academic transcripts, and motivation statement.",
      ],
      applicationProcess: "Domestic/EU students apply via duo.nl; international non-EEA students apply via participating Dutch universities listed on studyinnl.nl.",
      sourceCitation: "DUO & Study in NL",
    },
  },
  {
    code: "IE",
    name: "Ireland",
    region: "Europe",
    degreeStepName: "Ireland",
    labour: {
      agencyName: "SOLAS & Central Statistics Office (CSO)",
      officialUrl: "https://www.solas.ie/",
      summary: "SOLAS Skills and Labour Market Research Unit publishes Ireland's National Skills Bulletin and Critical Skills Occupations trends.",
      sourceCitation: "SOLAS & CSO Ireland",
    },
    aid: {
      programName: "SUSI Student Grants & Government of Ireland Scholarships",
      agency: "Student Universal Support Ireland (SUSI) & Higher Education Authority (HEA)",
      officialUrl: "https://susi.ie/",
      secondaryProgramName: "HEA GOI-IES Scholarships",
      secondaryUrl: "https://hea.ie/",
      summary: "SUSI is Ireland's single national authority for means-tested higher and further education grants; HEA manages the Government of Ireland International Education Scholarships (GOI-IES).",
      eligibility: [
        "SUSI requires qualifying nationality/residency status in Ireland/EU/EEA, approved full-time course enrollment, and household income assessment.",
        "GOI-IES supports non-EU/EEA students entering final-year undergraduate, master's, or PhD programs.",
      ],
      requirements: [
        "PPS number (for SUSI), income documentation, and university offer letter.",
      ],
      applicationProcess: "Apply online at susi.ie during the annual grant window, or apply to HEA for GOI-IES after receiving a conditional/final university offer.",
      sourceCitation: "SUSI & Higher Education Authority Ireland",
    },
  },
  {
    code: "SE",
    name: "Sweden",
    region: "Europe",
    degreeStepName: "Sweden",
    labour: {
      agencyName: "Arbetsförmedlingen & Statistics Sweden (SCB)",
      officialUrl: "https://arbetsformedlingen.se/",
      summary: "Arbetsförmedlingen publishes Sweden's occupational barometer (*Yrkesbarometern*) assessing 1-year and 5-year labour demand across technical, IT, and science professions.",
      sourceCitation: "Arbetsförmedlingen & SCB",
    },
    aid: {
      programName: "CSN Student Aid & Swedish Institute (SI) Scholarships",
      agency: "CSN & Swedish Institute",
      officialUrl: "https://sweden.se/",
      secondaryProgramName: "CSN Official Portal",
      secondaryUrl: "https://www.csn.se/",
      summary: "CSN administers student grants and loans for Swedish citizens and qualifying residents; the Swedish Institute awards full scholarships to international master's applicants.",
      eligibility: [
        "CSN supports Swedish/EU/qualifying residents enrolled at approved institutions.",
        "Swedish Institute Scholarships target citizens of eligible countries with demonstrated leadership and work experience applying via universityadmissions.se.",
      ],
      requirements: [
        "University admission via universityadmissions.se, CV, proof of work/leadership experience, and reference letters.",
      ],
      applicationProcess: "Domestic residents apply via csn.se; international master's applicants apply first through universityadmissions.se and then to the SI scholarship call.",
      sourceCitation: "CSN & Study in Sweden",
    },
  },
  {
    code: "NO",
    name: "Norway",
    region: "Europe",
    degreeStepName: "Norway",
    labour: {
      agencyName: "NAV & Statistics Norway (SSB)",
      officialUrl: "https://www.nav.no/",
      summary: "NAV conducts Norway's annual company survey (*Bedriftsundersøkelsen*) identifying recruitment shortages in engineering, IT, and health sciences.",
      sourceCitation: "NAV & Statistics Norway",
    },
    aid: {
      programName: "Lånekassen & Study in Norway Portal",
      agency: "Norwegian State Educational Loan Fund (Lånekassen) & HK-dir",
      officialUrl: "https://www.studyinnorway.no/",
      secondaryProgramName: "Lånekassen Portal",
      secondaryUrl: "https://www.lanekassen.no/",
      summary: "Lånekassen provides grants and student loans (partly convertible to grants upon graduation) for Norwegian citizens and qualifying residents; HK-dir lists institutional funding.",
      eligibility: [
        "Lånekassen requires Norwegian citizenship or qualifying permanent/EEA residence.",
        "Public universities in Norway do not charge tuition fees to Norwegian/EEA/Swiss citizens.",
      ],
      requirements: [
        "BankID / MinID login and confirmation of admission at an accredited university or college.",
      ],
      applicationProcess: "Apply at lanekassen.no after securing university admission; check studyinnorway.no for bilateral/institutional awards.",
      sourceCitation: "Lånekassen & Study in Norway",
    },
  },
  {
    code: "FI",
    name: "Finland",
    region: "Europe",
    degreeStepName: "Finland",
    labour: {
      agencyName: "Statistics Finland & Occupational Barometer (TE-palvelut)",
      officialUrl: "https://www.stat.fi/",
      summary: "Finland's Occupational Barometer (*Ammattibarometri*) and Statistics Finland track regional shortages across software engineering, mathematics, and research fields.",
      sourceCitation: "Statistics Finland & TE-palvelut",
    },
    aid: {
      programName: "Kela Student Financial Aid & Studyinfo.fi Scholarships",
      agency: "Kela & Finnish National Agency for Education",
      officialUrl: "https://www.studyinfo.fi/",
      secondaryProgramName: "Kela Student Aid",
      secondaryUrl: "https://www.kela.fi/web/en/students",
      summary: "Kela provides study grants, housing support, and government-guaranteed loans to qualifying Finnish residents; Studyinfo.fi integrates university tuition-waiver scholarships.",
      eligibility: [
        "Kela aid applies to Finnish citizens and qualifying permanent residents.",
        "Non-EU/EEA applicants can apply for university-specific tuition waivers and Finland Scholarships directly inside the Studyinfo.fi application.",
      ],
      requirements: [
        "Joint university application dossier, transcripts, and eligibility/residency verification.",
      ],
      applicationProcess: "Apply for study programs and institutional scholarships through studyinfo.fi; eligible residents apply for monthly grants via kela.fi.",
      sourceCitation: "Kela & Studyinfo.fi",
    },
  },
  {
    code: "DK",
    name: "Denmark",
    region: "Europe",
    degreeStepName: "Denmark",
    labour: {
      agencyName: "Statistics Denmark (Danmarks Statistik)",
      officialUrl: "https://www.dst.dk",
      summary: "Statistics Denmark and the Danish Agency for Labour Market and Recruitment publish employment figures and Positive Lists of skilled professions in demand.",
      sourceCitation: "Statistics Denmark (dst.dk)",
    },
    aid: {
      programName: "Statens Uddannelsesstøtte (SU) & Danish Government Scholarships",
      agency: "Danish Agency for Higher Education and Science",
      officialUrl: "https://studyindenmark.dk",
      secondaryProgramName: "minSU via Borger.dk",
      secondaryUrl: "https://www.borger.dk",
      summary: "SU provides monthly state education grants and loans to Danish and qualifying EU/EEA students; non-EU/EEA master's applicants are considered for university-administered tuition waivers.",
      eligibility: [
        "SU requires Danish citizenship or qualifying EU/EEA/permanent status.",
        "Danish Government Scholarships target non-EU/EEA full-degree applicants with strong academic records; applied directly through each university.",
      ],
      requirements: [
        "MitID login for minSU, or academic transcripts, language certificates, and university admission application.",
      ],
      applicationProcess: "Domestic/EU students apply via minSU on borger.dk; international applicants check university admissions pages listed on studyindenmark.dk.",
      sourceCitation: "Study in Denmark & SU (borger.dk)",
    },
  },
  {
    code: "CH",
    name: "Switzerland",
    region: "Europe",
    degreeStepName: "Switzerland",
    labour: {
      agencyName: "Federal Statistical Office (FSO) & SECO",
      officialUrl: "https://www.bfs.admin.ch/",
      summary: "FSO and SECO track Swiss employment, R&D workforce trends, and STEM skilled-worker demand indicators.",
      sourceCitation: "Swiss Federal Statistical Office (FSO)",
    },
    aid: {
      programName: "Cantonal Grants & Swiss Government Excellence Scholarships",
      agency: "SERI (State Secretariat for Education, Research and Innovation) & Cantons",
      officialUrl: "https://www.sbfi.admin.ch/",
      summary: "Domestic study grants (*Stipendien*) are administered at the cantonal level; SERI awards Swiss Government Excellence Scholarships for international postgraduate researchers and artists.",
      eligibility: [
        "Cantonal scholarships depend on parental/student income and canton of residence.",
        "Swiss Government Excellence Scholarships target international master's holders pursuing doctoral or postdoctoral research in Switzerland.",
      ],
      requirements: [
        "Research proposal, academic supervisor confirmation at a Swiss university, CV, and transcripts (for SERI).",
      ],
      applicationProcess: "Domestic students contact their canton's scholarship office (*Stipendienwesen*); international researchers check calls via the Swiss embassy and sbfi.admin.ch.",
      sourceCitation: "Swiss SERI (sbfi.admin.ch)",
    },
  },
  {
    code: "ES",
    name: "Spain",
    aliases: ["España"],
    region: "Europe",
    degreeStepName: "Spain",
    labour: {
      agencyName: "INE & SEPE (Servicio Público de Empleo Estatal)",
      officialUrl: "https://www.ine.es/",
      summary: "SEPE and INE track Spain's occupational labour market reports and hard-to-fill technical occupations.",
      sourceCitation: "INE & SEPE Spain",
    },
    aid: {
      programName: "Becas del Ministerio & MAEC-AECID Scholarships",
      agency: "Spanish Ministry of Education & AECID",
      officialUrl: "https://www.becaseducacion.gob.es/",
      secondaryProgramName: "MAEC-AECID International Grants",
      secondaryUrl: "https://www.aecid.es/",
      summary: "The Ministry of Education administers general state study grants (*becas*) for post-compulsory and university studies; MAEC-AECID funds international cooperation grants.",
      eligibility: [
        "General state scholarships cover Spanish and qualifying EU/long-term residents meeting academic and household income thresholds.",
        "AECID scholarships support citizens from partner countries for postgraduate study and research in Spain.",
      ],
      requirements: [
        "DNI/NIE, tax/income records, academic enrollment proof, and bank details.",
      ],
      applicationProcess: "Apply online via becaseducacion.gob.es during the annual spring/summer call, or check aecid.es for international fellowships.",
      sourceCitation: "Ministerio de Educación (becaseducacion.gob.es) & AECID",
    },
  },
  {
    code: "IT",
    name: "Italy",
    aliases: ["Italia"],
    region: "Europe",
    degreeStepName: "Italy",
    labour: {
      agencyName: "Istat & ANPAL (Excelsior Information System)",
      officialUrl: "https://www.istat.it/",
      summary: "Istat and the Unioncamere/ANPAL Excelsior system publish national hiring forecasts for engineering, ICT, and scientific roles.",
      sourceCitation: "Istat & ANPAL Italy",
    },
    aid: {
      programName: "Regional DSU Grants & Study in Italy (MAECI)",
      agency: "Regional Student Boards (DSU) & Italian Ministry of Foreign Affairs",
      officialUrl: "https://studyinitaly.esteri.it/",
      summary: "Italian financial aid combines regional need-based DSU grants (covering tuition waivers, housing, and meals) with national MAECI grants for foreign and Italian citizens abroad.",
      eligibility: [
        "Regional DSU scholarships assess household income (ISEE / ISEE Parificato) and academic merit credits (CFU).",
        "MAECI scholarships support international master's, PhD, and research applicants meeting age and language criteria.",
      ],
      requirements: [
        "ISEE / legalized family income certification, passport, university pre-enrollment, and transcripts.",
      ],
      applicationProcess: "Apply directly to the regional DSU body where your university is located (e.g., ER.GO, LazioDiSCo, EDISU) and check studyinitaly.esteri.it for MAECI calls.",
      sourceCitation: "MAECI · Study in Italy",
    },
  },
  {
    code: "PT",
    name: "Portugal",
    region: "Europe",
    degreeStepName: "Portugal",
    labour: {
      agencyName: "Statistics Portugal (INE) & IEFP",
      officialUrl: "https://www.ine.pt",
      summary: "Statistics Portugal and IEFP track national employment trends, graduate placement, and STEM workforce indicators.",
      sourceCitation: "Statistics Portugal (ine.pt)",
    },
    aid: {
      programName: "FCT Research Fellowships & DGES Social Action Grants (BeOn)",
      agency: "Fundação para a Ciência e a Tecnologia (FCT) & DGES",
      officialUrl: "https://www.fct.pt/",
      secondaryProgramName: "DGES Bolsas de Estudo",
      secondaryUrl: "https://www.dges.gov.pt/pt/pagina/bolsas-de-estudo",
      summary: "FCT funds doctoral and scientific research fellowships open internationally; DGES administers need-based annual higher education social action grants via BeOn.",
      eligibility: [
        "FCT doctoral fellowships are open internationally to eligible researchers.",
        "DGES grants support Portuguese, EU, and qualifying permanent-resident students meeting household income thresholds and academic progression.",
      ],
      requirements: [
        "University admission/research host confirmation, transcripts, and BeOn registration for DGES domestic social action grants.",
      ],
      applicationProcess: "Apply via active FCT calls at fct.pt, or submit domestic social action grant applications via dges.gov.pt.",
      sourceCitation: "FCT & DGES Portugal",
    },
  },
  {
    code: "PL",
    name: "Poland",
    aliases: ["Polska"],
    region: "Europe",
    degreeStepName: "Poland",
    labour: {
      agencyName: "Statistics Poland (GUS)",
      officialUrl: "https://stat.gov.pl",
      summary: "Statistics Poland (GUS) and the Occupational Barometer (*Barometr Zawodów*) publish regional demand data across engineering, programming, and analytics.",
      sourceCitation: "Statistics Poland (stat.gov.pl)",
    },
    aid: {
      programName: "NAWA Scholarships & Study in Poland",
      agency: "Polish National Agency for Academic Exchange (NAWA)",
      officialUrl: "https://programs.nawa.gov.pl",
      secondaryProgramName: "Study.gov.pl",
      secondaryUrl: "https://study.gov.pl",
      summary: "NAWA manages government scholarships such as the Stefan Banach Scholarship for STEM/engineering master's applicants from eligible partner countries and the Anders Programme.",
      eligibility: [
        "Stefan Banach Scholarship targets citizens of eligible developing/partner countries applying for master's studies in engineering, technology, agriculture, or exact sciences.",
        "Domestic students access university-level social and rector's merit stipends.",
      ],
      requirements: [
        "NAWA online application, bachelor's diploma/transcripts, passport, and language proficiency.",
      ],
      applicationProcess: "Register and apply through programs.nawa.gov.pl during active annual calls.",
      sourceCitation: "NAWA · Polish National Agency for Academic Exchange",
    },
  },
  {
    code: "AT",
    name: "Austria",
    aliases: ["Österreich"],
    region: "Europe",
    degreeStepName: "Austria",
    labour: {
      agencyName: "Statistics Austria & AMS",
      officialUrl: "https://www.statistik.at",
      summary: "Statistics Austria and the Public Employment Service (AMS) publish Austria's annual shortage occupation list (*Mangelberufsliste*) featuring engineering and IT fields.",
      sourceCitation: "Statistics Austria (statistik.at)",
    },
    aid: {
      programName: "Grants.at & OeAD Fellowships",
      agency: "OeAD (Austria's Agency for Education and Internationalisation)",
      officialUrl: "https://www.grants.at",
      secondaryProgramName: "Study in Austria",
      secondaryUrl: "https://studyinaustria.at",
      summary: "Grants.at is Austria's official comprehensive database for scholarships and research grants, including OeAD Ernst Mach grants and domestic *Studienbeihilfe*.",
      eligibility: [
        "Covers undergraduate, master's, doctoral, and postdoctoral researchers across Austrian universities and Universities of Applied Sciences.",
      ],
      requirements: [
        "Academic transcripts, CV, project/study outline, and host institution acceptance where specified.",
      ],
      applicationProcess: "Filter awards by nationality, degree level, and field on grants.at, and submit through oead.at or the listed funding authority.",
      sourceCitation: "OeAD · Grants.at",
    },
  },
  {
    code: "BE",
    name: "Belgium",
    region: "Europe",
    degreeStepName: "Belgium",
    labour: {
      agencyName: "Statbel & Regional Employment Services (VDAB / Forem / Actiris)",
      officialUrl: "https://statbel.fgov.be",
      summary: "Statbel and regional employment agencies publish Belgium's annual bottleneck occupation lists (*knelpuntberoepen*) highlighting strong demand in IT, data, and engineering.",
      sourceCitation: "Statbel (statbel.fgov.be)",
    },
    aid: {
      programName: "Master Mind / VLIR-UOS (Flanders) & ARES Grants (Wallonia-Brussels)",
      agency: "Flemish Government & Wallonia-Brussels Federation",
      officialUrl: "https://www.studyinflanders.be",
      secondaryProgramName: "ARES Development Grants",
      secondaryUrl: "https://www.ares-ac.be",
      summary: "Regional funding includes Master Mind merit scholarships and VLIR-UOS development grants in Flanders, plus ARES master's and training grants in French-speaking Belgium.",
      eligibility: [
        "Master Mind rewards high-achieving international master's applicants at participating Flemish universities.",
        "VLIR-UOS and ARES support citizens of targeted developing partner countries.",
      ],
      requirements: [
        "University admission application, academic transcripts, GPA/merit records, and reference letters.",
      ],
      applicationProcess: "Apply via a participating Flemish institution for Master Mind/VLIR-UOS, or via the GIRAF/ARES portal at ares-ac.be.",
      sourceCitation: "Study in Flanders & ARES Belgium",
    },
  },
  {
    code: "KE",
    name: "Kenya",
    region: "Africa",
    degreeStepName: "Kenya",
    labour: {
      agencyName: "Kenya National Bureau of Statistics (KNBS) & Ministry of Labour",
      officialUrl: "https://www.knbs.or.ke/",
      summary: "KNBS publishes Kenya's Economic Survey and quarterly labour force statistics tracking formal technology, engineering, and science employment.",
      sourceCitation: "Kenya National Bureau of Statistics (KNBS)",
    },
    aid: {
      programName: "Higher Education Loans Board (HELB) & Universities Fund",
      agency: "Higher Education Loans Board (HELB)",
      officialUrl: "https://www.helb.co.ke",
      summary: "HELB and the Universities Fund allocate government scholarships, student loans, and household-targeted bursaries to Kenyan students in recognized universities and TVET colleges.",
      eligibility: [
        "Must be a Kenyan citizen placed or admitted into a recognized local university or TVET institution.",
        "Support band (scholarship + loan + household contribution) is determined using the official Means Testing Instrument.",
      ],
      requirements: [
        "Kenyan National ID, KCSE index number, university/TVET admission letter, and parent/guardian ID and income details.",
      ],
      applicationProcess: "Apply online through the Higher Education Financing (HEF) / HELB student portal at helb.co.ke during the annual window.",
      sourceCitation: "Higher Education Loans Board (helb.co.ke)",
    },
  },
  {
    code: "NG",
    name: "Nigeria",
    region: "Africa",
    degreeStepName: "Nigeria",
    labour: {
      agencyName: "National Bureau of Statistics (NBS) & Federal Ministry of Labour",
      officialUrl: "https://nigerianstat.gov.ng/",
      summary: "Nigeria's NBS publishes quarterly Nigeria Labour Force Survey data covering youth employment, ICT, and technical sectors.",
      sourceCitation: "National Bureau of Statistics Nigeria",
    },
    aid: {
      programName: "Nigerian Education Loan Fund (NELFUND) & Federal Scholarship Board",
      agency: "NELFUND & Federal Ministry of Education",
      officialUrl: "https://nelf.gov.ng/",
      secondaryProgramName: "NELFUND Application Portal",
      secondaryUrl: "https://portal.nelf.gov.ng/",
      summary: "NELFUND administers interest-free student loans covering tuition and upkeep for Nigerian students in public tertiary institutions; the Federal Scholarship Board manages bilateral and merit awards.",
      eligibility: [
        "Must be a Nigerian citizen admitted to an eligible public university, polytechnic, college of education, or vocational institution.",
        "Federal Scholarship Board awards target high-performing Nigerian undergraduates and postgraduates.",
      ],
      requirements: [
        "JAMB registration number, National Identification Number (NIN), Bank Verification Number (BVN), and verified institutional enrollment.",
      ],
      applicationProcess: "Create an account on the official NELFUND portal (nelf.gov.ng / portal.nelf.gov.ng) for loans, or check education.gov.ng for bilateral scholarship announcements.",
      sourceCitation: "NELFUND (nelf.gov.ng) & Federal Ministry of Education",
    },
  },
  {
    code: "GH",
    name: "Ghana",
    region: "Africa",
    degreeStepName: "Ghana",
    labour: {
      agencyName: "Ghana Statistical Service (GSS)",
      officialUrl: "https://statsghana.gov.gh/",
      summary: "Ghana Statistical Service publishes national labour force surveys and Annual Household Income and Expenditure employment breakdowns.",
      sourceCitation: "Ghana Statistical Service (statsghana.gov.gh)",
    },
    aid: {
      programName: "Ghana Scholarships Secretariat & Students Loan Trust Fund (SLTF)",
      agency: "Ghana Scholarships Secretariat & SLTF",
      officialUrl: "https://scholarships.gov.gh",
      secondaryProgramName: "Students Loan Trust Fund (SLTF)",
      secondaryUrl: "https://sltf.gov.gh",
      summary: "The Scholarships Secretariat administers local, district-level, and bilateral foreign awards; SLTF provides student loans to Ghanaian tertiary students.",
      eligibility: [
        "Must be a Ghanaian citizen enrolled in an accredited public or private tertiary institution (for SLTF/local bursaries) or applying under announced bilateral calls.",
      ],
      requirements: [
        "Ghana Card, admission/enrollment letter, academic transcripts, and guarantor details (for SLTF).",
      ],
      applicationProcess: "Apply online via scholarships.gov.gh (for merit/district/foreign awards) or sltf.gov.gh (for tertiary student loans).",
      sourceCitation: "Ghana Scholarships Secretariat & SLTF",
    },
  },
  {
    code: "EG",
    name: "Egypt",
    region: "Africa",
    degreeStepName: "Egypt",
    labour: {
      agencyName: "CAPMAS (Central Agency for Public Mobilization and Statistics)",
      officialUrl: "https://www.capmas.gov.eg/",
      summary: "CAPMAS publishes Egypt's quarterly labour force statistics and technical workforce indicators.",
      sourceCitation: "CAPMAS Egypt",
    },
    aid: {
      programName: "Ministry of Higher Education · Central Department for Missions",
      agency: "Ministry of Higher Education and Scientific Research (MHESR)",
      officialUrl: "https://cdm.mohesr.gov.eg/",
      secondaryProgramName: "CDM Electronic Application Services",
      secondaryUrl: "https://eservices.cdm.edu.eg/",
      summary: "Provides subsidized public university education, university social solidarity fee waivers, and competitive national postgraduate/external mission scholarships.",
      eligibility: [
        "Internal scholarships and fee support apply to Egyptian citizens enrolled in public/national universities; external missions target outstanding graduates and faculty.",
      ],
      requirements: [
        "National ID, academic transcripts, language scores (for external missions), and campus social solidarity documentation if need-based.",
      ],
      applicationProcess: "Monitor official announcements at cdm.mohesr.gov.eg and apply via eservices.cdm.edu.eg when calls open.",
      sourceCitation: "Central Department for Missions · MHESR Egypt",
    },
  },
  {
    code: "MA",
    name: "Morocco",
    region: "Africa",
    degreeStepName: "Morocco",
    labour: {
      agencyName: "Haut-Commissariat au Plan (HCP)",
      officialUrl: "https://www.hcp.ma/",
      summary: "Morocco's HCP publishes national employment surveys and youth/graduate labour market reports.",
      sourceCitation: "Haut-Commissariat au Plan (hcp.ma)",
    },
    aid: {
      programName: "ONOUSC National Grants (Bourses d'études)",
      agency: "Office National des Œuvres Universitaires, Sociales et Culturelles",
      officialUrl: "https://www.onousc.ma",
      summary: "ONOUSC administers national university study grants (*bourses d'études*), student housing, dining, and medical support across Moroccan higher education.",
      eligibility: [
        "Moroccan Baccalaureate holders and enrolled higher education students assessed on household income and academic progression.",
      ],
      requirements: [
        "National ID (CIN), Baccalaureate/enrollment record, and household income documentation via the Minhaty/ONOUSC system.",
      ],
      applicationProcess: "Submit applications through the official national scholarship portal and track grant disbursement at onousc.ma.",
      sourceCitation: "ONOUSC Morocco (onousc.ma)",
    },
  },
  {
    code: "ET",
    name: "Ethiopia",
    region: "Africa",
    degreeStepName: "Ethiopia",
    labour: {
      agencyName: "Ethiopian Statistical Service (ESS)",
      officialUrl: "https://ess.gov.et/",
      summary: "ESS publishes national labour force and urban employment surveys covering technical and STEM fields.",
      sourceCitation: "Ethiopian Statistical Service (ess.gov.et)",
    },
    aid: {
      programName: "Ministry of Education Higher Education Placement & Cost-Sharing",
      agency: "Ministry of Education (MoE Ethiopia)",
      officialUrl: "https://www.moe.gov.et",
      summary: "Coordinates public university placements, tuition/boarding cost-sharing agreements, and government higher education scholarships.",
      eligibility: [
        "Ethiopian students placed in public higher education institutions via national entrance examinations.",
      ],
      requirements: [
        "National exam credentials, university placement records, and cost-sharing agreement forms.",
      ],
      applicationProcess: "Check official notices and placement schedules at moe.gov.et and your assigned public university.",
      sourceCitation: "Ministry of Education Ethiopia (moe.gov.et)",
    },
  },
  {
    code: "TZ",
    name: "Tanzania",
    region: "Africa",
    degreeStepName: "Tanzania",
    labour: {
      agencyName: "National Bureau of Statistics (NBS Tanzania)",
      officialUrl: "https://www.nbs.go.tz/",
      summary: "NBS Tanzania publishes national integrated labour force surveys and formal employment trends.",
      sourceCitation: "National Bureau of Statistics Tanzania",
    },
    aid: {
      programName: "Higher Education Students' Loans Board (HESLB)",
      agency: "HESLB (Mainland) & ZHESLB (Zanzibar)",
      officialUrl: "https://olas.heslb.go.tz",
      secondaryProgramName: "HESLB Main Portal",
      secondaryUrl: "https://www.heslb.go.tz",
      summary: "HESLB administers higher education student loans and grants through OLAMS, prioritizing priority STEM, engineering, health, and education fields.",
      eligibility: [
        "Tanzanian citizens admitted to accredited higher education institutions who demonstrate financial need.",
      ],
      requirements: [
        "Form Four/Six index numbers, NIDA national ID, birth certificate, and guarantor/parent documentation.",
      ],
      applicationProcess: "Apply online via OLAMS at olas.heslb.go.tz during the annual application window (or zolas.zheslb.go.tz for Zanzibar).",
      sourceCitation: "HESLB Tanzania (heslb.go.tz)",
    },
  },
  {
    code: "UG",
    name: "Uganda",
    region: "Africa",
    degreeStepName: "Uganda",
    labour: {
      agencyName: "Uganda Bureau of Statistics (UBOS)",
      officialUrl: "https://www.ubos.org/",
      summary: "UBOS publishes national labour force surveys and STEM/technical workforce indicators.",
      sourceCitation: "Uganda Bureau of Statistics (ubos.org)",
    },
    aid: {
      programName: "Higher Education Students' Financing Board (HESFB) & MoES",
      agency: "Ministry of Education and Sports & HESFB",
      officialUrl: "https://www.education.go.ug/",
      summary: "HESFB under the Ministry of Education and Sports provides student loans and scholarships for accredited STEM and priority undergraduate degree and diploma programs.",
      eligibility: [
        "Ugandan citizens admitted to an accredited degree or diploma program at a chartered university or recognized tertiary institution, with financial need.",
      ],
      requirements: [
        "National ID, UACE/UCE results, university admission letter, and guarantor/household details.",
      ],
      applicationProcess: "Check annual HESFB student loan announcements through the Ministry of Education and Sports portal at education.go.ug.",
      sourceCitation: "Ministry of Education and Sports Uganda (education.go.ug)",
    },
  },
  {
    code: "RW",
    name: "Rwanda",
    region: "Africa",
    degreeStepName: "Rwanda",
    labour: {
      agencyName: "National Institute of Statistics of Rwanda (NISR)",
      officialUrl: "https://statistics.gov.rw/",
      summary: "NISR publishes quarterly Labour Force Survey reports tracking STEM, ICT, and engineering employment across Rwanda.",
      sourceCitation: "National Institute of Statistics of Rwanda (NISR)",
    },
    aid: {
      programName: "Higher Education Council (HEC) Loans & Bursaries",
      agency: "Higher Education Council (HEC)",
      officialUrl: "https://www.hec.gov.rw",
      summary: "HEC administers public study loans, national STEM bursaries, and bilateral scholarships for Rwandan students.",
      eligibility: [
        "Rwandan citizens admitted to public or eligible partner higher education programs meeting academic and socio-economic criteria.",
      ],
      requirements: [
        "National ID, secondary school certificate, admission letter, and HEC MIS portal registration.",
      ],
      applicationProcess: "Apply through the HEC portal at hec.gov.rw when study loan and bilateral scholarship calls open.",
      sourceCitation: "Higher Education Council Rwanda (hec.gov.rw)",
    },
  },
  {
    code: "JP",
    name: "Japan",
    region: "Asia",
    degreeStepName: "Japan",
    labour: {
      agencyName: "Statistics Bureau of Japan (SBJ) & MHLW",
      officialUrl: "https://www.stat.go.jp/english/",
      summary: "SBJ and the Ministry of Health, Labour and Welfare (MHLW) publish monthly labour force surveys and active job-openings-to-applicants ratios across engineering and IT.",
      sourceCitation: "Statistics Bureau of Japan & MHLW",
    },
    aid: {
      programName: "MEXT Government Scholarships & JASSO Aid",
      agency: "MEXT & Japan Student Services Organization (JASSO)",
      officialUrl: "https://www.studyinjapan.go.jp",
      secondaryProgramName: "JASSO Student Services",
      secondaryUrl: "https://www.jasso.go.jp",
      summary: "MEXT awards full government scholarships (tuition, monthly stipend, airfare) to international undergraduate, research, and technical college students; JASSO handles domestic grants/loans and privately-financed international support.",
      eligibility: [
        "MEXT Embassy or University Recommendation is open to international applicants meeting age, nationality, and academic criteria.",
        "JASSO scholarships support domestic Japanese learners and eligible privately-financed international students.",
      ],
      requirements: [
        "Academic transcripts, study/research plan, health certificate, and embassy or university screening.",
      ],
      applicationProcess: "Check embassy-recommended MEXT schedules via your local Japanese embassy and studyinjapan.go.jp, or JASSO options via your Japanese university.",
      sourceCitation: "Study in Japan (MEXT) & JASSO",
    },
  },
  {
    code: "KR",
    name: "South Korea",
    aliases: ["Korea", "Republic of Korea"],
    region: "Asia",
    degreeStepName: "South Korea",
    labour: {
      agencyName: "Statistics Korea (KOSTAT)",
      officialUrl: "https://kostat.go.kr",
      summary: "Statistics Korea (KOSTAT) publishes monthly economically active population surveys and STEM industry employment figures.",
      sourceCitation: "Statistics Korea (kostat.go.kr)",
    },
    aid: {
      programName: "Global Korea Scholarship (GKS) & KOSAF Domestic Aid",
      agency: "NIIED (Ministry of Education) & Korea Student Aid Foundation",
      officialUrl: "https://www.studyinkorea.go.kr",
      summary: "NIIED administers the Global Korea Scholarship (GKS) covering tuition, living stipend, and Korean language training for international undergraduate and graduate students.",
      eligibility: [
        "GKS is open to citizens of eligible partner countries who hold strong academic records (typically top 20% or GPA ≥ 80%) and meet age/health rules.",
      ],
      requirements: [
        "Application dossier, academic transcripts, study plan, personal statement, and recommendations via Embassy or University track.",
      ],
      applicationProcess: "Apply through studyinkorea.go.kr via either the Embassy Track (spring/autumn) or University Track.",
      sourceCitation: "NIIED · Study in Korea (studyinkorea.go.kr)",
    },
  },
  {
    code: "SG",
    name: "Singapore",
    region: "Asia",
    degreeStepName: "Singapore",
    labour: {
      agencyName: "Ministry of Manpower (MOM) & SingStat",
      officialUrl: "https://stats.mom.gov.sg/",
      summary: "Singapore's Ministry of Manpower publishes annual Labour Market Reports and Job Vacancies Reports highlighting strong demand in infocomm technology, AI, and engineering.",
      sourceCitation: "Singapore Ministry of Manpower (stats.mom.gov.sg)",
    },
    aid: {
      programName: "Scholarships@Gov & MOE Tuition Grants / Bursaries",
      agency: "Public Service Division & Ministry of Education Singapore",
      officialUrl: "https://www.scholarships.gov.sg",
      secondaryProgramName: "Singapore Ministry of Education",
      secondaryUrl: "https://www.moe.gov.sg",
      summary: "Scholarships@Gov centralizes public-sector undergraduate and postgraduate sponsorships; MOE administers Tuition Grants and higher-education bursaries.",
      eligibility: [
        "MOE Bursaries apply to Singapore Citizens at autonomous universities/polytechnics/ITE based on household income.",
        "Tuition Grants and Scholarships@Gov cover Singapore Citizens and (for select awards) PRs/international applicants.",
      ],
      requirements: [
        "Singpass authentication (for residents), academic records, CCA achievements, and interviews.",
      ],
      applicationProcess: "Explore and apply to public agency awards via scholarships.gov.sg, and check moe.gov.sg for Tuition Grant and bursary rules.",
      sourceCitation: "Scholarships@Gov & MOE Singapore",
    },
  },
  {
    code: "MY",
    name: "Malaysia",
    region: "Asia",
    degreeStepName: "Malaysia",
    labour: {
      agencyName: "Department of Statistics Malaysia (DOSM)",
      officialUrl: "https://www.dosm.gov.my",
      summary: "DOSM publishes Malaysia's Labour Force Statistics and TalentCorp's Critical Occupations List tracking demand in engineering, data, and software.",
      sourceCitation: "Department of Statistics Malaysia (dosm.gov.my)",
    },
    aid: {
      programName: "MoHE Scholarships & JPA Federal Sponsorships",
      agency: "Ministry of Higher Education (MoHE) & Public Service Department (JPA)",
      officialUrl: "https://www.mohe.gov.my",
      secondaryProgramName: "JPA Official Portal",
      secondaryUrl: "https://www.jpa.gov.my",
      summary: "MoHE manages Malaysian higher education scholarships (including MIS for international students) and PTPTN student loans; JPA awards federal sponsorships for domestic and overseas study.",
      eligibility: [
        "JPA sponsorships and PTPTN loans cover Malaysian citizens meeting SPM/university admission and income/merit criteria.",
        "Malaysian International Scholarship (MIS) supports eligible international postgraduate applicants.",
      ],
      requirements: [
        "MyKad / Passport, SPM or degree transcripts, university offer letter, and online portal submission.",
      ],
      applicationProcess: "Check active scholarship calls at mohe.gov.my and jpa.gov.my.",
      sourceCitation: "MoHE & JPA Malaysia",
    },
  },
  {
    code: "ID",
    name: "Indonesia",
    region: "Asia",
    degreeStepName: "Indonesia",
    labour: {
      agencyName: "BPS-Statistics Indonesia",
      officialUrl: "https://www.bps.go.id",
      summary: "BPS publishes Indonesia's National Labor Force Survey (SAKERNAS) tracking employment across digital technology, engineering, and scientific industries.",
      sourceCitation: "BPS-Statistics Indonesia (bps.go.id)",
    },
    aid: {
      programName: "LPDP Scholarships & Beasiswa Pendidikan Indonesia (BPI)",
      agency: "Ministry of Finance (LPDP) & Ministry of Education",
      officialUrl: "https://lpdp.kemenkeu.go.id",
      secondaryProgramName: "Beasiswa Unggulan Portal",
      secondaryUrl: "https://beasiswaunggulan.kemendikdasmen.go.id/",
      summary: "LPDP provides fully funded master's and doctoral scholarships domestically and abroad; BPI and KIP Kuliah support Indonesian undergraduate and postgraduate learners.",
      eligibility: [
        "Indonesian citizens meeting GPA, English/language proficiency, and destination-university criteria.",
        "Includes targeted equity, STEM/strategic, and regular tracks.",
      ],
      requirements: [
        "KTP, academic transcripts, language certificate (IELTS/TOEFL), recommendation letters, and study/contribution essay.",
      ],
      applicationProcess: "Apply online at lpdp.kemenkeu.go.id during Batch 1 or Batch 2 annual windows.",
      sourceCitation: "LPDP Indonesia (lpdp.kemenkeu.go.id)",
    },
  },
  {
    code: "PH",
    name: "Philippines",
    region: "Asia",
    degreeStepName: "Philippines",
    labour: {
      agencyName: "Philippine Statistics Authority (PSA)",
      officialUrl: "https://psa.gov.ph",
      summary: "PSA publishes monthly and quarterly Labor Force Surveys tracking IT-BPM, engineering, and scientific employment.",
      sourceCitation: "Philippine Statistics Authority (psa.gov.ph)",
    },
    aid: {
      programName: "DOST-SEI Science & Technology Scholarships & CHED Aid",
      agency: "DOST-SEI & Commission on Higher Education (CHED)",
      officialUrl: "https://sei.dost.gov.ph",
      secondaryProgramName: "CHED Portal",
      secondaryUrl: "https://ched.gov.ph",
      summary: "DOST-SEI awards merit and RA 7687 undergraduate/graduate scholarships specifically for science, technology, engineering, and mathematics; CHED administers UniFAST and national tertiary grants.",
      eligibility: [
        "Filipino citizens pursuing priority S&T degree programs at accredited universities (for DOST-SEI) or eligible tertiary programs (for CHED).",
      ],
      requirements: [
        "School records/grades, birth certificate, household income proof (for RA 7687), and qualifying examination.",
      ],
      applicationProcess: "Apply during the annual DOST-SEI undergraduate or graduate scholarship cycle at sei.dost.gov.ph, or check ched.gov.ph.",
      sourceCitation: "DOST-SEI & CHED Philippines",
    },
  },
  {
    code: "VN",
    name: "Vietnam",
    region: "Asia",
    degreeStepName: "Vietnam",
    labour: {
      agencyName: "National Statistics Office of Vietnam (NSO / GSO)",
      officialUrl: "https://www.nso.gov.vn/",
      summary: "NSO publishes Vietnam's quarterly labour and employment reports tracking engineering, electronics, and software growth.",
      sourceCitation: "National Statistics Office of Vietnam (nso.gov.vn)",
    },
    aid: {
      programName: "VIED Government Scholarships",
      agency: "Ministry of Education and Training (MOET · VIED)",
      officialUrl: "https://tuyensinh.vied.vn",
      secondaryProgramName: "MOET Portal",
      secondaryUrl: "https://en.moet.gov.vn",
      summary: "VIED administers bilateral government-to-government scholarships, national study-abroad fellowships, and inbound awards.",
      eligibility: [
        "Vietnamese citizens meeting academic, language, and bilateral agreement criteria (or foreign nationals under bilateral inbound quotas).",
      ],
      requirements: [
        "Online registration at tuyensinh.vied.vn, transcripts, health certificate, and language scores.",
      ],
      applicationProcess: "Register and submit applications on tuyensinh.vied.vn according to annual MOET/VIED announcements.",
      sourceCitation: "VIED · Ministry of Education and Training Vietnam",
    },
  },
  {
    code: "TH",
    name: "Thailand",
    region: "Asia",
    degreeStepName: "Thailand",
    labour: {
      agencyName: "National Statistical Office of Thailand (NSO)",
      officialUrl: "https://www.nso.go.th",
      summary: "NSO publishes Thailand's Labour Force Survey and digital/engineering workforce indicators.",
      sourceCitation: "National Statistical Office of Thailand (nso.go.th)",
    },
    aid: {
      programName: "MHESI Grants & Royal Thai Government (OCSC) Scholarships",
      agency: "Ministry of Higher Education, Science, Research and Innovation & OCSC",
      officialUrl: "https://www.mhesi.go.th",
      secondaryProgramName: "OCSC Scholarships",
      secondaryUrl: "https://www.ocsc.go.th",
      summary: "MHESI coordinates higher education research and STEM fellowships, while OCSC administers Royal Thai Government scholarships for domestic and overseas study.",
      eligibility: [
        "Thai nationals meeting GPA and competitive exam criteria for OCSC/MHESI awards; select MHESI/TIPP programs support international scholars.",
      ],
      requirements: [
        "National ID, transcripts, exam/language scores, and application through OCSC or MHESI.",
      ],
      applicationProcess: "Monitor scholarship announcements at ocsc.go.th and mhesi.go.th.",
      sourceCitation: "MHESI & OCSC Thailand",
    },
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    aliases: ["UAE"],
    region: "Middle East",
    degreeStepName: "United Arab Emirates",
    labour: {
      agencyName: "Federal Competitiveness and Statistics Centre (FCSC)",
      officialUrl: "https://fcsc.gov.ae",
      summary: "FCSC publishes UAE labour force statistics and national knowledge-economy indicators across AI, aerospace, and clean energy.",
      sourceCitation: "Federal Competitiveness and Statistics Centre (fcsc.gov.ae)",
    },
    aid: {
      programName: "UAE Ministry of Education Scholarships",
      agency: "Ministry of Education (MoE UAE)",
      officialUrl: "https://www.moe.gov.ae",
      summary: "Manages federal merit-based scholarships for Emirati students at approved domestic and international universities, alongside institutional scholarships at federal universities.",
      eligibility: [
        "Federal MoE external/internal scholarships generally serve Emirati citizens meeting high school/university GPA and admission standards; international students apply directly to UAE university merit awards.",
      ],
      requirements: [
        "Emirates ID / passport, official transcripts, university acceptance letter, and English proficiency.",
      ],
      applicationProcess: "Apply through the Ministry of Education portal at moe.gov.ae or check financial aid pages at federal universities.",
      sourceCitation: "Ministry of Education UAE (moe.gov.ae)",
    },
  },
  {
    code: "SA",
    name: "Saudi Arabia",
    region: "Middle East",
    degreeStepName: "Saudi Arabia",
    labour: {
      agencyName: "General Authority for Statistics (GASTAT)",
      officialUrl: "https://www.stats.gov.sa",
      summary: "GASTAT publishes quarterly Labour Market Statistics tracking Vision 2030 growth across engineering, energy, and digital sectors.",
      sourceCitation: "General Authority for Statistics Saudi Arabia",
    },
    aid: {
      programName: "Ministry of Education & Custodian of the Two Holy Mosques Scholarship",
      agency: "Ministry of Education Saudi Arabia",
      officialUrl: "https://safeer2.moe.gov.sa",
      secondaryProgramName: "MoE Saudi Arabia",
      secondaryUrl: "https://www.moe.gov.sa",
      summary: "Provides public university stipends for domestic students and the Custodian of the Two Holy Mosques Scholarship Program (Safeer 2) for studying abroad at top global universities, plus Study in Saudi Arabia inbound awards.",
      eligibility: [
        "Safeer 2 covers Saudi citizens admitted to approved global universities and fields.",
        "Inbound international applicants can apply through the Study in Saudi Arabia platform.",
      ],
      requirements: [
        "National ID / passport, unconditional admission from an approved university, and academic transcripts.",
      ],
      applicationProcess: "Submit applications online via safeer2.moe.gov.sa or moe.gov.sa.",
      sourceCitation: "Ministry of Education Saudi Arabia (safeer2.moe.gov.sa)",
    },
  },
  {
    code: "BR",
    name: "Brazil",
    aliases: ["Brasil"],
    region: "Latin America & Caribbean",
    degreeStepName: "Brazil",
    labour: {
      agencyName: "IBGE & Ministério do Trabalho e Emprego (CAGED)",
      officialUrl: "https://www.ibge.gov.br/",
      summary: "IBGE (PNAD Contínua) and CAGED publish official national employment and formal hiring figures across engineering, technology, and scientific research.",
      sourceCitation: "IBGE & Ministério do Trabalho e Emprego",
    },
    aid: {
      programName: "Portal Único (FIES / ProUni / Sisu) & CAPES Research Grants",
      agency: "Ministry of Education (MEC) & CAPES / CNPq",
      officialUrl: "https://acessounico.mec.gov.br/",
      secondaryProgramName: "CAPES Postgraduate Portal",
      secondaryUrl: "https://www.gov.br/capes",
      summary: "Public federal and state universities in Brazil are tuition-free; FIES/ProUni support private-institution tuition, while PNAES provides socio-economic aid and CAPES/CNPq fund research fellowships.",
      eligibility: [
        "FIES and ProUni use ENEM exam scores and household per-capita income criteria for Brazilian residents.",
        "CAPES/CNPq fund master's, doctoral, and scientific initiation researchers.",
      ],
      requirements: [
        "CPF, ENEM score report, household income proof, and institutional enrollment.",
      ],
      applicationProcess: "Apply during MEC selection rounds via acessounico.mec.gov.br, or through your graduate program for CAPES/CNPq.",
      sourceCitation: "MEC Portal Único & CAPES Brazil",
    },
  },
  {
    code: "MX",
    name: "Mexico",
    aliases: ["México"],
    region: "Latin America & Caribbean",
    degreeStepName: "Mexico",
    labour: {
      agencyName: "INEGI & STPS",
      officialUrl: "https://www.inegi.org.mx/",
      summary: "INEGI (ENOE) and STPS publish national employment and professional-career labour market reports.",
      sourceCitation: "INEGI & STPS Mexico",
    },
    aid: {
      programName: "Becas Benito Juárez & SECIHTI (formerly CONAHCYT) Fellowships",
      agency: "Coordinación Nacional de Becas & SECIHTI",
      officialUrl: "https://www.gob.mx/becasbenitojuarez",
      secondaryProgramName: "SECIHTI Scholarships Portal",
      secondaryUrl: "https://secihti.mx/becas-al-extranjero/",
      summary: "Provides federal educational retention grants (*Benito Juárez* / *Jóvenes Escribiendo el Futuro*) for public school and university students, plus SECIHTI fellowships for postgraduate STEM research.",
      eligibility: [
        "Federal retention scholarships prioritize students enrolled in public schools/universities from lower-income households.",
        "SECIHTI supports admitted students in accredited national and approved international postgraduate programs.",
      ],
      requirements: [
        "CURP, proof of school/university enrollment, and institutional registration.",
      ],
      applicationProcess: "Check active calls via gob.mx/becasbenitojuarez and secihti.mx.",
      sourceCitation: "Gobierno de México · Becas Benito Juárez & SECIHTI",
    },
  },
  {
    code: "CL",
    name: "Chile",
    region: "Latin America & Caribbean",
    degreeStepName: "Chile",
    labour: {
      agencyName: "INE Chile & MiFuturo (MINEDUC)",
      officialUrl: "https://www.ine.gob.cl",
      summary: "INE Chile publishes national employment surveys, while MINEDUC's MiFuturo portal tracks graduate employability and median income by degree.",
      sourceCitation: "INE Chile (ine.gob.cl)",
    },
    aid: {
      programName: "Gratuidad, State Scholarships & CAE",
      agency: "Ministry of Education (MINEDUC) & Comisión Ingresa",
      officialUrl: "https://portal.beneficiosestudiantiles.cl",
      secondaryProgramName: "Comisión Ingresa (CAE)",
      secondaryUrl: "https://www.ingresa.cl",
      summary: "Administers free higher education tuition (*Gratuidad*), national merit/need scholarships (*Beca Bicentenario*, *BEA*), and state-guaranteed student loans (CAE) via FUAS.",
      eligibility: [
        "Chilean citizens and qualifying permanent residents meeting socio-economic decile/percentile thresholds (e.g., lowest 60% for Gratuidad) and academic criteria.",
      ],
      requirements: [
        "Single Socioeconomic Accreditation Form (FUAS), RUT, and accredited university enrollment.",
      ],
      applicationProcess: "Complete the FUAS form online at beneficiosestudiantiles.cl during the official application window.",
      sourceCitation: "MINEDUC Chile · Beneficios Estudiantiles",
    },
  },
  {
    code: "CO",
    name: "Colombia",
    region: "Latin America & Caribbean",
    degreeStepName: "Colombia",
    labour: {
      agencyName: "DANE & Observatorio Laboral para la Educación",
      officialUrl: "https://www.dane.gov.co",
      summary: "DANE and the Ministry of Education's Labour Observatory publish graduate employment rates and sector labour trends.",
      sourceCitation: "DANE Colombia (dane.gov.co)",
    },
    aid: {
      programName: "ICETEX Educational Credits & Scholarships",
      agency: "ICETEX",
      officialUrl: "https://www.icetex.gov.co",
      summary: "ICETEX manages subsidized educational credits, *Generación E* / *Política de Gratuidad* support, and international scholarships for Colombian students.",
      eligibility: [
        "Colombian citizens meeting SISBEN socio-economic or academic merit criteria for domestic credits and international exchange calls.",
      ],
      requirements: [
        "Cédula de ciudadanía, Saber 11 / academic records, and university admission proof.",
      ],
      applicationProcess: "Apply online at icetex.gov.co according to semester and international call calendars.",
      sourceCitation: "ICETEX Colombia (icetex.gov.co)",
    },
  },
  {
    code: "AR",
    name: "Argentina",
    region: "Latin America & Caribbean",
    degreeStepName: "Argentina",
    labour: {
      agencyName: "INDEC",
      officialUrl: "https://www.indec.gob.ar",
      summary: "INDEC publishes Argentina's Permanent Household Survey (EPH) covering national employment and technology sector labour trends.",
      sourceCitation: "INDEC Argentina (indec.gob.ar)",
    },
    aid: {
      programName: "Becas Progresar & Tuition-Free Public Universities",
      agency: "Secretaría de Educación · Ministerio de Capital Humano",
      officialUrl: "https://www.argentina.gob.ar/educacion/progresar",
      summary: "National public universities in Argentina are tuition-free; Becas Progresar provides monthly stipends to support secondary, tertiary, and university completion.",
      eligibility: [
        "Argentine citizens or qualifying residents meeting age brackets, academic progress rules, and household income limits (typically up to 3x SMVM).",
      ],
      requirements: [
        "DNI, CUIL, Mi Argentina account, and institutional enrollment certification.",
      ],
      applicationProcess: "Register via argentina.gob.ar/educacion/progresar during the annual enrollment calls.",
      sourceCitation: "Argentina.gob.ar · Becas Progresar",
    },
  },
  {
    code: "PE",
    name: "Peru",
    aliases: ["Perú"],
    region: "Latin America & Caribbean",
    degreeStepName: "Peru",
    labour: {
      agencyName: "INEI & Ministerio de Trabajo (MTPE)",
      officialUrl: "https://www.inei.gob.pe",
      summary: "INEI and MTPE's *Ponte en Carrera* publish employment indicators and graduate demand across engineering and computing.",
      sourceCitation: "INEI Peru (inei.gob.pe)",
    },
    aid: {
      programName: "PRONABEC (Beca 18 & Postgraduate Scholarships)",
      agency: "PRONABEC · Ministry of Education Peru",
      officialUrl: "https://www.gob.pe/pronabec",
      summary: "PRONABEC administers comprehensive national scholarships—including Beca 18 for high-achieving low-income youth and Beca Generación del Bicentenario for graduate study—plus educational credits.",
      eligibility: [
        "Peruvian citizens meeting academic rank (e.g., upper third/fifth) and socio-economic vulnerability criteria (SISFOH) for Beca 18.",
      ],
      requirements: [
        "DNI, secondary/university transcripts, and admission or pre-selection exam via PRONABEC.",
      ],
      applicationProcess: "Apply online through the official PRONABEC portal at gob.pe/pronabec during annual contest phases.",
      sourceCitation: "PRONABEC Peru (gob.pe/pronabec)",
    },
  },
];

export const ALL_COUNTRIES_LIST: string[] = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia",
  "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus",
  "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil",
  "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada",
  "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo",
  "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czechia", "Democratic Republic of the Congo", "Denmark",
  "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea",
  "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia",
  "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau",
  "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq",
  "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati",
  "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya",
  "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali",
  "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco",
  "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal",
  "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway", "Oman",
  "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines",
  "Poland", "Portugal", "Qatar", "Romania", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia",
  "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia",
  "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia",
  "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka",
  "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania",
  "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey",
  "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom",
  "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
  "Yemen", "Zambia", "Zimbabwe",
];

export function findCountryProfile(input: string): CountryProfile | null {
  const q = input.trim().toLowerCase();
  if (!q) return null;
  for (const profile of COUNTRY_PROFILES) {
    if (profile.name.toLowerCase() === q || profile.code.toLowerCase() === q) return profile;
    if (profile.aliases?.some((a) => a.toLowerCase() === q)) return profile;
  }
  return null;
}

export interface CareerSourceFacts {
  typicalEntryEducation: string;
  medianPayUS?: string;
  outlookTextUS: string;
  keyDuties: string;
}

export const CAREER_OFFICIAL_FACTS: Record<string, CareerSourceFacts> = {
  "biomedical-engineer": {
    typicalEntryEducation: "Bachelor's degree",
    medianPayUS: "$109,370 / yr (May 2025)",
    outlookTextUS: "+8% projected U.S. growth (2025–2035), much faster than average.",
    keyDuties: "Design, test, and evaluate biomedical equipment, prosthetics, sensors, and medical systems with clinicians.",
  },
  "environmental-scientist": {
    typicalEntryEducation: "Bachelor's degree",
    medianPayUS: "$82,220 / yr (May 2025)",
    outlookTextUS: "+6% projected U.S. growth (2025–2035), faster than average.",
    keyDuties: "Collect and analyze environmental samples (water, soil, air) to advise communities and policy on environmental hazards.",
  },
  "ux-designer": {
    typicalEntryEducation: "Bachelor's degree",
    medianPayUS: "$99,520 / yr (May 2025, Web Developers & Digital Designers)",
    outlookTextUS: "+5% projected U.S. growth (2025–2035), faster than average.",
    keyDuties: "Design and test digital interfaces, layout structure, accessibility, and user flows across websites and applications.",
  },
  "robotics-engineer": {
    typicalEntryEducation: "Bachelor's degree (Mechanical / Robotics engineering)",
    medianPayUS: "$104,110 / yr (May 2025, Mechanical Engineers comparison)",
    outlookTextUS: "+11% projected U.S. growth (2025–2035, Mechanical Engineers comparison), much faster than average.",
    keyDuties: "Design, build, and test electromechanical systems, actuators, sensors, and automated control mechanisms.",
  },
  "data-journalist": {
    typicalEntryEducation: "Bachelor's degree",
    medianPayUS: "$62,200 / yr (May 2025, News Analysts, Reporters & Journalists)",
    outlookTextUS: "Long-term U.S. newsroom employment varies by media format; data/digital storytelling skills remain in demand.",
    keyDuties: "Research public records, verify statistical evidence, and communicate accurate findings in clear articles and charts.",
  },
  "conservation-technologist": {
    typicalEntryEducation: "Bachelor's degree",
    medianPayUS: "$73,010 / yr (May 2025, Conservation Scientists)",
    outlookTextUS: "+4%–5% projected U.S. growth (2025–2035, Conservation Scientists comparison).",
    keyDuties: "Monitor forests, watersheds, and habitats using mapping tools, field instruments, and ecological data.",
  },
  "computational-astrophysicist": {
    typicalEntryEducation: "Doctoral or professional degree (for research roles)",
    medianPayUS: "$172,250 / yr (May 2025, Physicists)",
    outlookTextUS: "+7% projected U.S. growth (2025–2035, Physicists & Astronomers), much faster than average.",
    keyDuties: "Analyze observational telescope datasets and run numerical physics models to test theories about cosmic systems.",
  },
  "scientific-ai-analyst": {
    typicalEntryEducation: "Bachelor's degree",
    medianPayUS: "$120,230 / yr (May 2025, Data Scientists comparison)",
    outlookTextUS: "+35% projected U.S. growth (2025–2035, Data Scientists comparison), much faster than average.",
    keyDuties: "Apply statistical and machine-learning tools to research data while validating model reliability and assumptions.",
  },
  "ai-research-scientist": {
    typicalEntryEducation: "Master's degree (or Doctoral degree for research lead roles)",
    medianPayUS: "$140,300 / yr (May 2025, Computer & Information Research Scientists)",
    outlookTextUS: "+22% projected U.S. growth (2025–2035), much faster than average.",
    keyDuties: "Design new algorithms, run controlled experiments, and advance computing theory and machine intelligence.",
  },
  "machine-learning-engineer": {
    typicalEntryEducation: "Bachelor's degree",
    outlookTextUS: "+10% projected U.S. growth (2025–2035, Software Developers comparison), much faster than average.",
    keyDuties: "Build, evaluate, and maintain production software pipelines that train and run machine-learning models.",
  },
  "data-scientist": {
    typicalEntryEducation: "Bachelor's degree",
    medianPayUS: "$120,230 / yr (May 2025)",
    outlookTextUS: "+35% projected U.S. growth (2025–2035), much faster than average.",
    keyDuties: "Extract, clean, model, and visualize large datasets to support evidence-based decisions.",
  },
  "computational-physicist": {
    typicalEntryEducation: "Doctoral or professional degree (research) / Bachelor's for technical roles",
    medianPayUS: "$172,250 / yr (May 2025, Physicists)",
    outlookTextUS: "+7% projected U.S. growth (2025–2035), much faster than average.",
    keyDuties: "Develop simulations and mathematical models to investigate physical laws and complex systems.",
  },
  "scientific-software-developer": {
    typicalEntryEducation: "Bachelor's degree",
    outlookTextUS: "+10% projected U.S. growth (2025–2035, Software Developers comparison), much faster than average.",
    keyDuties: "Design, test, and maintain reliable software tools and data infrastructure used by research teams.",
  },
  "astronomical-data-scientist": {
    typicalEntryEducation: "Bachelor's to Doctoral degree depending on research level",
    medianPayUS: "$120,230 / yr (May 2025, Data Scientists comparison)",
    outlookTextUS: "+35% projected U.S. growth (2025–2035, Data Scientists comparison), much faster than average.",
    keyDuties: "Process survey telescope data, classify celestial signals, and test hypotheses statistically.",
  },
  "aerospace-engineer": {
    typicalEntryEducation: "Bachelor's degree",
    outlookTextUS: "+8% projected U.S. growth (2025–2035), much faster than average.",
    keyDuties: "Design, prototype, and test aircraft, spacecraft, propulsion, and satellite systems for safety and performance.",
  },
  "operations-research-analyst": {
    typicalEntryEducation: "Bachelor's degree",
    medianPayUS: "$88,940 / yr (May 2025)",
    outlookTextUS: "+12% projected U.S. growth (2025–2035), much faster than average.",
    keyDuties: "Formulate mathematical optimization and simulation models to solve logistics, scheduling, and resource problems.",
  },
  "statistician": {
    typicalEntryEducation: "Master's degree (or Bachelor's for entry analytical roles)",
    medianPayUS: "$126,710 / yr (May 2025, Mathematicians & Statisticians)",
    outlookTextUS: "+10% projected U.S. growth (2025–2035), much faster than average.",
    keyDuties: "Design surveys and experiments, determine sample sizes, and analyze statistical significance.",
  },
  "web-developer": {
    typicalEntryEducation: "Bachelor's degree",
    medianPayUS: "$99,520 / yr (May 2025, Web Developers & Digital Designers)",
    outlookTextUS: "+5% projected U.S. growth (2025–2035), faster than average.",
    keyDuties: "Write, test, and optimize accessible front-end and server-side web code and interfaces.",
  },
};

export interface CareerCountryOutlook {
  rating?: number;
  signal: string;
  detail: string;
  sourceLabel: string;
  sourceUrl: string;
}

function jobMarketScore(growthPercent: number) {
  if (growthPercent < 0) return 1;
  if (growthPercent < 4) return 2;
  if (growthPercent < 10) return 3;
  if (growthPercent < 20) return 4;
  return 5;
}

export function getCareerOutlookForCountry(
  careerId: string,
  careerMarket: { growthPercent: number; sourceLabel: string; sourceUrl: string; basis?: string },
  countryName: string,
  countryExtra?: { region?: string; incomeLevel?: string } | null
): CareerCountryOutlook | null {
  if (!countryName.trim()) return null;
  const profile = findCountryProfile(countryName);
  const code = profile?.code;

  if (code === "US") {
    const score = jobMarketScore(careerMarket.growthPercent);
    return {
      rating: score,
      signal: `${score} / 5 · projected ${careerMarket.growthPercent > 0 ? "+" : ""}${careerMarket.growthPercent}% (U.S. BLS 2025–35)`,
      detail: `${careerMarket.growthPercent > 0 ? "+" : ""}${careerMarket.growthPercent}% projected U.S. employment growth over 2025–2035.${careerMarket.basis ? ` Uses closest BLS category (${careerMarket.sourceLabel}).` : ""}`,
      sourceLabel: `BLS · ${careerMarket.sourceLabel}`,
      sourceUrl: careerMarket.sourceUrl,
    };
  }

  if (code === "CA") {
    const cop = ["computational-astrophysicist", "computational-physicist"].includes(careerId)
      ? { title: "Physicists and astronomers", code: "21100", growth: "7.1%", openings: "1,000", tid: "70" }
      : ["statistician", "operations-research-analyst"].includes(careerId)
        ? { title: "Mathematicians, statisticians and actuaries", code: "21210", growth: "7.1%", openings: "3,100", tid: "83" }
        : ["scientific-ai-analyst", "ai-research-scientist", "data-scientist", "astronomical-data-scientist"].includes(careerId)
          ? { title: "Data scientists", code: "21211", growth: "13.4%", openings: "12,000", tid: "84" }
          : ["machine-learning-engineer", "scientific-software-developer", "web-developer"].includes(careerId)
            ? { title: "Software developers and programmers", code: "21232", growth: "15.4%", openings: "67,600", tid: "91" }
            : careerId === "aerospace-engineer"
              ? { title: "Computer engineers (closest COPS category)", code: "21311", growth: "12.1%", openings: "12,600", tid: "97" }
              : null;
    if (cop) {
      return {
        rating: 3,
        signal: `3 / 5 · balanced outlook (+${cop.growth})`,
        detail: `Closest COPS occupation: ${cop.title} (NOC ${cop.code}). Employment is projected to grow ${cop.growth} with about ${cop.openings} total openings over 2026–2035; openings and job seekers are broadly in balance.`,
        sourceLabel: `ESDC COPS · ${cop.title}`,
        sourceUrl: `https://occupations.esdc.gc.ca/sppc-cops/occupationsummarydetail.jsp?lang=eng&tid=${cop.tid}`,
      };
    }
  }

  if (code === "GB") {
    const software = ["machine-learning-engineer", "scientific-software-developer", "web-developer"].includes(careerId);
    const digital = ["scientific-ai-analyst", "ai-research-scientist", "data-scientist", "astronomical-data-scientist"].includes(careerId);
    const prioritySTEM = ["computational-astrophysicist", "computational-physicist", "aerospace-engineer", "robotics-engineer", "operations-research-analyst", "statistician", "environmental-scientist", "biomedical-engineer"].includes(careerId);
    if (software) return { rating: 4, signal: "4 / 5 · strong projected UK demand", detail: "Skills England 2026 projections identify about 192,000 additional programmer and software-development jobs by 2035 across priority sectors.", sourceLabel: "Skills England · 2026 workforce projections", sourceUrl: profile!.labour.officialUrl };
    if (digital) return { rating: 4, signal: "4 / 5 · growing UK digital roles", detail: "Closest UK projection group (IT business analysts, architects, and systems designers) is projected to add ~70,700 workers by 2035 across priority sectors.", sourceLabel: "Skills England · 2026 workforce projections", sourceUrl: profile!.labour.officialUrl };
    if (prioritySTEM) return { rating: 4, signal: "4 / 5 · UK priority STEM sector", detail: "Engineering and quantitative science professionals are identified as priority occupations across UK industrial growth sectors.", sourceLabel: "Skills England · Priority occupations", sourceUrl: profile!.labour.officialUrl };
  }

  if (code === "AU") {
    return {
      rating: 4,
      signal: "4 / 5 · above national growth",
      detail: "Closest broad group (Professionals) is projected by Jobs and Skills Australia to grow 25.6% to February 2036, compared with 16.4% across all Australian employment.",
      sourceLabel: "Jobs and Skills Australia · 2026 projections",
      sourceUrl: profile!.labour.officialUrl,
    };
  }

  if (code === "IN") {
    if (["scientific-ai-analyst", "ai-research-scientist", "machine-learning-engineer", "data-scientist", "astronomical-data-scientist"].includes(careerId)) {
      return {
        rating: 4,
        signal: "4 / 5 · AI talent expanding (~15%/yr)",
        detail: "A Government of India parliamentary response citing NASSCOM projected India's AI talent pool to grow about 15% annually through 2027.",
        sourceLabel: "Government of India · National Career Service & DGE",
        sourceUrl: "https://ncs.gov.in/",
      };
    }
  }

  if (code === "ZA") {
    const highDemandRoles: Record<string, string> = {
      "environmental-scientist": "Environmental Scientist",
      "scientific-ai-analyst": "Data Scientist (closest listed role)",
      "ai-research-scientist": "Data Scientist (closest listed role)",
      "machine-learning-engineer": "Software Developer",
      "data-scientist": "Data Scientist",
      "scientific-software-developer": "Software Developer",
      "astronomical-data-scientist": "Data Scientist",
      "aerospace-engineer": "Aeronautical Engineer",
      "operations-research-analyst": "Statistician (closest listed role)",
      statistician: "Statistician",
      "web-developer": "Web Developer",
      "robotics-engineer": "Mechatronics / Mechanical Engineer (closest listed role)",
    };
    if (highDemandRoles[careerId]) {
      return {
        rating: 4,
        signal: "4 / 5 · on SA High-Demand List",
        detail: `${highDemandRoles[careerId]} appears on South Africa's 2024 National List of Occupations in High Demand published by DHET.`,
        sourceLabel: "South African Government · 2024 High-Demand List",
        sourceUrl: profile!.labour.officialUrl,
      };
    }
  }

  if (profile) {
    return {
      signal: `${profile.name} national labour reference`,
      detail: `${profile.labour.summary} Compare role-specific local vacancies through ${profile.labour.agencyName}.`,
      sourceLabel: profile.labour.sourceCitation,
      sourceUrl: profile.labour.officialUrl,
    };
  }

  return {
    signal: `${countryName} global context`,
    detail: countryExtra?.region
      ? `${countryName} (${countryExtra.region}${countryExtra.incomeLevel ? `, ${countryExtra.incomeLevel}` : ""}). Pathlight does not fabricate occupation-level scores where a local forecast API is not linked; review the U.S. BLS benchmark duties above alongside local job boards.`
      : `Pathlight does not invent occupation-level forecasts for ${countryName}. Review the verified role skills and duties above alongside local labour-ministry listings.`,
    sourceLabel: "World Bank Country Directory",
    sourceUrl: "https://data.worldbank.org/country",
  };
}

export interface OpportunityDetails {
  eligibility: string[];
  schedule: string;
  formatAndCost: string;
  requirements: string[];
  sourceCitation: string;
}

export const OPPORTUNITY_OFFICIAL_DETAILS: Record<string, OpportunityDetails> = {
  "technovation-girls": {
    eligibility: [
      "Youth ages 8 to 18 competing in Beginner (8–12), Junior (13–15), or Senior (16–18) divisions.",
      "Technovation Girls Track is open to girls as well as nonbinary, gender-fluid, and transgender participants (a Co-ed/Mixed Track is also available).",
    ],
    schedule: "Annual season typically runs August–May; registration generally opens in October with final registration closing in March.",
    formatAndCost: "Free global team program; teams identify a community problem and build a mobile or AI app solution with mentor guidance.",
    requirements: [
      "Student account registration on my.technovationchallenge.org (parent/guardian consent for minors).",
      "Team submission typically includes a working app prototype, pitch video, and business/user plan.",
    ],
    sourceCitation: "Technovation Girls · technovationchallenge.org",
  },
  "girls-who-code": {
    eligibility: [
      "Girls and non-binary students; no prior coding experience required.",
      "Clubs: Grades 3–12 (ages ~6–18). Summer Immersion Program (SIP) & Pathways: U.S. Grades 9–12 or international students ages 14–18.",
    ],
    schedule: "Clubs run during the school year; Pathways runs across Summer, Fall, and Spring 6–7 week cohorts; SIP runs as a 2-week live virtual summer program.",
    formatAndCost: "100% free. Covers Web Development, Cybersecurity, Data Science + AI, AI + Society, and Game Design (p5.js); tech/equipment grants available for eligible SIP students.",
    requirements: [
      "Online program enrollment at girlswhocode.com/programs (parental consent required for under-18 applicants).",
    ],
    sourceCitation: "Girls Who Code · girlswhocode.com",
  },
  "swe-scholarships": {
    eligibility: [
      "Applicants identifying as women/female pursuing engineering, engineering technology, or computing.",
      "Undergraduate/Community College: Full-time enrollment/acceptance in an ABET-accredited program (or select NBA-accredited / SWE Global Affiliate institutions in India).",
      "Typically requires minimum cumulative GPA of 3.0 / 4.0 (or equivalent). Open to non-members (SWE membership adds scoring points).",
    ],
    schedule: "Collegiate & graduate upperclassmen typically open Dec 1 – early Feb (~Feb 1); incoming first-year students typically Mar – late Mar/early May (~Mar 31); India Academic Scholarships typically Feb – Mar 31.",
    formatAndCost: "Single online portal evaluates applicants across multiple SWE awards simultaneously.",
    requirements: [
      "Official or unofficial academic transcripts in English.",
      "At least one letter of recommendation.",
      "Proof of enrollment or acceptance at an eligible institution.",
    ],
    sourceCitation: "Society of Women Engineers · swe.org/apply-for-a-swe-scholarship",
  },
};
