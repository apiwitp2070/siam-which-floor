import type { Floor, LocalizedText } from "../types";

export const UI_TEXT = {
  title: { en: "Siam", th: "สยาม" },
  titleAnywhere: { en: "BTS", th: "บีทีเอส" },
  notAtSiam: { en: "Not at Siam?", th: "ไม่ได้อยู่สยาม?" },
  atSiam: { en: "I'm at Siam", th: "ฉันอยู่ที่สยาม" },
  subtitle: { en: "Which Floor?", th: "ขึ้นฝั่งไหน ?" },
  fromLabel: { en: "Starting station", th: "สถานีต้นทาง" },
  toLabel: { en: "Destination station", th: "สถานีปลายทาง" },
  chooseFrom: { en: "Choose starting station", th: "เลือกสถานีต้นทาง" },
  chooseTo: { en: "Choose destination station", th: "เลือกสถานีปลายทาง" },
  searchFrom: {
    en: "Starting station name or code",
    th: "ชื่อหรือรหัสสถานีต้นทาง",
  },
  searchTo: {
    en: "Destination name or code",
    th: "ชื่อหรือรหัสสถานีปลายทาง",
  },
  clearSearch: { en: "Clear search", th: "ล้างการค้นหา" },
  clearFrom: { en: "Clear starting station", th: "ล้างสถานีต้นทาง" },
  clearTo: { en: "Clear destination station", th: "ล้างสถานีปลายทาง" },
  swap: { en: "Swap stations", th: "สลับสถานี" },
  favorites: { en: "Saved routes", th: "เส้นทางที่บันทึกไว้" },
  removeFavorite: { en: "Remove saved route", th: "ลบเส้นทางที่บันทึกไว้" },
  saveFavorite: { en: "Save this route", th: "บันทึกเส้นทางนี้" },
  close: { en: "Close", th: "ปิด" },
  linesLabel: { en: "Train lines", th: "สายรถไฟฟ้า" },
  resultLabel: { en: "Your route", th: "เส้นทางของคุณ" },
  towards: { en: "Towards", th: "ฝั่งมุ่งหน้า" },
  nextStop: { en: "Next stop", th: "สถานีถัดไป" },
  takeMrt: { en: "Take the MRT from", th: "นั่ง MRT จาก" },
  to: { en: "to", th: "ไป" },
  oneStop: { en: "(1\u00a0stop)", th: "(1\u00a0สถานี)" },
  walkTo: { en: "Walk to", th: "เดินเชื่อมไปยัง" },
  noResults: {
    en: "No station found. Try a code such as N8 for Mo Chit.",
    th: "ไม่พบสถานี ลองค้นด้วยรหัส เช่น N8 สำหรับหมอชิต",
  },
  darkMode: { en: "Dark mode", th: "โหมดมืด" },
  languageToggle: { en: "Language selection", th: "เลือกภาษา" },
  siteAuthor: { en: "By apiwit", th: "By apiwit" },
} as const;

export const FLOOR_TEXT: Record<
  Floor,
  Record<"board" | "stay" | "change", LocalizedText>
> = {
  upper: {
    board: { en: "Upper level", th: "ชั้นบน" },
    stay: { en: "Stay on the upper level", th: "อยู่ชั้นบนเหมือนเดิม" },
    change: { en: "Go up to the upper level", th: "ขึ้นไปชั้นบน" },
  },
  lower: {
    board: { en: "Lower level", th: "ชั้นล่าง" },
    stay: { en: "Stay on the lower level", th: "อยู่ชั้นล่างเหมือนเดิม" },
    change: { en: "Go down to the lower level", th: "ลงไปชั้นล่าง" },
  },
};
