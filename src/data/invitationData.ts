export type Language = "kh" | "en"

export interface TimelineItem {
  timeKh: string
  timeEn: string
  titleKh: string
  titleEn: string
}

export interface WishItem {
  name: string
  message: string
  timestamp: string
}

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"]

export function toKhmerDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => KHMER_DIGITS[Number(digit)] ?? digit)
}

export const EVENT_DATE_ISO = "2026-12-25T17:00:00+07:00"
export const MAP_URL = "https://maps.app.goo.gl/FETbE8ZFccRLhXyZ8"
export const MAP_EMBED_URL =
  "https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1s11.517531%2C104.951575"
export const CALENDAR_URL =
  "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Wedding%20of%20Mean%20Moha%20Sambath%20%26%20Sophorn%20Leakena&dates=20261225T100000Z/20261225T150000Z&location=The%20Terrace%20TK%2C%20Phnom%20Penh"

export const COPY = {
  kh: {
    coupleShortOne: "សិរី",
    coupleShortTwo: "លក្ខិណា",
    mainTitle: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
    subtitle: "សូមគោរពអញ្ជើញ",
    guestName: "លោក សុខ រតនៈវិសាល និងភរិយា",
    scrollHintKh: "សូមអូសចុះក្រោម",
    scrollHintSub: "Scroll down",
    mr: "លោក ",
    mrs: "លោកស្រី ",
    groomFather: "ចាន់ សុភា",
    groomMother: "ហ៊ុន ស្រីមុំ",
    brideFather: "ម៉ម សុវណ្ណ",
    brideMother: "គឹម ចន្ធី",
    invitationTitle: "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ",
    invitationMessage:
      "ឯកឧត្តម លោកឧកញ៉ា អ្នកឧកញ៉ា ឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាង កញ្ញា អញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធិពរជ័យសិរីសួស្តី ជ័យមង្គល ក្នុងពិធីអាពាហ៍ពិពាហ៍ របស់គូស្វាមីភរិយាថ្មី។",
    groomLabel: "កូនប្រុសនាម",
    groomName: "មាន មហាសម្បត្តិ",
    brideLabel: "កូនស្រីនាម",
    brideName: "សោភណ្ឌ លក្ខិណា",
    dateText: "ថ្ងៃសុក្រ ទី២៥ ខែធ្នូ ឆ្នាំ២០២៦",
    timeText: "វេលាម៉ោង ៥ ល្ងាច",
    venue: "The Terrace TK អគារលេខ ៩០ ផ្លូវ ៥៩៨ ខណ្ឌឬស្សីកែវ រាជធានីភ្នំពេញ។",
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
    messagesTitle: "សារជូនពរ",
    endOfWishes: "បានបង្ហាញអស់សារជូនពរទាំងអស់",
    writeWishBtn: "ផ្ញើសារជូនពរ & បញ្ជាក់ការចូលរួម",
    attendingYes: "ចូលរួម",
    attendingNo: "មិនអាចចូលរួម",
    namePlaceholder: "ឈ្មោះរបស់អ្នក",
    messagePlaceholder: "សរសេរសារជូនពរដល់គូស្វាមីភរិយា...",
    sendWish: "ផ្ញើសារជូនពរ",
    wishSent: "អរគុណសម្រាប់ការឆ្លើយតប និងសារជូនពររបស់អ្នក!",
    footerNote: "អរគុណសម្រាប់ការចូលរួមចែករំលែកសេចក្តីសុខរបស់យើង",
  },
  en: {
    coupleShortOne: "Serey",
    coupleShortTwo: "Leakena",
    mainTitle: "Celebration of Marriage",
    subtitle: "Warm Welcome",
    guestName: "Mr. Sok Ratanak Visal & Wife",
    scrollHintKh: "Scroll down",
    scrollHintSub: "View invitation",
    mr: "Mr. ",
    mrs: "Mrs. ",
    groomFather: "Chan Sophea",
    groomMother: "Hun Sreymom",
    brideFather: "Mom Sovann",
    brideMother: "Kim Chanthy",
    invitationTitle: "We are honored to invite you.",
    invitationMessage:
      "Your Excellency, Oknha, Madam, Ladies and Gentlemen, please join us as the presiding officers and guests of honor to bestow blessings on our wedding celebration.",
    groomLabel: "The Groom",
    groomName: "Mean Moha Sambath",
    brideLabel: "The Bride",
    brideName: "Sophorn Leakena",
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
    messagesTitle: "Wedding Wishes",
    endOfWishes: "All wishes displayed",
    writeWishBtn: "Write a Wish & RSVP",
    attendingYes: "Joyfully Accepts",
    attendingNo: "Regretfully Declines",
    namePlaceholder: "Your name",
    messagePlaceholder: "Leave a warm wish for the couple...",
    sendWish: "Send Wish",
    wishSent: "Thank you for your response and warm wishes!",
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

export const INITIAL_WISHES: WishItem[] = [
  { name: "លោក ចន្ទ សុខរស្មី", message: "Congratulations ", timestamp: "13-10-2025 | 23:36PM" },
  { name: "លោក សុខ ឧត្តម និងភរិយា", message: "Congratulation!", timestamp: "13-10-2025 | 22:57PM" },
  { name: "ហេង សុខពៅ", message: "សុំទោសផង ខ្ញុំមិនបានចូលរួម ព្រោះខូចចិត្ត!", timestamp: "11-10-2025 | 23:36PM" },
  { name: "ភាត្រា ឧត្តម", message: "សុំទោសផង ខ្ញុំមិនបានចូលរួម ដោយសារខ្ញុំនៅក្រៅប្រទេស!", timestamp: "11-10-2025 | 23:35PM" },
  { name: "សុខ វិជ្ជា", message: "ចាំជួបគ្នានៅថ្ងៃកម្មវិធី!", timestamp: "11-10-2025 | 23:34PM" },
  { name: "រី បុរមី", message: "ចាំជួបគ្នានៅថ្ងៃកម្មវិធី!", timestamp: "11-10-2025 | 23:33PM" },
  { name: "ម៉ាលី សុភា", message: "សុំផឹកឲ្យសន្លប់ម្តង!", timestamp: "11-10-2025 | 23:33PM" },
  { name: "ម៉ាលី ហេង", message: "ជូនពរសម្លាញ់!", timestamp: "11-10-2025 | 23:32PM" },
  { name: "វង្ស ឡេង", message: "ចាំជួបគ្នានៅថ្ងៃកម្មវិធី!", timestamp: "11-10-2025 | 23:30PM" },
  { name: "គុយ វិជ្ជា", message: "ជូនពរសម្លាញ់!", timestamp: "11-10-2025 | 23:29PM" },
  { name: "សេង សុភា", message: "សុំផឹកឲ្យសន្លប់ម្តង!", timestamp: "11-10-2025 | 23:28PM" },
  { name: "គុយ ជា", message: "ជូនពរសម្លាញ់!", timestamp: "11-10-2025 | 23:26PM" },
  { name: "សុខ ទូច", message: "អបអរសាទរសម្លាញ់!", timestamp: "11-10-2025 | 23:25PM" },
  { name: "ប៊ុន សុខា", message: "ថ្ងៃនោះដឹងតែសប្បាយអស់ដៃ", timestamp: "11-10-2025 | 23:04PM" },
  { name: "សុខ សុគន្ធ", message: "សូមអបអរសាទរផងមិត្តសំលាញ់!", timestamp: "11-10-2025 | 23:03PM" },
]
