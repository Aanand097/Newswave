import "dotenv/config";
import {
  AlertSeverity,
  ArticleStatus,
  Language,
  LocationLevel,
  PrismaClient,
  ReportStatus,
  UserRole,
} from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding NewsWave database...");

  // 1. Users (all 4 roles)
  const placeholderHash = "$2b$10$seed.placeholder.hash.for.local.development.only";

  const admin = await prisma.user.upsert({
    where: { email: "admin@newswave.local" },
    update: {},
    create: {
      name: "NewsWave Admin",
      username: "newswave_admin",
      email: "admin@newswave.local",
      passwordHash: placeholderHash,
      role: UserRole.ADMIN,
      isVerified: true,
      verifiedAt: new Date("2026-01-01T00:00:00Z"),
      bio: "Platform administrator for NewsWave.",
    },
  });

  const reporterEn = await prisma.user.upsert({
    where: { email: "aarav.sharma@newswave.local" },
    update: {},
    create: {
      name: "Aarav Sharma",
      username: "aarav_sharma",
      email: "aarav.sharma@newswave.local",
      passwordHash: placeholderHash,
      role: UserRole.REPORTER,
      isVerified: true,
      verifiedAt: new Date("2026-02-15T00:00:00Z"),
      bio: "Civic and technology journalist covering Kathmandu Valley.",
    },
  });

  const reporterNe = await prisma.user.upsert({
    where: { email: "sita.adhikari@newswave.local" },
    update: {},
    create: {
      name: "सीता अधिकारी",
      username: "sita_adhikari",
      email: "sita.adhikari@newswave.local",
      passwordHash: placeholderHash,
      role: UserRole.REPORTER,
      isVerified: true,
      verifiedAt: new Date("2026-03-10T00:00:00Z"),
      bio: "गण्डकी र बागमती प्रदेशका स्थानीय समाचार तथा समुदाय संवाददाता।",
    },
  });

  const newsPage = await prisma.user.upsert({
    where: { email: "desk@kathmandupulse.local" },
    update: {},
    create: {
      name: "Kathmandu Pulse",
      username: "kathmandu_pulse",
      email: "desk@kathmandupulse.local",
      passwordHash: placeholderHash,
      role: UserRole.NEWS_PAGE,
      isVerified: true,
      verifiedAt: new Date("2026-01-20T00:00:00Z"),
      bio: "Independent metro newsroom covering urban policy, transit, and culture.",
    },
  });

  const reader = await prisma.user.upsert({
    where: { email: "kiran.thapa@newswave.local" },
    update: {},
    create: {
      name: "Kiran Thapa",
      username: "kiran_thapa",
      email: "kiran.thapa@newswave.local",
      passwordHash: placeholderHash,
      role: UserRole.USER,
      isVerified: false,
      bio: "Community member and local news reader.",
    },
  });

  // 2. Categories
  const categoryData = [
    { name: "Local Civic", nameNe: "स्थानीय सरकार", slug: "local-civic", description: "Municipal governance, wards, and public services", icon: "landmark" },
    { name: "Technology", nameNe: "प्रविधि", slug: "technology", description: "Digital Nepal, startups, AI, and innovation", icon: "cpu" },
    { name: "Economy", nameNe: "अर्थतन्त्र", slug: "economy", description: "Markets, trade, tourism, and finance", icon: "trending-up" },
    { name: "Environment", nameNe: "वातावरण", slug: "environment", description: "Climate, air quality, and conservation", icon: "leaf" },
    { name: "Education", nameNe: "शिक्षा", slug: "education", description: "Universities, schools, and youth programs", icon: "graduation-cap" },
    { name: "Politics", nameNe: "राजनीति", slug: "politics", description: "National and provincial policy updates", icon: "newspaper" },
  ];

  const categories: Record<string, { id: string }> = {};
  for (const cat of categoryData) {
    categories[cat.slug] = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, nameNe: cat.nameNe, description: cat.description, icon: cat.icon },
      create: cat,
    });
  }

  // 3. Hierarchical Nepal Locations (Province -> District -> Municipality -> Local Area)
  const bagmati = await prisma.location.upsert({
    where: { slug: "bagmati" },
    update: {},
    create: {
      name: "Bagmati Province",
      nameNe: "बागमती प्रदेश",
      slug: "bagmati",
      level: LocationLevel.PROVINCE,
      province: "Bagmati",
      latitude: 27.7172,
      longitude: 85.324,
    },
  });

  const gandaki = await prisma.location.upsert({
    where: { slug: "gandaki" },
    update: {},
    create: {
      name: "Gandaki Province",
      nameNe: "गण्डकी प्रदेश",
      slug: "gandaki",
      level: LocationLevel.PROVINCE,
      province: "Gandaki",
      latitude: 28.2096,
      longitude: 83.9856,
    },
  });

  const koshi = await prisma.location.upsert({
    where: { slug: "koshi" },
    update: {},
    create: {
      name: "Koshi Province",
      nameNe: "कोशी प्रदेश",
      slug: "koshi",
      level: LocationLevel.PROVINCE,
      province: "Koshi",
      latitude: 26.4525,
      longitude: 87.2718,
    },
  });

  const kathmanduDist = await prisma.location.upsert({
    where: { slug: "bagmati-kathmandu" },
    update: {},
    create: {
      name: "Kathmandu",
      nameNe: "काठमाडौं",
      slug: "bagmati-kathmandu",
      level: LocationLevel.DISTRICT,
      province: "Bagmati",
      district: "Kathmandu",
      parentId: bagmati.id,
      latitude: 27.7172,
      longitude: 85.324,
    },
  });

  const lalitpurDist = await prisma.location.upsert({
    where: { slug: "bagmati-lalitpur" },
    update: {},
    create: {
      name: "Lalitpur",
      nameNe: "ललितपुर",
      slug: "bagmati-lalitpur",
      level: LocationLevel.DISTRICT,
      province: "Bagmati",
      district: "Lalitpur",
      parentId: bagmati.id,
      latitude: 27.6644,
      longitude: 85.3188,
    },
  });

  const kaskiDist = await prisma.location.upsert({
    where: { slug: "gandaki-kaski" },
    update: {},
    create: {
      name: "Kaski",
      nameNe: "कास्की",
      slug: "gandaki-kaski",
      level: LocationLevel.DISTRICT,
      province: "Gandaki",
      district: "Kaski",
      parentId: gandaki.id,
      latitude: 28.2096,
      longitude: 83.9856,
    },
  });

  const morangDist = await prisma.location.upsert({
    where: { slug: "koshi-morang" },
    update: {},
    create: {
      name: "Morang",
      nameNe: "मोरङ",
      slug: "koshi-morang",
      level: LocationLevel.DISTRICT,
      province: "Koshi",
      district: "Morang",
      parentId: koshi.id,
      latitude: 26.4525,
      longitude: 87.2718,
    },
  });

  const ktmMetro = await prisma.location.upsert({
    where: { slug: "kathmandu-metropolitan-city" },
    update: {},
    create: {
      name: "Kathmandu Metropolitan City",
      nameNe: "काठमाडौं महानगरपालिका",
      slug: "kathmandu-metropolitan-city",
      level: LocationLevel.MUNICIPALITY,
      province: "Bagmati",
      district: "Kathmandu",
      municipality: "Kathmandu Metropolitan City",
      parentId: kathmanduDist.id,
      latitude: 27.7172,
      longitude: 85.324,
    },
  });

  const lalitpurMetro = await prisma.location.upsert({
    where: { slug: "lalitpur-metropolitan-city" },
    update: {},
    create: {
      name: "Lalitpur Metropolitan City",
      nameNe: "ललितपुर महानगरपालिका",
      slug: "lalitpur-metropolitan-city",
      level: LocationLevel.MUNICIPALITY,
      province: "Bagmati",
      district: "Lalitpur",
      municipality: "Lalitpur Metropolitan City",
      parentId: lalitpurDist.id,
      latitude: 27.6644,
      longitude: 85.3188,
    },
  });

  const pokharaMetro = await prisma.location.upsert({
    where: { slug: "pokhara-metropolitan-city" },
    update: {},
    create: {
      name: "Pokhara Metropolitan City",
      nameNe: "पोखरा महानगरपालिका",
      slug: "pokhara-metropolitan-city",
      level: LocationLevel.MUNICIPALITY,
      province: "Gandaki",
      district: "Kaski",
      municipality: "Pokhara Metropolitan City",
      parentId: kaskiDist.id,
      latitude: 28.2096,
      longitude: 83.9856,
    },
  });

  const biratnagarMetro = await prisma.location.upsert({
    where: { slug: "biratnagar-metropolitan-city" },
    update: {},
    create: {
      name: "Biratnagar Metropolitan City",
      nameNe: "विराटनगर महानगरपालिका",
      slug: "biratnagar-metropolitan-city",
      level: LocationLevel.MUNICIPALITY,
      province: "Koshi",
      district: "Morang",
      municipality: "Biratnagar Metropolitan City",
      parentId: morangDist.id,
      latitude: 26.4525,
      longitude: 87.2718,
    },
  });

  const baneshwor = await prisma.location.upsert({
    where: { slug: "new-baneshwor" },
    update: {},
    create: {
      name: "New Baneshwor",
      nameNe: "नयाँ बानेश्वर",
      slug: "new-baneshwor",
      level: LocationLevel.LOCAL_AREA,
      province: "Bagmati",
      district: "Kathmandu",
      municipality: "Kathmandu Metropolitan City",
      localArea: "New Baneshwor",
      parentId: ktmMetro.id,
      latitude: 27.6915,
      longitude: 85.342,
    },
  });

  const lakeside = await prisma.location.upsert({
    where: { slug: "pokhara-lakeside" },
    update: {},
    create: {
      name: "Lakeside",
      nameNe: "लेकसाइड",
      slug: "pokhara-lakeside",
      level: LocationLevel.LOCAL_AREA,
      province: "Gandaki",
      district: "Kaski",
      municipality: "Pokhara Metropolitan City",
      localArea: "Lakeside",
      parentId: pokharaMetro.id,
      latitude: 28.2102,
      longitude: 83.9585,
    },
  });

  // 4. Sample News Articles (English + Nepali)
  const articles = [
    {
      slug: "kathmandu-launches-smart-traffic-corridor-2026",
      headline: "Kathmandu Valley Launches Smart Traffic Corridor Across Major Ring Road Intersections",
      summary:
        "Kathmandu Metropolitan City has activated adaptive AI traffic signals at 14 high-congestion intersections to ease peak-hour delays.",
      content:
        "Commuters in Kathmandu Valley are seeing shorter wait times this week as Kathmandu Metropolitan City rolled out adaptive traffic signal controllers along key Ring Road and inner-city junctions. Officials say real-time vehicle density sensors dynamically adjust green-light intervals, cutting average intersection delays by up to 24 percent during morning rush hours.",
      imageUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80",
      language: Language.EN,
      status: ArticleStatus.PUBLISHED,
      publishedAt: new Date("2026-12-26T08:30:00Z"),
      isFeatured: true,
      viewCount: 1840,
      authorId: newsPage.id,
      categoryId: categories["local-civic"].id,
      locationId: baneshwor.id,
    },
    {
      slug: "nepali-ai-researchers-release-devanagari-ocr-benchmark",
      headline: "नेपाली र अंग्रेजी मिश्रित अखबार डिजिटाइजेसनका लागि नयाँ एआई ओसीआर प्रविधि विकास",
      summary:
        "स्थानीय अनुसन्धानकर्ताहरूले पुराना तथा नयाँ नेपाली अखबारका पृष्ठलाई छिटो र शुद्ध डिजिटल पाठमा रूपान्तरण गर्ने प्रणाली सार्वजनिक गरेका छन्।",
      content:
        "काठमाडौं र ललितपुरका प्रविधि अनुसन्धानकर्ताहरूको समूहले नेपाली देवनागरी र अंग्रेजी अक्षर सँगै छापिएका अखबार स्क्यान गरी सम्पादनयोग्य पाठमा बदल्ने एआई आधारित ओसीआर मोडेल परीक्षणमा ल्याएको छ। यसले स्थानीय अभिलेख संरक्षण र समाचार खोज प्रणालीलाई सहज बनाउने अपेक्षा गरिएको छ।",
      imageUrl: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80",
      language: Language.NE,
      status: ArticleStatus.PUBLISHED,
      publishedAt: new Date("2026-12-25T14:15:00Z"),
      isFeatured: true,
      viewCount: 2450,
      authorId: reporterNe.id,
      categoryId: categories["technology"].id,
      locationId: lalitpurMetro.id,
    },
    {
      slug: "pokhara-tourism-winter-occupancy-rebounds",
      headline: "Pokhara Winter Tourism Occupancy Reaches Five-Year High Ahead of New Year",
      summary:
        "Hotels around Lakeside report over 85% bookings as domestic and regional travelers arrive for winter festivals and mountain flights.",
      content:
        "Hospitality operators in Pokhara Metropolitan City report strong winter demand, with Lakeside accommodations recording their highest occupancy in five years. Local tourism boards attribute the surge to improved highway connectivity, cultural street festivals, and clear Himalayan visibility.",
      imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
      language: Language.EN,
      status: ArticleStatus.PUBLISHED,
      publishedAt: new Date("2026-12-24T10:00:00Z"),
      isFeatured: false,
      viewCount: 1520,
      authorId: reporterEn.id,
      categoryId: categories["economy"].id,
      locationId: lakeside.id,
    },
    {
      slug: "phewa-lake-conservation-solar-patrol-boats",
      headline: "फेवाताल संरक्षणका लागि सौर्य ऊर्जाबाट चल्ने गस्ती डुङ्गा र जलगुणस्तर अनुगमन सुरु",
      summary:
        "पोखरा महानगरपालिकाले तालको पानीको स्वच्छता मापन गर्न स्वचालित सेन्सर र शून्य-प्रदूषण गस्ती डुङ्गा सञ्चालनमा ल्याएको छ।",
      content:
        "गण्डकी प्रदेशको प्रमुख पर्यटकीय स्थल फेवातालको पारिस्थितिक प्रणाली जोगाउन पोखरा महानगरपालिकाले सौर्य ऊर्जाबाट चल्ने गस्ती डुङ्गा तथा वास्तविक समयमा जलगुणस्तर नाप्ने सेन्सर जडान गरेको छ। स्थानीय समुदाय र डुङ्गा व्यवसायीहरूले यस पहलको स्वागत गरेका छन्।",
      imageUrl: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
      language: Language.NE,
      status: ArticleStatus.PUBLISHED,
      publishedAt: new Date("2026-12-23T06:45:00Z"),
      isFeatured: false,
      viewCount: 980,
      authorId: reporterNe.id,
      categoryId: categories["environment"].id,
      locationId: pokharaMetro.id,
    },
    {
      slug: "biratnagar-industrial-corridor-clean-energy-grid",
      headline: "Biratnagar Industrial Corridor Pilots Dedicated Solar Microgrid for Manufacturing Units",
      summary:
        "Factories in Morang partner with provincial energy planners to stabilize daytime voltage and cut diesel generator usage.",
      content:
        "Manufacturing enterprises in Biratnagar Metropolitan City have commissioned a shared solar microgrid pilot aimed at reducing power fluctuations during peak production hours. Provincial officials noted the model could be replicated across Koshi Province industrial zones.",
      imageUrl: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80",
      language: Language.EN,
      status: ArticleStatus.PUBLISHED,
      publishedAt: new Date("2026-12-22T09:20:00Z"),
      isFeatured: false,
      viewCount: 760,
      authorId: reporterEn.id,
      categoryId: categories["economy"].id,
      locationId: biratnagarMetro.id,
    },
    {
      slug: "lalitpur-community-libraries-digital-literacy",
      headline: "Lalitpur Ward Libraries Expand Evening Digital Literacy Workshops for Senior Citizens",
      summary:
        "Volunteer students are helping older residents navigate municipal e-services, digital banking safety, and online news verification.",
      content:
        "Across six wards in Lalitpur Metropolitan City, community libraries have launched weekly evening sessions focused on spotting online misinformation and using digital civic portals safely.",
      imageUrl: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80",
      language: Language.EN,
      status: ArticleStatus.PUBLISHED,
      publishedAt: new Date("2026-12-20T11:10:00Z"),
      isFeatured: false,
      viewCount: 1120,
      authorId: newsPage.id,
      categoryId: categories["education"].id,
      locationId: lalitpurMetro.id,
    },
    {
      slug: "draft-upcoming-budget-analysis-2027",
      headline: "Draft: Upcoming Provincial Infrastructure Budget Preview",
      summary: "Internal draft awaiting editorial verification before publication.",
      content: "This draft article is intentionally unpublished for API status filtering verification.",
      language: Language.EN,
      status: ArticleStatus.DRAFT,
      publishedAt: null,
      isFeatured: false,
      viewCount: 0,
      authorId: admin.id,
      categoryId: categories["politics"].id,
      locationId: ktmMetro.id,
    },
  ];

  const savedArticles: Record<string, { id: string }> = {};
  for (const item of articles) {
    savedArticles[item.slug] = await prisma.newsArticle.upsert({
      where: { slug: item.slug },
      update: item,
      create: item,
    });
  }

  // 5. Likes, Bookmarks, and Comments
  const featuredSlug = "kathmandu-launches-smart-traffic-corridor-2026";
  const nepalOcrSlug = "nepali-ai-researchers-release-devanagari-ocr-benchmark";

  await prisma.like.upsert({
    where: { userId_articleId: { userId: reader.id, articleId: savedArticles[featuredSlug].id } },
    update: {},
    create: { userId: reader.id, articleId: savedArticles[featuredSlug].id },
  });

  await prisma.like.upsert({
    where: { userId_articleId: { userId: reporterEn.id, articleId: savedArticles[nepalOcrSlug].id } },
    update: {},
    create: { userId: reporterEn.id, articleId: savedArticles[nepalOcrSlug].id },
  });

  await prisma.bookmark.upsert({
    where: { userId_articleId: { userId: reader.id, articleId: savedArticles[nepalOcrSlug].id } },
    update: {},
    create: { userId: reader.id, articleId: savedArticles[nepalOcrSlug].id },
  });

  const existingComment = await prisma.comment.findFirst({
    where: { userId: reader.id, articleId: savedArticles[featuredSlug].id },
  });
  if (!existingComment) {
    await prisma.comment.create({
      data: {
        content: "Observed noticeably smoother flow near New Baneshwor this morning!",
        userId: reader.id,
        articleId: savedArticles[featuredSlug].id,
      },
    });
  }

  // 6. Community Reports (for Community Pulse)
  const existingReports = await prisma.communityReport.count();
  if (existingReports === 0) {
    await prisma.communityReport.createMany({
      data: [
        {
          title: "Water Pipeline Maintenance Near New Baneshwor Chowk",
          description: "KUKL maintenance crew is repairing a main valve; expect minor lane diversion until 5:00 PM.",
          severity: AlertSeverity.MEDIUM,
          status: ReportStatus.VERIFIED,
          isEmergency: false,
          reporterId: reader.id,
          locationId: baneshwor.id,
        },
        {
          title: "लेकसाइड क्षेत्रमा साँझको सांस्कृतिक सडक महोत्सवका कारण सवारी मार्ग परिवर्तन",
          description: "सहिद चोकदेखि हल्लनचोकसम्म पैदल यात्री क्षेत्र घोषणा गरिएको छ।",
          severity: AlertSeverity.LOW,
          status: ReportStatus.VERIFIED,
          isEmergency: false,
          reporterId: reporterNe.id,
          locationId: lakeside.id,
        },
        {
          title: "Heavy Fog Advisory on Prithvi Highway Morning Commute",
          description: "Low visibility reported near river corridors; drivers advised to use fog lights.",
          severity: AlertSeverity.HIGH,
          status: ReportStatus.VERIFIED,
          isEmergency: true,
          reporterId: reporterEn.id,
          locationId: pokharaMetro.id,
        },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Error seeding database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
