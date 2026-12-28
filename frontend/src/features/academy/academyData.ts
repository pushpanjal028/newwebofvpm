export interface CourseDetailItem {
  label: string;
  value: string;
}

export interface SyllabusModule {
  id: number;
  title: string;
  topics: string[];
}

export interface ScheduleItem {
  day: string;
  subject: string;
}

export interface AssessmentItem {
  component: string;
  marks: number;
}

export interface FeeBreakdownItem {
  label: string;
  amount: string;
}

export interface TeachingArrangementItem {
  title: string;
  detail: string;
}

export const COURSE_DETAILS: CourseDetailItem[] = [
  { label: "Academy", value: "VPMH Journalism Academy" },
  { label: "Conducted By", value: "Vishwapatrakar Mahasangh" },
  { label: "Course", value: "Foundation Course in Journalism (Certificate Course)" },
  { label: "Duration", value: "3 Months" },
  { label: "Mode", value: "Online Live Classes" },
  { label: "Language", value: "Hindi & English / Other" },
  { label: "Eligibility", value: "10th / 12th Pass / Graduation" },
  { label: "Level", value: "Beginner to Intermediate" },
  { label: "Assessment", value: "Assignment & Final Test" },
  { label: "Batch Start", value: "1st February (Admissions Open)" },
];

export const SYLLABUS_MODULES: SyllabusModule[] = [
  {
    id: 1,
    title: "Introduction to Journalism",
    topics: [
      "Journalism का अर्थ एवं परिभाषा",
      "पत्रकारिता का इतिहास",
      "भारत में पत्रकारिता का विकास",
      "पत्रकारिता के प्रकार",
      "लोकतंत्र में पत्रकारिता की भूमिका",
      "पत्रकार के गुण एवं जिम्मेदारियाँ",
      "Media और Journalism में अंतर",
    ],
  },
  {
    id: 2,
    title: "Print Journalism",
    topics: [
      "Newspaper का परिचय",
      "समाचार लेखन की कला",
      "News की परिभाषा एवं विशेषताएँ",
      "समाचार के छह तत्व (5W & 1H)",
      "Headline Writing",
      "Reporting और Editing",
      "Editorial और Article Writing",
      "Feature Writing",
    ],
  },
  {
    id: 3,
    title: "Electronic Journalism",
    topics: [
      "Television Journalism",
      "Radio Journalism",
      "News Channel का कार्य",
      "TV News Reporting",
      "News Anchoring",
      "Camera के सामने बोलने की कला",
      "Voice Modulation",
      "News Bulletin तैयार करना",
    ],
  },
  {
    id: 4,
    title: "Digital Journalism",
    topics: [
      "Digital Media का परिचय",
      "Online Journalism",
      "Social Media Journalism",
      "YouTube News Reporting",
      "Facebook और Instagram Journalism",
      "Website और Online News Portal",
      "Mobile Journalism (MOJO)",
      "Digital Content Creation",
    ],
  },
  {
    id: 5,
    title: "Reporting Skills",
    topics: [
      "Reporting का परिचय",
      "Political Reporting",
      "Crime Reporting",
      "Sports Reporting",
      "Education Reporting",
      "Health Reporting",
      "Rural Reporting",
      "Investigative Journalism का परिचय",
      "Interview लेने की कला",
      "Press Conference Coverage",
    ],
  },
  {
    id: 6,
    title: "Media Law and Ethics",
    topics: [
      "पत्रकारिता के नैतिक सिद्धांत",
      "भारतीय संविधान और अभिव्यक्ति की स्वतंत्रता",
      "Article 19(1)(a) और 19(2)",
      "मानहानि (Defamation)",
      "Copyright Act",
      "Right to Information (RTI)",
      "Press Council of India",
      "Fake News और Fact Checking",
      "Privacy और पत्रकारिता",
    ],
  },
  {
    id: 7,
    title: "Photography and Videography",
    topics: [
      "News Photography",
      "Camera के मूल सिद्धांत",
      "Mobile Photography",
      "Video Recording",
      "News Video Editing",
      "Photo Caption Writing",
      "Interview Recording",
      "Field Reporting Techniques",
    ],
  },
  {
    id: 8,
    title: "Practical Training",
    topics: [
      "समाचार लिखने का अभ्यास",
      "Newspaper की खबर तैयार करना",
      "वीडियो रिपोर्टिंग",
      "कैमरे के सामने News Reading",
      "Interview लेना",
      "Press Conference की रिपोर्ट बनाना",
      "News Bulletin तैयार करना",
      "एक News Report का पूरा प्रोजेक्ट",
    ],
  },
];

export const CLASS_SCHEDULE: ScheduleItem[] = [
  { day: "Monday", subject: "Journalism Theory" },
  { day: "Tuesday", subject: "News Writing" },
  { day: "Wednesday", subject: "News Reporting" },
  { day: "Thursday", subject: "Digital Media & Practical" },
  { day: "Saturday", subject: "Assignment / Test" },
];

export const TEACHING_ARRANGEMENTS: TeachingArrangementItem[] = [
  { title: "Live Classes", detail: "सप्ताह में 3–4 दिन" },
  { title: "Class Duration", detail: "60 मिनट प्रति क्लास" },
  { title: "Faculty", detail: "अनुभवी Journalism Professors, Academicians एवं Subject Experts द्वारा शिक्षण" },
  { title: "Online Platform", detail: "Google Meet / Zoom" },
  { title: "Study Material", detail: "विद्यार्थियों को PDF Notes एवं अध्ययन सामग्री उपलब्ध कराई जाएगी" },
  { title: "Assessment", detail: "नियमित Weekly Tests एवं Assignments" },
  { title: "Practical Training", detail: "News Reporting, Interview, News Writing एवं Field Reporting का व्यावहारिक प्रशिक्षण" },
  { title: "Doubt Clearing", detail: "विद्यार्थियों के लिए नियमित प्रश्नोत्तर एवं Doubt Clearing Sessions" },
];

export const PRACTICAL_ACTIVITIES: string[] = [
  "एक न्यूज़ रिपोर्ट तैयार करना।",
  "किसी व्यक्ति का इंटरव्यू लेना।",
  "कैमरे के सामने न्यूज़ पढ़ना।",
  "न्यूज़ हेडलाइन लिखना।",
  "मोबाइल से वीडियो रिपोर्टिंग करना।",
  "डिजिटल न्यूज़ पोस्ट तैयार करना।",
];

export const ASSESSMENT_BREAKDOWN: AssessmentItem[] = [
  { component: "Written Examination", marks: 40 },
  { component: "Practical Work", marks: 30 },
  { component: "Project Work", marks: 20 },
  { component: "Attendance & Participation", marks: 10 },
];

export const CAREER_OPPORTUNITIES: string[] = [
  "News Reporter",
  "News Anchor",
  "Content Writer",
  "Digital Media Executive",
  "Video Journalist",
  "Social Media Content Creator",
  "News Research Assistant",
];

export const FEE_STRUCTURE: FeeBreakdownItem[] = [
  { label: "Registration Fee", amount: "₹199" },
  { label: "Tuition Fee", amount: "₹2,500" },
  { label: "Study Material", amount: "₹200" },
  { label: "Assessment & Certificate", amount: "₹100" },
];

export const FACULTY_UNIVERSITIES: string[] = [
  "Nalanda University, Bihar",
  "University of Allahabad, Prayagraj, Uttar Pradesh",
  "Jiwaji University, Gwalior, Madhya Pradesh",
  "Jawaharlal Nehru University (JNU), New Delhi",
  "Banaras Hindu University (BHU), Varanasi, Uttar Pradesh",
  "देश के अन्य प्रतिष्ठित केंद्रीय एवं राज्य विश्वविद्यालय।",
];
