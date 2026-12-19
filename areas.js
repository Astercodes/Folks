const areas = [
  {
    "title": "Family Governance",
    "features": [
      "Family constitution",
      "Family vision and mission statements",
      "Family core values",
      "Family identity and culture",
      "Family policies and principles",
      "Family leadership structure",
      "Roles and responsibilities",
      "Family decision-making framework",
      "Family meetings and minutes",
      "Family resolutions and action tracking",
      "Annual family performance review",
      "Family code of conduct",
      "Family strategic planning"
    ],
    "description": "The foundation upon which the family operates."
  },
  {
    "title": "Marriage and Relationship Administration",
    "features": [
      "Marriage vision and goals",
      "Relationship health assessments",
      "Couple check-ins",
      "Marriage milestones",
      "Date night planning",
      "Communication journal",
      "Conflict resolution framework",
      "Marriage counselling records",
      "Shared expectations",
      "Love languages and preferences",
      "Intimacy and relationship wellness",
      "Appreciation journal",
      "Marriage retreats",
      "Individual and collective commitments"
    ],
    "description": "Intentionally nurturing the relationship upon which the home is established."
  },
  {
    "title": "Family Financial Management",
    "features": [
      "Family income management",
      "Household budgeting",
      "Expense tracking",
      "Joint and individual financial contributions",
      "Savings management",
      "Investment portfolio tracking",
      "Debt management",
      "Emergency funds",
      "Financial goal setting",
      "Recurring bills and subscriptions",
      "Tax administration",
      "Insurance management",
      "Family net worth dashboard",
      "Retirement planning",
      "Financial obligations to extended family",
      "Financial approvals",
      "Charitable giving and donations",
      "Family financial reports"
    ],
    "description": "Managing the economic resources of the household."
  },
  {
    "title": "Household Operations",
    "features": [
      "Household chores",
      "Responsibility allocation",
      "Cleaning schedules",
      "Laundry management",
      "Household routines",
      "Grocery shopping",
      "Household supplies inventory",
      "Waste management",
      "Utility management",
      "Domestic staff management",
      "Service provider directory",
      "Home operational expenses",
      "Household standard operating procedures",
      "Recurring task automation",
      "Household operational calendar"
    ],
    "description": "Managing the day-to-day functioning of the home."
  },
  {
    "title": "Property and Asset Management",
    "features": [
      "Residential property register",
      "Land and real estate portfolio",
      "Vehicle management",
      "Furniture and appliances register",
      "Valuable possessions inventory",
      "Ownership documentation",
      "Asset valuations",
      "Maintenance schedules",
      "Repairs and renovations",
      "Warranty management",
      "Property taxes",
      "Asset acquisition and disposal",
      "Mortgage tracking",
      "Rental property management",
      "Asset insurance"
    ],
    "description": "Administering everything the family owns."
  },
  {
    "title": "Family Spiritual Administration",
    "features": [
      "Family spiritual vision",
      "Family altar",
      "Family prayer schedule",
      "Prayer requests",
      "Answered prayers and testimonies",
      "Family Bible study",
      "Scripture memorisation",
      "Family fasting calendar",
      "Prophetic words and promises",
      "Spiritual retreats",
      "Family devotional library",
      "Church and ministry commitments",
      "Family service and kingdom projects",
      "Spiritual milestones",
      "Spiritual heritage documentation"
    ],
    "description": "Establishing and nurturing the spiritual atmosphere of the home."
  },
  {
    "title": "Health and Wellness",
    "features": [
      "Family health profiles",
      "Medical history",
      "Medical appointments",
      "Medication management",
      "Vaccination records",
      "Health insurance",
      "Preventive health screenings",
      "Family medical history",
      "Mental health check-ins",
      "Fitness and wellness goals",
      "Healthcare provider directory",
      "Emergency medical information",
      "Pregnancy and maternal care coordination",
      "Elderly care management",
      "Family health expenditure"
    ],
    "description": "Protecting the physical, mental and emotional well-being of the household."
  },
  {
    "title": "Food and Nutrition Management",
    "features": [
      "Weekly and monthly meal planning",
      "Family recipe library",
      "Dietary preferences",
      "Food allergies",
      "Pantry inventory",
      "Refrigerator and freezer inventory",
      "Grocery lists",
      "Food expenditure",
      "Food expiration reminders",
      "Meal preparation schedules",
      "Nutritional planning",
      "Food supplier directory",
      "Family dining schedules",
      "Food waste monitoring"
    ],
    "description": "Administering the nourishment of the household."
  },
  {
    "title": "Family Calendar and Scheduling",
    "features": [
      "Shared family calendar",
      "Individual calendars",
      "Birthdays and anniversaries",
      "School events",
      "Work schedules",
      "Medical appointments",
      "Family meetings",
      "Religious commitments",
      "Holidays and vacations",
      "Appointment reminders",
      "Recurring events",
      "Scheduling conflict detection",
      "Family availability",
      "Transportation schedules",
      "Family time planning"
    ],
    "description": "Coordinating the time and commitments of every household member."
  },
  {
    "title": "Family Human Resource Management",
    "features": [
      "Household staff recruitment",
      "Nanny management",
      "Housekeeper management",
      "Driver management",
      "Caregiver management",
      "Staff profiles",
      "Employment contracts",
      "Background check records",
      "Payroll administration",
      "Attendance tracking",
      "Leave management",
      "Performance assessments",
      "Staff training",
      "Duty allocation",
      "Emergency contacts",
      "Employment termination and handover"
    ],
    "description": "Managing the people who support the functioning of the home."
  },
  {
    "title": "Family Records and Documentation",
    "features": [
      "Birth certificates",
      "Marriage certificates",
      "Passports",
      "Identification documents",
      "Immigration records",
      "Educational certificates",
      "Medical documents",
      "Employment documents",
      "Property documents",
      "Insurance policies",
      "Financial documents",
      "Legal agreements",
      "Document expiration reminders",
      "Document renewal tracking",
      "Secure document sharing",
      "Document access permissions"
    ],
    "description": "A secure repository of the family's essential information."
  },
  {
    "title": "Family Safety and Security",
    "features": [
      "Emergency response plans",
      "Emergency contact directory",
      "Home security checklist",
      "Visitor management",
      "Home access administration",
      "Fire safety management",
      "Emergency evacuation plans",
      "Digital security",
      "Family cybersecurity awareness",
      "Identity protection",
      "Disaster preparedness",
      "Travel safety planning",
      "Security incident reporting",
      "Family emergency communication",
      "Emergency supply inventory"
    ],
    "description": "Protecting the family, its members, information and assets."
  },
  {
    "title": "Family Legal and Compliance Management",
    "features": [
      "Marriage legal documentation",
      "Wills and trusts",
      "Powers of attorney",
      "Guardianship arrangements",
      "Immigration compliance",
      "Tax obligations",
      "Property ownership agreements",
      "Domestic employment compliance",
      "Legal deadlines",
      "Beneficiary designations",
      "Family legal adviser directory",
      "Legal correspondence",
      "Contract management",
      "Estate administration"
    ],
    "description": "Ensuring that the family's legal and statutory affairs are properly administered."
  },
  {
    "title": "Family Projects and Strategic Initiatives",
    "features": [
      "Family project portfolio",
      "Home construction projects",
      "Home renovation projects",
      "Relocation projects",
      "Family business initiatives",
      "Investment projects",
      "Educational sponsorship projects",
      "Philanthropic projects",
      "Project budgets",
      "Milestone tracking",
      "Project timelines",
      "Responsibility allocation",
      "Risk registers",
      "Project performance reports",
      "Project documentation"
    ],
    "description": "Helping the family execute its collective ambitions."
  },
  {
    "title": "Extended Family and Kinship Management",
    "features": [
      "Extended family directory",
      "Family tree",
      "Family relationships mapping",
      "Extended family commitments",
      "Financial support administration",
      "Elderly parent support",
      "Family reunions",
      "Extended family meetings",
      "Family welfare contributions",
      "Important extended family events",
      "Family emergency support",
      "Family conflict resolution",
      "Intergenerational relationship management"
    ],
    "description": "Recognising that the household exists within a wider family ecosystem."
  },
  {
    "title": "Hospitality and Social Administration",
    "features": [
      "Guest directory",
      "Visitor scheduling",
      "Guest accommodation planning",
      "Family event planning",
      "Dinner hosting",
      "Invitations and RSVPs",
      "Gift management",
      "Social commitments",
      "Community involvement",
      "Neighbourhood relationships",
      "Hospitality expenditure",
      "Guest preferences",
      "Family celebrations",
      "Volunteer activities"
    ],
    "description": "Managing how the family receives, serves and relates to others."
  },
  {
    "title": "Travel and Mobility",
    "features": [
      "Family vacation planning",
      "Travel itineraries",
      "Travel budgets",
      "Flight and hotel records",
      "Visa administration",
      "Passport validity tracking",
      "Travel insurance",
      "Packing checklists",
      "Vehicle servicing",
      "Vehicle registration renewals",
      "Transportation arrangements",
      "School pickup and drop-off coordination",
      "Travel emergency information",
      "Travel history"
    ],
    "description": "Coordinating the movement and travel requirements of the family."
  },
  {
    "title": "Family Culture, Recreation and Experiences",
    "features": [
      "Family traditions",
      "Family rituals",
      "Family bucket list",
      "Family recreation",
      "Game nights",
      "Family outings",
      "Holiday traditions",
      "Family reading lists",
      "Shared hobbies",
      "Cultural heritage",
      "Language preservation",
      "Family bonding activities",
      "Family experience journal",
      "Celebration planning",
      "Family memory albums"
    ],
    "description": "Ensuring that the family does not merely function but enjoys life together."
  },
  {
    "title": "Family Legacy and Generational Continuity",
    "features": [
      "Family history",
      "Ancestral records",
      "Family heritage",
      "Family name and identity",
      "Family crest and symbols",
      "Generational vision",
      "Family legacy statements",
      "Generational wealth planning",
      "Succession planning",
      "Knowledge transfer",
      "Family wisdom repository",
      "Letters to future generations",
      "Family philanthropic legacy",
      "Family archives",
      "Intergenerational mentorship",
      "Preservation of family testimonies"
    ],
    "description": "Building a family that transcends its founding generation."
  },
  {
    "title": "Family Intelligence and Performance",
    "features": [
      "Family health dashboard",
      "Annual family review",
      "Financial performance indicators",
      "Family goal achievement",
      "Household operational efficiency",
      "Relationship wellness trends",
      "Spiritual commitments overview",
      "Family time distribution",
      "Project performance",
      "Risk and vulnerability assessments",
      "Upcoming obligations",
      "Family resource utilisation",
      "AI-generated family insights",
      "Personalised recommendations",
      "Family annual report"
    ],
    "description": "Providing insight into the overall state and progress of the family."
  }
]
