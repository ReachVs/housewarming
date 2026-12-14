export type Language = "kh" | "en"

export interface TimelineItem {
  timeKh: string
  timeEn: string
  titleKh: string
  titleEn: string
}

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"]

export function toKhmerDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => KHMER_DIGITS[Number(digit)] ?? digit)
}

export const EVENT_DATE_ISO = "2026-12-25T17:00:00+07:00"
export const MAP_URL = "https://maps.app.goo.gl/ok9SRXuJYhKDPqHQ8"
export const MAP_EMBED_URL =
  "https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1s11.6285%2C104.7711389"
export const CALENDAR_URL =
  "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Housewarming%20Ceremony&dates=20261225T100000Z/20261225T150000Z&location=https%3A%2F%2Fmaps.app.goo.gl%2Fok9SRXuJYhKDPqHQ8"

export const COPY = {
  kh: {
    coupleShortOne: "ពិធីឡើង",
    coupleShortTwo: "គេហដ្ឋាន​ថ្មី",
    heroTitle: "សូមគោរពអញ្ជើញ",
    subtitle: "",
    cardTitle: "ពិធីឡើងគេហដ្ឋានថ្មី",
    guestName: "លោក សុខ រតនៈវិសាល និងភរិយា",
    openInvitation: "បើកធៀបអញ្ជើញ",
    scrollHintKh: "សូមអូសចុះក្រោម",
    scrollHintSub: "Scroll down",
    mr: "លោក ",
    mrs: "លោកស្រី ",
    groomFather: "អ៊ន​​ សុខរិទ្ធ",
    groomMother: "សូត្រ​ ណារេត្រ",
    invitationTitle: "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ",
    invitationMessage:
      "ឯកឧត្តម លោកឧកញ៉ា អ្នកឧកញ៉ា ឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាង កញ្ញា អញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធិពរជ័យសិរីសួស្តី ជ័យមង្គល ក្នុងពិធីឡើងគេហដ្ឋានថ្មី របស់គូស្វាមីភរិយាយើងខ្ញុំ។",
    dateText: "ថ្ងៃសុក្រ ទី២៥ ខែធ្នូ ឆ្នាំ២០២៦",
    timeText: "វេលាម៉ោង ៥ ល្ងាច",
    venue: "ភូមិត្រពាំងរនាម សង្កាត់ពន្សាំង ខណ្ឌព្រែកព្នៅ រាជធានីភ្នំពេញ។",
    countdownTitle: "ចំនួនថ្ងៃរាប់ថយក្រោយ",
    days: "ថ្ងៃ",
    hours: "ម៉ោង",
    minutes: "នាទី",
    seconds: "វិនាទី",
    addToCalendar: "កត់ចូលក្នុងប្រតិទិនអ្នក",
    scheduleTitle: "របៀបវារៈកម្មវិធី",
    scheduleDate: "កម្មវិធី ថ្ងៃសៅរ៍ ទី១៤ ខែកុម្ភៈ ឆ្នាំ២០២៦",
    timePrefix: "វេលាម៉ោង ",
    locationTitle: "ទីតាំងកម្មវិធី",
    openGoogleMap: "មើលក្នុង Google Map",
    galleryTitle: "កម្រងរូបភាព",
    gratitudeTitle: "សូមអរគុណ និងសូមអភ័យទោស",
    gratitudeMessage:
      "យើងខ្ញុំទាំងពីរ សូមថ្លែងអំណរគុណ យ៉ាងជ្រាលជ្រៅ ចំពោះវត្តមាន ដ៏ឧត្តុង្គឧត្តមរបស់ សម្តេច ឯកឧត្តម លោកជំទាវ លោកអ្នកឧកញ៉ា អ្នកឧកញ៉ា ឧកញ៉ា លោក លោកស្រី អ្នកនាង កញ្ញា ដែលបាន អញ្ជើញចូលរួមជាកិត្តិយស ក្នុងពិធីសិរីសួស្តីអាពាហ៍ពិពាហ៍ របស់យើងខ្ញុំ នាពេលខាងមុខនេះ។ យើងខ្ញុំសូមការខន្តីអភ័យទោស ដែលពុំបានជូនលិខិតអញ្ជើញ ដោយផ្ទាល់ ។ ដោយការវកិច្ចដ៏ខ្ពង់ខ្ពស់ពីយើងខ្ញុំ។",
    khqrTitle: "ចងដៃតាមរយៈ KHQR",
    usdLabel: "USD",
    khrLabel: "រៀល",
    footerNote: "អរគុណសម្រាប់ការចូលរួមចែករំលែកសេចក្តីសុខរបស់យើង",
  },
  en: {
    coupleShortOne: "Serey",
    coupleShortTwo: "Leakena",
    heroTitle: "Celebration of Marriage",
    subtitle: "Warm Welcome",
    cardTitle: "Celebration of Marriage",
    guestName: "Mr. Sok Ratanak Visal & Wife",
    openInvitation: "Open Invitation",
    scrollHintKh: "Scroll down",
    scrollHintSub: "View invitation",
    mr: "Mr. ",
    mrs: "Mrs. ",
    groomFather: "Chan Sophea",
    groomMother: "Hun Sreymom",
    invitationTitle: "We are honored to invite you.",
    invitationMessage:
      "Your Excellency, Oknha, Madam, Ladies and Gentlemen, please join us as the presiding officers and guests of honor to bestow blessings on our wedding celebration.",
    dateText: "Friday, 25 December 2026",
    timeText: "At 5:00 PM",
    venue: "The Terrace TK, Building 90, St. 598, Russey Keo, Phnom Penh.",
    countdownTitle: "Counting Down",
    days: "Days",
    hours: "Hours",
    minutes: "Mins",
    seconds: "Secs",
    addToCalendar: "Add to Calendar",
    scheduleTitle: "Wedding Agenda",
    scheduleDate: "Saturday, 14 February 2026",
    timePrefix: "Time ",
    locationTitle: "Event Location",
    openGoogleMap: "Open in Google Maps",
    galleryTitle: "Photo Gallery",
    gratitudeTitle: "OUR GRATITUDE AND APOLOGY",
    gratitudeMessage:
      "We are extremely thankful for H.E., L.C.T., Oknha, ladies and gentlemen for your presence in the upcoming marriage of our children. We would like to apologize if this invitation has not been personally delivered by us.",
    khqrTitle: "Gift via KHQR",
    usdLabel: "USD",
    khrLabel: "KHR",
    footerNote: "Thank you for sharing in our joy",
  },
} as const

export const TIMELINE: TimelineItem[] = [
  {
    timeKh: "៤:០០ ព្រឹក",
    timeEn: "4:00 AM",
    titleKh: "ពិធីក្រុងពាលី",
    titleEn: "Blessing ceremony",
  },
  {
    timeKh: "៥:០០ ព្រឹក",
    timeEn: "5:00 AM",
    titleKh: "ពិធីសំពះពេលា",
    titleEn: "Traditional ceremony",
  },
  {
    timeKh: "៦:៣០ ព្រឹក",
    timeEn: "6:30 AM",
    titleKh: "ជួបជុំភ្ញៀវកិត្តិយសដើម្បីរៀបចំហែជំនួន",
    titleEn: "Guests gather for the procession",
  },
  {
    timeKh: "៧:០០ ព្រឹក",
    timeEn: "7:00 AM",
    titleKh: "ពិធីហែជំនួន (កំណត់)",
    titleEn: "Gift procession",
  },
  {
    timeKh: "៨:០០ ព្រឹក",
    timeEn: "8:00 AM",
    titleKh: "ពិធីបំពាក់ចិញ្ចៀន",
    titleEn: "Ring ceremony",
  },
  {
    timeKh: "៩:០០ ព្រឹក",
    timeEn: "9:00 AM",
    titleKh: "ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត",
    titleEn: "Monk blessing",
  },
  {
    timeKh: "១០:០០ ព្រឹក",
    timeEn: "10:00 AM",
    titleKh: "ពិធីកាត់សក់បង្កក់សិរី",
    titleEn: "Hair-cutting ceremony",
  },
  {
    timeKh: "១១:០០ ព្រឹក",
    timeEn: "11:00 AM",
    titleKh: "ពិធីជាវខាន់ស្លា",
    titleEn: "Offering ceremony",
  },
  {
    timeKh: "១២:០០ ថ្ងៃត្រង់",
    timeEn: "12:00 PM",
    titleKh: "ពិធីបង្វិលពពិល សំពះផ្ទឹមសែនចងដៃ",
    titleEn: "Knot-tying ceremony",
  },
  {
    timeKh: "៥:០០ ល្ងាច",
    timeEn: "5:00 PM",
    titleKh: "ទទួលភ្ញៀវកិត្តិយសពិសា ភោជនាហារ ពេលល្ងាច ដោយមេត្រីភាព។",
    titleEn: "Wedding reception and dinner",
  },
]

export const GALLERY_PHOTOS = [
  "/assets/gallery-1.jpg",
  "/assets/gallery-2.jpg",
  "/assets/gallery-3.jpg",
  "/assets/gallery-4.jpg",
]
