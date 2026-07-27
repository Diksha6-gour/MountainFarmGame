// ============================================
// GOVERNMENT SCHEMES DATA - ENHANCED VERSION
// ============================================

const schemesData = [
    // NATIONAL SCHEMES - All India
    {
        id: 1,
        name: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
        category: "cash",
        state: "all",
        whatItProvides: "₹6,000 per year in 3 installments directly to your bank",
        eligibility: "Small & marginal farmers owning up to 2 hectares of land",
        howToAvail: "Register at CSC (Common Service Center), bank, or online at pmkisan.gov.in",
        link: "https://pmkisan.gov.in/",
        icon: "💰",
        eligibilityQuestions: [
            { question: "Do you own agricultural land?", key: "hasLand", required: "yes" },
            { question: "Is your total land 2 hectares (5 acres) or less?", key: "landSize", required: "yes" },
            { question: "Are you currently farming this land?", key: "isFarming", required: "yes" },
            { question: "Do you have Aadhaar card linked to bank account?", key: "hasAadhaar", required: "yes" },
            { question: "Are you an income tax payer?", key: "taxPayer", required: "no" }
        ]
    },
    {
        id: 2,
        name: "PM Fasal Bima Yojana (Crop Insurance)",
        category: "insurance",
        state: "all",
        whatItProvides: "Get money if crops are damaged by floods, drought, hailstorm, pests, or diseases",
        eligibility: "All farmers (land owners & tenants). You pay only ₹2 per ₹100 crop value. Government pays rest",
        howToAvail: "Enroll at your bank, CSC center, or online within 2 weeks of sowing crops",
        link: "https://pmfby.gov.in/",
        icon: "🛡️",
        eligibilityQuestions: [
            { question: "Do you currently grow crops?", key: "growsCrops", required: "yes" },
            { question: "Have you taken any crop loan from bank?", key: "hasLoan", required: "any" },
            { question: "Do you have land documents or tenancy agreement?", key: "hasDocuments", required: "yes" },
            { question: "Can you pay small premium (1.5-2% of crop value)?", key: "canPayPremium", required: "yes" }
        ]
    },
    {
        id: 3,
        name: "Kisan Credit Card (KCC)",
        category: "loan",
        state: "all",
        whatItProvides: "Get card to withdraw money anytime for farming needs. Pay only 4% interest per year up to ₹3 lakh",
        eligibility: "Any farmer who owns land or grows crops on rented land. Tenant farmers can also get KCC",
        howToAvail: "Go to nearest bank with Aadhaar card and land papers (RTC, pattadar passbook, or lease agreement)",
        link: "https://www.nabard.org/auth/writereaddata/tender/2506210419Final-KCC-Booklet.pdf",
        icon: "🏦",
        eligibilityQuestions: [
            { question: "Do you need money for farming activities?", key: "needsLoan", required: "yes" },
            { question: "Do you have land ownership or tenancy rights?", key: "hasLandRights", required: "yes" },
            { question: "Do you have Aadhaar card?", key: "hasAadhaar", required: "yes" },
            { question: "Can you repay the loan from farming income?", key: "canRepay", required: "yes" },
            { question: "Have you ever defaulted on a loan?", key: "noDefault", required: "no" }
        ]
    },
    {
        id: 4,
        name: "Soil Health Card Scheme",
        category: "cash",
        state: "all",
        whatItProvides: "Free soil testing + Report card with nutrient recommendations",
        eligibility: "All farmers can get their soil tested for free",
        howToAvail: "Contact nearest Agriculture Department office or Krishi Vigyan Kendra",
        link: "https://soilhealth.dac.gov.in/",
        icon: "🌱",
        eligibilityQuestions: [
            { question: "Do you want to test your soil health?", key: "wantsSoilTest", required: "yes" },
            { question: "Do you have access to agricultural land?", key: "hasLand", required: "yes" }
        ]
    },
    {
        id: 5,
        name: "PM Kisan Maandhan Yojana (Pension)",
        category: "cash",
        state: "all",
        whatItProvides: "₹3,000 monthly pension after 60 years of age",
        eligibility: "Small & marginal farmers aged 18-40 years",
        howToAvail: "Enroll at CSC with Aadhaar card and contribute ₹55-200/month",
        link: "https://maandhan.in/shramyogi",
        icon: "👴",
        eligibilityQuestions: [
            { question: "Are you between 18-40 years old?", key: "ageEligible", required: "yes" },
            { question: "Do you own land up to 2 hectares?", key: "landSize", required: "yes" },
            { question: "Can you contribute ₹55-200 monthly till age 60?", key: "canContribute", required: "yes" }
        ]
    },
    {
        id: 6,
        name: "National Agriculture Market (e-NAM)",
        category: "cash",
        state: "all",
        whatItProvides: "Online platform to sell crops at better prices across India",
        eligibility: "All farmers can register and trade online",
        howToAvail: "Register at e-NAM portal or visit nearest e-NAM mandi",
        link: "https://www.enam.gov.in/web/",
        icon: "🏪",
        eligibilityQuestions: [
            { question: "Do you want to sell crops online?", key: "wantsOnlineSale", required: "yes" },
            { question: "Do you have a smartphone or can visit e-NAM mandi?", key: "hasAccess", required: "yes" },
            { question: "Do you have bank account?", key: "hasBankAccount", required: "yes" }
        ]
    },
    {
        id: 7,
        name: "Pradhan Mantri Krishi Sinchai Yojana (Irrigation)",
        category: "cash",
        state: "all",
        whatItProvides: "Financial help (up to 90% subsidy) for drip, sprinkler irrigation systems",
        eligibility: "All farmers wanting to install modern irrigation",
        howToAvail: "Apply through District Agriculture Office or online portal",
        link: "https://pmksy.gov.in/",
        icon: "💧",
        eligibilityQuestions: [
            { question: "Do you need modern irrigation system?", key: "needsIrrigation", required: "yes" },
            { question: "Can you pay 10-40% of installation cost?", key: "canPayShare", required: "yes" },
            { question: "Do you own the land?", key: "ownsLand", required: "yes" }
        ]
    },
    {
        id: 8,
        name: "Paramparagat Krishi Vikas Yojana (Organic Farming)",
        category: "cash",
        state: "all",
        whatItProvides: "₹50,000 per hectare support for 3 years to adopt organic farming",
        eligibility: "Farmers willing to practice organic farming in groups",
        howToAvail: "Form a group of 50 farmers, apply through Agriculture Department",
        link: "https://pgsindia-ncof.gov.in/PKVY/Index.aspx",
        icon: "🌿",
        eligibilityQuestions: [
            { question: "Do you want to do organic farming?", key: "wantsOrganic", required: "yes" },
            { question: "Can you form a group of at least 50 farmers?", key: "canFormGroup", required: "yes" },
            { question: "Are you willing to stop chemical pesticides/fertilizers?", key: "willStopChemicals", required: "yes" }
        ]
    },
    {
        id: 9,
        name: "Kisan Rail & Kisan Udan",
        category: "cash",
        state: "all",
        whatItProvides: "50% subsidy on transport of perishable farm products by rail/air",
        eligibility: "All farmers transporting perishable crops",
        howToAvail: "Book through Indian Railways or airport cargo facility",
        link: "https://www.indianrailways.gov.in/railwayboard/view_section.jsp?lang=0&id=0,1,304,366,554,1778",
        icon: "🚂",
        eligibilityQuestions: [
            { question: "Do you grow perishable crops (fruits, vegetables)?", key: "growsPerishable", required: "yes" },
            { question: "Do you need to transport crops to far markets?", key: "needsTransport", required: "yes" },
            { question: "Can you arrange packaging for transport?", key: "canPackage", required: "yes" }
        ]
    },
    {
        id: 10,
        name: "Sub-Mission on Agricultural Mechanization",
        category: "cash",
        state: "all",
        whatItProvides: "40-80% subsidy on farm equipment (tractors, harvesters, etc.)",
        eligibility: "All farmers, SC/ST/Women get higher subsidy",
        howToAvail: "Apply at District Agriculture Office with land documents",
        link: "https://agrimachinery.nic.in/",
        icon: "🚜",
        eligibilityQuestions: [
            { question: "Do you need farm machinery?", key: "needsMachinery", required: "yes" },
            { question: "Can you pay 20-60% of equipment cost?", key: "canPayRemaining", required: "yes" },
            { question: "Do you have sufficient land to use equipment?", key: "hasLandForEquipment", required: "yes" }
        ]
    },

    // TELANGANA STATE SCHEMES
    {
        id: 11,
        name: "Rythu Bandhu Scheme",
        category: "cash",
        state: "telangana",
        whatItProvides: "₹10,000 per acre per year for each crop season (₹5,000 x 2 seasons)",
        eligibility: "All farmers owning agricultural land in Telangana",
        howToAvail: "Automatic credit to bank account linked with land records",
        link: "https://rythubandhu.telangana.gov.in/Default_RB1.aspx",
        icon: "💰",
        eligibilityQuestions: [
            { question: "Do you own agricultural land in Telangana?", key: "hasLandTelangana", required: "yes" },
            { question: "Is your land properly registered in Dharani portal?", key: "landRegistered", required: "yes" },
            { question: "Is your bank account linked to Aadhaar?", key: "bankLinked", required: "yes" }
        ]
    },
    {
        id: 12,
        name: "Rythu Bima Scheme",
        category: "insurance",
        state: "telangana",
        whatItProvides: "₹5 lakh life insurance for farmers (18-59 years). Free premium by govt",
        eligibility: "All farmers aged 18-59 in Telangana",
        howToAvail: "Automatic enrollment. Family gets ₹5 lakh in case of farmer's death",
        link: "https://rythubima.telangana.gov.in/",
        icon: "🛡️",
        eligibilityQuestions: [
            { question: "Are you a farmer in Telangana?", key: "farmerTelangana", required: "yes" },
            { question: "Are you between 18-59 years old?", key: "ageEligibleTelangana", required: "yes" },
            { question: "Do you have Rythu Bandhu enrollment?", key: "hasRythuBandhu", required: "yes" }
        ]
    },
    {
        id: 13,
        name: "Nethanna Bima (Weaver Insurance)",
        category: "insurance",
        state: "telangana",
        whatItProvides: "₹5 lakh insurance for handloom weavers",
        eligibility: "Registered handloom weavers in Telangana",
        howToAvail: "Register with Handloom Department",
        link: "https://handloomtelangana.cgg.gov.in/",
        icon: "🛡️",
        eligibilityQuestions: [
            { question: "Are you a handloom weaver?", key: "isWeaver", required: "yes" },
            { question: "Are you registered with Handloom Department?", key: "isRegistered", required: "yes" }
        ]
    },

    // KARNATAKA STATE SCHEMES
    {
        id: 14,
        name: "Raitha Shakti Scheme",
        category: "cash",
        state: "karnataka",
        whatItProvides: "₹10,000 per year for farming support",
        eligibility: "Small & marginal farmers in Karnataka",
        howToAvail: "Apply through Revenue Department or online portal",
        link: "https://raitamitra.karnataka.gov.in/",
        icon: "💰",
        eligibilityQuestions: [
            { question: "Do you own agricultural land in Karnataka?", key: "hasLandKarnataka", required: "yes" },
            { question: "Is your land 2 hectares or less?", key: "landSizeKarnataka", required: "yes" },
            { question: "Do you have RTC (Record of Rights)?", key: "hasRTC", required: "yes" }
        ]
    },
    {
        id: 15,
        name: "Krishi Bhagya Scheme",
        category: "cash",
        state: "karnataka",
        whatItProvides: "Financial support for borewell, drip irrigation, farm pond construction",
        eligibility: "Farmers in Karnataka needing irrigation support",
        howToAvail: "Apply at Agriculture Department office",
        link: "https://raitamitra.karnataka.gov.in/english",
        icon: "💧",
        eligibilityQuestions: [
            { question: "Do you need irrigation facilities in Karnataka?", key: "needsIrrigationKarnataka", required: "yes" },
            { question: "Do you have land ownership documents?", key: "hasDocuments", required: "yes" },
            { question: "Can you contribute to the project cost?", key: "canContribute", required: "yes" }
        ]
    },
    {
        id: 16,
        name: "Sanjeevini Scheme (Crop Insurance)",
        category: "insurance",
        state: "karnataka",
        whatItProvides: "Crop insurance with low premium (free for many farmers)",
        eligibility: "All farmers in Karnataka",
        howToAvail: "Enroll during crop season at banks or online",
        link: "https://raitamitra.karnataka.gov.in/",
        icon: "🛡️",
        eligibilityQuestions: [
            { question: "Do you grow crops in Karnataka?", key: "growsCropsKarnataka", required: "yes" },
            { question: "Are you enrolled in PM-KISAN or state schemes?", key: "enrolledInSchemes", required: "any" }
        ]
    },

    // LANDLESS & TENANT FARMERS
    {
        id: 17,
        name: "Support for Tenant Farmers",
        category: "landless",
        state: "all",
        whatItProvides: "Tenant farmers can get Kisan Credit Card & crop insurance",
        eligibility: "Farmers who take land on rent/lease with valid agreement",
        howToAvail: "Submit tenancy agreement at bank or agriculture office",
        link: "https://pmfby.gov.in/",
        icon: "🌾",
        eligibilityQuestions: [
            { question: "Do you farm on rented/leased land?", key: "isTenant", required: "yes" },
            { question: "Do you have written rental/lease agreement?", key: "hasAgreement", required: "yes" },
            { question: "Is the agreement notarized or registered?", key: "agreementValid", required: "yes" }
        ]
    },
    {
        id: 18,
        name: "MGNREGA (Work Guarantee)",
        category: "landless",
        state: "all",
        whatItProvides: "100 days guaranteed wage work per year at ₹200+ per day",
        eligibility: "All rural households including landless farmers",
        howToAvail: "Register at Gram Panchayat office with family details",
        link: "https://nrega.nic.in/Netnrega/home.aspx",
        icon: "🌾",
        eligibilityQuestions: [
            { question: "Do you live in a rural area?", key: "isRural", required: "yes" },
            { question: "Do you need wage employment?", key: "needsWork", required: "yes" },
            { question: "Are you willing to do manual work?", key: "willingToWork", required: "yes" }
        ]
    },

    // WOMEN FARMERS
    {
        id: 19,
        name: "Mahila Kisan Sashaktikaran Pariyojana",
        category: "women",
        state: "all",
        whatItProvides: "Special training, tools, and financial help for women farmers",
        eligibility: "Women farmers & agricultural laborers",
        howToAvail: "Contact Women's Agriculture Department or local KVK",
        link: "https://rural.nic.in/en/programme/mahila-kisan-sashaktikaran-pariyojana-mksp",
        icon: "👩‍🌾",
        eligibilityQuestions: [
            { question: "Are you a woman farmer or farm worker?", key: "isWomanFarmer", required: "yes" },
            { question: "Are you involved in agriculture activities?", key: "inAgriculture", required: "yes" }
        ]
    },
    {
        id: 20,
        name: "Stand-Up India (Loans for Women)",
        category: "women",
        state: "all",
        whatItProvides: "Loans from ₹10 lakh to ₹1 crore for women entrepreneurs in agriculture",
        eligibility: "Women farmers wanting to start agri-business",
        howToAvail: "Apply at any bank with business plan",
        link: "https://www.standupmitra.in/",
        icon: "👩‍🌾",
        eligibilityQuestions: [
            { question: "Are you a woman entrepreneur?", key: "isWoman", required: "yes" },
            { question: "Do you want to start agriculture business?", key: "wantsBusiness", required: "yes" },
            { question: "Do you have a business plan?", key: "hasBusinessPlan", required: "yes" },
            { question: "Can you provide collateral or guarantor?", key: "hasCollateral", required: "yes" }
        ]
    },

    // MORE TELANGANA SCHEMES
    {
        id: 21,
        name: "Mission Kakatiya (Tank Restoration)",
        category: "cash",
        state: "telangana",
        whatItProvides: "Government restores local water tanks. Farmers get better irrigation access",
        eligibility: "All farmers near restored tanks in Telangana get free irrigation water",
        howToAvail: "Contact local Irrigation Department to register for restored tank water",
        link: "https://irrigation.telangana.gov.in/",
        icon: "💧",
        eligibilityQuestions: [
            { question: "Is there a tank near your farm in Telangana?", key: "nearTank", required: "yes" },
            { question: "Do you need irrigation water for crops?", key: "needsWater", required: "yes" }
        ]
    },
    {
        id: 22,
        name: "TS-iPASS (Agricultural Startups)",
        category: "loan",
        state: "telangana",
        whatItProvides: "Quick approvals and loans for starting food processing or agri-business in Telangana",
        eligibility: "Farmers or entrepreneurs wanting to start agri-business in Telangana",
        howToAvail: "Apply online at TS-iPASS portal with business idea",
        link: "https://ipass.telangana.gov.in/",
        icon: "🏭",
        eligibilityQuestions: [
            { question: "Do you want to start food processing or agri-business?", key: "wantsAgribusiness", required: "yes" },
            { question: "Are you in Telangana?", key: "inTelangana", required: "yes" },
            { question: "Do you have a clear business plan?", key: "hasPlan", required: "yes" }
        ]
    },

    // MORE KARNATAKA SCHEMES
    {
        id: 23,
        name: "Bhoochetana Programme (Soil Health)",
        category: "cash",
        state: "karnataka",
        whatItProvides: "Free soil testing, balanced fertilizer recommendations, and micronutrient support",
        eligibility: "All farmers in Karnataka wanting to improve soil health",
        howToAvail: "Visit nearest Agriculture Office with soil sample",
        link: "https://raitamitra.karnataka.gov.in/",
        icon: "🌱",
        eligibilityQuestions: [
            { question: "Do you farm in Karnataka?", key: "farmsKarnataka", required: "yes" },
            { question: "Do you want to improve your soil quality?", key: "wantsSoilImprovement", required: "yes" }
        ]
    },
    {
        id: 24,
        name: "Suvarna Bhoomi Yojana (Agricultural Land Purchase)",
        category: "loan",
        state: "karnataka",
        whatItProvides: "Low-interest loans to farmers for buying agricultural land",
        eligibility: "Small farmers in Karnataka wanting to buy more farming land",
        howToAvail: "Apply at Karnataka Bank Development Corporation with land details",
        link: "https://kbjnl.karnataka.gov.in/",
        icon: "🏞️",
        eligibilityQuestions: [
            { question: "Do you want to buy agricultural land in Karnataka?", key: "wantsToBuyLand", required: "yes" },
            { question: "Can you repay loan in 10-15 years?", key: "canRepayLongTerm", required: "yes" },
            { question: "Do you already farm on some land?", key: "alreadyFarms", required: "yes" }
        ]
    },

    // MORE INSURANCE SCHEMES
    {
        id: 25,
        name: "Weather Based Crop Insurance Scheme",
        category: "insurance",
        state: "all",
        whatItProvides: "Insurance payout based on rainfall, temperature data. No need to prove crop damage",
        eligibility: "All farmers who face weather-related crop risks",
        howToAvail: "Enroll at banks or insurance companies at sowing time. Premium only ₹2-3%",
        link: "https://aicofindia.com/",
        icon: "🌦️",
        eligibilityQuestions: [
            { question: "Do you grow crops that depend on good weather?", key: "weatherDependent", required: "yes" },
            { question: "Have you faced crop loss due to bad weather before?", key: "facedWeatherLoss", required: "any" },
            { question: "Can you pay 2-3% premium of crop value?", key: "canPayPremium", required: "yes" }
        ]
    },
    {
        id: 26,
        name: "Livestock Insurance Scheme",
        category: "insurance",
        state: "all",
        whatItProvides: "Insurance for cattle, buffalo, goat, sheep, pig, poultry. Get money if animal dies",
        eligibility: "All farmers with livestock. Government pays 50% of premium",
        howToAvail: "Contact Animal Husbandry Department or nearest veterinary center",
        link: "https://dahd.nic.in/",
        icon: "🐄",
        eligibilityQuestions: [
            { question: "Do you own livestock (cows, buffalo, goats, poultry)?", key: "ownsLivestock", required: "yes" },
            { question: "Are your animals healthy now?", key: "animalsHealthy", required: "yes" },
            { question: "Can you pay 50% of insurance premium?", key: "canPayHalfPremium", required: "yes" }
        ]
    },

    // MORE LOAN SCHEMES
    {
        id: 27,
        name: "Agriculture Infrastructure Fund",
        category: "loan",
        state: "all",
        whatItProvides: "Loans up to ₹2 crore at 3% interest for cold storage, warehouse, processing units",
        eligibility: "Farmers, cooperatives, FPOs wanting to build farm infrastructure",
        howToAvail: "Apply at any commercial bank with project details and land documents",
        link: "https://agriinfra.dac.gov.in/",
        icon: "🏭",
        eligibilityQuestions: [
            { question: "Do you want to build cold storage, warehouse, or processing unit?", key: "wantsInfrastructure", required: "yes" },
            { question: "Do you have land for construction?", key: "hasConstructionLand", required: "yes" },
            { question: "Can you invest at least 10% of project cost?", key: "canInvest10Percent", required: "yes" }
        ]
    },
    {
        id: 28,
        name: "Dairy Entrepreneurship Development Scheme",
        category: "loan",
        state: "all",
        whatItProvides: "Subsidy and loan for starting dairy farm with 10+ animals. Get 25-33% subsidy",
        eligibility: "Farmers wanting to start dairy business. No previous dairy experience needed",
        howToAvail: "Apply at NABARD or nearest bank with dairy project plan",
        link: "https://www.nabard.org/",
        icon: "🥛",
        eligibilityQuestions: [
            { question: "Do you want to start a dairy farm?", key: "wantsDairy", required: "yes" },
            { question: "Do you have space to keep 10 or more animals?", key: "hasSpaceForAnimals", required: "yes" },
            { question: "Can you spend 4-5 hours daily on dairy work?", key: "hasTimeForDairy", required: "yes" },
            { question: "Do you have water supply for animals?", key: "hasWaterSupply", required: "yes" }
        ]
    },

    // MORE CASH SUPPORT SCHEMES
    {
        id: 29,
        name: "National Horticulture Mission (Fruits & Vegetables)",
        category: "cash",
        state: "all",
        whatItProvides: "40-50% subsidy for growing fruits, vegetables, flowers. Support for polyhouse, shade net",
        eligibility: "Farmers wanting to grow high-value horticultural crops",
        howToAvail: "Apply at District Horticulture Officer with land details",
        link: "https://midh.gov.in/",
        icon: "🍎",
        eligibilityQuestions: [
            { question: "Do you want to grow fruits, vegetables or flowers?", key: "wantsHorticulture", required: "yes" },
            { question: "Do you have at least 0.5 hectare (1 acre) land?", key: "hasMinimumLand", required: "yes" },
            { question: "Can you arrange water for irrigation?", key: "hasIrrigationAccess", required: "yes" }
        ]
    },
    {
        id: 30,
        name: "National Beekeeping & Honey Mission",
        category: "cash",
        state: "all",
        whatItProvides: "Subsidy for beekeeping equipment. Training and honey processing support",
        eligibility: "Any farmer wanting to start beekeeping. Very little land needed",
        howToAvail: "Contact Khadi and Village Industries Commission (KVIC) office",
        link: "https://www.kvic.gov.in/",
        icon: "🐝",
        eligibilityQuestions: [
            { question: "Do you want to start beekeeping for honey production?", key: "wantsBeekeeping", required: "yes" },
            { question: "Do you have flowering plants/trees near your area?", key: "hasFlowers", required: "yes" },
            { question: "Are you ready to learn beekeeping techniques?", key: "willingToLearn", required: "yes" }
        ]
    },

    // MORE LANDLESS SCHEMES
    {
        id: 31,
        name: "Pradhan Mantri Mudra Yojana (Small Business Loans)",
        category: "landless",
        state: "all",
        whatItProvides: "Loans up to ₹10 lakh without collateral for starting small agri-business",
        eligibility: "Landless farmers or laborers wanting to start small business (vegetable selling, food processing, etc.)",
        howToAvail: "Visit any bank with your business idea. No land documents needed",
        link: "https://www.mudra.org.in/",
        icon: "💼",
        eligibilityQuestions: [
            { question: "Do you want to start a small business related to agriculture?", key: "wantsSmallBusiness", required: "yes" },
            { question: "Do you need loan amount less than ₹10 lakh?", key: "needsSmallLoan", required: "yes" },
            { question: "Can you repay loan in small monthly installments?", key: "canRepayMonthly", required: "yes" }
        ]
    },
    {
        id: 32,
        name: "Deendayal Antyodaya Yojana (Skill Training)",
        category: "landless",
        state: "all",
        whatItProvides: "Free skill training in dairy, poultry, mushroom cultivation, food processing + job placement",
        eligibility: "Landless rural poor, agricultural laborers, anyone wanting to learn new skills",
        howToAvail: "Register at nearest Rural Self Employment Training Institute or Block Development Office",
        link: "https://aajeevika.gov.in/",
        icon: "🎓",
        eligibilityQuestions: [
            { question: "Do you want to learn new agricultural skills?", key: "wantsTraining", required: "yes" },
            { question: "Can you attend 3-6 months training program?", key: "canAttendTraining", required: "yes" },
            { question: "Are you willing to start self-employment after training?", key: "willingSelfEmployment", required: "yes" }
        ]
    },

    // MORE WOMEN FARMER SCHEMES
    {
        id: 33,
        name: "Rashtriya Mahila Kosh (Women's Credit)",
        category: "women",
        state: "all",
        whatItProvides: "Low-interest loans for women to start dairy, poultry, vegetable farming, or food business",
        eligibility: "Women from poor families wanting to start income-generating activities",
        howToAvail: "Apply through Self-Help Groups (SHG) or directly at RMK office",
        link: "https://rmk.nic.in/",
        icon: "👩‍🌾",
        eligibilityQuestions: [
            { question: "Are you a woman from economically weaker section?", key: "isWomanPoor", required: "yes" },
            { question: "Do you want to start income-generating activity?", key: "wantsIncome", required: "yes" },
            { question: "Are you part of Self-Help Group or willing to join?", key: "inSHG", required: "any" }
        ]
    },
    {
        id: 34,
        name: "Stree Shakti Package (Women's Special Banking)",
        category: "women",
        state: "all",
        whatItProvides: "0.25% interest rate discount on all agriculture loans for women farmers",
        eligibility: "Women farmers taking any agricultural loan",
        howToAvail: "Mention you are a woman farmer when applying for KCC or any agri-loan at bank",
        link: "https://www.nabard.org/",
        icon: "🏦",
        eligibilityQuestions: [
            { question: "Are you a woman involved in farming?", key: "isWomanInFarming", required: "yes" },
            { question: "Do you need agricultural loan?", key: "needsAgriLoan", required: "yes" }
        ]
    },

    // ADDITIONAL STATE SCHEMES FOR DIVERSITY
    {
        id: 35,
        name: "CM Krishi Protsahan Yojana (Telangana)",
        category: "cash",
        state: "telangana",
        whatItProvides: "Additional ₹4,000 per acre bonus for farmers growing certain crops (pulses, oilseeds)",
        eligibility: "Telangana farmers growing government-recommended crops",
        howToAvail: "Register crop details at e-Crop portal during sowing season",
        link: "https://ecrop.telangana.gov.in/",
        icon: "🌾",
        eligibilityQuestions: [
            { question: "Do you farm in Telangana?", key: "farmsTelangana", required: "yes" },
            { question: "Will you grow pulses or oilseeds this season?", key: "willGrowPulses", required: "yes" },
            { question: "Have you registered on e-Crop portal?", key: "registeredEcrop", required: "yes" }
        ]
    },
    {
        id: 36,
        name: "Raitha Siri Scheme (Karnataka)",
        category: "loan",
        state: "karnataka",
        whatItProvides: "Interest-free loans up to ₹50,000 for buying seeds, fertilizers, pesticides",
        eligibility: "Small and marginal farmers in Karnataka",
        howToAvail: "Apply at Primary Agricultural Cooperative Society (PACS) with Aadhaar",
        link: "https://raitamitra.karnataka.gov.in/",
        icon: "🌱",
        eligibilityQuestions: [
            { question: "Are you a small farmer in Karnataka with less than 2 hectares land?", key: "smallFarmerKarnataka", required: "yes" },
            { question: "Do you need money for buying farm inputs this season?", key: "needsInputMoney", required: "yes" },
            { question: "Can you repay loan after harvest within 6 months?", key: "canRepayAfterHarvest", required: "yes" }
        ]
    }
];

// ============================================
// GAMIFICATION & STATE MANAGEMENT
// ============================================

let userProgress = {
    checkedSchemes: [],
    totalPoints: 0,
    favorites: []
};

let currentCarouselIndex = 0;
let filteredSchemes = [];

// Load progress from localStorage
function loadProgress() {
    const saved = localStorage.getItem('schemesProgress');
    if (saved) {
        userProgress = JSON.parse(saved);
    }
}

// Save progress to localStorage
function saveProgress() {
    localStorage.setItem('schemesProgress', JSON.stringify(userProgress));
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing schemes page...');
    console.log('Total schemes data:', schemesData.length);
    
    loadProgress();
    filteredSchemes = schemesData;
    
    console.log('Filtered schemes:', filteredSchemes.length);
    console.log('Rendering carousel...');
    
    renderCarousel(filteredSchemes);
    updateProgressDisplay();
    initializeFilters();
    initializeSearch();
    initializeModals();
    initializeLanguageToggle();
    initializeCarouselControls();
    
    console.log('Initialization complete!');
});

// ============================================
// CAROUSEL FUNCTIONS
// ============================================

function initializeCarouselControls() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => navigateCarousel('prev'));
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', () => navigateCarousel('next'));
    }

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') navigateCarousel('prev');
        if (e.key === 'ArrowRight') navigateCarousel('next');
    });

    // Touch swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    
    const carousel = document.getElementById('schemes-carousel');
    if (carousel) {
        carousel.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        carousel.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        });
    }

    function handleSwipe() {
        if (touchEndX < touchStartX - 50) {
            navigateCarousel('next');
        }
        if (touchEndX > touchStartX + 50) {
            navigateCarousel('prev');
        }
    }
}

function navigateCarousel(direction) {
    const schemesPerPage = window.innerWidth < 768 ? 1 : window.innerWidth < 1200 ? 4 : 6;
    const maxIndex = Math.max(0, Math.ceil(filteredSchemes.length / schemesPerPage) - 1);

    if (direction === 'prev') {
        currentCarouselIndex = Math.max(0, currentCarouselIndex - 1);
    } else {
        currentCarouselIndex = Math.min(maxIndex, currentCarouselIndex + 1);
    }

    updateCarouselPosition();
    updateCarouselButtons();
    updateIndicators();
}

function updateCarouselPosition() {
    const carousel = document.getElementById('schemes-carousel');
    if (!carousel) return;
    
    const schemesPerPage = window.innerWidth < 768 ? 1 : window.innerWidth < 1200 ? 4 : 6;
    
    // Hide all cards first
    const allCards = carousel.querySelectorAll('.scheme-card');
    allCards.forEach((card, index) => {
        const startIndex = currentCarouselIndex * schemesPerPage;
        const endIndex = startIndex + schemesPerPage;
        
        if (index >= startIndex && index < endIndex) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function updateCarouselButtons() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const schemesPerPage = window.innerWidth < 768 ? 1 : window.innerWidth < 1200 ? 4 : 6;
    const maxIndex = Math.max(0, Math.ceil(filteredSchemes.length / schemesPerPage) - 1);

    if (prevBtn) prevBtn.disabled = currentCarouselIndex === 0;
    if (nextBtn) nextBtn.disabled = currentCarouselIndex >= maxIndex;
}

function updateIndicators() {
    const indicatorsContainer = document.getElementById('carousel-indicators');
    if (!indicatorsContainer) return;

    const schemesPerPage = window.innerWidth < 768 ? 1 : window.innerWidth < 1200 ? 4 : 6;
    const totalPages = Math.ceil(filteredSchemes.length / schemesPerPage);

    indicatorsContainer.innerHTML = '';
    for (let i = 0; i < totalPages; i++) {
        const dot = document.createElement('div');
        dot.className = 'indicator-dot' + (i === currentCarouselIndex ? ' active' : '');
        dot.addEventListener('click', () => {
            currentCarouselIndex = i;
            updateCarouselPosition();
            updateCarouselButtons();
            updateIndicators();
        });
        indicatorsContainer.appendChild(dot);
    }
}

// ============================================
// RENDER CAROUSEL
// ============================================

function renderCarousel(schemes) {
    console.log('renderCarousel called with', schemes.length, 'schemes');
    
    const carousel = document.getElementById('schemes-carousel');
    console.log('Carousel element:', carousel);
    
    if (!carousel) {
        console.error('Carousel element not found!');
        return;
    }
    
    carousel.innerHTML = '';
    currentCarouselIndex = 0;

    if (schemes.length === 0) {
        console.log('No schemes to display');
        carousel.innerHTML = `
            <div style="width: 100%; text-align: center; padding: 60px 40px; color: white;">
                <p style="font-size: 24px; margin-bottom: 15px;">😔 No schemes found</p>
                <p style="font-size: 18px; color: #90EE90;">Try changing your state or category selection.</p>
            </div>
        `;
        document.getElementById('prev-btn').style.display = 'none';
        document.getElementById('next-btn').style.display = 'none';
        return;
    }

    console.log('Showing navigation buttons');
    document.getElementById('prev-btn').style.display = 'flex';
    document.getElementById('next-btn').style.display = 'flex';

    console.log('Creating scheme cards...');
    schemes.forEach((scheme, index) => {
        console.log(`Creating card ${index + 1}:`, scheme.name);
        const isChecked = userProgress.checkedSchemes.includes(scheme.id);
        const card = createSchemeCard(scheme, isChecked);
        carousel.appendChild(card);
    });

    console.log('Cards created, updating controls');
    updateCarouselButtons();
    updateIndicators();
    updateCarouselPosition(); // Hide excess cards on initial load
    console.log('Carousel rendering complete!');
}

function createSchemeCard(scheme, isChecked) {
    const card = document.createElement('div');
    card.className = 'scheme-card' + (isChecked ? ' checked' : '');
    card.dataset.schemeId = scheme.id;

    const categoryBadges = {
        cash: '💰 Cash',
        insurance: '🛡️ Insurance',
        loan: '🏦 Loan',
        landless: '🌾 Landless',
        women: '👩‍🌾 Women'
    };

    card.innerHTML = `
        <div class="scheme-header">
            <h3 class="scheme-name">${scheme.name}</h3>
            <span class="scheme-badge">${categoryBadges[scheme.category]}</span>
        </div>

        <div class="scheme-details">
            <div class="scheme-detail-item">
                <span class="detail-icon">${scheme.icon}</span>
                <div class="detail-content">
                    <div class="detail-label">What You Get</div>
                    <div class="detail-text">${scheme.whatItProvides}</div>
                </div>
            </div>

            <div class="scheme-detail-item">
                <span class="detail-icon">✅</span>
                <div class="detail-content">
                    <div class="detail-label">Who Can Apply</div>
                    <div class="detail-text">${scheme.eligibility}</div>
                </div>
            </div>

            <div class="scheme-detail-item">
                <span class="detail-icon">📝</span>
                <div class="detail-content">
                    <div class="detail-label">How to Apply</div>
                    <div class="detail-text">${scheme.howToAvail}</div>
                </div>
            </div>
        </div>

        <div class="scheme-actions">
            <button class="scheme-btn check-eligibility-btn" onclick="openEligibilityModal(${scheme.id})">
                Check Eligibility
                <span>+20 🪙</span>
            </button>
            <button class="scheme-btn apply-btn" onclick="window.open('${scheme.link}', '_blank')">
                Apply Now →
            </button>
        </div>

        ${isChecked ? '<div class="points-earned">✅ +20 Points Earned!</div>' : ''}
    `;

    return card;
}

// ============================================
// FILTERS - FIXED STATE FILTERING
// ============================================

function initializeFilters() {
    const stateFilter = document.getElementById('state-filter');
    const categoryButtons = document.querySelectorAll('.filter-btn');

    if (stateFilter) {
        stateFilter.addEventListener('change', applyFilters);
    }

    categoryButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            categoryButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            applyFilters();
        });
    });
}

function applyFilters() {
    const selectedState = document.getElementById('state-filter')?.value || 'all';
    const selectedCategory = document.querySelector('.filter-btn.active')?.dataset.category || 'all';

    let filtered = schemesData;

    // FIXED: Filter by state - show ONLY state schemes when state is selected
    if (selectedState !== 'all') {
        // When a specific state is selected, show ONLY that state's schemes
        filtered = filtered.filter(scheme => scheme.state === selectedState);
    } else {
        // When "All India" is selected, show all schemes
        filtered = filtered;
    }

    // Filter by category
    if (selectedCategory !== 'all') {
        filtered = filtered.filter(scheme => scheme.category === selectedCategory);
    }

    // Apply search if any
    const searchInput = document.getElementById('scheme-search');
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    if (searchTerm) {
        filtered = filtered.filter(scheme => 
            scheme.name.toLowerCase().includes(searchTerm) ||
            scheme.whatItProvides.toLowerCase().includes(searchTerm) ||
            scheme.eligibility.toLowerCase().includes(searchTerm)
        );
    }

    filteredSchemes = filtered;
    renderCarousel(filteredSchemes);
}

// ============================================
// SEARCH
// ============================================

function initializeSearch() {
    const searchInput = document.getElementById('scheme-search');
    if (!searchInput) return;

    let searchTimeout;

    searchInput.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            applyFilters();
        }, 300);
    });
}

// ============================================
// ELIGIBILITY MODAL - ENHANCED
// ============================================

function openEligibilityModal(schemeId) {
    const scheme = schemesData.find(s => s.id === schemeId);
    if (!scheme) return;

    const modal = document.getElementById('eligibility-modal');
    const schemeName = document.getElementById('eligibility-scheme-name');
    const questionsContainer = document.getElementById('eligibility-questions');
    const resultContainer = document.getElementById('eligibility-result');

    schemeName.textContent = scheme.name;
    questionsContainer.innerHTML = '';
    resultContainer.style.display = 'none';
    resultContainer.innerHTML = '';

    // Render questions
    scheme.eligibilityQuestions.forEach((q, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'eligibility-question';
        
        // Remove the required info display - farmer discovers after checking
        questionDiv.innerHTML = `
            <p class="question-text">${q.question}</p>
            <div class="answer-options">
                <button class="answer-btn" data-answer="yes" data-key="${q.key}" data-required="${q.required}">✓ Yes</button>
                <button class="answer-btn" data-answer="no" data-key="${q.key}" data-required="${q.required}">✗ No</button>
            </div>
        `;
        questionsContainer.appendChild(questionDiv);
    });

    // Answer button handlers
    const answerButtons = questionsContainer.querySelectorAll('.answer-btn');
    const answers = {};

    answerButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const key = this.dataset.key;
            const answer = this.dataset.answer;
            answers[key] = answer;

            // Visual feedback
            this.parentElement.querySelectorAll('.answer-btn').forEach(b => b.classList.remove('selected'));
            this.classList.add('selected');
        });
    });

    // Check eligibility button
    const checkBtn = document.getElementById('check-eligibility-btn');
    checkBtn.onclick = function() {
        if (Object.keys(answers).length < scheme.eligibilityQuestions.length) {
            if (window.notify) {
                window.notify.warning('Please answer all questions before checking eligibility.');
            }
            return;
        }

        // Check eligibility based on required answers
        let eligible = true;
        let failedRequirements = [];

        scheme.eligibilityQuestions.forEach(q => {
            if (q.required === 'yes' && answers[q.key] !== 'yes') {
                eligible = false;
                failedRequirements.push(q.question);
            } else if (q.required === 'no' && answers[q.key] !== 'no') {
                eligible = false;
                failedRequirements.push(q.question);
            }
        });
        
        // Mark as checked and add points
        if (!userProgress.checkedSchemes.includes(schemeId)) {
            userProgress.checkedSchemes.push(schemeId);
            userProgress.totalPoints += 20;
            saveProgress();
            updateProgressDisplay();
        }

        // Show result
        showEligibilityResult(eligible, scheme, failedRequirements);
    };

    modal.classList.add('active');
}

function showEligibilityResult(eligible, scheme, failedRequirements) {
    const resultContainer = document.getElementById('eligibility-result');
    
    if (eligible) {
        resultContainer.innerHTML = `
            <div class="result-icon">🎉</div>
            <p class="result-text" style="color: #90EE90;">You are ELIGIBLE!</p>
            <p class="result-message">
                Congratulations! You meet the requirements for <strong>${scheme.name}</strong>.<br><br>
                <strong>Next Step:</strong> ${scheme.howToAvail}
            </p>
            <div class="result-points">+20 Points Earned! 🪙</div>
            <button class="scheme-btn apply-btn" style="margin-top: 15px; width: 100%;" onclick="window.open('${scheme.link}', '_blank')">
                Apply Now on Official Website →
            </button>
        `;
    } else {
        resultContainer.innerHTML = `
            <div class="result-icon">ℹ️</div>
            <p class="result-text" style="color: #FFA500;">Not Eligible Right Now</p>
            <p class="result-message">
                Based on your answers, you may not qualify for <strong>${scheme.name}</strong> at this time.<br><br>
                ${failedRequirements.length > 0 ? `<strong>Requirements not met:</strong><br>• ${failedRequirements.join('<br>• ')}` : ''}
                <br><br>Don't worry! Check out other schemes that might be better suited for you.
            </p>
            <div class="result-points">+20 Points for Checking! 🪙</div>
        `;
    }

    resultContainer.style.display = 'block';
    
    // Update the scheme card
    const card = document.querySelector(`[data-scheme-id="${scheme.id}"]`);
    if (card && !card.classList.contains('checked')) {
        card.classList.add('checked');
        const actionsDiv = card.querySelector('.scheme-actions');
        if (actionsDiv && !card.querySelector('.points-earned')) {
            actionsDiv.insertAdjacentHTML('afterend', '<div class="points-earned">✅ +20 Points Earned!</div>');
        }
    }
}

// ============================================
// MODALS
// ============================================

function initializeModals() {
    const helpBtn = document.getElementById('help-btn');
    const helpModal = document.getElementById('help-modal');
    const eligibilityModal = document.getElementById('eligibility-modal');
    const closeButtons = document.querySelectorAll('.close-modal');
    const modalCloseBtn = document.querySelector('.modal-close-btn');

    if (helpBtn) {
        helpBtn.addEventListener('click', () => {
            helpModal.classList.add('active');
        });
    }

    closeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', () => {
            helpModal.classList.remove('active');
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
}

// ============================================
// PROGRESS DISPLAY
// ============================================

function updateProgressDisplay() {
    const pointsValue = document.getElementById('total-points');
    const schemesChecked = document.getElementById('schemes-checked');
    const progressFill = document.getElementById('progress-fill');

    if (pointsValue) pointsValue.textContent = userProgress.totalPoints;
    if (schemesChecked) schemesChecked.textContent = `${userProgress.checkedSchemes.length}/20`;
    
    const progressPercent = (userProgress.checkedSchemes.length / 20) * 100;
    if (progressFill) progressFill.style.width = progressPercent + '%';

    // Update homepage progress if on homepage
    const homeProgressText = document.querySelector('.progress-text');
    const homeProgressFill = document.querySelector('.progress-fill-mini');
    
    if (homeProgressText) {
        homeProgressText.textContent = `You've checked ${userProgress.checkedSchemes.length}/20 schemes`;
    }
    if (homeProgressFill) {
        homeProgressFill.style.width = progressPercent + '%';
    }
}

// ============================================
// LANGUAGE TOGGLE
// ============================================

function initializeLanguageToggle() {
    const langButtons = document.querySelectorAll('.lang-btn');
    
    langButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            langButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const lang = this.dataset.lang;
            if (lang !== 'en') {
                if (window.notify) {
                    window.notify.info(`${lang === 'te' ? 'తెలుగు' : 'ಕನ್ನಡ'} translation feature coming soon!`);
                }
                setTimeout(() => {
                    langButtons.forEach(b => b.classList.remove('active'));
                    const enBtn = document.querySelector('.lang-btn[data-lang="en"]');
                    if (enBtn) enBtn.classList.add('active');
                }, 1000);
            }
        });
    });
}

// ============================================
// WINDOW RESIZE HANDLER
// ============================================

window.addEventListener('resize', () => {
    updateCarouselPosition();
    updateCarouselButtons();
    updateIndicators();
});

// ============================================
// UTILITY FUNCTIONS
// ============================================

function resetProgress() {
    // Non-blocking confirmation via notification and a second click pattern
    if (!window._schemesResetArmed) {
        window._schemesResetArmed = true;
        if (window.notify) {
            window.notify.warning('Click reset again within a few seconds to clear all scheme progress.');
        }
        setTimeout(() => { window._schemesResetArmed = false; }, 4000);
        return;
    }
    window._schemesResetArmed = false;
    userProgress = {
        checkedSchemes: [],
        totalPoints: 0,
        favorites: []
    };
    saveProgress();
    updateProgressDisplay();
    renderCarousel(filteredSchemes);
    if (window.notify) {
        window.notify.success('Progress reset successfully!');
    }
}
