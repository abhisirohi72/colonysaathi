// Demo data, bilingual strings & localStorage persistence for ColonySaathi

const STORAGE_KEY = "colonysaathi_demo_v2";

const I18N = {
  hi: {
    tagline: "Ek Platform. Har Colony. Saaf Hisaab.",
    roleLabel: "Aap kaun hain:",
    auditNote: "Koi entry delete nahi hoti (Audit Trail)",
    resetBtn: "Demo Data Reset Karein",
    activeColony: "Active Colony",
    nav: {
      dashboard: "Aaj ka Hisaab",
      houses: "Ghar aur Log",
      bills: "Mahine ka Bill",
      payments: "Paisa aur Raseed",
      expenses: "Kharcha",
      reports: "Hisaab-Kitaab",
      complaints: "Shikayat",
      notices: "Notice & Programme",
      whatsapp: "WhatsApp Messages",
      res_home: "Mera Ghar & Bill",
      res_receipts: "Meri Raseedein",
      res_complaints: "Meri Shikayat",
      res_notices: "Colony Notices",
      admin_colonies: "Saari Colonies",
      admin_plans: "Plans & Billing",
    },
    roles: {
      committee: "🏛️ Committee",
      resident: "🏠 Rehne Wale",
      admin: "👑 Super Admin",
    },
    langBtn: "Hinglish",
  },
  en: {
    tagline: "One Platform. Every Colony. Clear Accounts.",
    roleLabel: "View as:",
    auditNote: "Zero-Delete Audit Trail Active",
    resetBtn: "Reset Demo Data",
    activeColony: "Active Colony",
    nav: {
      dashboard: "Dashboard",
      houses: "Houses & Residents",
      bills: "Monthly Bills",
      payments: "Payments & Receipts",
      expenses: "Expenses",
      reports: "Financial Report",
      complaints: "Complaints",
      notices: "Notices & Events",
      whatsapp: "WhatsApp Center",
      res_home: "My House & Bill",
      res_receipts: "My Receipts",
      res_complaints: "My Complaints",
      res_notices: "Colony Notices",
      admin_colonies: "All Colonies",
      admin_plans: "Plans & Revenue",
    },
    roles: {
      committee: "🏛️ Committee",
      resident: "🏠 Resident",
      admin: "👑 Super Admin",
    },
    langBtn: "English",
  },
};

const INITIAL_DEMO_DATA = {
  colony: {
    name: "Shanti Niketan Colony",
    city: "Jaipur, Rajasthan",
    month: "November 2026",
    openingBalance: 240000,
    baseOtherCollection: 111300, // Remaining 56 houses collection so initial Nov total = ₹1,25,000
  },

  houses: [
    { id: "A-101", resident: "Mahesh Gupta", phone: "98290-11201", type: "Malik", occupancy: "Bhara Hua", maintenance: 2000, water: 200, parking: 300, arrears: 0, paid: 2500 },
    { id: "A-102", resident: "Sunita Verma", phone: "98290-11202", type: "Kirayedaar", occupancy: "Bhara Hua", maintenance: 2000, water: 200, parking: 0, arrears: 2200, paid: 0 },
    { id: "A-103", resident: "Ramesh Agarwal", phone: "98290-11203", type: "Malik", occupancy: "Bhara Hua", maintenance: 2500, water: 200, parking: 300, arrears: 0, paid: 3000 },
    { id: "A-104", resident: "Rajesh Sharma", phone: "98290-11204", type: "Malik", occupancy: "Bhara Hua", maintenance: 2000, water: 200, parking: 300, arrears: 0, paid: 0 },
    { id: "B-201", resident: "Khaali Ghar (Owner: V. Jain)", phone: "98290-11205", type: "Malik", occupancy: "Khaali", maintenance: 1000, water: 0, parking: 0, arrears: 1000, paid: 0 },
    { id: "B-202", resident: "Anita Joshi", phone: "98290-11206", type: "Malik", occupancy: "Bhara Hua", maintenance: 2000, water: 200, parking: 300, arrears: 0, paid: 2500 },
    { id: "B-203", resident: "Deepak Tiwari", phone: "98290-11207", type: "Kirayedaar", occupancy: "Bhara Hua", maintenance: 2000, water: 200, parking: 300, arrears: 2500, paid: 2500 },
    { id: "C-301", resident: "Harish Yadav", phone: "98290-11208", type: "Malik", occupancy: "Bhara Hua", maintenance: 2500, water: 200, parking: 500, arrears: 0, paid: 3200 },
  ],

  payments: [
    { receiptNo: "REC-2026-1101", date: "05 Nov 2026", houseId: "A-101", resident: "Mahesh Gupta", amount: 2500, mode: "UPI", ref: "UPI/430912881", by: "Treasurer (S. Kapoor)" },
    { receiptNo: "REC-2026-1102", date: "06 Nov 2026", houseId: "A-103", resident: "Ramesh Agarwal", amount: 3000, mode: "Bank", ref: "NEFT/HDFC9912", by: "Treasurer (S. Kapoor)" },
    { receiptNo: "REC-2026-1103", date: "08 Nov 2026", houseId: "B-202", resident: "Anita Joshi", amount: 2500, mode: "Cash", ref: "Cash Register #12", by: "Secretary (M. Mehta)" },
    { receiptNo: "REC-2026-1104", date: "10 Nov 2026", houseId: "B-203", resident: "Deepak Tiwari", amount: 2500, mode: "UPI", ref: "UPI/431200451", by: "Treasurer (S. Kapoor)" },
    { receiptNo: "REC-2026-1105", date: "12 Nov 2026", houseId: "C-301", resident: "Harish Yadav", amount: 3200, mode: "UPI", ref: "UPI/431589210", by: "Treasurer (S. Kapoor)" },
  ],

  expenses: [
    { id: "EXP-401", date: "03 Nov 2026", category: "Security", title: "Guard Salary (2 Guards - Oct)", amount: 18000, mode: "Bank", hasPhoto: true, photoData: null, photoLabel: "Salary Voucher #104", by: "Treasurer", editedNote: null },
    { id: "EXP-402", date: "07 Nov 2026", category: "Safai", title: "Colony Safai & Kachra Gaadi", amount: 9500, mode: "Cash", hasPhoto: true, photoData: null, photoLabel: "Safai Receipt", by: "Secretary", editedNote: "Sudhaar: ₹9,000 → ₹9,500 (Extra bleaching powder)" },
    { id: "EXP-403", date: "11 Nov 2026", category: "Bijli", title: "Common Street Light & Pump Bill", amount: 11200, mode: "UPI", hasPhoto: true, photoData: null, photoLabel: "JVVNL Bijli Bill", by: "Treasurer", editedNote: null },
    { id: "EXP-404", date: "15 Nov 2026", category: "Repair", title: "Main Gate Motor & Borewell Repair", amount: 4300, mode: "Cash", hasPhoto: true, photoData: null, photoLabel: "Mistri Bill Photo", by: "President", editedNote: null },
    { id: "EXP-405", date: "18 Nov 2026", category: "Paani", title: "Emergency Water Tanker (2x)", amount: 2000, mode: "UPI", hasPhoto: true, photoData: null, photoLabel: "Tanker Slip", by: "Secretary", editedNote: null },
  ],

  complaints: [
    { id: "CMP-81", date: "20 Nov 2026", houseId: "A-104", resident: "Rajesh Sharma", category: "Paani / Nal", title: "Park ke paas wala nal leak ho raha hai", status: "Chal Rahi Hai", hasPhoto: true, photoData: null, reply: "Plumber ko bol diya hai, aaj shaam 5 baje aayega." },
    { id: "CMP-80", date: "18 Nov 2026", houseId: "B-202", resident: "Anita Joshi", category: "Bijli / Light", title: "Block B ke bahar street light nahi jal rahi", status: "Nayi", hasPhoto: true, photoData: null, reply: "" },
    { id: "CMP-79", date: "12 Nov 2026", houseId: "A-101", resident: "Mahesh Gupta", category: "Safai", title: "Nali ki safai 3 din se nahi hui", status: "Hal Ho Gayi", hasPhoto: false, photoData: null, reply: "Safai karwa di gayi hai. Dhanyavaad!" },
  ],

  notices: [
    { id: "NOT-21", date: "25 Nov 2026", type: "Meeting", title: "Aam Sabha (Colony General Meeting)", body: "Is Ravivar subah 10:30 baje Park mein sabhi maliko aur kirayedaaro ki meeting hai. CCTV aur Diwali hisaab par charcha hogi." },
    { id: "NOT-20", date: "21 Nov 2026", type: "Paani Band", title: "Kal Subah Paani Tanki Safai", body: "Kal subah 11 baje se dopahar 3 baje tak paani ki supply band rahegi. Kripya paani bhar kar rakhein." },
    { id: "NOT-19", date: "10 Nov 2026", type: "Festival", title: "Colony Deepavali Milan & Dinner", body: "Sabhi parivaro ko sadar aamantran! Shaam 7 baje Community Hall mein." },
  ],

  monthlyTrend: [
    { month: "Jun", income: 112000, expense: 41000 },
    { month: "Jul", income: 118000, expense: 48000 },
    { month: "Aug", income: 115000, expense: 42000 },
    { month: "Sep", income: 121000, expense: 51000 },
    { month: "Oct", income: 119000, expense: 44000 },
  ],

  auditLog: [
    { time: "18 Nov, 04:15 PM", user: "Treasurer (S. Kapoor)", action: "Paisa Entry", detail: "Ghar C-301 se ₹3,200 UPI se mile (REC-2026-1105)" },
    { time: "15 Nov, 11:30 AM", user: "President (R. Tiwari)", action: "Kharcha Entry", detail: "Main Gate Motor Repair ₹4,300 likha gaya (Bill photo attached)" },
    { time: "07 Nov, 06:10 PM", user: "Secretary (M. Mehta)", action: "Kharcha Sudhaar (Edit)", detail: "EXP-402: ₹9,000 ko ₹9,500 kiya gaya (Purana record safe hai)" },
    { time: "01 Nov, 09:00 AM", user: "System Auto", action: "Mahine ka Bill", detail: "November 2026 ke sabhi gharo ke bills apne aap ban gaye" },
  ],

  saasColonies: [
    { name: "Shanti Niketan Colony", city: "Jaipur", houses: 64, plan: "Standard (₹999/mo)", status: "Active", renewal: "15 Dec 2026" },
    { name: "Gokul Dham Society", city: "Indore", houses: 92, plan: "Pro (₹1,499/mo)", status: "Active", renewal: "02 Jan 2027" },
    { name: "Vasant Vihar Enclave", city: "Lucknow", houses: 48, plan: "Basic (₹599/mo)", status: "Trial (14 days)", renewal: "12 Dec 2026" },
    { name: "Surya Nagar RWA", city: "Bhopal", houses: 110, plan: "Pro (₹1,499/mo)", status: "Active", renewal: "28 Dec 2026" },
  ],
};

function cloneInitialData() {
  return JSON.parse(JSON.stringify(INITIAL_DEMO_DATA));
}

function loadDemoData() {
  if (typeof localStorage === "undefined") return cloneInitialData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : cloneInitialData();
  } catch {
    return cloneInitialData();
  }
}

function saveDemoData() {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_DATA));
  } catch {
    // Ignore storage quota errors in demo
  }
}

function resetDemoData() {
  DEMO_DATA = cloneInitialData();
  saveDemoData();
}

let DEMO_DATA = loadDemoData();

function getFinancialSummary() {
  const paymentsSum = DEMO_DATA.payments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const totalCollected = DEMO_DATA.colony.baseOtherCollection + paymentsSum;
  const totalExpenses = DEMO_DATA.expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const netSurplus = totalCollected - totalExpenses;
  const closingBalance = DEMO_DATA.colony.openingBalance + netSurplus;
  const dueHouses = DEMO_DATA.houses.filter(h => (h.maintenance + h.water + h.parking + h.arrears) > h.paid);
  const totalDue = dueHouses.reduce((s, h) => s + Math.max(0, h.maintenance + h.water + h.parking + h.arrears - h.paid), 0);
  return { totalCollected, totalExpenses, netSurplus, closingBalance, dueHouses, totalDue };
}
