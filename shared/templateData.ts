import { 
  type InsertDegreeProgramTemplate, 
  type InsertTemplateRequirement, 
  type InsertTemplateCourse,
  type RequirementSpec,
  type RecommendedSequence 
} from "./schema";

// =============================================================================
// COMPREHENSIVE DEGREE PROGRAM TEMPLATE DATA
// =============================================================================
// This file contains pre-configured degree program templates for common
// academic programs to streamline university onboarding

// =============================================================================
// ASSOCIATE DEGREE TEMPLATES (60 Credits)
// =============================================================================

// AA Liberal Arts Template
export const AA_LIBERAL_ARTS_TEMPLATE: InsertDegreeProgramTemplate = {
  code: "AA-LIBERAL-ARTS",
  name: "Associate of Arts - Liberal Arts",
  description: "A comprehensive liberal arts program providing foundational knowledge in humanities, social sciences, and critical thinking skills. Designed for transfer to 4-year institutions.",
  degreeLevel: "AA",
  major: "Liberal Arts",
  totalCreditsRequired: 60,
  academicSystem: "semester",
  creditSystem: "credit_hours",
  category: "Liberal Arts",
  subcategory: "General Studies",
  tags: ["transfer-friendly", "general-education", "humanities", "foundational"],
  difficulty: "standard",
  duration: "2 years",
  transferFriendly: true,
  accreditationBodies: ["MSCHE", "SACSCOC", "HLC"],
  industryStandards: ["Transfer Pathways Initiative"],
  requirementsSpec: {
    core: [
      {
        id: "english-composition",
        title: "English Composition",
        description: "Foundational writing and communication skills",
        creditHours: 6,
        courses: [
          { courseCode: "ENGL101", creditHours: 3, title: "English Composition I", isRequired: true },
          { courseCode: "ENGL102", creditHours: 3, title: "English Composition II", isRequired: true, prerequisites: ["ENGL101"] }
        ]
      },
      {
        id: "mathematics",
        title: "Mathematics Requirement",
        description: "College-level mathematics",
        creditHours: 3,
        courses: [
          { courseCode: "MATH110", creditHours: 3, title: "College Algebra", isRequired: false },
          { courseCode: "MATH120", creditHours: 3, title: "Statistics", isRequired: false },
          { courseCode: "MATH140", creditHours: 3, title: "Precalculus", isRequired: false }
        ]
      }
    ],
    generalEducation: [
      {
        id: "social-sciences",
        title: "Social Sciences",
        description: "Understanding human behavior and society",
        creditHours: 12,
        courses: [
          { courseCode: "PSYC101", creditHours: 3, title: "Introduction to Psychology", isRequired: false },
          { courseCode: "SOCI101", creditHours: 3, title: "Introduction to Sociology", isRequired: false },
          { courseCode: "HIST101", creditHours: 3, title: "World History I", isRequired: false },
          { courseCode: "HIST102", creditHours: 3, title: "World History II", isRequired: false },
          { courseCode: "POLI101", creditHours: 3, title: "American Government", isRequired: false }
        ]
      },
      {
        id: "natural-sciences",
        title: "Natural Sciences",
        description: "Scientific literacy with laboratory experience",
        creditHours: 8,
        courses: [
          { courseCode: "BIOL101", creditHours: 4, title: "General Biology I", isRequired: false },
          { courseCode: "CHEM101", creditHours: 4, title: "General Chemistry I", isRequired: false },
          { courseCode: "PHYS101", creditHours: 4, title: "General Physics I", isRequired: false },
          { courseCode: "ENVS101", creditHours: 4, title: "Environmental Science", isRequired: false }
        ]
      },
      {
        id: "humanities",
        title: "Humanities",
        description: "Cultural and artistic expression",
        creditHours: 9,
        courses: [
          { courseCode: "PHIL101", creditHours: 3, title: "Introduction to Philosophy", isRequired: false },
          { courseCode: "ART101", creditHours: 3, title: "Art Appreciation", isRequired: false },
          { courseCode: "MUS101", creditHours: 3, title: "Music Appreciation", isRequired: false },
          { courseCode: "LIT201", creditHours: 3, title: "World Literature", isRequired: false },
          { courseCode: "RELI101", creditHours: 3, title: "World Religions", isRequired: false }
        ]
      }
    ],
    electives: [
      {
        id: "free-electives",
        title: "Free Electives",
        description: "Student choice courses to explore interests",
        creditHours: 22,
        courses: []
      }
    ],
    major: []
  },
  recommendedSequence: {
    totalTerms: 4,
    termsPerYear: 2,
    terms: [
      {
        termNumber: 1,
        termName: "Fall Year 1",
        recommendedCredits: 15,
        courses: [
          { courseCode: "ENGL101", title: "English Composition I", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "MATH110", title: "College Algebra", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "PSYC101", title: "Introduction to Psychology", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "BIOL101", title: "General Biology I", creditHours: 4, requirementCategory: "General Education", isRequired: false },
          { courseCode: "ART101", title: "Art Appreciation", creditHours: 3, requirementCategory: "Humanities", isRequired: false }
        ]
      },
      {
        termNumber: 2,
        termName: "Spring Year 1",
        recommendedCredits: 15,
        courses: [
          { courseCode: "ENGL102", title: "English Composition II", creditHours: 3, requirementCategory: "Core", isRequired: true, prerequisites: ["ENGL101"] },
          { courseCode: "HIST101", title: "World History I", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "PHIL101", title: "Introduction to Philosophy", creditHours: 3, requirementCategory: "Humanities", isRequired: false },
          { courseCode: "ELEC101", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false },
          { courseCode: "ELEC102", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      },
      {
        termNumber: 3,
        termName: "Fall Year 2",
        recommendedCredits: 15,
        courses: [
          { courseCode: "SOCI101", title: "Introduction to Sociology", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "LIT201", title: "World Literature", creditHours: 3, requirementCategory: "Humanities", isRequired: false },
          { courseCode: "CHEM101", title: "General Chemistry I", creditHours: 4, requirementCategory: "General Education", isRequired: false },
          { courseCode: "ELEC201", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false },
          { courseCode: "ELEC202", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      },
      {
        termNumber: 4,
        termName: "Spring Year 2",
        recommendedCredits: 15,
        courses: [
          { courseCode: "POLI101", title: "American Government", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "ELEC203", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false },
          { courseCode: "ELEC204", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false },
          { courseCode: "ELEC205", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false },
          { courseCode: "ELEC206", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      }
    ]
  }
};

// AS Computer Science Template
export const AS_COMPUTER_SCIENCE_TEMPLATE: InsertDegreeProgramTemplate = {
  code: "AS-COMPUTER-SCIENCE",
  name: "Associate of Science - Computer Science",
  description: "A foundational computer science program emphasizing programming, mathematics, and problem-solving skills. Prepares students for transfer to 4-year CS programs or entry-level technical positions.",
  degreeLevel: "AS",
  major: "Computer Science",
  totalCreditsRequired: 60,
  academicSystem: "semester",
  creditSystem: "credit_hours",
  category: "STEM",
  subcategory: "Computer Science",
  tags: ["programming", "mathematics", "technology", "transfer-friendly"],
  difficulty: "standard",
  duration: "2 years",
  transferFriendly: true,
  accreditationBodies: ["ABET", "MSCHE"],
  industryStandards: ["ACM Guidelines"],
  requirementsSpec: {
    core: [
      {
        id: "programming-fundamentals",
        title: "Programming Fundamentals",
        description: "Core programming skills and computer science concepts",
        creditHours: 12,
        courses: [
          { courseCode: "CS101", creditHours: 3, title: "Introduction to Computer Science", isRequired: true },
          { courseCode: "CS150", creditHours: 4, title: "Programming I (Java)", isRequired: true, prerequisites: ["CS101"] },
          { courseCode: "CS250", creditHours: 4, title: "Programming II (Data Structures)", isRequired: true, prerequisites: ["CS150"] },
          { courseCode: "CS180", creditHours: 3, title: "Discrete Mathematics", isRequired: true }
        ]
      },
      {
        id: "mathematics-core",
        title: "Mathematics Foundation",
        description: "Mathematical foundations for computer science",
        creditHours: 12,
        courses: [
          { courseCode: "MATH140", creditHours: 3, title: "Precalculus", isRequired: true },
          { courseCode: "MATH160", creditHours: 4, title: "Calculus I", isRequired: true, prerequisites: ["MATH140"] },
          { courseCode: "MATH170", creditHours: 4, title: "Calculus II", isRequired: true, prerequisites: ["MATH160"] },
          { courseCode: "MATH220", creditHours: 3, title: "Statistics for STEM", isRequired: true }
        ]
      }
    ],
    generalEducation: [
      {
        id: "communication",
        title: "Communication Skills",
        description: "Written and oral communication",
        creditHours: 6,
        courses: [
          { courseCode: "ENGL101", creditHours: 3, title: "English Composition I", isRequired: true },
          { courseCode: "ENGL102", creditHours: 3, title: "English Composition II", isRequired: true, prerequisites: ["ENGL101"] }
        ]
      },
      {
        id: "natural-sciences",
        title: "Natural Sciences",
        description: "Scientific literacy with laboratory experience",
        creditHours: 8,
        courses: [
          { courseCode: "PHYS201", creditHours: 4, title: "Physics I", isRequired: false },
          { courseCode: "CHEM101", creditHours: 4, title: "General Chemistry I", isRequired: false },
          { courseCode: "BIOL101", creditHours: 4, title: "General Biology I", isRequired: false }
        ]
      },
      {
        id: "social-sciences-humanities",
        title: "Social Sciences & Humanities",
        description: "Breadth in liberal arts",
        creditHours: 6,
        courses: [
          { courseCode: "PHIL101", creditHours: 3, title: "Introduction to Philosophy", isRequired: false },
          { courseCode: "PSYC101", creditHours: 3, title: "Introduction to Psychology", isRequired: false },
          { courseCode: "HIST101", title: "World History I", creditHours: 3, isRequired: false },
          { courseCode: "ECON101", title: "Microeconomics", creditHours: 3, isRequired: false }
        ]
      }
    ],
    major: [
      {
        id: "cs-electives",
        title: "Computer Science Electives",
        description: "Specialized computer science courses",
        creditHours: 6,
        courses: [
          { courseCode: "CS210", creditHours: 3, title: "Computer Organization", isRequired: false },
          { courseCode: "CS230", creditHours: 3, title: "Database Systems", isRequired: false },
          { courseCode: "CS240", creditHours: 3, title: "Web Development", isRequired: false },
          { courseCode: "CS260", creditHours: 3, title: "Software Engineering Principles", isRequired: false }
        ]
      }
    ],
    electives: [
      {
        id: "technical-electives",
        title: "Technical Electives",
        description: "Additional technical or general education courses",
        creditHours: 10,
        courses: []
      }
    ]
  },
  recommendedSequence: {
    totalTerms: 4,
    termsPerYear: 2,
    terms: [
      {
        termNumber: 1,
        termName: "Fall Year 1",
        recommendedCredits: 15,
        courses: [
          { courseCode: "CS101", title: "Introduction to Computer Science", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "MATH140", title: "Precalculus", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "ENGL101", title: "English Composition I", creditHours: 3, requirementCategory: "General Education", isRequired: true },
          { courseCode: "PHYS201", title: "Physics I", creditHours: 4, requirementCategory: "General Education", isRequired: false },
          { courseCode: "PHIL101", title: "Introduction to Philosophy", creditHours: 3, requirementCategory: "General Education", isRequired: false }
        ]
      },
      {
        termNumber: 2,
        termName: "Spring Year 1",
        recommendedCredits: 15,
        courses: [
          { courseCode: "CS150", title: "Programming I (Java)", creditHours: 4, requirementCategory: "Core", isRequired: true, prerequisites: ["CS101"] },
          { courseCode: "MATH160", title: "Calculus I", creditHours: 4, requirementCategory: "Core", isRequired: true, prerequisites: ["MATH140"] },
          { courseCode: "ENGL102", title: "English Composition II", creditHours: 3, requirementCategory: "General Education", isRequired: true, prerequisites: ["ENGL101"] },
          { courseCode: "CS180", title: "Discrete Mathematics", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "ELEC101", title: "Technical Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      },
      {
        termNumber: 3,
        termName: "Fall Year 2",
        recommendedCredits: 15,
        courses: [
          { courseCode: "CS250", title: "Programming II (Data Structures)", creditHours: 4, requirementCategory: "Core", isRequired: true, prerequisites: ["CS150"] },
          { courseCode: "MATH170", title: "Calculus II", creditHours: 4, requirementCategory: "Core", isRequired: true, prerequisites: ["MATH160"] },
          { courseCode: "CS210", title: "Computer Organization", creditHours: 3, requirementCategory: "Major", isRequired: false },
          { courseCode: "PSYC101", title: "Introduction to Psychology", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "ELEC201", title: "Technical Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      },
      {
        termNumber: 4,
        termName: "Spring Year 2",
        recommendedCredits: 15,
        courses: [
          { courseCode: "MATH220", title: "Statistics for STEM", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "CS230", title: "Database Systems", creditHours: 3, requirementCategory: "Major", isRequired: false },
          { courseCode: "CS240", title: "Web Development", creditHours: 3, requirementCategory: "Major", isRequired: false },
          { courseCode: "ECON101", title: "Microeconomics", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "ELEC202", title: "Technical Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      }
    ]
  }
};

// AS Business Administration Template  
export const AS_BUSINESS_ADMIN_TEMPLATE: InsertDegreeProgramTemplate = {
  code: "AS-BUSINESS-ADMIN",
  name: "Associate of Science - Business Administration",
  description: "A comprehensive business foundation program covering core business principles, management, and practical skills. Prepares students for immediate employment or transfer to 4-year business programs.",
  degreeLevel: "AS",
  major: "Business Administration",
  totalCreditsRequired: 60,
  academicSystem: "semester", 
  creditSystem: "credit_hours",
  category: "Business",
  subcategory: "General Business",
  tags: ["management", "entrepreneurship", "transfer-friendly", "career-ready"],
  difficulty: "standard",
  duration: "2 years",
  transferFriendly: true,
  accreditationBodies: ["AACSB", "ACBSP"],
  industryStandards: ["NACE Career Readiness"],
  requirementsSpec: {
    core: [
      {
        id: "business-foundations",
        title: "Business Foundations",
        description: "Core business principles and practices",
        creditHours: 18,
        courses: [
          { courseCode: "BUS101", creditHours: 3, title: "Introduction to Business", isRequired: true },
          { courseCode: "ACCT101", creditHours: 3, title: "Financial Accounting", isRequired: true },
          { courseCode: "ACCT102", creditHours: 3, title: "Managerial Accounting", isRequired: true, prerequisites: ["ACCT101"] },
          { courseCode: "ECON101", creditHours: 3, title: "Microeconomics", isRequired: true },
          { courseCode: "ECON102", creditHours: 3, title: "Macroeconomics", isRequired: true },
          { courseCode: "MGMT201", creditHours: 3, title: "Principles of Management", isRequired: true }
        ]
      },
      {
        id: "quantitative-skills",
        title: "Quantitative Skills",
        description: "Mathematical and analytical skills for business",
        creditHours: 9,
        courses: [
          { courseCode: "MATH110", creditHours: 3, title: "College Algebra", isRequired: true },
          { courseCode: "MATH120", creditHours: 3, title: "Business Statistics", isRequired: true, prerequisites: ["MATH110"] },
          { courseCode: "CS105", creditHours: 3, title: "Computer Applications for Business", isRequired: true }
        ]
      }
    ],
    generalEducation: [
      {
        id: "communication",
        title: "Communication Skills", 
        description: "Written and oral communication for business",
        creditHours: 9,
        courses: [
          { courseCode: "ENGL101", creditHours: 3, title: "English Composition I", isRequired: true },
          { courseCode: "ENGL102", creditHours: 3, title: "English Composition II", isRequired: true, prerequisites: ["ENGL101"] },
          { courseCode: "COMM201", creditHours: 3, title: "Business Communication", isRequired: true }
        ]
      },
      {
        id: "social-sciences",
        title: "Social Sciences",
        description: "Understanding society and human behavior",
        creditHours: 6,
        courses: [
          { courseCode: "PSYC101", creditHours: 3, title: "Introduction to Psychology", isRequired: false },
          { courseCode: "SOCI101", creditHours: 3, title: "Introduction to Sociology", isRequired: false },
          { courseCode: "POLI101", creditHours: 3, title: "American Government", isRequired: false }
        ]
      },
      {
        id: "humanities-arts",
        title: "Humanities & Arts",
        description: "Cultural and creative expression",
        creditHours: 3,
        courses: [
          { courseCode: "PHIL101", creditHours: 3, title: "Introduction to Philosophy", isRequired: false },
          { courseCode: "ART101", creditHours: 3, title: "Art Appreciation", isRequired: false },
          { courseCode: "MUS101", creditHours: 3, title: "Music Appreciation", isRequired: false },
          { courseCode: "LIT201", creditHours: 3, title: "World Literature", isRequired: false }
        ]
      },
      {
        id: "natural-science",
        title: "Natural Science",
        description: "Scientific literacy",
        creditHours: 3,
        courses: [
          { courseCode: "BIOL101", creditHours: 3, title: "Introduction to Biology", isRequired: false },
          { courseCode: "CHEM101", creditHours: 3, title: "Introduction to Chemistry", isRequired: false },
          { courseCode: "ENVS101", creditHours: 3, title: "Environmental Science", isRequired: false }
        ]
      }
    ],
    major: [
      {
        id: "business-specialization",
        title: "Business Specialization",
        description: "Specialized business courses",
        creditHours: 9,
        courses: [
          { courseCode: "MKTG201", creditHours: 3, title: "Principles of Marketing", isRequired: false },
          { courseCode: "FIN201", creditHours: 3, title: "Personal Finance", isRequired: false },
          { courseCode: "ENTR101", creditHours: 3, title: "Introduction to Entrepreneurship", isRequired: false },
          { courseCode: "INTL201", creditHours: 3, title: "International Business", isRequired: false },
          { courseCode: "OPER201", creditHours: 3, title: "Operations Management", isRequired: false }
        ]
      }
    ],
    electives: [
      {
        id: "free-electives",
        title: "Free Electives",
        description: "Student choice courses",
        creditHours: 3,
        courses: []
      }
    ]
  },
  recommendedSequence: {
    totalTerms: 4,
    termsPerYear: 2,
    terms: [
      {
        termNumber: 1,
        termName: "Fall Year 1",
        recommendedCredits: 15,
        courses: [
          { courseCode: "BUS101", title: "Introduction to Business", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "MATH110", title: "College Algebra", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "ENGL101", title: "English Composition I", creditHours: 3, requirementCategory: "General Education", isRequired: true },
          { courseCode: "ECON101", title: "Microeconomics", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "PSYC101", title: "Introduction to Psychology", creditHours: 3, requirementCategory: "General Education", isRequired: false }
        ]
      },
      {
        termNumber: 2,
        termName: "Spring Year 1",
        recommendedCredits: 15,
        courses: [
          { courseCode: "ACCT101", title: "Financial Accounting", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "MATH120", title: "Business Statistics", creditHours: 3, requirementCategory: "Core", isRequired: true, prerequisites: ["MATH110"] },
          { courseCode: "ENGL102", title: "English Composition II", creditHours: 3, requirementCategory: "General Education", isRequired: true, prerequisites: ["ENGL101"] },
          { courseCode: "ECON102", title: "Macroeconomics", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "PHIL101", title: "Introduction to Philosophy", creditHours: 3, requirementCategory: "General Education", isRequired: false }
        ]
      },
      {
        termNumber: 3,
        termName: "Fall Year 2",
        recommendedCredits: 15,
        courses: [
          { courseCode: "ACCT102", title: "Managerial Accounting", creditHours: 3, requirementCategory: "Core", isRequired: true, prerequisites: ["ACCT101"] },
          { courseCode: "CS105", title: "Computer Applications for Business", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "COMM201", title: "Business Communication", creditHours: 3, requirementCategory: "General Education", isRequired: true },
          { courseCode: "MKTG201", title: "Principles of Marketing", creditHours: 3, requirementCategory: "Major", isRequired: false },
          { courseCode: "BIOL101", title: "Introduction to Biology", creditHours: 3, requirementCategory: "General Education", isRequired: false }
        ]
      },
      {
        termNumber: 4,
        termName: "Spring Year 2",
        recommendedCredits: 15,
        courses: [
          { courseCode: "MGMT201", title: "Principles of Management", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "FIN201", title: "Personal Finance", creditHours: 3, requirementCategory: "Major", isRequired: false },
          { courseCode: "ENTR101", title: "Introduction to Entrepreneurship", creditHours: 3, requirementCategory: "Major", isRequired: false },
          { courseCode: "SOCI101", title: "Introduction to Sociology", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "ELEC101", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      }
    ]
  }
};

// =============================================================================
// BACHELOR'S DEGREE TEMPLATES (120 Credits)
// =============================================================================

// BS Computer Science Template
export const BS_COMPUTER_SCIENCE_TEMPLATE: InsertDegreeProgramTemplate = {
  code: "BS-COMPUTER-SCIENCE",
  name: "Bachelor of Science - Computer Science",
  description: "A comprehensive computer science program covering algorithms, software engineering, systems programming, and advanced computing topics. Prepares students for careers in software development, research, and graduate study.",
  degreeLevel: "BS",
  major: "Computer Science",
  totalCreditsRequired: 120,
  academicSystem: "semester",
  creditSystem: "credit_hours",
  category: "STEM",
  subcategory: "Computer Science",
  tags: ["programming", "algorithms", "software-engineering", "research"],
  difficulty: "standard",
  duration: "4 years",
  transferFriendly: true,
  accreditationBodies: ["ABET"],
  industryStandards: ["ACM/IEEE Computer Science Curricula"],
  requirementsSpec: {
    core: [
      {
        id: "cs-fundamentals",
        title: "Computer Science Fundamentals",
        description: "Core computer science principles and programming",
        creditHours: 27,
        courses: [
          { courseCode: "CS101", creditHours: 3, title: "Introduction to Computer Science", isRequired: true },
          { courseCode: "CS150", creditHours: 4, title: "Programming I", isRequired: true, prerequisites: ["CS101"] },
          { courseCode: "CS250", creditHours: 4, title: "Programming II (Data Structures)", isRequired: true, prerequisites: ["CS150"] },
          { courseCode: "CS255", creditHours: 3, title: "Discrete Mathematics", isRequired: true },
          { courseCode: "CS350", creditHours: 4, title: "Algorithms and Analysis", isRequired: true, prerequisites: ["CS250", "CS255"] },
          { courseCode: "CS310", creditHours: 3, title: "Computer Organization", isRequired: true, prerequisites: ["CS250"] },
          { courseCode: "CS330", creditHours: 3, title: "Programming Languages", isRequired: true, prerequisites: ["CS250"] },
          { courseCode: "CS410", creditHours: 3, title: "Operating Systems", isRequired: true, prerequisites: ["CS310"] }
        ]
      },
      {
        id: "mathematics",
        title: "Mathematics Foundation",
        description: "Mathematical foundations for computer science",
        creditHours: 16,
        courses: [
          { courseCode: "MATH160", creditHours: 4, title: "Calculus I", isRequired: true },
          { courseCode: "MATH170", creditHours: 4, title: "Calculus II", isRequired: true, prerequisites: ["MATH160"] },
          { courseCode: "MATH220", creditHours: 3, title: "Statistics", isRequired: true },
          { courseCode: "MATH250", creditHours: 3, title: "Linear Algebra", isRequired: true },
          { courseCode: "MATH270", creditHours: 3, title: "Calculus III", isRequired: true, prerequisites: ["MATH170"] }
        ]
      }
    ],
    generalEducation: [
      {
        id: "communication",
        title: "Communication Skills",
        description: "Written and oral communication",
        creditHours: 9,
        courses: [
          { courseCode: "ENGL101", creditHours: 3, title: "English Composition I", isRequired: true },
          { courseCode: "ENGL102", creditHours: 3, title: "English Composition II", isRequired: true, prerequisites: ["ENGL101"] },
          { courseCode: "COMM201", creditHours: 3, title: "Technical Communication", isRequired: true }
        ]
      },
      {
        id: "natural-sciences",
        title: "Natural Sciences",
        description: "Scientific literacy with laboratory experience",
        creditHours: 8,
        courses: [
          { courseCode: "PHYS201", creditHours: 4, title: "Physics I", isRequired: true },
          { courseCode: "PHYS202", creditHours: 4, title: "Physics II", isRequired: true, prerequisites: ["PHYS201"] }
        ]
      },
      {
        id: "social-sciences-humanities",
        title: "Social Sciences & Humanities",
        description: "Breadth in liberal arts",
        creditHours: 12,
        courses: [
          { courseCode: "PHIL101", creditHours: 3, title: "Introduction to Philosophy", isRequired: false },
          { courseCode: "PSYC101", creditHours: 3, title: "Introduction to Psychology", isRequired: false },
          { courseCode: "HIST101", creditHours: 3, title: "World History I", isRequired: false },
          { courseCode: "ECON101", creditHours: 3, title: "Microeconomics", isRequired: false },
          { courseCode: "ART101", creditHours: 3, title: "Art Appreciation", isRequired: false },
          { courseCode: "MUS101", creditHours: 3, title: "Music Appreciation", isRequired: false }
        ]
      }
    ],
    major: [
      {
        id: "cs-advanced",
        title: "Advanced Computer Science",
        description: "Specialized computer science topics",
        creditHours: 21,
        courses: [
          { courseCode: "CS380", creditHours: 3, title: "Database Systems", isRequired: true, prerequisites: ["CS250"] },
          { courseCode: "CS390", creditHours: 3, title: "Software Engineering", isRequired: true, prerequisites: ["CS350"] },
          { courseCode: "CS420", creditHours: 3, title: "Computer Networks", isRequired: false, prerequisites: ["CS310"] },
          { courseCode: "CS430", creditHours: 3, title: "Artificial Intelligence", isRequired: false, prerequisites: ["CS350"] },
          { courseCode: "CS440", creditHours: 3, title: "Machine Learning", isRequired: false, prerequisites: ["CS430", "MATH220"] },
          { courseCode: "CS450", creditHours: 3, title: "Computer Graphics", isRequired: false, prerequisites: ["CS350", "MATH250"] },
          { courseCode: "CS460", creditHours: 3, title: "Cybersecurity", isRequired: false, prerequisites: ["CS410"] },
          { courseCode: "CS470", creditHours: 3, title: "Compiler Design", isRequired: false, prerequisites: ["CS330"] },
          { courseCode: "CS480", creditHours: 3, title: "Distributed Systems", isRequired: false, prerequisites: ["CS420"] }
        ]
      }
    ],
    capstone: {
      id: "capstone-project",
      title: "Senior Capstone",
      description: "Culminating project demonstrating mastery",
      creditHours: 6,
      courses: [
        { courseCode: "CS491", creditHours: 3, title: "Senior Project I", isRequired: true, prerequisites: ["CS390"] },
        { courseCode: "CS492", creditHours: 3, title: "Senior Project II", isRequired: true, prerequisites: ["CS491"] }
      ]
    },
    electives: [
      {
        id: "free-electives",
        title: "Free Electives",
        description: "Student choice courses",
        creditHours: 21,
        courses: []
      }
    ]
  },
  recommendedSequence: {
    totalTerms: 8,
    termsPerYear: 2,
    terms: [
      {
        termNumber: 1,
        termName: "Fall Year 1",
        recommendedCredits: 15,
        courses: [
          { courseCode: "CS101", title: "Introduction to Computer Science", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "MATH160", title: "Calculus I", creditHours: 4, requirementCategory: "Core", isRequired: true },
          { courseCode: "ENGL101", title: "English Composition I", creditHours: 3, requirementCategory: "General Education", isRequired: true },
          { courseCode: "PHYS201", title: "Physics I", creditHours: 4, requirementCategory: "General Education", isRequired: true },
          { courseCode: "ELEC101", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      },
      {
        termNumber: 2,
        termName: "Spring Year 1",
        recommendedCredits: 15,
        courses: [
          { courseCode: "CS150", title: "Programming I", creditHours: 4, requirementCategory: "Core", isRequired: true, prerequisites: ["CS101"] },
          { courseCode: "MATH170", title: "Calculus II", creditHours: 4, requirementCategory: "Core", isRequired: true, prerequisites: ["MATH160"] },
          { courseCode: "ENGL102", title: "English Composition II", creditHours: 3, requirementCategory: "General Education", isRequired: true, prerequisites: ["ENGL101"] },
          { courseCode: "PHYS202", title: "Physics II", creditHours: 4, requirementCategory: "General Education", isRequired: true, prerequisites: ["PHYS201"] },
          { courseCode: "ELEC102", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      },
      {
        termNumber: 3,
        termName: "Fall Year 2", 
        recommendedCredits: 15,
        courses: [
          { courseCode: "CS250", title: "Programming II (Data Structures)", creditHours: 4, requirementCategory: "Core", isRequired: true, prerequisites: ["CS150"] },
          { courseCode: "CS255", title: "Discrete Mathematics", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "MATH270", title: "Calculus III", creditHours: 3, requirementCategory: "Core", isRequired: true, prerequisites: ["MATH170"] },
          { courseCode: "PHIL101", title: "Introduction to Philosophy", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "ELEC201", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      },
      {
        termNumber: 4,
        termName: "Spring Year 2",
        recommendedCredits: 15,
        courses: [
          { courseCode: "CS310", title: "Computer Organization", creditHours: 3, requirementCategory: "Core", isRequired: true, prerequisites: ["CS250"] },
          { courseCode: "CS350", title: "Algorithms and Analysis", creditHours: 4, requirementCategory: "Core", isRequired: true, prerequisites: ["CS250", "CS255"] },
          { courseCode: "MATH250", title: "Linear Algebra", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "COMM201", title: "Technical Communication", creditHours: 3, requirementCategory: "General Education", isRequired: true },
          { courseCode: "ELEC202", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      },
      {
        termNumber: 5,
        termName: "Fall Year 3",
        recommendedCredits: 15,
        courses: [
          { courseCode: "CS330", title: "Programming Languages", creditHours: 3, requirementCategory: "Core", isRequired: true, prerequisites: ["CS250"] },
          { courseCode: "CS380", title: "Database Systems", creditHours: 3, requirementCategory: "Major", isRequired: true, prerequisites: ["CS250"] },
          { courseCode: "MATH220", title: "Statistics", creditHours: 3, requirementCategory: "Core", isRequired: true },
          { courseCode: "PSYC101", title: "Introduction to Psychology", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "ELEC301", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      },
      {
        termNumber: 6,
        termName: "Spring Year 3",
        recommendedCredits: 15,
        courses: [
          { courseCode: "CS410", title: "Operating Systems", creditHours: 3, requirementCategory: "Core", isRequired: true, prerequisites: ["CS310"] },
          { courseCode: "CS390", title: "Software Engineering", creditHours: 3, requirementCategory: "Major", isRequired: true, prerequisites: ["CS350"] },
          { courseCode: "CS420", title: "Computer Networks", creditHours: 3, requirementCategory: "Major", isRequired: false, prerequisites: ["CS310"] },
          { courseCode: "HIST101", title: "World History I", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "ELEC302", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      },
      {
        termNumber: 7,
        termName: "Fall Year 4",
        recommendedCredits: 15,
        courses: [
          { courseCode: "CS491", title: "Senior Project I", creditHours: 3, requirementCategory: "Capstone", isRequired: true, prerequisites: ["CS390"] },
          { courseCode: "CS430", title: "Artificial Intelligence", creditHours: 3, requirementCategory: "Major", isRequired: false, prerequisites: ["CS350"] },
          { courseCode: "CS450", title: "Computer Graphics", creditHours: 3, requirementCategory: "Major", isRequired: false, prerequisites: ["CS350", "MATH250"] },
          { courseCode: "ECON101", title: "Microeconomics", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "ELEC401", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      },
      {
        termNumber: 8,
        termName: "Spring Year 4",
        recommendedCredits: 15,
        courses: [
          { courseCode: "CS492", title: "Senior Project II", creditHours: 3, requirementCategory: "Capstone", isRequired: true, prerequisites: ["CS491"] },
          { courseCode: "CS440", title: "Machine Learning", creditHours: 3, requirementCategory: "Major", isRequired: false, prerequisites: ["CS430", "MATH220"] },
          { courseCode: "CS460", title: "Cybersecurity", creditHours: 3, requirementCategory: "Major", isRequired: false, prerequisites: ["CS410"] },
          { courseCode: "ART101", title: "Art Appreciation", creditHours: 3, requirementCategory: "General Education", isRequired: false },
          { courseCode: "ELEC402", title: "Free Elective", creditHours: 3, requirementCategory: "Electives", isRequired: false }
        ]
      }
    ]
  }
};

// Export all templates for use in storage initialization
export const ALL_DEGREE_TEMPLATES = [
  AA_LIBERAL_ARTS_TEMPLATE,
  AS_COMPUTER_SCIENCE_TEMPLATE,
  AS_BUSINESS_ADMIN_TEMPLATE,
  BS_COMPUTER_SCIENCE_TEMPLATE
];

// Template requirements and courses will be generated from the template specs
export function generateTemplateRequirements(template: InsertDegreeProgramTemplate): InsertTemplateRequirement[] {
  const requirements: InsertTemplateRequirement[] = [];
  let sequenceOrder = 1;

  const spec = template.requirementsSpec as RequirementSpec;

  // Process core requirements
  spec.core?.forEach(group => {
    requirements.push({
      templateId: "", // Will be set when inserting
      requirementType: "core",
      category: group.title,
      title: group.title,
      description: group.description,
      creditValueRequired: group.creditHours,
      creditSystem: template.creditSystem,
      requiredCourses: group.courses?.filter(c => c.isRequired).map(c => c.courseCode || "") || [],
      sequenceOrder: sequenceOrder++,
      minGradeRequired: group.constraints?.minGrade || "D",
      minCourses: group.constraints?.minCourses,
      maxCourses: group.constraints?.maxCourses,
      isFlexible: !group.constraints?.mustTakeInSequence,
      recommendedTerms: group.constraints?.preferredTerms || []
    });
  });

  // Process general education requirements
  spec.generalEducation?.forEach(group => {
    requirements.push({
      templateId: "",
      requirementType: "general_ed",
      category: group.title,
      title: group.title,
      description: group.description,
      creditValueRequired: group.creditHours,
      creditSystem: template.creditSystem,
      requiredCourses: group.courses?.filter(c => c.isRequired).map(c => c.courseCode || "") || [],
      sequenceOrder: sequenceOrder++,
      minGradeRequired: group.constraints?.minGrade || "D",
      minCourses: group.constraints?.minCourses,
      maxCourses: group.constraints?.maxCourses,
      isFlexible: !group.constraints?.mustTakeInSequence,
      recommendedTerms: group.constraints?.preferredTerms || []
    });
  });

  // Process major requirements
  spec.major?.forEach(group => {
    requirements.push({
      templateId: "",
      requirementType: "major",
      category: group.title,
      title: group.title,
      description: group.description,
      creditValueRequired: group.creditHours,
      creditSystem: template.creditSystem,
      requiredCourses: group.courses?.filter(c => c.isRequired).map(c => c.courseCode || "") || [],
      sequenceOrder: sequenceOrder++,
      minGradeRequired: group.constraints?.minGrade || "D",
      minCourses: group.constraints?.minCourses,
      maxCourses: group.constraints?.maxCourses,
      isFlexible: !group.constraints?.mustTakeInSequence,
      recommendedTerms: group.constraints?.preferredTerms || []
    });
  });

  // Process electives
  spec.electives?.forEach(group => {
    requirements.push({
      templateId: "",
      requirementType: "elective",
      category: group.title,
      title: group.title,
      description: group.description,
      creditValueRequired: group.creditHours,
      creditSystem: template.creditSystem,
      requiredCourses: [],
      sequenceOrder: sequenceOrder++,
      minGradeRequired: "D",
      isFlexible: true,
      recommendedTerms: []
    });
  });

  // Process capstone if exists
  if (spec.capstone) {
    requirements.push({
      templateId: "",
      requirementType: "capstone",
      category: spec.capstone.title,
      title: spec.capstone.title,
      description: spec.capstone.description,
      creditValueRequired: spec.capstone.creditHours,
      creditSystem: template.creditSystem,
      requiredCourses: spec.capstone.courses?.filter(c => c.isRequired).map(c => c.courseCode || "") || [],
      sequenceOrder: sequenceOrder++,
      capstoneRequired: true,
      minGradeRequired: "C",
      isFlexible: false
    });
  }

  return requirements;
}

export function generateTemplateCourses(template: InsertDegreeProgramTemplate): InsertTemplateCourse[] {
  const courses: InsertTemplateCourse[] = [];
  const spec = template.requirementsSpec as RequirementSpec;
  const sequence = template.recommendedSequence as RecommendedSequence;

  // Extract all courses from requirement specifications
  const allGroups = [
    ...(spec.core || []),
    ...(spec.generalEducation || []),
    ...(spec.major || []),
    ...(spec.electives || [])
  ];

  if (spec.capstone) {
    allGroups.push(spec.capstone);
  }

  // Map course codes to term numbers from recommended sequence
  const courseToTerm: Record<string, number> = {};
  sequence.terms?.forEach(term => {
    term.courses?.forEach(course => {
      if (course.courseCode) {
        courseToTerm[course.courseCode] = term.termNumber;
      }
    });
  });

  allGroups.forEach(group => {
    group.courses?.forEach(courseReq => {
      if (courseReq.courseCode) {
        courses.push({
          templateId: "", // Will be set when inserting
          courseCode: courseReq.courseCode,
          title: courseReq.title || courseReq.courseCode,
          description: `Course for ${group.title}`,
          creditValue: courseReq.creditHours,
          creditSystem: template.creditSystem,
          prerequisites: courseReq.prerequisites || [],
          subject: courseReq.courseCode.match(/^[A-Z]+/)?.[0] || "GEN",
          level: parseInt(courseReq.courseCode.match(/\d+/)?.[0] || "100"),
          courseType: group.title.toLowerCase().includes("capstone") ? "capstone" : 
                      group.title.toLowerCase().includes("lab") ? "lab" : "standard",
          recommendedTerm: courseToTerm[courseReq.courseCode],
          isRequired: courseReq.isRequired,
          alternativeTo: []
        });
      }
    });
  });

  return courses;
}