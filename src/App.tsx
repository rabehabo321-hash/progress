import React from 'react';
import { ROBOT_ART } from './robotArt';
import { Callout, Caption, Closing, FileCard, Group, Header, List, NavLink, Paragraph, Route, Routes, TextLink, useLocation } from '@instinct/files';
import { stack as hairlineStack, slow as hairlineSlow, rebuild as hairlineRebuild, sieve as hairlineSieve, rail as hairlineRail, branches as hairlineBranches } from './vendor/hairline.js';
import { autoAnimate } from './vendor/autoanimate.js';
import { Chart } from './vendor/frappe-charts.js';
import PULSE from './pulse.json';
import { SECTION_ICONS } from './icons';
import type { SectionIconName } from './icons';
import * as kit from '@instinct/files';
import ADHKAR_DATA from './adhkar.json';

/* Only UI strings are translated. Content and saved keys retain their original values. */
type Language = 'ar' | 'en';
const LANGUAGE_KEY = 'rm-language';
const LanguageContext = React.createContext<{ language: Language; toggleLanguage: () => void }>({ language: 'ar', toggleLanguage: () => {} });
const ENGLISH_UI: Record<string, string> = {
  "${}، ${}": "{0}, {1}",
  "الأساسيات": "Basics",
  "المعادلات الشرطية والبحث": "Conditional formulas and lookups",
  "التنقية وترتيب البيانات": "Filtering and sorting data",
  "الجداول الديناميكية": "Pivot tables",
  "الرسوم والتنسيق": "Charts and formatting",
  "التواريخ والنصوص": "Dates and text",
  "معادلات متقدمة والتحليل": "Advanced formulas and analysis",
  "التقارير والمشاريع": "Reports and projects",
  "أدوات الجداول": "Table tools",
  "حيل واختصارات": "Tips and shortcuts",
  "الماكرو": "Macros",
  "إكسل": "Excel",
  "إنجليزي": "English",
  "جيم": "Gym",
  "الدرس": "Lesson",
  "لسه ناقص": "Not available yet",
  "خلصت": "Mark done",
  "تم": "Done",
  "${} نقط": "{0} points",
  "تم ${}": "Completed {0}",
  "إلغاء": "Undo",
  "شيل العلامة": "Uncheck lesson",
  "علّم إن الحلقة خلصت": "Mark lesson complete",
  "الأسبوع الأول": "Week 1",
  "الأسبوع الثاني": "Week 2",
  "الأسبوع الثالث": "Week 3",
  "الأسبوع الرابع": "Week 4",
  "الأسبوع الخامس": "Week 5",
  "الأسبوع السادس": "Week 6",
  "الأسبوع السابع": "Week 7",
  "الأسبوع الثامن": "Week 8",
  "الأسبوع التاسع": "Week 9",
  "الأسبوع العاشر": "Week 10",
  "الأسبوع الحادي عشر": "Week 11",
  "الأسبوع الثاني عشر": "Week 12",
  "الأسبوع الثالث عشر": "Week 13",
  "الأسبوع الرابع عشر": "Week 14",
  "الأسبوع الخامس عشر": "Week 15",
  "الأسبوع السادس عشر": "Week 16",
  "الأسبوع السابع عشر": "Week 17",
  "الأسبوع الثامن عشر": "Week 18",
  "الأسبوع التاسع عشر": "Week 19",
  "الأسبوع العشرين": "Week 20",
  "الأسبوع الواحد والعشرين": "Week 21",
  "الأسبوع الثاني والعشرين": "Week 22",
  "إنجازات JavaScript": "JavaScript achievements",
  "المستوى": "Level",
  "شارات": "Badges",
  "${} شارات": "Badges: {0}",
  "كل أسبوع كامل = 100 XP. مستوى جديد كل 3 أسابيع.": "100 XP per completed week. Level up every 3 weeks.",
  "الأسبوع ${} · من الحلقة ${} لـ ${}": "Week {0} · Lessons {1} to {2}",
  "الأسبوع ${}، من الحلقة ${} لـ ${} — ${}%${}": "Week {0}, lessons {1} to {2}: {3}%{4}",
  "، خلص": ", complete",
  "الحلقات": "Lessons",
  "شارة الأسبوع المكتمل": "Week completion badge",
  "الفيديو": "Video",
  "يوم ورا بعض": "Consecutive days",
  "أطول سلسلة:": "Longest streak:",
  "يوم": "days",
  "النهاردة محسوب": "Today counts",
  "لسه محتاج حاجة النهاردة": "No activity logged today",
  "اكتب اسم التمرين الأول": "Enter the exercise name first",
  "${} كجم": "{0} kg",
  "الحفظ مش متاح هنا": "Saving isn't available here",
  "اتسجل": "Logged",
  "التمرين": "Exercise",
  "اسم التمرين": "Exercise name",
  "سِتات": "Sets",
  "عدّات": "Reps",
  "وزن": "Weight",
  "ملاحظة": "Note",
  "اختياري": "Optional",
  "آخر مرة": "Last time",
  "من غير أرقام": "No numbers recorded",
  "سجّل التمرين": "Log workout",
  "أول تمرين تسجله هيبقى هو اللي بيظهر جنب كل تمرين بعده.": "Once you log a workout, its numbers will appear beside each exercise next time.",
  "امسح": "Delete",
  "النهاردة": "Today",
  "من": "of",
  "جملة اتقالت": "Sentence spoken",
  "لسه مفيش جمل لليوم ده.": "No sentences for this day yet.",
  "قلتها": "I said it",
  "اتقالت": "Spoken",
  "ضيف جملة": "Add a sentence",
  "ضيف": "Add",
  "ملاحظة الفويس": "Voice note",
  "إيه اللي اشتغل في الفويس؟": "What went well in the voice note?",
  "حفظ": "Save",
  "غلطات اتصححت": "Mistakes corrected",
  "غلطة واتصلحت": "Corrected mistake",
  "اللي اتحرك": "What moved forward",
  "إيه اللي خلص فعلًا الأسبوع ده؟": "What did you finish this week?",
  "اللي وقف": "What stalled",
  "إيه اللي اتأخر أو وقف؟": "What was delayed or stalled?",
  "خطة الأسبوع الجاي": "Next week's plan",
  "أول حاجة هتعملها الأسبوع الجاي": "The first thing you'll do next week",
  "اتحفظت": "Saved",
  "مراجعة الأسبوع": "Weekly review",
  "حفظ المراجعة": "Save review",
  "5 جمل إنجليزي": "5 English sentences",
  "${} من ${} جملة مسجلة": "{0} of {1} sentences logged",
  "الكارت في صفحة English": "This card is on the English page",
  "الجيم النهاردة": "Today's workout",
  "سجّل التمارين بالأرقام في صفحة Gym": "Record your workout numbers on the Gym page",
  "السنة": "Year",
  "يوم فيه نشاط": "Active day",
  "${} يوم فيه نشاط في ${}": "{0} active days in {1}",
  "أقل": "Less",
  "أكتر": "More",
  "وقّف · ${} د": "Stop · {0} min",
  "ابدأ": "Start",
  "النهاردة ${} د · الأسبوع ${} د": "Today {0} min · This week {1} min",
  "قفلتها متأخر؟ صحّح الدقايق": "Stopped late? Adjust the minutes",
  "الدقايق الصح": "Correct number of minutes",
  "ساعة": "hour",
  "ساعتين": "hours",
  "ساعات": "hours",
  "دقيقة": "minute",
  "دقيقتين": "minutes",
  "دقايق": "min",
  "ثانية": "second",
  "ثانيتين": "seconds",
  "ثواني": "seconds",
  "و": "and",
  "${} ساعة": "{0} hours",
  "ساعات آخر 7 أيام": "Study time in the past 7 days",
  "لسه فاضي": "Nothing here yet",
  "أول ما تسجل جلسة، ساعات كل يوم هتظهر هنا.": "Log a session to see time spent each day.",
  "خطة النهاردة: ابدأ بالحلقة ${}${}، وانت خلصت ${} من ${}.": "Today's plan: start with lesson {0}{1}. You've completed {2} of {3}.",
  "وبعدها الحلقة ${}.": "Then lesson {0}.",
  "والحلقة": "and lesson",
  "ومفيش جمل إنجليزي متسجلة النهاردة — سجّل 5 جمل.": "No English sentences logged today. Log 5 sentences.",
  "فاضل ${} جملة إنجليزي من ${}.": "{0} of {1} English sentences left.",
  "وجمل الإنجليزي خلصت النهاردة.": "You've finished today's English sentences.",
  "وعندك تمرين جيم النهاردة.": "You have a workout today.",
  "ساعات الأسبوع: ${} ساعة.": "Study time this week: {0} hours.",
  "ساعات الأسبوع لسه صفر — شغّل مؤقت Study Time وانت بتذاكر.": "No study time logged this week. Start the Study Time timer when you sit down to study.",
  "راجع تقدمي: إكسل ${} من ${} حلقة (${}%). إنجليزي ${} يوم مسجل. جيم ${} جلسة. آخر 7 أيام مذاكرة ${} ساعة. سلسلة ${} يوم، وأطول سلسلة ${}. إجمالي ${} نقطة، والنهاردة ${} من ${}.": "Progress: Excel {0} of {1} lessons ({2}%). English: {3} days logged. Gym: {4} sessions. Study time in the past 7 days: {5} hours. Streak: {6} days; longest: {7}. Total points: {8}; today: {9} of {10}.",
  "إيه الجاي: الحلقة ${}${}.": "Next: lesson {0}{1}.",
  "وفي الطابور: ${}.": "In your queue: {0}.",
  "،": ",",
  "وأول حاجة تعملها: ابدأ مؤقت Study Time.": "Start with the Study Time timer.",
  "مش فاهم السؤال ده، ومش هخترع إجابة. جرّب واحد من التلاتة: خطط يومي، راجع تقدمي، أو إيه الجاي.": "I didn't understand that. Try Plan my day, Review my progress, or What's next.",
  "المساعد": "Assistant",
  "من بيانات الصفحة": "From your page data",
  "خطط يومي": "Plan my day",
  "راجع تقدمي": "Review my progress",
  "إيه الجاي": "What's next",
  "اسأل فرايدي": "Ask Friday",
  "اكتب: خطط يومي / راجع تقدمي / إيه الجاي": "Try: Plan my day / Review my progress / What's next",
  "اسأل": "Ask",
  "دوس زرار أو اكتب سؤالك، والجواب هيتحسب من اللي على الصفحة.": "Choose a button or type a question. The answer uses the data on this page.",
  "${} النهاردة": "{0} today",
  "لسه مفيش وقت النهاردة": "No time logged today yet",
  "دوس ابدأ لما تقعد تذاكر، ووقّف لما تقوم. الوقت بيتحسب لوحده.": "Start the timer when you sit down to study and stop it when you're done.",
  "شغال دلوقتي": "Timer running",
  "جاهز تبدأ؟": "Ready to start?",
  "بدأت ${}": "Started {0}",
  "الوقت هيبدأ من الصفر": "The timer will start at zero",
  "وقّف": "Stop",
  "الحفظ بيتاح لما تفتح الصفحة بحسابك.": "Sign in to your account to save.",
  "الجلسات": "Sessions",
  "${} جلسة": "{0} sessions",
  "أول ما تبدأ وتوقّف، الجلسة هتظهر هنا بالوقت اللي قعدته.": "After you start and stop the timer, your session will show here.",
  "مجموع النهاردة": "Today's total",
  "مفيش جلسات": "No sessions",
  "الأسئلة لسه": "Questions aren't available yet",
  "كويز · ${} سؤال${}": "Quiz · {0} questions{1}",
  " · غلطت في ${}": " · {0} incorrect",
  "صح": "Correct",
  "غلط — الصح متعلّم": "Incorrect. Correct answer marked.",
  "درس ${}": "Lesson {0}",
  "دروس إكسل": "Excel lessons",
  "أيام إنجليزي": "English days",
  "جلسات جيم": "Gym sessions",
  "${} من ${}": "{0} of {1}",
  "${} يوم فاضل · لحد ${}": "{0} days left · Until {1}",
  "عدّل": "Edit",
  "الهدف": "Goal",
  "آخر ميعاد": "Deadline",
  "حفظ الهدف": "Save goal",
  "اكتب اسم الحاجة الأول": "Enter a name first",
  "اتحفظ": "Saved",
  "المسار": "Track",
  "مفيش حاجة محفوظة هنا لسه.": "Nothing saved here yet.",
  "الاسم": "Name",
  "كورس، ملف PDF، لينك": "Course, PDF, or link",
  "لينك (اختياري)": "Link (optional)",
  "ملاحظة (اختياري)": "Note (optional)",
  "ليه محفوظ": "Why it's saved",
  "ضيف للمكتبة": "Add to library",
  "نقط النهاردة": "Today's points",
  "${} نقط · خطة اليوم ${}": "{0} points · Today's plan {1}",
  "${} من ${} نقط": "{0} of {1} points",
  "لسه": "Not yet",
  "البيت": "Home",
  "الجامع": "Mosque",
  "الفجر": "Fajr",
  "ركعتان قبل": "2 before",
  "السنة:": "Sunnah:",
  "الظهر": "Dhuhr",
  "أربع قبل": "4 before",
  "ركعتان بعد": "2 after",
  "العصر": "Asr",
  "المغرب": "Maghrib",
  "العشاء": "Isha",
  "مواقيت النهاردة": "Today's prayer times",
  "طنطا ·": "Tanta ·",
  "من 5": "of 5",
  "الجاية": "Next",
  "نقط": "pts",
  "الوتر": "Witr",
  "بعد العشاء": "After Isha",
  "صلّيتها": "Prayed",
  "في الجامع: النهاردة": "At the mosque: Today",
  "· الأسبوع": "· This week",
  "صفحة": "Page",
  "سورة ${}": "Surah {0}",
  "صفحة ${} من ${}": "Page {0} of {1}",
  "باقي ${} يوم · ${} نقط": "{0} days left · {1} points",
  "نهاية صفحة ${}": "End of page {0}",
  "خلصت الورد النهاردة": "Today's reading complete",
  "خلصت الورد": "Mark reading complete",
  "تعديل الورد": "Edit reading plan",
  "صفحات في اليوم": "Pages per day",
  "ابدأ من صفحة": "Start at page",
  "اكتب حاجة الأول": "Write something first",
  "يوميات النهاردة": "Today's journal",
  "متحفظ · تعديله النهاردة بس": "Saved · Editable today only",
  "اكتب اللي تحبه، كام سطر": "Write a few lines about anything",
  "إيه اللي حصل النهاردة؟ إيه اللي اتعلمته، وإيه اللي وقف قدامك": "What happened today? What did you learn? What got in your way?",
  "احفظ": "Save",
  "${} حرف": "{0} characters",
  "اقفل السجل": "Close log",
  "آخر ${} يوم": "Last {0} days",
  "درس إكسل": "Excel lesson",
  "درسان إكسل": "Excel lessons",
  "يوم نشاط": "Active day",
  "يومان نشاط": "Active days",
  "أيام نشاط": "Active days",
  "صلاة في الجامع": "Prayer at the mosque",
  "صلاتان في الجامع": "Prayers at the mosque",
  "صلوات في الجامع": "Prayers at the mosque",
  "جلسة جيم": "Gym session",
  "جلستان جيم": "Gym sessions",
  "دقيقة مذاكرة": "Study minute",
  "دقيقتان مذاكرة": "Study minutes",
  "دقائق مذاكرة": "Study minutes",
  "نقطة": "point",
  "نقطتان": "points",
  "نقاط": "points",
  "آخر سبعة أيام": "Past 7 days",
  "مقدرتش أعمل الصورة على المتصفح ده": "Couldn't make the image in this browser",
  "صورة الأسبوع": "Weekly snapshot",
  "الأرقام من سجلك لآخر سبعة أيام، والصورة بتتعمل على تليفونك مش على سيرفر.": "The numbers come from the past seven days. The image is made on your phone.",
  "بستعد...": "Preparing…",
  "اعملها تاني": "Make it again",
  "اعمل الصورة": "Create image",
  "نزّل الصورة": "Download image",
  "سورة الكهف": "Surah Al-Kahf",
  "قرأتها · ${} نقط": "Read · {0} points",
  "${} نقط · الجمعة": "{0} points · Friday",
  "قرأتها": "Read it",
  "اقفل السورة": "Close surah",
  "اقرأ السورة": "Read surah",
  "اتصل بأهلك": "Call family",
  "مرة في الأسبوع · الجمعة · ${} نقط": "Once a week · Friday · {0} points",
  "فوق": "Move up",
  "تحت": "Move down",
  "مفيش حاجة في الطابور هنا. ضيف اللي بعده.": "Nothing in the queue yet. Add what's next.",
  "اللي بعده في المسار ده": "Next in this track",
  "الامتحان محتاج ٤ دروس عليها أسئلة من اللي خلصتهم في آخر أسبوع. عندك ${}، والأسئلة لسه بتتكتب لبقية الدروس.": "The exam needs 4 lessons with questions from the lessons you finished in the past week. You have {0}; questions for the other lessons are still being written.",
  "نتيجتك: ${} من ${}": "Your score: {0} of {1}",
  "امتحان الأسبوع · ${} سؤال": "Weekly exam · {0} questions",
  "${} نقطة لو عديت": "{0} points for passing",
  "عدّيت الأسبوع ده.": "You passed this week.",
  "لسه محتاج ٧ صح من ١٠. جرّب تاني.": "You need 7 out of 10 correct. Try again.",
  "سلّم الامتحان": "Submit exam",
  "أذكاري": "My Adhkar",
  "أهلاً": "Welcome",
  "الوضع الداكن": "Dark mode",
  "الوضع الفاتح": "Light mode",
  "الرئيسية": "Home",
  "نقط اليوم، يومياتك، وسلسلتك": "Today's points, journal, and streak",
  "مساراتي": "My tracks",
  "إكسل وإنجليزي وجيم، وهدف الشهر": "Excel, English, Gym, and your monthly goal",
  "Marketing و University و Data Analysis و Programming و English": "Marketing, University, Data Analysis, Programming, and English",
  "نقطي": "My points",
  "إجمالي النقط، وأيام ورا بعض": "Total points and consecutive days",
  "الفروض والسنن، الأذكار، وورد القرآن": "Obligatory prayers, Sunnah prayers, Adhkar, and Quran reading",
  "تمرين النهاردة وسجل التمارين": "Today's workout and workout log",
  "${} أقسام": "{0} sections",
  "كل حاجة في مكان واحد. دوس على القسم اللي عايزه.": "Everything in one place. Choose a section to open it.",
  "كورسات وشغل التسويق، خطوة خطوة.": "Marketing courses and work, step by step.",
  "موادك ومحاضراتك وتسكات الجامعة.": "Your university subjects, lectures, and assignments.",
  "Excel 67 حلقة، وكويز على كل جزء.": "67 Excel lessons, with a quiz for each topic.",
  "الكورسات والتمارين، وكورس JavaScript كامل.": "Courses, exercises, and the full JavaScript course.",
  "5 جمل + فويس نوت كل يوم.": "5 sentences and a voice note every day.",
  "كل قسم في كارت. دوس على اللي عايزه.": "Choose a card to open its section.",
  "أقسام الموقع": "Site sections",
  "أقسام النهاردة": "Today's sections",
  "نقط النهاردة، يومياتك، وسلسلتك. كل قسم من فوق في صفحته.": "Today's points, journal, and streak. Use the links above to switch sections.",
  "${} من ${} نقطة": "{0} of {1} points",
  "مهام اليوم": "Today's tasks",
  "الإجمالي:": "Total:",
  "نقطة، محسوب من اللي علّمته. النقط بتزيد لما تعلّم وبتنقص لو شلت العلامة.": "points, based on what's checked. Checking adds points; unchecking removes them.",
  "افتح الأذكار": "Open Adhkar",
  "اقفل": "Close",
  "اقرأ الباقي": "Read more",
  "ابدأ من الأول": "Start over",
  "اقفل الأذكار": "Close Adhkar",
  "5 فروض + السنن · الأذكار · الورد": "5 obligatory prayers + Sunnah · Adhkar · Quran reading",
  "الفروض والسنن، الأذكار، وورد القرآن.": "Obligatory prayers, Sunnah prayers, Adhkar, and Quran reading.",
  "الصلوات": "Prayers",
  "5 فروض + السنن": "5 obligatory prayers + Sunnah",
  "الأذكار": "Adhkar",
  "${} نقط لكل واحد": "{0} points each",
  "أذكار الصباح": "Morning Adhkar",
  "من بعد الفجر لحد طلوع الشمس": "From Fajr to sunrise",
  "أذكار المساء": "Evening Adhkar",
  "من بعد العصر لحد غروب الشمس": "From Asr to sunset",
  "ورد القرآن": "Daily Quran reading",
  "${} صفحة في اليوم": "{0} pages per day",
  "الجمعة": "Friday",
  "أقسام المذاكرة": "Study sections",
  "اكتب اسم المادة الأول": "Enter the subject name first",
  "اتضافت": "Added",
  "لسه مفيش حاجة هنا": "Nothing here yet",
  "ضيف أول مادة أو محاضرة أو تسك من الجامعة، وهتلاقيها هنا، وتعلّم عليها لما تخلصها.": "Add a subject, lecture, or assignment and check it off when you're done.",
  "اسم المادة أو المحاضرة": "Subject or lecture name",
  "مواد الجامعة": "University subjects",
  "ضيف مادة أو محاضرة": "Add a subject or lecture",
  "اكتب الاسم الأول": "Enter the name first",
  "${} من ${} جمل": "{0} of {1} sentences",
  "5 جمل + فويس نوت": "5 sentences and a voice note",
  "خمس جمل كل يوم، والفويس نوت بتاعك.": "Five sentences a day, plus your voice note.",
  "الجمل والصوت": "Sentences and audio",
  "5 جمل + فويس نوت كل يوم": "5 sentences and a voice note every day",
  "لسه مفيش جمل مسجلة النهاردة": "No sentences logged today yet",
  "اليوم الأول: ظهر وبايسبس": "Day 1: Back and biceps",
  "2 بلاطة": "2 plates",
  "9 بلاطات": "9 plates",
  "35 كجم": "35 kg",
  "40 كجم": "40 kg",
  "5 بلاطات": "5 plates",
  "25 كجم": "25 kg",
  "اليوم التاني: صدر ودراعات": "Day 2: Chest and arms",
  "20 كجم": "20 kg",
  "4 بلاطات": "4 plates",
  "8 بلاطات": "8 plates",
  "10 كجم": "10 kg",
  "10 بلاطات": "10 plates",
  "اليوم التالت: رجل": "Day 3: Legs",
  "7 بلاطات": "7 plates",
  "60 كجم": "60 kg",
  "مفيش سجل": "No record",
  "30 كجم": "30 kg",
  "اليوم الرابع: علوي": "Day 4: Upper body",
  "11 بلاطة": "11 plates",
  "اليوم الخامس: رجل كامل": "Day 5: Full lower body",
  "تسخين": "Warm-up",
  "شغل": "Working sets",
  "راحة": "Rest",
  "د": "min",
  "آخر وزن": "Last weight",
  "آخر وزن ${}": "Last weight for {0}",
  "يوم تمرين": "Workout day",
  "يوم راحة": "Rest day",
  "تمرين النهاردة وسجل التمارين.": "Today's workout and workout log.",
  "تمرين النهاردة": "Today's workout",
  "سجّل التمارين بالأرقام": "Log your workout numbers",
  "عدّ التمرين لما تخلصه": "Check off your workout when done",
  "النهاردة يوم راحة، مفيش تمرين في الخطة.": "Today is a rest day. No workout is scheduled.",
  "جدول التمرين": "Workout plan",
  "${} أيام · ${} تمرين": "{0} days · {1} exercises",
  "الجدول كامل · 5 أيام": "Full plan · 5 days",
  "جدول التمرين الكامل": "Full workout plan",
  "سيب في التانك تكرار واحد أو صفر (": "Leave one or zero reps in reserve (",
  ")، والإيقاع ثانية لثانية.": "), with a one-second tempo each way.",
  "أماكن المسار": "Track topics",
  "5 أماكن": "5 topics",
  "خمس أماكن، وكل مكان له كورساته لوحده.": "Five topics, each with its own courses.",
  "المسار كله · 5 أماكن": "Full track · 5 topics",
  "المسار متقسّم خمس أماكن، وكل مكان له كورساته لوحده:": "The track is split into five topics, each with its own courses:",
  "ثم": "then",
  "(اختياري) ثم": "(optional), then",
  "Excel هو اللي فيه كورس ومحتوى دلوقتي. الباقي جاهز يستقبل الكورسات اللي هتتحدد، وكل مكان هيفضل لوحده.": "Excel is the only topic with a course right now. The other topics are ready for courses you choose later.",
  "1 · فيه كورس كامل": "1 · Full course available",
  "الحلقات والمدة من صفحة الكورس على": "Lessons and durations are listed on",
  "، والترتيب زي بلاي ليست يوتيوب.": ", in the same order as the YouTube playlist.",
  "افتح البلاي ليست": "Open playlist",
  "4 دروس في اليوم تخلص الكورس في 17 يوم. دوس \"خلصت\" على الدرس اللي خلصته.": "At four lessons a day, you'll finish in 17 days. Mark lessons as done as you go.",
  "PDF الدروس: ${} من ${} متسجلين، والباقي لسه ناقص.": "Lesson PDFs: {0} of {1} added. The rest aren't available yet.",
  "${} من ${} · ${} دقيقة · PDF ${} من ${}": "{0} of {1} · {2} min · PDFs {3} of {4}",
  "2 · لسه ما بدأتش": "2 · Not started",
  "مكان كورسات Power BI": "Power BI courses",
  "الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.": "The courses you choose will go here. You can track each one separately.",
  "3 · اختياري": "3 · Optional",
  "مكان كورسات Tableau · اختياري": "Tableau courses · Optional",
  "مش شرط تكملة المسار، بيتفتح لو احتاجه شغل بعينه.": "You can skip this topic unless a project calls for it.",
  "4 · لسه ما بدأتش": "4 · Not started",
  "مكان كورسات SQL": "SQL courses",
  "5 · لسه ما بدأتش": "5 · Not started",
  "مكان كورسات Python": "Python courses",
  "3 مسارات": "3 tracks",
  "فين واصل في كل مسار، وإيه اللي بعده.": "See where you are in each track and what's next.",
  "من فوق لتحت": "In order",
  "الجاي: الحلقة ${} — ${}": "Next: lesson {0} ({1})",
  "الجاي: الحلقة ${}": "Next: lesson {0}",
  "${} يوم": "{0} days",
  "عادة يومية": "Daily habit",
  "آخر يوم: ${}": "Last day: {0}",
  "الجاي: 5 جمل النهاردة": "Next: 5 sentences today",
  "جلسة واحدة": "1 session",
  "آخر جلسة: ${}": "Last session: {0}",
  "الجاي: نفس تمرين 21 نوفمبر، بوزن أعلى": "Next: repeat the November 21 workout with more weight",
  "هدف لكل مسار": "One goal per track",
  "هدف الشهر": "Monthly goal",
  "سجل التمرين": "Workout log",
  "اللي بعده إيه، بالترتيب": "What's next, in order",
  "طابور الكورسات": "Course queue",
  "من دروس آخر أسبوع": "From lessons completed in the past week",
  "امتحان أسبوعي": "Weekly exam",
  "لينكات وملفات كل مسار": "Links and files for each track",
  "المكتبة": "Library",
  "من ${}": "of {0}",
  "دروس خلصت": "Lessons completed",
  "أيام نشطة": "Active days",
  "إجمالي النقط": "Total points",
  "الكورس كامل بالترتيب، من الحلقة 1 لـ": "The complete course in order, from lesson 1 to",
  "${} حلقة · ${} ساعة تقريبًا. كل حلقة لها لينك، والمربع اللي جنبها بيتحفظ في المتصفح.": "{0} lessons · About {1} hours. Each lesson has a link and a checkbox saved in this browser.",
  "من الحلقة 1 لـ ${}": "Lessons 1 to {0}",
  "البرمجة: الكورسات والتمارين، وكورس الجافاسكريبت كامل.": "Programming: courses, exercises, and the full JavaScript course.",
  "كورسات وتمارين": "Courses and exercises",
  "ضيف كورس أو تمرين": "Add a course or exercise",
  "ضيف أول كورس أو تمرين برمجة، وتعلّم عليه لما تخلصه.": "Add your first programming course or exercise, then mark it when you're done.",
  "${} نقطة": "{0} points",
  "${} نقطة في 14 يوم": "{0} points in 14 days",
  "آخر أسبوعين": "Past two weeks",
  "لسه مفيش نقط مسجلة في آخر أسبوعين. أول ما تعلّم حاجة، عمود اليوم هيتحط هنا.": "No points logged in the past two weeks. Once you check something off, today's bar will appear here.",
  "كل عمود يوم من آخر أسبوعين، وطوله نقط اليوم نفسه، محسوبة من اللي علّمته.": "Each bar shows the points earned that day from the things you checked off.",
  "إجمالي النقط، وأيام ورا بعض.": "Total points and consecutive days.",
  "أيام ورا بعض": "Consecutive days",
  "نقط النهاردة:": "Today's points:",
  "النقط محسوبة من العلامات نفسها: بتزيد لما تعلّم وبتنقص لو شلت العلامة. جدول القيم في كود الصفحة.": "Points are based on the items you mark done. Unchecking an item removes its points.",
  "ضيف كورس أو موضوع": "Add a course or topic",
  "ضيف أول كورس أو موضوع في التسويق، وتعلّم عليه لما تخلصه.": "Add your first marketing course or topic, then mark it when you're done.",
  "الصفحة بتحفظ عملك لوحدها. اتراجعت في 10 ديسمبر 2026.": "The page saves your work automatically. Last reviewed December 10, 2026."
};
function initialLanguage(): Language {
    try { return localStorage.getItem(LANGUAGE_KEY) === 'en' ? 'en' : 'ar'; } catch { return 'ar'; }
}
function ui(language: Language, phrase: string, ...values: unknown[]): string {
    if (language === 'en') {
        const key = phrase.trim();
        if (Object.prototype.hasOwnProperty.call(ENGLISH_UI, key)) {
            const translated = ENGLISH_UI[key].replace(/\{(\d+)\}/g, (_match, index) => String(values[Number(index)] ?? ''));
            return phrase.slice(0, phrase.length - phrase.trimStart().length) + translated + phrase.slice(phrase.trimEnd().length);
        }
    }
    let index = 0;
    return phrase.replace(/\$\{\}/g, () => String(values[index++] ?? ''));
}
// The number and duration are course metadata. Translate only the labels.
function lessonDetail(detail: string, language: Language): string {
    if (language === 'ar') return detail;
    const match = detail.match(/^الحلقة (\d+) · (.+)$/);
    return match ? `Lesson ${match[1]} · ${match[2].replace(/ دقيقة$/, ' min')}` : detail;
}
function useTranslator() {
    const { language } = React.useContext(LanguageContext);
    return React.useCallback((phrase: string, ...values: unknown[]) => ui(language, phrase, ...values), [language]);
}


/* The vendored drawing and animation libraries load as plain files next to this
   one; their licences sit beside them in src/vendor. */
const VivusCtor: any = typeof window !== 'undefined' ? (window as any).Vivus : null;
const lottiePlayer: any = typeof window !== 'undefined' ? (window as any).lottie : null;

type LiveItem = {
    id: string;
    title?: string;
    detail?: string;
    note?: string;
    done?: boolean;
    badge?: string;
    url?: string;
    start?: string;
    end?: string;
    pdf?: string;
    opts?: string[];
    answer?: number;
};

type Edits = {
    add: (props: Record<string, unknown>, after?: string) => string;
    update: (id: string, props: Record<string, unknown>) => void;
    remove: (id: string) => void;
};

type KitApi = {
    useLiveItems?: (collection: string) => LiveItem[];
    useFileContext?: () => { ready: boolean; isOwnerUser: boolean };
    liveListEdits?: (collection: string) => Edits;
};

const api = kit as unknown as KitApi;

function useItems(collection: string): LiveItem[] {
    const items = api.useLiveItems ? api.useLiveItems(collection) : null;
    return Array.isArray(items) ? items : [];
}

function edits(collection: string): Edits | null {
    return api.liveListEdits ? api.liveListEdits(collection) : null;
}

/* ---------- dates ---------- */

const pad = (n: number) => String(n).padStart(2, '0');

function dayKey(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function stamp(date: Date): string {
    return `${dayKey(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function isDay(value?: string): boolean {
    return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value.slice(0, 10));
}

function dayOf(value?: string): Date | null {
    if (!isDay(value)) return null;
    const [y, m, d] = (value as string).slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
}

function shift(date: Date, days: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

const DAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
const TIME_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
const TODAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
const EN_DAY_LABEL = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });
const EN_TIME_LABEL = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit' });
const EN_TODAY_LABEL = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function dayLabel(key: string, language: Language = 'ar'): string {
    const format = language === 'en' ? EN_DAY_LABEL : DAY_LABEL;
    const day = dayOf(key);
    return day ? format.format(day) : '';
}

function stampLabel(value?: string, language: Language = 'ar'): string {
    const format = language === 'en' ? EN_DAY_LABEL : DAY_LABEL;
    const clock = language === 'en' ? EN_TIME_LABEL : TIME_LABEL;
    const t = (phrase: string, ...args: unknown[]) => ui(language, phrase, ...args);
    const day = dayOf(value);
    if (!day) return '';
    const time = (value as string).slice(11, 16);
    if (!/^\d{2}:\d{2}$/.test(time)) return format.format(day);
    const [h, m] = time.split(':').map(Number);
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
    return t("${}، ${}", format.format(day), clock.format(at));
}

function firstNumber(text?: string): number {
    if (!text) return 0;
    const latin = text.replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
    const match = latin.match(/\d+/);
    return match ? Number(match[0]) : 0;
}

/* ---------- course map ---------- */

type Chapter = { id: string; name: string; count: number; minutes: number };

const CHAPTERS: Chapter[] = [
    { id: 'ex-basics', name: 'الأساسيات', count: 3, minutes: 33 },
    { id: 'ex-lookup', name: 'المعادلات الشرطية والبحث', count: 7, minutes: 70 },
    { id: 'ex-data', name: 'التنقية وترتيب البيانات', count: 7, minutes: 62 },
    { id: 'ex-pivot', name: 'الجداول الديناميكية', count: 4, minutes: 63 },
    { id: 'ex-charts', name: 'الرسوم والتنسيق', count: 10, minutes: 81 },
    { id: 'ex-dates', name: 'التواريخ والنصوص', count: 5, minutes: 44 },
    { id: 'ex-formulas', name: 'معادلات متقدمة والتحليل', count: 11, minutes: 117 },
    { id: 'ex-reports', name: 'التقارير والمشاريع', count: 4, minutes: 82 },
    { id: 'ex-tools', name: 'أدوات الجداول', count: 5, minutes: 43 },
    { id: 'ex-hacks', name: 'حيل واختصارات', count: 10, minutes: 95 },
    { id: 'ex-macros', name: 'الماكرو', count: 1, minutes: 10 },
];

const EXCEL_LESSONS = 67;
const LESSON_IDS = Array.from({ length: EXCEL_LESSONS }, (_, index) => `l${String(index + 1).padStart(2, '0')}`);

function countDone(items: LiveItem[]): number {
    return items.filter((item) => item.done === true).length;
}

function firstOpen(items: LiveItem[]): LiveItem | undefined {
    return items.find((item) => item.done !== true);
}

function useExcel() {
    const groups = CHAPTERS.map((chapter) => useItems(chapter.id));
    const items = groups.flat();
    const ordered = React.useMemo(
        () => [...items].sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1))),
        [items],
    );
    const byId = new Map(items.map((item) => [item.id, item]));
    const nextId = LESSON_IDS.find((id) => byId.get(id)?.done !== true) ?? LESSON_IDS[0];
    const next = byId.get(nextId);
    return {
        groups,
        items,
        ordered,
        done: countDone(items),
        total: items.length || EXCEL_LESSONS,
        nextNumber: Number(nextId.slice(1)),
        nextTitle: next?.title ?? '',
    };
}

/* ---------- streak ---------- */

function useActiveDays(lessons: LiveItem[], gym: LiveItem[], english: LiveItem[], plan: LiveItem[] = [], prayerlog: LiveItem[] = []): Set<string> {
    const days = new Set<string>();
    prayerlog.forEach((item) => {
        if (!isDay(item.badge)) return;
        const key = (item.badge as string).slice(0, 10);
        const prayed = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].some((name) => String(item[name] ?? '') !== '');
        if (prayed) days.add(key);
    });
    plan.forEach((item) => {
        if (item.done === true && isDay(item.detail)) days.add((item.detail as string).slice(0, 10));
    });
    lessons.forEach((item) => {
        if (item.done === true && isDay(item.badge)) days.add((item.badge as string).slice(0, 10));
    });
    gym.forEach((item) => {
        if (isDay(item.badge)) days.add((item.badge as string).slice(0, 10));
    });
    english.forEach((item) => {
        if (!isDay(item.detail)) return;
        const key = (item.detail as string).slice(0, 10);
        if (item.badge === 'voice' || item.badge === 'mistake') days.add(key);
        else if (item.done === true) days.add(key);
    });
    return days;
}

function streakOf(days: Set<string>) {
    const sorted = [...days].sort();
    let longest = 0;
    let run = 0;
    let previous: string | null = null;
    sorted.forEach((key) => {
        const day = dayOf(key);
        if (!day) return;
        run = previous && dayKey(shift(dayOf(previous) as Date, 1)) === key ? run + 1 : 1;
        longest = Math.max(longest, run);
        previous = key;
    });
    const today = new Date();
    const todayKey = dayKey(today);
    let cursor = days.has(todayKey) ? todayKey : dayKey(shift(today, -1));
    let current = 0;
    while (days.has(cursor)) {
        current += 1;
        const day = dayOf(cursor) as Date;
        cursor = dayKey(shift(day, -1));
    }
    return { current, longest, activeToday: days.has(todayKey) };
}

function weekStartOf(date: Date): Date {
    const back = (date.getDay() + 1) % 7;
    return shift(date, -back);
}

/* ---------- activity map, sessions, plan ---------- */

const TRACKS: { key: string; name: string }[] = [
    { key: 'excel', name: 'إكسل' },
    { key: 'english', name: 'إنجليزي' },
    { key: 'gym', name: 'جيم' },
];

const MAX_SESSION_MINUTES = 180;

function minutesOf(value?: string): number {
    return firstNumber(value);
}

function useActivityScores(lessons: LiveItem[], gym: LiveItem[], english: LiveItem[], plan: LiveItem[], sessions: LiveItem[], prayerlog: LiveItem[] = [], wirdlog: LiveItem[] = []) {
    return React.useMemo(() => {
        const scores = new Map<string, number>();
        const bump = (key: string, amount: number) => scores.set(key, (scores.get(key) || 0) + amount);
        lessons.forEach((item) => {
            if (item.done === true && isDay(item.badge)) bump((item.badge as string).slice(0, 10), 1);
        });
        gym.forEach((item) => {
            if (isDay(item.badge)) bump((item.badge as string).slice(0, 10), 2);
        });
        english.forEach((item) => {
            if (!isDay(item.detail)) return;
            const key = (item.detail as string).slice(0, 10);
            if (item.badge === 'voice' || item.badge === 'mistake') bump(key, 1);
            else if (item.done === true) bump(key, 1);
        });
        plan.forEach((item) => {
            if (item.done === true && isDay(item.detail)) bump((item.detail as string).slice(0, 10), 1);
        });
        sessions.forEach((item) => {
            const minutes = minutesOf(item.detail);
            if (isDay(item.badge) && minutes > 0) bump((item.badge as string).slice(0, 10), Math.max(1, Math.round(minutes / 30)));
        });
        prayerlog.forEach((item) => {
            if (isDay(item.badge) && prayerPoints(item) > 0) bump((item.badge as string).slice(0, 10), 1);
        });
        wirdlog.forEach((item) => {
            if (isDay(item.badge)) bump((item.badge as string).slice(0, 10), 1);
        });
        return scores;
    }, [lessons, gym, english, plan, sessions, prayerlog, wirdlog]);
}

function levelOf(score: number): number {
    if (score <= 0) return 0;
    if (score <= 2) return 1;
    if (score <= 4) return 2;
    if (score <= 7) return 3;
    return 4;
}

function useYearCells(scores: Map<string, number>) {
    return React.useMemo(() => {
        const now = new Date();
        const today = dayKey(now);
        const cells: { key: string; level: number; future: boolean }[] = [];
        let day = new Date(now.getFullYear(), 0, 1);
        const end = new Date(now.getFullYear(), 11, 31);
        while (day <= end) {
            const key = dayKey(day);
            cells.push({ key, level: levelOf(scores.get(key) || 0), future: key > today });
            day = shift(day, 1);
        }
        return cells;
    }, [scores]);
}

function useSessionStats(sessions: LiveItem[]) {
    return React.useMemo(() => {
        const today = dayKey(new Date());
        const start = weekStartOf(new Date());
        const now = new Date();
        const todayByTrack = new Map<string, number>();
        const weekByTrack = new Map<string, number>();
        sessions.forEach((item) => {
            const minutes = minutesOf(item.detail);
            if (!isDay(item.badge) || minutes <= 0) return;
            const key = (item.badge as string).slice(0, 10);
            const track = item.title || '';
            if (key === today) todayByTrack.set(track, (todayByTrack.get(track) || 0) + minutes);
            const date = dayOf(key);
            if (date && date >= start && date <= now) weekByTrack.set(track, (weekByTrack.get(track) || 0) + minutes);
        });
        return { todayByTrack, weekByTrack };
    }, [sessions]);
}

function runningSession(sessions: LiveItem[], track: string) {
    return sessions.find((item) => item.title === track && !!item.start && minutesOf(item.detail) === 0);
}

function elapsedMinutes(startIso?: string): number {
    if (!startIso) return 0;
    const started = new Date(startIso).getTime();
    if (!Number.isFinite(started)) return 0;
    return Math.max(0, Math.floor((Date.now() - started) / 60000));
}

/* He trains weekly; with no history yet, his day one was a Friday and the plan was to repeat it. */
function isTrainingDay(gym: LiveItem[], date: Date): boolean {
    const counts = new Map<number, number>();
    gym.forEach((item) => {
        const day = dayOf(item.badge);
        if (day) counts.set(day.getDay(), (counts.get(day.getDay()) || 0) + 1);
    });
    if (counts.size === 0) return date.getDay() === 5;
    let best = -1;
    let bestCount = 0;
    counts.forEach((count, weekday) => {
        if (count > bestCount) { best = weekday; bestCount = count; }
    });
    return date.getDay() === best;
}

/* ---------- motion ---------- */

const calmMotion = () => typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The number the page shows while a total changes: it counts to the real value
   and stops there, so what is on screen is always the recorded number. */
function useCountUp(target: number, ms = 400): number {
    const [shown, setShown] = React.useState(target);
    const shownRef = React.useRef(target);
    React.useEffect(() => {
        const put = (value: number) => {
            shownRef.current = value;
            setShown(value);
        };
        const from = shownRef.current;
        if (calmMotion() || from === target || ms <= 0) {
            put(target);
            return;
        }
        let frame = 0;
        const began = Date.now();
        const step = () => {
            const part = Math.min(1, (Date.now() - began) / ms);
            if (part >= 1) {
                put(target);
                return;
            }
            const eased = 1 - Math.pow(1 - part, 3);
            put(Math.round(from + (target - from) * eased));
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [target, ms]);
    return shown;
}

/* Each character carries its own key, so only the digits that change are redrawn
   and only they play the little roll. */
function Ticker({ text }: { text: string }) {
    return <>{[...text].map((letter, index) => <span className="rm-digit" key={`${index}-${letter}`}>{letter}</span>)}</>;
}

/* Isometric line figures from hairline (MIT), vendored into the page: they draw
   themselves into this element and loop while nobody is pointing at them. */
type FigureName = 'stack' | 'slow' | 'rebuild' | 'sieve' | 'rail' | 'branches';
const FIGURES: Record<FigureName, (el: HTMLElement, options?: { play?: boolean; intensity?: number; theme?: 'auto' | 'light' | 'dark' }) => { destroy: () => void }> = {
    stack: hairlineStack,
    slow: hairlineSlow,
    rebuild: hairlineRebuild,
    sieve: hairlineSieve,
    rail: hairlineRail,
    branches: hairlineBranches
};

function Figure({ name, className }: { name: FigureName; className?: string }) {
    const host = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        const drawn = FIGURES[name](element, { play: true, intensity: 0.5, theme: 'light' });
        /* Vivus (MIT) traces the figure's own lines once, so it arrives drawn
           instead of appearing. The dashes it leaves are cleared the moment it
           lands, or the figure's own morphing would look cut off. */
        let tracer: { destroy?: () => void } | null = null;
        const svg = element.querySelector('svg');
        if (svg && VivusCtor && !calmMotion()) {
            try {
                tracer = new VivusCtor(svg, {
                    type: 'delayed',
                    duration: 90,
                    start: 'autoplay',
                    animTimingFunction: VivusCtor.EASE_OUT,
                    pathTimingFunction: VivusCtor.EASE_OUT
                }, () => {
                    svg.querySelectorAll('path, ellipse, circle, line, polygon').forEach((shape) => {
                        const node = shape as SVGElement;
                        node.style.strokeDasharray = '';
                        node.style.strokeDashoffset = '';
                        node.style.fillOpacity = '';
                    });
                });
            } catch (error) {
                tracer = null;
            }
        }
        return () => {
            try { tracer?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            drawn.destroy();
        };
    }, [name]);
    return <div className={className ? `rm-figure ${className}` : 'rm-figure'} ref={host} aria-hidden="true" />;
}

/* The one figure that is not a hairline drawing: a calm loop built as a Lottie
   asset in the same ink, played by the MIT lottie-web light runtime. */
function LoopMark({ className }: { className?: string }) {
    const host = React.useRef<HTMLSpanElement | null>(null);
    React.useEffect(() => {
        const element = host.current;
        if (!element || !lottiePlayer) return;
        let animation: any = null;
        try {
            animation = lottiePlayer.loadAnimation({
                container: element,
                renderer: 'svg',
                loop: true,
                autoplay: !calmMotion(),
                animationData: PULSE
            });
            if (calmMotion()) {
                animation.addEventListener('DOMLoaded', () => animation.goToAndStop(0, true));
            }
        } catch (error) {
            animation = null;
        }
        return () => {
            try { animation?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, []);

    return <span className={className ? `rm-figure rm-loop ${className}` : 'rm-figure rm-loop'} ref={host} aria-hidden="true" />;
}

/* Section marks: Phosphor duotone icons (MIT), one accent colour each, so a
   page's header shows the thing the page is about. Decorative only. */
function SectionMark({ name, color, className }: { name: SectionIconName; color: string; className?: string }) {
    const icon = SECTION_ICONS[name];
    if (!icon) return null;
    return <span className={className ? `rm-figure rm-sect ${className}` : 'rm-figure rm-sect'} style={{ color }} aria-hidden="true">
        <svg viewBox={icon.viewBox} fill="currentColor" focusable="false" dangerouslySetInnerHTML={{ __html: icon.body }} />
    </span>;
}

/* One wrapper per page: it mounts fresh on every move, which is what lets the
   page slide in and the cards follow it one after another. */
function Page({ children, className }: { children: React.ReactNode; className?: string }) {
    return <div className={className ? `rm-page ${className}` : 'rm-page'}>{children}</div>;
}

/* ---------- shared bits ---------- */

function TrackBar({ value }: { value: number }) {
    const width = Math.max(0, Math.min(100, Math.round(value * 100)));
    return <div className="rm-bar" aria-hidden="true"><span style={{ width: `${width}%` }} /></div>;
}

function Track({ name, value, note, share, main, extra }: { name: string; value: string; note: string; share?: number; main?: boolean; extra?: React.ReactNode }) {
    return <div className={main ? 'rm-track is-main' : 'rm-track'}>
        <div className="rm-track-head">
            <span className="rm-track-name">{name}</span>
            <span className="rm-track-value">{value}</span>
        </div>
        {typeof share === 'number' ? <TrackBar value={share} /> : null}
        <p className="rm-track-note">{note}</p>
        {extra}
    </div>;
}

/* One tappable control per row: records the moment, or takes it back. */
function PdfSlot({ item }: { item: LiveItem }) {
    const t = useTranslator();
    const href = item.pdf || item.url || '';
    const has = /^https?:\/\//.test(href);
    if (has) {
        return <a className="rm-pdfslot is-set" href={href} target="_blank" rel="noreferrer"><bdi>PDF</bdi><span>{t("الدرس")}</span></a>;
    }
    return <span className="rm-pdfslot is-empty"><bdi>PDF</bdi><span>{t("الدرس")}</span><span className="rm-pdf-state">{t("لسه ناقص")}</span></span>;
}

function DoneRow({ collection, item, owner, openLabel = 'خلصت', doneLabel = 'تم', hideDetail = false, points, pdfSlot = false, children }: { collection: string; item: LiveItem; owner: boolean; openLabel?: string; doneLabel?: string; hideDetail?: boolean; points?: number; pdfSlot?: boolean; children?: React.ReactNode }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const done = item.done === true;
    const toggle = () => {
        const target = edits(collection);
        if (!target) return;
        if (done) target.update(item.id, { done: false, badge: null });
        else target.update(item.id, { done: true, badge: stamp(new Date()) });
    };
    const pdf = item.url && /^https?:\/\//.test(item.url) ? item.url : '';
    const meta: string[] = [];
    if (!hideDetail && item.detail) meta.push(pdfSlot ? lessonDetail(item.detail, lang) : item.detail);
    if (typeof points === 'number' && points > 0) meta.push(t("${} نقط", points));
    if (done) {
        const when = stampLabel(item.badge, lang);
        if (when) meta.push(t("تم ${}", when));
    }
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <button
            type="button"
            className={done ? 'rm-chip is-done' : 'rm-chip'}
            onClick={toggle}
            disabled={!owner}
            aria-pressed={done}
            aria-label={`${item.title || ''} — ${done ? t("إلغاء") : t(openLabel)}`}
        >{t(done ? doneLabel : openLabel)}</button>
        <div className="rm-row-body">
            <span className="rm-title">{item.title}</span>
            <span className="rm-meta">
                {meta.join(' · ')}
                {pdf && !pdfSlot ? <>{meta.length ? ' · ' : ''}<a className="rm-pdf" href={pdf} target="_blank" rel="noreferrer">PDF</a></> : null}
            </span>
            {pdfSlot ? <PdfSlot item={item} /> : null}
            {children}
        </div>
    </div>;
}

/* Ticks on the JavaScript lessons. Each lesson has a finger-sized box, and
   each week has one too: the week box turns green on its own once every lesson
   in it is ticked, and tapping it marks (or clears) the whole week. Everything
   is kept in this browser, keyed by the lesson's own id and the week number, so
   it survives the list being grouped into weeks. */
const JS_TICK_KEY = 'rm-js-done';
const JS_WEEK_KEY = 'rm-js-week';
/* The day each JS lesson was ticked. Ticks made before this existed have no
   entry here: they stay ticked, and they add nothing to the streak. */
const JS_WHEN_KEY = 'rm-js-when';

function readStore(key: string): Record<string, boolean> {
    try {
        const raw = window.localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed as Record<string, boolean> : {};
    } catch {
        return {};
    }
}

function writeStore(key: string, value: Record<string, boolean>) {
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        /* private mode or a full store: the tick still shows for this visit */
    }
}

function TickBox({ done, label, onToggle }: { done: boolean; label: string; onToggle: () => void }) {
    return <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={label}
        onClick={onToggle}
        style={{
            order: 2,
            flex: 'none',
            display: 'grid',
            placeItems: 'center',
            width: 44,
            height: 44,
            padding: 0,
            borderRadius: 12,
            border: `1.5px solid ${done ? 'var(--rm-mint)' : 'var(--rm-mist)'}`,
            background: done ? 'var(--rm-mint)' : 'var(--rm-card)',
            color: done ? 'var(--rm-on-mint, var(--rm-ink))' : 'transparent',
            cursor: 'pointer',
            transition: 'background 160ms ease, border-color 160ms ease'
        }}
    >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
            <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>;
}

function LessonRow({ item, done, onToggle, children }: { item: LiveItem; done: boolean; onToggle: () => void; children?: React.ReactNode }) {
    const { language } = React.useContext(LanguageContext);
    const t = useTranslator();
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <TickBox done={done} label={`${item.title || ''} — ${done ? t("شيل العلامة") : t("علّم إن الحلقة خلصت")}`} onToggle={onToggle} />
        <div className="rm-row-body">
            <span className="rm-title">{item.title}</span>
            {item.detail ? <span className="rm-meta">{lessonDetail(item.detail, language)}</span> : null}
            {children}
        </div>
    </div>;
}

type JsWeek = { week: number; name: string; from: number; to: number; items: LiveItem[] };

/* Elzero's own split of the 188 lessons into 22 weeks: the week names and the
   lesson ranges are his, not ours. */
const JS_WEEKS: { week: number; name: string; from: number; to: number }[] = [
    { week: 1, name: 'الأسبوع الأول', from: 1, to: 9 },
    { week: 2, name: 'الأسبوع الثاني', from: 10, to: 17 },
    { week: 3, name: 'الأسبوع الثالث', from: 18, to: 22 },
    { week: 4, name: 'الأسبوع الرابع', from: 23, to: 30 },
    { week: 5, name: 'الأسبوع الخامس', from: 31, to: 39 },
    { week: 6, name: 'الأسبوع السادس', from: 40, to: 47 },
    { week: 7, name: 'الأسبوع السابع', from: 48, to: 56 },
    { week: 8, name: 'الأسبوع الثامن', from: 57, to: 63 },
    { week: 9, name: 'الأسبوع التاسع', from: 64, to: 70 },
    { week: 10, name: 'الأسبوع العاشر', from: 71, to: 78 },
    { week: 11, name: 'الأسبوع الحادي عشر', from: 79, to: 85 },
    { week: 12, name: 'الأسبوع الثاني عشر', from: 86, to: 93 },
    { week: 13, name: 'الأسبوع الثالث عشر', from: 94, to: 101 },
    { week: 14, name: 'الأسبوع الرابع عشر', from: 102, to: 110 },
    { week: 15, name: 'الأسبوع الخامس عشر', from: 111, to: 114 },
    { week: 16, name: 'الأسبوع السادس عشر', from: 115, to: 122 },
    { week: 17, name: 'الأسبوع السابع عشر', from: 123, to: 133 },
    { week: 18, name: 'الأسبوع الثامن عشر', from: 134, to: 146 },
    { week: 19, name: 'الأسبوع التاسع عشر', from: 147, to: 158 },
    { week: 20, name: 'الأسبوع العشرين', from: 159, to: 168 },
    { week: 21, name: 'الأسبوع الواحد والعشرين', from: 169, to: 178 },
    { week: 22, name: 'الأسبوع الثاني والعشرين', from: 179, to: 188 },
];

function jsWeeks(items: LiveItem[]): JsWeek[] {
    return JS_WEEKS.map((week) => ({ ...week, items: items.slice(week.from - 1, week.to) }));
}

function JsLessonList({ items }: { items: LiveItem[] }) {
    const t = useTranslator();
    const [ticks, setTicks] = React.useState<Record<string, boolean>>(() => {
        const saved = readStore(JS_TICK_KEY);
        const out: Record<string, boolean> = {};
        items.forEach((item) => { if (item.done === true || saved[item.id] === true) out[item.id] = true; });
        return out;
    });
    const [weeks, setWeeks] = React.useState<Record<string, boolean>>(() => readStore(JS_WEEK_KEY));
    const weekList = React.useMemo(() => jsWeeks(items), [items]);

    const [, setWhen] = React.useState<Record<string, string>>(() => readStore(JS_WHEN_KEY));

    const setTick = (id: string, on: boolean) => setTicks((current) => {
        const next = { ...current };
        if (on) next[id] = true;
        else delete next[id];
        writeStore(JS_TICK_KEY, next);
        return next;
    });
    const markWhen = (ids: string[], on: boolean) => setWhen((current) => {
        const next = { ...current };
        const today = dayKey(new Date());
        ids.forEach((id) => { if (on) next[id] = today; else delete next[id]; });
        writeStore(JS_WHEN_KEY, next);
        return next;
    });

    const setWeek = (week: JsWeek, on: boolean) => {
        setWeeks((current) => {
            const next = { ...current };
            if (on) next[String(week.week)] = true;
            else delete next[String(week.week)];
            writeStore(JS_WEEK_KEY, next);
            return next;
        });
        setTicks((current) => {
            const next = { ...current };
            week.items.forEach((item) => {
                if (on) next[item.id] = true;
                else delete next[item.id];
            });
            writeStore(JS_TICK_KEY, next);
            return next;
        });
    };

    const isGreen = (week: JsWeek) => week.items.length > 0
        && (weeks[String(week.week)] === true || week.items.every((item) => ticks[item.id] === true));

    const earnedWeeks = weekList.filter((week) => week.items.length > 0 && week.items.every((item) => ticks[item.id] === true));
    const xp = earnedWeeks.length * 100;
    const level = 1 + Math.floor(earnedWeeks.length / 3);
    return <>
        <div className="rm-js-rewards" style={{ border: '1px solid var(--rm-mist)', borderRadius: 16, background: 'var(--rm-paper)', padding: 14, marginBottom: 10, display: 'grid', gap: 8 }}>
            <strong>{t("إنجازات JavaScript")}</strong>
            <div aria-live="polite" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px' }}>
                <span>{t("المستوى ")}<bdi>{level}</bdi></span>
                <span><bdi>{xp} XP</bdi></span>
                <span>{t("${} شارات", earnedWeeks.length)}</span>
            </div>
            <small>{t("كل أسبوع كامل = 100 XP. مستوى جديد كل 3 أسابيع.")}</small>
        </div>
        <div style={{ border: '1px solid var(--rm-mist)', borderRadius: 16, background: 'var(--rm-card)', padding: 12, marginBottom: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {weekList.map((week) => {
                    const green = isGreen(week);
                    /* A ring around the square, filled by the share of that week's
                       lessons he has ticked. The square still means "done", the
                       ring means "how far in". */
                    const ticked = week.items.filter((item) => ticks[item.id] === true).length;
                    const pct = week.items.length ? ticked / week.items.length : 0;
                    const round = 2 * Math.PI * 21;
                    return <button
                        key={week.week}
                        type="button"
                        role="checkbox"
                        aria-checked={green}
                        title={t("الأسبوع ${} · من الحلقة ${} لـ ${}", week.week, week.from, week.to)}
                        aria-label={t("الأسبوع ${}، من الحلقة ${} لـ ${} — ${}%${}", week.week, week.from, week.to, Math.round(pct * 100), green ? t('، خلص') : '')}
                        onClick={() => { setWeek(week, !green); markWhen(week.items.map((item) => item.id), !green); }}
                        style={{
                            position: 'relative',
                            width: 48,
                            height: 48,
                            padding: 0,
                            border: 0,
                            background: 'transparent',
                            font: 'inherit',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <svg viewBox="0 0 48 48" width={48} height={48} aria-hidden="true" focusable="false" style={{ position: 'absolute', inset: 0 }}>
                            <circle cx={24} cy={24} r={21} fill={green ? 'var(--rm-mint)' : 'var(--rm-paper)'} stroke="var(--rm-mist)" strokeWidth={2} />
                            <circle
                                cx={24} cy={24} r={21}
                                fill="none"
                                stroke="var(--rm-mint-deep)"
                                strokeWidth={2.5}
                                strokeLinecap="round"
                                strokeDasharray={round}
                                strokeDashoffset={round * (1 - pct)}
                                transform="rotate(-90 24 24)"
                                style={{ transition: 'stroke-dashoffset 200ms ease' }}
                            />
                        </svg>
                        <span style={{ position: 'relative', fontSize: 15, fontWeight: 600, color: green ? 'var(--rm-on-mint, var(--rm-ink))' : 'var(--rm-slate)' }}>{week.week}</span>
                    </button>;
                })}
            </div>
        </div>
        {weekList.map((week) => {
            const ticked = week.items.filter((item) => ticks[item.id] === true).length;
            const green = isGreen(week);
            return <div key={week.week}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, padding: '18px 0 6px', borderTop: '1px solid var(--rm-mist)' }}>
                    <span style={{ fontSize: 16, fontWeight: 600 }}>{t(week.name)}</span>
                    <span style={{ fontSize: 13, color: 'var(--rm-slate)' }}>{t("الحلقات ")}<bdi dir="ltr">{`${week.from}-${week.to}`}</bdi></span>
                    <span style={{ marginInlineStart: 'auto', fontSize: 13, fontWeight: green ? 600 : 400, color: green ? 'var(--rm-mint-deep)' : 'var(--rm-slate)' }}><bdi dir="ltr">{`${ticked} / ${week.items.length}`}</bdi></span>
                </div>
                {ticked === week.items.length && ticked > 0 && (
                    <span className="rm-js-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginBlockEnd: 8, border: '1px solid var(--rm-mist)', borderRadius: 99, padding: '2px 10px', color: 'var(--rm-mint-deep)', fontSize: 12, fontWeight: 600 }}>
                        <span aria-hidden="true">★</span>{t(" شارة الأسبوع المكتمل")}</span>
                )}
                <div className="rm-list rm-anim">
                    {week.items.map((item) => <LessonRow key={item.id} item={item} done={ticks[item.id] === true} onToggle={() => { const on = ticks[item.id] !== true; setTick(item.id, on); markWhen([item.id], on); }}>
                        <a className="rm-pdf" href={String(item.video || '')} target="_blank" rel="noreferrer">{t("الفيديو")}</a>
                    </LessonRow>)}
                </div>
            </div>;
        })}
    </>;
}

/* ---------- streak card ---------- */

function StreakCard({ current, longest, activeToday }: { current: number; longest: number; activeToday: boolean }) {
    const t = useTranslator();
    return <div className="rm-streak">
        <div className="rm-streak-main">
            <span className="rm-streak-num">{current}</span>
            <span className="rm-streak-label">{t("يوم ورا بعض")}</span>
        </div>
        <div className="rm-streak-side">
            <span className="rm-streak-long">{t("أطول سلسلة: ")}{longest}{t(" يوم")}</span>
            <span className={activeToday ? 'rm-streak-today is-active' : 'rm-streak-today'}>
                {activeToday ? t("النهاردة محسوب") : t("لسه محتاج حاجة النهاردة")}
            </span>
        </div>
    </div>;
}

/* ---------- gym ---------- */

function parseSets(detail?: string) {
    const match = (detail || '').match(/(\d+)\s*[×x]\s*(\d+)\s*·\s*([\d.]+)/);
    return match ? { sets: match[1], reps: match[2], weight: match[3] } : { sets: '', reps: '', weight: '' };
}

function GymLog({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const [exercise, setExercise] = React.useState('');
    const [sets, setSets] = React.useState('');
    const [reps, setReps] = React.useState('');
    const [weight, setWeight] = React.useState('');
    const [note, setNote] = React.useState('');
    const [status, setStatus] = React.useState('');

    const history = [...items].sort((a, b) => String(b.badge).localeCompare(String(a.badge)));
    const lastByExercise = new Map<string, LiveItem>();
    history.forEach((item) => {
        const name = (item.title || '').trim();
        if (name && !lastByExercise.has(name)) lastByExercise.set(name, item);
    });
    const known = [...lastByExercise.keys()].slice(0, 8);
    const current = exercise.trim() ? lastByExercise.get(exercise.trim()) : undefined;

    const fill = (item: LiveItem) => {
        setExercise(item.title || '');
        const parsed = parseSets(item.detail);
        setSets(parsed.sets);
        setReps(parsed.reps);
        setWeight(parsed.weight);
        setStatus('');
    };

    const save = () => {
        const name = exercise.trim();
        if (!name) { setStatus('اكتب اسم التمرين الأول'); return; }
        const parts: string[] = [];
        if (sets.trim() && reps.trim()) parts.push(`${sets.trim()}×${reps.trim()}`);
        if (weight.trim()) parts.push(t("${} كجم", weight.trim()));
        const target = edits('gym');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({
            title: name,
            detail: parts.join(' · '),
            badge: dayKey(new Date()),
            note: note.trim(),
        });
        setNote('');
        setStatus('اتسجل');
    };

    const remove = (id: string) => {
        const target = edits('gym');
        if (target) target.remove(id);
    };

    return <>
        <div className="rm-form">
            <label className="rm-field rm-field-wide">
                <span className="rm-label">{t("التمرين")}</span>
                <input className="rm-input" value={exercise} onChange={(event) => setExercise(event.target.value)} placeholder={t("اسم التمرين")} />
            </label>
            <div className="rm-field-row">
                <label className="rm-field">
                    <span className="rm-label">{t("سِتات")}</span>
                    <input className="rm-input" inputMode="numeric" value={sets} onChange={(event) => setSets(event.target.value)} placeholder="3" />
                </label>
                <label className="rm-field">
                    <span className="rm-label">{t("عدّات")}</span>
                    <input className="rm-input" inputMode="numeric" value={reps} onChange={(event) => setReps(event.target.value)} placeholder="10" />
                </label>
                <label className="rm-field">
                    <span className="rm-label">{t("وزن")}</span>
                    <input className="rm-input" inputMode="decimal" value={weight} onChange={(event) => setWeight(event.target.value)} placeholder="40" />
                </label>
            </div>
            <label className="rm-field rm-field-wide">
                <span className="rm-label">{t("ملاحظة")}</span>
                <input className="rm-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder={t("اختياري")} />
            </label>
            {current
                ? <p className="rm-last">{t("آخر مرة ")}{exercise.trim()}: {current.detail || t("من غير أرقام")}{current.badge ? ` · ${dayLabel(current.badge, lang)}` : ''}</p>
                : history[0]
                    ? <p className="rm-last">{t("آخر مرة ")}{history[0].title}: {history[0].detail || t("من غير أرقام")}{history[0].badge ? ` · ${dayLabel(history[0].badge, lang)}` : ''}</p>
                    : null}
            <div className="rm-actions">
                <button type="button" className="rm-save" onClick={save} disabled={!owner}>{t("سجّل التمرين")}</button>
                {status ? <span className="rm-status">{t(status)}</span> : null}
            </div>
        </div>

        {known.length > 0 ? <div className="rm-quick">
            {known.map((name) => {
                const last = lastByExercise.get(name) as LiveItem;
                return <button key={name} type="button" className="rm-quick-chip" onClick={() => fill(last)} disabled={!owner}>
                    <span className="rm-quick-name">{name}</span>
                    <span className="rm-quick-last">{last.detail || '—'}</span>
                </button>;
            })}
        </div> : <p className="rm-empty">{t("أول تمرين تسجله هيبقى هو اللي بيظهر جنب كل تمرين بعده.")}</p>}

        {history.length > 0 ? <div className="rm-hist rm-anim">
            {history.slice(0, 10).map((item) => <div key={item.id} className="rm-hist-row">
                <span className="rm-hist-date">{dayLabel(item.badge, lang)}</span>
                <span className="rm-hist-body">
                    <span className="rm-title">{item.title}</span>
                    <span className="rm-meta">{item.detail}{item.note ? ` · ${item.note}` : ''}</span>
                </span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
        </div> : null}
    </>;
}

/* ---------- english ---------- */

function EnglishDay({ day, items, owner }: { day: string; items: LiveItem[]; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const sentences = items.filter((item) => item.badge !== 'voice' && item.badge !== 'mistake');
    const voice = items.filter((item) => item.badge === 'voice');
    const mistakes = items.filter((item) => item.badge === 'mistake');
    const [sentence, setSentence] = React.useState('');
    const [voiceText, setVoiceText] = React.useState('');
    const [mistakeText, setMistakeText] = React.useState('');

    const addSentence = () => {
        const text = sentence.trim();
        if (!text) return;
        const target = edits('english');
        if (!target) return;
        target.add({ title: text, detail: day, badge: 'sentence' });
        setSentence('');
    };
    const addNote = (kind: 'voice' | 'mistake', text: string, clear: () => void) => {
        const value = text.trim();
        if (!value) return;
        const target = edits('english');
        if (!target) return;
        target.add({ title: value, detail: day, badge: kind });
        clear();
    };
    const remove = (id: string) => {
        const target = edits('english');
        if (target) target.remove(id);
    };

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{day === dayKey(new Date()) ? t("النهاردة") : dayLabel(day, lang)}</span>
            <span className="rm-card-meta">{sentences.filter((item) => item.done === true).length}{t(" من ")}{sentences.length}{t(" جملة اتقالت")}</span>
        </div>

        {sentences.length === 0 ? <p className="rm-empty">{t("لسه مفيش جمل لليوم ده.")}</p> : <div className="rm-sent">
            {sentences.map((item) => <DoneRow key={item.id} collection="english" item={item} owner={owner} openLabel={t("قلتها")} doneLabel={t("اتقالت")} hideDetail />)}
        </div>}

        <div className="rm-add-row">
            <input className="rm-input" value={sentence} onChange={(event) => setSentence(event.target.value)} placeholder={t("ضيف جملة")} />
            <button type="button" className="rm-add" onClick={addSentence} disabled={!owner}>{t("ضيف")}</button>
        </div>

        <div className="rm-note-block">
            <span className="rm-label">{t("ملاحظة الفويس")}</span>
            {voice.map((item) => <div key={item.id} className="rm-note-row">
                <span className="rm-note-text">{item.title}</span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
            <div className="rm-add-row">
                <input className="rm-input" value={voiceText} onChange={(event) => setVoiceText(event.target.value)} placeholder={t("إيه اللي اشتغل في الفويس؟")} />
                <button type="button" className="rm-add" onClick={() => addNote('voice', voiceText, () => setVoiceText(''))} disabled={!owner}>{t("حفظ")}</button>
            </div>
        </div>

        <div className="rm-note-block">
            <span className="rm-label">{t("غلطات اتصححت")}</span>
            {mistakes.map((item) => <div key={item.id} className="rm-note-row">
                <span className="rm-note-text">{item.title}</span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
            <div className="rm-add-row">
                <input className="rm-input" value={mistakeText} onChange={(event) => setMistakeText(event.target.value)} placeholder={t("غلطة واتصلحت")} />
                <button type="button" className="rm-add" onClick={() => addNote('mistake', mistakeText, () => setMistakeText(''))} disabled={!owner}>{t("حفظ")}</button>
            </div>
        </div>
    </div>;
}

/* ---------- weekly review ---------- */

const REVIEW_FIELDS: { key: string; label: string; placeholder: string }[] = [
    { key: 'moved', label: 'اللي اتحرك', placeholder: 'إيه اللي خلص فعلًا الأسبوع ده؟' },
    { key: 'stalled', label: 'اللي وقف', placeholder: 'إيه اللي اتأخر أو وقف؟' },
    { key: 'plan', label: 'خطة الأسبوع الجاي', placeholder: 'أول حاجة هتعملها الأسبوع الجاي' },
];

function WeeklyReview({ items, numbers, owner }: { items: LiveItem[]; numbers: { label: string; value: string }[]; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const start = weekStartOf(new Date());
    const key = dayKey(start);
    const saved = (kind: string) => items.find((item) => item.detail === key && item.badge === kind);
    const [draft, setDraft] = React.useState<Record<string, string>>({});
    const [status, setStatus] = React.useState('');

    const valueOf = (kind: string) => (draft[kind] !== undefined ? draft[kind] : saved(kind)?.title || '');

    const save = () => {
        const target = edits('review');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        REVIEW_FIELDS.forEach((field) => {
            const text = valueOf(field.key).trim();
            const existing = saved(field.key);
            if (existing && existing.title === text) return;
            if (existing) target.update(existing.id, { title: text });
            else if (text) target.add({ title: text, detail: key, badge: field.key });
        });
        setStatus('اتحفظت');
    };

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("مراجعة الأسبوع")}</span>
            <span className="rm-card-meta">{t("من ")}{dayLabel(key, lang)}</span>
        </div>
        <div className="rm-numbers">
            {numbers.map((number) => <div key={number.label} className="rm-number">
                <span className="rm-number-value">{number.value}</span>
                <span className="rm-number-label">{number.label}</span>
            </div>)}
        </div>
        {REVIEW_FIELDS.map((field) => <label key={field.key} className="rm-field rm-field-wide">
            <span className="rm-label">{t(field.label)}</span>
            <textarea
                className="rm-input rm-textarea"
                rows={2}
                value={valueOf(field.key)}
                placeholder={t(field.placeholder)}
                onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })}
            />
        </label>)}
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={save} disabled={!owner}>{t("حفظ المراجعة")}</button>
            {status ? <span className="rm-status">{t(status)}</span> : null}
        </div>
    </div>;
}

/* ---------- daily plan ---------- */

function PlanRow({ kind, label, meta, points, existing, owner }: { kind: string; label: string; meta?: string; points?: number; existing?: LiveItem; owner: boolean }) {
    const t = useTranslator();
    const done = existing?.done === true;
    const toggle = () => {
        const target = edits('plan');
        if (!target) return;
        const day = dayKey(new Date());
        if (existing) target.update(existing.id, { done: !done, detail: day, badge: kind });
        else target.add({ title: label, detail: day, badge: kind, done: true });
    };
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <button type="button" className={done ? 'rm-chip is-done' : 'rm-chip'} onClick={toggle} disabled={!owner} aria-pressed={done} aria-label={`${label} — ${done ? t("إلغاء") : t("خلصت")}`}>
            {done ? t("تم") : t("خلصت")}
        </button>
        <div className="rm-row-body">
            <span className="rm-title">{label}</span>
            {meta || points ? <span className="rm-meta">{[meta, typeof points === 'number' && points > 0 ? t("${} نقط", points) : ''].filter(Boolean).join(' · ')}</span> : null}
        </div>
    </div>;
}

function DailyPlan({ lessons, english, gym, plan, owner }: {
    lessons: { item: LiveItem; collection: string }[];
    english: LiveItem[];
    gym: LiveItem[];
    plan: LiveItem[];
    owner: boolean;
}) {
    const t = useTranslator();
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const sentences = english.filter((item) => (item.detail || '').slice(0, 10) === day && item.badge !== 'voice' && item.badge !== 'mistake');
    const doneSentences = sentences.filter((item) => item.done === true).length;
    const gymToday = isTrainingDay(gym, new Date());
    return <>
        <div className="rm-list rm-anim">
            {lessons.map(({ item, collection }) => <DoneRow key={item.id} collection={collection} item={item} owner={owner} points={POINTS.lesson} pdfSlot />)}
            <PlanRow
                kind="english"
                label={t("5 جمل إنجليزي")}
                meta={sentences.length ? t("${} من ${} جملة مسجلة", doneSentences, sentences.length) : t("الكارت في صفحة English")}
                points={POINTS.englishSentences}
                existing={todayPlan.find((item) => item.badge === 'english')}
                owner={owner}
            />
            {gymToday ? <PlanRow
                kind="gym"
                label={t("الجيم النهاردة")}
                meta={t("سجّل التمارين بالأرقام في صفحة Gym")}
                points={POINTS.gym}
                existing={todayPlan.find((item) => item.badge === 'gym')}
                owner={owner}
            /> : null}
        </div>
    </>;
}

/* ---------- heatmap ---------- */

function Heatmap({ cells }: { cells: { key: string; level: number; future: boolean }[] }) {
    const t = useTranslator();
    const active = cells.filter((cell) => cell.level > 0).length;
    const scrollRef = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const node = scrollRef.current;
        if (!node) return;
        const jump = () => {
            const span = node.scrollWidth - node.clientWidth;
            const rtl = window.getComputedStyle(node).direction === 'rtl';
            node.scrollLeft = rtl ? -span : span;
        };
        jump();
        const first = window.setTimeout(jump, 80);
        const second = window.setTimeout(jump, 400);
        return () => {
            window.clearTimeout(first);
            window.clearTimeout(second);
        };
    }, [cells.length]);
    return <div className="rm-heat">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("السنة")}</span>
            <span className="rm-card-meta">{active}{t(" يوم فيه نشاط")}</span>
        </div>
        <div className="rm-heat-scroll" ref={scrollRef}>
            <div className="rm-heat-grid" role="img" aria-label={t("${} يوم فيه نشاط في ${}", active, new Date().getFullYear())}>
                {cells.map((cell) => <span key={cell.key} className={`rm-heat-cell l${cell.level}${cell.future ? ' future' : ''}`} title={cell.key} />)}
            </div>
        </div>
        <div className="rm-heat-legend">
            <span className="rm-card-meta">{t("أقل")}</span>
            {[0, 1, 2, 3, 4].map((level) => <span key={level} className={`rm-heat-cell l${level}`} />)}
            <span className="rm-card-meta">{t("أكتر")}</span>
        </div>
    </div>;
}

/* ---------- session timer ---------- */

function TrackTimer({ track, sessions, owner, minutesToday, minutesWeek }: { track: string; sessions: LiveItem[]; owner: boolean; minutesToday: number; minutesWeek: number }) {
    const t = useTranslator();
    const running = runningSession(sessions, track);
    const [, setTick] = React.useState(0);
    React.useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setTick((value) => value + 1), 30000);
        return () => clearInterval(id);
    }, [running ? running.id : '']);
    const [fix, setFix] = React.useState('');
    const elapsed = Math.min(MAX_SESSION_MINUTES, elapsedMinutes(running?.start));
    const today = dayKey(new Date());
    const capped = sessions.find((item) => item.title === track && (item.badge || '').slice(0, 10) === today && !item.start && minutesOf(item.detail) >= MAX_SESSION_MINUTES);

    const start = () => {
        const target = edits('sessions');
        if (!target) return;
        target.add({ title: track, badge: dayKey(new Date()), start: new Date().toISOString(), detail: '' });
    };
    const stop = () => {
        const target = edits('sessions');
        if (!target || !running) return;
        target.update(running.id, { detail: String(Math.max(1, elapsed)), start: null });
    };
    const correct = () => {
        const target = edits('sessions');
        if (!target || !capped) return;
        target.update(capped.id, { detail: String(Math.max(1, firstNumber(fix))) });
        setFix('');
    };

    return <div className="rm-timer">
        <button type="button" className={running ? 'rm-timer-btn is-running' : 'rm-timer-btn'} onClick={running ? stop : start} disabled={!owner}>
            {running ? t("وقّف · ${} د", elapsed) : t("ابدأ")}
        </button>
        <span className="rm-minutes">{t("النهاردة ${} د · الأسبوع ${} د", minutesToday, minutesWeek)}</span>
        {capped ? <div className="rm-fix">
            <span className="rm-label">{t("قفلتها متأخر؟ صحّح الدقايق")}</span>
            <div className="rm-add-row">
                <input className="rm-input" inputMode="numeric" value={fix} onChange={(event) => setFix(event.target.value)} placeholder={t("الدقايق الصح")} />
                <button type="button" className="rm-add" onClick={correct} disabled={!owner || !fix.trim()}>{t("حفظ")}</button>
            </div>
        </div> : null}
    </div>;
}

/* ---------- study time ---------- */

function unitText(count: number, one: string, two: string, few: string, many: string): string {
    if (count === 1) return one;
    if (count === 2) return two;
    if (count >= 3 && count <= 10) return `${count} ${few}`;
    return `${count} ${many}`;
}

function fmtSpan(seconds: number, language: Language = 'ar'): string {
    const t = (phrase: string) => ui(language, phrase);
    const total = Math.max(0, Math.round(seconds));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const rest = total % 60;
    if (language === 'en') return [[hours, 'h'], [minutes, 'm'], [rest, 's']].filter(([n]) => Number(n) > 0).map(([n, unit]) => `${n} ${unit}`).join(' ') || '0 s';
    const parts: string[] = [];
    if (hours > 0) parts.push(unitText(hours, t("ساعة"), t("ساعتين"), t("ساعات"), t("ساعة")));
    if (minutes > 0) parts.push(unitText(minutes, t("دقيقة"), t("دقيقتين"), t("دقايق"), t("دقيقة")));
    if (rest > 0 || parts.length === 0) parts.push(unitText(rest, t("ثانية"), t("ثانيتين"), t("ثواني"), t("ثانية")));
    return parts.join(language === 'en' ? ', ' : ' و');
}

function sessionSeconds(item: LiveItem): number {
    const began = item.start ? new Date(item.start).getTime() : NaN;
    const ended = item.end ? new Date(item.end).getTime() : NaN;
    if (Number.isFinite(began) && Number.isFinite(ended) && ended > began) return Math.round((ended - began) / 1000);
    return firstNumber(item.detail);
}

function clockOf(iso?: string, language: Language = 'ar'): string {
    if (!iso) return '';
    const date = new Date(iso);
    return Number.isFinite(date.getTime()) ? (language === 'en' ? EN_TIME_LABEL : TIME_LABEL).format(date) : '';
}

function hourMinuteOf(iso?: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    if (!Number.isFinite(date.getTime())) return '';
    const pad2 = (value: number) => String(value).padStart(2, '0');
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function clockParts(seconds: number): string[] {
    const safe = Math.max(0, Math.floor(seconds));
    const pad2 = (value: number) => String(value).padStart(2, '0');
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const rest = safe % 60;
    return hours > 0 ? [String(hours), pad2(minutes), pad2(rest)] : [pad2(minutes), pad2(rest)];
}

/* Hours per day for the last week, summed from the same sessions this page
   records. The chart stores nothing of its own. */
function HoursChart({ sessions }: { sessions: LiveItem[] }) {
    const t = useTranslator();
    const host = React.useRef<HTMLDivElement | null>(null);
    const days = React.useMemo(() => {
        const seconds = new Map<string, number>();
        sessions.forEach((item) => {
            if (!isDay(item.badge)) return;
            const key = (item.badge as string).slice(0, 10);
            const value = sessionSeconds(item);
            if (value > 0) seconds.set(key, (seconds.get(key) || 0) + value);
        });
        const out: { key: string; label: string; value: number }[] = [];
        for (let back = 6; back >= 0; back -= 1) {
            const date = shift(new Date(), -back);
            const key = dayKey(date);
            const hours = Math.round(((seconds.get(key) || 0) / 3600) * 10) / 10;
            out.push({ key, label: String(date.getDate()), value: hours });
        }
        return out;
    }, [sessions]);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        element.innerHTML = '';
        let chart: { destroy?: () => void } | null = null;
        try {
            chart = new Chart(element, {
                type: 'bar',
                height: 132,
                colors: ['#1B2124'],
                animate: calmMotion() ? 0 : 1,
                data: {
                    labels: days.map((day) => day.label),
                    datasets: [{ name: t("ساعات"), values: days.map((day) => day.value) }]
                },
                axisOptions: { xAxisMode: 'tick', hideYAxis: true, xIsSeries: true, xAxisLabelRotation: 0 },
                barOptions: { spaceRatio: 0.55 },
                tooltipOptions: { formatTooltipY: (value: number) => t("${} ساعة", value) }
            });
        } catch (error) {
            chart = null;
        }
        return () => {
            try { chart?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, [days]);
    const total = Math.round(days.reduce((carry, day) => carry + day.value, 0) * 10) / 10;
    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("ساعات آخر 7 أيام")}</span>
            <span className="rm-card-meta">{total > 0 ? t("${} ساعة", total) : t("لسه فاضي")}</span>
        </div>
        {total > 0
            ? <div className="rm-chart" ref={host} />
            : <p className="rm-empty">{t("أول ما تسجل جلسة، ساعات كل يوم هتظهر هنا.")}</p>}
    </div>;
}

/* ---------- the in-page assistant ---------- */

/* It answers only from what this page already holds: the lesson he is on, his
   English days, the gym log, the study sessions and the points total. No key,
   no network, and it says plainly when it does not understand. */
type AssistantIntent = 'plan' | 'review' | 'next' | null;

function assistantIntent(text: string): AssistantIntent {
    const clean = text.trim().toLowerCase();
    if (!clean) return null;
    if (/\b(plan|schedule)\b/.test(clean)) return 'plan';
    if (/\b(progress|review|stats)\b/.test(clean)) return 'review';
    if (/\bnext\b/.test(clean)) return 'next';
    if (/خطط|خطة|خطه|يومي|أعمل إيه|اعمل ايه|مذاكر[ةه]|النهاردة/.test(clean)) return 'plan';
    if (/راجع|مراجعة|مراجعه|تقدمي|تقدم|حصيلة|إحصائ|احصائ|ساعات/.test(clean)) return 'review';
    if (/الجاي|جاي|بعد كده|بعدين|التالي|تالي|اللي بعد/.test(clean)) return 'next';
    return null;
}

function AssistantCard({ excel, english, gym, studytime, queue, streak, points, planLessons }: {
    excel: { done: number; total: number; nextNumber: number; nextTitle: string };
    english: LiveItem[];
    gym: LiveItem[];
    studytime: LiveItem[];
    queue: LiveItem[];
    streak: { current: number; longest: number };
    points: { earned: number; possible: number; total: number };
    planLessons: { item: LiveItem }[];
}) {
    const t = useTranslator();
    const [draft, setDraft] = React.useState('');
    const [question, setQuestion] = React.useState<string | null>(null);

    const today = dayKey(new Date());
    const sentences = english.filter((item) => (item.detail || '').slice(0, 10) === today && item.badge !== 'voice' && item.badge !== 'mistake');
    const sentencesDone = sentences.filter((item) => item.done === true).length;
    const englishDays = new Set(english.filter((item) => isDay(item.detail)).map((item) => (item.detail as string).slice(0, 10))).size;
    const hours = React.useMemo(() => {
        const seconds = new Map<string, number>();
        studytime.forEach((item) => {
            if (!isDay(item.badge)) return;
            const key = (item.badge as string).slice(0, 10);
            const value = sessionSeconds(item);
            if (value > 0) seconds.set(key, (seconds.get(key) || 0) + value);
        });
        let total = 0;
        for (let back = 6; back >= 0; back -= 1) total += seconds.get(dayKey(shift(new Date(), -back))) || 0;
        return Math.round((total / 3600) * 10) / 10;
    }, [studytime]);
    const queued = React.useMemo(() => {
        const next = new Map<string, string>();
        queue.filter((item) => item.done !== true).forEach((item) => {
            const track = String(item.detail ?? '');
            if (track && !next.has(track)) next.set(track, String(item.title ?? ''));
        });
        return [...next.entries()].slice(0, 3);
    }, [queue]);

    const planText = () => {
        const next = planLessons.slice(0, 3).map((entry) => Number(String(entry.item.id).slice(1))).filter((value) => Number.isFinite(value));
        const lines: string[] = [];
        lines.push(t("خطة النهاردة: ابدأ بالحلقة ${}${}، وانت خلصت ${} من ${}.", excel.nextNumber, excel.nextTitle ? ` — ${excel.nextTitle}` : '', excel.done, excel.total));
        if (next.length > 1) lines.push(t("وبعدها الحلقة ${}.", next.slice(1).join(t(" والحلقة "))));
        if (sentences.length === 0) lines.push(t("ومفيش جمل إنجليزي متسجلة النهاردة — سجّل 5 جمل."));
        else if (sentencesDone < sentences.length) lines.push(t("فاضل ${} جملة إنجليزي من ${}.", sentences.length - sentencesDone, sentences.length));
        else lines.push(t("وجمل الإنجليزي خلصت النهاردة."));
        if (isTrainingDay(gym, new Date())) lines.push(t("وعندك تمرين جيم النهاردة."));
        lines.push(hours > 0 ? t("ساعات الأسبوع: ${} ساعة.", hours) : t("ساعات الأسبوع لسه صفر — شغّل مؤقت Study Time وانت بتذاكر."));
        return lines.join(' ');
    };

    const reviewText = () => {
        const share = excel.total > 0 ? Math.round((excel.done / excel.total) * 100) : 0;
        return t("راجع تقدمي: إكسل ${} من ${} حلقة (${}%). إنجليزي ${} يوم مسجل. جيم ${} جلسة. آخر 7 أيام مذاكرة ${} ساعة. سلسلة ${} يوم، وأطول سلسلة ${}. إجمالي ${} نقطة، والنهاردة ${} من ${}.", excel.done, excel.total, share, englishDays, gym.length, hours, streak.current, streak.longest, points.total, points.earned, points.possible);
    };

    const nextText = () => {
        const lines: string[] = [t("إيه الجاي: الحلقة ${}${}.", excel.nextNumber, excel.nextTitle ? ` — ${excel.nextTitle}` : '')];
        if (queued.length) lines.push(t("وفي الطابور: ${}.", queued.map(([track, title]) => `${title} (${t(TRACKS.find((row) => row.key === track)?.name || track)})`).join(t("، "))));
        if (planLessons.length > 1) lines.push(t("وبعدها الحلقة ${}.", planLessons.slice(1, 3).map((entry) => Number(String(entry.item.id).slice(1))).join(t(" والحلقة "))));
        if (hours === 0) lines.push(t("وأول حاجة تعملها: ابدأ مؤقت Study Time."));
        return lines.join(' ');
    };

    const reply = (intent: AssistantIntent) => {
        if (intent === 'plan') return planText();
        if (intent === 'review') return reviewText();
        if (intent === 'next') return nextText();
        return t("مش فاهم السؤال ده، ومش هخترع إجابة. جرّب واحد من التلاتة: خطط يومي، راجع تقدمي، أو إيه الجاي.");
    };

    const ask = (text: string) => {
        setQuestion(text);
    };

    return <div className="rm-card rm-assistant">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("المساعد")}</span>
            <span className="rm-card-meta">{t("من بيانات الصفحة")}</span>
        </div>
        <div className="rm-assist-actions">
            <button type="button" className="rm-track-chip" onClick={() => ask('خطط يومي')}>{t("خطط يومي")}</button>
            <button type="button" className="rm-track-chip" onClick={() => ask('راجع تقدمي')}>{t("راجع تقدمي")}</button>
            <button type="button" className="rm-track-chip" onClick={() => ask('إيه الجاي')}>{t("إيه الجاي")}</button>
            <a className="rm-friday" href="https://wa.me/16508702892" target="_blank" rel="noopener noreferrer">{t("اسأل فرايدي")}</a>
        </div>
        <div className="rm-add-row">
            <input
                className="rm-input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter' && draft.trim()) { ask(draft); setDraft(''); } }}
                placeholder={t("اكتب: خطط يومي / راجع تقدمي / إيه الجاي")}
            />
            <button type="button" className="rm-add" onClick={() => { ask(draft); setDraft(''); }}>{t("اسأل")}</button>
        </div>
        {question !== null ? <p className="rm-story-note">{reply(assistantIntent(question))}</p> : <p className="rm-story-note">{t("دوس زرار أو اكتب سؤالك، والجواب هيتحسب من اللي على الصفحة.")}</p>}
    </div>;
}

function StudyTimePage({ owner, sessions }: { owner: boolean; sessions: LiveItem[] }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const running = sessions.find((item) => !!item.start && !item.end);
    const finished = React.useMemo(() => sessions
        .filter((item) => !!item.start && !!item.end && sessionSeconds(item) > 0)
        .sort((a, b) => new Date(b.start as string).getTime() - new Date(a.start as string).getTime()), [sessions]);
    const today = dayKey(new Date());
    const todaySessions = finished.filter((item) => (item.badge || '').slice(0, 10) === today);
    const todaySeconds = todaySessions.reduce((sum, item) => sum + sessionSeconds(item), 0);

    const [, setTick] = React.useState(0);
    React.useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setTick((value) => value + 1), 1000);
        return () => clearInterval(id);
    }, [running ? running.id : '']);

    const startedAt = running ? new Date(running.start as string).getTime() : 0;
    const elapsedSeconds = running && Number.isFinite(startedAt) ? Math.max(0, (Date.now() - startedAt) / 1000) : 0;

    const start = () => {
        const target = edits('studytime');
        if (!target || running) return;
        target.add({ title: 'study', badge: dayKey(new Date()), start: new Date().toISOString(), detail: '' });
    };
    const stop = () => {
        const target = edits('studytime');
        if (!target || !running) return;
        const began = new Date(running.start as string);
        const ended = new Date();
        const seconds = Math.max(1, Math.round((ended.getTime() - began.getTime()) / 1000));
        target.update(running.id, { end: ended.toISOString(), detail: String(seconds), badge: dayKey(began) });
    };
    const remove = (id: string) => {
        const target = edits('studytime');
        if (target) target.remove(id);
    };

    return <>
        <Header
            title="Study Time"
            fact={todaySeconds > 0 ? t("${} النهاردة", fmtSpan(todaySeconds, lang)) : t("لسه مفيش وقت النهاردة")}
            intro={t("دوس ابدأ لما تقعد تذاكر، ووقّف لما تقوم. الوقت بيتحسب لوحده.")}
        />

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{running ? t("شغال دلوقتي") : t("جاهز تبدأ؟")}</span>
                <span className="rm-card-meta">{running ? t("بدأت ${}", clockOf(running.start, lang)) : t("الوقت هيبدأ من الصفر")}</span>
            </div>
            <div className={running ? 'rm-clock is-running' : 'rm-clock'} dir="ltr" aria-live="off">
                {clockParts(elapsedSeconds).map((part, index) => <React.Fragment key={index}>
                    {index > 0 ? <span className="rm-clock-sep">:</span> : null}
                    <span className="rm-clock-part"><Ticker text={part} /></span>
                </React.Fragment>)}
            </div>
            <button type="button" className={running ? 'rm-timer-big is-running' : 'rm-timer-big'} onClick={running ? stop : start} disabled={!owner}>
                {running ? t("وقّف") : t("ابدأ")}
            </button>
            {!owner ? <span className="rm-status">{t("الحفظ بيتاح لما تفتح الصفحة بحسابك.")}</span> : null}
        </div>

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{t("الجلسات")}</span>
                <span className="rm-card-meta">{finished.length ? t("${} جلسة", finished.length) : t("لسه فاضي")}</span>
            </div>
            {finished.length === 0
                ? <p className="rm-empty">{t("أول ما تبدأ وتوقّف، الجلسة هتظهر هنا بالوقت اللي قعدته.")}</p>
                : <div className="rm-list">{finished.map((item, index) => <div className={index === finished.length - 1 ? 'rm-row-wrap is-last' : 'rm-row-wrap'} key={item.id}>
                    <div className="rm-session">
                        <span className="rm-session-range">
                            <bdi>{(item.badge || '').slice(0, 10) === today ? t("النهاردة") : dayLabel(item.badge, lang)}</bdi>
                            <bdi className="rm-session-times" dir="ltr">{`${hourMinuteOf(item.start)} – ${hourMinuteOf(item.end)}`}</bdi>
                        </span>
                        <span className="rm-session-dur">{fmtSpan(sessionSeconds(item), lang)}</span>
                    </div>
                    {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
                </div>)}</div>}
        </div>

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{t("مجموع النهاردة")}</span>
                <span className="rm-card-meta">{dayLabel(dayKey(new Date()), lang)}</span>
            </div>
            <div className="rm-total-row">
                <div className="rm-total">
                    <span className="rm-total-value">{fmtSpan(todaySeconds, lang)}</span>
                    <span className="rm-label">{todaySessions.length ? t("${} جلسة", todaySessions.length) : t("مفيش جلسات")}</span>
                </div>
                <Figure name="slow" className="rm-fig-total" />
            </div>
        </div>

        <HoursChart sessions={finished} />
    </>;
}

/* ---------- lesson quiz ---------- */

function Quiz({ lessonId, questions, answers, owner }: { lessonId: string; questions: LiveItem[]; answers: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [open, setOpen] = React.useState(false);
    const mine = React.useMemo(() => {
        const map = new Map<string, LiveItem>();
        answers.forEach((item) => map.set(item.title || '', item));
        return map;
    }, [answers]);
    if (questions.length === 0) return <span className="rm-quiz-state">{t("الأسئلة لسه")}</span>;

    const wrong = questions.filter((question) => mine.get(question.id)?.badge === 'wrong').length;
    const pick = (question: LiveItem, index: number) => {
        const target = edits('answers');
        if (!target) return;
        const right = typeof question.answer === 'number' && question.answer === index;
        const existing = mine.get(question.id);
        const props = { title: question.id, detail: String(index), badge: right ? 'right' : 'wrong', note: dayKey(new Date()) };
        if (existing) target.update(existing.id, props);
        else target.add(props);
    };

    return <div className="rm-quiz">
        <button type="button" className="rm-quiz-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
            {t("كويز · ${} سؤال${}", questions.length, wrong ? t(" · غلطت في ${}", wrong) : '')}
        </button>
        {open ? <div className="rm-quiz-body">
            {questions.map((question) => {
                const picked = mine.get(question.id);
                const opts = Array.isArray(question.opts) ? question.opts : [];
                return <div key={question.id} className="rm-quiz-q">
                    <span className="rm-quiz-text">{question.title}</span>
                    <div className="rm-opts">
                        {opts.map((opt, index) => {
                            const chosen = !!picked && firstNumber(picked.detail) === index;
                            const right = typeof question.answer === 'number' && question.answer === index;
                            const cls = picked ? (right ? 'rm-opt is-right' : chosen ? 'rm-opt is-wrong' : 'rm-opt') : 'rm-opt';
                            return <button key={index} type="button" className={cls} disabled={!owner} onClick={() => pick(question, index)}>{opt}</button>;
                        })}
                    </div>
                    {picked ? <span className="rm-quiz-state">{picked.badge === 'right' ? t("صح") : t("غلط — الصح متعلّم")}</span> : null}
                </div>;
            })}
            <span className="rm-card-meta">{t("درس ${}", lessonId)}</span>
        </div> : null}
    </div>;
}

/* ---------- monthly target ---------- */

const DEFAULT_TARGETS: { key: string; label: string; target: number; days: number }[] = [
    { key: 'excel', label: 'دروس إكسل', target: 67, days: 17 },
    { key: 'english', label: 'أيام إنجليزي', target: 30, days: 30 },
    { key: 'gym', label: 'جلسات جيم', target: 12, days: 30 },
];

function Targets({ items, values, owner }: { items: LiveItem[]; values: Record<string, number>; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const [editing, setEditing] = React.useState('');
    const [draft, setDraft] = React.useState<{ target: string; deadline: string }>({ target: '', deadline: '' });
    const recordOf = (key: string) => items.find((item) => item.title === key);

    const save = (key: string, fallback: { target: number; days: number }) => {
        const target = edits('targets');
        if (!target) return;
        const value = firstNumber(draft.target) || fallback.target;
        const deadline = isDay(draft.deadline) ? draft.deadline : dayKey(shift(new Date(), fallback.days));
        const existing = recordOf(key);
        const props = { title: key, detail: String(value), badge: deadline };
        if (existing) target.update(existing.id, props);
        else target.add(props);
        setEditing('');
    };

    return <div className="rm-targets">
        {DEFAULT_TARGETS.map((row) => {
            const record = recordOf(row.key);
            const target = record ? firstNumber(record.detail) || row.target : row.target;
            const deadline = record && isDay(record.badge) ? (record.badge as string) : dayKey(shift(new Date(), row.days));
            const done = values[row.key] || 0;
            const share = target > 0 ? Math.min(1, done / target) : 0;
            const deadlineDay = dayOf(deadline);
            const left = deadlineDay ? Math.max(0, Math.round((deadlineDay.getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000)) : 0;
            return <div key={row.key} className="rm-target">
                <div className="rm-track-head">
                    <span className="rm-track-name">{t(row.label)}</span>
                    <span className="rm-track-value">{t("${} من ${}", done, target)}</span>
                </div>
                <div className="rm-bar"><span style={{ width: `${Math.round(share * 100)}%` }} /></div>
                <div className="rm-target-foot">
                    <span className="rm-card-meta">{t("${} يوم فاضل · لحد ${}", left, dayLabel(deadline, lang))}</span>
                    <button type="button" className="rm-link-btn" onClick={() => {
                        setEditing(editing === row.key ? '' : row.key);
                        setDraft({ target: String(target), deadline });
                    }}>{editing === row.key ? t("إلغاء") : t("عدّل")}</button>
                </div>
                {editing === row.key ? <div className="rm-target-edit">
                    <label className="rm-field">
                        <span className="rm-label">{t("الهدف")}</span>
                        <input className="rm-input" inputMode="numeric" value={draft.target} onChange={(event) => setDraft({ ...draft, target: event.target.value })} />
                    </label>
                    <label className="rm-field">
                        <span className="rm-label">{t("آخر ميعاد")}</span>
                        <input className="rm-input" type="date" value={draft.deadline} onChange={(event) => setDraft({ ...draft, deadline: event.target.value })} />
                    </label>
                    <button type="button" className="rm-save" onClick={() => save(row.key, row)} disabled={!owner}>{t("حفظ الهدف")}</button>
                </div> : null}
            </div>;
        })}
    </div>;
}

/* ---------- resources ---------- */

function Resources({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [track, setTrack] = React.useState('excel');
    const [title, setTitle] = React.useState('');
    const [url, setUrl] = React.useState('');
    const [note, setNote] = React.useState('');
    const [status, setStatus] = React.useState('');
    const mine = items.filter((item) => (item.detail || 'excel') === track);

    const add = () => {
        const name = title.trim();
        if (!name) { setStatus('اكتب اسم الحاجة الأول'); return; }
        const target = edits('resources');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: name, detail: track, url: url.trim(), note: note.trim() });
        setTitle('');
        setUrl('');
        setNote('');
        setStatus('اتحفظ');
    };
    const remove = (id: string) => {
        const target = edits('resources');
        if (target) target.remove(id);
    };

    return <div className="rm-card">
        <label className="rm-field">
            <span className="rm-label">{t("المسار")}</span>
            <select className="rm-input" value={track} onChange={(event) => setTrack(event.target.value)}>
                {TRACKS.map((row) => <option key={row.key} value={row.key}>{t(row.name)}</option>)}
            </select>
        </label>

        {mine.length === 0 ? <p className="rm-empty">{t("مفيش حاجة محفوظة هنا لسه.")}</p> : <div className="rm-res">
            {mine.map((item) => <div key={item.id} className="rm-res-row">
                <div className="rm-row-body">
                    {item.url && /^https?:\/\//.test(item.url)
                        ? <a className="rm-res-title" href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
                        : <span className="rm-res-title">{item.title}</span>}
                    {item.note ? <span className="rm-meta">{item.note}</span> : null}
                </div>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
        </div>}

        <div className="rm-form">
            <label className="rm-field">
                <span className="rm-label">{t("الاسم")}</span>
                <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t("كورس، ملف PDF، لينك")} />
            </label>
            <label className="rm-field">
                <span className="rm-label">{t("لينك (اختياري)")}</span>
                <input className="rm-input" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" inputMode="url" />
            </label>
            <label className="rm-field">
                <span className="rm-label">{t("ملاحظة (اختياري)")}</span>
                <input className="rm-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder={t("ليه محفوظ")} />
            </label>
            <div className="rm-actions">
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف للمكتبة")}</button>
                {status ? <span className="rm-status">{t(status)}</span> : null}
            </div>
        </div>
    </div>;
}


/* ---------- points ---------- */

const POINTS = {
    mosque: 5,
    home: 3,
    sunnah: 1,
    witr: 1,
    wird: 5,
    lesson: 5,
    englishSentences: 3,
    englishVoice: 5,
    jsSession: 5,
    gym: 10,
    kahf: 5,
    azkar: 2,
    family: 3,
    exam: 10,
};

const FARD_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const SUNNAH_KEYS = ['s-fajr', 's-dhuhr-before', 's-dhuhr-after', 's-maghrib', 's-isha'];
const AZKAR_KEYS = ['azkar-am', 'azkar-pm'];

function prayerPoints(record?: LiveItem): number {
    if (!record) return 0;
    let total = 0;
    FARD_KEYS.forEach((key) => {
        const state = String(record[key] ?? '');
        if (state === 'mosque') total += POINTS.mosque;
        else if (state === 'home') total += POINTS.home;
    });
    SUNNAH_KEYS.forEach((key) => {
        if (String(record[key] ?? '') === '1') total += POINTS.sunnah;
    });
    if (String(record.witr ?? '') === '1') total += POINTS.witr;
    AZKAR_KEYS.forEach((key) => {
        if (String(record[key] ?? '') === '1') total += POINTS.azkar;
    });
    return total;
}

import { ROBOT_ART } from './robotArt';
import { Callout, Caption, Closing, FileCard, Group, Header, List, NavLink, Paragraph, Route, Routes, TextLink, useLocation } from '@instinct/files';
import { stack as hairlineStack, slow as hairlineSlow, rebuild as hairlineRebuild, sieve as hairlineSieve, rail as hairlineRail, branches as hairlineBranches } from './vendor/hairline.js';
import { autoAnimate } from './vendor/autoanimate.js';
import { Chart } from './vendor/frappe-charts.js';
import PULSE from './pulse.json';
import { SECTION_ICONS } from './icons';
import type { SectionIconName } from './icons';
import * as kit from '@instinct/files';
import ADHKAR_DATA from './adhkar.json';

/* Only UI strings are translated. Content and saved keys retain their original values. */
type Language = 'ar' | 'en';
const LANGUAGE_KEY = 'rm-language';
const LanguageContext = React.createContext<{ language: Language; toggleLanguage: () => void }>({ language: 'ar', toggleLanguage: () => {} });
const ENGLISH_UI: Record<string, string> = {
  "${}، ${}": "{0}, {1}",
  "الأساسيات": "Basics",
  "المعادلات الشرطية والبحث": "Conditional formulas and lookups",
  "التنقية وترتيب البيانات": "Filtering and sorting data",
  "الجداول الديناميكية": "Pivot tables",
  "الرسوم والتنسيق": "Charts and formatting",
  "التواريخ والنصوص": "Dates and text",
  "معادلات متقدمة والتحليل": "Advanced formulas and analysis",
  "التقارير والمشاريع": "Reports and projects",
  "أدوات الجداول": "Table tools",
  "حيل واختصارات": "Tips and shortcuts",
  "الماكرو": "Macros",
  "إكسل": "Excel",
  "إنجليزي": "English",
  "جيم": "Gym",
  "الدرس": "Lesson",
  "لسه ناقص": "Not available yet",
  "خلصت": "Mark done",
  "تم": "Done",
  "${} نقط": "{0} points",
  "تم ${}": "Completed {0}",
  "إلغاء": "Undo",
  "شيل العلامة": "Uncheck lesson",
  "علّم إن الحلقة خلصت": "Mark lesson complete",
  "الأسبوع الأول": "Week 1",
  "الأسبوع الثاني": "Week 2",
  "الأسبوع الثالث": "Week 3",
  "الأسبوع الرابع": "Week 4",
  "الأسبوع الخامس": "Week 5",
  "الأسبوع السادس": "Week 6",
  "الأسبوع السابع": "Week 7",
  "الأسبوع الثامن": "Week 8",
  "الأسبوع التاسع": "Week 9",
  "الأسبوع العاشر": "Week 10",
  "الأسبوع الحادي عشر": "Week 11",
  "الأسبوع الثاني عشر": "Week 12",
  "الأسبوع الثالث عشر": "Week 13",
  "الأسبوع الرابع عشر": "Week 14",
  "الأسبوع الخامس عشر": "Week 15",
  "الأسبوع السادس عشر": "Week 16",
  "الأسبوع السابع عشر": "Week 17",
  "الأسبوع الثامن عشر": "Week 18",
  "الأسبوع التاسع عشر": "Week 19",
  "الأسبوع العشرين": "Week 20",
  "الأسبوع الواحد والعشرين": "Week 21",
  "الأسبوع الثاني والعشرين": "Week 22",
  "إنجازات JavaScript": "JavaScript achievements",
  "المستوى": "Level",
  "شارات": "Badges",
  "${} شارات": "Badges: {0}",
  "كل أسبوع كامل = 100 XP. مستوى جديد كل 3 أسابيع.": "100 XP per completed week. Level up every 3 weeks.",
  "الأسبوع ${} · من الحلقة ${} لـ ${}": "Week {0} · Lessons {1} to {2}",
  "الأسبوع ${}، من الحلقة ${} لـ ${} — ${}%${}": "Week {0}, lessons {1} to {2}: {3}%{4}",
  "، خلص": ", complete",
  "الحلقات": "Lessons",
  "شارة الأسبوع المكتمل": "Week completion badge",
  "الفيديو": "Video",
  "يوم ورا بعض": "Consecutive days",
  "أطول سلسلة:": "Longest streak:",
  "يوم": "days",
  "النهاردة محسوب": "Today counts",
  "لسه محتاج حاجة النهاردة": "No activity logged today",
  "اكتب اسم التمرين الأول": "Enter the exercise name first",
  "${} كجم": "{0} kg",
  "الحفظ مش متاح هنا": "Saving isn't available here",
  "اتسجل": "Logged",
  "التمرين": "Exercise",
  "اسم التمرين": "Exercise name",
  "سِتات": "Sets",
  "عدّات": "Reps",
  "وزن": "Weight",
  "ملاحظة": "Note",
  "اختياري": "Optional",
  "آخر مرة": "Last time",
  "من غير أرقام": "No numbers recorded",
  "سجّل التمرين": "Log workout",
  "أول تمرين تسجله هيبقى هو اللي بيظهر جنب كل تمرين بعده.": "Once you log a workout, its numbers will appear beside each exercise next time.",
  "امسح": "Delete",
  "النهاردة": "Today",
  "من": "of",
  "جملة اتقالت": "Sentence spoken",
  "لسه مفيش جمل لليوم ده.": "No sentences for this day yet.",
  "قلتها": "I said it",
  "اتقالت": "Spoken",
  "ضيف جملة": "Add a sentence",
  "ضيف": "Add",
  "ملاحظة الفويس": "Voice note",
  "إيه اللي اشتغل في الفويس؟": "What went well in the voice note?",
  "حفظ": "Save",
  "غلطات اتصححت": "Mistakes corrected",
  "غلطة واتصلحت": "Corrected mistake",
  "اللي اتحرك": "What moved forward",
  "إيه اللي خلص فعلًا الأسبوع ده؟": "What did you finish this week?",
  "اللي وقف": "What stalled",
  "إيه اللي اتأخر أو وقف؟": "What was delayed or stalled?",
  "خطة الأسبوع الجاي": "Next week's plan",
  "أول حاجة هتعملها الأسبوع الجاي": "The first thing you'll do next week",
  "اتحفظت": "Saved",
  "مراجعة الأسبوع": "Weekly review",
  "حفظ المراجعة": "Save review",
  "5 جمل إنجليزي": "5 English sentences",
  "${} من ${} جملة مسجلة": "{0} of {1} sentences logged",
  "الكارت في صفحة English": "This card is on the English page",
  "الجيم النهاردة": "Today's workout",
  "سجّل التمارين بالأرقام في صفحة Gym": "Record your workout numbers on the Gym page",
  "السنة": "Year",
  "يوم فيه نشاط": "Active day",
  "${} يوم فيه نشاط في ${}": "{0} active days in {1}",
  "أقل": "Less",
  "أكتر": "More",
  "وقّف · ${} د": "Stop · {0} min",
  "ابدأ": "Start",
  "النهاردة ${} د · الأسبوع ${} د": "Today {0} min · This week {1} min",
  "قفلتها متأخر؟ صحّح الدقايق": "Stopped late? Adjust the minutes",
  "الدقايق الصح": "Correct number of minutes",
  "ساعة": "hour",
  "ساعتين": "hours",
  "ساعات": "hours",
  "دقيقة": "minute",
  "دقيقتين": "minutes",
  "دقايق": "min",
  "ثانية": "second",
  "ثانيتين": "seconds",
  "ثواني": "seconds",
  "و": "and",
  "${} ساعة": "{0} hours",
  "ساعات آخر 7 أيام": "Study time in the past 7 days",
  "لسه فاضي": "Nothing here yet",
  "أول ما تسجل جلسة، ساعات كل يوم هتظهر هنا.": "Log a session to see time spent each day.",
  "خطة النهاردة: ابدأ بالحلقة ${}${}، وانت خلصت ${} من ${}.": "Today's plan: start with lesson {0}{1}. You've completed {2} of {3}.",
  "وبعدها الحلقة ${}.": "Then lesson {0}.",
  "والحلقة": "and lesson",
  "ومفيش جمل إنجليزي متسجلة النهاردة — سجّل 5 جمل.": "No English sentences logged today. Log 5 sentences.",
  "فاضل ${} جملة إنجليزي من ${}.": "{0} of {1} English sentences left.",
  "وجمل الإنجليزي خلصت النهاردة.": "You've finished today's English sentences.",
  "وعندك تمرين جيم النهاردة.": "You have a workout today.",
  "ساعات الأسبوع: ${} ساعة.": "Study time this week: {0} hours.",
  "ساعات الأسبوع لسه صفر — شغّل مؤقت Study Time وانت بتذاكر.": "No study time logged this week. Start the Study Time timer when you sit down to study.",
  "راجع تقدمي: إكسل ${} من ${} حلقة (${}%). إنجليزي ${} يوم مسجل. جيم ${} جلسة. آخر 7 أيام مذاكرة ${} ساعة. سلسلة ${} يوم، وأطول سلسلة ${}. إجمالي ${} نقطة، والنهاردة ${} من ${}.": "Progress: Excel {0} of {1} lessons ({2}%). English: {3} days logged. Gym: {4} sessions. Study time in the past 7 days: {5} hours. Streak: {6} days; longest: {7}. Total points: {8}; today: {9} of {10}.",
  "إيه الجاي: الحلقة ${}${}.": "Next: lesson {0}{1}.",
  "وفي الطابور: ${}.": "In your queue: {0}.",
  "،": ",",
  "وأول حاجة تعملها: ابدأ مؤقت Study Time.": "Start with the Study Time timer.",
  "مش فاهم السؤال ده، ومش هخترع إجابة. جرّب واحد من التلاتة: خطط يومي، راجع تقدمي، أو إيه الجاي.": "I didn't understand that. Try Plan my day, Review my progress, or What's next.",
  "المساعد": "Assistant",
  "من بيانات الصفحة": "From your page data",
  "خطط يومي": "Plan my day",
  "راجع تقدمي": "Review my progress",
  "إيه الجاي": "What's next",
  "اسأل فرايدي": "Ask Friday",
  "اكتب: خطط يومي / راجع تقدمي / إيه الجاي": "Try: Plan my day / Review my progress / What's next",
  "اسأل": "Ask",
  "دوس زرار أو اكتب سؤالك، والجواب هيتحسب من اللي على الصفحة.": "Choose a button or type a question. The answer uses the data on this page.",
  "${} النهاردة": "{0} today",
  "لسه مفيش وقت النهاردة": "No time logged today yet",
  "دوس ابدأ لما تقعد تذاكر، ووقّف لما تقوم. الوقت بيتحسب لوحده.": "Start the timer when you sit down to study and stop it when you're done.",
  "شغال دلوقتي": "Timer running",
  "جاهز تبدأ؟": "Ready to start?",
  "بدأت ${}": "Started {0}",
  "الوقت هيبدأ من الصفر": "The timer will start at zero",
  "وقّف": "Stop",
  "الحفظ بيتاح لما تفتح الصفحة بحسابك.": "Sign in to your account to save.",
  "الجلسات": "Sessions",
  "${} جلسة": "{0} sessions",
  "أول ما تبدأ وتوقّف، الجلسة هتظهر هنا بالوقت اللي قعدته.": "After you start and stop the timer, your session will show here.",
  "مجموع النهاردة": "Today's total",
  "مفيش جلسات": "No sessions",
  "الأسئلة لسه": "Questions aren't available yet",
  "كويز · ${} سؤال${}": "Quiz · {0} questions{1}",
  " · غلطت في ${}": " · {0} incorrect",
  "صح": "Correct",
  "غلط — الصح متعلّم": "Incorrect. Correct answer marked.",
  "درس ${}": "Lesson {0}",
  "دروس إكسل": "Excel lessons",
  "أيام إنجليزي": "English days",
  "جلسات جيم": "Gym sessions",
  "${} من ${}": "{0} of {1}",
  "${} يوم فاضل · لحد ${}": "{0} days left · Until {1}",
  "عدّل": "Edit",
  "الهدف": "Goal",
  "آخر ميعاد": "Deadline",
  "حفظ الهدف": "Save goal",
  "اكتب اسم الحاجة الأول": "Enter a name first",
  "اتحفظ": "Saved",
  "المسار": "Track",
  "مفيش حاجة محفوظة هنا لسه.": "Nothing saved here yet.",
  "الاسم": "Name",
  "كورس، ملف PDF، لينك": "Course, PDF, or link",
  "لينك (اختياري)": "Link (optional)",
  "ملاحظة (اختياري)": "Note (optional)",
  "ليه محفوظ": "Why it's saved",
  "ضيف للمكتبة": "Add to library",
  "نقط النهاردة": "Today's points",
  "${} نقط · خطة اليوم ${}": "{0} points · Today's plan {1}",
  "${} من ${} نقط": "{0} of {1} points",
  "لسه": "Not yet",
  "البيت": "Home",
  "الجامع": "Mosque",
  "الفجر": "Fajr",
  "ركعتان قبل": "2 before",
  "السنة:": "Sunnah:",
  "الظهر": "Dhuhr",
  "أربع قبل": "4 before",
  "ركعتان بعد": "2 after",
  "العصر": "Asr",
  "المغرب": "Maghrib",
  "العشاء": "Isha",
  "مواقيت النهاردة": "Today's prayer times",
  "طنطا ·": "Tanta ·",
  "من 5": "of 5",
  "الجاية": "Next",
  "نقط": "pts",
  "الوتر": "Witr",
  "بعد العشاء": "After Isha",
  "صلّيتها": "Prayed",
  "في الجامع: النهاردة": "At the mosque: Today",
  "· الأسبوع": "· This week",
  "صفحة": "Page",
  "سورة ${}": "Surah {0}",
  "صفحة ${} من ${}": "Page {0} of {1}",
  "باقي ${} يوم · ${} نقط": "{0} days left · {1} points",
  "نهاية صفحة ${}": "End of page {0}",
  "خلصت الورد النهاردة": "Today's reading complete",
  "خلصت الورد": "Mark reading complete",
  "تعديل الورد": "Edit reading plan",
  "صفحات في اليوم": "Pages per day",
  "ابدأ من صفحة": "Start at page",
  "اكتب حاجة الأول": "Write something first",
  "يوميات النهاردة": "Today's journal",
  "متحفظ · تعديله النهاردة بس": "Saved · Editable today only",
  "اكتب اللي تحبه، كام سطر": "Write a few lines about anything",
  "إيه اللي حصل النهاردة؟ إيه اللي اتعلمته، وإيه اللي وقف قدامك": "What happened today? What did you learn? What got in your way?",
  "احفظ": "Save",
  "${} حرف": "{0} characters",
  "اقفل السجل": "Close log",
  "آخر ${} يوم": "Last {0} days",
  "درس إكسل": "Excel lesson",
  "درسان إكسل": "Excel lessons",
  "يوم نشاط": "Active day",
  "يومان نشاط": "Active days",
  "أيام نشاط": "Active days",
  "صلاة في الجامع": "Prayer at the mosque",
  "صلاتان في الجامع": "Prayers at the mosque",
  "صلوات في الجامع": "Prayers at the mosque",
  "جلسة جيم": "Gym session",
  "جلستان جيم": "Gym sessions",
  "دقيقة مذاكرة": "Study minute",
  "دقيقتان مذاكرة": "Study minutes",
  "دقائق مذاكرة": "Study minutes",
  "نقطة": "point",
  "نقطتان": "points",
  "نقاط": "points",
  "آخر سبعة أيام": "Past 7 days",
  "مقدرتش أعمل الصورة على المتصفح ده": "Couldn't make the image in this browser",
  "صورة الأسبوع": "Weekly snapshot",
  "الأرقام من سجلك لآخر سبعة أيام، والصورة بتتعمل على تليفونك مش على سيرفر.": "The numbers come from the past seven days. The image is made on your phone.",
  "بستعد...": "Preparing…",
  "اعملها تاني": "Make it again",
  "اعمل الصورة": "Create image",
  "نزّل الصورة": "Download image",
  "سورة الكهف": "Surah Al-Kahf",
  "قرأتها · ${} نقط": "Read · {0} points",
  "${} نقط · الجمعة": "{0} points · Friday",
  "قرأتها": "Read it",
  "اقفل السورة": "Close surah",
  "اقرأ السورة": "Read surah",
  "اتصل بأهلك": "Call family",
  "مرة في الأسبوع · الجمعة · ${} نقط": "Once a week · Friday · {0} points",
  "فوق": "Move up",
  "تحت": "Move down",
  "مفيش حاجة في الطابور هنا. ضيف اللي بعده.": "Nothing in the queue yet. Add what's next.",
  "اللي بعده في المسار ده": "Next in this track",
  "الامتحان محتاج ٤ دروس عليها أسئلة من اللي خلصتهم في آخر أسبوع. عندك ${}، والأسئلة لسه بتتكتب لبقية الدروس.": "The exam needs 4 lessons with questions from the lessons you finished in the past week. You have {0}; questions for the other lessons are still being written.",
  "نتيجتك: ${} من ${}": "Your score: {0} of {1}",
  "امتحان الأسبوع · ${} سؤال": "Weekly exam · {0} questions",
  "${} نقطة لو عديت": "{0} points for passing",
  "عدّيت الأسبوع ده.": "You passed this week.",
  "لسه محتاج ٧ صح من ١٠. جرّب تاني.": "You need 7 out of 10 correct. Try again.",
  "سلّم الامتحان": "Submit exam",
  "أذكاري": "My Adhkar",
  "أهلاً": "Welcome",
  "الوضع الداكن": "Dark mode",
  "الوضع الفاتح": "Light mode",
  "الرئيسية": "Home",
  "نقط اليوم، يومياتك، وسلسلتك": "Today's points, journal, and streak",
  "مساراتي": "My tracks",
  "إكسل وإنجليزي وجيم، وهدف الشهر": "Excel, English, Gym, and your monthly goal",
  "Marketing و University و Data Analysis و Programming و English": "Marketing, University, Data Analysis, Programming, and English",
  "نقطي": "My points",
  "إجمالي النقط، وأيام ورا بعض": "Total points and consecutive days",
  "الفروض والسنن، الأذكار، وورد القرآن": "Obligatory prayers, Sunnah prayers, Adhkar, and Quran reading",
  "تمرين النهاردة وسجل التمارين": "Today's workout and workout log",
  "${} أقسام": "{0} sections",
  "كل حاجة في مكان واحد. دوس على القسم اللي عايزه.": "Everything in one place. Choose a section to open it.",
  "كورسات وشغل التسويق، خطوة خطوة.": "Marketing courses and work, step by step.",
  "موادك ومحاضراتك وتسكات الجامعة.": "Your university subjects, lectures, and assignments.",
  "Excel 67 حلقة، وكويز على كل جزء.": "67 Excel lessons, with a quiz for each topic.",
  "الكورسات والتمارين، وكورس JavaScript كامل.": "Courses, exercises, and the full JavaScript course.",
  "5 جمل + فويس نوت كل يوم.": "5 sentences and a voice note every day.",
  "كل قسم في كارت. دوس على اللي عايزه.": "Choose a card to open its section.",
  "أقسام الموقع": "Site sections",
  "أقسام النهاردة": "Today's sections",
  "نقط النهاردة، يومياتك، وسلسلتك. كل قسم من فوق في صفحته.": "Today's points, journal, and streak. Use the links above to switch sections.",
  "${} من ${} نقطة": "{0} of {1} points",
  "مهام اليوم": "Today's tasks",
  "الإجمالي:": "Total:",
  "نقطة، محسوب من اللي علّمته. النقط بتزيد لما تعلّم وبتنقص لو شلت العلامة.": "points, based on what's checked. Checking adds points; unchecking removes them.",
  "افتح الأذكار": "Open Adhkar",
  "اقفل": "Close",
  "اقرأ الباقي": "Read more",
  "ابدأ من الأول": "Start over",
  "اقفل الأذكار": "Close Adhkar",
  "5 فروض + السنن · الأذكار · الورد": "5 obligatory prayers + Sunnah · Adhkar · Quran reading",
  "الفروض والسنن، الأذكار، وورد القرآن.": "Obligatory prayers, Sunnah prayers, Adhkar, and Quran reading.",
  "الصلوات": "Prayers",
  "5 فروض + السنن": "5 obligatory prayers + Sunnah",
  "الأذكار": "Adhkar",
  "${} نقط لكل واحد": "{0} points each",
  "أذكار الصباح": "Morning Adhkar",
  "من بعد الفجر لحد طلوع الشمس": "From Fajr to sunrise",
  "أذكار المساء": "Evening Adhkar",
  "من بعد العصر لحد غروب الشمس": "From Asr to sunset",
  "ورد القرآن": "Daily Quran reading",
  "${} صفحة في اليوم": "{0} pages per day",
  "الجمعة": "Friday",
  "أقسام المذاكرة": "Study sections",
  "اكتب اسم المادة الأول": "Enter the subject name first",
  "اتضافت": "Added",
  "لسه مفيش حاجة هنا": "Nothing here yet",
  "ضيف أول مادة أو محاضرة أو تسك من الجامعة، وهتلاقيها هنا، وتعلّم عليها لما تخلصها.": "Add a subject, lecture, or assignment and check it off when you're done.",
  "اسم المادة أو المحاضرة": "Subject or lecture name",
  "مواد الجامعة": "University subjects",
  "ضيف مادة أو محاضرة": "Add a subject or lecture",
  "اكتب الاسم الأول": "Enter the name first",
  "${} من ${} جمل": "{0} of {1} sentences",
  "5 جمل + فويس نوت": "5 sentences and a voice note",
  "خمس جمل كل يوم، والفويس نوت بتاعك.": "Five sentences a day, plus your voice note.",
  "الجمل والصوت": "Sentences and audio",
  "5 جمل + فويس نوت كل يوم": "5 sentences and a voice note every day",
  "لسه مفيش جمل مسجلة النهاردة": "No sentences logged today yet",
  "اليوم الأول: ظهر وبايسبس": "Day 1: Back and biceps",
  "2 بلاطة": "2 plates",
  "9 بلاطات": "9 plates",
  "35 كجم": "35 kg",
  "40 كجم": "40 kg",
  "5 بلاطات": "5 plates",
  "25 كجم": "25 kg",
  "اليوم التاني: صدر ودراعات": "Day 2: Chest and arms",
  "20 كجم": "20 kg",
  "4 بلاطات": "4 plates",
  "8 بلاطات": "8 plates",
  "10 كجم": "10 kg",
  "10 بلاطات": "10 plates",
  "اليوم التالت: رجل": "Day 3: Legs",
  "7 بلاطات": "7 plates",
  "60 كجم": "60 kg",
  "مفيش سجل": "No record",
  "30 كجم": "30 kg",
  "اليوم الرابع: علوي": "Day 4: Upper body",
  "11 بلاطة": "11 plates",
  "اليوم الخامس: رجل كامل": "Day 5: Full lower body",
  "تسخين": "Warm-up",
  "شغل": "Working sets",
  "راحة": "Rest",
  "د": "min",
  "آخر وزن": "Last weight",
  "آخر وزن ${}": "Last weight for {0}",
  "يوم تمرين": "Workout day",
  "يوم راحة": "Rest day",
  "تمرين النهاردة وسجل التمارين.": "Today's workout and workout log.",
  "تمرين النهاردة": "Today's workout",
  "سجّل التمارين بالأرقام": "Log your workout numbers",
  "عدّ التمرين لما تخلصه": "Check off your workout when done",
  "النهاردة يوم راحة، مفيش تمرين في الخطة.": "Today is a rest day. No workout is scheduled.",
  "جدول التمرين": "Workout plan",
  "${} أيام · ${} تمرين": "{0} days · {1} exercises",
  "الجدول كامل · 5 أيام": "Full plan · 5 days",
  "جدول التمرين الكامل": "Full workout plan",
  "سيب في التانك تكرار واحد أو صفر (": "Leave one or zero reps in reserve (",
  ")، والإيقاع ثانية لثانية.": "), with a one-second tempo each way.",
  "أماكن المسار": "Track topics",
  "5 أماكن": "5 topics",
  "خمس أماكن، وكل مكان له كورساته لوحده.": "Five topics, each with its own courses.",
  "المسار كله · 5 أماكن": "Full track · 5 topics",
  "المسار متقسّم خمس أماكن، وكل مكان له كورساته لوحده:": "The track is split into five topics, each with its own courses:",
  "ثم": "then",
  "(اختياري) ثم": "(optional), then",
  "Excel هو اللي فيه كورس ومحتوى دلوقتي. الباقي جاهز يستقبل الكورسات اللي هتتحدد، وكل مكان هيفضل لوحده.": "Excel is the only topic with a course right now. The other topics are ready for courses you choose later.",
  "1 · فيه كورس كامل": "1 · Full course available",
  "الحلقات والمدة من صفحة الكورس على": "Lessons and durations are listed on",
  "، والترتيب زي بلاي ليست يوتيوب.": ", in the same order as the YouTube playlist.",
  "افتح البلاي ليست": "Open playlist",
  "4 دروس في اليوم تخلص الكورس في 17 يوم. دوس \"خلصت\" على الدرس اللي خلصته.": "At four lessons a day, you'll finish in 17 days. Mark lessons as done as you go.",
  "PDF الدروس: ${} من ${} متسجلين، والباقي لسه ناقص.": "Lesson PDFs: {0} of {1} added. The rest aren't available yet.",
  "${} من ${} · ${} دقيقة · PDF ${} من ${}": "{0} of {1} · {2} min · PDFs {3} of {4}",
  "2 · لسه ما بدأتش": "2 · Not started",
  "مكان كورسات Power BI": "Power BI courses",
  "الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.": "The courses you choose will go here. You can track each one separately.",
  "3 · اختياري": "3 · Optional",
  "مكان كورسات Tableau · اختياري": "Tableau courses · Optional",
  "مش شرط تكملة المسار، بيتفتح لو احتاجه شغل بعينه.": "You can skip this topic unless a project calls for it.",
  "4 · لسه ما بدأتش": "4 · Not started",
  "مكان كورسات SQL": "SQL courses",
  "5 · لسه ما بدأتش": "5 · Not started",
  "مكان كورسات Python": "Python courses",
  "3 مسارات": "3 tracks",
  "فين واصل في كل مسار، وإيه اللي بعده.": "See where you are in each track and what's next.",
  "من فوق لتحت": "In order",
  "الجاي: الحلقة ${} — ${}": "Next: lesson {0} ({1})",
  "الجاي: الحلقة ${}": "Next: lesson {0}",
  "${} يوم": "{0} days",
  "عادة يومية": "Daily habit",
  "آخر يوم: ${}": "Last day: {0}",
  "الجاي: 5 جمل النهاردة": "Next: 5 sentences today",
  "جلسة واحدة": "1 session",
  "آخر جلسة: ${}": "Last session: {0}",
  "الجاي: نفس تمرين 21 نوفمبر، بوزن أعلى": "Next: repeat the November 21 workout with more weight",
  "هدف لكل مسار": "One goal per track",
  "هدف الشهر": "Monthly goal",
  "سجل التمرين": "Workout log",
  "اللي بعده إيه، بالترتيب": "What's next, in order",
  "طابور الكورسات": "Course queue",
  "من دروس آخر أسبوع": "From lessons completed in the past week",
  "امتحان أسبوعي": "Weekly exam",
  "لينكات وملفات كل مسار": "Links and files for each track",
  "المكتبة": "Library",
  "من ${}": "of {0}",
  "دروس خلصت": "Lessons completed",
  "أيام نشطة": "Active days",
  "إجمالي النقط": "Total points",
  "الكورس كامل بالترتيب، من الحلقة 1 لـ": "The complete course in order, from lesson 1 to",
  "${} حلقة · ${} ساعة تقريبًا. كل حلقة لها لينك، والمربع اللي جنبها بيتحفظ في المتصفح.": "{0} lessons · About {1} hours. Each lesson has a link and a checkbox saved in this browser.",
  "من الحلقة 1 لـ ${}": "Lessons 1 to {0}",
  "البرمجة: الكورسات والتمارين، وكورس الجافاسكريبت كامل.": "Programming: courses, exercises, and the full JavaScript course.",
  "كورسات وتمارين": "Courses and exercises",
  "ضيف كورس أو تمرين": "Add a course or exercise",
  "ضيف أول كورس أو تمرين برمجة، وتعلّم عليه لما تخلصه.": "Add your first programming course or exercise, then mark it when you're done.",
  "${} نقطة": "{0} points",
  "${} نقطة في 14 يوم": "{0} points in 14 days",
  "آخر أسبوعين": "Past two weeks",
  "لسه مفيش نقط مسجلة في آخر أسبوعين. أول ما تعلّم حاجة، عمود اليوم هيتحط هنا.": "No points logged in the past two weeks. Once you check something off, today's bar will appear here.",
  "كل عمود يوم من آخر أسبوعين، وطوله نقط اليوم نفسه، محسوبة من اللي علّمته.": "Each bar shows the points earned that day from the things you checked off.",
  "إجمالي النقط، وأيام ورا بعض.": "Total points and consecutive days.",
  "أيام ورا بعض": "Consecutive days",
  "نقط النهاردة:": "Today's points:",
  "النقط محسوبة من العلامات نفسها: بتزيد لما تعلّم وبتنقص لو شلت العلامة. جدول القيم في كود الصفحة.": "Points are based on the items you mark done. Unchecking an item removes its points.",
  "ضيف كورس أو موضوع": "Add a course or topic",
  "ضيف أول كورس أو موضوع في التسويق، وتعلّم عليه لما تخلصه.": "Add your first marketing course or topic, then mark it when you're done.",
  "الصفحة بتحفظ عملك لوحدها. اتراجعت في 10 ديسمبر 2026.": "The page saves your work automatically. Last reviewed December 10, 2026."
};
function initialLanguage(): Language {
    try { return localStorage.getItem(LANGUAGE_KEY) === 'en' ? 'en' : 'ar'; } catch { return 'ar'; }
}
function ui(language: Language, phrase: string, ...values: unknown[]): string {
    if (language === 'en') {
        const key = phrase.trim();
        if (Object.prototype.hasOwnProperty.call(ENGLISH_UI, key)) {
            const translated = ENGLISH_UI[key].replace(/\{(\d+)\}/g, (_match, index) => String(values[Number(index)] ?? ''));
            return phrase.slice(0, phrase.length - phrase.trimStart().length) + translated + phrase.slice(phrase.trimEnd().length);
        }
    }
    let index = 0;
    return phrase.replace(/\$\{\}/g, () => String(values[index++] ?? ''));
}
// The number and duration are course metadata. Translate only the labels.
function lessonDetail(detail: string, language: Language): string {
    if (language === 'ar') return detail;
    const match = detail.match(/^الحلقة (\d+) · (.+)$/);
    return match ? `Lesson ${match[1]} · ${match[2].replace(/ دقيقة$/, ' min')}` : detail;
}
function useTranslator() {
    const { language } = React.useContext(LanguageContext);
    return React.useCallback((phrase: string, ...values: unknown[]) => ui(language, phrase, ...values), [language]);
}


/* The vendored drawing and animation libraries load as plain files next to this
   one; their licences sit beside them in src/vendor. */
const VivusCtor: any = typeof window !== 'undefined' ? (window as any).Vivus : null;
const lottiePlayer: any = typeof window !== 'undefined' ? (window as any).lottie : null;

type LiveItem = {
    id: string;
    title?: string;
    detail?: string;
    note?: string;
    done?: boolean;
    badge?: string;
    url?: string;
    start?: string;
    end?: string;
    pdf?: string;
    opts?: string[];
    answer?: number;
};

type Edits = {
    add: (props: Record<string, unknown>, after?: string) => string;
    update: (id: string, props: Record<string, unknown>) => void;
    remove: (id: string) => void;
};

type KitApi = {
    useLiveItems?: (collection: string) => LiveItem[];
    useFileContext?: () => { ready: boolean; isOwnerUser: boolean };
    liveListEdits?: (collection: string) => Edits;
};

const api = kit as unknown as KitApi;

function useItems(collection: string): LiveItem[] {
    const items = api.useLiveItems ? api.useLiveItems(collection) : null;
    return Array.isArray(items) ? items : [];
}

function edits(collection: string): Edits | null {
    return api.liveListEdits ? api.liveListEdits(collection) : null;
}

/* ---------- dates ---------- */

const pad = (n: number) => String(n).padStart(2, '0');

function dayKey(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function stamp(date: Date): string {
    return `${dayKey(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function isDay(value?: string): boolean {
    return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value.slice(0, 10));
}

function dayOf(value?: string): Date | null {
    if (!isDay(value)) return null;
    const [y, m, d] = (value as string).slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
}

function shift(date: Date, days: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

const DAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
const TIME_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
const TODAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
const EN_DAY_LABEL = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });
const EN_TIME_LABEL = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit' });
const EN_TODAY_LABEL = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function dayLabel(key: string, language: Language = 'ar'): string {
    const format = language === 'en' ? EN_DAY_LABEL : DAY_LABEL;
    const day = dayOf(key);
    return day ? format.format(day) : '';
}

function stampLabel(value?: string, language: Language = 'ar'): string {
    const format = language === 'en' ? EN_DAY_LABEL : DAY_LABEL;
    const clock = language === 'en' ? EN_TIME_LABEL : TIME_LABEL;
    const t = (phrase: string, ...args: unknown[]) => ui(language, phrase, ...args);
    const day = dayOf(value);
    if (!day) return '';
    const time = (value as string).slice(11, 16);
    if (!/^\d{2}:\d{2}$/.test(time)) return format.format(day);
    const [h, m] = time.split(':').map(Number);
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
    return t("${}، ${}", format.format(day), clock.format(at));
}

function firstNumber(text?: string): number {
    if (!text) return 0;
    const latin = text.replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
    const match = latin.match(/\d+/);
    return match ? Number(match[0]) : 0;
}

/* ---------- course map ---------- */

type Chapter = { id: string; name: string; count: number; minutes: number };

const CHAPTERS: Chapter[] = [
    { id: 'ex-basics', name: 'الأساسيات', count: 3, minutes: 33 },
    { id: 'ex-lookup', name: 'المعادلات الشرطية والبحث', count: 7, minutes: 70 },
    { id: 'ex-data', name: 'التنقية وترتيب البيانات', count: 7, minutes: 62 },
    { id: 'ex-pivot', name: 'الجداول الديناميكية', count: 4, minutes: 63 },
    { id: 'ex-charts', name: 'الرسوم والتنسيق', count: 10, minutes: 81 },
    { id: 'ex-dates', name: 'التواريخ والنصوص', count: 5, minutes: 44 },
    { id: 'ex-formulas', name: 'معادلات متقدمة والتحليل', count: 11, minutes: 117 },
    { id: 'ex-reports', name: 'التقارير والمشاريع', count: 4, minutes: 82 },
    { id: 'ex-tools', name: 'أدوات الجداول', count: 5, minutes: 43 },
    { id: 'ex-hacks', name: 'حيل واختصارات', count: 10, minutes: 95 },
    { id: 'ex-macros', name: 'الماكرو', count: 1, minutes: 10 },
];

const EXCEL_LESSONS = 67;
const LESSON_IDS = Array.from({ length: EXCEL_LESSONS }, (_, index) => `l${String(index + 1).padStart(2, '0')}`);

function countDone(items: LiveItem[]): number {
    return items.filter((item) => item.done === true).length;
}

function firstOpen(items: LiveItem[]): LiveItem | undefined {
    return items.find((item) => item.done !== true);
}

function useExcel() {
    const groups = CHAPTERS.map((chapter) => useItems(chapter.id));
    const items = groups.flat();
    const ordered = React.useMemo(
        () => [...items].sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1))),
        [items],
    );
    const byId = new Map(items.map((item) => [item.id, item]));
    const nextId = LESSON_IDS.find((id) => byId.get(id)?.done !== true) ?? LESSON_IDS[0];
    const next = byId.get(nextId);
    return {
        groups,
        items,
        ordered,
        done: countDone(items),
        total: items.length || EXCEL_LESSONS,
        nextNumber: Number(nextId.slice(1)),
        nextTitle: next?.title ?? '',
    };
}

/* ---------- streak ---------- */

function useActiveDays(lessons: LiveItem[], gym: LiveItem[], english: LiveItem[], plan: LiveItem[] = [], prayerlog: LiveItem[] = []): Set<string> {
    const days = new Set<string>();
    prayerlog.forEach((item) => {
        if (!isDay(item.badge)) return;
        const key = (item.badge as string).slice(0, 10);
        const prayed = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].some((name) => String(item[name] ?? '') !== '');
        if (prayed) days.add(key);
    });
    plan.forEach((item) => {
        if (item.done === true && isDay(item.detail)) days.add((item.detail as string).slice(0, 10));
    });
    lessons.forEach((item) => {
        if (item.done === true && isDay(item.badge)) days.add((item.badge as string).slice(0, 10));
    });
    gym.forEach((item) => {
        if (isDay(item.badge)) days.add((item.badge as string).slice(0, 10));
    });
    english.forEach((item) => {
        if (!isDay(item.detail)) return;
        const key = (item.detail as string).slice(0, 10);
        if (item.badge === 'voice' || item.badge === 'mistake') days.add(key);
        else if (item.done === true) days.add(key);
    });
    return days;
}

function streakOf(days: Set<string>) {
    const sorted = [...days].sort();
    let longest = 0;
    let run = 0;
    let previous: string | null = null;
    sorted.forEach((key) => {
        const day = dayOf(key);
        if (!day) return;
        run = previous && dayKey(shift(dayOf(previous) as Date, 1)) === key ? run + 1 : 1;
        longest = Math.max(longest, run);
        previous = key;
    });
    const today = new Date();
    const todayKey = dayKey(today);
    let cursor = days.has(todayKey) ? todayKey : dayKey(shift(today, -1));
    let current = 0;
    while (days.has(cursor)) {
        current += 1;
        const day = dayOf(cursor) as Date;
        cursor = dayKey(shift(day, -1));
    }
    return { current, longest, activeToday: days.has(todayKey) };
}

function weekStartOf(date: Date): Date {
    const back = (date.getDay() + 1) % 7;
    return shift(date, -back);
}

/* ---------- activity map, sessions, plan ---------- */

const TRACKS: { key: string; name: string }[] = [
    { key: 'excel', name: 'إكسل' },
    { key: 'english', name: 'إنجليزي' },
    { key: 'gym', name: 'جيم' },
];

const MAX_SESSION_MINUTES = 180;

function minutesOf(value?: string): number {
    return firstNumber(value);
}

function useActivityScores(lessons: LiveItem[], gym: LiveItem[], english: LiveItem[], plan: LiveItem[], sessions: LiveItem[], prayerlog: LiveItem[] = [], wirdlog: LiveItem[] = []) {
    return React.useMemo(() => {
        const scores = new Map<string, number>();
        const bump = (key: string, amount: number) => scores.set(key, (scores.get(key) || 0) + amount);
        lessons.forEach((item) => {
            if (item.done === true && isDay(item.badge)) bump((item.badge as string).slice(0, 10), 1);
        });
        gym.forEach((item) => {
            if (isDay(item.badge)) bump((item.badge as string).slice(0, 10), 2);
        });
        english.forEach((item) => {
            if (!isDay(item.detail)) return;
            const key = (item.detail as string).slice(0, 10);
            if (item.badge === 'voice' || item.badge === 'mistake') bump(key, 1);
            else if (item.done === true) bump(key, 1);
        });
        plan.forEach((item) => {
            if (item.done === true && isDay(item.detail)) bump((item.detail as string).slice(0, 10), 1);
        });
        sessions.forEach((item) => {
            const minutes = minutesOf(item.detail);
            if (isDay(item.badge) && minutes > 0) bump((item.badge as string).slice(0, 10), Math.max(1, Math.round(minutes / 30)));
        });
        prayerlog.forEach((item) => {
            if (isDay(item.badge) && prayerPoints(item) > 0) bump((item.badge as string).slice(0, 10), 1);
        });
        wirdlog.forEach((item) => {
            if (isDay(item.badge)) bump((item.badge as string).slice(0, 10), 1);
        });
        return scores;
    }, [lessons, gym, english, plan, sessions, prayerlog, wirdlog]);
}

function levelOf(score: number): number {
    if (score <= 0) return 0;
    if (score <= 2) return 1;
    if (score <= 4) return 2;
    if (score <= 7) return 3;
    return 4;
}

function useYearCells(scores: Map<string, number>) {
    return React.useMemo(() => {
        const now = new Date();
        const today = dayKey(now);
        const cells: { key: string; level: number; future: boolean }[] = [];
        let day = new Date(now.getFullYear(), 0, 1);
        const end = new Date(now.getFullYear(), 11, 31);
        while (day <= end) {
            const key = dayKey(day);
            cells.push({ key, level: levelOf(scores.get(key) || 0), future: key > today });
            day = shift(day, 1);
        }
        return cells;
    }, [scores]);
}

function useSessionStats(sessions: LiveItem[]) {
    return React.useMemo(() => {
        const today = dayKey(new Date());
        const start = weekStartOf(new Date());
        const now = new Date();
        const todayByTrack = new Map<string, number>();
        const weekByTrack = new Map<string, number>();
        sessions.forEach((item) => {
            const minutes = minutesOf(item.detail);
            if (!isDay(item.badge) || minutes <= 0) return;
            const key = (item.badge as string).slice(0, 10);
            const track = item.title || '';
            if (key === today) todayByTrack.set(track, (todayByTrack.get(track) || 0) + minutes);
            const date = dayOf(key);
            if (date && date >= start && date <= now) weekByTrack.set(track, (weekByTrack.get(track) || 0) + minutes);
        });
        return { todayByTrack, weekByTrack };
    }, [sessions]);
}

function runningSession(sessions: LiveItem[], track: string) {
    return sessions.find((item) => item.title === track && !!item.start && minutesOf(item.detail) === 0);
}

function elapsedMinutes(startIso?: string): number {
    if (!startIso) return 0;
    const started = new Date(startIso).getTime();
    if (!Number.isFinite(started)) return 0;
    return Math.max(0, Math.floor((Date.now() - started) / 60000));
}

/* He trains weekly; with no history yet, his day one was a Friday and the plan was to repeat it. */
function isTrainingDay(gym: LiveItem[], date: Date): boolean {
    const counts = new Map<number, number>();
    gym.forEach((item) => {
        const day = dayOf(item.badge);
        if (day) counts.set(day.getDay(), (counts.get(day.getDay()) || 0) + 1);
    });
    if (counts.size === 0) return date.getDay() === 5;
    let best = -1;
    let bestCount = 0;
    counts.forEach((count, weekday) => {
        if (count > bestCount) { best = weekday; bestCount = count; }
    });
    return date.getDay() === best;
}

/* ---------- motion ---------- */

const calmMotion = () => typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The number the page shows while a total changes: it counts to the real value
   and stops there, so what is on screen is always the recorded number. */
function useCountUp(target: number, ms = 400): number {
    const [shown, setShown] = React.useState(target);
    const shownRef = React.useRef(target);
    React.useEffect(() => {
        const put = (value: number) => {
            shownRef.current = value;
            setShown(value);
        };
        const from = shownRef.current;
        if (calmMotion() || from === target || ms <= 0) {
            put(target);
            return;
        }
        let frame = 0;
        const began = Date.now();
        const step = () => {
            const part = Math.min(1, (Date.now() - began) / ms);
            if (part >= 1) {
                put(target);
                return;
            }
            const eased = 1 - Math.pow(1 - part, 3);
            put(Math.round(from + (target - from) * eased));
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [target, ms]);
    return shown;
}

/* Each character carries its own key, so only the digits that change are redrawn
   and only they play the little roll. */
function Ticker({ text }: { text: string }) {
    return <>{[...text].map((letter, index) => <span className="rm-digit" key={`${index}-${letter}`}>{letter}</span>)}</>;
}

/* Isometric line figures from hairline (MIT), vendored into the page: they draw
   themselves into this element and loop while nobody is pointing at them. */
type FigureName = 'stack' | 'slow' | 'rebuild' | 'sieve' | 'rail' | 'branches';
const FIGURES: Record<FigureName, (el: HTMLElement, options?: { play?: boolean; intensity?: number; theme?: 'auto' | 'light' | 'dark' }) => { destroy: () => void }> = {
    stack: hairlineStack,
    slow: hairlineSlow,
    rebuild: hairlineRebuild,
    sieve: hairlineSieve,
    rail: hairlineRail,
    branches: hairlineBranches
};

function Figure({ name, className }: { name: FigureName; className?: string }) {
    const host = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        const drawn = FIGURES[name](element, { play: true, intensity: 0.5, theme: 'light' });
        /* Vivus (MIT) traces the figure's own lines once, so it arrives drawn
           instead of appearing. The dashes it leaves are cleared the moment it
           lands, or the figure's own morphing would look cut off. */
        let tracer: { destroy?: () => void } | null = null;
        const svg = element.querySelector('svg');
        if (svg && VivusCtor && !calmMotion()) {
            try {
                tracer = new VivusCtor(svg, {
                    type: 'delayed',
                    duration: 90,
                    start: 'autoplay',
                    animTimingFunction: VivusCtor.EASE_OUT,
                    pathTimingFunction: VivusCtor.EASE_OUT
                }, () => {
                    svg.querySelectorAll('path, ellipse, circle, line, polygon').forEach((shape) => {
                        const node = shape as SVGElement;
                        node.style.strokeDasharray = '';
                        node.style.strokeDashoffset = '';
                        node.style.fillOpacity = '';
                    });
                });
            } catch (error) {
                tracer = null;
            }
        }
        return () => {
            try { tracer?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            drawn.destroy();
        };
    }, [name]);
    return <div className={className ? `rm-figure ${className}` : 'rm-figure'} ref={host} aria-hidden="true" />;
}

/* The one figure that is not a hairline drawing: a calm loop built as a Lottie
   asset in the same ink, played by the MIT lottie-web light runtime. */
function LoopMark({ className }: { className?: string }) {
    const host = React.useRef<HTMLSpanElement | null>(null);
    React.useEffect(() => {
        const element = host.current;
        if (!element || !lottiePlayer) return;
        let animation: any = null;
        try {
            animation = lottiePlayer.loadAnimation({
                container: element,
                renderer: 'svg',
                loop: true,
                autoplay: !calmMotion(),
                animationData: PULSE
            });
            if (calmMotion()) {
                animation.addEventListener('DOMLoaded', () => animation.goToAndStop(0, true));
            }
        } catch (error) {
            animation = null;
        }
        return () => {
            try { animation?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, []);

    return <span className={className ? `rm-figure rm-loop ${className}` : 'rm-figure rm-loop'} ref={host} aria-hidden="true" />;
}

/* Section marks: Phosphor duotone icons (MIT), one accent colour each, so a
   page's header shows the thing the page is about. Decorative only. */
function SectionMark({ name, color, className }: { name: SectionIconName; color: string; className?: string }) {
    const icon = SECTION_ICONS[name];
    if (!icon) return null;
    return <span className={className ? `rm-figure rm-sect ${className}` : 'rm-figure rm-sect'} style={{ color }} aria-hidden="true">
        <svg viewBox={icon.viewBox} fill="currentColor" focusable="false" dangerouslySetInnerHTML={{ __html: icon.body }} />
    </span>;
}

/* One wrapper per page: it mounts fresh on every move, which is what lets the
   page slide in and the cards follow it one after another. */
function Page({ children, className }: { children: React.ReactNode; className?: string }) {
    return <div className={className ? `rm-page ${className}` : 'rm-page'}>{children}</div>;
}

/* ---------- shared bits ---------- */

function TrackBar({ value }: { value: number }) {
    const width = Math.max(0, Math.min(100, Math.round(value * 100)));
    return <div className="rm-bar" aria-hidden="true"><span style={{ width: `${width}%` }} /></div>;
}

function Track({ name, value, note, share, main, extra }: { name: string; value: string; note: string; share?: number; main?: boolean; extra?: React.ReactNode }) {
    return <div className={main ? 'rm-track is-main' : 'rm-track'}>
        <div className="rm-track-head">
            <span className="rm-track-name">{name}</span>
            <span className="rm-track-value">{value}</span>
        </div>
        {typeof share === 'number' ? <TrackBar value={share} /> : null}
        <p className="rm-track-note">{note}</p>
        {extra}
    </div>;
}

/* One tappable control per row: records the moment, or takes it back. */
function PdfSlot({ item }: { item: LiveItem }) {
    const t = useTranslator();
    const href = item.pdf || item.url || '';
    const has = /^https?:\/\//.test(href);
    if (has) {
        return <a className="rm-pdfslot is-set" href={href} target="_blank" rel="noreferrer"><bdi>PDF</bdi><span>{t("الدرس")}</span></a>;
    }
    return <span className="rm-pdfslot is-empty"><bdi>PDF</bdi><span>{t("الدرس")}</span><span className="rm-pdf-state">{t("لسه ناقص")}</span></span>;
}

function DoneRow({ collection, item, owner, openLabel = 'خلصت', doneLabel = 'تم', hideDetail = false, points, pdfSlot = false, children }: { collection: string; item: LiveItem; owner: boolean; openLabel?: string; doneLabel?: string; hideDetail?: boolean; points?: number; pdfSlot?: boolean; children?: React.ReactNode }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const done = item.done === true;
    const toggle = () => {
        const target = edits(collection);
        if (!target) return;
        if (done) target.update(item.id, { done: false, badge: null });
        else target.update(item.id, { done: true, badge: stamp(new Date()) });
    };
    const pdf = item.url && /^https?:\/\//.test(item.url) ? item.url : '';
    const meta: string[] = [];
    if (!hideDetail && item.detail) meta.push(pdfSlot ? lessonDetail(item.detail, lang) : item.detail);
    if (typeof points === 'number' && points > 0) meta.push(t("${} نقط", points));
    if (done) {
        const when = stampLabel(item.badge, lang);
        if (when) meta.push(t("تم ${}", when));
    }
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <button
            type="button"
            className={done ? 'rm-chip is-done' : 'rm-chip'}
            onClick={toggle}
            disabled={!owner}
            aria-pressed={done}
            aria-label={`${item.title || ''} — ${done ? t("إلغاء") : t(openLabel)}`}
        >{t(done ? doneLabel : openLabel)}</button>
        <div className="rm-row-body">
            <span className="rm-title">{item.title}</span>
            <span className="rm-meta">
                {meta.join(' · ')}
                {pdf && !pdfSlot ? <>{meta.length ? ' · ' : ''}<a className="rm-pdf" href={pdf} target="_blank" rel="noreferrer">PDF</a></> : null}
            </span>
            {pdfSlot ? <PdfSlot item={item} /> : null}
            {children}
        </div>
    </div>;
}

/* Ticks on the JavaScript lessons. Each lesson has a finger-sized box, and
   each week has one too: the week box turns green on its own once every lesson
   in it is ticked, and tapping it marks (or clears) the whole week. Everything
   is kept in this browser, keyed by the lesson's own id and the week number, so
   it survives the list being grouped into weeks. */
const JS_TICK_KEY = 'rm-js-done';
const JS_WEEK_KEY = 'rm-js-week';
/* The day each JS lesson was ticked. Ticks made before this existed have no
   entry here: they stay ticked, and they add nothing to the streak. */
const JS_WHEN_KEY = 'rm-js-when';

function readStore(key: string): Record<string, boolean> {
    try {
        const raw = window.localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed as Record<string, boolean> : {};
    } catch {
        return {};
    }
}

function writeStore(key: string, value: Record<string, boolean>) {
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        /* private mode or a full store: the tick still shows for this visit */
    }
}

function TickBox({ done, label, onToggle }: { done: boolean; label: string; onToggle: () => void }) {
    return <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={label}
        onClick={onToggle}
        style={{
            order: 2,
            flex: 'none',
            display: 'grid',
            placeItems: 'center',
            width: 44,
            height: 44,
            padding: 0,
            borderRadius: 12,
            border: `1.5px solid ${done ? 'var(--rm-mint)' : 'var(--rm-mist)'}`,
            background: done ? 'var(--rm-mint)' : 'var(--rm-card)',
            color: done ? 'var(--rm-on-mint, var(--rm-ink))' : 'transparent',
            cursor: 'pointer',
            transition: 'background 160ms ease, border-color 160ms ease'
        }}
    >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
            <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>;
}

function LessonRow({ item, done, onToggle, children }: { item: LiveItem; done: boolean; onToggle: () => void; children?: React.ReactNode }) {
    const { language } = React.useContext(LanguageContext);
    const t = useTranslator();
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <TickBox done={done} label={`${item.title || ''} — ${done ? t("شيل العلامة") : t("علّم إن الحلقة خلصت")}`} onToggle={onToggle} />
        <div className="rm-row-body">
            <span className="rm-title">{item.title}</span>
            {item.detail ? <span className="rm-meta">{lessonDetail(item.detail, language)}</span> : null}
            {children}
        </div>
    </div>;
}

type JsWeek = { week: number; name: string; from: number; to: number; items: LiveItem[] };

/* Elzero's own split of the 188 lessons into 22 weeks: the week names and the
   lesson ranges are his, not ours. */
const JS_WEEKS: { week: number; name: string; from: number; to: number }[] = [
    { week: 1, name: 'الأسبوع الأول', from: 1, to: 9 },
    { week: 2, name: 'الأسبوع الثاني', from: 10, to: 17 },
    { week: 3, name: 'الأسبوع الثالث', from: 18, to: 22 },
    { week: 4, name: 'الأسبوع الرابع', from: 23, to: 30 },
    { week: 5, name: 'الأسبوع الخامس', from: 31, to: 39 },
    { week: 6, name: 'الأسبوع السادس', from: 40, to: 47 },
    { week: 7, name: 'الأسبوع السابع', from: 48, to: 56 },
    { week: 8, name: 'الأسبوع الثامن', from: 57, to: 63 },
    { week: 9, name: 'الأسبوع التاسع', from: 64, to: 70 },
    { week: 10, name: 'الأسبوع العاشر', from: 71, to: 78 },
    { week: 11, name: 'الأسبوع الحادي عشر', from: 79, to: 85 },
    { week: 12, name: 'الأسبوع الثاني عشر', from: 86, to: 93 },
    { week: 13, name: 'الأسبوع الثالث عشر', from: 94, to: 101 },
    { week: 14, name: 'الأسبوع الرابع عشر', from: 102, to: 110 },
    { week: 15, name: 'الأسبوع الخامس عشر', from: 111, to: 114 },
    { week: 16, name: 'الأسبوع السادس عشر', from: 115, to: 122 },
    { week: 17, name: 'الأسبوع السابع عشر', from: 123, to: 133 },
    { week: 18, name: 'الأسبوع الثامن عشر', from: 134, to: 146 },
    { week: 19, name: 'الأسبوع التاسع عشر', from: 147, to: 158 },
    { week: 20, name: 'الأسبوع العشرين', from: 159, to: 168 },
    { week: 21, name: 'الأسبوع الواحد والعشرين', from: 169, to: 178 },
    { week: 22, name: 'الأسبوع الثاني والعشرين', from: 179, to: 188 },
];

function jsWeeks(items: LiveItem[]): JsWeek[] {
    return JS_WEEKS.map((week) => ({ ...week, items: items.slice(week.from - 1, week.to) }));
}

function JsLessonList({ items }: { items: LiveItem[] }) {
    const t = useTranslator();
    const [ticks, setTicks] = React.useState<Record<string, boolean>>(() => {
        const saved = readStore(JS_TICK_KEY);
        const out: Record<string, boolean> = {};
        items.forEach((item) => { if (item.done === true || saved[item.id] === true) out[item.id] = true; });
        return out;
    });
    const [weeks, setWeeks] = React.useState<Record<string, boolean>>(() => readStore(JS_WEEK_KEY));
    const weekList = React.useMemo(() => jsWeeks(items), [items]);

    const [, setWhen] = React.useState<Record<string, string>>(() => readStore(JS_WHEN_KEY));

    const setTick = (id: string, on: boolean) => setTicks((current) => {
        const next = { ...current };
        if (on) next[id] = true;
        else delete next[id];
        writeStore(JS_TICK_KEY, next);
        return next;
    });
    const markWhen = (ids: string[], on: boolean) => setWhen((current) => {
        const next = { ...current };
        const today = dayKey(new Date());
        ids.forEach((id) => { if (on) next[id] = today; else delete next[id]; });
        writeStore(JS_WHEN_KEY, next);
        return next;
    });

    const setWeek = (week: JsWeek, on: boolean) => {
        setWeeks((current) => {
            const next = { ...current };
            if (on) next[String(week.week)] = true;
            else delete next[String(week.week)];
            writeStore(JS_WEEK_KEY, next);
            return next;
        });
        setTicks((current) => {
            const next = { ...current };
            week.items.forEach((item) => {
                if (on) next[item.id] = true;
                else delete next[item.id];
            });
            writeStore(JS_TICK_KEY, next);
            return next;
        });
    };

    const isGreen = (week: JsWeek) => week.items.length > 0
        && (weeks[String(week.week)] === true || week.items.every((item) => ticks[item.id] === true));

    const earnedWeeks = weekList.filter((week) => week.items.length > 0 && week.items.every((item) => ticks[item.id] === true));
    const xp = earnedWeeks.length * 100;
    const level = 1 + Math.floor(earnedWeeks.length / 3);
    return <>
        <div className="rm-js-rewards" style={{ border: '1px solid var(--rm-mist)', borderRadius: 16, background: 'var(--rm-paper)', padding: 14, marginBottom: 10, display: 'grid', gap: 8 }}>
            <strong>{t("إنجازات JavaScript")}</strong>
            <div aria-live="polite" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px' }}>
                <span>{t("المستوى ")}<bdi>{level}</bdi></span>
                <span><bdi>{xp} XP</bdi></span>
                <span>{t("${} شارات", earnedWeeks.length)}</span>
            </div>
            <small>{t("كل أسبوع كامل = 100 XP. مستوى جديد كل 3 أسابيع.")}</small>
        </div>
        <div style={{ border: '1px solid var(--rm-mist)', borderRadius: 16, background: 'var(--rm-card)', padding: 12, marginBottom: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {weekList.map((week) => {
                    const green = isGreen(week);
                    /* A ring around the square, filled by the share of that week's
                       lessons he has ticked. The square still means "done", the
                       ring means "how far in". */
                    const ticked = week.items.filter((item) => ticks[item.id] === true).length;
                    const pct = week.items.length ? ticked / week.items.length : 0;
                    const round = 2 * Math.PI * 21;
                    return <button
                        key={week.week}
                        type="button"
                        role="checkbox"
                        aria-checked={green}
                        title={t("الأسبوع ${} · من الحلقة ${} لـ ${}", week.week, week.from, week.to)}
                        aria-label={t("الأسبوع ${}، من الحلقة ${} لـ ${} — ${}%${}", week.week, week.from, week.to, Math.round(pct * 100), green ? t('، خلص') : '')}
                        onClick={() => { setWeek(week, !green); markWhen(week.items.map((item) => item.id), !green); }}
                        style={{
                            position: 'relative',
                            width: 48,
                            height: 48,
                            padding: 0,
                            border: 0,
                            background: 'transparent',
                            font: 'inherit',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <svg viewBox="0 0 48 48" width={48} height={48} aria-hidden="true" focusable="false" style={{ position: 'absolute', inset: 0 }}>
                            <circle cx={24} cy={24} r={21} fill={green ? 'var(--rm-mint)' : 'var(--rm-paper)'} stroke="var(--rm-mist)" strokeWidth={2} />
                            <circle
                                cx={24} cy={24} r={21}
                                fill="none"
                                stroke="var(--rm-mint-deep)"
                                strokeWidth={2.5}
                                strokeLinecap="round"
                                strokeDasharray={round}
                                strokeDashoffset={round * (1 - pct)}
                                transform="rotate(-90 24 24)"
                                style={{ transition: 'stroke-dashoffset 200ms ease' }}
                            />
                        </svg>
                        <span style={{ position: 'relative', fontSize: 15, fontWeight: 600, color: green ? 'var(--rm-on-mint, var(--rm-ink))' : 'var(--rm-slate)' }}>{week.week}</span>
                    </button>;
                })}
            </div>
        </div>
        {weekList.map((week) => {
            const ticked = week.items.filter((item) => ticks[item.id] === true).length;
            const green = isGreen(week);
            return <div key={week.week}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, padding: '18px 0 6px', borderTop: '1px solid var(--rm-mist)' }}>
                    <span style={{ fontSize: 16, fontWeight: 600 }}>{t(week.name)}</span>
                    <span style={{ fontSize: 13, color: 'var(--rm-slate)' }}>{t("الحلقات ")}<bdi dir="ltr">{`${week.from}-${week.to}`}</bdi></span>
                    <span style={{ marginInlineStart: 'auto', fontSize: 13, fontWeight: green ? 600 : 400, color: green ? 'var(--rm-mint-deep)' : 'var(--rm-slate)' }}><bdi dir="ltr">{`${ticked} / ${week.items.length}`}</bdi></span>
                </div>
                {ticked === week.items.length && ticked > 0 && (
                    <span className="rm-js-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginBlockEnd: 8, border: '1px solid var(--rm-mist)', borderRadius: 99, padding: '2px 10px', color: 'var(--rm-mint-deep)', fontSize: 12, fontWeight: 600 }}>
                        <span aria-hidden="true">★</span>{t(" شارة الأسبوع المكتمل")}</span>
                )}
                <div className="rm-list rm-anim">
                    {week.items.map((item) => <LessonRow key={item.id} item={item} done={ticks[item.id] === true} onToggle={() => { const on = ticks[item.id] !== true; setTick(item.id, on); markWhen([item.id], on); }}>
                        <a className="rm-pdf" href={String(item.video || '')} target="_blank" rel="noreferrer">{t("الفيديو")}</a>
                    </LessonRow>)}
                </div>
            </div>;
        })}
    </>;
}

/* ---------- streak card ---------- */

function StreakCard({ current, longest, activeToday }: { current: number; longest: number; activeToday: boolean }) {
    const t = useTranslator();
    return <div className="rm-streak">
        <div className="rm-streak-main">
            <span className="rm-streak-num">{current}</span>
            <span className="rm-streak-label">{t("يوم ورا بعض")}</span>
        </div>
        <div className="rm-streak-side">
            <span className="rm-streak-long">{t("أطول سلسلة: ")}{longest}{t(" يوم")}</span>
            <span className={activeToday ? 'rm-streak-today is-active' : 'rm-streak-today'}>
                {activeToday ? t("النهاردة محسوب") : t("لسه محتاج حاجة النهاردة")}
            </span>
        </div>
    </div>;
}

/* ---------- gym ---------- */

function parseSets(detail?: string) {
    const match = (detail || '').match(/(\d+)\s*[×x]\s*(\d+)\s*·\s*([\d.]+)/);
    return match ? { sets: match[1], reps: match[2], weight: match[3] } : { sets: '', reps: '', weight: '' };
}

function GymLog({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const [exercise, setExercise] = React.useState('');
    const [sets, setSets] = React.useState('');
    const [reps, setReps] = React.useState('');
    const [weight, setWeight] = React.useState('');
    const [note, setNote] = React.useState('');
    const [status, setStatus] = React.useState('');

    const history = [...items].sort((a, b) => String(b.badge).localeCompare(String(a.badge)));
    const lastByExercise = new Map<string, LiveItem>();
    history.forEach((item) => {
        const name = (item.title || '').trim();
        if (name && !lastByExercise.has(name)) lastByExercise.set(name, item);
    });
    const known = [...lastByExercise.keys()].slice(0, 8);
    const current = exercise.trim() ? lastByExercise.get(exercise.trim()) : undefined;

    const fill = (item: LiveItem) => {
        setExercise(item.title || '');
        const parsed = parseSets(item.detail);
        setSets(parsed.sets);
        setReps(parsed.reps);
        setWeight(parsed.weight);
        setStatus('');
    };

    const save = () => {
        const name = exercise.trim();
        if (!name) { setStatus('اكتب اسم التمرين الأول'); return; }
        const parts: string[] = [];
        if (sets.trim() && reps.trim()) parts.push(`${sets.trim()}×${reps.trim()}`);
        if (weight.trim()) parts.push(t("${} كجم", weight.trim()));
        const target = edits('gym');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({
            title: name,
            detail: parts.join(' · '),
            badge: dayKey(new Date()),
            note: note.trim(),
        });
        setNote('');
        setStatus('اتسجل');
    };

    const remove = (id: string) => {
        const target = edits('gym');
        if (target) target.remove(id);
    };

    return <>
        <div className="rm-form">
            <label className="rm-field rm-field-wide">
                <span className="rm-label">{t("التمرين")}</span>
                <input className="rm-input" value={exercise} onChange={(event) => setExercise(event.target.value)} placeholder={t("اسم التمرين")} />
            </label>
            <div className="rm-field-row">
                <label className="rm-field">
                    <span className="rm-label">{t("سِتات")}</span>
                    <input className="rm-input" inputMode="numeric" value={sets} onChange={(event) => setSets(event.target.value)} placeholder="3" />
                </label>
                <label className="rm-field">
                    <span className="rm-label">{t("عدّات")}</span>
                    <input className="rm-input" inputMode="numeric" value={reps} onChange={(event) => setReps(event.target.value)} placeholder="10" />
                </label>
                <label className="rm-field">
                    <span className="rm-label">{t("وزن")}</span>
                    <input className="rm-input" inputMode="decimal" value={weight} onChange={(event) => setWeight(event.target.value)} placeholder="40" />
                </label>
            </div>
            <label className="rm-field rm-field-wide">
                <span className="rm-label">{t("ملاحظة")}</span>
                <input className="rm-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder={t("اختياري")} />
            </label>
            {current
                ? <p className="rm-last">{t("آخر مرة ")}{exercise.trim()}: {current.detail || t("من غير أرقام")}{current.badge ? ` · ${dayLabel(current.badge, lang)}` : ''}</p>
                : history[0]
                    ? <p className="rm-last">{t("آخر مرة ")}{history[0].title}: {history[0].detail || t("من غير أرقام")}{history[0].badge ? ` · ${dayLabel(history[0].badge, lang)}` : ''}</p>
                    : null}
            <div className="rm-actions">
                <button type="button" className="rm-save" onClick={save} disabled={!owner}>{t("سجّل التمرين")}</button>
                {status ? <span className="rm-status">{t(status)}</span> : null}
            </div>
        </div>

        {known.length > 0 ? <div className="rm-quick">
            {known.map((name) => {
                const last = lastByExercise.get(name) as LiveItem;
                return <button key={name} type="button" className="rm-quick-chip" onClick={() => fill(last)} disabled={!owner}>
                    <span className="rm-quick-name">{name}</span>
                    <span className="rm-quick-last">{last.detail || '—'}</span>
                </button>;
            })}
        </div> : <p className="rm-empty">{t("أول تمرين تسجله هيبقى هو اللي بيظهر جنب كل تمرين بعده.")}</p>}

        {history.length > 0 ? <div className="rm-hist rm-anim">
            {history.slice(0, 10).map((item) => <div key={item.id} className="rm-hist-row">
                <span className="rm-hist-date">{dayLabel(item.badge, lang)}</span>
                <span className="rm-hist-body">
                    <span className="rm-title">{item.title}</span>
                    <span className="rm-meta">{item.detail}{item.note ? ` · ${item.note}` : ''}</span>
                </span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
        </div> : null}
    </>;
}

/* ---------- english ---------- */

function EnglishDay({ day, items, owner }: { day: string; items: LiveItem[]; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const sentences = items.filter((item) => item.badge !== 'voice' && item.badge !== 'mistake');
    const voice = items.filter((item) => item.badge === 'voice');
    const mistakes = items.filter((item) => item.badge === 'mistake');
    const [sentence, setSentence] = React.useState('');
    const [voiceText, setVoiceText] = React.useState('');
    const [mistakeText, setMistakeText] = React.useState('');

    const addSentence = () => {
        const text = sentence.trim();
        if (!text) return;
        const target = edits('english');
        if (!target) return;
        target.add({ title: text, detail: day, badge: 'sentence' });
        setSentence('');
    };
    const addNote = (kind: 'voice' | 'mistake', text: string, clear: () => void) => {
        const value = text.trim();
        if (!value) return;
        const target = edits('english');
        if (!target) return;
        target.add({ title: value, detail: day, badge: kind });
        clear();
    };
    const remove = (id: string) => {
        const target = edits('english');
        if (target) target.remove(id);
    };

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{day === dayKey(new Date()) ? t("النهاردة") : dayLabel(day, lang)}</span>
            <span className="rm-card-meta">{sentences.filter((item) => item.done === true).length}{t(" من ")}{sentences.length}{t(" جملة اتقالت")}</span>
        </div>

        {sentences.length === 0 ? <p className="rm-empty">{t("لسه مفيش جمل لليوم ده.")}</p> : <div className="rm-sent">
            {sentences.map((item) => <DoneRow key={item.id} collection="english" item={item} owner={owner} openLabel={t("قلتها")} doneLabel={t("اتقالت")} hideDetail />)}
        </div>}

        <div className="rm-add-row">
            <input className="rm-input" value={sentence} onChange={(event) => setSentence(event.target.value)} placeholder={t("ضيف جملة")} />
            <button type="button" className="rm-add" onClick={addSentence} disabled={!owner}>{t("ضيف")}</button>
        </div>

        <div className="rm-note-block">
            <span className="rm-label">{t("ملاحظة الفويس")}</span>
            {voice.map((item) => <div key={item.id} className="rm-note-row">
                <span className="rm-note-text">{item.title}</span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
            <div className="rm-add-row">
                <input className="rm-input" value={voiceText} onChange={(event) => setVoiceText(event.target.value)} placeholder={t("إيه اللي اشتغل في الفويس؟")} />
                <button type="button" className="rm-add" onClick={() => addNote('voice', voiceText, () => setVoiceText(''))} disabled={!owner}>{t("حفظ")}</button>
            </div>
        </div>

        <div className="rm-note-block">
            <span className="rm-label">{t("غلطات اتصححت")}</span>
            {mistakes.map((item) => <div key={item.id} className="rm-note-row">
                <span className="rm-note-text">{item.title}</span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
            <div className="rm-add-row">
                <input className="rm-input" value={mistakeText} onChange={(event) => setMistakeText(event.target.value)} placeholder={t("غلطة واتصلحت")} />
                <button type="button" className="rm-add" onClick={() => addNote('mistake', mistakeText, () => setMistakeText(''))} disabled={!owner}>{t("حفظ")}</button>
            </div>
        </div>
    </div>;
}

/* ---------- weekly review ---------- */

const REVIEW_FIELDS: { key: string; label: string; placeholder: string }[] = [
    { key: 'moved', label: 'اللي اتحرك', placeholder: 'إيه اللي خلص فعلًا الأسبوع ده؟' },
    { key: 'stalled', label: 'اللي وقف', placeholder: 'إيه اللي اتأخر أو وقف؟' },
    { key: 'plan', label: 'خطة الأسبوع الجاي', placeholder: 'أول حاجة هتعملها الأسبوع الجاي' },
];

function WeeklyReview({ items, numbers, owner }: { items: LiveItem[]; numbers: { label: string; value: string }[]; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const start = weekStartOf(new Date());
    const key = dayKey(start);
    const saved = (kind: string) => items.find((item) => item.detail === key && item.badge === kind);
    const [draft, setDraft] = React.useState<Record<string, string>>({});
    const [status, setStatus] = React.useState('');

    const valueOf = (kind: string) => (draft[kind] !== undefined ? draft[kind] : saved(kind)?.title || '');

    const save = () => {
        const target = edits('review');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        REVIEW_FIELDS.forEach((field) => {
            const text = valueOf(field.key).trim();
            const existing = saved(field.key);
            if (existing && existing.title === text) return;
            if (existing) target.update(existing.id, { title: text });
            else if (text) target.add({ title: text, detail: key, badge: field.key });
        });
        setStatus('اتحفظت');
    };

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("مراجعة الأسبوع")}</span>
            <span className="rm-card-meta">{t("من ")}{dayLabel(key, lang)}</span>
        </div>
        <div className="rm-numbers">
            {numbers.map((number) => <div key={number.label} className="rm-number">
                <span className="rm-number-value">{number.value}</span>
                <span className="rm-number-label">{number.label}</span>
            </div>)}
        </div>
        {REVIEW_FIELDS.map((field) => <label key={field.key} className="rm-field rm-field-wide">
            <span className="rm-label">{t(field.label)}</span>
            <textarea
                className="rm-input rm-textarea"
                rows={2}
                value={valueOf(field.key)}
                placeholder={t(field.placeholder)}
                onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })}
            />
        </label>)}
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={save} disabled={!owner}>{t("حفظ المراجعة")}</button>
            {status ? <span className="rm-status">{t(status)}</span> : null}
        </div>
    </div>;
}

/* ---------- daily plan ---------- */

function PlanRow({ kind, label, meta, points, existing, owner }: { kind: string; label: string; meta?: string; points?: number; existing?: LiveItem; owner: boolean }) {
    const t = useTranslator();
    const done = existing?.done === true;
    const toggle = () => {
        const target = edits('plan');
        if (!target) return;
        const day = dayKey(new Date());
        if (existing) target.update(existing.id, { done: !done, detail: day, badge: kind });
        else target.add({ title: label, detail: day, badge: kind, done: true });
    };
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <button type="button" className={done ? 'rm-chip is-done' : 'rm-chip'} onClick={toggle} disabled={!owner} aria-pressed={done} aria-label={`${label} — ${done ? t("إلغاء") : t("خلصت")}`}>
            {done ? t("تم") : t("خلصت")}
        </button>
        <div className="rm-row-body">
            <span className="rm-title">{label}</span>
            {meta || points ? <span className="rm-meta">{[meta, typeof points === 'number' && points > 0 ? t("${} نقط", points) : ''].filter(Boolean).join(' · ')}</span> : null}
        </div>
    </div>;
}

function DailyPlan({ lessons, english, gym, plan, owner }: {
    lessons: { item: LiveItem; collection: string }[];
    english: LiveItem[];
    gym: LiveItem[];
    plan: LiveItem[];
    owner: boolean;
}) {
    const t = useTranslator();
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const sentences = english.filter((item) => (item.detail || '').slice(0, 10) === day && item.badge !== 'voice' && item.badge !== 'mistake');
    const doneSentences = sentences.filter((item) => item.done === true).length;
    const gymToday = isTrainingDay(gym, new Date());
    return <>
        <div className="rm-list rm-anim">
            {lessons.map(({ item, collection }) => <DoneRow key={item.id} collection={collection} item={item} owner={owner} points={POINTS.lesson} pdfSlot />)}
            <PlanRow
                kind="english"
                label={t("5 جمل إنجليزي")}
                meta={sentences.length ? t("${} من ${} جملة مسجلة", doneSentences, sentences.length) : t("الكارت في صفحة English")}
                points={POINTS.englishSentences}
                existing={todayPlan.find((item) => item.badge === 'english')}
                owner={owner}
            />
            {gymToday ? <PlanRow
                kind="gym"
                label={t("الجيم النهاردة")}
                meta={t("سجّل التمارين بالأرقام في صفحة Gym")}
                points={POINTS.gym}
                existing={todayPlan.find((item) => item.badge === 'gym')}
                owner={owner}
            /> : null}
        </div>
    </>;
}

/* ---------- heatmap ---------- */

function Heatmap({ cells }: { cells: { key: string; level: number; future: boolean }[] }) {
    const t = useTranslator();
    const active = cells.filter((cell) => cell.level > 0).length;
    const scrollRef = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const node = scrollRef.current;
        if (!node) return;
        const jump = () => {
            const span = node.scrollWidth - node.clientWidth;
            const rtl = window.getComputedStyle(node).direction === 'rtl';
            node.scrollLeft = rtl ? -span : span;
        };
        jump();
        const first = window.setTimeout(jump, 80);
        const second = window.setTimeout(jump, 400);
        return () => {
            window.clearTimeout(first);
            window.clearTimeout(second);
        };
    }, [cells.length]);
    return <div className="rm-heat">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("السنة")}</span>
            <span className="rm-card-meta">{active}{t(" يوم فيه نشاط")}</span>
        </div>
        <div className="rm-heat-scroll" ref={scrollRef}>
            <div className="rm-heat-grid" role="img" aria-label={t("${} يوم فيه نشاط في ${}", active, new Date().getFullYear())}>
                {cells.map((cell) => <span key={cell.key} className={`rm-heat-cell l${cell.level}${cell.future ? ' future' : ''}`} title={cell.key} />)}
            </div>
        </div>
        <div className="rm-heat-legend">
            <span className="rm-card-meta">{t("أقل")}</span>
            {[0, 1, 2, 3, 4].map((level) => <span key={level} className={`rm-heat-cell l${level}`} />)}
            <span className="rm-card-meta">{t("أكتر")}</span>
        </div>
    </div>;
}

/* ---------- session timer ---------- */

function TrackTimer({ track, sessions, owner, minutesToday, minutesWeek }: { track: string; sessions: LiveItem[]; owner: boolean; minutesToday: number; minutesWeek: number }) {
    const t = useTranslator();
    const running = runningSession(sessions, track);
    const [, setTick] = React.useState(0);
    React.useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setTick((value) => value + 1), 30000);
        return () => clearInterval(id);
    }, [running ? running.id : '']);
    const [fix, setFix] = React.useState('');
    const elapsed = Math.min(MAX_SESSION_MINUTES, elapsedMinutes(running?.start));
    const today = dayKey(new Date());
    const capped = sessions.find((item) => item.title === track && (item.badge || '').slice(0, 10) === today && !item.start && minutesOf(item.detail) >= MAX_SESSION_MINUTES);

    const start = () => {
        const target = edits('sessions');
        if (!target) return;
        target.add({ title: track, badge: dayKey(new Date()), start: new Date().toISOString(), detail: '' });
    };
    const stop = () => {
        const target = edits('sessions');
        if (!target || !running) return;
        target.update(running.id, { detail: String(Math.max(1, elapsed)), start: null });
    };
    const correct = () => {
        const target = edits('sessions');
        if (!target || !capped) return;
        target.update(capped.id, { detail: String(Math.max(1, firstNumber(fix))) });
        setFix('');
    };

    return <div className="rm-timer">
        <button type="button" className={running ? 'rm-timer-btn is-running' : 'rm-timer-btn'} onClick={running ? stop : start} disabled={!owner}>
            {running ? t("وقّف · ${} د", elapsed) : t("ابدأ")}
        </button>
        <span className="rm-minutes">{t("النهاردة ${} د · الأسبوع ${} د", minutesToday, minutesWeek)}</span>
        {capped ? <div className="rm-fix">
            <span className="rm-label">{t("قفلتها متأخر؟ صحّح الدقايق")}</span>
            <div className="rm-add-row">
                <input className="rm-input" inputMode="numeric" value={fix} onChange={(event) => setFix(event.target.value)} placeholder={t("الدقايق الصح")} />
                <button type="button" className="rm-add" onClick={correct} disabled={!owner || !fix.trim()}>{t("حفظ")}</button>
            </div>
        </div> : null}
    </div>;
}

/* ---------- study time ---------- */

function unitText(count: number, one: string, two: string, few: string, many: string): string {
    if (count === 1) return one;
    if (count === 2) return two;
    if (count >= 3 && count <= 10) return `${count} ${few}`;
    return `${count} ${many}`;
}

function fmtSpan(seconds: number, language: Language = 'ar'): string {
    const t = (phrase: string) => ui(language, phrase);
    const total = Math.max(0, Math.round(seconds));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const rest = total % 60;
    if (language === 'en') return [[hours, 'h'], [minutes, 'm'], [rest, 's']].filter(([n]) => Number(n) > 0).map(([n, unit]) => `${n} ${unit}`).join(' ') || '0 s';
    const parts: string[] = [];
    if (hours > 0) parts.push(unitText(hours, t("ساعة"), t("ساعتين"), t("ساعات"), t("ساعة")));
    if (minutes > 0) parts.push(unitText(minutes, t("دقيقة"), t("دقيقتين"), t("دقايق"), t("دقيقة")));
    if (rest > 0 || parts.length === 0) parts.push(unitText(rest, t("ثانية"), t("ثانيتين"), t("ثواني"), t("ثانية")));
    return parts.join(language === 'en' ? ', ' : ' و');
}

function sessionSeconds(item: LiveItem): number {
    const began = item.start ? new Date(item.start).getTime() : NaN;
    const ended = item.end ? new Date(item.end).getTime() : NaN;
    if (Number.isFinite(began) && Number.isFinite(ended) && ended > began) return Math.round((ended - began) / 1000);
    return firstNumber(item.detail);
}

function clockOf(iso?: string, language: Language = 'ar'): string {
    if (!iso) return '';
    const date = new Date(iso);
    return Number.isFinite(date.getTime()) ? (language === 'en' ? EN_TIME_LABEL : TIME_LABEL).format(date) : '';
}

function hourMinuteOf(iso?: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    if (!Number.isFinite(date.getTime())) return '';
    const pad2 = (value: number) => String(value).padStart(2, '0');
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function clockParts(seconds: number): string[] {
    const safe = Math.max(0, Math.floor(seconds));
    const pad2 = (value: number) => String(value).padStart(2, '0');
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const rest = safe % 60;
    return hours > 0 ? [String(hours), pad2(minutes), pad2(rest)] : [pad2(minutes), pad2(rest)];
}

/* Hours per day for the last week, summed from the same sessions this page
   records. The chart stores nothing of its own. */
function HoursChart({ sessions }: { sessions: LiveItem[] }) {
    const t = useTranslator();
    const host = React.useRef<HTMLDivElement | null>(null);
    const days = React.useMemo(() => {
        const seconds = new Map<string, number>();
        sessions.forEach((item) => {
            if (!isDay(item.badge)) return;
            const key = (item.badge as string).slice(0, 10);
            const value = sessionSeconds(item);
            if (value > 0) seconds.set(key, (seconds.get(key) || 0) + value);
        });
        const out: { key: string; label: string; value: number }[] = [];
        for (let back = 6; back >= 0; back -= 1) {
            const date = shift(new Date(), -back);
            const key = dayKey(date);
            const hours = Math.round(((seconds.get(key) || 0) / 3600) * 10) / 10;
            out.push({ key, label: String(date.getDate()), value: hours });
        }
        return out;
    }, [sessions]);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        element.innerHTML = '';
        let chart: { destroy?: () => void } | null = null;
        try {
            chart = new Chart(element, {
                type: 'bar',
                height: 132,
                colors: ['#1B2124'],
                animate: calmMotion() ? 0 : 1,
                data: {
                    labels: days.map((day) => day.label),
                    datasets: [{ name: t("ساعات"), values: days.map((day) => day.value) }]
                },
                axisOptions: { xAxisMode: 'tick', hideYAxis: true, xIsSeries: true, xAxisLabelRotation: 0 },
                barOptions: { spaceRatio: 0.55 },
                tooltipOptions: { formatTooltipY: (value: number) => t("${} ساعة", value) }
            });
        } catch (error) {
            chart = null;
        }
        return () => {
            try { chart?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, [days]);
    const total = Math.round(days.reduce((carry, day) => carry + day.value, 0) * 10) / 10;
    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("ساعات آخر 7 أيام")}</span>
            <span className="rm-card-meta">{total > 0 ? t("${} ساعة", total) : t("لسه فاضي")}</span>
        </div>
        {total > 0
            ? <div className="rm-chart" ref={host} />
            : <p className="rm-empty">{t("أول ما تسجل جلسة، ساعات كل يوم هتظهر هنا.")}</p>}
    </div>;
}

/* ---------- the in-page assistant ---------- */

/* It answers only from what this page already holds: the lesson he is on, his
   English days, the gym log, the study sessions and the points total. No key,
   no network, and it says plainly when it does not understand. */
type AssistantIntent = 'plan' | 'review' | 'next' | null;

function assistantIntent(text: string): AssistantIntent {
    const clean = text.trim().toLowerCase();
    if (!clean) return null;
    if (/\b(plan|schedule)\b/.test(clean)) return 'plan';
    if (/\b(progress|review|stats)\b/.test(clean)) return 'review';
    if (/\bnext\b/.test(clean)) return 'next';
    if (/خطط|خطة|خطه|يومي|أعمل إيه|اعمل ايه|مذاكر[ةه]|النهاردة/.test(clean)) return 'plan';
    if (/راجع|مراجعة|مراجعه|تقدمي|تقدم|حصيلة|إحصائ|احصائ|ساعات/.test(clean)) return 'review';
    if (/الجاي|جاي|بعد كده|بعدين|التالي|تالي|اللي بعد/.test(clean)) return 'next';
    return null;
}

function AssistantCard({ excel, english, gym, studytime, queue, streak, points, planLessons }: {
    excel: { done: number; total: number; nextNumber: number; nextTitle: string };
    english: LiveItem[];
    gym: LiveItem[];
    studytime: LiveItem[];
    queue: LiveItem[];
    streak: { current: number; longest: number };
    points: { earned: number; possible: number; total: number };
    planLessons: { item: LiveItem }[];
}) {
    const t = useTranslator();
    const [draft, setDraft] = React.useState('');
    const [question, setQuestion] = React.useState<string | null>(null);

    const today = dayKey(new Date());
    const sentences = english.filter((item) => (item.detail || '').slice(0, 10) === today && item.badge !== 'voice' && item.badge !== 'mistake');
    const sentencesDone = sentences.filter((item) => item.done === true).length;
    const englishDays = new Set(english.filter((item) => isDay(item.detail)).map((item) => (item.detail as string).slice(0, 10))).size;
    const hours = React.useMemo(() => {
        const seconds = new Map<string, number>();
        studytime.forEach((item) => {
            if (!isDay(item.badge)) return;
            const key = (item.badge as string).slice(0, 10);
            const value = sessionSeconds(item);
            if (value > 0) seconds.set(key, (seconds.get(key) || 0) + value);
        });
        let total = 0;
        for (let back = 6; back >= 0; back -= 1) total += seconds.get(dayKey(shift(new Date(), -back))) || 0;
        return Math.round((total / 3600) * 10) / 10;
    }, [studytime]);
    const queued = React.useMemo(() => {
        const next = new Map<string, string>();
        queue.filter((item) => item.done !== true).forEach((item) => {
            const track = String(item.detail ?? '');
            if (track && !next.has(track)) next.set(track, String(item.title ?? ''));
        });
        return [...next.entries()].slice(0, 3);
    }, [queue]);

    const planText = () => {
        const next = planLessons.slice(0, 3).map((entry) => Number(String(entry.item.id).slice(1))).filter((value) => Number.isFinite(value));
        const lines: string[] = [];
        lines.push(t("خطة النهاردة: ابدأ بالحلقة ${}${}، وانت خلصت ${} من ${}.", excel.nextNumber, excel.nextTitle ? ` — ${excel.nextTitle}` : '', excel.done, excel.total));
        if (next.length > 1) lines.push(t("وبعدها الحلقة ${}.", next.slice(1).join(t(" والحلقة "))));
        if (sentences.length === 0) lines.push(t("ومفيش جمل إنجليزي متسجلة النهاردة — سجّل 5 جمل."));
        else if (sentencesDone < sentences.length) lines.push(t("فاضل ${} جملة إنجليزي من ${}.", sentences.length - sentencesDone, sentences.length));
        else lines.push(t("وجمل الإنجليزي خلصت النهاردة."));
        if (isTrainingDay(gym, new Date())) lines.push(t("وعندك تمرين جيم النهاردة."));
        lines.push(hours > 0 ? t("ساعات الأسبوع: ${} ساعة.", hours) : t("ساعات الأسبوع لسه صفر — شغّل مؤقت Study Time وانت بتذاكر."));
        return lines.join(' ');
    };

    const reviewText = () => {
        const share = excel.total > 0 ? Math.round((excel.done / excel.total) * 100) : 0;
        return t("راجع تقدمي: إكسل ${} من ${} حلقة (${}%). إنجليزي ${} يوم مسجل. جيم ${} جلسة. آخر 7 أيام مذاكرة ${} ساعة. سلسلة ${} يوم، وأطول سلسلة ${}. إجمالي ${} نقطة، والنهاردة ${} من ${}.", excel.done, excel.total, share, englishDays, gym.length, hours, streak.current, streak.longest, points.total, points.earned, points.possible);
    };

    const nextText = () => {
        const lines: string[] = [t("إيه الجاي: الحلقة ${}${}.", excel.nextNumber, excel.nextTitle ? ` — ${excel.nextTitle}` : '')];
        if (queued.length) lines.push(t("وفي الطابور: ${}.", queued.map(([track, title]) => `${title} (${t(TRACKS.find((row) => row.key === track)?.name || track)})`).join(t("، "))));
        if (planLessons.length > 1) lines.push(t("وبعدها الحلقة ${}.", planLessons.slice(1, 3).map((entry) => Number(String(entry.item.id).slice(1))).join(t(" والحلقة "))));
        if (hours === 0) lines.push(t("وأول حاجة تعملها: ابدأ مؤقت Study Time."));
        return lines.join(' ');
    };

    const reply = (intent: AssistantIntent) => {
        if (intent === 'plan') return planText();
        if (intent === 'review') return reviewText();
        if (intent === 'next') return nextText();
        return t("مش فاهم السؤال ده، ومش هخترع إجابة. جرّب واحد من التلاتة: خطط يومي، راجع تقدمي، أو إيه الجاي.");
    };

    const ask = (text: string) => {
        setQuestion(text);
    };

    return <div className="rm-card rm-assistant">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("المساعد")}</span>
            <span className="rm-card-meta">{t("من بيانات الصفحة")}</span>
        </div>
        <div className="rm-assist-actions">
            <button type="button" className="rm-track-chip" onClick={() => ask('خطط يومي')}>{t("خطط يومي")}</button>
            <button type="button" className="rm-track-chip" onClick={() => ask('راجع تقدمي')}>{t("راجع تقدمي")}</button>
            <button type="button" className="rm-track-chip" onClick={() => ask('إيه الجاي')}>{t("إيه الجاي")}</button>
            <a className="rm-friday" href="https://wa.me/16508702892" target="_blank" rel="noopener noreferrer">{t("اسأل فرايدي")}</a>
        </div>
        <div className="rm-add-row">
            <input
                className="rm-input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter' && draft.trim()) { ask(draft); setDraft(''); } }}
                placeholder={t("اكتب: خطط يومي / راجع تقدمي / إيه الجاي")}
            />
            <button type="button" className="rm-add" onClick={() => { ask(draft); setDraft(''); }}>{t("اسأل")}</button>
        </div>
        {question !== null ? <p className="rm-story-note">{reply(assistantIntent(question))}</p> : <p className="rm-story-note">{t("دوس زرار أو اكتب سؤالك، والجواب هيتحسب من اللي على الصفحة.")}</p>}
    </div>;
}

function StudyTimePage({ owner, sessions }: { owner: boolean; sessions: LiveItem[] }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const running = sessions.find((item) => !!item.start && !item.end);
    const finished = React.useMemo(() => sessions
        .filter((item) => !!item.start && !!item.end && sessionSeconds(item) > 0)
        .sort((a, b) => new Date(b.start as string).getTime() - new Date(a.start as string).getTime()), [sessions]);
    const today = dayKey(new Date());
    const todaySessions = finished.filter((item) => (item.badge || '').slice(0, 10) === today);
    const todaySeconds = todaySessions.reduce((sum, item) => sum + sessionSeconds(item), 0);

    const [, setTick] = React.useState(0);
    React.useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setTick((value) => value + 1), 1000);
        return () => clearInterval(id);
    }, [running ? running.id : '']);

    const startedAt = running ? new Date(running.start as string).getTime() : 0;
    const elapsedSeconds = running && Number.isFinite(startedAt) ? Math.max(0, (Date.now() - startedAt) / 1000) : 0;

    const start = () => {
        const target = edits('studytime');
        if (!target || running) return;
        target.add({ title: 'study', badge: dayKey(new Date()), start: new Date().toISOString(), detail: '' });
    };
    const stop = () => {
        const target = edits('studytime');
        if (!target || !running) return;
        const began = new Date(running.start as string);
        const ended = new Date();
        const seconds = Math.max(1, Math.round((ended.getTime() - began.getTime()) / 1000));
        target.update(running.id, { end: ended.toISOString(), detail: String(seconds), badge: dayKey(began) });
    };
    const remove = (id: string) => {
        const target = edits('studytime');
        if (target) target.remove(id);
    };

    return <>
        <Header
            title="Study Time"
            fact={todaySeconds > 0 ? t("${} النهاردة", fmtSpan(todaySeconds, lang)) : t("لسه مفيش وقت النهاردة")}
            intro={t("دوس ابدأ لما تقعد تذاكر، ووقّف لما تقوم. الوقت بيتحسب لوحده.")}
        />

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{running ? t("شغال دلوقتي") : t("جاهز تبدأ؟")}</span>
                <span className="rm-card-meta">{running ? t("بدأت ${}", clockOf(running.start, lang)) : t("الوقت هيبدأ من الصفر")}</span>
            </div>
            <div className={running ? 'rm-clock is-running' : 'rm-clock'} dir="ltr" aria-live="off">
                {clockParts(elapsedSeconds).map((part, index) => <React.Fragment key={index}>
                    {index > 0 ? <span className="rm-clock-sep">:</span> : null}
                    <span className="rm-clock-part"><Ticker text={part} /></span>
                </React.Fragment>)}
            </div>
            <button type="button" className={running ? 'rm-timer-big is-running' : 'rm-timer-big'} onClick={running ? stop : start} disabled={!owner}>
                {running ? t("وقّف") : t("ابدأ")}
            </button>
            {!owner ? <span className="rm-status">{t("الحفظ بيتاح لما تفتح الصفحة بحسابك.")}</span> : null}
        </div>

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{t("الجلسات")}</span>
                <span className="rm-card-meta">{finished.length ? t("${} جلسة", finished.length) : t("لسه فاضي")}</span>
            </div>
            {finished.length === 0
                ? <p className="rm-empty">{t("أول ما تبدأ وتوقّف، الجلسة هتظهر هنا بالوقت اللي قعدته.")}</p>
                : <div className="rm-list">{finished.map((item, index) => <div className={index === finished.length - 1 ? 'rm-row-wrap is-last' : 'rm-row-wrap'} key={item.id}>
                    <div className="rm-session">
                        <span className="rm-session-range">
                            <bdi>{(item.badge || '').slice(0, 10) === today ? t("النهاردة") : dayLabel(item.badge, lang)}</bdi>
                            <bdi className="rm-session-times" dir="ltr">{`${hourMinuteOf(item.start)} – ${hourMinuteOf(item.end)}`}</bdi>
                        </span>
                        <span className="rm-session-dur">{fmtSpan(sessionSeconds(item), lang)}</span>
                    </div>
                    {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
                </div>)}</div>}
        </div>

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{t("مجموع النهاردة")}</span>
                <span className="rm-card-meta">{dayLabel(dayKey(new Date()), lang)}</span>
            </div>
            <div className="rm-total-row">
                <div className="rm-total">
                    <span className="rm-total-value">{fmtSpan(todaySeconds, lang)}</span>
                    <span className="rm-label">{todaySessions.length ? t("${} جلسة", todaySessions.length) : t("مفيش جلسات")}</span>
                </div>
                <Figure name="slow" className="rm-fig-total" />
            </div>
        </div>

        <HoursChart sessions={finished} />
    </>;
}

/* ---------- lesson quiz ---------- */

function Quiz({ lessonId, questions, answers, owner }: { lessonId: string; questions: LiveItem[]; answers: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [open, setOpen] = React.useState(false);
    const mine = React.useMemo(() => {
        const map = new Map<string, LiveItem>();
        answers.forEach((item) => map.set(item.title || '', item));
        return map;
    }, [answers]);
    if (questions.length === 0) return <span className="rm-quiz-state">{t("الأسئلة لسه")}</span>;

    const wrong = questions.filter((question) => mine.get(question.id)?.badge === 'wrong').length;
    const pick = (question: LiveItem, index: number) => {
        const target = edits('answers');
        if (!target) return;
        const right = typeof question.answer === 'number' && question.answer === index;
        const existing = mine.get(question.id);
        const props = { title: question.id, detail: String(index), badge: right ? 'right' : 'wrong', note: dayKey(new Date()) };
        if (existing) target.update(existing.id, props);
        else target.add(props);
    };

    return <div className="rm-quiz">
        <button type="button" className="rm-quiz-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
            {t("كويز · ${} سؤال${}", questions.length, wrong ? t(" · غلطت في ${}", wrong) : '')}
        </button>
        {open ? <div className="rm-quiz-body">
            {questions.map((question) => {
                const picked = mine.get(question.id);
                const opts = Array.isArray(question.opts) ? question.opts : [];
                return <div key={question.id} className="rm-quiz-q">
                    <span className="rm-quiz-text">{question.title}</span>
                    <div className="rm-opts">
                        {opts.map((opt, index) => {
                            const chosen = !!picked && firstNumber(picked.detail) === index;
                            const right = typeof question.answer === 'number' && question.answer === index;
                            const cls = picked ? (right ? 'rm-opt is-right' : chosen ? 'rm-opt is-wrong' : 'rm-opt') : 'rm-opt';
                            return <button key={index} type="button" className={cls} disabled={!owner} onClick={() => pick(question, index)}>{opt}</button>;
                        })}
                    </div>
                    {picked ? <span className="rm-quiz-state">{picked.badge === 'right' ? t("صح") : t("غلط — الصح متعلّم")}</span> : null}
                </div>;
            })}
            <span className="rm-card-meta">{t("درس ${}", lessonId)}</span>
        </div> : null}
    </div>;
}

/* ---------- monthly target ---------- */

const DEFAULT_TARGETS: { key: string; label: string; target: number; days: number }[] = [
    { key: 'excel', label: 'دروس إكسل', target: 67, days: 17 },
    { key: 'english', label: 'أيام إنجليزي', target: 30, days: 30 },
    { key: 'gym', label: 'جلسات جيم', target: 12, days: 30 },
];

function Targets({ items, values, owner }: { items: LiveItem[]; values: Record<string, number>; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const [editing, setEditing] = React.useState('');
    const [draft, setDraft] = React.useState<{ target: string; deadline: string }>({ target: '', deadline: '' });
    const recordOf = (key: string) => items.find((item) => item.title === key);

    const save = (key: string, fallback: { target: number; days: number }) => {
        const target = edits('targets');
        if (!target) return;
        const value = firstNumber(draft.target) || fallback.target;
        const deadline = isDay(draft.deadline) ? draft.deadline : dayKey(shift(new Date(), fallback.days));
        const existing = recordOf(key);
        const props = { title: key, detail: String(value), badge: deadline };
        if (existing) target.update(existing.id, props);
        else target.add(props);
        setEditing('');
    };

    return <div className="rm-targets">
        {DEFAULT_TARGETS.map((row) => {
            const record = recordOf(row.key);
            const target = record ? firstNumber(record.detail) || row.target : row.target;
            const deadline = record && isDay(record.badge) ? (record.badge as string) : dayKey(shift(new Date(), row.days));
            const done = values[row.key] || 0;
            const share = target > 0 ? Math.min(1, done / target) : 0;
            const deadlineDay = dayOf(deadline);
            const left = deadlineDay ? Math.max(0, Math.round((deadlineDay.getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000)) : 0;
            return <div key={row.key} className="rm-target">
                <div className="rm-track-head">
                    <span className="rm-track-name">{t(row.label)}</span>
                    <span className="rm-track-value">{t("${} من ${}", done, target)}</span>
                </div>
                <div className="rm-bar"><span style={{ width: `${Math.round(share * 100)}%` }} /></div>
                <div className="rm-target-foot">
                    <span className="rm-card-meta">{t("${} يوم فاضل · لحد ${}", left, dayLabel(deadline, lang))}</span>
                    <button type="button" className="rm-link-btn" onClick={() => {
                        setEditing(editing === row.key ? '' : row.key);
                        setDraft({ target: String(target), deadline });
                    }}>{editing === row.key ? t("إلغاء") : t("عدّل")}</button>
                </div>
                {editing === row.key ? <div className="rm-target-edit">
                    <label className="rm-field">
                        <span className="rm-label">{t("الهدف")}</span>
                        <input className="rm-input" inputMode="numeric" value={draft.target} onChange={(event) => setDraft({ ...draft, target: event.target.value })} />
                    </label>
                    <label className="rm-field">
                        <span className="rm-label">{t("آخر ميعاد")}</span>
                        <input className="rm-input" type="date" value={draft.deadline} onChange={(event) => setDraft({ ...draft, deadline: event.target.value })} />
                    </label>
                    <button type="button" className="rm-save" onClick={() => save(row.key, row)} disabled={!owner}>{t("حفظ الهدف")}</button>
                </div> : null}
            </div>;
        })}
    </div>;
}

/* ---------- resources ---------- */

function Resources({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [track, setTrack] = React.useState('excel');
    const [title, setTitle] = React.useState('');
    const [url, setUrl] = React.useState('');
    const [note, setNote] = React.useState('');
    const [status, setStatus] = React.useState('');
    const mine = items.filter((item) => (item.detail || 'excel') === track);

    const add = () => {
        const name = title.trim();
        if (!name) { setStatus('اكتب اسم الحاجة الأول'); return; }
        const target = edits('resources');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: name, detail: track, url: url.trim(), note: note.trim() });
        setTitle('');
        setUrl('');
        setNote('');
        setStatus('اتحفظ');
    };
    const remove = (id: string) => {
        const target = edits('resources');
        if (target) target.remove(id);
    };

    return <div className="rm-card">
        <label className="rm-field">
            <span className="rm-label">{t("المسار")}</span>
            <select className="rm-input" value={track} onChange={(event) => setTrack(event.target.value)}>
                {TRACKS.map((row) => <option key={row.key} value={row.key}>{t(row.name)}</option>)}
            </select>
        </label>

        {mine.length === 0 ? <p className="rm-empty">{t("مفيش حاجة محفوظة هنا لسه.")}</p> : <div className="rm-res">
            {mine.map((item) => <div key={item.id} className="rm-res-row">
                <div className="rm-row-body">
                    {item.url && /^https?:\/\//.test(item.url)
                        ? <a className="rm-res-title" href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
                        : <span className="rm-res-title">{item.title}</span>}
                    {item.note ? <span className="rm-meta">{item.note}</span> : null}
                </div>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
        </div>}

        <div className="rm-form">
            <label className="rm-field">
                <span className="rm-label">{t("الاسم")}</span>
                <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t("كورس، ملف PDF، لينك")} />
            </label>
            <label className="rm-field">
                <span className="rm-label">{t("لينك (اختياري)")}</span>
                <input className="rm-input" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" inputMode="url" />
            </label>
            <label className="rm-field">
                <span className="rm-label">{t("ملاحظة (اختياري)")}</span>
                <input className="rm-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder={t("ليه محفوظ")} />
            </label>
            <div className="rm-actions">
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف للمكتبة")}</button>
                {status ? <span className="rm-status">{t(status)}</span> : null}
            </div>
        </div>
    </div>;
}


/* ---------- points ---------- */

const POINTS = {
    mosque: 5,
    home: 3,
    sunnah: 1,
    witr: 1,
    wird: 5,
    lesson: 5,
    englishSentences: 3,
    englishVoice: 5,
    jsSession: 5,
    gym: 10,
    kahf: 5,
    azkar: 2,
    family: 3,
    exam: 10,
};

const FARD_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const SUNNAH_KEYS = ['s-fajr', 's-dhuhr-before', 's-dhuhr-after', 's-maghrib', 's-isha'];
const AZKAR_KEYS = ['azkar-am', 'azkar-pm'];

function prayerPoints(record?: LiveItem): number {
    if (!record) return 0;
    let total = 0;
    FARD_KEYS.forEach((key) => {
        const state = String(record[key] ?? '');
        if (state === 'mosque') total += POINTS.mosque;
        else if (state === 'home') total += POINTS.home;
    });
    SUNNAH_KEYS.forEach((key) => {
        if (String(record[key] ?? '') === '1') total += POINTS.sunnah;
    });
    if (String(record.witr ?? '') === '1') total += POINTS.witr;
    AZKAR_KEYS.forEach((key) => {
        if (String(record[key] ?? '') === '1') total += POINTS.azkar;
    });
    return total;
}

function usePoints(input: {
    lessons: { item: LiveItem }[];
    english: LiveItem[];
    gym: LiveItem[];
    sessions: LiveItem[];
    prayerlog: LiveItem[];
    wirdlog: LiveItem[];
    kahflog: LiveItem[];
    familylog: LiveItem[];
    examlog: LiveItem[];
    examPossible: boolean;
    scheduledLessons: number;
}) {
    const { lessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog, examPossible, scheduledLessons } = input;
    return React.useMemo(() => {
        const perDay = new Map<string, number>();
        const add = (key: string, amount: number) => {
            if (!key || amount <= 0) return;
            perDay.set(key, (perDay.get(key) || 0) + amount);
        };
        lessons.forEach(({ item }) => {
            if (item.done === true && isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.lesson);
        });
        const gymDays = new Set<string>();
        gym.forEach((item) => {
            if (isDay(item.badge)) gymDays.add((item.badge as string).slice(0, 10));
        });
        gymDays.forEach((key) => add(key, POINTS.gym));
        const voiceDays = new Set<string>();
        const sentences = new Map<string, { total: number; done: number }>();
        english.forEach((item) => {
            if (!isDay(item.detail)) return;
            const key = (item.detail as string).slice(0, 10);
            if (item.badge === 'voice') {
                voiceDays.add(key);
                return;
            }
            if (item.badge === 'mistake') return;
            const row = sentences.get(key) || { total: 0, done: 0 };
            row.total += 1;
            if (item.done === true) row.done += 1;
            sentences.set(key, row);
        });
        const sessionDays = new Map<string, Set<string>>();
        sessions.forEach((item) => {
            if (!isDay(item.badge) || minutesOf(item.detail) <= 0) return;
            const key = (item.badge as string).slice(0, 10);
            const titles = sessionDays.get(key) || new Set<string>();
            titles.add(item.title || '');
            sessionDays.set(key, titles);
        });
        sessionDays.forEach((titles, key) => {
            if (titles.has('english')) voiceDays.add(key);
        });
        voiceDays.forEach((key) => add(key, POINTS.englishVoice));
        sentences.forEach((row, key) => {
            if (row.total >= 5 && row.done >= row.total) add(key, POINTS.englishSentences);
        });
        sessionDays.forEach((titles, key) => {
            if (titles.has('javascript')) add(key, POINTS.jsSession);
        });
        prayerlog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), prayerPoints(item));
        });
        wirdlog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.wird);
        });
        kahflog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.kahf);
        });
        familylog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.family);
        });
        examlog.forEach((item) => {
            const score = firstNumber(item.detail);
            const total = firstNumber(item.note);
            if (isDay(item.badge) && total > 0 && score >= Math.ceil(total * 0.7)) {
                add((item.badge as string).slice(0, 10), POINTS.exam);
            }
        });
        const total = [...perDay.values()].reduce((sum, value) => sum + value, 0);
        const today = dayKey(new Date());
        const earned = perDay.get(today) || 0;
        const possible = POINTS.mosque * FARD_KEYS.length + POINTS.sunnah * SUNNAH_KEYS.length + POINTS.witr + POINTS.wird
            + scheduledLessons * POINTS.lesson + POINTS.englishSentences + POINTS.englishVoice + POINTS.jsSession
            + (isTrainingDay(gym, new Date()) ? POINTS.gym : 0)
            + (new Date().getDay() === 5 ? POINTS.kahf + POINTS.family : 0)
            + POINTS.azkar * AZKAR_KEYS.length
            + (examPossible ? POINTS.exam : 0);
        return { total, earned, possible, perDay };
    }, [lessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog, examPossible, scheduledLessons]);
}

function PointsStrip({ earned, possible }: { earned: number; possible: number }) {
    const t = useTranslator();
    const counted = useCountUp(earned);
    const share = possible > 0 ? Math.min(100, Math.round((earned / possible) * 100)) : 0;
    return <div className="rm-points-strip">
        <div className="rm-points-strip-head">
            <span className="rm-points-strip-label">{t("نقط النهاردة")}</span>
            <span className="rm-points-strip-value">{earned > possible ? t("${} نقط · خطة اليوم ${}", counted, possible) : t("${} من ${}", counted, possible)}</span>
        </div>
        <span className="rm-points-bar" role="img" aria-label={t("${} من ${} نقط", earned, possible)}>
            <span className="rm-points-fill" style={{ width: `${share}%` }} />
        </span>
        <Figure name="stack" className="rm-fig-points" />
    </div>;
}

/* ---------- prayer times (Tanta, Egyptian General Authority of Survey) ---------- */

const PRAYER_LAT = 30.7865;
const PRAYER_LNG = 31.0004;
const PRAYER_TZ = 'Africa/Cairo';

const dsin = (deg: number) => Math.sin((deg * Math.PI) / 180);
const dcos = (deg: number) => Math.cos((deg * Math.PI) / 180);
const dtan = (deg: number) => Math.tan((deg * Math.PI) / 180);
const darcsin = (x: number) => (Math.asin(x) * 180) / Math.PI;
const darccos = (x: number) => (Math.acos(x) * 180) / Math.PI;
const darctan2 = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI;
const fixAngle = (a: number) => ((a % 360) + 360) % 360;
const fixHour = (a: number) => ((a % 24) + 24) % 24;

function julianDay(year: number, month: number, day: number) {
    let y = year;
    let m = month;
    if (m <= 2) {
        y -= 1;
        m += 12;
    }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function prayerTimesFor(civil: { year: number; month: number; day: number }) {
    try {
        const baseJd = julianDay(civil.year, civil.month, civil.day) - PRAYER_LNG / (15 * 24);
        const sunAt = (dayFraction: number) => {
            const D = baseJd + dayFraction - 2451545.0;
            const g = fixAngle(357.529 + 0.98560028 * D);
            const q = fixAngle(280.459 + 0.98564736 * D);
            const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
            const e = 23.439 - 0.00000036 * D;
            const RA = fixHour(darctan2(dcos(e) * dsin(L), dcos(L)) / 15);
            const eqt = q / 15 - RA;
            const decl = darcsin(dsin(e) * dsin(L));
            return { decl, eqt };
        };
        const hourAngle = (angle: number, decl: number) => {
            const value = (-dsin(angle) - dsin(decl) * dsin(PRAYER_LAT)) / (dcos(decl) * dcos(PRAYER_LAT));
            if (!Number.isFinite(value) || value < -1 || value > 1) return null;
            return darccos(value) / 15;
        };
        const start = sunAt(0);
        let noonUT = 12 - PRAYER_LNG / 15 - start.eqt;
        const solve = (angle: number, direction: number) => {
            let estimate = noonUT + direction * (hourAngle(angle, start.decl) || 0);
            for (let pass = 0; pass < 2; pass += 1) {
                const sun = sunAt(estimate / 24);
                const noon = 12 - PRAYER_LNG / 15 - sun.eqt;
                const span = hourAngle(angle, sun.decl);
                if (span === null) return null;
                noonUT = noon;
                estimate = noon + direction * span;
            }
            return estimate;
        };
        const fajr = solve(19.5, -1);
        const rise = solve(0.833, -1);
        const asrAngle = -darctan2(1, 1 + dtan(Math.abs(PRAYER_LAT - start.decl)));
        const asr = solve(asrAngle, 1);
        const isha = solve(17.5, 1);
        const sunset = solve(0.833, 1);
        if (fajr === null || rise === null || asr === null || isha === null || sunset === null) return null;
        const base = Date.UTC(civil.year, civil.month - 1, civil.day);
        const at = (hours: number) => new Date(base + Math.round(hours * 3600000));
        return {
            fajr: at(fajr),
            sunrise: at(rise),
            dhuhr: at(noonUT + 1 / 60),
            asr: at(asr),
            /* The published Egyptian table adds one minute of ihtiyat to maghrib; match it. */
            maghrib: at(sunset + 1 / 60),
            isha: at(isha),
        };
    } catch (error) {
        return null;
    }
}

const PRAYER_CLOCK = new Intl.DateTimeFormat('en-GB', { timeZone: PRAYER_TZ, hour: '2-digit', minute: '2-digit', hour12: false });
const CAIRO_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: PRAYER_TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

function cairoCivilToday() {
    const parts = CAIRO_DAY.format(new Date()).split('-');
    return { year: Number(parts[0]), month: Number(parts[1]), day: Number(parts[2]) };
}

function usePrayerTimes() {
    const civil = cairoCivilToday();
    const key = `${civil.year}-${civil.month}-${civil.day}`;
    const [tick, setTick] = React.useState(0);
    React.useEffect(() => {
        const timer = window.setInterval(() => setTick((value) => value + 1), 60000);
        return () => window.clearInterval(timer);
    }, []);
    return React.useMemo(() => {
        void tick;
        const times = prayerTimesFor(civil);
        if (!times) return null;
        const label: Record<string, string> = {};
        Object.keys(times).forEach((name) => {
            label[name] = PRAYER_CLOCK.format((times as Record<string, Date>)[name]);
        });
        return { times, label };
    }, [key, tick]);
}

/* ---------- prayers block ---------- */

const PRAYER_SEGMENTS = [
    { key: '', label: 'لسه' },
    { key: 'home', label: 'البيت' },
    { key: 'mosque', label: 'الجامع' },
];

const PRAYER_ROWS: { key: string; name: string; sunnah: { key: string; label: string; prefix: string }[] }[] = [
    { key: 'fajr', name: 'الفجر', sunnah: [{ key: 's-fajr', label: 'ركعتان قبل', prefix: 'السنة: ' }] },
    { key: 'dhuhr', name: 'الظهر', sunnah: [{ key: 's-dhuhr-before', label: 'أربع قبل', prefix: 'السنة: ' }, { key: 's-dhuhr-after', label: 'ركعتان بعد', prefix: '' }] },
    { key: 'asr', name: 'العصر', sunnah: [] },
    { key: 'maghrib', name: 'المغرب', sunnah: [{ key: 's-maghrib', label: 'ركعتان بعد', prefix: 'السنة: ' }] },
    { key: 'isha', name: 'العشاء', sunnah: [{ key: 's-isha', label: 'ركعتان بعد', prefix: 'السنة: ' }] },
];

function PrayersCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const times = usePrayerTimes();
    const today = dayKey(new Date());
    const record = log.find((item) => (item.badge || '').slice(0, 10) === today);
    const read = (key: string) => (record ? String(record[key] ?? '') : '');
    const write = (key: string, value: string) => {
        const target = edits('prayerlog');
        if (!target) return;
        const props: Record<string, unknown> = { badge: today, [key]: value || null };
        if (record) target.update(record.id, props);
        else target.add(props);
    };
    const weekStart = weekStartOf(new Date());
    const nowDate = new Date();
    let todayMosque = 0;
    let weekMosque = 0;
    log.forEach((item) => {
        const day = dayOf(item.badge);
        if (!day) return;
        const count = FARD_KEYS.filter((key) => String(item[key] ?? '') === 'mosque').length;
        if (dayKey(day) === today) todayMosque += count;
        if (day >= weekStart && day <= nowDate) weekMosque += count;
    });
    const now = Date.now();
    const nextKey = PRAYER_ROWS.map((row) => row.key).find((key) => {
        const at = times ? times.times[key] : null;
        return at instanceof Date && at.getTime() > now;
    });
    const done = PRAYER_ROWS.filter((row) => read(row.key)).length;
    return <div className="rm-card rm-prayers">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("مواقيت النهاردة")}</span>
            <span className="rm-card-meta">{t("طنطا · ")}{done}{t(" من 5")}</span>
        </div>
        <div className="rm-prayer-list">
            {PRAYER_ROWS.map((row) => {
                const state = read(row.key);
                const isNext = nextKey === row.key;
                const worth = state === 'home' ? POINTS.home : POINTS.mosque;
                return <div key={row.key} className={isNext ? 'rm-prayer is-next' : 'rm-prayer'}>
                    <div className="rm-prayer-main">
                        <div className="rm-prayer-name">
                            <span className="rm-title">{t(row.name)}</span>
                            {isNext ? <span className="rm-next">{t("الجاية")}</span> : null}
                        </div>
                        <span className="rm-prayer-time">{times ? times.label[row.key] : ''}</span>
                        <span className="rm-prayer-worth">{worth}{t(" نقط")}</span>
                        <div className="rm-seg" role="group" aria-label={t(row.name)}>
                            {PRAYER_SEGMENTS.map((segment) => <button
                                key={segment.key || 'none'}
                                type="button"
                                className={state === segment.key ? `rm-seg-btn is-on is-${segment.key || 'none'}` : 'rm-seg-btn'}
                                aria-pressed={state === segment.key}
                                disabled={!owner}
                                onClick={() => write(row.key, state === segment.key ? '' : segment.key)}
                            >{t(segment.label)}</button>)}
                        </div>
                    </div>
                    {row.sunnah.length ? <div className="rm-sunnah">
                        {row.sunnah.map((sunnah) => <button
                            key={sunnah.key}
                            type="button"
                            className={read(sunnah.key) === '1' ? 'rm-sun is-on' : 'rm-sun'}
                            aria-pressed={read(sunnah.key) === '1'}
                            disabled={!owner}
                            onClick={() => write(sunnah.key, read(sunnah.key) === '1' ? '' : '1')}
                        >{t(sunnah.prefix)}{t(sunnah.label)}<span className="rm-sun-worth">+{POINTS.sunnah}</span></button>)}
                    </div> : null}
                </div>;
            })}
            <div className="rm-prayer rm-witr">
                <div className="rm-prayer-main">
                    <div className="rm-prayer-name">
                        <span className="rm-title">{t("الوتر")}</span>
                        <span className="rm-meta">{t("بعد العشاء")}</span>
                    </div>
                    <span className="rm-prayer-time" />
                    <span className="rm-prayer-worth">{POINTS.witr}{t(" نقط")}</span>
                    <button
                        type="button"
                        className={read('witr') === '1' ? 'rm-sun is-on' : 'rm-sun'}
                        aria-pressed={read('witr') === '1'}
                        disabled={!owner}
                        onClick={() => write('witr', read('witr') === '1' ? '' : '1')}
                    >{read('witr') === '1' ? t("تم") : t("صلّيتها")}</button>
                </div>
            </div>
        </div>
        <div className="rm-prayer-foot">{t("في الجامع: النهاردة ")}{todayMosque}{t(" · الأسبوع ")}{weekMosque}</div>
    </div>;
}

/* ---------- quran wird ---------- */

type QuranAyah = { s: number; a: number; t: string; b?: number };

/* The whole mushaf is 1.5 MB, and the page shows two pages a day. It is a
   separate chunk fetched once the page is idle, so it never delays the page. */
let QURAN_PAGES: QuranAyah[][] = [];
let QURAN_SURAHS: string[] = [];
let WIRD_PAGES = 604;
let KAHF_AYAHS: QuranAyah[] = [];
let quranLoading: Promise<unknown> | null = null;
const quranListeners = new Set<() => void>();

function loadQuran() {
    if (quranLoading) return quranLoading;
    quranLoading = import('./quran.json').then((mod) => {
        const data = ((mod as { default?: unknown }).default || mod) as { pages: QuranAyah[][]; surahs: string[] };
        QURAN_PAGES = data.pages || [];
        QURAN_SURAHS = data.surahs || [];
        WIRD_PAGES = QURAN_PAGES.length || 604;
        KAHF_AYAHS = QURAN_PAGES.flat().filter((ayah) => ayah.s === 18);
        quranListeners.forEach((notify) => notify());
    }).catch(() => {});
    return quranLoading;
}

function useQuranText() {
    const [, bump] = React.useState(0);
    React.useEffect(() => {
        const notify = () => bump((n) => n + 1);
        quranListeners.add(notify);
        /* A timer as well as an idle slot: a backgrounded tab never gets idle
           time, and the Quran text is needed the moment he opens that section. */
        const timer = window.setTimeout(() => { loadQuran(); }, 1200);
        const idle = (window as unknown as { requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
        const handle = idle ? idle(() => { loadQuran(); }, { timeout: 2500 }) : 0;
        return () => {
            quranListeners.delete(notify);
            window.clearTimeout(timer);
            const cancel = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
            if (idle && cancel && handle) cancel(handle);
        };
    }, []);
}
const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function arabicNumber(value: number) {
    return String(value).split('').map((digit) => ARABIC_DIGITS[Number(digit)] ?? digit).join('');
}

function surahName(number: number) {
    return QURAN_SURAHS[number - 1] || '';
}

function WirdPageView({ page }: { page: number }) {
    const t = useTranslator();
    const ayahs = QURAN_PAGES[page - 1] || [];
    const ranges: { s: number; from: number; to: number }[] = [];
    ayahs.forEach((ayah) => {
        const last = ranges[ranges.length - 1];
        if (last && last.s === ayah.s) last.to = ayah.a;
        else ranges.push({ s: ayah.s, from: ayah.a, to: ayah.a });
    });
    let previous = 0;
    return <div className="rm-wird-page">
        <div className="rm-wird-head">
            <span className="rm-wird-num">{t("صفحة ")}{page}</span>
            <span className="rm-card-meta" lang="ar" dir="rtl">{ranges.map((range) => range.from === range.to
                ? `${surahName(range.s)} ${arabicNumber(range.from)}`
                : `${surahName(range.s)} ${arabicNumber(range.from)}–${arabicNumber(range.to)}`).join(' · ')}</span>
        </div>
        <div className="rm-wird-text" lang="ar" dir="rtl" translate="no">
            {ayahs.map((ayah, index) => {
                const start = ayah.s !== previous;
                previous = ayah.s;
                return <React.Fragment key={`${ayah.s}-${ayah.a}-${index}`}>
                    {start ? <span className="rm-wird-surah">سورة {surahName(ayah.s)}</span> : null}
                    {start && ayah.b === 1 ? <span className="rm-wird-basmala">{BASMALA}</span> : null}
                    <span className="rm-wird-ayah">{ayah.t}<span className="rm-wird-mark">{arabicNumber(ayah.a)}</span></span>
                </React.Fragment>;
            })}
        </div>
    </div>;
}

function WirdCard({ wird, log, owner }: { wird: LiveItem[]; log: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const record = wird[0];
    const rawPage = Number(record ? record.page : NaN);
    const rawPer = Number(record ? record.per : NaN);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.min(WIRD_PAGES, Math.round(rawPage)) : 1;
    const per = Number.isFinite(rawPer) && rawPer >= 1 ? Math.min(10, Math.round(rawPer)) : 2;
    const today = dayKey(new Date());
    const doneToday = (record ? String(record.badge ?? '') : '').slice(0, 10) === today;
    const daysLeft = Math.max(0, Math.ceil((WIRD_PAGES - page + 1) / per));
    const [editing, setEditing] = React.useState(false);
    const [draftPage, setDraftPage] = React.useState(String(page));
    const [draftPer, setDraftPer] = React.useState(String(per));
    const save = (props: Record<string, unknown>) => {
        const target = edits('wird');
        if (!target) return;
        if (record) target.update(record.id, props);
        else target.add({ page, per, ...props });
    };
    const finish = () => {
        if (doneToday) return;
        const next = Math.min(WIRD_PAGES, page + per);
        save({ page: next, per, badge: today });
        const target = edits('wirdlog');
        if (!target) return;
        const existing = log.find((item) => (String(item.badge ?? '')).slice(0, 10) === today);
        if (existing) target.update(existing.id, { badge: today, page, per });
        else target.add({ badge: today, page, per });
    };
    const pages: number[] = [];
    for (let index = 0; index < per; index += 1) {
        const value = page + index;
        if (value <= WIRD_PAGES) pages.push(value);
    }
    return <div className="rm-card rm-wird">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("صفحة ${} من ${}", page, WIRD_PAGES)}</span>
            <span className="rm-card-meta">{t("باقي ${} يوم · ${} نقط", daysLeft, POINTS.wird)}</span>
        </div>
        {pages.map((value, index) => <React.Fragment key={value}>
            {index > 0 ? <div className="rm-wird-break">{t("نهاية صفحة ${}", value - 1)}</div> : null}
            <WirdPageView page={value} />
        </React.Fragment>)}
        <div className="rm-actions">
            <button type="button" className={doneToday ? 'rm-save is-done' : 'rm-save'} onClick={finish} disabled={!owner || doneToday}>
                {doneToday ? t("خلصت الورد النهاردة") : t("خلصت الورد")}
            </button>
            <button type="button" className="rm-link" onClick={() => setEditing(!editing)} disabled={!owner}>
                {editing ? t("إلغاء") : t("تعديل الورد")}
            </button>
        </div>
        {editing ? <div className="rm-form">
            <div className="rm-field-row">
                <label className="rm-field">
                    <span className="rm-label">{t("صفحات في اليوم")}</span>
                    <input className="rm-input" inputMode="numeric" value={draftPer} onChange={(event) => setDraftPer(event.target.value)} />
                </label>
                <label className="rm-field">
                    <span className="rm-label">{t("ابدأ من صفحة")}</span>
                    <input className="rm-input" inputMode="numeric" value={draftPage} onChange={(event) => setDraftPage(event.target.value)} />
                </label>
            </div>
            <div className="rm-actions">
                <button
                    type="button"
                    className="rm-save"
                    disabled={!owner}
                    onClick={() => {
                        const nextPer = Math.min(10, Math.max(1, Math.round(Number(draftPer) || 2)));
                        const nextPage = Math.min(WIRD_PAGES, Math.max(1, Math.round(Number(draftPage) || 1)));
                        save({ per: nextPer, page: nextPage });
                        setEditing(false);
                    }}
                >{t("حفظ")}</button>
            </div>
        </div> : null}
    </div>;
}


/* ---------- one line journal ---------- */

function JournalCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const today = dayKey(new Date());
    const record = log.find((item) => String(item.badge ?? '').slice(0, 10) === today);
    const [draft, setDraft] = React.useState('');
    const [status, setStatus] = React.useState('');
    const [open, setOpen] = React.useState(false);
    React.useEffect(() => {
        setDraft(record ? String(record.title ?? '') : '');
    }, [record ? record.id : '', record ? String(record.title ?? '') : '']);
    const past = log
        .filter((item) => isDay(item.badge) && String(item.title ?? '').trim() !== '')
        .sort((a, b) => String(b.badge).localeCompare(String(a.badge)))
        .slice(0, 30);
    const save = () => {
        const text = draft.trim();
        if (!text) {
            setStatus('اكتب حاجة الأول');
            return;
        }
        const target = edits('journal');
        if (!target) {
            setStatus('الحفظ مش متاح هنا');
            return;
        }
        if (record) target.update(record.id, { title: text });
        else target.add({ badge: today, title: text });
        setStatus('اتحفظ');
    };
    return <div className="rm-card rm-journal">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("يوميات النهاردة")}</span>
            <span className="rm-card-meta">{record ? t("متحفظ · تعديله النهاردة بس") : t("اكتب اللي تحبه، كام سطر")}</span>
        </div>
        <textarea
            className="rm-input rm-journal-input"
            value={draft}
            rows={5}
            maxLength={1200}
            placeholder={t("إيه اللي حصل النهاردة؟ إيه اللي اتعلمته، وإيه اللي وقف قدامك")}
            onChange={(event) => { setDraft(event.target.value); setStatus(''); }}
            disabled={!owner}
        />
        <div className="rm-journal-row">
            <button type="button" className="rm-save" onClick={save} disabled={!owner}>{t("احفظ")}</button>
            <span className="rm-card-meta">{t("${} حرف", draft.trim().length)}</span>
        </div>
        {status ? <span className="rm-status">{t(status)}</span> : null}
        {past.length ? <div className="rm-journal-history">
            <button type="button" className="rm-link" onClick={() => setOpen(!open)} disabled={!owner}>
                {open ? t("اقفل السجل") : t("آخر ${} يوم", past.length)}
            </button>
            {open ? <div className="rm-journal-list">
                {past.map((item) => <div key={item.id} className="rm-journal-line">
                    <span className="rm-journal-date">{dayLabel(String(item.badge).slice(0, 10), lang)}</span>
                    <span className="rm-journal-text">{String(item.title ?? '')}</span>
                </div>)}
            </div> : null}
        </div> : null}
    </div>;
}

/* ---------- weekly story image ---------- */

function arabicCount(n: number, one: string, two: string, few: string, many: string): string {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return few;
    return many;
}

function WeekStory({ lessons, gym, sessions, prayerlog, points, owner }: {
    lessons: { item: LiveItem }[];
    gym: LiveItem[];
    sessions: LiveItem[];
    prayerlog: LiveItem[];
    points: Map<string, number>;
    owner: boolean;
}) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const [image, setImage] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');
    const end = new Date();
    const start = shift(end, -6);
    const from = dayKey(start);
    const to = dayKey(end);
    const inside = (key: string) => key >= from && key <= to;
    const lessonsDone = lessons.filter(({ item }) => item.done === true && isDay(item.badge) && inside(String(item.badge).slice(0, 10))).length;
    const activeDays = new Set<string>();
    lessons.forEach(({ item }) => { if (item.done === true && isDay(item.badge) && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    gym.forEach((item) => { if (isDay(item.badge) && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    sessions.forEach((item) => { if (isDay(item.badge) && minutesOf(item.detail) > 0 && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    prayerlog.forEach((item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return;
        if (FARD_KEYS.some((key) => String(item[key] ?? '') !== '')) activeDays.add(String(item.badge).slice(0, 10));
    });
    let mosque = 0;
    prayerlog.forEach((item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return;
        mosque += FARD_KEYS.filter((key) => String(item[key] ?? '') === 'mosque').length;
    });
    const gymSessions = gym.filter((item) => isDay(item.badge) && inside(String(item.badge).slice(0, 10))).length;
    const minutes = sessions.reduce((sum, item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return sum;
        return sum + minutesOf(item.detail);
    }, 0);
    let earned = 0;
    points.forEach((value, key) => { if (inside(key)) earned += value; });
    const rows: { value: string; label: string }[] = [
        { value: String(lessonsDone), label: arabicCount(lessonsDone, 'درس إكسل', 'درسان إكسل', 'دروس إكسل', 'درس إكسل') },
        { value: String(activeDays.size), label: arabicCount(activeDays.size, 'يوم نشاط', 'يومان نشاط', 'أيام نشاط', 'يوم نشاط') },
        { value: String(mosque), label: arabicCount(mosque, 'صلاة في الجامع', 'صلاتان في الجامع', 'صلوات في الجامع', 'صلاة في الجامع') },
        { value: String(gymSessions), label: arabicCount(gymSessions, 'جلسة جيم', 'جلستان جيم', 'جلسات جيم', 'جلسة جيم') },
        { value: String(minutes), label: arabicCount(minutes, 'دقيقة مذاكرة', 'دقيقتان مذاكرة', 'دقائق مذاكرة', 'دقيقة مذاكرة') },
        { value: String(earned), label: arabicCount(earned, 'نقطة', 'نقطتان', 'نقاط', 'نقطة') },
    ];
    const range = `${dayLabel(from, lang)} – ${dayLabel(to, lang)}`;
    const draw = async () => {
        setBusy(true);
        setError('');
        try {
            const anyDoc = document as Document & { fonts?: { ready: Promise<unknown> } };
            if (anyDoc.fonts) await anyDoc.fonts.ready;
            const canvas = document.createElement('canvas');
            canvas.width = 1080;
            canvas.height = 1920;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('no canvas');
            const ink = '#1B2124';
            const mint = '#35B98B';
            const mintDeep = '#12805F';
            const paper = '#F3F5F4';
            const slate = '#9FB0B3';
            ctx.fillStyle = ink;
            ctx.fillRect(0, 0, 1080, 1920);
            ctx.direction = 'rtl';
            ctx.textAlign = 'right';
            const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
                ctx.beginPath();
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.quadraticCurveTo(x + w, y, x + w, y + r);
                ctx.lineTo(x + w, y + h - r);
                ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
                ctx.lineTo(x + r, y + h);
                ctx.quadraticCurveTo(x, y + h, x, y + h - r);
                ctx.lineTo(x, y + r);
                ctx.quadraticCurveTo(x, y, x + r, y);
                ctx.closePath();
            };
            roundRect(96, 120, 140, 140, 36);
            ctx.fillStyle = mint;
            ctx.fill();
            ctx.fillStyle = ink;
            ctx.font = '600 62px "Plex Mono", "Plex Sans", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('RM', 166, 216);
            ctx.textAlign = 'right';
            ctx.fillStyle = paper;
            ctx.font = '500 46px "Plex Figures", "Plex Arabic", sans-serif';
            ctx.fillText(range, 984, 190);
            ctx.fillStyle = slate;
            ctx.font = '400 34px "Plex Figures", "Plex Arabic", sans-serif';
            ctx.fillText(t("آخر سبعة أيام"), 984, 244);
            ctx.strokeStyle = 'rgba(217,229,225,0.18)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(96, 330);
            ctx.lineTo(984, 330);
            ctx.stroke();
            const columns = [984, 552];
            const rowTops = [470, 800, 1130];
            rows.forEach((row, index) => {
                const x = columns[index % 2];
                const y = rowTops[Math.floor(index / 2)];
                ctx.textAlign = 'right';
                ctx.fillStyle = index % 3 === 0 ? mint : mintDeep === mintDeep ? mint : mint;
                ctx.fillStyle = mint;
                ctx.font = '500 150px "Plex Mono", "Plex Sans", monospace';
                ctx.fillText(row.value, x, y + 130);
                ctx.fillStyle = paper;
                ctx.font = '500 38px "Plex Figures", "Plex Arabic", sans-serif';
                ctx.fillText(t(row.label), x, y + 196);
            });
            ctx.strokeStyle = 'rgba(217,229,225,0.18)';
            ctx.beginPath();
            ctx.moveTo(96, 1560);
            ctx.lineTo(984, 1560);
            ctx.stroke();
            ctx.textAlign = 'right';
            ctx.fillStyle = paper;
            const signature = 'RABEA MAHMOUD';
            ctx.font = '500 52px "Plex Mono", "Plex Sans", monospace';
            if ('letterSpacing' in ctx) {
                (ctx as unknown as { letterSpacing: string }).letterSpacing = '9px';
                ctx.fillText(signature, 990, 1686);
                (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';
            } else {
                ctx.font = '500 38px "Plex Mono", "Plex Sans", monospace';
                ctx.fillText('R A B E A   M A H M O U D', 984, 1686);
            }
            setImage(canvas.toDataURL('image/png'));
        } catch (err) {
            setError('مقدرتش أعمل الصورة على المتصفح ده');
        } finally {
            setBusy(false);
        }
    };
    return <div className="rm-card rm-story">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("صورة الأسبوع")}</span>
            <span className="rm-card-meta">{range}</span>
        </div>
        <p className="rm-story-note">{t("الأرقام من سجلك لآخر سبعة أيام، والصورة بتتعمل على تليفونك مش على سيرفر.")}</p>
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={draw} disabled={busy}>
                {busy ? t("بستعد...") : image ? t("اعملها تاني") : t("اعمل الصورة")}
            </button>
            {image ? <a className="rm-download" href={image} download={`rm-week-${to}.png`}>{t("نزّل الصورة")}</a> : null}
        </div>
        {error ? <span className="rm-status">{t(error)}</span> : null}
        {image ? <div className="rm-story-preview"><img src={image} alt={t("صورة الأسبوع")} /></div> : null}
    </div>;
}


/* ---------- friday: surat al-kahf ---------- */


function KahfText() {
    const t = useTranslator();
    let previous = 0;
    return <div className="rm-wird-text rm-kahf-text" lang="ar" dir="rtl" translate="no">
        {KAHF_AYAHS.map((ayah, index) => {
            const start = ayah.s !== previous;
            previous = ayah.s;
            return <React.Fragment key={`${ayah.a}-${index}`}>
                {start ? <span className="rm-wird-surah">سورة {surahName(ayah.s)}</span> : null}
                {start && ayah.b === 1 ? <span className="rm-wird-basmala">{BASMALA}</span> : null}
                <span className="rm-wird-ayah">{ayah.t}<span className="rm-wird-mark">{arabicNumber(ayah.a)}</span></span>
            </React.Fragment>;
        })}
    </div>;
}

function KahfCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const today = dayKey(new Date());
    const read = log.some((item) => String(item.badge ?? '').slice(0, 10) === today);
    const [open, setOpen] = React.useState(false);
    const mark = () => {
        const target = edits('kahf');
        if (!target || read) return;
        target.add({ badge: today });
    };
    if (read) {
        return <div className="rm-card rm-kahf is-read">
            <div className="rm-card-head">
                <span className="rm-card-title">{t("سورة الكهف")}</span>
                <span className="rm-card-meta">{t("قرأتها · ${} نقط", POINTS.kahf)}</span>
            </div>
        </div>;
    }
    return <div className="rm-card rm-kahf">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("سورة الكهف")}</span>
            <span className="rm-card-meta">{t("${} نقط · الجمعة", POINTS.kahf)}</span>
        </div>
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={mark} disabled={!owner}>{t("قرأتها")}</button>
            <button type="button" className="rm-link" onClick={() => setOpen(!open)}>
                {open ? t("اقفل السورة") : t("اقرأ السورة")}
            </button>
        </div>
        {open ? <KahfText /> : null}
    </div>;
}


/* ---------- azkar and the weekly family call ---------- */

function FamilyCard({ familylog, owner }: { familylog: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const today = dayKey(new Date());
    const weekStart = weekStartOf(new Date());
    const familyDone = familylog.some((item) => {
        const day = dayOf(item.badge);
        return !!day && day >= weekStart && day <= new Date();
    });
    const callFamily = () => {
        const target = edits('familylog');
        if (!target || familyDone) return;
        target.add({ badge: today, title: 'اتصل بأهلك' });
    };
    return <div className="rm-card rm-azkar">
        <div className="rm-list">
            {new Date().getDay() === 5 ? <div className={familyDone ? 'rm-row is-done' : 'rm-row'}>
                <button
                    type="button"
                    className={familyDone ? 'rm-chip is-done' : 'rm-chip'}
                    aria-pressed={familyDone}
                    disabled={!owner || familyDone}
                    onClick={callFamily}
                >{familyDone ? t("تم") : t("خلصت")}</button>
                <div className="rm-row-body">
                    <span className="rm-title">{t("اتصل بأهلك")}</span>
                    <span className="rm-meta">{t("مرة في الأسبوع · الجمعة · ${} نقط", POINTS.family)}</span>
                </div>
            </div> : null}
        </div>
    </div>;
}

/* ---------- course queue ---------- */

const QUEUE_TRACKS = [
    { key: 'excel', name: 'إكسل' },
    { key: 'english', name: 'إنجليزي' },
    { key: 'gym', name: 'جيم' },
];

function QueueCard({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [track, setTrack] = React.useState('excel');
    const [draft, setDraft] = React.useState('');
    const list = React.useMemo(() => {
        return items
            .filter((item) => String(item.detail ?? '') === track)
            .map((item) => ({ item, order: Number(item.order) }))
            .sort((a, b) => (Number.isFinite(a.order) ? a.order : 0) - (Number.isFinite(b.order) ? b.order : 0));
    }, [items, track]);
    const add = () => {
        const text = draft.trim();
        if (!text) return;
        const target = edits('queue');
        if (!target) return;
        const nextOrder = list.length ? Math.max(...list.map((entry) => (Number.isFinite(entry.order) ? entry.order : 0))) + 1 : 1;
        target.add({ title: text, detail: track, order: nextOrder });
        setDraft('');
    };
    const move = (index: number, direction: number) => {
        const target = edits('queue');
        if (!target) return;
        const other = list[index + direction];
        const current = list[index];
        if (!other || !current) return;
        const a = Number.isFinite(current.order) ? current.order : index + 1;
        const b = Number.isFinite(other.order) ? other.order : index + direction + 1;
        target.update(current.item.id, { order: b });
        target.update(other.item.id, { order: a });
    };
    const toggle = (entry: { item: LiveItem; order: number }) => {
        const target = edits('queue');
        if (!target) return;
        const done = entry.item.done === true;
        target.update(entry.item.id, { done: !done, badge: done ? null : dayKey(new Date()) });
    };
    const remove = (id: string) => {
        const target = edits('queue');
        if (target) target.remove(id);
    };
    return <div className="rm-card rm-queue">
        <div className="rm-track-chips">
            {QUEUE_TRACKS.map((row) => <button
                key={row.key}
                type="button"
                className={track === row.key ? 'rm-track-chip is-on' : 'rm-track-chip'}
                onClick={() => setTrack(row.key)}
            >{t(row.name)}</button>)}
        </div>
        {list.length ? <div className="rm-list">
            {list.map((entry, index) => {
                const done = entry.item.done === true;
                return <div key={entry.item.id} className={done ? 'rm-row is-done rm-queue-row' : 'rm-row rm-queue-row'}>
                    <div className="rm-queue-actions">
                        <button type="button" className="rm-mini" onClick={() => move(index, -1)} disabled={!owner || index === 0} aria-label={t("فوق")}>↑</button>
                        <button type="button" className="rm-mini" onClick={() => move(index, 1)} disabled={!owner || index === list.length - 1} aria-label={t("تحت")}>↓</button>
                    </div>
                    <button type="button" className={done ? 'rm-chip is-done' : 'rm-chip'} aria-pressed={done} disabled={!owner} onClick={() => toggle(entry)}>{done ? t("تم") : t("خلصت")}</button>
                    <div className="rm-row-body">
                        <span className="rm-title">{entry.item.title || ''}</span>
                    </div>
                    <button type="button" className="rm-mini rm-mini-del" onClick={() => remove(entry.item.id)} disabled={!owner} aria-label={t("امسح")}>×</button>
                </div>;
            })}
        </div> : <p className="rm-story-note">{t("مفيش حاجة في الطابور هنا. ضيف اللي بعده.")}</p>}
        <div className="rm-add-row">
            <input
                className="rm-input"
                value={draft}
                placeholder={t("اللي بعده في المسار ده")}
                onChange={(event) => setDraft(event.target.value)}
            />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف")}</button>
        </div>
    </div>;
}


/* ---------- weekly exam ---------- */

function WeeklyExam({ quiz, lessons, exam, owner }: { quiz: LiveItem[]; lessons: LiveItem[]; exam: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const weekKey = dayKey(weekStartOf(new Date()));
    const [picks, setPicks] = React.useState<Record<string, number>>({});
    const [submitted, setSubmitted] = React.useState(false);
    const weekAgo = shift(new Date(), -6);
    const recent = React.useMemo(() => {
        const ids = new Set(lessons
            .filter((item) => item.done === true && !!dayOf(item.badge))
            .filter((item) => {
                const day = dayOf(item.badge);
                return !!day && day >= weekAgo && day <= new Date();
            })
            .map((item) => item.id));
        return quiz.filter((item) => ids.has(String(item.detail || '')));
    }, [quiz, lessons, weekAgo.getTime()]);
    const lessonCount = React.useMemo(() => new Set(recent.map((item) => String(item.detail))).size, [recent]);
    const questions = React.useMemo(() => {
        const score = (item: LiveItem) => {
            const text = `${item.id}${weekKey}`;
            let hash = 0;
            for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 1000003;
            return hash;
        };
        return [...recent].sort((a, b) => score(a) - score(b)).slice(0, 10);
    }, [recent, weekKey]);
    const record = exam.find((item) => String(item.title || '') === weekKey);
    const score = record ? firstNumber(record.detail) : 0;
    const total = record ? firstNumber(record.note) : 0;

    const submit = () => {
        const target = edits('exam');
        if (!target) return;
        const right = questions.filter((question) => picks[question.id] === question.answer).length;
        const props = { title: weekKey, detail: String(right), note: String(questions.length), badge: dayKey(new Date()) };
        if (record) target.update(record.id, props);
        else target.add(props);
        setSubmitted(true);
    };

    if (lessonCount < 4) {
        return <div className="rm-card">
            <p className="rm-story-note">{t("الامتحان محتاج ٤ دروس عليها أسئلة من اللي خلصتهم في آخر أسبوع. عندك ${}، والأسئلة لسه بتتكتب لبقية الدروس.", lessonCount)}</p>
        </div>;
    }
    return <div className="rm-card rm-exam">
        <div className="rm-card-head">
            <span className="rm-card-title">{record ? t("نتيجتك: ${} من ${}", score, total) : t("امتحان الأسبوع · ${} سؤال", questions.length)}</span>
            <span className="rm-card-meta">{t("${} نقطة لو عديت", POINTS.exam)}</span>
        </div>
        {record && !submitted ? <p className="rm-story-note">{score >= Math.ceil(total * 0.7) ? t("عدّيت الأسبوع ده.") : t("لسه محتاج ٧ صح من ١٠. جرّب تاني.")}</p> : null}
        {!record || submitted ? <div className="rm-exam-body">
            {questions.map((question, index) => {
                const opts = Array.isArray(question.opts) ? question.opts : [];
                return <div key={question.id} className="rm-quiz-q">
                    <span className="rm-quiz-text">{`${index + 1}. ${question.title || ''}`}</span>
                    <div className="rm-opts">
                        {opts.map((opt, optIndex) => {
                            const chosen = picks[question.id] === optIndex;
                            return <button
                                key={optIndex}
                                type="button"
                                className={chosen ? 'rm-opt is-right' : 'rm-opt'}
                                disabled={!owner}
                                onClick={() => setPicks({ ...picks, [question.id]: optIndex })}
                            >{opt}</button>;
                        })}
                    </div>
                </div>;
            })}
            <div className="rm-actions">
                <button type="button" className="rm-save" onClick={submit} disabled={!owner || Object.keys(picks).length < questions.length}>{t("سلّم الامتحان")}</button>
                <span className="rm-card-meta">{t("${} من ${}", Object.keys(picks).length, questions.length)}</span>
            </div>
        </div> : null}
    </div>;
}

/* ---------- pages ---------- */

function SubHead({ title, meta }: { title: string; meta?: string }) {
    return <div className="rm-subhead">
        <span className="rm-subhead-title">{title}</span>
        {meta ? <span className="rm-subhead-meta">{meta}</span> : null}
    </div>;
}

const SECTIONS = [
    { to: '/religion', label: 'أذكاري', labelAr: 'أذكاري' },
    { to: '/study', label: 'Study', labelAr: 'المذاكرة' },
    { to: '/gym', label: 'Gym', labelAr: 'الجيم' }
];

/* The hero at the top of النهاردة: a glossy black robot with a chrome helmet,
   hovering above a mint light. It is drawn here in SVG rather than pulled from
   a 3D scene: the Spline scene from the reference is 1.3 MB plus a 2.4 MB
   runtime that needs its whole wasm build served beside it, which would cost a
   phone more than the whole rest of this page. The rig leans toward the
   pointer, floats while it rests, and drops in once when the page opens. */
/* Home keeps the live 3D scene. Section pages fetch only their own still pose. */
const ROBOT_POSES: Record<string, string> = {
    '/today': 'today',
    '/app': 'today',
    '/tracks': 'tracks',
    '/study': 'study',
    '/study/marketing': 'study',
    '/study/university': 'university',
    '/study/data-analysis': 'data',
    '/study/programming': 'code',
    '/english': 'study',
    '/time': 'study',
    '/gym': 'gym',
    '/religion': 'religion',
    '/points': 'points'
};

function HeroRobot({ full = false, pose }: { full?: boolean; pose?: string } = {}) {
    const t = useTranslator();
    const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
    const [is3d, setIs3d] = React.useState(false);

    /* The real scene: the Spline runtime and the scene file are served from this
       same site, so nothing is imported from another origin. It loads after the
       page is idle, so nothing waits on it. There is no drawn stand-in any more:
       the panel holds the greeting and the scene fades in over it. */
    React.useEffect(() => {
        if (typeof window === 'undefined' || !full) return;
        let alive = true;
        const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || './';
        const start = () => {
            const runtimeUrl = new URL(base + 'spline/runtime.standalone.webgl.js', window.location.href).href;
            const sceneUrl = new URL(base + 'spline/scene.splinecode', window.location.href).href;
            import(/* @vite-ignore */ runtimeUrl)
                .then(async (mod: { Application: new (canvas: HTMLCanvasElement) => { load: (url: string) => Promise<unknown> } }) => {
                    const canvas = canvasRef.current;
                    if (!alive || !canvas) return;
                    const app = new mod.Application(canvas);
                    await app.load(sceneUrl);
                    if (!alive) return;
                    window.dispatchEvent(new Event('resize'));
                    setIs3d(true);
                })
                .catch(() => {
                    /* anything unexpected leaves the drawn robot in place */
                });
        };
        const idle = (window as unknown as { requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
        const handle = idle ? idle(start, { timeout: 2500 }) : window.setTimeout(start, 900);
        return () => {
            alive = false;
            const cancel = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
            if (idle && cancel) cancel(handle);
            else window.clearTimeout(handle);
        };
    }, [full]);


    if (pose) {
        return <section className="rm-hero rm-hero-pose" aria-label={t("أهلاً")}>
            <img className="rm-hero-pose-img" src={ROBOT_ART[pose] || ROBOT_ART.study} alt="" width={2240} height={1077} />
        </section>;
    }

    return <section className={(is3d ? "rm-hero is-3d" : "rm-hero") + (full ? " rm-hero-full" : "")} aria-label={t("أهلاً")}>
        {full ? <p className="rm-hero-hi" dir="ltr">Hi Rabe3</p> : null}
        <div className="rm-hero-stage">
            <div className="rm-hero-3d" aria-hidden="true">
                <canvas className="rm-hero-canvas" ref={canvasRef} />
            </div>
        </div>
    </section>;
}

/* One sticky bar for the whole site: the chips he needs on the left, the way
   home on the other side. The chips scroll sideways inside it, so a narrow
   phone never squeezes them or pushes the home control out of reach. */
const ThemeContext = React.createContext({ dark: false, toggle: () => {} });
const THEME_KEY = 'rm-theme';
const THEME_CSS = `
.rm-display-control { flex: none; display: grid; place-items: center; width: 40px; min-height: 40px; padding: 0; border: 1px solid var(--rm-mist); border-radius: 999px; background: var(--rm-card); color: var(--rm-ink); cursor: pointer; }
.rm-hero-hi { white-space: nowrap; }
.rm-display-control:hover { background: var(--rm-paper); }
.rm-display-control:focus-visible { outline: 2px solid var(--rm-mint-deep); outline-offset: 2px; }
:root[data-rm-theme="dark"] { color-scheme: dark; --rm-ink: #EFF5F3; --rm-slate: #AABFBA; --rm-mint: #68DABB; --rm-mint-deep: #7CE5C6; --rm-mist: #3C544E; --rm-paper: #202D2A; --rm-card: #131D1B; --rm-on-mint: #14221D; }
[data-rm-theme="dark"] :is(.rm-chip.is-done,.rm-timer-btn.is-running,.rm-next,.rm-seg-btn.is-on.is-home,.rm-seg-btn.is-on.is-mosque) { color: var(--rm-on-mint); }
[data-rm-theme="dark"] .rm-heat-cell { background: var(--rm-paper); }
[data-rm-theme="dark"] .rm-figure { --hairline-plate: var(--rm-card); --hairline-hi: var(--rm-ink); --hairline-edge: var(--rm-slate); --hairline-mid: var(--rm-slate); --hairline-lo: var(--rm-mist); }
[data-rm-theme="dark"] .rm-chart { --charts-label-color: var(--rm-ink); --charts-muted-color: var(--rm-slate); --charts-axis-line-color: var(--rm-mist); --charts-tooltip-bg: var(--rm-paper); --charts-tooltip-value: var(--rm-ink); }
`;

function StickyBar({ children, label }: { children: React.ReactNode; label: string }) {
    const t = useTranslator();
    const { dark, toggle } = React.useContext(ThemeContext);
    const { language, toggleLanguage } = React.useContext(LanguageContext);
    return <div className="rm-sticky-bar" dir="ltr">
        <nav className="rm-sticky-chips" aria-label={t(label)}>{children}</nav>
        <button type="button" className="rm-display-control rm-theme-toggle" aria-label={t("الوضع الداكن")} aria-pressed={dark} title={dark ? t("الوضع الفاتح") : t("الوضع الداكن")} onClick={toggle}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/></> : <path d="M20.8 15A8.8 8.8 0 0 1 9 3.2 8.8 8.8 0 1 0 20.8 15Z"/>}
            </svg>
        </button>
        <button type="button" className="rm-display-control rm-language-toggle" onClick={toggleLanguage} aria-label={language === 'ar' ? 'Switch to English' : 'التبديل للعربية'} title={language === 'ar' ? 'English' : 'العربية'} lang={language === 'ar' ? 'en' : 'ar'}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>
            </svg>
        </button>
        <NavLink to="/" end className="rm-home-chip" dir={language === 'ar' ? 'rtl' : 'ltr'}>{t("الرئيسية")}</NavLink>
    </div>;
}

/* The landing page: the greeting and the robot, then one card per section, so
   everything he keeps is one tap from the root. */
const HOME_CARDS = [
    { to: '/today', label: 'النهاردة', note: 'نقط اليوم، يومياتك، وسلسلتك' },
    { to: '/tracks', label: 'مساراتي', note: 'إكسل وإنجليزي وجيم، وهدف الشهر' },
    { to: '/study', label: 'Study', note: 'Marketing و University و Data Analysis و Programming و English' },
    { to: '/points', label: 'نقطي', note: 'إجمالي النقط، وأيام ورا بعض' },
    { to: '/religion', label: 'أذكاري', note: 'الفروض والسنن، الأذكار، وورد القرآن' },
    { to: '/gym', label: 'Gym', note: 'تمرين النهاردة وسجل التمارين' }
];

function HomePage({ streak }: { streak: { current: number; longest: number; activeToday: boolean } }) {
    const t = useTranslator();
    return <>
        <Header title={t("الرئيسية")} fact={t("${} أقسام", HOME_CARDS.length)} intro={t("كل حاجة في مكان واحد. دوس على القسم اللي عايزه.")} />
        <StreakCard {...streak} />
        <div className="rm-home-grid">
            {HOME_CARDS.map((card) => <NavLink key={card.to} to={card.to} className="rm-home-card">
                <span className="rm-home-card-title">{t(card.label)}</span>
                <span className="rm-home-card-note">{t(card.note)}</span>
            </NavLink>)}
        </div>
    </>;
}

/* The Study hub: one card per area, so every study place is reachable from
   here. English sits with them, not in the top sections row. */
const STUDY_CARDS = [
    { to: '/study/marketing', label: 'Marketing', note: 'كورسات وشغل التسويق، خطوة خطوة.' },
    { to: '/study/university', label: 'University', note: 'موادك ومحاضراتك وتسكات الجامعة.' },
    { to: '/study/data-analysis', label: 'Data Analysis', note: 'Excel 67 حلقة، وكويز على كل جزء.' },
    { to: '/study/programming', label: 'Programming', note: 'الكورسات والتمارين، وكورس JavaScript كامل.' },
    { to: '/english', label: 'English', note: '5 جمل + فويس نوت كل يوم.' }
];

function StudyPage() {
    const t = useTranslator();
    return <>
        <Header title="Study" fact={t("${} أقسام", STUDY_CARDS.length)} intro={t("كل قسم في كارت. دوس على اللي عايزه.")} />
        <div className="rm-home-grid">
            {STUDY_CARDS.map((card) => <NavLink key={card.to} to={card.to} className="rm-home-card">
                <span className="rm-home-card-title">{t(card.label)}</span>
                <span className="rm-home-card-note">{t(card.note)}</span>
            </NavLink>)}
        </div>
    </>;
}

function SectionNav({ sticky = false }: { sticky?: boolean } = {}) {
    const t = useTranslator();
    const { language } = React.useContext(LanguageContext);
    const langDir = language === 'ar' ? 'rtl' : 'ltr';
    if (sticky) {
        return <StickyBar label={t("أقسام الموقع")}>
            <NavLink to="/time" dir={langDir}>Study Time</NavLink>
            {SECTIONS.map((section) => <NavLink key={section.to} to={section.to} dir={langDir}>{section.label}</NavLink>)}
        </StickyBar>;
    }
    return <div className="rm-navs">
        <nav className="rm-jump rm-jump-top" aria-label="Study Time">
            <NavLink to="/time">Study Time</NavLink>
        </nav>
        <nav className="rm-jump" aria-label={t("أقسام النهاردة")}>
            {SECTIONS.map((section) => <NavLink key={section.to} to={section.to}>{t(section.label)}</NavLink>)}
        </nav>
    </div>;
}

function TodayPage({ today, streak, owner, total, gym, sessions, cells, prayerlog, journal, allLessons, points, perDay, excel, english, studytime, queue, planLessons }: {
    today: LiveItem[];
    streak: { current: number; longest: number; activeToday: boolean };
    owner: boolean;
    total: number;
    gym: LiveItem[];
    sessions: LiveItem[];
    cells: { key: string; level: number; future: boolean }[];
    prayerlog: LiveItem[];
    journal: LiveItem[];
    allLessons: { item: LiveItem }[];
    points: { earned: number; possible: number; total: number };
    perDay: Map<string, number>;
    excel: { done: number; total: number; nextNumber: number; nextTitle: string };
    english: LiveItem[];
    studytime: LiveItem[];
    queue: LiveItem[];
    planLessons: { item: LiveItem }[];
}) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const earned = today.filter((item) => item.done === true).reduce((sum, item) => sum + firstNumber(item.detail), 0);
    const possible = today.reduce((sum, item) => sum + firstNumber(item.detail), 0);
    const countedEarned = useCountUp(earned);
    return <>
        <Header title={<span className="rm-title-with-mark"><LoopMark className="rm-fig-spot" /><span>{t("النهاردة")}</span></span>} fact={(lang === 'en' ? EN_TODAY_LABEL : TODAY_LABEL).format(new Date())} intro={t("نقط النهاردة، يومياتك، وسلسلتك. كل قسم من فوق في صفحته.")} />
        <PointsStrip earned={points.earned} possible={points.possible} />
        <AssistantCard excel={excel} english={english} gym={gym} studytime={studytime} queue={queue} streak={streak} points={points} planLessons={planLessons} />
        <JournalCard log={journal} owner={owner} />
        <StreakCard {...streak} />
        <Heatmap cells={cells} />
        <WeekStory lessons={allLessons} gym={gym} sessions={sessions} prayerlog={prayerlog} points={perDay} owner={owner} />
        {today.length ? <Group label={t("${} من ${} نقطة", countedEarned, possible)} heading={t("مهام اليوم")}>
            <div className="rm-list rm-anim">
                {today.map((item) => <DoneRow key={item.id} collection="today" item={item} owner={owner} />)}
            </div>
        </Group> : null}
        <Caption>{t("الإجمالي: ")}{total}{t(" نقطة، محسوب من اللي علّمته. النقط بتزيد لما تعلّم وبتنقص لو شلت العلامة.")}</Caption>
    </>;
}

/* ---------- morning and evening adhkar ---------- */

type Dhikr = { id: string; text: string; count: number };
const ADHKAR = ADHKAR_DATA as { morning: Dhikr[]; evening: Dhikr[] };

function AdhkarCard({ items, log, owner, slot, slotKey, title, window }: { items: LiveItem[]; log: LiveItem[]; owner: boolean; slot: 'morning' | 'evening'; slotKey: string; title: string; window: string }) {
    const t = useTranslator();
    const [shown, setShown] = React.useState(false);
    const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
    const [optimistic, setOptimistic] = React.useState<Record<string, number>>({});
    const ids = React.useRef<Record<string, string>>({});
    const pending = React.useRef<Record<string, number>>({});
    const timers = React.useRef<Record<string, number>>({});
    const today = dayKey(new Date());

    const stored = React.useMemo(() => {
        const map: Record<string, number> = {};
        items.forEach((item) => {
            if ((item.badge || '').slice(0, 10) !== today) return;
            const key = item.title || '';
            map[key] = firstNumber(item.detail);
            ids.current[key] = item.id;
        });
        return map;
    }, [items, today]);

    const countOf = (key: string) => (optimistic[key] !== undefined ? optimistic[key] : (stored[key] || 0));

    const write = (key: string, value: number) => {
        const target = edits('adhkar');
        if (!target) return;
        const id = ids.current[key];
        if (id) target.update(id, { detail: String(value), badge: today });
        else {
            const created = target.add({ title: key, badge: today, detail: String(value) });
            if (created) ids.current[key] = created;
        }
    };

    const flush = (key: string) => {
        const value = pending.current[key];
        if (value === undefined) return;
        delete pending.current[key];
        write(key, value);
    };

    React.useEffect(() => () => {
        Object.keys(pending.current).forEach((key) => {
            const value = pending.current[key];
            if (value === undefined) return;
            write(key, value);
        });
    }, []);

    const list = ADHKAR[slot];
    const doneCount = list.filter((dhikr) => countOf(`${slot}:${dhikr.id}`) >= dhikr.count).length;

    const logRecord = log.find((item) => String(item.badge ?? '').slice(0, 10) === today);
    const azkarDone = logRecord ? String(logRecord[slotKey] ?? '') === '1' : false;
    const toggleAzkar = () => {
        const target = edits('prayerlog');
        if (!target) return;
        const props: Record<string, unknown> = { badge: today, [slotKey]: azkarDone ? null : '1' };
        if (logRecord) target.update(logRecord.id, props);
        else target.add(props);
    };
    const doneFooter = <div className="rm-dh-done">
        <button
            type="button"
            className={azkarDone ? 'rm-chip is-done' : 'rm-chip'}
            aria-pressed={azkarDone}
            disabled={!owner}
            onClick={toggleAzkar}
        >{azkarDone ? t("تم") : t("خلصت")}</button>
        <span className="rm-dh-points">{t("${} نقط", POINTS.azkar)}</span>
    </div>;

    const tap = (dhikr: Dhikr) => {
        if (!owner) return;
        const key = `${slot}:${dhikr.id}`;
        const next = Math.min(dhikr.count, countOf(key) + 1);
        setOptimistic((prev) => ({ ...prev, [key]: next }));
        pending.current[key] = next;
        if (timers.current[key]) window.clearTimeout(timers.current[key]);
        timers.current[key] = window.setTimeout(() => flush(key), 700);
    };

    const reset = (dhikr: Dhikr) => {
        const key = `${slot}:${dhikr.id}`;
        setOptimistic((prev) => ({ ...prev, [key]: 0 }));
        pending.current[key] = 0;
        if (timers.current[key]) window.clearTimeout(timers.current[key]);
        flush(key);
    };

    if (!shown) {
        return <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{title}</span>
                <span className="rm-card-meta">{t("${} من ${}", doneCount, list.length)}</span>
            </div>
            <p className="rm-dh-window">{window}</p>
            <div className="rm-add-row">
                <button type="button" className="rm-add" onClick={() => setShown(true)}>{t("افتح الأذكار")}</button>
            </div>
            {doneFooter}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{title}</span>
            <span className="rm-card-meta">{t("${} من ${}", doneCount, list.length)}</span>
        </div>
        <p className="rm-dh-window">{window}</p>
        <div className="rm-dhikr-list">
            {list.map((dhikr) => {
                const key = `${slot}:${dhikr.id}`;
                const count = countOf(key);
                const done = count >= dhikr.count;
                const long = dhikr.text.length > 230;
                const isOpen = expanded[key] === true;
                return <div className={done ? 'rm-dhikr is-done' : 'rm-dhikr'} key={key}>
                    <p lang="ar" dir="rtl" translate="no" className={long && !isOpen ? 'rm-dhikr-text is-clamped' : 'rm-dhikr-text'}>{dhikr.text}</p>
                    {long ? <button type="button" className="rm-dhikr-more" onClick={() => setExpanded((prev) => ({ ...prev, [key]: !isOpen }))}>
                        {isOpen ? t("اقفل") : t("اقرأ الباقي")}
                    </button> : null}
                    <div className="rm-dhikr-foot">
                        <button type="button" className={done ? 'rm-dhikr-btn is-done' : 'rm-dhikr-btn'} onClick={() => tap(dhikr)} disabled={!owner}>
                            {done ? t("تم") : dhikr.count > 1 ? t("${} من ${}", count, dhikr.count) : t("قلتها")}
                        </button>
                        {count > 0 && owner ? <button type="button" className="rm-del" onClick={() => reset(dhikr)} aria-label={t("ابدأ من الأول")}>↺</button> : null}
                    </div>
                </div>;
            })}
        </div>
        <div className="rm-add-row">
            <button type="button" className="rm-add" onClick={() => setShown(false)}>{t("اقفل الأذكار")}</button>
        </div>
        {doneFooter}
    </div>;
}

function ReligionPage({ owner, prayerlog, familylog, wird, wirdlog, kahflog, adhkar }: {
    owner: boolean;
    prayerlog: LiveItem[];
    familylog: LiveItem[];
    wird: LiveItem[];
    wirdlog: LiveItem[];
    kahflog: LiveItem[];
    adhkar: LiveItem[];
}) {
    const t = useTranslator();
    const per = Math.min(10, Math.max(1, Math.round(Number(wird[0] ? wird[0].per : NaN) || 2)));
    const friday = new Date().getDay() === 5;
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="moon-stars" color="#2F8C77" className="rm-fig-spot" /><span>{t("أذكاري")}</span></span>} fact={t("5 فروض + السنن · الأذكار · الورد")} intro={t("الفروض والسنن، الأذكار، وورد القرآن.")} />
        <SubHead title={t("الصلوات")} meta={t("5 فروض + السنن")} />
        <PrayersCard log={prayerlog} owner={owner} />
        <SubHead title={t("الأذكار")} meta={t("${} نقط لكل واحد", POINTS.azkar)} />
        <AdhkarCard items={adhkar} log={prayerlog} owner={owner} slot="morning" slotKey="azkar-am" title={t("أذكار الصباح")} window={t("من بعد الفجر لحد طلوع الشمس")} />
        <AdhkarCard items={adhkar} log={prayerlog} owner={owner} slot="evening" slotKey="azkar-pm" title={t("أذكار المساء")} window={t("من بعد العصر لحد غروب الشمس")} />
        {friday ? <FamilyCard familylog={familylog} owner={owner} /> : null}
        <SubHead title={t("ورد القرآن")} meta={t("${} صفحة في اليوم", per)} />
        <WirdCard wird={wird} log={wirdlog} owner={owner} />
        {friday ? <>
            <SubHead title={t("سورة الكهف")} meta={t("الجمعة")} />
            <KahfCard log={kahflog} owner={owner} />
        </> : null}
    </>;
}

const STUDY_VIEWS = [
    { to: '/study/marketing', label: 'Marketing', labelAr: 'التسويق', end: true },
    { to: '/study/university', label: 'University', labelAr: 'الجامعة', end: false },
    { to: '/study/data-analysis', label: 'Data Analysis', labelAr: 'تحليل البيانات', end: false },
    { to: '/study/programming', label: 'Programming', labelAr: 'البرمجة', end: false }
];

/* مساراتي is gone and its five places moved to /study/data-analysis. Anyone
   still holding the old link lands there instead of on a blank page. */
function RedirectTo({ to }: { to: string }) {
    React.useEffect(() => {
        window.location.hash = to;
        window.scrollTo({ top: 0, behavior: 'auto' });
    }, [to]);
    return null;
}

function StudyNav({ sticky = false }: { sticky?: boolean } = {}) {
    const t = useTranslator();
    const { language } = React.useContext(LanguageContext);
    const langDir = language === 'ar' ? 'rtl' : 'ltr';
    if (sticky) {
        return <StickyBar label={t("أقسام المذاكرة")}>
            {STUDY_VIEWS.map((view) => <NavLink key={view.to} to={view.to} end={view.end} dir={langDir}>{view.label}</NavLink>)}
        </StickyBar>;
    }
    return <nav className="rm-jump rm-jump-sub rm-jump-four" aria-label={t("أقسام المذاكرة")}>
        {STUDY_VIEWS.map((view) => <NavLink key={view.to} to={view.to} end={view.end}>{view.label}</NavLink>)}
    </nav>;
}

function UniversityCard({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [title, setTitle] = React.useState('');
    const [status, setStatus] = React.useState('');
    const add = () => {
        const name = title.trim();
        if (!name) { setStatus('اكتب اسم المادة الأول'); return; }
        const target = edits('university');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: name });
        setTitle('');
        setStatus('اتضافت');
    };
    const remove = (id: string) => {
        const target = edits('university');
        if (target) target.remove(id);
    };
    const done = items.filter((item) => item.done === true).length;

    if (items.length === 0) {
        return <div className="rm-card rm-empty-state">
            <span className="rm-card-title">{t("لسه مفيش حاجة هنا")}</span>
            <p className="rm-empty">{t("ضيف أول مادة أو محاضرة أو تسك من الجامعة، وهتلاقيها هنا، وتعلّم عليها لما تخلصها.")}</p>
            <div className="rm-add-row">
                <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t("اسم المادة أو المحاضرة")} />
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف")}</button>
            </div>
            {status ? <span className="rm-status">{t(status)}</span> : null}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("مواد الجامعة")}</span>
            <span className="rm-card-meta">{t("${} من ${}", done, items.length)}</span>
        </div>
        <div className="rm-list">
            {items.map((item) => <div key={item.id} className="rm-row-wrap">
                <DoneRow collection="university" item={item} owner={owner} hideDetail />
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
        </div>
        <div className="rm-add-row">
            <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t("ضيف مادة أو محاضرة")} />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف")}</button>
        </div>
        {status ? <span className="rm-status">{t(status)}</span> : null}
    </div>;
}

function UniversityPage({ owner, items }: { owner: boolean; items: LiveItem[] }) {
    const t = useTranslator();
    const done = items.filter((item) => item.done === true).length;
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="graduation-cap" color="#7A62C4" className="rm-fig-spot" /><span>University</span></span>} fact={items.length ? t("${} من ${}", done, items.length) : t("لسه فاضي")} intro={t("موادك ومحاضراتك وتسكات الجامعة.")} />
        <UniversityCard items={items} owner={owner} />
    </>;
}

function SubjectCard({ collection, items, owner, title, placeholder, emptyTitle, emptyText }: {
    collection: string;
    items: LiveItem[];
    owner: boolean;
    title: string;
    placeholder: string;
    emptyTitle: string;
    emptyText: string;
}) {
    const t = useTranslator();
    const [name, setName] = React.useState('');
    const [status, setStatus] = React.useState('');
    const add = () => {
        const value = name.trim();
        if (!value) { setStatus('اكتب الاسم الأول'); return; }
        const target = edits(collection);
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: value });
        setName('');
        setStatus('اتضافت');
    };
    const remove = (id: string) => {
        const target = edits(collection);
        if (target) target.remove(id);
    };
    const done = items.filter((item) => item.done === true).length;

    if (items.length === 0) {
        return <div className="rm-card rm-empty-state">
            <span className="rm-card-title">{emptyTitle}</span>
            <p className="rm-empty">{emptyText}</p>
            <div className="rm-add-row">
                <input className="rm-input" value={name} onChange={(event) => setName(event.target.value)} placeholder={placeholder} />
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف")}</button>
            </div>
            {status ? <span className="rm-status">{t(status)}</span> : null}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{title}</span>
            <span className="rm-card-meta">{t("${} من ${}", done, items.length)}</span>
        </div>
        <div className="rm-list">
            {items.map((item) => <div key={item.id} className="rm-row-wrap">
                <DoneRow collection={collection} item={item} owner={owner} hideDetail />
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
        </div>
        <div className="rm-add-row">
            <input className="rm-input" value={name} onChange={(event) => setName(event.target.value)} placeholder={placeholder} />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف")}</button>
        </div>
        {status ? <span className="rm-status">{t(status)}</span> : null}
    </div>;
}

function SubjectPage({ owner, items, collection, title, intro, placeholder, emptyTitle, emptyText, mark, markColor }: {
    owner: boolean;
    items: LiveItem[];
    collection: string;
    title: string;
    intro: string;
    placeholder: string;
    emptyTitle: string;
    emptyText: string;
    mark: SectionIconName;
    markColor: string;
}) {
    const t = useTranslator();
    const done = items.filter((item) => item.done === true).length;
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name={mark} color={markColor} className="rm-fig-spot" /><span>{title}</span></span>} fact={items.length ? t("${} من ${}", done, items.length) : t("لسه فاضي")} intro={intro} />
        <SubjectCard collection={collection} items={items} owner={owner} title={title} placeholder={placeholder} emptyTitle={emptyTitle} emptyText={emptyText} />
    </>;
}

function EnglishPage({ owner, english, plan }: {
    owner: boolean;
    english: LiveItem[];
    plan: LiveItem[];
}) {
    const t = useTranslator();
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const englishToday = english.filter((item) => (item.detail || '').slice(0, 10) === day);
    const sentences = englishToday.filter((item) => item.badge !== 'voice' && item.badge !== 'mistake');
    const doneSentences = sentences.filter((item) => item.done === true).length;
    return <>
        <Header title="English" fact={sentences.length ? t("${} من ${} جمل", doneSentences, sentences.length) : t("5 جمل + فويس نوت")} intro={t("خمس جمل كل يوم، والفويس نوت بتاعك.")} />
        <SubHead title={t("الجمل والصوت")} meta={t("5 جمل + فويس نوت كل يوم")} />
        <div className="rm-list">
            <PlanRow
                kind="english"
                label={t("5 جمل إنجليزي")}
                meta={sentences.length ? t("${} من ${} جملة مسجلة", doneSentences, sentences.length) : t("لسه مفيش جمل مسجلة النهاردة")}
                points={POINTS.englishSentences}
                existing={todayPlan.find((item) => item.badge === 'english')}
                owner={owner}
            />
        </div>
        <EnglishDay day={day} items={englishToday} owner={owner} />
    </>;
}

/* His five-day workout, exactly as the plan he sent: the same day names, the
   same exercise order, and the same numbers. Nothing here is filled in by the
   page; a weight that was never logged stays "مفيش سجل". */
type WorkoutExercise = { name: string; warmup: string; work: string; rest: string; last: string };
type WorkoutDay = { id: string; title: string; note: string; exercises: WorkoutExercise[] };

const WORKOUT_DAYS: WorkoutDay[] = [
    {
        id: 'day-1', title: 'اليوم الأول: ظهر وبايسبس', note: 'Day 1 / Back & Biceps',
        exercises: [
            { name: 'Cable y raises', warmup: '2', work: '3 × 8-12', rest: '2-3', last: '2 بلاطة' },
            { name: 'Wide grip lat pulldown', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Kelso shrugs', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '35 كجم' },
            { name: 'T bar machine', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '40 كجم' },
            { name: 'SA cable lat row', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '5 بلاطات' },
            { name: 'Vertical shrugs', warmup: '1', work: '2 × 6-12', rest: '2-3', last: '25 كجم' },
            { name: 'Cable reverse curl', warmup: '1', work: '1 × 8-12', rest: '1.5-2', last: '5 بلاطات' },
            { name: 'Cable abs crunches', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '5 بلاطات' }
        ]
    },
    {
        id: 'day-2', title: 'اليوم التاني: صدر ودراعات', note: 'Day 2 / Chest & Arms',
        exercises: [
            { name: 'Low incline DB press', warmup: '2', work: '2 × 5-10', rest: '2-3', last: '20 كجم' },
            { name: 'High incline smith press', warmup: '1', work: '2 × 6-12', rest: '2-3', last: '25 كجم' },
            { name: 'Flat chest press machine', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '20 كجم' },
            { name: 'Biceps bayesian curl', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '4 بلاطات' },
            { name: 'Rope triceps pushdown', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '8 بلاطات' },
            { name: 'DB incline curl', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'Rope overhead extension', warmup: '1', work: '1 × 8-12', rest: '1.5-2', last: '5 بلاطات' },
            { name: 'Decline fly machine', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 بلاطات' }
        ]
    },
    {
        id: 'day-3', title: 'اليوم التالت: رجل', note: 'Day 3 / Legs',
        exercises: [
            { name: 'Kelso shrugs', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '35 كجم' },
            { name: 'Cable lat pullover', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '8 بلاطات' },
            { name: 'Seated leg curl', warmup: '1', work: '3 × 6-10', rest: '2-3', last: '7 بلاطات' },
            { name: 'Leg press machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '60 كجم' },
            { name: 'Adductors machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith standing calf raises', warmup: '1', work: '3 × 10-12', rest: '1.5-2', last: '30 كجم' },
            { name: 'Lateral raises machine', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'Cable abs crunches', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '5 بلاطات' }
        ]
    },
    {
        id: 'day-4', title: 'اليوم الرابع: علوي', note: 'Day 4 / Upper',
        exercises: [
            { name: 'T bar machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '40 كجم' },
            { name: 'Chest fly machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '11 بلاطة' },
            { name: 'Wide grip lat pulldown', warmup: '2', work: '1 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Smith high incline press', warmup: '1', work: '1 × 6-10', rest: '2-3', last: '25 كجم' },
            { name: 'Close grip seated row', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Lateral raises machine', warmup: '1', work: '3 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'DB preacher curl', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '10 كجم' },
            { name: 'Rope triceps pushdown', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '8 بلاطات' }
        ]
    },
    {
        id: 'day-5', title: 'اليوم الخامس: رجل كامل', note: 'Day 5 / Full Legs',
        exercises: [
            { name: 'Seated leg curl', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '7 بلاطات' },
            { name: 'Hack squat machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Leg extension machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Adductors machine', warmup: '1', work: '2 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith hip thrust', warmup: '1', work: '2 × 6-10', rest: '2-3', last: 'مفيش سجل' },
            { name: 'DB wrist flexion', warmup: '1', work: '2 × 10-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith standing calf raises', warmup: '1', work: '3 × 8-12', rest: '1.5-2', last: '30 كجم' }
        ]
    }
];

const WORKOUT_TOTAL = WORKOUT_DAYS.reduce((sum, day) => sum + day.exercises.length, 0);

/* One day of the plan: the day's name, then its exercises in order, each with
   the warm-up sets kept apart from the working sets. */
/* The last weight is his to change: tap the tag, type the weight, and the
   value is kept in this browser so it is still there on the next visit. */
const WEIGHT_STORE = 'rm-workout-weights';

function readWeights(): Record<string, string> {
    try {
        const raw = window.localStorage.getItem(WEIGHT_STORE);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed as Record<string, string> : {};
    } catch {
        return {};
    }
}

function WorkoutDayCard({ day }: { day: WorkoutDay }) {
    const t = useTranslator();
    const [open, toggle] = usePlaceOpen(`gym-${day.id}`, day.id === 'day-1');
    const [weights, setWeights] = React.useState<Record<string, string>>(readWeights);
    const setWeight = (key: string, value: string) => {
        setWeights((current) => {
            const next = { ...current };
            if (value.trim()) next[key] = value; else delete next[key];
            try {
                window.localStorage.setItem(WEIGHT_STORE, JSON.stringify(next));
            } catch {
                /* private mode or a full store: the number still shows for this visit */
            }
            return next;
        });
    };
    return <div className="rm-day">
        <button type="button" className="rm-day-head" aria-expanded={open} aria-controls={`gym-${day.id}`} onClick={toggle}>
            <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="rm-day-titles">
                <span className="rm-day-title">{t(day.title)}</span>
                <span className="rm-day-note" lang="en" dir="ltr">{day.note}</span>
            </span>
            <span className="rm-collapse-count">{day.exercises.length}</span>
        </button>
        <div className="rm-day-body" id={`gym-${day.id}`} hidden={!open}>
            {day.exercises.map((exercise, index) => <div key={exercise.name} className="rm-ex">
                <span className="rm-ex-name"><bdi>{index + 1}. {exercise.name}</bdi></span>
                <span className="rm-ex-tags">
                    <span className="rm-ex-tag">{t("تسخين ")}<bdi dir="ltr">{exercise.warmup}</bdi></span>
                    <span className="rm-ex-tag">{t("شغل ")}<bdi dir="ltr">{exercise.work}</bdi></span>
                    <span className="rm-ex-tag">{t("راحة ")}<bdi dir="ltr">{exercise.rest}</bdi>{t(" د")}</span>
                    <span className="rm-ex-tag rm-ex-tag-last">{t("آخر وزن ")}<input
                        className="rm-ex-weight"
                        style={{ width: '9ch', border: 0, background: 'transparent', padding: 0, font: 'inherit', color: 'inherit', textAlign: 'center' }}
                        value={weights[`${day.id}|${exercise.name}`] ?? (exercise.last === 'مفيش سجل' ? '' : exercise.last)}
                        placeholder={t("مفيش سجل")}
                        aria-label={t("آخر وزن ${}", exercise.name)}
                        onChange={(event) => setWeight(`${day.id}|${exercise.name}`, event.target.value)}
                    /></span>
                </span>
            </div>)}
        </div>
    </div>;
}

function GymPage({ owner, gym, plan }: {
    owner: boolean;
    gym: LiveItem[];
    plan: LiveItem[];
}) {
    const t = useTranslator();
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const gymToday = isTrainingDay(gym, new Date());
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="barbell" color="#D2703F" className="rm-fig-spot" /><span>Gym</span></span>} fact={gymToday ? t("يوم تمرين") : t("يوم راحة")} intro={gymToday ? t("تمرين النهاردة وسجل التمارين.") : undefined} />
        {gymToday ? <>
            <SubHead title={t("تمرين النهاردة")} meta={t("سجّل التمارين بالأرقام")} />
            <div className="rm-list">
                <PlanRow
                    kind="gym"
                    label={t("الجيم النهاردة")}
                    meta={t("عدّ التمرين لما تخلصه")}
                    points={POINTS.gym}
                    existing={todayPlan.find((item) => item.badge === 'gym')}
                    owner={owner}
                />
            </div>
            <GymLog items={gym} owner={owner} />
        </> : <p className="rm-story-note">{t("النهاردة يوم راحة، مفيش تمرين في الخطة.")}</p>}

        <SubHead title={t("جدول التمرين")} meta={t("${} أيام · ${} تمرين", WORKOUT_DAYS.length, WORKOUT_TOTAL)} />
        <Group label={t("الجدول كامل · 5 أيام")} heading={t("جدول التمرين الكامل")}>
            <Caption>{t("سيب في التانك تكرار واحد أو صفر (")}<bdi dir="ltr">RIR 0-1</bdi>{t(")، والإيقاع ثانية لثانية.")}</Caption>
            <div className="rm-list rm-anim">
                {WORKOUT_DAYS.map((day) => <WorkoutDayCard key={day.id} day={day} />)}
            </div>
        </Group>
    </>;
}

const TRACK_PLACES = [
    { id: 'place-excel', label: 'Excel' },
    { id: 'place-pbi', label: 'Power BI' },
    { id: 'place-tableau', label: 'Tableau' },
    { id: 'place-sql', label: 'SQL' },
    { id: 'place-python', label: 'Python' },
];

/* Keep the five track shortcuts in the page, separate from site navigation. */
function DataTrackCards() {
    const t = useTranslator();
    const jump = (id: string) => {
        const target = document.getElementById(id);
        if (!target) return;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: calmMotion() ? 'auto' : 'smooth', block: 'start' });
    };
    return <nav className="rm-data-track-grid" aria-label={t("أماكن المسار")}>
        {TRACK_PLACES.map((place) => <button key={place.id} className="rm-home-card rm-data-track-card" type="button" onClick={() => jump(place.id)} aria-controls={place.id}>
            <bdi>{place.label}</bdi>
        </button>)}
    </nav>;
}

/* The five places of the data analysis track: Excel with its lessons, then
   Power BI, Tableau, SQL and Python. مساراتي was removed, so this page is the
   one place they live. */
/* Each place remembers whether its lessons are open, so the page comes back the
   way he left it. Kept in this browser, next to the lesson marks. */
function usePlaceOpen(key: string, fallback = true) {
    const storageKey = `rabea-place-${key}`;
    const [open, setOpen] = React.useState<boolean>(() => {
        try {
            const saved = window.localStorage.getItem(storageKey);
            return saved === null ? fallback : saved === '1';
        } catch (error) {
            return fallback;
        }
    });
    const toggle = React.useCallback(() => {
        setOpen((current) => {
            const next = !current;
            try {
                window.localStorage.setItem(storageKey, next ? '1' : '0');
            } catch (error) {
                /* the list still opens and closes without saving */
            }
            return next;
        });
    }, [storageKey]);
    return [open, toggle] as const;
}

function DataAnalysisPage({ excel, quiz, answers, owner }: {
    excel: ReturnType<typeof useExcel>;
    quiz: LiveItem[];
    answers: LiveItem[];
    owner: boolean;
}) {
    const t = useTranslator();
    const lessonsWithPdf = excel.ordered.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
    const [excelOpen, toggleExcel] = usePlaceOpen('excel');
    const quizByLesson = React.useMemo(() => {
        const map = new Map<string, LiveItem[]>();
        quiz.forEach((item) => {
            const key = item.detail || '';
            if (!key) return;
            const list = map.get(key) || [];
            list.push(item);
            map.set(key, list);
        });
        return map;
    }, [quiz]);

    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="chart-line" color="#4B7BB5" className="rm-fig-spot" /><span>Data Analysis</span></span>} fact={t("5 أماكن")} intro={t("خمس أماكن، وكل مكان له كورساته لوحده.")} />

        <DataTrackCards />
        <Group label={t("المسار كله · 5 أماكن")}>
            <Paragraph>{t("المسار متقسّم خمس أماكن، وكل مكان له كورساته لوحده: ")}<bdi>Excel</bdi>{t(" ثم ")}<bdi>Power BI</bdi>{t(" ثم ")}<bdi>Tableau</bdi>{t(" (اختياري) ثم ")}<bdi>SQL</bdi>{t(" ثم ")}<bdi>Python</bdi>.
            </Paragraph>
            <Caption>{t("Excel هو اللي فيه كورس ومحتوى دلوقتي. الباقي جاهز يستقبل الكورسات اللي هتتحدد، وكل مكان هيفضل لوحده.")}</Caption>
        </Group>

        <div id="place-excel" className="rm-anchor" tabIndex={-1} />
        <Group label={t("1 · فيه كورس كامل")} heading="Excel">
            <Paragraph>{t("الحلقات والمدة من صفحة الكورس على ")}<bdi>Tera Courses</bdi>{t("، والترتيب زي بلاي ليست يوتيوب. ")}<TextLink href="https://www.youtube.com/playlist?list=PLXlHqMRg9lAYiiutr-Ou0J1uU20T-5a4-">{t("افتح البلاي ليست")}</TextLink>
            </Paragraph>
            <Caption>{t("4 دروس في اليوم تخلص الكورس في 17 يوم. دوس \"خلصت\" على الدرس اللي خلصته.")}</Caption>
            <Caption>{t("PDF الدروس: ${} من ${} متسجلين، والباقي لسه ناقص.", lessonsWithPdf, excel.total)}</Caption>
            <button
                type="button"
                className="rm-collapse"
                aria-expanded={excelOpen}
                aria-controls="place-excel-lessons"
                onClick={toggleExcel}
            >
                <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Lessons</span>
                <span className="rm-collapse-count">{excel.total}</span>
            </button>
        </Group>
        <div id="place-excel-lessons" className="rm-place-lessons" hidden={!excelOpen}>
        {CHAPTERS.map((chapter, index) => {
            const items = excel.groups[index];
            const total = items.length || chapter.count;
            const pdfCount = items.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
            return <Group key={chapter.id} label={t("${} من ${} · ${} دقيقة · PDF ${} من ${}", countDone(items), total, chapter.minutes, pdfCount, total)} heading={t(chapter.name)}>
                <div className="rm-list rm-anim">
                    {items.map((item) => <DoneRow key={item.id} collection={chapter.id} item={item} owner={owner} pdfSlot>
                        <Quiz lessonId={item.id} questions={quizByLesson.get(item.id) || []} answers={answers} owner={owner} />
                    </DoneRow>)}
                </div>
            </Group>;
        })}
        </div>

        <div id="place-pbi" className="rm-anchor" tabIndex={-1} />
        <Group label={t("2 · لسه ما بدأتش")} heading="Power BI">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">{t("مكان كورسات Power BI")}</span>
                <p className="rm-empty">{t("الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.")}</p>
            </div>
        </Group>

        <div id="place-tableau" className="rm-anchor" tabIndex={-1} />
        <Group label={t("3 · اختياري")} heading="Tableau">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">{t("مكان كورسات Tableau · اختياري")}</span>
                <p className="rm-empty">{t("مش شرط تكملة المسار، بيتفتح لو احتاجه شغل بعينه.")}</p>
            </div>
        </Group>

        <div id="place-sql" className="rm-anchor" tabIndex={-1} />
        <Group label={t("4 · لسه ما بدأتش")} heading="SQL">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">{t("مكان كورسات SQL")}</span>
                <p className="rm-empty">{t("الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.")}</p>
            </div>
        </Group>

        <div id="place-python" className="rm-anchor" tabIndex={-1} />
        <Group label={t("5 · لسه ما بدأتش")} heading="Python">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">{t("مكان كورسات Python")}</span>
                <p className="rm-empty">{t("الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.")}</p>
            </div>
        </Group>
    </>;
}

function TracksPage({ excel, english, gym, review, points, plan, sessions, quiz, answers, targets, resources, queue, exam, streak, owner }: {
    excel: ReturnType<typeof useExcel>;
    english: LiveItem[];
    gym: LiveItem[];
    review: LiveItem[];
    points: LiveItem[];
    plan: LiveItem[];
    sessions: LiveItem[];
    quiz: LiveItem[];
    answers: LiveItem[];
    targets: LiveItem[];
    resources: LiveItem[];
    queue: LiveItem[];
    project: LiveItem[];
    exam: LiveItem[];
    streak: { current: number; longest: number; activeToday: boolean };
    owner: boolean;
}) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const englishDays = [...new Set(english.map((item) => (item.detail || '').slice(0, 10)).filter(isDay))].sort().reverse();
    const todayKey = dayKey(new Date());
    const days = englishDays.includes(todayKey) ? englishDays.slice(0, 3) : [todayKey, ...englishDays.slice(0, 2)];
    const weekStart = weekStartOf(new Date());
    const weekKey = dayKey(weekStart);
    const inWeek = (value?: string) => {
        const day = dayOf(value);
        return !!day && day >= weekStart && day <= new Date();
    };
    const lessonsWithPdf = excel.ordered.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
    const lessonsThisWeek = excel.items.filter((item) => item.done === true && inWeek(item.badge)).length;
    const gymThisWeek = gym.filter((item) => inWeek(item.badge)).length;
    const activeThisWeek = [...useActiveDays(excel.items, gym, english, plan)].filter((key) => inWeek(key)).length;
    const pointsTotal = firstNumber(points.find((item) => item.id === 'p-total')?.detail);
    const quizByLesson = React.useMemo(() => {
        const map = new Map<string, LiveItem[]>();
        quiz.forEach((item) => {
            const key = item.detail || '';
            if (!key) return;
            const list = map.get(key) || [];
            list.push(item);
            map.set(key, list);
        });
        return map;
    }, [quiz]);
    const sessionStats = useSessionStats(sessions);
    const minutes = (track: string) => ({
        minutesToday: sessionStats.todayByTrack.get(track) || 0,
        minutesWeek: sessionStats.weekByTrack.get(track) || 0,
    });
    const targetValues: Record<string, number> = { excel: excel.done, english: englishDays.length, gym: gym.length };

    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="path" color="#3F7CC4" className="rm-fig-spot" /><span>{t("مساراتي")}</span></span>} fact={t("3 مسارات")} intro={t("فين واصل في كل مسار، وإيه اللي بعده.")} />
        <Group label={t("من فوق لتحت")}>
            <div className="rm-tracks">
                <Track
                    main
                    name="Excel"
                    value={t("${} من ${}", excel.done, excel.total)}
                    share={excel.done / excel.total}
                    note={excel.nextTitle ? t("الجاي: الحلقة ${} — ${}", excel.nextNumber, excel.nextTitle) : t("الجاي: الحلقة ${}", excel.nextNumber)}
                    extra={<TrackTimer track="excel" sessions={sessions} owner={owner} {...minutes('excel')} />}
                />
                <Track
                    name={t("إنجليزي")}
                    value={englishDays.length ? t("${} يوم", englishDays.length) : t("عادة يومية")}
                    note={englishDays.length ? t("آخر يوم: ${}", dayLabel(englishDays[0], lang)) : t("الجاي: 5 جمل النهاردة")}
                    extra={<TrackTimer track="english" sessions={sessions} owner={owner} {...minutes('english')} />}
                />
                <Track
                    name={t("جيم")}
                    value={gym.length ? t("${} جلسة", gym.length) : t("جلسة واحدة")}
                    note={gym.length ? t("آخر جلسة: ${}", dayLabel(gym[0].badge, lang)) : t("الجاي: نفس تمرين 21 نوفمبر، بوزن أعلى")}
                    extra={<TrackTimer track="gym" sessions={sessions} owner={owner} {...minutes('gym')} />}
                />
            </div>
        </Group>

        <Group label={t("هدف لكل مسار")} heading={t("هدف الشهر")}>
            <Targets items={targets} values={targetValues} owner={owner} />
        </Group>

        <Group label={t("5 جمل + فويس نوت كل يوم")} heading="English">
            {days.map((day) => <EnglishDay key={day} day={day} items={english.filter((item) => (item.detail || '').slice(0, 10) === day)} owner={owner} />)}
        </Group>

        <Group label={t("سجل التمرين")} heading="Gym">
            <GymLog items={gym} owner={owner} />
        </Group>

        <Group label={t("اللي بعده إيه، بالترتيب")} heading={t("طابور الكورسات")}>
            <QueueCard items={queue} owner={owner} />
        </Group>

        <Group label={t("من دروس آخر أسبوع")} heading={t("امتحان أسبوعي")}>
            <WeeklyExam quiz={quiz} lessons={excel.ordered} exam={exam} owner={owner} />
        </Group>

        <Group label={t("لينكات وملفات كل مسار")} heading={t("المكتبة")}>
            <Resources items={resources} owner={owner} />
        </Group>

        <Group label={t("من ${}", dayLabel(weekKey, lang))} heading={t("مراجعة الأسبوع")}>
            <WeeklyReview
                items={review}
                owner={owner}
                numbers={[
                    { label: t("دروس خلصت"), value: String(lessonsThisWeek) },
                    { label: t("جلسات جيم"), value: String(gymThisWeek) },
                    { label: t("أيام نشطة"), value: String(activeThisWeek) },
                    { label: t("إجمالي النقط"), value: String(pointsTotal) },
                ]}
            />
        </Group>
    </>;
}

/* Elzero's JavaScript course as a place of its own: the same header, the same
   Lessons strip and the same per-lesson mark as the Excel place, one row per
   video in playlist order. Nothing assumes which lesson he is on. */
function JavaScriptPlace({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [jsOpen, toggleJs] = usePlaceOpen('javascript');
    const minutes = items.reduce((sum, item) => {
        const raw = String(item.detail || '').split('·').pop() || '';
        const parts = raw.trim().split(':').map((part) => Number(part));
        if (parts.some((part) => Number.isNaN(part))) return sum;
        return sum + (parts.length === 3 ? parts[0] * 60 + parts[1] : parts[0]);
    }, 0);
    const hours = Math.round(minutes / 60);
    return <>
        <div id="place-javascript" className="rm-anchor" />
        <Group label="Elzero Web School · Learn JavaScript in Arabic 2021" heading="JavaScript">
            <Paragraph>{t("الكورس كامل بالترتيب، من الحلقة 1 لـ ")}{items.length}. <TextLink href="https://www.youtube.com/playlist?list=PLDoPjvoNmBAx3kiplQR_oeDqLDBUDYwVv">{t("افتح البلاي ليست")}</TextLink>
            </Paragraph>
            <Caption>{t("${} حلقة · ${} ساعة تقريبًا. كل حلقة لها لينك، والمربع اللي جنبها بيتحفظ في المتصفح.", items.length, hours)}</Caption>
            <button
                type="button"
                className="rm-collapse"
                aria-expanded={jsOpen}
                aria-controls="place-javascript-lessons"
                onClick={toggleJs}
            >
                <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Lessons</span>
                <span className="rm-collapse-count">{items.length}</span>
            </button>
        </Group>
        <div id="place-javascript-lessons" className="rm-place-lessons" hidden={!jsOpen}>
            <Group label={t("من الحلقة 1 لـ ${}", items.length)} heading="Elzero">
                <JsLessonList items={items} />
            </Group>
        </div>
    </>;
}

function ProgrammingPage({ owner, items, jsItems }: { owner: boolean; items: LiveItem[]; jsItems: LiveItem[] }) {
    const t = useTranslator();
    const done = items.filter((item) => item.done === true).length;
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="code" color="#3E7A8C" className="rm-fig-spot" /><span>Programming</span></span>} fact={items.length ? t("${} من ${}", done, items.length) : t("لسه فاضي")} intro={t("البرمجة: الكورسات والتمارين، وكورس الجافاسكريبت كامل.")} />
        <JavaScriptPlace items={jsItems} owner={owner} />
        <SubjectCard collection="programming" items={items} owner={owner} title={t("كورسات وتمارين")} placeholder={t("ضيف كورس أو تمرين")} emptyTitle={t("لسه مفيش حاجة هنا")} emptyText={t("ضيف أول كورس أو تمرين برمجة، وتعلّم عليه لما تخلصه.")} />
    </>;
}

/* Points per day over the last two weeks, drawn from the same per-day map the
   total is summed from: nothing here is counted twice. */
function PointsChart({ perDay }: { perDay: Map<string, number> }) {
    const t = useTranslator();
    const host = React.useRef<HTMLDivElement | null>(null);
    const days = React.useMemo(() => {
        const out: { key: string; label: string; value: number }[] = [];
        for (let back = 13; back >= 0; back -= 1) {
            const date = shift(new Date(), -back);
            const key = dayKey(date);
            out.push({ key, label: String(date.getDate()), value: perDay.get(key) || 0 });
        }
        return out;
    }, [perDay]);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        element.innerHTML = '';
        let chart: { destroy?: () => void } | null = null;
        try {
            chart = new Chart(element, {
                type: 'bar',
                height: 132,
                colors: ['#1B2124'],
                animate: calmMotion() ? 0 : 1,
                data: {
                    labels: days.map((day, index) => (index % 2 === 0 ? day.label : '')),
                    datasets: [{ name: t("نقط"), values: days.map((day) => day.value) }]
                },
                axisOptions: { xAxisMode: 'tick', hideYAxis: true, xIsSeries: true, xAxisLabelRotation: 0 },
                barOptions: { spaceRatio: 0.55 },
                tooltipOptions: { formatTooltipY: (value: number) => t("${} نقطة", value) }
            });
        } catch (error) {
            chart = null;
        }
        return () => {
            try { chart?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, [days, t]);
    const sum = days.reduce((carry, day) => carry + day.value, 0);
    return <Group label={t("${} نقطة في 14 يوم", sum)} heading={t("آخر أسبوعين")}>
        {sum > 0
            ? <div className="rm-chart" ref={host} />
            : <Paragraph>{t("لسه مفيش نقط مسجلة في آخر أسبوعين. أول ما تعلّم حاجة، عمود اليوم هيتحط هنا.")}</Paragraph>}
        {sum > 0 ? <Caption>{t("كل عمود يوم من آخر أسبوعين، وطوله نقط اليوم نفسه، محسوبة من اللي علّمته.")}</Caption> : null}
    </Group>;
}

function PointsPage({ points, today, streak, earned, possible, total, perDay }: { points: LiveItem[]; today: LiveItem[]; streak: { current: number; longest: number }; earned: number; possible: number; total: number; perDay: Map<string, number> }) {
    const t = useTranslator();
    const ledgerStreak = firstNumber(points.find((item) => item.id === 'p-streak')?.detail);
    const countedTotal = useCountUp(total);
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="star" color="#C9922E" className="rm-fig-spot" /><span>{t("نقطي")}</span></span>} intro={t("إجمالي النقط، وأيام ورا بعض.")} />
        <div className="rm-points">
            <div className="rm-points-item">
                <span className="rm-points-number">{countedTotal}</span>
                <span className="rm-points-label">{t("إجمالي النقط")}</span>
            </div>
            <div className="rm-points-item">
                <span className="rm-points-number">{Math.max(streak.current, ledgerStreak)}</span>
                <span className="rm-points-label">{t("أيام ورا بعض")}</span>
            </div>
        </div>
        <Group label={t("النهاردة")}>
            <Paragraph>{t("نقط النهاردة: ")}{earned}{t(" من ")}{possible}.
            </Paragraph>
            <Caption>{t("النقط محسوبة من العلامات نفسها: بتزيد لما تعلّم وبتنقص لو شلت العلامة. جدول القيم في كود الصفحة.")}</Caption>
        </Group>
        <PointsChart perDay={perDay} />
    </>;
}


function Dashboard() {
    const [language, setLanguage] = React.useState<Language>(initialLanguage);
    const t = (phrase: string, ...values: unknown[]) => ui(language, phrase, ...values);
    const dir = language === 'en' ? 'ltr' : 'rtl';
    const toggleLanguage = () => {
        const next = language === 'en' ? 'ar' : 'en';
        setLanguage(next);
        try { localStorage.setItem(LANGUAGE_KEY, next); } catch { /* usable without storage */ }
    };
    React.useLayoutEffect(() => {
        document.documentElement.lang = language;
        document.documentElement.dir = dir;
    }, [language, dir]);
    const [dark, setDark] = React.useState(() => {
        try { return window.localStorage.getItem(THEME_KEY) === 'dark'; } catch { return false; }
    });
    React.useLayoutEffect(() => { document.documentElement.dataset.rmTheme = dark ? 'dark' : 'light'; }, [dark]);
    const toggleTheme = () => {
        const next = !dark;
        setDark(next);
        try { window.localStorage.setItem(THEME_KEY, next ? 'dark' : 'light'); } catch { /* preview still works */ }
    };
    useQuranText();
    const context = api.useFileContext ? api.useFileContext() : { ready: true, isOwnerUser: false };
    const owner = context.isOwnerUser === true;
    const here = useLocation();
    const path = (here && here.pathname ? here.pathname : '/') || '/';
    const atHome = path === '/';

    const excel = useExcel();
    const today = useItems('today');
    const english = useItems('english');
    const gym = useItems('gym');
    const review = useItems('review');
    const points = useItems('points');
    const plan = useItems('plan');
    const sessions = useItems('sessions');
    const quiz = useItems('quiz');
    const answers = useItems('answers');
    const targets = useItems('targets');
    const resources = useItems('resources');
    const prayerlog = useItems('prayerlog');
    const journal = useItems('journal');
    const kahflog = useItems('kahf');
    const familylog = useItems('familylog');
    const queue = useItems('queue');
    const exam = useItems('exam');
    const wird = useItems('wird');
    const wirdlog = useItems('wirdlog');
    const university = useItems('university');
    const marketing = useItems('marketing');
    const dataAnalysis = useItems('dataanalysis');
    const programming = useItems('programming');
    const jsElzero = useItems('js-elzero');
    const studytime = useItems('studytime');
    const adhkar = useItems('adhkar');

    /* A JS tick now carries the day it was ticked, so the JavaScript track feeds
       the streak as well. The ticks he made before this change have no date:
       they stay ticked and add nothing, rather than inventing history. */
    const activeDays = React.useMemo(() => {
        const days = useActiveDays(excel.items, gym, english, plan, prayerlog);
        const saved = readStore(JS_WHEN_KEY);
        Object.keys(saved).forEach((id) => {
            const day = saved[id];
            if (typeof day === 'string' && isDay(day)) days.add(day.slice(0, 10));
        });
        return days;
    }, [excel.items, gym, english, plan, prayerlog, path]);
    const streak = React.useMemo(() => streakOf(activeDays), [activeDays]);
    const scores = useActivityScores(excel.items, gym, english, plan, sessions, prayerlog, wirdlog);
    const cells = useYearCells(scores);

    const planLessons = React.useMemo(() => {
        const collectionOf = new Map<string, string>();
        CHAPTERS.forEach((chapter, index) => {
            (excel.groups[index] || []).forEach((item) => collectionOf.set(item.id, chapter.id));
        });
        return excel.ordered
            .filter((item) => item.done !== true)
            .slice(0, 4)
            .map((item) => ({ item, collection: collectionOf.get(item.id) || CHAPTERS[0].id }));
    }, [excel.ordered, excel.groups]);

    const allLessons = React.useMemo(() => excel.ordered.map((item) => ({ item })), [excel.ordered]);
    const examPossible = React.useMemo(() => {
        const weekAgo = shift(new Date(), -6);
        const done = new Set(excel.ordered
            .filter((item) => item.done === true && !!dayOf(item.badge))
            .filter((item) => {
                const day = dayOf(item.badge);
                return !!day && day >= weekAgo && day <= new Date();
            })
            .map((item) => item.id));
        if (done.size < 4) return false;
        const weekKey = dayKey(weekStartOf(new Date()));
        const passed = exam.some((item) => String(item.title || '') === weekKey
            && firstNumber(item.note) > 0
            && firstNumber(item.detail) >= Math.ceil(firstNumber(item.note) * 0.7));
        return !passed;
    }, [excel.ordered, exam]);
    const ledger = usePoints({ lessons: allLessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog: exam, examPossible, scheduledLessons: planLessons.length });
    const total = ledger.total;

    /* Rows that a tap adds, removes or reorders: auto-animate (MIT) eases them
       into place instead of snapping. Only lists marked rm-anim, and nothing
       moves at all when the phone asks for reduced motion. */
    React.useEffect(() => {
        if (calmMotion()) return;
        const attached = new WeakSet<Element>();
        const attach = () => {
            document.querySelectorAll('.rm-anim').forEach((element) => {
                if (attached.has(element)) return;
                attached.add(element);
                try {
                    autoAnimate(element as HTMLElement, { duration: 180, easing: 'ease-out' });
                } catch (error) { /* the list still works without it */ }
            });
        };
        attach();
        const watcher = new MutationObserver(attach);
        watcher.observe(document.body, { childList: true, subtree: true });
        return () => watcher.disconnect();
    }, []);

    return <LanguageContext.Provider value={{ language, toggleLanguage }}><ThemeContext.Provider value={{ dark, toggle: toggleTheme }}><style>{THEME_CSS}</style><FileCard lang={language} dir={dir}>
        <div className="rm-dedication" lang="ar" dir="rtl" translate="no">اللهم صلِّ وسلِّم وبارك على سيدنا محمد</div>
        <div className="rm-id">
            <span className="rm-mark" aria-hidden="true">RM</span>
            <span className="rm-names">
                <span className="rm-name-lat" lang="en">Rabea Mahmoud</span>
            </span>
        </div>
        <HeroRobot full={atHome} pose={atHome ? undefined : (ROBOT_POSES[path] || 'study')} />
        {['/study/marketing', '/study/university', '/study/programming'].includes(path)
            ? <StudyNav sticky /> : <SectionNav sticky />}
        <Routes>
            <Route path="/" element={<Page key="home" className="rm-home"><HomePage streak={streak} /></Page>} />
            <Route path="/today" element={<Page key="today" className="rm-today"><TodayPage today={today} streak={streak} owner={owner} total={total} gym={gym} sessions={sessions} cells={cells} prayerlog={prayerlog} journal={journal} allLessons={allLessons} points={ledger} perDay={ledger.perDay} excel={excel} english={english} studytime={studytime} queue={queue} planLessons={planLessons} /></Page>} />
            <Route path="/app" element={<Page key="today" className="rm-today"><TodayPage today={today} streak={streak} owner={owner} total={total} gym={gym} sessions={sessions} cells={cells} prayerlog={prayerlog} journal={journal} allLessons={allLessons} points={ledger} perDay={ledger.perDay} excel={excel} english={english} studytime={studytime} queue={queue} planLessons={planLessons} /></Page>} />
            <Route path="/religion" element={<Page key="religion"><ReligionPage owner={owner} prayerlog={prayerlog} familylog={familylog} wird={wird} wirdlog={wirdlog} kahflog={kahflog} adhkar={adhkar} /></Page>} />
            <Route path="/study" element={<Page key="study"><StudyPage /></Page>} />
            <Route path="/study/marketing" element={<Page key="study/marketing"><SubjectPage owner={owner} items={marketing} collection="marketing" title="Marketing" intro={t("كورسات وشغل التسويق، خطوة خطوة.")} mark="megaphone" markColor="#C2586E" placeholder={t("ضيف كورس أو موضوع")} emptyTitle={t("لسه مفيش حاجة هنا")} emptyText={t("ضيف أول كورس أو موضوع في التسويق، وتعلّم عليه لما تخلصه.")} /></Page>} />
            <Route path="/study/university" element={<Page key="study/university"><UniversityPage owner={owner} items={university} /></Page>} />
            <Route path="/study/data-analysis" element={<Page key="study/data-analysis"><DataAnalysisPage excel={excel} quiz={quiz} answers={answers} owner={owner} /></Page>} />
            <Route path="/tracks" element={<Page key="tracks"><TracksPage excel={excel} english={english} gym={gym} review={review} points={points} plan={plan} sessions={sessions} quiz={quiz} answers={answers} targets={targets} resources={resources} queue={queue} exam={exam} streak={streak} owner={owner} /></Page>} />
            <Route path="/study/programming" element={<Page key="study/programming"><ProgrammingPage owner={owner} items={programming} jsItems={jsElzero} /></Page>} />
            <Route path="/english" element={<Page key="english"><EnglishPage owner={owner} english={english} plan={plan} /></Page>} />
            <Route path="/gym" element={<Page key="gym"><GymPage owner={owner} gym={gym} plan={plan} /></Page>} />
            <Route path="/points" element={<Page key="points"><PointsPage points={points} today={today} streak={streak} earned={ledger.earned} possible={ledger.possible} total={total} perDay={ledger.perDay} /></Page>} />
            <Route path="/time" element={<Page key="time"><StudyTimePage owner={owner} sessions={studytime} /></Page>} />
        </Routes>
        <Closing>{t("الصفحة بتحفظ عملك لوحدها. اتراجعت في 10 ديسمبر 2026.")}</Closing>
    </FileCard></ThemeContext.Provider></LanguageContext.Provider>;
}


/* The dashboard is the whole site: the root URL opens it, and /app stays as an
   alias so older links keep working. The robot sits inside the page as the hero,
   with the drawn robot standing in until the scene is ready. */
export function App() {
    return <Dashboard />;
      }import React from 'react';
import { ROBOT_ART } from './robotArt';
import { Callout, Caption, Closing, FileCard, Group, Header, List, NavLink, Paragraph, Route, Routes, TextLink, useLocation } from '@instinct/files';
import { stack as hairlineStack, slow as hairlineSlow, rebuild as hairlineRebuild, sieve as hairlineSieve, rail as hairlineRail, branches as hairlineBranches } from './vendor/hairline.js';
import { autoAnimate } from './vendor/autoanimate.js';
import { Chart } from './vendor/frappe-charts.js';
import PULSE from './pulse.json';
import { SECTION_ICONS } from './icons';
import type { SectionIconName } from './icons';
import * as kit from '@instinct/files';
import ADHKAR_DATA from './adhkar.json';

/* Only UI strings are translated. Content and saved keys retain their original values. */
type Language = 'ar' | 'en';
const LANGUAGE_KEY = 'rm-language';
const LanguageContext = React.createContext<{ language: Language; toggleLanguage: () => void }>({ language: 'ar', toggleLanguage: () => {} });
const ENGLISH_UI: Record<string, string> = {
  "${}، ${}": "{0}, {1}",
  "الأساسيات": "Basics",
  "المعادلات الشرطية والبحث": "Conditional formulas and lookups",
  "التنقية وترتيب البيانات": "Filtering and sorting data",
  "الجداول الديناميكية": "Pivot tables",
  "الرسوم والتنسيق": "Charts and formatting",
  "التواريخ والنصوص": "Dates and text",
  "معادلات متقدمة والتحليل": "Advanced formulas and analysis",
  "التقارير والمشاريع": "Reports and projects",
  "أدوات الجداول": "Table tools",
  "حيل واختصارات": "Tips and shortcuts",
  "الماكرو": "Macros",
  "إكسل": "Excel",
  "إنجليزي": "English",
  "جيم": "Gym",
  "الدرس": "Lesson",
  "لسه ناقص": "Not available yet",
  "خلصت": "Mark done",
  "تم": "Done",
  "${} نقط": "{0} points",
  "تم ${}": "Completed {0}",
  "إلغاء": "Undo",
  "شيل العلامة": "Uncheck lesson",
  "علّم إن الحلقة خلصت": "Mark lesson complete",
  "الأسبوع الأول": "Week 1",
  "الأسبوع الثاني": "Week 2",
  "الأسبوع الثالث": "Week 3",
  "الأسبوع الرابع": "Week 4",
  "الأسبوع الخامس": "Week 5",
  "الأسبوع السادس": "Week 6",
  "الأسبوع السابع": "Week 7",
  "الأسبوع الثامن": "Week 8",
  "الأسبوع التاسع": "Week 9",
  "الأسبوع العاشر": "Week 10",
  "الأسبوع الحادي عشر": "Week 11",
  "الأسبوع الثاني عشر": "Week 12",
  "الأسبوع الثالث عشر": "Week 13",
  "الأسبوع الرابع عشر": "Week 14",
  "الأسبوع الخامس عشر": "Week 15",
  "الأسبوع السادس عشر": "Week 16",
  "الأسبوع السابع عشر": "Week 17",
  "الأسبوع الثامن عشر": "Week 18",
  "الأسبوع التاسع عشر": "Week 19",
  "الأسبوع العشرين": "Week 20",
  "الأسبوع الواحد والعشرين": "Week 21",
  "الأسبوع الثاني والعشرين": "Week 22",
  "إنجازات JavaScript": "JavaScript achievements",
  "المستوى": "Level",
  "شارات": "Badges",
  "${} شارات": "Badges: {0}",
  "كل أسبوع كامل = 100 XP. مستوى جديد كل 3 أسابيع.": "100 XP per completed week. Level up every 3 weeks.",
  "الأسبوع ${} · من الحلقة ${} لـ ${}": "Week {0} · Lessons {1} to {2}",
  "الأسبوع ${}، من الحلقة ${} لـ ${} — ${}%${}": "Week {0}, lessons {1} to {2}: {3}%{4}",
  "، خلص": ", complete",
  "الحلقات": "Lessons",
  "شارة الأسبوع المكتمل": "Week completion badge",
  "الفيديو": "Video",
  "يوم ورا بعض": "Consecutive days",
  "أطول سلسلة:": "Longest streak:",
  "يوم": "days",
  "النهاردة محسوب": "Today counts",
  "لسه محتاج حاجة النهاردة": "No activity logged today",
  "اكتب اسم التمرين الأول": "Enter the exercise name first",
  "${} كجم": "{0} kg",
  "الحفظ مش متاح هنا": "Saving isn't available here",
  "اتسجل": "Logged",
  "التمرين": "Exercise",
  "اسم التمرين": "Exercise name",
  "سِتات": "Sets",
  "عدّات": "Reps",
  "وزن": "Weight",
  "ملاحظة": "Note",
  "اختياري": "Optional",
  "آخر مرة": "Last time",
  "من غير أرقام": "No numbers recorded",
  "سجّل التمرين": "Log workout",
  "أول تمرين تسجله هيبقى هو اللي بيظهر جنب كل تمرين بعده.": "Once you log a workout, its numbers will appear beside each exercise next time.",
  "امسح": "Delete",
  "النهاردة": "Today",
  "من": "of",
  "جملة اتقالت": "Sentence spoken",
  "لسه مفيش جمل لليوم ده.": "No sentences for this day yet.",
  "قلتها": "I said it",
  "اتقالت": "Spoken",
  "ضيف جملة": "Add a sentence",
  "ضيف": "Add",
  "ملاحظة الفويس": "Voice note",
  "إيه اللي اشتغل في الفويس؟": "What went well in the voice note?",
  "حفظ": "Save",
  "غلطات اتصححت": "Mistakes corrected",
  "غلطة واتصلحت": "Corrected mistake",
  "اللي اتحرك": "What moved forward",
  "إيه اللي خلص فعلًا الأسبوع ده؟": "What did you finish this week?",
  "اللي وقف": "What stalled",
  "إيه اللي اتأخر أو وقف؟": "What was delayed or stalled?",
  "خطة الأسبوع الجاي": "Next week's plan",
  "أول حاجة هتعملها الأسبوع الجاي": "The first thing you'll do next week",
  "اتحفظت": "Saved",
  "مراجعة الأسبوع": "Weekly review",
  "حفظ المراجعة": "Save review",
  "5 جمل إنجليزي": "5 English sentences",
  "${} من ${} جملة مسجلة": "{0} of {1} sentences logged",
  "الكارت في صفحة English": "This card is on the English page",
  "الجيم النهاردة": "Today's workout",
  "سجّل التمارين بالأرقام في صفحة Gym": "Record your workout numbers on the Gym page",
  "السنة": "Year",
  "يوم فيه نشاط": "Active day",
  "${} يوم فيه نشاط في ${}": "{0} active days in {1}",
  "أقل": "Less",
  "أكتر": "More",
  "وقّف · ${} د": "Stop · {0} min",
  "ابدأ": "Start",
  "النهاردة ${} د · الأسبوع ${} د": "Today {0} min · This week {1} min",
  "قفلتها متأخر؟ صحّح الدقايق": "Stopped late? Adjust the minutes",
  "الدقايق الصح": "Correct number of minutes",
  "ساعة": "hour",
  "ساعتين": "hours",
  "ساعات": "hours",
  "دقيقة": "minute",
  "دقيقتين": "minutes",
  "دقايق": "min",
  "ثانية": "second",
  "ثانيتين": "seconds",
  "ثواني": "seconds",
  "و": "and",
  "${} ساعة": "{0} hours",
  "ساعات آخر 7 أيام": "Study time in the past 7 days",
  "لسه فاضي": "Nothing here yet",
  "أول ما تسجل جلسة، ساعات كل يوم هتظهر هنا.": "Log a session to see time spent each day.",
  "خطة النهاردة: ابدأ بالحلقة ${}${}، وانت خلصت ${} من ${}.": "Today's plan: start with lesson {0}{1}. You've completed {2} of {3}.",
  "وبعدها الحلقة ${}.": "Then lesson {0}.",
  "والحلقة": "and lesson",
  "ومفيش جمل إنجليزي متسجلة النهاردة — سجّل 5 جمل.": "No English sentences logged today. Log 5 sentences.",
  "فاضل ${} جملة إنجليزي من ${}.": "{0} of {1} English sentences left.",
  "وجمل الإنجليزي خلصت النهاردة.": "You've finished today's English sentences.",
  "وعندك تمرين جيم النهاردة.": "You have a workout today.",
  "ساعات الأسبوع: ${} ساعة.": "Study time this week: {0} hours.",
  "ساعات الأسبوع لسه صفر — شغّل مؤقت Study Time وانت بتذاكر.": "No study time logged this week. Start the Study Time timer when you sit down to study.",
  "راجع تقدمي: إكسل ${} من ${} حلقة (${}%). إنجليزي ${} يوم مسجل. جيم ${} جلسة. آخر 7 أيام مذاكرة ${} ساعة. سلسلة ${} يوم، وأطول سلسلة ${}. إجمالي ${} نقطة، والنهاردة ${} من ${}.": "Progress: Excel {0} of {1} lessons ({2}%). English: {3} days logged. Gym: {4} sessions. Study time in the past 7 days: {5} hours. Streak: {6} days; longest: {7}. Total points: {8}; today: {9} of {10}.",
  "إيه الجاي: الحلقة ${}${}.": "Next: lesson {0}{1}.",
  "وفي الطابور: ${}.": "In your queue: {0}.",
  "،": ",",
  "وأول حاجة تعملها: ابدأ مؤقت Study Time.": "Start with the Study Time timer.",
  "مش فاهم السؤال ده، ومش هخترع إجابة. جرّب واحد من التلاتة: خطط يومي، راجع تقدمي، أو إيه الجاي.": "I didn't understand that. Try Plan my day, Review my progress, or What's next.",
  "المساعد": "Assistant",
  "من بيانات الصفحة": "From your page data",
  "خطط يومي": "Plan my day",
  "راجع تقدمي": "Review my progress",
  "إيه الجاي": "What's next",
  "اسأل فرايدي": "Ask Friday",
  "اكتب: خطط يومي / راجع تقدمي / إيه الجاي": "Try: Plan my day / Review my progress / What's next",
  "اسأل": "Ask",
  "دوس زرار أو اكتب سؤالك، والجواب هيتحسب من اللي على الصفحة.": "Choose a button or type a question. The answer uses the data on this page.",
  "${} النهاردة": "{0} today",
  "لسه مفيش وقت النهاردة": "No time logged today yet",
  "دوس ابدأ لما تقعد تذاكر، ووقّف لما تقوم. الوقت بيتحسب لوحده.": "Start the timer when you sit down to study and stop it when you're done.",
  "شغال دلوقتي": "Timer running",
  "جاهز تبدأ؟": "Ready to start?",
  "بدأت ${}": "Started {0}",
  "الوقت هيبدأ من الصفر": "The timer will start at zero",
  "وقّف": "Stop",
  "الحفظ بيتاح لما تفتح الصفحة بحسابك.": "Sign in to your account to save.",
  "الجلسات": "Sessions",
  "${} جلسة": "{0} sessions",
  "أول ما تبدأ وتوقّف، الجلسة هتظهر هنا بالوقت اللي قعدته.": "After you start and stop the timer, your session will show here.",
  "مجموع النهاردة": "Today's total",
  "مفيش جلسات": "No sessions",
  "الأسئلة لسه": "Questions aren't available yet",
  "كويز · ${} سؤال${}": "Quiz · {0} questions{1}",
  " · غلطت في ${}": " · {0} incorrect",
  "صح": "Correct",
  "غلط — الصح متعلّم": "Incorrect. Correct answer marked.",
  "درس ${}": "Lesson {0}",
  "دروس إكسل": "Excel lessons",
  "أيام إنجليزي": "English days",
  "جلسات جيم": "Gym sessions",
  "${} من ${}": "{0} of {1}",
  "${} يوم فاضل · لحد ${}": "{0} days left · Until {1}",
  "عدّل": "Edit",
  "الهدف": "Goal",
  "آخر ميعاد": "Deadline",
  "حفظ الهدف": "Save goal",
  "اكتب اسم الحاجة الأول": "Enter a name first",
  "اتحفظ": "Saved",
  "المسار": "Track",
  "مفيش حاجة محفوظة هنا لسه.": "Nothing saved here yet.",
  "الاسم": "Name",
  "كورس، ملف PDF، لينك": "Course, PDF, or link",
  "لينك (اختياري)": "Link (optional)",
  "ملاحظة (اختياري)": "Note (optional)",
  "ليه محفوظ": "Why it's saved",
  "ضيف للمكتبة": "Add to library",
  "نقط النهاردة": "Today's points",
  "${} نقط · خطة اليوم ${}": "{0} points · Today's plan {1}",
  "${} من ${} نقط": "{0} of {1} points",
  "لسه": "Not yet",
  "البيت": "Home",
  "الجامع": "Mosque",
  "الفجر": "Fajr",
  "ركعتان قبل": "2 before",
  "السنة:": "Sunnah:",
  "الظهر": "Dhuhr",
  "أربع قبل": "4 before",
  "ركعتان بعد": "2 after",
  "العصر": "Asr",
  "المغرب": "Maghrib",
  "العشاء": "Isha",
  "مواقيت النهاردة": "Today's prayer times",
  "طنطا ·": "Tanta ·",
  "من 5": "of 5",
  "الجاية": "Next",
  "نقط": "pts",
  "الوتر": "Witr",
  "بعد العشاء": "After Isha",
  "صلّيتها": "Prayed",
  "في الجامع: النهاردة": "At the mosque: Today",
  "· الأسبوع": "· This week",
  "صفحة": "Page",
  "سورة ${}": "Surah {0}",
  "صفحة ${} من ${}": "Page {0} of {1}",
  "باقي ${} يوم · ${} نقط": "{0} days left · {1} points",
  "نهاية صفحة ${}": "End of page {0}",
  "خلصت الورد النهاردة": "Today's reading complete",
  "خلصت الورد": "Mark reading complete",
  "تعديل الورد": "Edit reading plan",
  "صفحات في اليوم": "Pages per day",
  "ابدأ من صفحة": "Start at page",
  "اكتب حاجة الأول": "Write something first",
  "يوميات النهاردة": "Today's journal",
  "متحفظ · تعديله النهاردة بس": "Saved · Editable today only",
  "اكتب اللي تحبه، كام سطر": "Write a few lines about anything",
  "إيه اللي حصل النهاردة؟ إيه اللي اتعلمته، وإيه اللي وقف قدامك": "What happened today? What did you learn? What got in your way?",
  "احفظ": "Save",
  "${} حرف": "{0} characters",
  "اقفل السجل": "Close log",
  "آخر ${} يوم": "Last {0} days",
  "درس إكسل": "Excel lesson",
  "درسان إكسل": "Excel lessons",
  "يوم نشاط": "Active day",
  "يومان نشاط": "Active days",
  "أيام نشاط": "Active days",
  "صلاة في الجامع": "Prayer at the mosque",
  "صلاتان في الجامع": "Prayers at the mosque",
  "صلوات في الجامع": "Prayers at the mosque",
  "جلسة جيم": "Gym session",
  "جلستان جيم": "Gym sessions",
  "دقيقة مذاكرة": "Study minute",
  "دقيقتان مذاكرة": "Study minutes",
  "دقائق مذاكرة": "Study minutes",
  "نقطة": "point",
  "نقطتان": "points",
  "نقاط": "points",
  "آخر سبعة أيام": "Past 7 days",
  "مقدرتش أعمل الصورة على المتصفح ده": "Couldn't make the image in this browser",
  "صورة الأسبوع": "Weekly snapshot",
  "الأرقام من سجلك لآخر سبعة أيام، والصورة بتتعمل على تليفونك مش على سيرفر.": "The numbers come from the past seven days. The image is made on your phone.",
  "بستعد...": "Preparing…",
  "اعملها تاني": "Make it again",
  "اعمل الصورة": "Create image",
  "نزّل الصورة": "Download image",
  "سورة الكهف": "Surah Al-Kahf",
  "قرأتها · ${} نقط": "Read · {0} points",
  "${} نقط · الجمعة": "{0} points · Friday",
  "قرأتها": "Read it",
  "اقفل السورة": "Close surah",
  "اقرأ السورة": "Read surah",
  "اتصل بأهلك": "Call family",
  "مرة في الأسبوع · الجمعة · ${} نقط": "Once a week · Friday · {0} points",
  "فوق": "Move up",
  "تحت": "Move down",
  "مفيش حاجة في الطابور هنا. ضيف اللي بعده.": "Nothing in the queue yet. Add what's next.",
  "اللي بعده في المسار ده": "Next in this track",
  "الامتحان محتاج ٤ دروس عليها أسئلة من اللي خلصتهم في آخر أسبوع. عندك ${}، والأسئلة لسه بتتكتب لبقية الدروس.": "The exam needs 4 lessons with questions from the lessons you finished in the past week. You have {0}; questions for the other lessons are still being written.",
  "نتيجتك: ${} من ${}": "Your score: {0} of {1}",
  "امتحان الأسبوع · ${} سؤال": "Weekly exam · {0} questions",
  "${} نقطة لو عديت": "{0} points for passing",
  "عدّيت الأسبوع ده.": "You passed this week.",
  "لسه محتاج ٧ صح من ١٠. جرّب تاني.": "You need 7 out of 10 correct. Try again.",
  "سلّم الامتحان": "Submit exam",
  "أذكاري": "My Adhkar",
  "أهلاً": "Welcome",
  "الوضع الداكن": "Dark mode",
  "الوضع الفاتح": "Light mode",
  "الرئيسية": "Home",
  "نقط اليوم، يومياتك، وسلسلتك": "Today's points, journal, and streak",
  "مساراتي": "My tracks",
  "إكسل وإنجليزي وجيم، وهدف الشهر": "Excel, English, Gym, and your monthly goal",
  "Marketing و University و Data Analysis و Programming و English": "Marketing, University, Data Analysis, Programming, and English",
  "نقطي": "My points",
  "إجمالي النقط، وأيام ورا بعض": "Total points and consecutive days",
  "الفروض والسنن، الأذكار، وورد القرآن": "Obligatory prayers, Sunnah prayers, Adhkar, and Quran reading",
  "تمرين النهاردة وسجل التمارين": "Today's workout and workout log",
  "${} أقسام": "{0} sections",
  "كل حاجة في مكان واحد. دوس على القسم اللي عايزه.": "Everything in one place. Choose a section to open it.",
  "كورسات وشغل التسويق، خطوة خطوة.": "Marketing courses and work, step by step.",
  "موادك ومحاضراتك وتسكات الجامعة.": "Your university subjects, lectures, and assignments.",
  "Excel 67 حلقة، وكويز على كل جزء.": "67 Excel lessons, with a quiz for each topic.",
  "الكورسات والتمارين، وكورس JavaScript كامل.": "Courses, exercises, and the full JavaScript course.",
  "5 جمل + فويس نوت كل يوم.": "5 sentences and a voice note every day.",
  "كل قسم في كارت. دوس على اللي عايزه.": "Choose a card to open its section.",
  "أقسام الموقع": "Site sections",
  "أقسام النهاردة": "Today's sections",
  "نقط النهاردة، يومياتك، وسلسلتك. كل قسم من فوق في صفحته.": "Today's points, journal, and streak. Use the links above to switch sections.",
  "${} من ${} نقطة": "{0} of {1} points",
  "مهام اليوم": "Today's tasks",
  "الإجمالي:": "Total:",
  "نقطة، محسوب من اللي علّمته. النقط بتزيد لما تعلّم وبتنقص لو شلت العلامة.": "points, based on what's checked. Checking adds points; unchecking removes them.",
  "افتح الأذكار": "Open Adhkar",
  "اقفل": "Close",
  "اقرأ الباقي": "Read more",
  "ابدأ من الأول": "Start over",
  "اقفل الأذكار": "Close Adhkar",
  "5 فروض + السنن · الأذكار · الورد": "5 obligatory prayers + Sunnah · Adhkar · Quran reading",
  "الفروض والسنن، الأذكار، وورد القرآن.": "Obligatory prayers, Sunnah prayers, Adhkar, and Quran reading.",
  "الصلوات": "Prayers",
  "5 فروض + السنن": "5 obligatory prayers + Sunnah",
  "الأذكار": "Adhkar",
  "${} نقط لكل واحد": "{0} points each",
  "أذكار الصباح": "Morning Adhkar",
  "من بعد الفجر لحد طلوع الشمس": "From Fajr to sunrise",
  "أذكار المساء": "Evening Adhkar",
  "من بعد العصر لحد غروب الشمس": "From Asr to sunset",
  "ورد القرآن": "Daily Quran reading",
  "${} صفحة في اليوم": "{0} pages per day",
  "الجمعة": "Friday",
  "أقسام المذاكرة": "Study sections",
  "اكتب اسم المادة الأول": "Enter the subject name first",
  "اتضافت": "Added",
  "لسه مفيش حاجة هنا": "Nothing here yet",
  "ضيف أول مادة أو محاضرة أو تسك من الجامعة، وهتلاقيها هنا، وتعلّم عليها لما تخلصها.": "Add a subject, lecture, or assignment and check it off when you're done.",
  "اسم المادة أو المحاضرة": "Subject or lecture name",
  "مواد الجامعة": "University subjects",
  "ضيف مادة أو محاضرة": "Add a subject or lecture",
  "اكتب الاسم الأول": "Enter the name first",
  "${} من ${} جمل": "{0} of {1} sentences",
  "5 جمل + فويس نوت": "5 sentences and a voice note",
  "خمس جمل كل يوم، والفويس نوت بتاعك.": "Five sentences a day, plus your voice note.",
  "الجمل والصوت": "Sentences and audio",
  "5 جمل + فويس نوت كل يوم": "5 sentences and a voice note every day",
  "لسه مفيش جمل مسجلة النهاردة": "No sentences logged today yet",
  "اليوم الأول: ظهر وبايسبس": "Day 1: Back and biceps",
  "2 بلاطة": "2 plates",
  "9 بلاطات": "9 plates",
  "35 كجم": "35 kg",
  "40 كجم": "40 kg",
  "5 بلاطات": "5 plates",
  "25 كجم": "25 kg",
  "اليوم التاني: صدر ودراعات": "Day 2: Chest and arms",
  "20 كجم": "20 kg",
  "4 بلاطات": "4 plates",
  "8 بلاطات": "8 plates",
  "10 كجم": "10 kg",
  "10 بلاطات": "10 plates",
  "اليوم التالت: رجل": "Day 3: Legs",
  "7 بلاطات": "7 plates",
  "60 كجم": "60 kg",
  "مفيش سجل": "No record",
  "30 كجم": "30 kg",
  "اليوم الرابع: علوي": "Day 4: Upper body",
  "11 بلاطة": "11 plates",
  "اليوم الخامس: رجل كامل": "Day 5: Full lower body",
  "تسخين": "Warm-up",
  "شغل": "Working sets",
  "راحة": "Rest",
  "د": "min",
  "آخر وزن": "Last weight",
  "آخر وزن ${}": "Last weight for {0}",
  "يوم تمرين": "Workout day",
  "يوم راحة": "Rest day",
  "تمرين النهاردة وسجل التمارين.": "Today's workout and workout log.",
  "تمرين النهاردة": "Today's workout",
  "سجّل التمارين بالأرقام": "Log your workout numbers",
  "عدّ التمرين لما تخلصه": "Check off your workout when done",
  "النهاردة يوم راحة، مفيش تمرين في الخطة.": "Today is a rest day. No workout is scheduled.",
  "جدول التمرين": "Workout plan",
  "${} أيام · ${} تمرين": "{0} days · {1} exercises",
  "الجدول كامل · 5 أيام": "Full plan · 5 days",
  "جدول التمرين الكامل": "Full workout plan",
  "سيب في التانك تكرار واحد أو صفر (": "Leave one or zero reps in reserve (",
  ")، والإيقاع ثانية لثانية.": "), with a one-second tempo each way.",
  "أماكن المسار": "Track topics",
  "5 أماكن": "5 topics",
  "خمس أماكن، وكل مكان له كورساته لوحده.": "Five topics, each with its own courses.",
  "المسار كله · 5 أماكن": "Full track · 5 topics",
  "المسار متقسّم خمس أماكن، وكل مكان له كورساته لوحده:": "The track is split into five topics, each with its own courses:",
  "ثم": "then",
  "(اختياري) ثم": "(optional), then",
  "Excel هو اللي فيه كورس ومحتوى دلوقتي. الباقي جاهز يستقبل الكورسات اللي هتتحدد، وكل مكان هيفضل لوحده.": "Excel is the only topic with a course right now. The other topics are ready for courses you choose later.",
  "1 · فيه كورس كامل": "1 · Full course available",
  "الحلقات والمدة من صفحة الكورس على": "Lessons and durations are listed on",
  "، والترتيب زي بلاي ليست يوتيوب.": ", in the same order as the YouTube playlist.",
  "افتح البلاي ليست": "Open playlist",
  "4 دروس في اليوم تخلص الكورس في 17 يوم. دوس \"خلصت\" على الدرس اللي خلصته.": "At four lessons a day, you'll finish in 17 days. Mark lessons as done as you go.",
  "PDF الدروس: ${} من ${} متسجلين، والباقي لسه ناقص.": "Lesson PDFs: {0} of {1} added. The rest aren't available yet.",
  "${} من ${} · ${} دقيقة · PDF ${} من ${}": "{0} of {1} · {2} min · PDFs {3} of {4}",
  "2 · لسه ما بدأتش": "2 · Not started",
  "مكان كورسات Power BI": "Power BI courses",
  "الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.": "The courses you choose will go here. You can track each one separately.",
  "3 · اختياري": "3 · Optional",
  "مكان كورسات Tableau · اختياري": "Tableau courses · Optional",
  "مش شرط تكملة المسار، بيتفتح لو احتاجه شغل بعينه.": "You can skip this topic unless a project calls for it.",
  "4 · لسه ما بدأتش": "4 · Not started",
  "مكان كورسات SQL": "SQL courses",
  "5 · لسه ما بدأتش": "5 · Not started",
  "مكان كورسات Python": "Python courses",
  "3 مسارات": "3 tracks",
  "فين واصل في كل مسار، وإيه اللي بعده.": "See where you are in each track and what's next.",
  "من فوق لتحت": "In order",
  "الجاي: الحلقة ${} — ${}": "Next: lesson {0} ({1})",
  "الجاي: الحلقة ${}": "Next: lesson {0}",
  "${} يوم": "{0} days",
  "عادة يومية": "Daily habit",
  "آخر يوم: ${}": "Last day: {0}",
  "الجاي: 5 جمل النهاردة": "Next: 5 sentences today",
  "جلسة واحدة": "1 session",
  "آخر جلسة: ${}": "Last session: {0}",
  "الجاي: نفس تمرين 21 نوفمبر، بوزن أعلى": "Next: repeat the November 21 workout with more weight",
  "هدف لكل مسار": "One goal per track",
  "هدف الشهر": "Monthly goal",
  "سجل التمرين": "Workout log",
  "اللي بعده إيه، بالترتيب": "What's next, in order",
  "طابور الكورسات": "Course queue",
  "من دروس آخر أسبوع": "From lessons completed in the past week",
  "امتحان أسبوعي": "Weekly exam",
  "لينكات وملفات كل مسار": "Links and files for each track",
  "المكتبة": "Library",
  "من ${}": "of {0}",
  "دروس خلصت": "Lessons completed",
  "أيام نشطة": "Active days",
  "إجمالي النقط": "Total points",
  "الكورس كامل بالترتيب، من الحلقة 1 لـ": "The complete course in order, from lesson 1 to",
  "${} حلقة · ${} ساعة تقريبًا. كل حلقة لها لينك، والمربع اللي جنبها بيتحفظ في المتصفح.": "{0} lessons · About {1} hours. Each lesson has a link and a checkbox saved in this browser.",
  "من الحلقة 1 لـ ${}": "Lessons 1 to {0}",
  "البرمجة: الكورسات والتمارين، وكورس الجافاسكريبت كامل.": "Programming: courses, exercises, and the full JavaScript course.",
  "كورسات وتمارين": "Courses and exercises",
  "ضيف كورس أو تمرين": "Add a course or exercise",
  "ضيف أول كورس أو تمرين برمجة، وتعلّم عليه لما تخلصه.": "Add your first programming course or exercise, then mark it when you're done.",
  "${} نقطة": "{0} points",
  "${} نقطة في 14 يوم": "{0} points in 14 days",
  "آخر أسبوعين": "Past two weeks",
  "لسه مفيش نقط مسجلة في آخر أسبوعين. أول ما تعلّم حاجة، عمود اليوم هيتحط هنا.": "No points logged in the past two weeks. Once you check something off, today's bar will appear here.",
  "كل عمود يوم من آخر أسبوعين، وطوله نقط اليوم نفسه، محسوبة من اللي علّمته.": "Each bar shows the points earned that day from the things you checked off.",
  "إجمالي النقط، وأيام ورا بعض.": "Total points and consecutive days.",
  "أيام ورا بعض": "Consecutive days",
  "نقط النهاردة:": "Today's points:",
  "النقط محسوبة من العلامات نفسها: بتزيد لما تعلّم وبتنقص لو شلت العلامة. جدول القيم في كود الصفحة.": "Points are based on the items you mark done. Unchecking an item removes its points.",
  "ضيف كورس أو موضوع": "Add a course or topic",
  "ضيف أول كورس أو موضوع في التسويق، وتعلّم عليه لما تخلصه.": "Add your first marketing course or topic, then mark it when you're done.",
  "الصفحة بتحفظ عملك لوحدها. اتراجعت في 10 ديسمبر 2026.": "The page saves your work automatically. Last reviewed December 10, 2026."
};
function initialLanguage(): Language {
    try { return localStorage.getItem(LANGUAGE_KEY) === 'en' ? 'en' : 'ar'; } catch { return 'ar'; }
}
function ui(language: Language, phrase: string, ...values: unknown[]): string {
    if (language === 'en') {
        const key = phrase.trim();
        if (Object.prototype.hasOwnProperty.call(ENGLISH_UI, key)) {
            const translated = ENGLISH_UI[key].replace(/\{(\d+)\}/g, (_match, index) => String(values[Number(index)] ?? ''));
            return phrase.slice(0, phrase.length - phrase.trimStart().length) + translated + phrase.slice(phrase.trimEnd().length);
        }
    }
    let index = 0;
    return phrase.replace(/\$\{\}/g, () => String(values[index++] ?? ''));
}
// The number and duration are course metadata. Translate only the labels.
function lessonDetail(detail: string, language: Language): string {
    if (language === 'ar') return detail;
    const match = detail.match(/^الحلقة (\d+) · (.+)$/);
    return match ? `Lesson ${match[1]} · ${match[2].replace(/ دقيقة$/, ' min')}` : detail;
}
function useTranslator() {
    const { language } = React.useContext(LanguageContext);
    return React.useCallback((phrase: string, ...values: unknown[]) => ui(language, phrase, ...values), [language]);
}


/* The vendored drawing and animation libraries load as plain files next to this
   one; their licences sit beside them in src/vendor. */
const VivusCtor: any = typeof window !== 'undefined' ? (window as any).Vivus : null;
const lottiePlayer: any = typeof window !== 'undefined' ? (window as any).lottie : null;

type LiveItem = {
    id: string;
    title?: string;
    detail?: string;
    note?: string;
    done?: boolean;
    badge?: string;
    url?: string;
    start?: string;
    end?: string;
    pdf?: string;
    opts?: string[];
    answer?: number;
};

type Edits = {
    add: (props: Record<string, unknown>, after?: string) => string;
    update: (id: string, props: Record<string, unknown>) => void;
    remove: (id: string) => void;
};

type KitApi = {
    useLiveItems?: (collection: string) => LiveItem[];
    useFileContext?: () => { ready: boolean; isOwnerUser: boolean };
    liveListEdits?: (collection: string) => Edits;
};

const api = kit as unknown as KitApi;

function useItems(collection: string): LiveItem[] {
    const items = api.useLiveItems ? api.useLiveItems(collection) : null;
    return Array.isArray(items) ? items : [];
}

function edits(collection: string): Edits | null {
    return api.liveListEdits ? api.liveListEdits(collection) : null;
}

/* ---------- dates ---------- */

const pad = (n: number) => String(n).padStart(2, '0');

function dayKey(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function stamp(date: Date): string {
    return `${dayKey(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function isDay(value?: string): boolean {
    return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value.slice(0, 10));
}

function dayOf(value?: string): Date | null {
    if (!isDay(value)) return null;
    const [y, m, d] = (value as string).slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
}

function shift(date: Date, days: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

const DAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
const TIME_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
const TODAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
const EN_DAY_LABEL = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });
const EN_TIME_LABEL = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit' });
const EN_TODAY_LABEL = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function dayLabel(key: string, language: Language = 'ar'): string {
    const format = language === 'en' ? EN_DAY_LABEL : DAY_LABEL;
    const day = dayOf(key);
    return day ? format.format(day) : '';
}

function stampLabel(value?: string, language: Language = 'ar'): string {
    const format = language === 'en' ? EN_DAY_LABEL : DAY_LABEL;
    const clock = language === 'en' ? EN_TIME_LABEL : TIME_LABEL;
    const t = (phrase: string, ...args: unknown[]) => ui(language, phrase, ...args);
    const day = dayOf(value);
    if (!day) return '';
    const time = (value as string).slice(11, 16);
    if (!/^\d{2}:\d{2}$/.test(time)) return format.format(day);
    const [h, m] = time.split(':').map(Number);
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
    return t("${}، ${}", format.format(day), clock.format(at));
}

function firstNumber(text?: string): number {
    if (!text) return 0;
    const latin = text.replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
    const match = latin.match(/\d+/);
    return match ? Number(match[0]) : 0;
}

/* ---------- course map ---------- */

type Chapter = { id: string; name: string; count: number; minutes: number };

const CHAPTERS: Chapter[] = [
    { id: 'ex-basics', name: 'الأساسيات', count: 3, minutes: 33 },
    { id: 'ex-lookup', name: 'المعادلات الشرطية والبحث', count: 7, minutes: 70 },
    { id: 'ex-data', name: 'التنقية وترتيب البيانات', count: 7, minutes: 62 },
    { id: 'ex-pivot', name: 'الجداول الديناميكية', count: 4, minutes: 63 },
    { id: 'ex-charts', name: 'الرسوم والتنسيق', count: 10, minutes: 81 },
    { id: 'ex-dates', name: 'التواريخ والنصوص', count: 5, minutes: 44 },
    { id: 'ex-formulas', name: 'معادلات متقدمة والتحليل', count: 11, minutes: 117 },
    { id: 'ex-reports', name: 'التقارير والمشاريع', count: 4, minutes: 82 },
    { id: 'ex-tools', name: 'أدوات الجداول', count: 5, minutes: 43 },
    { id: 'ex-hacks', name: 'حيل واختصارات', count: 10, minutes: 95 },
    { id: 'ex-macros', name: 'الماكرو', count: 1, minutes: 10 },
];

const EXCEL_LESSONS = 67;
const LESSON_IDS = Array.from({ length: EXCEL_LESSONS }, (_, index) => `l${String(index + 1).padStart(2, '0')}`);

function countDone(items: LiveItem[]): number {
    return items.filter((item) => item.done === true).length;
}

function firstOpen(items: LiveItem[]): LiveItem | undefined {
    return items.find((item) => item.done !== true);
}

function useExcel() {
    const groups = CHAPTERS.map((chapter) => useItems(chapter.id));
    const items = groups.flat();
    const ordered = React.useMemo(
        () => [...items].sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1))),
        [items],
    );
    const byId = new Map(items.map((item) => [item.id, item]));
    const nextId = LESSON_IDS.find((id) => byId.get(id)?.done !== true) ?? LESSON_IDS[0];
    const next = byId.get(nextId);
    return {
        groups,
        items,
        ordered,
        done: countDone(items),
        total: items.length || EXCEL_LESSONS,
        nextNumber: Number(nextId.slice(1)),
        nextTitle: next?.title ?? '',
    };
}

/* ---------- streak ---------- */

function useActiveDays(lessons: LiveItem[], gym: LiveItem[], english: LiveItem[], plan: LiveItem[] = [], prayerlog: LiveItem[] = []): Set<string> {
    const days = new Set<string>();
    prayerlog.forEach((item) => {
        if (!isDay(item.badge)) return;
        const key = (item.badge as string).slice(0, 10);
        const prayed = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].some((name) => String(item[name] ?? '') !== '');
        if (prayed) days.add(key);
    });
    plan.forEach((item) => {
        if (item.done === true && isDay(item.detail)) days.add((item.detail as string).slice(0, 10));
    });
    lessons.forEach((item) => {
        if (item.done === true && isDay(item.badge)) days.add((item.badge as string).slice(0, 10));
    });
    gym.forEach((item) => {
        if (isDay(item.badge)) days.add((item.badge as string).slice(0, 10));
    });
    english.forEach((item) => {
        if (!isDay(item.detail)) return;
        const key = (item.detail as string).slice(0, 10);
        if (item.badge === 'voice' || item.badge === 'mistake') days.add(key);
        else if (item.done === true) days.add(key);
    });
    return days;
}

function streakOf(days: Set<string>) {
    const sorted = [...days].sort();
    let longest = 0;
    let run = 0;
    let previous: string | null = null;
    sorted.forEach((key) => {
        const day = dayOf(key);
        if (!day) return;
        run = previous && dayKey(shift(dayOf(previous) as Date, 1)) === key ? run + 1 : 1;
        longest = Math.max(longest, run);
        previous = key;
    });
    const today = new Date();
    const todayKey = dayKey(today);
    let cursor = days.has(todayKey) ? todayKey : dayKey(shift(today, -1));
    let current = 0;
    while (days.has(cursor)) {
        current += 1;
        const day = dayOf(cursor) as Date;
        cursor = dayKey(shift(day, -1));
    }
    return { current, longest, activeToday: days.has(todayKey) };
}

function weekStartOf(date: Date): Date {
    const back = (date.getDay() + 1) % 7;
    return shift(date, -back);
}

/* ---------- activity map, sessions, plan ---------- */

const TRACKS: { key: string; name: string }[] = [
    { key: 'excel', name: 'إكسل' },
    { key: 'english', name: 'إنجليزي' },
    { key: 'gym', name: 'جيم' },
];

const MAX_SESSION_MINUTES = 180;

function minutesOf(value?: string): number {
    return firstNumber(value);
}

function useActivityScores(lessons: LiveItem[], gym: LiveItem[], english: LiveItem[], plan: LiveItem[], sessions: LiveItem[], prayerlog: LiveItem[] = [], wirdlog: LiveItem[] = []) {
    return React.useMemo(() => {
        const scores = new Map<string, number>();
        const bump = (key: string, amount: number) => scores.set(key, (scores.get(key) || 0) + amount);
        lessons.forEach((item) => {
            if (item.done === true && isDay(item.badge)) bump((item.badge as string).slice(0, 10), 1);
        });
        gym.forEach((item) => {
            if (isDay(item.badge)) bump((item.badge as string).slice(0, 10), 2);
        });
        english.forEach((item) => {
            if (!isDay(item.detail)) return;
            const key = (item.detail as string).slice(0, 10);
            if (item.badge === 'voice' || item.badge === 'mistake') bump(key, 1);
            else if (item.done === true) bump(key, 1);
        });
        plan.forEach((item) => {
            if (item.done === true && isDay(item.detail)) bump((item.detail as string).slice(0, 10), 1);
        });
        sessions.forEach((item) => {
            const minutes = minutesOf(item.detail);
            if (isDay(item.badge) && minutes > 0) bump((item.badge as string).slice(0, 10), Math.max(1, Math.round(minutes / 30)));
        });
        prayerlog.forEach((item) => {
            if (isDay(item.badge) && prayerPoints(item) > 0) bump((item.badge as string).slice(0, 10), 1);
        });
        wirdlog.forEach((item) => {
            if (isDay(item.badge)) bump((item.badge as string).slice(0, 10), 1);
        });
        return scores;
    }, [lessons, gym, english, plan, sessions, prayerlog, wirdlog]);
}

function levelOf(score: number): number {
    if (score <= 0) return 0;
    if (score <= 2) return 1;
    if (score <= 4) return 2;
    if (score <= 7) return 3;
    return 4;
}

function useYearCells(scores: Map<string, number>) {
    return React.useMemo(() => {
        const now = new Date();
        const today = dayKey(now);
        const cells: { key: string; level: number; future: boolean }[] = [];
        let day = new Date(now.getFullYear(), 0, 1);
        const end = new Date(now.getFullYear(), 11, 31);
        while (day <= end) {
            const key = dayKey(day);
            cells.push({ key, level: levelOf(scores.get(key) || 0), future: key > today });
            day = shift(day, 1);
        }
        return cells;
    }, [scores]);
}

function useSessionStats(sessions: LiveItem[]) {
    return React.useMemo(() => {
        const today = dayKey(new Date());
        const start = weekStartOf(new Date());
        const now = new Date();
        const todayByTrack = new Map<string, number>();
        const weekByTrack = new Map<string, number>();
        sessions.forEach((item) => {
            const minutes = minutesOf(item.detail);
            if (!isDay(item.badge) || minutes <= 0) return;
            const key = (item.badge as string).slice(0, 10);
            const track = item.title || '';
            if (key === today) todayByTrack.set(track, (todayByTrack.get(track) || 0) + minutes);
            const date = dayOf(key);
            if (date && date >= start && date <= now) weekByTrack.set(track, (weekByTrack.get(track) || 0) + minutes);
        });
        return { todayByTrack, weekByTrack };
    }, [sessions]);
}

function runningSession(sessions: LiveItem[], track: string) {
    return sessions.find((item) => item.title === track && !!item.start && minutesOf(item.detail) === 0);
}

function elapsedMinutes(startIso?: string): number {
    if (!startIso) return 0;
    const started = new Date(startIso).getTime();
    if (!Number.isFinite(started)) return 0;
    return Math.max(0, Math.floor((Date.now() - started) / 60000));
}

/* He trains weekly; with no history yet, his day one was a Friday and the plan was to repeat it. */
function isTrainingDay(gym: LiveItem[], date: Date): boolean {
    const counts = new Map<number, number>();
    gym.forEach((item) => {
        const day = dayOf(item.badge);
        if (day) counts.set(day.getDay(), (counts.get(day.getDay()) || 0) + 1);
    });
    if (counts.size === 0) return date.getDay() === 5;
    let best = -1;
    let bestCount = 0;
    counts.forEach((count, weekday) => {
        if (count > bestCount) { best = weekday; bestCount = count; }
    });
    return date.getDay() === best;
}

/* ---------- motion ---------- */

const calmMotion = () => typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The number the page shows while a total changes: it counts to the real value
   and stops there, so what is on screen is always the recorded number. */
function useCountUp(target: number, ms = 400): number {
    const [shown, setShown] = React.useState(target);
    const shownRef = React.useRef(target);
    React.useEffect(() => {
        const put = (value: number) => {
            shownRef.current = value;
            setShown(value);
        };
        const from = shownRef.current;
        if (calmMotion() || from === target || ms <= 0) {
            put(target);
            return;
        }
        let frame = 0;
        const began = Date.now();
        const step = () => {
            const part = Math.min(1, (Date.now() - began) / ms);
            if (part >= 1) {
                put(target);
                return;
            }
            const eased = 1 - Math.pow(1 - part, 3);
            put(Math.round(from + (target - from) * eased));
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [target, ms]);
    return shown;
}

/* Each character carries its own key, so only the digits that change are redrawn
   and only they play the little roll. */
function Ticker({ text }: { text: string }) {
    return <>{[...text].map((letter, index) => <span className="rm-digit" key={`${index}-${letter}`}>{letter}</span>)}</>;
}

/* Isometric line figures from hairline (MIT), vendored into the page: they draw
   themselves into this element and loop while nobody is pointing at them. */
type FigureName = 'stack' | 'slow' | 'rebuild' | 'sieve' | 'rail' | 'branches';
const FIGURES: Record<FigureName, (el: HTMLElement, options?: { play?: boolean; intensity?: number; theme?: 'auto' | 'light' | 'dark' }) => { destroy: () => void }> = {
    stack: hairlineStack,
    slow: hairlineSlow,
    rebuild: hairlineRebuild,
    sieve: hairlineSieve,
    rail: hairlineRail,
    branches: hairlineBranches
};

function Figure({ name, className }: { name: FigureName; className?: string }) {
    const host = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        const drawn = FIGURES[name](element, { play: true, intensity: 0.5, theme: 'light' });
        /* Vivus (MIT) traces the figure's own lines once, so it arrives drawn
           instead of appearing. The dashes it leaves are cleared the moment it
           lands, or the figure's own morphing would look cut off. */
        let tracer: { destroy?: () => void } | null = null;
        const svg = element.querySelector('svg');
        if (svg && VivusCtor && !calmMotion()) {
            try {
                tracer = new VivusCtor(svg, {
                    type: 'delayed',
                    duration: 90,
                    start: 'autoplay',
                    animTimingFunction: VivusCtor.EASE_OUT,
                    pathTimingFunction: VivusCtor.EASE_OUT
                }, () => {
                    svg.querySelectorAll('path, ellipse, circle, line, polygon').forEach((shape) => {
                        const node = shape as SVGElement;
                        node.style.strokeDasharray = '';
                        node.style.strokeDashoffset = '';
                        node.style.fillOpacity = '';
                    });
                });
            } catch (error) {
                tracer = null;
            }
        }
        return () => {
            try { tracer?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            drawn.destroy();
        };
    }, [name]);
    return <div className={className ? `rm-figure ${className}` : 'rm-figure'} ref={host} aria-hidden="true" />;
}

/* The one figure that is not a hairline drawing: a calm loop built as a Lottie
   asset in the same ink, played by the MIT lottie-web light runtime. */
function LoopMark({ className }: { className?: string }) {
    const host = React.useRef<HTMLSpanElement | null>(null);
    React.useEffect(() => {
        const element = host.current;
        if (!element || !lottiePlayer) return;
        let animation: any = null;
        try {
            animation = lottiePlayer.loadAnimation({
                container: element,
                renderer: 'svg',
                loop: true,
                autoplay: !calmMotion(),
                animationData: PULSE
            });
            if (calmMotion()) {
                animation.addEventListener('DOMLoaded', () => animation.goToAndStop(0, true));
            }
        } catch (error) {
            animation = null;
        }
        return () => {
            try { animation?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, []);

    return <span className={className ? `rm-figure rm-loop ${className}` : 'rm-figure rm-loop'} ref={host} aria-hidden="true" />;
}

/* Section marks: Phosphor duotone icons (MIT), one accent colour each, so a
   page's header shows the thing the page is about. Decorative only. */
function SectionMark({ name, color, className }: { name: SectionIconName; color: string; className?: string }) {
    const icon = SECTION_ICONS[name];
    if (!icon) return null;
    return <span className={className ? `rm-figure rm-sect ${className}` : 'rm-figure rm-sect'} style={{ color }} aria-hidden="true">
        <svg viewBox={icon.viewBox} fill="currentColor" focusable="false" dangerouslySetInnerHTML={{ __html: icon.body }} />
    </span>;
}

/* One wrapper per page: it mounts fresh on every move, which is what lets the
   page slide in and the cards follow it one after another. */
function Page({ children, className }: { children: React.ReactNode; className?: string }) {
    return <div className={className ? `rm-page ${className}` : 'rm-page'}>{children}</div>;
}

/* ---------- shared bits ---------- */

function TrackBar({ value }: { value: number }) {
    const width = Math.max(0, Math.min(100, Math.round(value * 100)));
    return <div className="rm-bar" aria-hidden="true"><span style={{ width: `${width}%` }} /></div>;
}

function Track({ name, value, note, share, main, extra }: { name: string; value: string; note: string; share?: number; main?: boolean; extra?: React.ReactNode }) {
    return <div className={main ? 'rm-track is-main' : 'rm-track'}>
        <div className="rm-track-head">
            <span className="rm-track-name">{name}</span>
            <span className="rm-track-value">{value}</span>
        </div>
        {typeof share === 'number' ? <TrackBar value={share} /> : null}
        <p className="rm-track-note">{note}</p>
        {extra}
    </div>;
}

/* One tappable control per row: records the moment, or takes it back. */
function PdfSlot({ item }: { item: LiveItem }) {
    const t = useTranslator();
    const href = item.pdf || item.url || '';
    const has = /^https?:\/\//.test(href);
    if (has) {
        return <a className="rm-pdfslot is-set" href={href} target="_blank" rel="noreferrer"><bdi>PDF</bdi><span>{t("الدرس")}</span></a>;
    }
    return <span className="rm-pdfslot is-empty"><bdi>PDF</bdi><span>{t("الدرس")}</span><span className="rm-pdf-state">{t("لسه ناقص")}</span></span>;
}

function DoneRow({ collection, item, owner, openLabel = 'خلصت', doneLabel = 'تم', hideDetail = false, points, pdfSlot = false, children }: { collection: string; item: LiveItem; owner: boolean; openLabel?: string; doneLabel?: string; hideDetail?: boolean; points?: number; pdfSlot?: boolean; children?: React.ReactNode }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const done = item.done === true;
    const toggle = () => {
        const target = edits(collection);
        if (!target) return;
        if (done) target.update(item.id, { done: false, badge: null });
        else target.update(item.id, { done: true, badge: stamp(new Date()) });
    };
    const pdf = item.url && /^https?:\/\//.test(item.url) ? item.url : '';
    const meta: string[] = [];
    if (!hideDetail && item.detail) meta.push(pdfSlot ? lessonDetail(item.detail, lang) : item.detail);
    if (typeof points === 'number' && points > 0) meta.push(t("${} نقط", points));
    if (done) {
        const when = stampLabel(item.badge, lang);
        if (when) meta.push(t("تم ${}", when));
    }
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <button
            type="button"
            className={done ? 'rm-chip is-done' : 'rm-chip'}
            onClick={toggle}
            disabled={!owner}
            aria-pressed={done}
            aria-label={`${item.title || ''} — ${done ? t("إلغاء") : t(openLabel)}`}
        >{t(done ? doneLabel : openLabel)}</button>
        <div className="rm-row-body">
            <span className="rm-title">{item.title}</span>
            <span className="rm-meta">
                {meta.join(' · ')}
                {pdf && !pdfSlot ? <>{meta.length ? ' · ' : ''}<a className="rm-pdf" href={pdf} target="_blank" rel="noreferrer">PDF</a></> : null}
            </span>
            {pdfSlot ? <PdfSlot item={item} /> : null}
            {children}
        </div>
    </div>;
}

/* Ticks on the JavaScript lessons. Each lesson has a finger-sized box, and
   each week has one too: the week box turns green on its own once every lesson
   in it is ticked, and tapping it marks (or clears) the whole week. Everything
   is kept in this browser, keyed by the lesson's own id and the week number, so
   it survives the list being grouped into weeks. */
const JS_TICK_KEY = 'rm-js-done';
const JS_WEEK_KEY = 'rm-js-week';
/* The day each JS lesson was ticked. Ticks made before this existed have no
   entry here: they stay ticked, and they add nothing to the streak. */
const JS_WHEN_KEY = 'rm-js-when';

function readStore(key: string): Record<string, boolean> {
    try {
        const raw = window.localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed as Record<string, boolean> : {};
    } catch {
        return {};
    }
}

function writeStore(key: string, value: Record<string, boolean>) {
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        /* private mode or a full store: the tick still shows for this visit */
    }
}

function TickBox({ done, label, onToggle }: { done: boolean; label: string; onToggle: () => void }) {
    return <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={label}
        onClick={onToggle}
        style={{
            order: 2,
            flex: 'none',
            display: 'grid',
            placeItems: 'center',
            width: 44,
            height: 44,
            padding: 0,
            borderRadius: 12,
            border: `1.5px solid ${done ? 'var(--rm-mint)' : 'var(--rm-mist)'}`,
            background: done ? 'var(--rm-mint)' : 'var(--rm-card)',
            color: done ? 'var(--rm-on-mint, var(--rm-ink))' : 'transparent',
            cursor: 'pointer',
            transition: 'background 160ms ease, border-color 160ms ease'
        }}
    >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
            <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>;
}

function LessonRow({ item, done, onToggle, children }: { item: LiveItem; done: boolean; onToggle: () => void; children?: React.ReactNode }) {
    const { language } = React.useContext(LanguageContext);
    const t = useTranslator();
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <TickBox done={done} label={`${item.title || ''} — ${done ? t("شيل العلامة") : t("علّم إن الحلقة خلصت")}`} onToggle={onToggle} />
        <div className="rm-row-body">
            <span className="rm-title">{item.title}</span>
            {item.detail ? <span className="rm-meta">{lessonDetail(item.detail, language)}</span> : null}
            {children}
        </div>
    </div>;
}

type JsWeek = { week: number; name: string; from: number; to: number; items: LiveItem[] };

/* Elzero's own split of the 188 lessons into 22 weeks: the week names and the
   lesson ranges are his, not ours. */
const JS_WEEKS: { week: number; name: string; from: number; to: number }[] = [
    { week: 1, name: 'الأسبوع الأول', from: 1, to: 9 },
    { week: 2, name: 'الأسبوع الثاني', from: 10, to: 17 },
    { week: 3, name: 'الأسبوع الثالث', from: 18, to: 22 },
    { week: 4, name: 'الأسبوع الرابع', from: 23, to: 30 },
    { week: 5, name: 'الأسبوع الخامس', from: 31, to: 39 },
    { week: 6, name: 'الأسبوع السادس', from: 40, to: 47 },
    { week: 7, name: 'الأسبوع السابع', from: 48, to: 56 },
    { week: 8, name: 'الأسبوع الثامن', from: 57, to: 63 },
    { week: 9, name: 'الأسبوع التاسع', from: 64, to: 70 },
    { week: 10, name: 'الأسبوع العاشر', from: 71, to: 78 },
    { week: 11, name: 'الأسبوع الحادي عشر', from: 79, to: 85 },
    { week: 12, name: 'الأسبوع الثاني عشر', from: 86, to: 93 },
    { week: 13, name: 'الأسبوع الثالث عشر', from: 94, to: 101 },
    { week: 14, name: 'الأسبوع الرابع عشر', from: 102, to: 110 },
    { week: 15, name: 'الأسبوع الخامس عشر', from: 111, to: 114 },
    { week: 16, name: 'الأسبوع السادس عشر', from: 115, to: 122 },
    { week: 17, name: 'الأسبوع السابع عشر', from: 123, to: 133 },
    { week: 18, name: 'الأسبوع الثامن عشر', from: 134, to: 146 },
    { week: 19, name: 'الأسبوع التاسع عشر', from: 147, to: 158 },
    { week: 20, name: 'الأسبوع العشرين', from: 159, to: 168 },
    { week: 21, name: 'الأسبوع الواحد والعشرين', from: 169, to: 178 },
    { week: 22, name: 'الأسبوع الثاني والعشرين', from: 179, to: 188 },
];

function jsWeeks(items: LiveItem[]): JsWeek[] {
    return JS_WEEKS.map((week) => ({ ...week, items: items.slice(week.from - 1, week.to) }));
}

function JsLessonList({ items }: { items: LiveItem[] }) {
    const t = useTranslator();
    const [ticks, setTicks] = React.useState<Record<string, boolean>>(() => {
        const saved = readStore(JS_TICK_KEY);
        const out: Record<string, boolean> = {};
        items.forEach((item) => { if (item.done === true || saved[item.id] === true) out[item.id] = true; });
        return out;
    });
    const [weeks, setWeeks] = React.useState<Record<string, boolean>>(() => readStore(JS_WEEK_KEY));
    const weekList = React.useMemo(() => jsWeeks(items), [items]);

    const [, setWhen] = React.useState<Record<string, string>>(() => readStore(JS_WHEN_KEY));

    const setTick = (id: string, on: boolean) => setTicks((current) => {
        const next = { ...current };
        if (on) next[id] = true;
        else delete next[id];
        writeStore(JS_TICK_KEY, next);
        return next;
    });
    const markWhen = (ids: string[], on: boolean) => setWhen((current) => {
        const next = { ...current };
        const today = dayKey(new Date());
        ids.forEach((id) => { if (on) next[id] = today; else delete next[id]; });
        writeStore(JS_WHEN_KEY, next);
        return next;
    });

    const setWeek = (week: JsWeek, on: boolean) => {
        setWeeks((current) => {
            const next = { ...current };
            if (on) next[String(week.week)] = true;
            else delete next[String(week.week)];
            writeStore(JS_WEEK_KEY, next);
            return next;
        });
        setTicks((current) => {
            const next = { ...current };
            week.items.forEach((item) => {
                if (on) next[item.id] = true;
                else delete next[item.id];
            });
            writeStore(JS_TICK_KEY, next);
            return next;
        });
    };

    const isGreen = (week: JsWeek) => week.items.length > 0
        && (weeks[String(week.week)] === true || week.items.every((item) => ticks[item.id] === true));

    const earnedWeeks = weekList.filter((week) => week.items.length > 0 && week.items.every((item) => ticks[item.id] === true));
    const xp = earnedWeeks.length * 100;
    const level = 1 + Math.floor(earnedWeeks.length / 3);
    return <>
        <div className="rm-js-rewards" style={{ border: '1px solid var(--rm-mist)', borderRadius: 16, background: 'var(--rm-paper)', padding: 14, marginBottom: 10, display: 'grid', gap: 8 }}>
            <strong>{t("إنجازات JavaScript")}</strong>
            <div aria-live="polite" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px' }}>
                <span>{t("المستوى ")}<bdi>{level}</bdi></span>
                <span><bdi>{xp} XP</bdi></span>
                <span>{t("${} شارات", earnedWeeks.length)}</span>
            </div>
            <small>{t("كل أسبوع كامل = 100 XP. مستوى جديد كل 3 أسابيع.")}</small>
        </div>
        <div style={{ border: '1px solid var(--rm-mist)', borderRadius: 16, background: 'var(--rm-card)', padding: 12, marginBottom: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {weekList.map((week) => {
                    const green = isGreen(week);
                    /* A ring around the square, filled by the share of that week's
                       lessons he has ticked. The square still means "done", the
                       ring means "how far in". */
                    const ticked = week.items.filter((item) => ticks[item.id] === true).length;
                    const pct = week.items.length ? ticked / week.items.length : 0;
                    const round = 2 * Math.PI * 21;
                    return <button
                        key={week.week}
                        type="button"
                        role="checkbox"
                        aria-checked={green}
                        title={t("الأسبوع ${} · من الحلقة ${} لـ ${}", week.week, week.from, week.to)}
                        aria-label={t("الأسبوع ${}، من الحلقة ${} لـ ${} — ${}%${}", week.week, week.from, week.to, Math.round(pct * 100), green ? t('، خلص') : '')}
                        onClick={() => { setWeek(week, !green); markWhen(week.items.map((item) => item.id), !green); }}
                        style={{
                            position: 'relative',
                            width: 48,
                            height: 48,
                            padding: 0,
                            border: 0,
                            background: 'transparent',
                            font: 'inherit',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <svg viewBox="0 0 48 48" width={48} height={48} aria-hidden="true" focusable="false" style={{ position: 'absolute', inset: 0 }}>
                            <circle cx={24} cy={24} r={21} fill={green ? 'var(--rm-mint)' : 'var(--rm-paper)'} stroke="var(--rm-mist)" strokeWidth={2} />
                            <circle
                                cx={24} cy={24} r={21}
                                fill="none"
                                stroke="var(--rm-mint-deep)"
                                strokeWidth={2.5}
                                strokeLinecap="round"
                                strokeDasharray={round}
                                strokeDashoffset={round * (1 - pct)}
                                transform="rotate(-90 24 24)"
                                style={{ transition: 'stroke-dashoffset 200ms ease' }}
                            />
                        </svg>
                        <span style={{ position: 'relative', fontSize: 15, fontWeight: 600, color: green ? 'var(--rm-on-mint, var(--rm-ink))' : 'var(--rm-slate)' }}>{week.week}</span>
                    </button>;
                })}
            </div>
        </div>
        {weekList.map((week) => {
            const ticked = week.items.filter((item) => ticks[item.id] === true).length;
            const green = isGreen(week);
            return <div key={week.week}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, padding: '18px 0 6px', borderTop: '1px solid var(--rm-mist)' }}>
                    <span style={{ fontSize: 16, fontWeight: 600 }}>{t(week.name)}</span>
                    <span style={{ fontSize: 13, color: 'var(--rm-slate)' }}>{t("الحلقات ")}<bdi dir="ltr">{`${week.from}-${week.to}`}</bdi></span>
                    <span style={{ marginInlineStart: 'auto', fontSize: 13, fontWeight: green ? 600 : 400, color: green ? 'var(--rm-mint-deep)' : 'var(--rm-slate)' }}><bdi dir="ltr">{`${ticked} / ${week.items.length}`}</bdi></span>
                </div>
                {ticked === week.items.length && ticked > 0 && (
                    <span className="rm-js-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginBlockEnd: 8, border: '1px solid var(--rm-mist)', borderRadius: 99, padding: '2px 10px', color: 'var(--rm-mint-deep)', fontSize: 12, fontWeight: 600 }}>
                        <span aria-hidden="true">★</span>{t(" شارة الأسبوع المكتمل")}</span>
                )}
                <div className="rm-list rm-anim">
                    {week.items.map((item) => <LessonRow key={item.id} item={item} done={ticks[item.id] === true} onToggle={() => { const on = ticks[item.id] !== true; setTick(item.id, on); markWhen([item.id], on); }}>
                        <a className="rm-pdf" href={String(item.video || '')} target="_blank" rel="noreferrer">{t("الفيديو")}</a>
                    </LessonRow>)}
                </div>
            </div>;
        })}
    </>;
}

/* ---------- streak card ---------- */

function StreakCard({ current, longest, activeToday }: { current: number; longest: number; activeToday: boolean }) {
    const t = useTranslator();
    return <div className="rm-streak">
        <div className="rm-streak-main">
            <span className="rm-streak-num">{current}</span>
            <span className="rm-streak-label">{t("يوم ورا بعض")}</span>
        </div>
        <div className="rm-streak-side">
            <span className="rm-streak-long">{t("أطول سلسلة: ")}{longest}{t(" يوم")}</span>
            <span className={activeToday ? 'rm-streak-today is-active' : 'rm-streak-today'}>
                {activeToday ? t("النهاردة محسوب") : t("لسه محتاج حاجة النهاردة")}
            </span>
        </div>
    </div>;
}

/* ---------- gym ---------- */

function parseSets(detail?: string) {
    const match = (detail || '').match(/(\d+)\s*[×x]\s*(\d+)\s*·\s*([\d.]+)/);
    return match ? { sets: match[1], reps: match[2], weight: match[3] } : { sets: '', reps: '', weight: '' };
}

function GymLog({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const [exercise, setExercise] = React.useState('');
    const [sets, setSets] = React.useState('');
    const [reps, setReps] = React.useState('');
    const [weight, setWeight] = React.useState('');
    const [note, setNote] = React.useState('');
    const [status, setStatus] = React.useState('');

    const history = [...items].sort((a, b) => String(b.badge).localeCompare(String(a.badge)));
    const lastByExercise = new Map<string, LiveItem>();
    history.forEach((item) => {
        const name = (item.title || '').trim();
        if (name && !lastByExercise.has(name)) lastByExercise.set(name, item);
    });
    const known = [...lastByExercise.keys()].slice(0, 8);
    const current = exercise.trim() ? lastByExercise.get(exercise.trim()) : undefined;

    const fill = (item: LiveItem) => {
        setExercise(item.title || '');
        const parsed = parseSets(item.detail);
        setSets(parsed.sets);
        setReps(parsed.reps);
        setWeight(parsed.weight);
        setStatus('');
    };

    const save = () => {
        const name = exercise.trim();
        if (!name) { setStatus('اكتب اسم التمرين الأول'); return; }
        const parts: string[] = [];
        if (sets.trim() && reps.trim()) parts.push(`${sets.trim()}×${reps.trim()}`);
        if (weight.trim()) parts.push(t("${} كجم", weight.trim()));
        const target = edits('gym');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({
            title: name,
            detail: parts.join(' · '),
            badge: dayKey(new Date()),
            note: note.trim(),
        });
        setNote('');
        setStatus('اتسجل');
    };

    const remove = (id: string) => {
        const target = edits('gym');
        if (target) target.remove(id);
    };

    return <>
        <div className="rm-form">
            <label className="rm-field rm-field-wide">
                <span className="rm-label">{t("التمرين")}</span>
                <input className="rm-input" value={exercise} onChange={(event) => setExercise(event.target.value)} placeholder={t("اسم التمرين")} />
            </label>
            <div className="rm-field-row">
                <label className="rm-field">
                    <span className="rm-label">{t("سِتات")}</span>
                    <input className="rm-input" inputMode="numeric" value={sets} onChange={(event) => setSets(event.target.value)} placeholder="3" />
                </label>
                <label className="rm-field">
                    <span className="rm-label">{t("عدّات")}</span>
                    <input className="rm-input" inputMode="numeric" value={reps} onChange={(event) => setReps(event.target.value)} placeholder="10" />
                </label>
                <label className="rm-field">
                    <span className="rm-label">{t("وزن")}</span>
                    <input className="rm-input" inputMode="decimal" value={weight} onChange={(event) => setWeight(event.target.value)} placeholder="40" />
                </label>
            </div>
            <label className="rm-field rm-field-wide">
                <span className="rm-label">{t("ملاحظة")}</span>
                <input className="rm-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder={t("اختياري")} />
            </label>
            {current
                ? <p className="rm-last">{t("آخر مرة ")}{exercise.trim()}: {current.detail || t("من غير أرقام")}{current.badge ? ` · ${dayLabel(current.badge, lang)}` : ''}</p>
                : history[0]
                    ? <p className="rm-last">{t("آخر مرة ")}{history[0].title}: {history[0].detail || t("من غير أرقام")}{history[0].badge ? ` · ${dayLabel(history[0].badge, lang)}` : ''}</p>
                    : null}
            <div className="rm-actions">
                <button type="button" className="rm-save" onClick={save} disabled={!owner}>{t("سجّل التمرين")}</button>
                {status ? <span className="rm-status">{t(status)}</span> : null}
            </div>
        </div>

        {known.length > 0 ? <div className="rm-quick">
            {known.map((name) => {
                const last = lastByExercise.get(name) as LiveItem;
                return <button key={name} type="button" className="rm-quick-chip" onClick={() => fill(last)} disabled={!owner}>
                    <span className="rm-quick-name">{name}</span>
                    <span className="rm-quick-last">{last.detail || '—'}</span>
                </button>;
            })}
        </div> : <p className="rm-empty">{t("أول تمرين تسجله هيبقى هو اللي بيظهر جنب كل تمرين بعده.")}</p>}

        {history.length > 0 ? <div className="rm-hist rm-anim">
            {history.slice(0, 10).map((item) => <div key={item.id} className="rm-hist-row">
                <span className="rm-hist-date">{dayLabel(item.badge, lang)}</span>
                <span className="rm-hist-body">
                    <span className="rm-title">{item.title}</span>
                    <span className="rm-meta">{item.detail}{item.note ? ` · ${item.note}` : ''}</span>
                </span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
        </div> : null}
    </>;
}

/* ---------- english ---------- */

function EnglishDay({ day, items, owner }: { day: string; items: LiveItem[]; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const sentences = items.filter((item) => item.badge !== 'voice' && item.badge !== 'mistake');
    const voice = items.filter((item) => item.badge === 'voice');
    const mistakes = items.filter((item) => item.badge === 'mistake');
    const [sentence, setSentence] = React.useState('');
    const [voiceText, setVoiceText] = React.useState('');
    const [mistakeText, setMistakeText] = React.useState('');

    const addSentence = () => {
        const text = sentence.trim();
        if (!text) return;
        const target = edits('english');
        if (!target) return;
        target.add({ title: text, detail: day, badge: 'sentence' });
        setSentence('');
    };
    const addNote = (kind: 'voice' | 'mistake', text: string, clear: () => void) => {
        const value = text.trim();
        if (!value) return;
        const target = edits('english');
        if (!target) return;
        target.add({ title: value, detail: day, badge: kind });
        clear();
    };
    const remove = (id: string) => {
        const target = edits('english');
        if (target) target.remove(id);
    };

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{day === dayKey(new Date()) ? t("النهاردة") : dayLabel(day, lang)}</span>
            <span className="rm-card-meta">{sentences.filter((item) => item.done === true).length}{t(" من ")}{sentences.length}{t(" جملة اتقالت")}</span>
        </div>

        {sentences.length === 0 ? <p className="rm-empty">{t("لسه مفيش جمل لليوم ده.")}</p> : <div className="rm-sent">
            {sentences.map((item) => <DoneRow key={item.id} collection="english" item={item} owner={owner} openLabel={t("قلتها")} doneLabel={t("اتقالت")} hideDetail />)}
        </div>}

        <div className="rm-add-row">
            <input className="rm-input" value={sentence} onChange={(event) => setSentence(event.target.value)} placeholder={t("ضيف جملة")} />
            <button type="button" className="rm-add" onClick={addSentence} disabled={!owner}>{t("ضيف")}</button>
        </div>

        <div className="rm-note-block">
            <span className="rm-label">{t("ملاحظة الفويس")}</span>
            {voice.map((item) => <div key={item.id} className="rm-note-row">
                <span className="rm-note-text">{item.title}</span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
            <div className="rm-add-row">
                <input className="rm-input" value={voiceText} onChange={(event) => setVoiceText(event.target.value)} placeholder={t("إيه اللي اشتغل في الفويس؟")} />
                <button type="button" className="rm-add" onClick={() => addNote('voice', voiceText, () => setVoiceText(''))} disabled={!owner}>{t("حفظ")}</button>
            </div>
        </div>

        <div className="rm-note-block">
            <span className="rm-label">{t("غلطات اتصححت")}</span>
            {mistakes.map((item) => <div key={item.id} className="rm-note-row">
                <span className="rm-note-text">{item.title}</span>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
            <div className="rm-add-row">
                <input className="rm-input" value={mistakeText} onChange={(event) => setMistakeText(event.target.value)} placeholder={t("غلطة واتصلحت")} />
                <button type="button" className="rm-add" onClick={() => addNote('mistake', mistakeText, () => setMistakeText(''))} disabled={!owner}>{t("حفظ")}</button>
            </div>
        </div>
    </div>;
}

/* ---------- weekly review ---------- */

const REVIEW_FIELDS: { key: string; label: string; placeholder: string }[] = [
    { key: 'moved', label: 'اللي اتحرك', placeholder: 'إيه اللي خلص فعلًا الأسبوع ده؟' },
    { key: 'stalled', label: 'اللي وقف', placeholder: 'إيه اللي اتأخر أو وقف؟' },
    { key: 'plan', label: 'خطة الأسبوع الجاي', placeholder: 'أول حاجة هتعملها الأسبوع الجاي' },
];

function WeeklyReview({ items, numbers, owner }: { items: LiveItem[]; numbers: { label: string; value: string }[]; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const start = weekStartOf(new Date());
    const key = dayKey(start);
    const saved = (kind: string) => items.find((item) => item.detail === key && item.badge === kind);
    const [draft, setDraft] = React.useState<Record<string, string>>({});
    const [status, setStatus] = React.useState('');

    const valueOf = (kind: string) => (draft[kind] !== undefined ? draft[kind] : saved(kind)?.title || '');

    const save = () => {
        const target = edits('review');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        REVIEW_FIELDS.forEach((field) => {
            const text = valueOf(field.key).trim();
            const existing = saved(field.key);
            if (existing && existing.title === text) return;
            if (existing) target.update(existing.id, { title: text });
            else if (text) target.add({ title: text, detail: key, badge: field.key });
        });
        setStatus('اتحفظت');
    };

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("مراجعة الأسبوع")}</span>
            <span className="rm-card-meta">{t("من ")}{dayLabel(key, lang)}</span>
        </div>
        <div className="rm-numbers">
            {numbers.map((number) => <div key={number.label} className="rm-number">
                <span className="rm-number-value">{number.value}</span>
                <span className="rm-number-label">{number.label}</span>
            </div>)}
        </div>
        {REVIEW_FIELDS.map((field) => <label key={field.key} className="rm-field rm-field-wide">
            <span className="rm-label">{t(field.label)}</span>
            <textarea
                className="rm-input rm-textarea"
                rows={2}
                value={valueOf(field.key)}
                placeholder={t(field.placeholder)}
                onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })}
            />
        </label>)}
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={save} disabled={!owner}>{t("حفظ المراجعة")}</button>
            {status ? <span className="rm-status">{t(status)}</span> : null}
        </div>
    </div>;
}

/* ---------- daily plan ---------- */

function PlanRow({ kind, label, meta, points, existing, owner }: { kind: string; label: string; meta?: string; points?: number; existing?: LiveItem; owner: boolean }) {
    const t = useTranslator();
    const done = existing?.done === true;
    const toggle = () => {
        const target = edits('plan');
        if (!target) return;
        const day = dayKey(new Date());
        if (existing) target.update(existing.id, { done: !done, detail: day, badge: kind });
        else target.add({ title: label, detail: day, badge: kind, done: true });
    };
    return <div className={done ? 'rm-row is-done' : 'rm-row'}>
        <button type="button" className={done ? 'rm-chip is-done' : 'rm-chip'} onClick={toggle} disabled={!owner} aria-pressed={done} aria-label={`${label} — ${done ? t("إلغاء") : t("خلصت")}`}>
            {done ? t("تم") : t("خلصت")}
        </button>
        <div className="rm-row-body">
            <span className="rm-title">{label}</span>
            {meta || points ? <span className="rm-meta">{[meta, typeof points === 'number' && points > 0 ? t("${} نقط", points) : ''].filter(Boolean).join(' · ')}</span> : null}
        </div>
    </div>;
}

function DailyPlan({ lessons, english, gym, plan, owner }: {
    lessons: { item: LiveItem; collection: string }[];
    english: LiveItem[];
    gym: LiveItem[];
    plan: LiveItem[];
    owner: boolean;
}) {
    const t = useTranslator();
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const sentences = english.filter((item) => (item.detail || '').slice(0, 10) === day && item.badge !== 'voice' && item.badge !== 'mistake');
    const doneSentences = sentences.filter((item) => item.done === true).length;
    const gymToday = isTrainingDay(gym, new Date());
    return <>
        <div className="rm-list rm-anim">
            {lessons.map(({ item, collection }) => <DoneRow key={item.id} collection={collection} item={item} owner={owner} points={POINTS.lesson} pdfSlot />)}
            <PlanRow
                kind="english"
                label={t("5 جمل إنجليزي")}
                meta={sentences.length ? t("${} من ${} جملة مسجلة", doneSentences, sentences.length) : t("الكارت في صفحة English")}
                points={POINTS.englishSentences}
                existing={todayPlan.find((item) => item.badge === 'english')}
                owner={owner}
            />
            {gymToday ? <PlanRow
                kind="gym"
                label={t("الجيم النهاردة")}
                meta={t("سجّل التمارين بالأرقام في صفحة Gym")}
                points={POINTS.gym}
                existing={todayPlan.find((item) => item.badge === 'gym')}
                owner={owner}
            /> : null}
        </div>
    </>;
}

/* ---------- heatmap ---------- */

function Heatmap({ cells }: { cells: { key: string; level: number; future: boolean }[] }) {
    const t = useTranslator();
    const active = cells.filter((cell) => cell.level > 0).length;
    const scrollRef = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        const node = scrollRef.current;
        if (!node) return;
        const jump = () => {
            const span = node.scrollWidth - node.clientWidth;
            const rtl = window.getComputedStyle(node).direction === 'rtl';
            node.scrollLeft = rtl ? -span : span;
        };
        jump();
        const first = window.setTimeout(jump, 80);
        const second = window.setTimeout(jump, 400);
        return () => {
            window.clearTimeout(first);
            window.clearTimeout(second);
        };
    }, [cells.length]);
    return <div className="rm-heat">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("السنة")}</span>
            <span className="rm-card-meta">{active}{t(" يوم فيه نشاط")}</span>
        </div>
        <div className="rm-heat-scroll" ref={scrollRef}>
            <div className="rm-heat-grid" role="img" aria-label={t("${} يوم فيه نشاط في ${}", active, new Date().getFullYear())}>
                {cells.map((cell) => <span key={cell.key} className={`rm-heat-cell l${cell.level}${cell.future ? ' future' : ''}`} title={cell.key} />)}
            </div>
        </div>
        <div className="rm-heat-legend">
            <span className="rm-card-meta">{t("أقل")}</span>
            {[0, 1, 2, 3, 4].map((level) => <span key={level} className={`rm-heat-cell l${level}`} />)}
            <span className="rm-card-meta">{t("أكتر")}</span>
        </div>
    </div>;
}

/* ---------- session timer ---------- */

function TrackTimer({ track, sessions, owner, minutesToday, minutesWeek }: { track: string; sessions: LiveItem[]; owner: boolean; minutesToday: number; minutesWeek: number }) {
    const t = useTranslator();
    const running = runningSession(sessions, track);
    const [, setTick] = React.useState(0);
    React.useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setTick((value) => value + 1), 30000);
        return () => clearInterval(id);
    }, [running ? running.id : '']);
    const [fix, setFix] = React.useState('');
    const elapsed = Math.min(MAX_SESSION_MINUTES, elapsedMinutes(running?.start));
    const today = dayKey(new Date());
    const capped = sessions.find((item) => item.title === track && (item.badge || '').slice(0, 10) === today && !item.start && minutesOf(item.detail) >= MAX_SESSION_MINUTES);

    const start = () => {
        const target = edits('sessions');
        if (!target) return;
        target.add({ title: track, badge: dayKey(new Date()), start: new Date().toISOString(), detail: '' });
    };
    const stop = () => {
        const target = edits('sessions');
        if (!target || !running) return;
        target.update(running.id, { detail: String(Math.max(1, elapsed)), start: null });
    };
    const correct = () => {
        const target = edits('sessions');
        if (!target || !capped) return;
        target.update(capped.id, { detail: String(Math.max(1, firstNumber(fix))) });
        setFix('');
    };

    return <div className="rm-timer">
        <button type="button" className={running ? 'rm-timer-btn is-running' : 'rm-timer-btn'} onClick={running ? stop : start} disabled={!owner}>
            {running ? t("وقّف · ${} د", elapsed) : t("ابدأ")}
        </button>
        <span className="rm-minutes">{t("النهاردة ${} د · الأسبوع ${} د", minutesToday, minutesWeek)}</span>
        {capped ? <div className="rm-fix">
            <span className="rm-label">{t("قفلتها متأخر؟ صحّح الدقايق")}</span>
            <div className="rm-add-row">
                <input className="rm-input" inputMode="numeric" value={fix} onChange={(event) => setFix(event.target.value)} placeholder={t("الدقايق الصح")} />
                <button type="button" className="rm-add" onClick={correct} disabled={!owner || !fix.trim()}>{t("حفظ")}</button>
            </div>
        </div> : null}
    </div>;
}

/* ---------- study time ---------- */

function unitText(count: number, one: string, two: string, few: string, many: string): string {
    if (count === 1) return one;
    if (count === 2) return two;
    if (count >= 3 && count <= 10) return `${count} ${few}`;
    return `${count} ${many}`;
}

function fmtSpan(seconds: number, language: Language = 'ar'): string {
    const t = (phrase: string) => ui(language, phrase);
    const total = Math.max(0, Math.round(seconds));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const rest = total % 60;
    if (language === 'en') return [[hours, 'h'], [minutes, 'm'], [rest, 's']].filter(([n]) => Number(n) > 0).map(([n, unit]) => `${n} ${unit}`).join(' ') || '0 s';
    const parts: string[] = [];
    if (hours > 0) parts.push(unitText(hours, t("ساعة"), t("ساعتين"), t("ساعات"), t("ساعة")));
    if (minutes > 0) parts.push(unitText(minutes, t("دقيقة"), t("دقيقتين"), t("دقايق"), t("دقيقة")));
    if (rest > 0 || parts.length === 0) parts.push(unitText(rest, t("ثانية"), t("ثانيتين"), t("ثواني"), t("ثانية")));
    return parts.join(language === 'en' ? ', ' : ' و');
}

function sessionSeconds(item: LiveItem): number {
    const began = item.start ? new Date(item.start).getTime() : NaN;
    const ended = item.end ? new Date(item.end).getTime() : NaN;
    if (Number.isFinite(began) && Number.isFinite(ended) && ended > began) return Math.round((ended - began) / 1000);
    return firstNumber(item.detail);
}

function clockOf(iso?: string, language: Language = 'ar'): string {
    if (!iso) return '';
    const date = new Date(iso);
    return Number.isFinite(date.getTime()) ? (language === 'en' ? EN_TIME_LABEL : TIME_LABEL).format(date) : '';
}

function hourMinuteOf(iso?: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    if (!Number.isFinite(date.getTime())) return '';
    const pad2 = (value: number) => String(value).padStart(2, '0');
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function clockParts(seconds: number): string[] {
    const safe = Math.max(0, Math.floor(seconds));
    const pad2 = (value: number) => String(value).padStart(2, '0');
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const rest = safe % 60;
    return hours > 0 ? [String(hours), pad2(minutes), pad2(rest)] : [pad2(minutes), pad2(rest)];
}

/* Hours per day for the last week, summed from the same sessions this page
   records. The chart stores nothing of its own. */
function HoursChart({ sessions }: { sessions: LiveItem[] }) {
    const t = useTranslator();
    const host = React.useRef<HTMLDivElement | null>(null);
    const days = React.useMemo(() => {
        const seconds = new Map<string, number>();
        sessions.forEach((item) => {
            if (!isDay(item.badge)) return;
            const key = (item.badge as string).slice(0, 10);
            const value = sessionSeconds(item);
            if (value > 0) seconds.set(key, (seconds.get(key) || 0) + value);
        });
        const out: { key: string; label: string; value: number }[] = [];
        for (let back = 6; back >= 0; back -= 1) {
            const date = shift(new Date(), -back);
            const key = dayKey(date);
            const hours = Math.round(((seconds.get(key) || 0) / 3600) * 10) / 10;
            out.push({ key, label: String(date.getDate()), value: hours });
        }
        return out;
    }, [sessions]);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        element.innerHTML = '';
        let chart: { destroy?: () => void } | null = null;
        try {
            chart = new Chart(element, {
                type: 'bar',
                height: 132,
                colors: ['#1B2124'],
                animate: calmMotion() ? 0 : 1,
                data: {
                    labels: days.map((day) => day.label),
                    datasets: [{ name: t("ساعات"), values: days.map((day) => day.value) }]
                },
                axisOptions: { xAxisMode: 'tick', hideYAxis: true, xIsSeries: true, xAxisLabelRotation: 0 },
                barOptions: { spaceRatio: 0.55 },
                tooltipOptions: { formatTooltipY: (value: number) => t("${} ساعة", value) }
            });
        } catch (error) {
            chart = null;
        }
        return () => {
            try { chart?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, [days]);
    const total = Math.round(days.reduce((carry, day) => carry + day.value, 0) * 10) / 10;
    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("ساعات آخر 7 أيام")}</span>
            <span className="rm-card-meta">{total > 0 ? t("${} ساعة", total) : t("لسه فاضي")}</span>
        </div>
        {total > 0
            ? <div className="rm-chart" ref={host} />
            : <p className="rm-empty">{t("أول ما تسجل جلسة، ساعات كل يوم هتظهر هنا.")}</p>}
    </div>;
}

/* ---------- the in-page assistant ---------- */

/* It answers only from what this page already holds: the lesson he is on, his
   English days, the gym log, the study sessions and the points total. No key,
   no network, and it says plainly when it does not understand. */
type AssistantIntent = 'plan' | 'review' | 'next' | null;

function assistantIntent(text: string): AssistantIntent {
    const clean = text.trim().toLowerCase();
    if (!clean) return null;
    if (/\b(plan|schedule)\b/.test(clean)) return 'plan';
    if (/\b(progress|review|stats)\b/.test(clean)) return 'review';
    if (/\bnext\b/.test(clean)) return 'next';
    if (/خطط|خطة|خطه|يومي|أعمل إيه|اعمل ايه|مذاكر[ةه]|النهاردة/.test(clean)) return 'plan';
    if (/راجع|مراجعة|مراجعه|تقدمي|تقدم|حصيلة|إحصائ|احصائ|ساعات/.test(clean)) return 'review';
    if (/الجاي|جاي|بعد كده|بعدين|التالي|تالي|اللي بعد/.test(clean)) return 'next';
    return null;
}

function AssistantCard({ excel, english, gym, studytime, queue, streak, points, planLessons }: {
    excel: { done: number; total: number; nextNumber: number; nextTitle: string };
    english: LiveItem[];
    gym: LiveItem[];
    studytime: LiveItem[];
    queue: LiveItem[];
    streak: { current: number; longest: number };
    points: { earned: number; possible: number; total: number };
    planLessons: { item: LiveItem }[];
}) {
    const t = useTranslator();
    const [draft, setDraft] = React.useState('');
    const [question, setQuestion] = React.useState<string | null>(null);

    const today = dayKey(new Date());
    const sentences = english.filter((item) => (item.detail || '').slice(0, 10) === today && item.badge !== 'voice' && item.badge !== 'mistake');
    const sentencesDone = sentences.filter((item) => item.done === true).length;
    const englishDays = new Set(english.filter((item) => isDay(item.detail)).map((item) => (item.detail as string).slice(0, 10))).size;
    const hours = React.useMemo(() => {
        const seconds = new Map<string, number>();
        studytime.forEach((item) => {
            if (!isDay(item.badge)) return;
            const key = (item.badge as string).slice(0, 10);
            const value = sessionSeconds(item);
            if (value > 0) seconds.set(key, (seconds.get(key) || 0) + value);
        });
        let total = 0;
        for (let back = 6; back >= 0; back -= 1) total += seconds.get(dayKey(shift(new Date(), -back))) || 0;
        return Math.round((total / 3600) * 10) / 10;
    }, [studytime]);
    const queued = React.useMemo(() => {
        const next = new Map<string, string>();
        queue.filter((item) => item.done !== true).forEach((item) => {
            const track = String(item.detail ?? '');
            if (track && !next.has(track)) next.set(track, String(item.title ?? ''));
        });
        return [...next.entries()].slice(0, 3);
    }, [queue]);

    const planText = () => {
        const next = planLessons.slice(0, 3).map((entry) => Number(String(entry.item.id).slice(1))).filter((value) => Number.isFinite(value));
        const lines: string[] = [];
        lines.push(t("خطة النهاردة: ابدأ بالحلقة ${}${}، وانت خلصت ${} من ${}.", excel.nextNumber, excel.nextTitle ? ` — ${excel.nextTitle}` : '', excel.done, excel.total));
        if (next.length > 1) lines.push(t("وبعدها الحلقة ${}.", next.slice(1).join(t(" والحلقة "))));
        if (sentences.length === 0) lines.push(t("ومفيش جمل إنجليزي متسجلة النهاردة — سجّل 5 جمل."));
        else if (sentencesDone < sentences.length) lines.push(t("فاضل ${} جملة إنجليزي من ${}.", sentences.length - sentencesDone, sentences.length));
        else lines.push(t("وجمل الإنجليزي خلصت النهاردة."));
        if (isTrainingDay(gym, new Date())) lines.push(t("وعندك تمرين جيم النهاردة."));
        lines.push(hours > 0 ? t("ساعات الأسبوع: ${} ساعة.", hours) : t("ساعات الأسبوع لسه صفر — شغّل مؤقت Study Time وانت بتذاكر."));
        return lines.join(' ');
    };

    const reviewText = () => {
        const share = excel.total > 0 ? Math.round((excel.done / excel.total) * 100) : 0;
        return t("راجع تقدمي: إكسل ${} من ${} حلقة (${}%). إنجليزي ${} يوم مسجل. جيم ${} جلسة. آخر 7 أيام مذاكرة ${} ساعة. سلسلة ${} يوم، وأطول سلسلة ${}. إجمالي ${} نقطة، والنهاردة ${} من ${}.", excel.done, excel.total, share, englishDays, gym.length, hours, streak.current, streak.longest, points.total, points.earned, points.possible);
    };

    const nextText = () => {
        const lines: string[] = [t("إيه الجاي: الحلقة ${}${}.", excel.nextNumber, excel.nextTitle ? ` — ${excel.nextTitle}` : '')];
        if (queued.length) lines.push(t("وفي الطابور: ${}.", queued.map(([track, title]) => `${title} (${t(TRACKS.find((row) => row.key === track)?.name || track)})`).join(t("، "))));
        if (planLessons.length > 1) lines.push(t("وبعدها الحلقة ${}.", planLessons.slice(1, 3).map((entry) => Number(String(entry.item.id).slice(1))).join(t(" والحلقة "))));
        if (hours === 0) lines.push(t("وأول حاجة تعملها: ابدأ مؤقت Study Time."));
        return lines.join(' ');
    };

    const reply = (intent: AssistantIntent) => {
        if (intent === 'plan') return planText();
        if (intent === 'review') return reviewText();
        if (intent === 'next') return nextText();
        return t("مش فاهم السؤال ده، ومش هخترع إجابة. جرّب واحد من التلاتة: خطط يومي، راجع تقدمي، أو إيه الجاي.");
    };

    const ask = (text: string) => {
        setQuestion(text);
    };

    return <div className="rm-card rm-assistant">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("المساعد")}</span>
            <span className="rm-card-meta">{t("من بيانات الصفحة")}</span>
        </div>
        <div className="rm-assist-actions">
            <button type="button" className="rm-track-chip" onClick={() => ask('خطط يومي')}>{t("خطط يومي")}</button>
            <button type="button" className="rm-track-chip" onClick={() => ask('راجع تقدمي')}>{t("راجع تقدمي")}</button>
            <button type="button" className="rm-track-chip" onClick={() => ask('إيه الجاي')}>{t("إيه الجاي")}</button>
            <a className="rm-friday" href="https://wa.me/16508702892" target="_blank" rel="noopener noreferrer">{t("اسأل فرايدي")}</a>
        </div>
        <div className="rm-add-row">
            <input
                className="rm-input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter' && draft.trim()) { ask(draft); setDraft(''); } }}
                placeholder={t("اكتب: خطط يومي / راجع تقدمي / إيه الجاي")}
            />
            <button type="button" className="rm-add" onClick={() => { ask(draft); setDraft(''); }}>{t("اسأل")}</button>
        </div>
        {question !== null ? <p className="rm-story-note">{reply(assistantIntent(question))}</p> : <p className="rm-story-note">{t("دوس زرار أو اكتب سؤالك، والجواب هيتحسب من اللي على الصفحة.")}</p>}
    </div>;
}

function StudyTimePage({ owner, sessions }: { owner: boolean; sessions: LiveItem[] }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const running = sessions.find((item) => !!item.start && !item.end);
    const finished = React.useMemo(() => sessions
        .filter((item) => !!item.start && !!item.end && sessionSeconds(item) > 0)
        .sort((a, b) => new Date(b.start as string).getTime() - new Date(a.start as string).getTime()), [sessions]);
    const today = dayKey(new Date());
    const todaySessions = finished.filter((item) => (item.badge || '').slice(0, 10) === today);
    const todaySeconds = todaySessions.reduce((sum, item) => sum + sessionSeconds(item), 0);

    const [, setTick] = React.useState(0);
    React.useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setTick((value) => value + 1), 1000);
        return () => clearInterval(id);
    }, [running ? running.id : '']);

    const startedAt = running ? new Date(running.start as string).getTime() : 0;
    const elapsedSeconds = running && Number.isFinite(startedAt) ? Math.max(0, (Date.now() - startedAt) / 1000) : 0;

    const start = () => {
        const target = edits('studytime');
        if (!target || running) return;
        target.add({ title: 'study', badge: dayKey(new Date()), start: new Date().toISOString(), detail: '' });
    };
    const stop = () => {
        const target = edits('studytime');
        if (!target || !running) return;
        const began = new Date(running.start as string);
        const ended = new Date();
        const seconds = Math.max(1, Math.round((ended.getTime() - began.getTime()) / 1000));
        target.update(running.id, { end: ended.toISOString(), detail: String(seconds), badge: dayKey(began) });
    };
    const remove = (id: string) => {
        const target = edits('studytime');
        if (target) target.remove(id);
    };

    return <>
        <Header
            title="Study Time"
            fact={todaySeconds > 0 ? t("${} النهاردة", fmtSpan(todaySeconds, lang)) : t("لسه مفيش وقت النهاردة")}
            intro={t("دوس ابدأ لما تقعد تذاكر، ووقّف لما تقوم. الوقت بيتحسب لوحده.")}
        />

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{running ? t("شغال دلوقتي") : t("جاهز تبدأ؟")}</span>
                <span className="rm-card-meta">{running ? t("بدأت ${}", clockOf(running.start, lang)) : t("الوقت هيبدأ من الصفر")}</span>
            </div>
            <div className={running ? 'rm-clock is-running' : 'rm-clock'} dir="ltr" aria-live="off">
                {clockParts(elapsedSeconds).map((part, index) => <React.Fragment key={index}>
                    {index > 0 ? <span className="rm-clock-sep">:</span> : null}
                    <span className="rm-clock-part"><Ticker text={part} /></span>
                </React.Fragment>)}
            </div>
            <button type="button" className={running ? 'rm-timer-big is-running' : 'rm-timer-big'} onClick={running ? stop : start} disabled={!owner}>
                {running ? t("وقّف") : t("ابدأ")}
            </button>
            {!owner ? <span className="rm-status">{t("الحفظ بيتاح لما تفتح الصفحة بحسابك.")}</span> : null}
        </div>

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{t("الجلسات")}</span>
                <span className="rm-card-meta">{finished.length ? t("${} جلسة", finished.length) : t("لسه فاضي")}</span>
            </div>
            {finished.length === 0
                ? <p className="rm-empty">{t("أول ما تبدأ وتوقّف، الجلسة هتظهر هنا بالوقت اللي قعدته.")}</p>
                : <div className="rm-list">{finished.map((item, index) => <div className={index === finished.length - 1 ? 'rm-row-wrap is-last' : 'rm-row-wrap'} key={item.id}>
                    <div className="rm-session">
                        <span className="rm-session-range">
                            <bdi>{(item.badge || '').slice(0, 10) === today ? t("النهاردة") : dayLabel(item.badge, lang)}</bdi>
                            <bdi className="rm-session-times" dir="ltr">{`${hourMinuteOf(item.start)} – ${hourMinuteOf(item.end)}`}</bdi>
                        </span>
                        <span className="rm-session-dur">{fmtSpan(sessionSeconds(item), lang)}</span>
                    </div>
                    {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
                </div>)}</div>}
        </div>

        <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{t("مجموع النهاردة")}</span>
                <span className="rm-card-meta">{dayLabel(dayKey(new Date()), lang)}</span>
            </div>
            <div className="rm-total-row">
                <div className="rm-total">
                    <span className="rm-total-value">{fmtSpan(todaySeconds, lang)}</span>
                    <span className="rm-label">{todaySessions.length ? t("${} جلسة", todaySessions.length) : t("مفيش جلسات")}</span>
                </div>
                <Figure name="slow" className="rm-fig-total" />
            </div>
        </div>

        <HoursChart sessions={finished} />
    </>;
}

/* ---------- lesson quiz ---------- */

function Quiz({ lessonId, questions, answers, owner }: { lessonId: string; questions: LiveItem[]; answers: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [open, setOpen] = React.useState(false);
    const mine = React.useMemo(() => {
        const map = new Map<string, LiveItem>();
        answers.forEach((item) => map.set(item.title || '', item));
        return map;
    }, [answers]);
    if (questions.length === 0) return <span className="rm-quiz-state">{t("الأسئلة لسه")}</span>;

    const wrong = questions.filter((question) => mine.get(question.id)?.badge === 'wrong').length;
    const pick = (question: LiveItem, index: number) => {
        const target = edits('answers');
        if (!target) return;
        const right = typeof question.answer === 'number' && question.answer === index;
        const existing = mine.get(question.id);
        const props = { title: question.id, detail: String(index), badge: right ? 'right' : 'wrong', note: dayKey(new Date()) };
        if (existing) target.update(existing.id, props);
        else target.add(props);
    };

    return <div className="rm-quiz">
        <button type="button" className="rm-quiz-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
            {t("كويز · ${} سؤال${}", questions.length, wrong ? t(" · غلطت في ${}", wrong) : '')}
        </button>
        {open ? <div className="rm-quiz-body">
            {questions.map((question) => {
                const picked = mine.get(question.id);
                const opts = Array.isArray(question.opts) ? question.opts : [];
                return <div key={question.id} className="rm-quiz-q">
                    <span className="rm-quiz-text">{question.title}</span>
                    <div className="rm-opts">
                        {opts.map((opt, index) => {
                            const chosen = !!picked && firstNumber(picked.detail) === index;
                            const right = typeof question.answer === 'number' && question.answer === index;
                            const cls = picked ? (right ? 'rm-opt is-right' : chosen ? 'rm-opt is-wrong' : 'rm-opt') : 'rm-opt';
                            return <button key={index} type="button" className={cls} disabled={!owner} onClick={() => pick(question, index)}>{opt}</button>;
                        })}
                    </div>
                    {picked ? <span className="rm-quiz-state">{picked.badge === 'right' ? t("صح") : t("غلط — الصح متعلّم")}</span> : null}
                </div>;
            })}
            <span className="rm-card-meta">{t("درس ${}", lessonId)}</span>
        </div> : null}
    </div>;
}

/* ---------- monthly target ---------- */

const DEFAULT_TARGETS: { key: string; label: string; target: number; days: number }[] = [
    { key: 'excel', label: 'دروس إكسل', target: 67, days: 17 },
    { key: 'english', label: 'أيام إنجليزي', target: 30, days: 30 },
    { key: 'gym', label: 'جلسات جيم', target: 12, days: 30 },
];

function Targets({ items, values, owner }: { items: LiveItem[]; values: Record<string, number>; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const [editing, setEditing] = React.useState('');
    const [draft, setDraft] = React.useState<{ target: string; deadline: string }>({ target: '', deadline: '' });
    const recordOf = (key: string) => items.find((item) => item.title === key);

    const save = (key: string, fallback: { target: number; days: number }) => {
        const target = edits('targets');
        if (!target) return;
        const value = firstNumber(draft.target) || fallback.target;
        const deadline = isDay(draft.deadline) ? draft.deadline : dayKey(shift(new Date(), fallback.days));
        const existing = recordOf(key);
        const props = { title: key, detail: String(value), badge: deadline };
        if (existing) target.update(existing.id, props);
        else target.add(props);
        setEditing('');
    };

    return <div className="rm-targets">
        {DEFAULT_TARGETS.map((row) => {
            const record = recordOf(row.key);
            const target = record ? firstNumber(record.detail) || row.target : row.target;
            const deadline = record && isDay(record.badge) ? (record.badge as string) : dayKey(shift(new Date(), row.days));
            const done = values[row.key] || 0;
            const share = target > 0 ? Math.min(1, done / target) : 0;
            const deadlineDay = dayOf(deadline);
            const left = deadlineDay ? Math.max(0, Math.round((deadlineDay.getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000)) : 0;
            return <div key={row.key} className="rm-target">
                <div className="rm-track-head">
                    <span className="rm-track-name">{t(row.label)}</span>
                    <span className="rm-track-value">{t("${} من ${}", done, target)}</span>
                </div>
                <div className="rm-bar"><span style={{ width: `${Math.round(share * 100)}%` }} /></div>
                <div className="rm-target-foot">
                    <span className="rm-card-meta">{t("${} يوم فاضل · لحد ${}", left, dayLabel(deadline, lang))}</span>
                    <button type="button" className="rm-link-btn" onClick={() => {
                        setEditing(editing === row.key ? '' : row.key);
                        setDraft({ target: String(target), deadline });
                    }}>{editing === row.key ? t("إلغاء") : t("عدّل")}</button>
                </div>
                {editing === row.key ? <div className="rm-target-edit">
                    <label className="rm-field">
                        <span className="rm-label">{t("الهدف")}</span>
                        <input className="rm-input" inputMode="numeric" value={draft.target} onChange={(event) => setDraft({ ...draft, target: event.target.value })} />
                    </label>
                    <label className="rm-field">
                        <span className="rm-label">{t("آخر ميعاد")}</span>
                        <input className="rm-input" type="date" value={draft.deadline} onChange={(event) => setDraft({ ...draft, deadline: event.target.value })} />
                    </label>
                    <button type="button" className="rm-save" onClick={() => save(row.key, row)} disabled={!owner}>{t("حفظ الهدف")}</button>
                </div> : null}
            </div>;
        })}
    </div>;
}

/* ---------- resources ---------- */

function Resources({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [track, setTrack] = React.useState('excel');
    const [title, setTitle] = React.useState('');
    const [url, setUrl] = React.useState('');
    const [note, setNote] = React.useState('');
    const [status, setStatus] = React.useState('');
    const mine = items.filter((item) => (item.detail || 'excel') === track);

    const add = () => {
        const name = title.trim();
        if (!name) { setStatus('اكتب اسم الحاجة الأول'); return; }
        const target = edits('resources');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: name, detail: track, url: url.trim(), note: note.trim() });
        setTitle('');
        setUrl('');
        setNote('');
        setStatus('اتحفظ');
    };
    const remove = (id: string) => {
        const target = edits('resources');
        if (target) target.remove(id);
    };

    return <div className="rm-card">
        <label className="rm-field">
            <span className="rm-label">{t("المسار")}</span>
            <select className="rm-input" value={track} onChange={(event) => setTrack(event.target.value)}>
                {TRACKS.map((row) => <option key={row.key} value={row.key}>{t(row.name)}</option>)}
            </select>
        </label>

        {mine.length === 0 ? <p className="rm-empty">{t("مفيش حاجة محفوظة هنا لسه.")}</p> : <div className="rm-res">
            {mine.map((item) => <div key={item.id} className="rm-res-row">
                <div className="rm-row-body">
                    {item.url && /^https?:\/\//.test(item.url)
                        ? <a className="rm-res-title" href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
                        : <span className="rm-res-title">{item.title}</span>}
                    {item.note ? <span className="rm-meta">{item.note}</span> : null}
                </div>
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
        </div>}

        <div className="rm-form">
            <label className="rm-field">
                <span className="rm-label">{t("الاسم")}</span>
                <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t("كورس، ملف PDF، لينك")} />
            </label>
            <label className="rm-field">
                <span className="rm-label">{t("لينك (اختياري)")}</span>
                <input className="rm-input" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" inputMode="url" />
            </label>
            <label className="rm-field">
                <span className="rm-label">{t("ملاحظة (اختياري)")}</span>
                <input className="rm-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder={t("ليه محفوظ")} />
            </label>
            <div className="rm-actions">
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف للمكتبة")}</button>
                {status ? <span className="rm-status">{t(status)}</span> : null}
            </div>
        </div>
    </div>;
}


/* ---------- points ---------- */

const POINTS = {
    mosque: 5,
    home: 3,
    sunnah: 1,
    witr: 1,
    wird: 5,
    lesson: 5,
    englishSentences: 3,
    englishVoice: 5,
    jsSession: 5,
    gym: 10,
    kahf: 5,
    azkar: 2,
    family: 3,
    exam: 10,
};

const FARD_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const SUNNAH_KEYS = ['s-fajr', 's-dhuhr-before', 's-dhuhr-after', 's-maghrib', 's-isha'];
const AZKAR_KEYS = ['azkar-am', 'azkar-pm'];

function prayerPoints(record?: LiveItem): number {
    if (!record) return 0;
    let total = 0;
    FARD_KEYS.forEach((key) => {
        const state = String(record[key] ?? '');
        if (state === 'mosque') total += POINTS.mosque;
        else if (state === 'home') total += POINTS.home;
    });
    SUNNAH_KEYS.forEach((key) => {
        if (String(record[key] ?? '') === '1') total += POINTS.sunnah;
    });
    if (String(record.witr ?? '') === '1') total += POINTS.witr;
    AZKAR_KEYS.forEach((key) => {
        if (String(record[key] ?? '') === '1') total += POINTS.azkar;
    });
    return total;
}

function usePoints(input: {
    lessons: { item: LiveItem }[];
    english: LiveItem[];
    gym: LiveItem[];
    sessions: LiveItem[];
    prayerlog: LiveItem[];
    wirdlog: LiveItem[];
    kahflog: LiveItem[];
    familylog: LiveItem[];
    examlog: LiveItem[];
    examPossible: boolean;
    scheduledLessons: number;
}) {
    const { lessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog, examPossible, scheduledLessons } = input;
    return React.useMemo(() => {
        const perDay = new Map<string, number>();
        const add = (key: string, amount: number) => {
            if (!key || amount <= 0) return;
            perDay.set(key, (perDay.get(key) || 0) + amount);
        };
        lessons.forEach(({ item }) => {
            if (item.done === true && isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.lesson);
        });
        const gymDays = new Set<string>();
        gym.forEach((item) => {
            if (isDay(item.badge)) gymDays.add((item.badge as string).slice(0, 10));
        });
        gymDays.forEach((key) => add(key, POINTS.gym));
        const voiceDays = new Set<string>();
        const sentences = new Map<string, { total: number; done: number }>();
        english.forEach((item) => {
            if (!isDay(item.detail)) return;
            const key = (item.detail as string).slice(0, 10);
            if (item.badge === 'voice') {
                voiceDays.add(key);
                return;
            }
            if (item.badge === 'mistake') return;
            const row = sentences.get(key) || { total: 0, done: 0 };
            row.total += 1;
            if (item.done === true) row.done += 1;
            sentences.set(key, row);
        });
        const sessionDays = new Map<string, Set<string>>();
        sessions.forEach((item) => {
            if (!isDay(item.badge) || minutesOf(item.detail) <= 0) return;
            const key = (item.badge as string).slice(0, 10);
            const titles = sessionDays.get(key) || new Set<string>();
            titles.add(item.title || '');
            sessionDays.set(key, titles);
        });
        sessionDays.forEach((titles, key) => {
            if (titles.has('english')) voiceDays.add(key);
        });
        voiceDays.forEach((key) => add(key, POINTS.englishVoice));
        sentences.forEach((row, key) => {
            if (row.total >= 5 && row.done >= row.total) add(key, POINTS.englishSentences);
        });
        sessionDays.forEach((titles, key) => {
            if (titles.has('javascript')) add(key, POINTS.jsSession);
        });
        prayerlog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), prayerPoints(item));
        });
        wirdlog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.wird);
        });
        kahflog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.kahf);
        });
        familylog.forEach((item) => {
            if (isDay(item.badge)) add((item.badge as string).slice(0, 10), POINTS.family);
        });
        examlog.forEach((item) => {
            const score = firstNumber(item.detail);
            const total = firstNumber(item.note);
            if (isDay(item.badge) && total > 0 && score >= Math.ceil(total * 0.7)) {
                add((item.badge as string).slice(0, 10), POINTS.exam);
            }
        });
        const total = [...perDay.values()].reduce((sum, value) => sum + value, 0);
        const today = dayKey(new Date());
        const earned = perDay.get(today) || 0;
        const possible = POINTS.mosque * FARD_KEYS.length + POINTS.sunnah * SUNNAH_KEYS.length + POINTS.witr + POINTS.wird
            + scheduledLessons * POINTS.lesson + POINTS.englishSentences + POINTS.englishVoice + POINTS.jsSession
            + (isTrainingDay(gym, new Date()) ? POINTS.gym : 0)
            + (new Date().getDay() === 5 ? POINTS.kahf + POINTS.family : 0)
            + POINTS.azkar * AZKAR_KEYS.length
            + (examPossible ? POINTS.exam : 0);
        return { total, earned, possible, perDay };
    }, [lessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog, examPossible, scheduledLessons]);
}

function PointsStrip({ earned, possible }: { earned: number; possible: number }) {
    const t = useTranslator();
    const counted = useCountUp(earned);
    const share = possible > 0 ? Math.min(100, Math.round((earned / possible) * 100)) : 0;
    return <div className="rm-points-strip">
        <div className="rm-points-strip-head">
            <span className="rm-points-strip-label">{t("نقط النهاردة")}</span>
            <span className="rm-points-strip-value">{earned > possible ? t("${} نقط · خطة اليوم ${}", counted, possible) : t("${} من ${}", counted, possible)}</span>
        </div>
        <span className="rm-points-bar" role="img" aria-label={t("${} من ${} نقط", earned, possible)}>
            <span className="rm-points-fill" style={{ width: `${share}%` }} />
        </span>
        <Figure name="stack" className="rm-fig-points" />
    </div>;
}

/* ---------- prayer times (Tanta, Egyptian General Authority of Survey) ---------- */

const PRAYER_LAT = 30.7865;
const PRAYER_LNG = 31.0004;
const PRAYER_TZ = 'Africa/Cairo';

const dsin = (deg: number) => Math.sin((deg * Math.PI) / 180);
const dcos = (deg: number) => Math.cos((deg * Math.PI) / 180);
const dtan = (deg: number) => Math.tan((deg * Math.PI) / 180);
const darcsin = (x: number) => (Math.asin(x) * 180) / Math.PI;
const darccos = (x: number) => (Math.acos(x) * 180) / Math.PI;
const darctan2 = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI;
const fixAngle = (a: number) => ((a % 360) + 360) % 360;
const fixHour = (a: number) => ((a % 24) + 24) % 24;

function julianDay(year: number, month: number, day: number) {
    let y = year;
    let m = month;
    if (m <= 2) {
        y -= 1;
        m += 12;
    }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function prayerTimesFor(civil: { year: number; month: number; day: number }) {
    try {
        const baseJd = julianDay(civil.year, civil.month, civil.day) - PRAYER_LNG / (15 * 24);
        const sunAt = (dayFraction: number) => {
            const D = baseJd + dayFraction - 2451545.0;
            const g = fixAngle(357.529 + 0.98560028 * D);
            const q = fixAngle(280.459 + 0.98564736 * D);
            const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
            const e = 23.439 - 0.00000036 * D;
            const RA = fixHour(darctan2(dcos(e) * dsin(L), dcos(L)) / 15);
            const eqt = q / 15 - RA;
            const decl = darcsin(dsin(e) * dsin(L));
            return { decl, eqt };
        };
        const hourAngle = (angle: number, decl: number) => {
            const value = (-dsin(angle) - dsin(decl) * dsin(PRAYER_LAT)) / (dcos(decl) * dcos(PRAYER_LAT));
            if (!Number.isFinite(value) || value < -1 || value > 1) return null;
            return darccos(value) / 15;
        };
        const start = sunAt(0);
        let noonUT = 12 - PRAYER_LNG / 15 - start.eqt;
        const solve = (angle: number, direction: number) => {
            let estimate = noonUT + direction * (hourAngle(angle, start.decl) || 0);
            for (let pass = 0; pass < 2; pass += 1) {
                const sun = sunAt(estimate / 24);
                const noon = 12 - PRAYER_LNG / 15 - sun.eqt;
                const span = hourAngle(angle, sun.decl);
                if (span === null) return null;
                noonUT = noon;
                estimate = noon + direction * span;
            }
            return estimate;
        };
        const fajr = solve(19.5, -1);
        const rise = solve(0.833, -1);
        const asrAngle = -darctan2(1, 1 + dtan(Math.abs(PRAYER_LAT - start.decl)));
        const asr = solve(asrAngle, 1);
        const isha = solve(17.5, 1);
        const sunset = solve(0.833, 1);
        if (fajr === null || rise === null || asr === null || isha === null || sunset === null) return null;
        const base = Date.UTC(civil.year, civil.month - 1, civil.day);
        const at = (hours: number) => new Date(base + Math.round(hours * 3600000));
        return {
            fajr: at(fajr),
            sunrise: at(rise),
            dhuhr: at(noonUT + 1 / 60),
            asr: at(asr),
            /* The published Egyptian table adds one minute of ihtiyat to maghrib; match it. */
            maghrib: at(sunset + 1 / 60),
            isha: at(isha),
        };
    } catch (error) {
        return null;
    }
}

const PRAYER_CLOCK = new Intl.DateTimeFormat('en-GB', { timeZone: PRAYER_TZ, hour: '2-digit', minute: '2-digit', hour12: false });
const CAIRO_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: PRAYER_TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

function cairoCivilToday() {
    const parts = CAIRO_DAY.format(new Date()).split('-');
    return { year: Number(parts[0]), month: Number(parts[1]), day: Number(parts[2]) };
}

function usePrayerTimes() {
    const civil = cairoCivilToday();
    const key = `${civil.year}-${civil.month}-${civil.day}`;
    const [tick, setTick] = React.useState(0);
    React.useEffect(() => {
        const timer = window.setInterval(() => setTick((value) => value + 1), 60000);
        return () => window.clearInterval(timer);
    }, []);
    return React.useMemo(() => {
        void tick;
        const times = prayerTimesFor(civil);
        if (!times) return null;
        const label: Record<string, string> = {};
        Object.keys(times).forEach((name) => {
            label[name] = PRAYER_CLOCK.format((times as Record<string, Date>)[name]);
        });
        return { times, label };
    }, [key, tick]);
}

/* ---------- prayers block ---------- */

const PRAYER_SEGMENTS = [
    { key: '', label: 'لسه' },
    { key: 'home', label: 'البيت' },
    { key: 'mosque', label: 'الجامع' },
];

const PRAYER_ROWS: { key: string; name: string; sunnah: { key: string; label: string; prefix: string }[] }[] = [
    { key: 'fajr', name: 'الفجر', sunnah: [{ key: 's-fajr', label: 'ركعتان قبل', prefix: 'السنة: ' }] },
    { key: 'dhuhr', name: 'الظهر', sunnah: [{ key: 's-dhuhr-before', label: 'أربع قبل', prefix: 'السنة: ' }, { key: 's-dhuhr-after', label: 'ركعتان بعد', prefix: '' }] },
    { key: 'asr', name: 'العصر', sunnah: [] },
    { key: 'maghrib', name: 'المغرب', sunnah: [{ key: 's-maghrib', label: 'ركعتان بعد', prefix: 'السنة: ' }] },
    { key: 'isha', name: 'العشاء', sunnah: [{ key: 's-isha', label: 'ركعتان بعد', prefix: 'السنة: ' }] },
];

function PrayersCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const times = usePrayerTimes();
    const today = dayKey(new Date());
    const record = log.find((item) => (item.badge || '').slice(0, 10) === today);
    const read = (key: string) => (record ? String(record[key] ?? '') : '');
    const write = (key: string, value: string) => {
        const target = edits('prayerlog');
        if (!target) return;
        const props: Record<string, unknown> = { badge: today, [key]: value || null };
        if (record) target.update(record.id, props);
        else target.add(props);
    };
    const weekStart = weekStartOf(new Date());
    const nowDate = new Date();
    let todayMosque = 0;
    let weekMosque = 0;
    log.forEach((item) => {
        const day = dayOf(item.badge);
        if (!day) return;
        const count = FARD_KEYS.filter((key) => String(item[key] ?? '') === 'mosque').length;
        if (dayKey(day) === today) todayMosque += count;
        if (day >= weekStart && day <= nowDate) weekMosque += count;
    });
    const now = Date.now();
    const nextKey = PRAYER_ROWS.map((row) => row.key).find((key) => {
        const at = times ? times.times[key] : null;
        return at instanceof Date && at.getTime() > now;
    });
    const done = PRAYER_ROWS.filter((row) => read(row.key)).length;
    return <div className="rm-card rm-prayers">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("مواقيت النهاردة")}</span>
            <span className="rm-card-meta">{t("طنطا · ")}{done}{t(" من 5")}</span>
        </div>
        <div className="rm-prayer-list">
            {PRAYER_ROWS.map((row) => {
                const state = read(row.key);
                const isNext = nextKey === row.key;
                const worth = state === 'home' ? POINTS.home : POINTS.mosque;
                return <div key={row.key} className={isNext ? 'rm-prayer is-next' : 'rm-prayer'}>
                    <div className="rm-prayer-main">
                        <div className="rm-prayer-name">
                            <span className="rm-title">{t(row.name)}</span>
                            {isNext ? <span className="rm-next">{t("الجاية")}</span> : null}
                        </div>
                        <span className="rm-prayer-time">{times ? times.label[row.key] : ''}</span>
                        <span className="rm-prayer-worth">{worth}{t(" نقط")}</span>
                        <div className="rm-seg" role="group" aria-label={t(row.name)}>
                            {PRAYER_SEGMENTS.map((segment) => <button
                                key={segment.key || 'none'}
                                type="button"
                                className={state === segment.key ? `rm-seg-btn is-on is-${segment.key || 'none'}` : 'rm-seg-btn'}
                                aria-pressed={state === segment.key}
                                disabled={!owner}
                                onClick={() => write(row.key, state === segment.key ? '' : segment.key)}
                            >{t(segment.label)}</button>)}
                        </div>
                    </div>
                    {row.sunnah.length ? <div className="rm-sunnah">
                        {row.sunnah.map((sunnah) => <button
                            key={sunnah.key}
                            type="button"
                            className={read(sunnah.key) === '1' ? 'rm-sun is-on' : 'rm-sun'}
                            aria-pressed={read(sunnah.key) === '1'}
                            disabled={!owner}
                            onClick={() => write(sunnah.key, read(sunnah.key) === '1' ? '' : '1')}
                        >{t(sunnah.prefix)}{t(sunnah.label)}<span className="rm-sun-worth">+{POINTS.sunnah}</span></button>)}
                    </div> : null}
                </div>;
            })}
            <div className="rm-prayer rm-witr">
                <div className="rm-prayer-main">
                    <div className="rm-prayer-name">
                        <span className="rm-title">{t("الوتر")}</span>
                        <span className="rm-meta">{t("بعد العشاء")}</span>
                    </div>
                    <span className="rm-prayer-time" />
                    <span className="rm-prayer-worth">{POINTS.witr}{t(" نقط")}</span>
                    <button
                        type="button"
                        className={read('witr') === '1' ? 'rm-sun is-on' : 'rm-sun'}
                        aria-pressed={read('witr') === '1'}
                        disabled={!owner}
                        onClick={() => write('witr', read('witr') === '1' ? '' : '1')}
                    >{read('witr') === '1' ? t("تم") : t("صلّيتها")}</button>
                </div>
            </div>
        </div>
        <div className="rm-prayer-foot">{t("في الجامع: النهاردة ")}{todayMosque}{t(" · الأسبوع ")}{weekMosque}</div>
    </div>;
}

/* ---------- quran wird ---------- */

type QuranAyah = { s: number; a: number; t: string; b?: number };

/* The whole mushaf is 1.5 MB, and the page shows two pages a day. It is a
   separate chunk fetched once the page is idle, so it never delays the page. */
let QURAN_PAGES: QuranAyah[][] = [];
let QURAN_SURAHS: string[] = [];
let WIRD_PAGES = 604;
let KAHF_AYAHS: QuranAyah[] = [];
let quranLoading: Promise<unknown> | null = null;
const quranListeners = new Set<() => void>();

function loadQuran() {
    if (quranLoading) return quranLoading;
    quranLoading = import('./quran.json').then((mod) => {
        const data = ((mod as { default?: unknown }).default || mod) as { pages: QuranAyah[][]; surahs: string[] };
        QURAN_PAGES = data.pages || [];
        QURAN_SURAHS = data.surahs || [];
        WIRD_PAGES = QURAN_PAGES.length || 604;
        KAHF_AYAHS = QURAN_PAGES.flat().filter((ayah) => ayah.s === 18);
        quranListeners.forEach((notify) => notify());
    }).catch(() => {});
    return quranLoading;
}

function useQuranText() {
    const [, bump] = React.useState(0);
    React.useEffect(() => {
        const notify = () => bump((n) => n + 1);
        quranListeners.add(notify);
        /* A timer as well as an idle slot: a backgrounded tab never gets idle
           time, and the Quran text is needed the moment he opens that section. */
        const timer = window.setTimeout(() => { loadQuran(); }, 1200);
        const idle = (window as unknown as { requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
        const handle = idle ? idle(() => { loadQuran(); }, { timeout: 2500 }) : 0;
        return () => {
            quranListeners.delete(notify);
            window.clearTimeout(timer);
            const cancel = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
            if (idle && cancel && handle) cancel(handle);
        };
    }, []);
}
const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function arabicNumber(value: number) {
    return String(value).split('').map((digit) => ARABIC_DIGITS[Number(digit)] ?? digit).join('');
}

function surahName(number: number) {
    return QURAN_SURAHS[number - 1] || '';
}

function WirdPageView({ page }: { page: number }) {
    const t = useTranslator();
    const ayahs = QURAN_PAGES[page - 1] || [];
    const ranges: { s: number; from: number; to: number }[] = [];
    ayahs.forEach((ayah) => {
        const last = ranges[ranges.length - 1];
        if (last && last.s === ayah.s) last.to = ayah.a;
        else ranges.push({ s: ayah.s, from: ayah.a, to: ayah.a });
    });
    let previous = 0;
    return <div className="rm-wird-page">
        <div className="rm-wird-head">
            <span className="rm-wird-num">{t("صفحة ")}{page}</span>
            <span className="rm-card-meta" lang="ar" dir="rtl">{ranges.map((range) => range.from === range.to
                ? `${surahName(range.s)} ${arabicNumber(range.from)}`
                : `${surahName(range.s)} ${arabicNumber(range.from)}–${arabicNumber(range.to)}`).join(' · ')}</span>
        </div>
        <div className="rm-wird-text" lang="ar" dir="rtl" translate="no">
            {ayahs.map((ayah, index) => {
                const start = ayah.s !== previous;
                previous = ayah.s;
                return <React.Fragment key={`${ayah.s}-${ayah.a}-${index}`}>
                    {start ? <span className="rm-wird-surah">سورة {surahName(ayah.s)}</span> : null}
                    {start && ayah.b === 1 ? <span className="rm-wird-basmala">{BASMALA}</span> : null}
                    <span className="rm-wird-ayah">{ayah.t}<span className="rm-wird-mark">{arabicNumber(ayah.a)}</span></span>
                </React.Fragment>;
            })}
        </div>
    </div>;
}

function WirdCard({ wird, log, owner }: { wird: LiveItem[]; log: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const record = wird[0];
    const rawPage = Number(record ? record.page : NaN);
    const rawPer = Number(record ? record.per : NaN);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.min(WIRD_PAGES, Math.round(rawPage)) : 1;
    const per = Number.isFinite(rawPer) && rawPer >= 1 ? Math.min(10, Math.round(rawPer)) : 2;
    const today = dayKey(new Date());
    const doneToday = (record ? String(record.badge ?? '') : '').slice(0, 10) === today;
    const daysLeft = Math.max(0, Math.ceil((WIRD_PAGES - page + 1) / per));
    const [editing, setEditing] = React.useState(false);
    const [draftPage, setDraftPage] = React.useState(String(page));
    const [draftPer, setDraftPer] = React.useState(String(per));
    const save = (props: Record<string, unknown>) => {
        const target = edits('wird');
        if (!target) return;
        if (record) target.update(record.id, props);
        else target.add({ page, per, ...props });
    };
    const finish = () => {
        if (doneToday) return;
        const next = Math.min(WIRD_PAGES, page + per);
        save({ page: next, per, badge: today });
        const target = edits('wirdlog');
        if (!target) return;
        const existing = log.find((item) => (String(item.badge ?? '')).slice(0, 10) === today);
        if (existing) target.update(existing.id, { badge: today, page, per });
        else target.add({ badge: today, page, per });
    };
    const pages: number[] = [];
    for (let index = 0; index < per; index += 1) {
        const value = page + index;
        if (value <= WIRD_PAGES) pages.push(value);
    }
    return <div className="rm-card rm-wird">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("صفحة ${} من ${}", page, WIRD_PAGES)}</span>
            <span className="rm-card-meta">{t("باقي ${} يوم · ${} نقط", daysLeft, POINTS.wird)}</span>
        </div>
        {pages.map((value, index) => <React.Fragment key={value}>
            {index > 0 ? <div className="rm-wird-break">{t("نهاية صفحة ${}", value - 1)}</div> : null}
            <WirdPageView page={value} />
        </React.Fragment>)}
        <div className="rm-actions">
            <button type="button" className={doneToday ? 'rm-save is-done' : 'rm-save'} onClick={finish} disabled={!owner || doneToday}>
                {doneToday ? t("خلصت الورد النهاردة") : t("خلصت الورد")}
            </button>
            <button type="button" className="rm-link" onClick={() => setEditing(!editing)} disabled={!owner}>
                {editing ? t("إلغاء") : t("تعديل الورد")}
            </button>
        </div>
        {editing ? <div className="rm-form">
            <div className="rm-field-row">
                <label className="rm-field">
                    <span className="rm-label">{t("صفحات في اليوم")}</span>
                    <input className="rm-input" inputMode="numeric" value={draftPer} onChange={(event) => setDraftPer(event.target.value)} />
                </label>
                <label className="rm-field">
                    <span className="rm-label">{t("ابدأ من صفحة")}</span>
                    <input className="rm-input" inputMode="numeric" value={draftPage} onChange={(event) => setDraftPage(event.target.value)} />
                </label>
            </div>
            <div className="rm-actions">
                <button
                    type="button"
                    className="rm-save"
                    disabled={!owner}
                    onClick={() => {
                        const nextPer = Math.min(10, Math.max(1, Math.round(Number(draftPer) || 2)));
                        const nextPage = Math.min(WIRD_PAGES, Math.max(1, Math.round(Number(draftPage) || 1)));
                        save({ per: nextPer, page: nextPage });
                        setEditing(false);
                    }}
                >{t("حفظ")}</button>
            </div>
        </div> : null}
    </div>;
}


/* ---------- one line journal ---------- */

function JournalCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const today = dayKey(new Date());
    const record = log.find((item) => String(item.badge ?? '').slice(0, 10) === today);
    const [draft, setDraft] = React.useState('');
    const [status, setStatus] = React.useState('');
    const [open, setOpen] = React.useState(false);
    React.useEffect(() => {
        setDraft(record ? String(record.title ?? '') : '');
    }, [record ? record.id : '', record ? String(record.title ?? '') : '']);
    const past = log
        .filter((item) => isDay(item.badge) && String(item.title ?? '').trim() !== '')
        .sort((a, b) => String(b.badge).localeCompare(String(a.badge)))
        .slice(0, 30);
    const save = () => {
        const text = draft.trim();
        if (!text) {
            setStatus('اكتب حاجة الأول');
            return;
        }
        const target = edits('journal');
        if (!target) {
            setStatus('الحفظ مش متاح هنا');
            return;
        }
        if (record) target.update(record.id, { title: text });
        else target.add({ badge: today, title: text });
        setStatus('اتحفظ');
    };
    return <div className="rm-card rm-journal">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("يوميات النهاردة")}</span>
            <span className="rm-card-meta">{record ? t("متحفظ · تعديله النهاردة بس") : t("اكتب اللي تحبه، كام سطر")}</span>
        </div>
        <textarea
            className="rm-input rm-journal-input"
            value={draft}
            rows={5}
            maxLength={1200}
            placeholder={t("إيه اللي حصل النهاردة؟ إيه اللي اتعلمته، وإيه اللي وقف قدامك")}
            onChange={(event) => { setDraft(event.target.value); setStatus(''); }}
            disabled={!owner}
        />
        <div className="rm-journal-row">
            <button type="button" className="rm-save" onClick={save} disabled={!owner}>{t("احفظ")}</button>
            <span className="rm-card-meta">{t("${} حرف", draft.trim().length)}</span>
        </div>
        {status ? <span className="rm-status">{t(status)}</span> : null}
        {past.length ? <div className="rm-journal-history">
            <button type="button" className="rm-link" onClick={() => setOpen(!open)} disabled={!owner}>
                {open ? t("اقفل السجل") : t("آخر ${} يوم", past.length)}
            </button>
            {open ? <div className="rm-journal-list">
                {past.map((item) => <div key={item.id} className="rm-journal-line">
                    <span className="rm-journal-date">{dayLabel(String(item.badge).slice(0, 10), lang)}</span>
                    <span className="rm-journal-text">{String(item.title ?? '')}</span>
                </div>)}
            </div> : null}
        </div> : null}
    </div>;
}

/* ---------- weekly story image ---------- */

function arabicCount(n: number, one: string, two: string, few: string, many: string): string {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return few;
    return many;
}

function WeekStory({ lessons, gym, sessions, prayerlog, points, owner }: {
    lessons: { item: LiveItem }[];
    gym: LiveItem[];
    sessions: LiveItem[];
    prayerlog: LiveItem[];
    points: Map<string, number>;
    owner: boolean;
}) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const [image, setImage] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');
    const end = new Date();
    const start = shift(end, -6);
    const from = dayKey(start);
    const to = dayKey(end);
    const inside = (key: string) => key >= from && key <= to;
    const lessonsDone = lessons.filter(({ item }) => item.done === true && isDay(item.badge) && inside(String(item.badge).slice(0, 10))).length;
    const activeDays = new Set<string>();
    lessons.forEach(({ item }) => { if (item.done === true && isDay(item.badge) && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    gym.forEach((item) => { if (isDay(item.badge) && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    sessions.forEach((item) => { if (isDay(item.badge) && minutesOf(item.detail) > 0 && inside(String(item.badge).slice(0, 10))) activeDays.add(String(item.badge).slice(0, 10)); });
    prayerlog.forEach((item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return;
        if (FARD_KEYS.some((key) => String(item[key] ?? '') !== '')) activeDays.add(String(item.badge).slice(0, 10));
    });
    let mosque = 0;
    prayerlog.forEach((item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return;
        mosque += FARD_KEYS.filter((key) => String(item[key] ?? '') === 'mosque').length;
    });
    const gymSessions = gym.filter((item) => isDay(item.badge) && inside(String(item.badge).slice(0, 10))).length;
    const minutes = sessions.reduce((sum, item) => {
        if (!isDay(item.badge) || !inside(String(item.badge).slice(0, 10))) return sum;
        return sum + minutesOf(item.detail);
    }, 0);
    let earned = 0;
    points.forEach((value, key) => { if (inside(key)) earned += value; });
    const rows: { value: string; label: string }[] = [
        { value: String(lessonsDone), label: arabicCount(lessonsDone, 'درس إكسل', 'درسان إكسل', 'دروس إكسل', 'درس إكسل') },
        { value: String(activeDays.size), label: arabicCount(activeDays.size, 'يوم نشاط', 'يومان نشاط', 'أيام نشاط', 'يوم نشاط') },
        { value: String(mosque), label: arabicCount(mosque, 'صلاة في الجامع', 'صلاتان في الجامع', 'صلوات في الجامع', 'صلاة في الجامع') },
        { value: String(gymSessions), label: arabicCount(gymSessions, 'جلسة جيم', 'جلستان جيم', 'جلسات جيم', 'جلسة جيم') },
        { value: String(minutes), label: arabicCount(minutes, 'دقيقة مذاكرة', 'دقيقتان مذاكرة', 'دقائق مذاكرة', 'دقيقة مذاكرة') },
        { value: String(earned), label: arabicCount(earned, 'نقطة', 'نقطتان', 'نقاط', 'نقطة') },
    ];
    const range = `${dayLabel(from, lang)} – ${dayLabel(to, lang)}`;
    const draw = async () => {
        setBusy(true);
        setError('');
        try {
            const anyDoc = document as Document & { fonts?: { ready: Promise<unknown> } };
            if (anyDoc.fonts) await anyDoc.fonts.ready;
            const canvas = document.createElement('canvas');
            canvas.width = 1080;
            canvas.height = 1920;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('no canvas');
            const ink = '#1B2124';
            const mint = '#35B98B';
            const mintDeep = '#12805F';
            const paper = '#F3F5F4';
            const slate = '#9FB0B3';
            ctx.fillStyle = ink;
            ctx.fillRect(0, 0, 1080, 1920);
            ctx.direction = 'rtl';
            ctx.textAlign = 'right';
            const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
                ctx.beginPath();
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.quadraticCurveTo(x + w, y, x + w, y + r);
                ctx.lineTo(x + w, y + h - r);
                ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
                ctx.lineTo(x + r, y + h);
                ctx.quadraticCurveTo(x, y + h, x, y + h - r);
                ctx.lineTo(x, y + r);
                ctx.quadraticCurveTo(x, y, x + r, y);
                ctx.closePath();
            };
            roundRect(96, 120, 140, 140, 36);
            ctx.fillStyle = mint;
            ctx.fill();
            ctx.fillStyle = ink;
            ctx.font = '600 62px "Plex Mono", "Plex Sans", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('RM', 166, 216);
            ctx.textAlign = 'right';
            ctx.fillStyle = paper;
            ctx.font = '500 46px "Plex Figures", "Plex Arabic", sans-serif';
            ctx.fillText(range, 984, 190);
            ctx.fillStyle = slate;
            ctx.font = '400 34px "Plex Figures", "Plex Arabic", sans-serif';
            ctx.fillText(t("آخر سبعة أيام"), 984, 244);
            ctx.strokeStyle = 'rgba(217,229,225,0.18)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(96, 330);
            ctx.lineTo(984, 330);
            ctx.stroke();
            const columns = [984, 552];
            const rowTops = [470, 800, 1130];
            rows.forEach((row, index) => {
                const x = columns[index % 2];
                const y = rowTops[Math.floor(index / 2)];
                ctx.textAlign = 'right';
                ctx.fillStyle = index % 3 === 0 ? mint : mintDeep === mintDeep ? mint : mint;
                ctx.fillStyle = mint;
                ctx.font = '500 150px "Plex Mono", "Plex Sans", monospace';
                ctx.fillText(row.value, x, y + 130);
                ctx.fillStyle = paper;
                ctx.font = '500 38px "Plex Figures", "Plex Arabic", sans-serif';
                ctx.fillText(t(row.label), x, y + 196);
            });
            ctx.strokeStyle = 'rgba(217,229,225,0.18)';
            ctx.beginPath();
            ctx.moveTo(96, 1560);
            ctx.lineTo(984, 1560);
            ctx.stroke();
            ctx.textAlign = 'right';
            ctx.fillStyle = paper;
            const signature = 'RABEA MAHMOUD';
            ctx.font = '500 52px "Plex Mono", "Plex Sans", monospace';
            if ('letterSpacing' in ctx) {
                (ctx as unknown as { letterSpacing: string }).letterSpacing = '9px';
                ctx.fillText(signature, 990, 1686);
                (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';
            } else {
                ctx.font = '500 38px "Plex Mono", "Plex Sans", monospace';
                ctx.fillText('R A B E A   M A H M O U D', 984, 1686);
            }
            setImage(canvas.toDataURL('image/png'));
        } catch (err) {
            setError('مقدرتش أعمل الصورة على المتصفح ده');
        } finally {
            setBusy(false);
        }
    };
    return <div className="rm-card rm-story">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("صورة الأسبوع")}</span>
            <span className="rm-card-meta">{range}</span>
        </div>
        <p className="rm-story-note">{t("الأرقام من سجلك لآخر سبعة أيام، والصورة بتتعمل على تليفونك مش على سيرفر.")}</p>
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={draw} disabled={busy}>
                {busy ? t("بستعد...") : image ? t("اعملها تاني") : t("اعمل الصورة")}
            </button>
            {image ? <a className="rm-download" href={image} download={`rm-week-${to}.png`}>{t("نزّل الصورة")}</a> : null}
        </div>
        {error ? <span className="rm-status">{t(error)}</span> : null}
        {image ? <div className="rm-story-preview"><img src={image} alt={t("صورة الأسبوع")} /></div> : null}
    </div>;
}


/* ---------- friday: surat al-kahf ---------- */


function KahfText() {
    const t = useTranslator();
    let previous = 0;
    return <div className="rm-wird-text rm-kahf-text" lang="ar" dir="rtl" translate="no">
        {KAHF_AYAHS.map((ayah, index) => {
            const start = ayah.s !== previous;
            previous = ayah.s;
            return <React.Fragment key={`${ayah.a}-${index}`}>
                {start ? <span className="rm-wird-surah">سورة {surahName(ayah.s)}</span> : null}
                {start && ayah.b === 1 ? <span className="rm-wird-basmala">{BASMALA}</span> : null}
                <span className="rm-wird-ayah">{ayah.t}<span className="rm-wird-mark">{arabicNumber(ayah.a)}</span></span>
            </React.Fragment>;
        })}
    </div>;
}

function KahfCard({ log, owner }: { log: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const today = dayKey(new Date());
    const read = log.some((item) => String(item.badge ?? '').slice(0, 10) === today);
    const [open, setOpen] = React.useState(false);
    const mark = () => {
        const target = edits('kahf');
        if (!target || read) return;
        target.add({ badge: today });
    };
    if (read) {
        return <div className="rm-card rm-kahf is-read">
            <div className="rm-card-head">
                <span className="rm-card-title">{t("سورة الكهف")}</span>
                <span className="rm-card-meta">{t("قرأتها · ${} نقط", POINTS.kahf)}</span>
            </div>
        </div>;
    }
    return <div className="rm-card rm-kahf">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("سورة الكهف")}</span>
            <span className="rm-card-meta">{t("${} نقط · الجمعة", POINTS.kahf)}</span>
        </div>
        <div className="rm-actions">
            <button type="button" className="rm-save" onClick={mark} disabled={!owner}>{t("قرأتها")}</button>
            <button type="button" className="rm-link" onClick={() => setOpen(!open)}>
                {open ? t("اقفل السورة") : t("اقرأ السورة")}
            </button>
        </div>
        {open ? <KahfText /> : null}
    </div>;
}


/* ---------- azkar and the weekly family call ---------- */

function FamilyCard({ familylog, owner }: { familylog: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const today = dayKey(new Date());
    const weekStart = weekStartOf(new Date());
    const familyDone = familylog.some((item) => {
        const day = dayOf(item.badge);
        return !!day && day >= weekStart && day <= new Date();
    });
    const callFamily = () => {
        const target = edits('familylog');
        if (!target || familyDone) return;
        target.add({ badge: today, title: 'اتصل بأهلك' });
    };
    return <div className="rm-card rm-azkar">
        <div className="rm-list">
            {new Date().getDay() === 5 ? <div className={familyDone ? 'rm-row is-done' : 'rm-row'}>
                <button
                    type="button"
                    className={familyDone ? 'rm-chip is-done' : 'rm-chip'}
                    aria-pressed={familyDone}
                    disabled={!owner || familyDone}
                    onClick={callFamily}
                >{familyDone ? t("تم") : t("خلصت")}</button>
                <div className="rm-row-body">
                    <span className="rm-title">{t("اتصل بأهلك")}</span>
                    <span className="rm-meta">{t("مرة في الأسبوع · الجمعة · ${} نقط", POINTS.family)}</span>
                </div>
            </div> : null}
        </div>
    </div>;
}

/* ---------- course queue ---------- */

const QUEUE_TRACKS = [
    { key: 'excel', name: 'إكسل' },
    { key: 'english', name: 'إنجليزي' },
    { key: 'gym', name: 'جيم' },
];

function QueueCard({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [track, setTrack] = React.useState('excel');
    const [draft, setDraft] = React.useState('');
    const list = React.useMemo(() => {
        return items
            .filter((item) => String(item.detail ?? '') === track)
            .map((item) => ({ item, order: Number(item.order) }))
            .sort((a, b) => (Number.isFinite(a.order) ? a.order : 0) - (Number.isFinite(b.order) ? b.order : 0));
    }, [items, track]);
    const add = () => {
        const text = draft.trim();
        if (!text) return;
        const target = edits('queue');
        if (!target) return;
        const nextOrder = list.length ? Math.max(...list.map((entry) => (Number.isFinite(entry.order) ? entry.order : 0))) + 1 : 1;
        target.add({ title: text, detail: track, order: nextOrder });
        setDraft('');
    };
    const move = (index: number, direction: number) => {
        const target = edits('queue');
        if (!target) return;
        const other = list[index + direction];
        const current = list[index];
        if (!other || !current) return;
        const a = Number.isFinite(current.order) ? current.order : index + 1;
        const b = Number.isFinite(other.order) ? other.order : index + direction + 1;
        target.update(current.item.id, { order: b });
        target.update(other.item.id, { order: a });
    };
    const toggle = (entry: { item: LiveItem; order: number }) => {
        const target = edits('queue');
        if (!target) return;
        const done = entry.item.done === true;
        target.update(entry.item.id, { done: !done, badge: done ? null : dayKey(new Date()) });
    };
    const remove = (id: string) => {
        const target = edits('queue');
        if (target) target.remove(id);
    };
    return <div className="rm-card rm-queue">
        <div className="rm-track-chips">
            {QUEUE_TRACKS.map((row) => <button
                key={row.key}
                type="button"
                className={track === row.key ? 'rm-track-chip is-on' : 'rm-track-chip'}
                onClick={() => setTrack(row.key)}
            >{t(row.name)}</button>)}
        </div>
        {list.length ? <div className="rm-list">
            {list.map((entry, index) => {
                const done = entry.item.done === true;
                return <div key={entry.item.id} className={done ? 'rm-row is-done rm-queue-row' : 'rm-row rm-queue-row'}>
                    <div className="rm-queue-actions">
                        <button type="button" className="rm-mini" onClick={() => move(index, -1)} disabled={!owner || index === 0} aria-label={t("فوق")}>↑</button>
                        <button type="button" className="rm-mini" onClick={() => move(index, 1)} disabled={!owner || index === list.length - 1} aria-label={t("تحت")}>↓</button>
                    </div>
                    <button type="button" className={done ? 'rm-chip is-done' : 'rm-chip'} aria-pressed={done} disabled={!owner} onClick={() => toggle(entry)}>{done ? t("تم") : t("خلصت")}</button>
                    <div className="rm-row-body">
                        <span className="rm-title">{entry.item.title || ''}</span>
                    </div>
                    <button type="button" className="rm-mini rm-mini-del" onClick={() => remove(entry.item.id)} disabled={!owner} aria-label={t("امسح")}>×</button>
                </div>;
            })}
        </div> : <p className="rm-story-note">{t("مفيش حاجة في الطابور هنا. ضيف اللي بعده.")}</p>}
        <div className="rm-add-row">
            <input
                className="rm-input"
                value={draft}
                placeholder={t("اللي بعده في المسار ده")}
                onChange={(event) => setDraft(event.target.value)}
            />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف")}</button>
        </div>
    </div>;
}


/* ---------- weekly exam ---------- */

function WeeklyExam({ quiz, lessons, exam, owner }: { quiz: LiveItem[]; lessons: LiveItem[]; exam: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const weekKey = dayKey(weekStartOf(new Date()));
    const [picks, setPicks] = React.useState<Record<string, number>>({});
    const [submitted, setSubmitted] = React.useState(false);
    const weekAgo = shift(new Date(), -6);
    const recent = React.useMemo(() => {
        const ids = new Set(lessons
            .filter((item) => item.done === true && !!dayOf(item.badge))
            .filter((item) => {
                const day = dayOf(item.badge);
                return !!day && day >= weekAgo && day <= new Date();
            })
            .map((item) => item.id));
        return quiz.filter((item) => ids.has(String(item.detail || '')));
    }, [quiz, lessons, weekAgo.getTime()]);
    const lessonCount = React.useMemo(() => new Set(recent.map((item) => String(item.detail))).size, [recent]);
    const questions = React.useMemo(() => {
        const score = (item: LiveItem) => {
            const text = `${item.id}${weekKey}`;
            let hash = 0;
            for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 1000003;
            return hash;
        };
        return [...recent].sort((a, b) => score(a) - score(b)).slice(0, 10);
    }, [recent, weekKey]);
    const record = exam.find((item) => String(item.title || '') === weekKey);
    const score = record ? firstNumber(record.detail) : 0;
    const total = record ? firstNumber(record.note) : 0;

    const submit = () => {
        const target = edits('exam');
        if (!target) return;
        const right = questions.filter((question) => picks[question.id] === question.answer).length;
        const props = { title: weekKey, detail: String(right), note: String(questions.length), badge: dayKey(new Date()) };
        if (record) target.update(record.id, props);
        else target.add(props);
        setSubmitted(true);
    };

    if (lessonCount < 4) {
        return <div className="rm-card">
            <p className="rm-story-note">{t("الامتحان محتاج ٤ دروس عليها أسئلة من اللي خلصتهم في آخر أسبوع. عندك ${}، والأسئلة لسه بتتكتب لبقية الدروس.", lessonCount)}</p>
        </div>;
    }
    return <div className="rm-card rm-exam">
        <div className="rm-card-head">
            <span className="rm-card-title">{record ? t("نتيجتك: ${} من ${}", score, total) : t("امتحان الأسبوع · ${} سؤال", questions.length)}</span>
            <span className="rm-card-meta">{t("${} نقطة لو عديت", POINTS.exam)}</span>
        </div>
        {record && !submitted ? <p className="rm-story-note">{score >= Math.ceil(total * 0.7) ? t("عدّيت الأسبوع ده.") : t("لسه محتاج ٧ صح من ١٠. جرّب تاني.")}</p> : null}
        {!record || submitted ? <div className="rm-exam-body">
            {questions.map((question, index) => {
                const opts = Array.isArray(question.opts) ? question.opts : [];
                return <div key={question.id} className="rm-quiz-q">
                    <span className="rm-quiz-text">{`${index + 1}. ${question.title || ''}`}</span>
                    <div className="rm-opts">
                        {opts.map((opt, optIndex) => {
                            const chosen = picks[question.id] === optIndex;
                            return <button
                                key={optIndex}
                                type="button"
                                className={chosen ? 'rm-opt is-right' : 'rm-opt'}
                                disabled={!owner}
                                onClick={() => setPicks({ ...picks, [question.id]: optIndex })}
                            >{opt}</button>;
                        })}
                    </div>
                </div>;
            })}
            <div className="rm-actions">
                <button type="button" className="rm-save" onClick={submit} disabled={!owner || Object.keys(picks).length < questions.length}>{t("سلّم الامتحان")}</button>
                <span className="rm-card-meta">{t("${} من ${}", Object.keys(picks).length, questions.length)}</span>
            </div>
        </div> : null}
    </div>;
}

/* ---------- pages ---------- */

function SubHead({ title, meta }: { title: string; meta?: string }) {
    return <div className="rm-subhead">
        <span className="rm-subhead-title">{title}</span>
        {meta ? <span className="rm-subhead-meta">{meta}</span> : null}
    </div>;
}

const SECTIONS = [
    { to: '/religion', label: 'أذكاري', labelAr: 'أذكاري' },
    { to: '/study', label: 'Study', labelAr: 'المذاكرة' },
    { to: '/gym', label: 'Gym', labelAr: 'الجيم' }
];

/* The hero at the top of النهاردة: a glossy black robot with a chrome helmet,
   hovering above a mint light. It is drawn here in SVG rather than pulled from
   a 3D scene: the Spline scene from the reference is 1.3 MB plus a 2.4 MB
   runtime that needs its whole wasm build served beside it, which would cost a
   phone more than the whole rest of this page. The rig leans toward the
   pointer, floats while it rests, and drops in once when the page opens. */
/* Home keeps the live 3D scene. Section pages fetch only their own still pose. */
const ROBOT_POSES: Record<string, string> = {
    '/today': 'today',
    '/app': 'today',
    '/tracks': 'tracks',
    '/study': 'study',
    '/study/marketing': 'study',
    '/study/university': 'university',
    '/study/data-analysis': 'data',
    '/study/programming': 'code',
    '/english': 'study',
    '/time': 'study',
    '/gym': 'gym',
    '/religion': 'religion',
    '/points': 'points'
};

function HeroRobot({ full = false, pose }: { full?: boolean; pose?: string } = {}) {
    const t = useTranslator();
    const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
    const [is3d, setIs3d] = React.useState(false);

    /* The real scene: the Spline runtime and the scene file are served from this
       same site, so nothing is imported from another origin. It loads after the
       page is idle, so nothing waits on it. There is no drawn stand-in any more:
       the panel holds the greeting and the scene fades in over it. */
    React.useEffect(() => {
        if (typeof window === 'undefined' || !full) return;
        let alive = true;
        const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || './';
        const start = () => {
            const runtimeUrl = new URL(base + 'spline/runtime.standalone.webgl.js', window.location.href).href;
            const sceneUrl = new URL(base + 'spline/scene.splinecode', window.location.href).href;
            import(/* @vite-ignore */ runtimeUrl)
                .then(async (mod: { Application: new (canvas: HTMLCanvasElement) => { load: (url: string) => Promise<unknown> } }) => {
                    const canvas = canvasRef.current;
                    if (!alive || !canvas) return;
                    const app = new mod.Application(canvas);
                    await app.load(sceneUrl);
                    if (!alive) return;
                    window.dispatchEvent(new Event('resize'));
                    setIs3d(true);
                })
                .catch(() => {
                    /* anything unexpected leaves the drawn robot in place */
                });
        };
        const idle = (window as unknown as { requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
        const handle = idle ? idle(start, { timeout: 2500 }) : window.setTimeout(start, 900);
        return () => {
            alive = false;
            const cancel = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
            if (idle && cancel) cancel(handle);
            else window.clearTimeout(handle);
        };
    }, [full]);


    if (pose) {
        return <section className="rm-hero rm-hero-pose" aria-label={t("أهلاً")}>
            <img className="rm-hero-pose-img" src={ROBOT_ART[pose] || ROBOT_ART.study} alt="" width={2240} height={1077} />
        </section>;
    }

    return <section className={(is3d ? "rm-hero is-3d" : "rm-hero") + (full ? " rm-hero-full" : "")} aria-label={t("أهلاً")}>
        {full ? <p className="rm-hero-hi" dir="ltr">Hi Rabe3</p> : null}
        <div className="rm-hero-stage">
            <div className="rm-hero-3d" aria-hidden="true">
                <canvas className="rm-hero-canvas" ref={canvasRef} />
            </div>
        </div>
    </section>;
}

/* One sticky bar for the whole site: the chips he needs on the left, the way
   home on the other side. The chips scroll sideways inside it, so a narrow
   phone never squeezes them or pushes the home control out of reach. */
const ThemeContext = React.createContext({ dark: false, toggle: () => {} });
const THEME_KEY = 'rm-theme';
const THEME_CSS = `
.rm-display-control { flex: none; display: grid; place-items: center; width: 40px; min-height: 40px; padding: 0; border: 1px solid var(--rm-mist); border-radius: 999px; background: var(--rm-card); color: var(--rm-ink); cursor: pointer; }
.rm-hero-hi { white-space: nowrap; }
.rm-display-control:hover { background: var(--rm-paper); }
.rm-display-control:focus-visible { outline: 2px solid var(--rm-mint-deep); outline-offset: 2px; }
:root[data-rm-theme="dark"] { color-scheme: dark; --rm-ink: #EFF5F3; --rm-slate: #AABFBA; --rm-mint: #68DABB; --rm-mint-deep: #7CE5C6; --rm-mist: #3C544E; --rm-paper: #202D2A; --rm-card: #131D1B; --rm-on-mint: #14221D; }
[data-rm-theme="dark"] :is(.rm-chip.is-done,.rm-timer-btn.is-running,.rm-next,.rm-seg-btn.is-on.is-home,.rm-seg-btn.is-on.is-mosque) { color: var(--rm-on-mint); }
[data-rm-theme="dark"] .rm-heat-cell { background: var(--rm-paper); }
[data-rm-theme="dark"] .rm-figure { --hairline-plate: var(--rm-card); --hairline-hi: var(--rm-ink); --hairline-edge: var(--rm-slate); --hairline-mid: var(--rm-slate); --hairline-lo: var(--rm-mist); }
[data-rm-theme="dark"] .rm-chart { --charts-label-color: var(--rm-ink); --charts-muted-color: var(--rm-slate); --charts-axis-line-color: var(--rm-mist); --charts-tooltip-bg: var(--rm-paper); --charts-tooltip-value: var(--rm-ink); }
`;

function StickyBar({ children, label }: { children: React.ReactNode; label: string }) {
    const t = useTranslator();
    const { dark, toggle } = React.useContext(ThemeContext);
    const { language, toggleLanguage } = React.useContext(LanguageContext);
    return <div className="rm-sticky-bar" dir="ltr">
        <nav className="rm-sticky-chips" aria-label={t(label)}>{children}</nav>
        <button type="button" className="rm-display-control rm-theme-toggle" aria-label={t("الوضع الداكن")} aria-pressed={dark} title={dark ? t("الوضع الفاتح") : t("الوضع الداكن")} onClick={toggle}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/></> : <path d="M20.8 15A8.8 8.8 0 0 1 9 3.2 8.8 8.8 0 1 0 20.8 15Z"/>}
            </svg>
        </button>
        <button type="button" className="rm-display-control rm-language-toggle" onClick={toggleLanguage} aria-label={language === 'ar' ? 'Switch to English' : 'التبديل للعربية'} title={language === 'ar' ? 'English' : 'العربية'} lang={language === 'ar' ? 'en' : 'ar'}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>
            </svg>
        </button>
        <NavLink to="/" end className="rm-home-chip" dir={language === 'ar' ? 'rtl' : 'ltr'}>{t("الرئيسية")}</NavLink>
    </div>;
}

/* The landing page: the greeting and the robot, then one card per section, so
   everything he keeps is one tap from the root. */
const HOME_CARDS = [
    { to: '/today', label: 'النهاردة', note: 'نقط اليوم، يومياتك، وسلسلتك' },
    { to: '/tracks', label: 'مساراتي', note: 'إكسل وإنجليزي وجيم، وهدف الشهر' },
    { to: '/study', label: 'Study', note: 'Marketing و University و Data Analysis و Programming و English' },
    { to: '/points', label: 'نقطي', note: 'إجمالي النقط، وأيام ورا بعض' },
    { to: '/religion', label: 'أذكاري', note: 'الفروض والسنن، الأذكار، وورد القرآن' },
    { to: '/gym', label: 'Gym', note: 'تمرين النهاردة وسجل التمارين' }
];

function HomePage({ streak }: { streak: { current: number; longest: number; activeToday: boolean } }) {
    const t = useTranslator();
    return <>
        <Header title={t("الرئيسية")} fact={t("${} أقسام", HOME_CARDS.length)} intro={t("كل حاجة في مكان واحد. دوس على القسم اللي عايزه.")} />
        <StreakCard {...streak} />
        <div className="rm-home-grid">
            {HOME_CARDS.map((card) => <NavLink key={card.to} to={card.to} className="rm-home-card">
                <span className="rm-home-card-title">{t(card.label)}</span>
                <span className="rm-home-card-note">{t(card.note)}</span>
            </NavLink>)}
        </div>
    </>;
}

/* The Study hub: one card per area, so every study place is reachable from
   here. English sits with them, not in the top sections row. */
const STUDY_CARDS = [
    { to: '/study/marketing', label: 'Marketing', note: 'كورسات وشغل التسويق، خطوة خطوة.' },
    { to: '/study/university', label: 'University', note: 'موادك ومحاضراتك وتسكات الجامعة.' },
    { to: '/study/data-analysis', label: 'Data Analysis', note: 'Excel 67 حلقة، وكويز على كل جزء.' },
    { to: '/study/programming', label: 'Programming', note: 'الكورسات والتمارين، وكورس JavaScript كامل.' },
    { to: '/english', label: 'English', note: '5 جمل + فويس نوت كل يوم.' }
];

function StudyPage() {
    const t = useTranslator();
    return <>
        <Header title="Study" fact={t("${} أقسام", STUDY_CARDS.length)} intro={t("كل قسم في كارت. دوس على اللي عايزه.")} />
        <div className="rm-home-grid">
            {STUDY_CARDS.map((card) => <NavLink key={card.to} to={card.to} className="rm-home-card">
                <span className="rm-home-card-title">{t(card.label)}</span>
                <span className="rm-home-card-note">{t(card.note)}</span>
            </NavLink>)}
        </div>
    </>;
}

function SectionNav({ sticky = false }: { sticky?: boolean } = {}) {
    const t = useTranslator();
    const { language } = React.useContext(LanguageContext);
    const langDir = language === 'ar' ? 'rtl' : 'ltr';
    if (sticky) {
        return <StickyBar label={t("أقسام الموقع")}>
            <NavLink to="/time" dir={langDir}>Study Time</NavLink>
            {SECTIONS.map((section) => <NavLink key={section.to} to={section.to} dir={langDir}>{section.label}</NavLink>)}
        </StickyBar>;
    }
    return <div className="rm-navs">
        <nav className="rm-jump rm-jump-top" aria-label="Study Time">
            <NavLink to="/time">Study Time</NavLink>
        </nav>
        <nav className="rm-jump" aria-label={t("أقسام النهاردة")}>
            {SECTIONS.map((section) => <NavLink key={section.to} to={section.to}>{t(section.label)}</NavLink>)}
        </nav>
    </div>;
}

function TodayPage({ today, streak, owner, total, gym, sessions, cells, prayerlog, journal, allLessons, points, perDay, excel, english, studytime, queue, planLessons }: {
    today: LiveItem[];
    streak: { current: number; longest: number; activeToday: boolean };
    owner: boolean;
    total: number;
    gym: LiveItem[];
    sessions: LiveItem[];
    cells: { key: string; level: number; future: boolean }[];
    prayerlog: LiveItem[];
    journal: LiveItem[];
    allLessons: { item: LiveItem }[];
    points: { earned: number; possible: number; total: number };
    perDay: Map<string, number>;
    excel: { done: number; total: number; nextNumber: number; nextTitle: string };
    english: LiveItem[];
    studytime: LiveItem[];
    queue: LiveItem[];
    planLessons: { item: LiveItem }[];
}) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const earned = today.filter((item) => item.done === true).reduce((sum, item) => sum + firstNumber(item.detail), 0);
    const possible = today.reduce((sum, item) => sum + firstNumber(item.detail), 0);
    const countedEarned = useCountUp(earned);
    return <>
        <Header title={<span className="rm-title-with-mark"><LoopMark className="rm-fig-spot" /><span>{t("النهاردة")}</span></span>} fact={(lang === 'en' ? EN_TODAY_LABEL : TODAY_LABEL).format(new Date())} intro={t("نقط النهاردة، يومياتك، وسلسلتك. كل قسم من فوق في صفحته.")} />
        <PointsStrip earned={points.earned} possible={points.possible} />
        <AssistantCard excel={excel} english={english} gym={gym} studytime={studytime} queue={queue} streak={streak} points={points} planLessons={planLessons} />
        <JournalCard log={journal} owner={owner} />
        <StreakCard {...streak} />
        <Heatmap cells={cells} />
        <WeekStory lessons={allLessons} gym={gym} sessions={sessions} prayerlog={prayerlog} points={perDay} owner={owner} />
        {today.length ? <Group label={t("${} من ${} نقطة", countedEarned, possible)} heading={t("مهام اليوم")}>
            <div className="rm-list rm-anim">
                {today.map((item) => <DoneRow key={item.id} collection="today" item={item} owner={owner} />)}
            </div>
        </Group> : null}
        <Caption>{t("الإجمالي: ")}{total}{t(" نقطة، محسوب من اللي علّمته. النقط بتزيد لما تعلّم وبتنقص لو شلت العلامة.")}</Caption>
    </>;
}

/* ---------- morning and evening adhkar ---------- */

type Dhikr = { id: string; text: string; count: number };
const ADHKAR = ADHKAR_DATA as { morning: Dhikr[]; evening: Dhikr[] };

function AdhkarCard({ items, log, owner, slot, slotKey, title, window }: { items: LiveItem[]; log: LiveItem[]; owner: boolean; slot: 'morning' | 'evening'; slotKey: string; title: string; window: string }) {
    const t = useTranslator();
    const [shown, setShown] = React.useState(false);
    const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
    const [optimistic, setOptimistic] = React.useState<Record<string, number>>({});
    const ids = React.useRef<Record<string, string>>({});
    const pending = React.useRef<Record<string, number>>({});
    const timers = React.useRef<Record<string, number>>({});
    const today = dayKey(new Date());

    const stored = React.useMemo(() => {
        const map: Record<string, number> = {};
        items.forEach((item) => {
            if ((item.badge || '').slice(0, 10) !== today) return;
            const key = item.title || '';
            map[key] = firstNumber(item.detail);
            ids.current[key] = item.id;
        });
        return map;
    }, [items, today]);

    const countOf = (key: string) => (optimistic[key] !== undefined ? optimistic[key] : (stored[key] || 0));

    const write = (key: string, value: number) => {
        const target = edits('adhkar');
        if (!target) return;
        const id = ids.current[key];
        if (id) target.update(id, { detail: String(value), badge: today });
        else {
            const created = target.add({ title: key, badge: today, detail: String(value) });
            if (created) ids.current[key] = created;
        }
    };

    const flush = (key: string) => {
        const value = pending.current[key];
        if (value === undefined) return;
        delete pending.current[key];
        write(key, value);
    };

    React.useEffect(() => () => {
        Object.keys(pending.current).forEach((key) => {
            const value = pending.current[key];
            if (value === undefined) return;
            write(key, value);
        });
    }, []);

    const list = ADHKAR[slot];
    const doneCount = list.filter((dhikr) => countOf(`${slot}:${dhikr.id}`) >= dhikr.count).length;

    const logRecord = log.find((item) => String(item.badge ?? '').slice(0, 10) === today);
    const azkarDone = logRecord ? String(logRecord[slotKey] ?? '') === '1' : false;
    const toggleAzkar = () => {
        const target = edits('prayerlog');
        if (!target) return;
        const props: Record<string, unknown> = { badge: today, [slotKey]: azkarDone ? null : '1' };
        if (logRecord) target.update(logRecord.id, props);
        else target.add(props);
    };
    const doneFooter = <div className="rm-dh-done">
        <button
            type="button"
            className={azkarDone ? 'rm-chip is-done' : 'rm-chip'}
            aria-pressed={azkarDone}
            disabled={!owner}
            onClick={toggleAzkar}
        >{azkarDone ? t("تم") : t("خلصت")}</button>
        <span className="rm-dh-points">{t("${} نقط", POINTS.azkar)}</span>
    </div>;

    const tap = (dhikr: Dhikr) => {
        if (!owner) return;
        const key = `${slot}:${dhikr.id}`;
        const next = Math.min(dhikr.count, countOf(key) + 1);
        setOptimistic((prev) => ({ ...prev, [key]: next }));
        pending.current[key] = next;
        if (timers.current[key]) window.clearTimeout(timers.current[key]);
        timers.current[key] = window.setTimeout(() => flush(key), 700);
    };

    const reset = (dhikr: Dhikr) => {
        const key = `${slot}:${dhikr.id}`;
        setOptimistic((prev) => ({ ...prev, [key]: 0 }));
        pending.current[key] = 0;
        if (timers.current[key]) window.clearTimeout(timers.current[key]);
        flush(key);
    };

    if (!shown) {
        return <div className="rm-card">
            <div className="rm-card-head">
                <span className="rm-card-title">{title}</span>
                <span className="rm-card-meta">{t("${} من ${}", doneCount, list.length)}</span>
            </div>
            <p className="rm-dh-window">{window}</p>
            <div className="rm-add-row">
                <button type="button" className="rm-add" onClick={() => setShown(true)}>{t("افتح الأذكار")}</button>
            </div>
            {doneFooter}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{title}</span>
            <span className="rm-card-meta">{t("${} من ${}", doneCount, list.length)}</span>
        </div>
        <p className="rm-dh-window">{window}</p>
        <div className="rm-dhikr-list">
            {list.map((dhikr) => {
                const key = `${slot}:${dhikr.id}`;
                const count = countOf(key);
                const done = count >= dhikr.count;
                const long = dhikr.text.length > 230;
                const isOpen = expanded[key] === true;
                return <div className={done ? 'rm-dhikr is-done' : 'rm-dhikr'} key={key}>
                    <p lang="ar" dir="rtl" translate="no" className={long && !isOpen ? 'rm-dhikr-text is-clamped' : 'rm-dhikr-text'}>{dhikr.text}</p>
                    {long ? <button type="button" className="rm-dhikr-more" onClick={() => setExpanded((prev) => ({ ...prev, [key]: !isOpen }))}>
                        {isOpen ? t("اقفل") : t("اقرأ الباقي")}
                    </button> : null}
                    <div className="rm-dhikr-foot">
                        <button type="button" className={done ? 'rm-dhikr-btn is-done' : 'rm-dhikr-btn'} onClick={() => tap(dhikr)} disabled={!owner}>
                            {done ? t("تم") : dhikr.count > 1 ? t("${} من ${}", count, dhikr.count) : t("قلتها")}
                        </button>
                        {count > 0 && owner ? <button type="button" className="rm-del" onClick={() => reset(dhikr)} aria-label={t("ابدأ من الأول")}>↺</button> : null}
                    </div>
                </div>;
            })}
        </div>
        <div className="rm-add-row">
            <button type="button" className="rm-add" onClick={() => setShown(false)}>{t("اقفل الأذكار")}</button>
        </div>
        {doneFooter}
    </div>;
}

function ReligionPage({ owner, prayerlog, familylog, wird, wirdlog, kahflog, adhkar }: {
    owner: boolean;
    prayerlog: LiveItem[];
    familylog: LiveItem[];
    wird: LiveItem[];
    wirdlog: LiveItem[];
    kahflog: LiveItem[];
    adhkar: LiveItem[];
}) {
    const t = useTranslator();
    const per = Math.min(10, Math.max(1, Math.round(Number(wird[0] ? wird[0].per : NaN) || 2)));
    const friday = new Date().getDay() === 5;
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="moon-stars" color="#2F8C77" className="rm-fig-spot" /><span>{t("أذكاري")}</span></span>} fact={t("5 فروض + السنن · الأذكار · الورد")} intro={t("الفروض والسنن، الأذكار، وورد القرآن.")} />
        <SubHead title={t("الصلوات")} meta={t("5 فروض + السنن")} />
        <PrayersCard log={prayerlog} owner={owner} />
        <SubHead title={t("الأذكار")} meta={t("${} نقط لكل واحد", POINTS.azkar)} />
        <AdhkarCard items={adhkar} log={prayerlog} owner={owner} slot="morning" slotKey="azkar-am" title={t("أذكار الصباح")} window={t("من بعد الفجر لحد طلوع الشمس")} />
        <AdhkarCard items={adhkar} log={prayerlog} owner={owner} slot="evening" slotKey="azkar-pm" title={t("أذكار المساء")} window={t("من بعد العصر لحد غروب الشمس")} />
        {friday ? <FamilyCard familylog={familylog} owner={owner} /> : null}
        <SubHead title={t("ورد القرآن")} meta={t("${} صفحة في اليوم", per)} />
        <WirdCard wird={wird} log={wirdlog} owner={owner} />
        {friday ? <>
            <SubHead title={t("سورة الكهف")} meta={t("الجمعة")} />
            <KahfCard log={kahflog} owner={owner} />
        </> : null}
    </>;
}

const STUDY_VIEWS = [
    { to: '/study/marketing', label: 'Marketing', labelAr: 'التسويق', end: true },
    { to: '/study/university', label: 'University', labelAr: 'الجامعة', end: false },
    { to: '/study/data-analysis', label: 'Data Analysis', labelAr: 'تحليل البيانات', end: false },
    { to: '/study/programming', label: 'Programming', labelAr: 'البرمجة', end: false }
];

/* مساراتي is gone and its five places moved to /study/data-analysis. Anyone
   still holding the old link lands there instead of on a blank page. */
function RedirectTo({ to }: { to: string }) {
    React.useEffect(() => {
        window.location.hash = to;
        window.scrollTo({ top: 0, behavior: 'auto' });
    }, [to]);
    return null;
}

function StudyNav({ sticky = false }: { sticky?: boolean } = {}) {
    const t = useTranslator();
    const { language } = React.useContext(LanguageContext);
    const langDir = language === 'ar' ? 'rtl' : 'ltr';
    if (sticky) {
        return <StickyBar label={t("أقسام المذاكرة")}>
            {STUDY_VIEWS.map((view) => <NavLink key={view.to} to={view.to} end={view.end} dir={langDir}>{view.label}</NavLink>)}
        </StickyBar>;
    }
    return <nav className="rm-jump rm-jump-sub rm-jump-four" aria-label={t("أقسام المذاكرة")}>
        {STUDY_VIEWS.map((view) => <NavLink key={view.to} to={view.to} end={view.end}>{view.label}</NavLink>)}
    </nav>;
}

function UniversityCard({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [title, setTitle] = React.useState('');
    const [status, setStatus] = React.useState('');
    const add = () => {
        const name = title.trim();
        if (!name) { setStatus('اكتب اسم المادة الأول'); return; }
        const target = edits('university');
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: name });
        setTitle('');
        setStatus('اتضافت');
    };
    const remove = (id: string) => {
        const target = edits('university');
        if (target) target.remove(id);
    };
    const done = items.filter((item) => item.done === true).length;

    if (items.length === 0) {
        return <div className="rm-card rm-empty-state">
            <span className="rm-card-title">{t("لسه مفيش حاجة هنا")}</span>
            <p className="rm-empty">{t("ضيف أول مادة أو محاضرة أو تسك من الجامعة، وهتلاقيها هنا، وتعلّم عليها لما تخلصها.")}</p>
            <div className="rm-add-row">
                <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t("اسم المادة أو المحاضرة")} />
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف")}</button>
            </div>
            {status ? <span className="rm-status">{t(status)}</span> : null}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{t("مواد الجامعة")}</span>
            <span className="rm-card-meta">{t("${} من ${}", done, items.length)}</span>
        </div>
        <div className="rm-list">
            {items.map((item) => <div key={item.id} className="rm-row-wrap">
                <DoneRow collection="university" item={item} owner={owner} hideDetail />
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
        </div>
        <div className="rm-add-row">
            <input className="rm-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t("ضيف مادة أو محاضرة")} />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف")}</button>
        </div>
        {status ? <span className="rm-status">{t(status)}</span> : null}
    </div>;
}

function UniversityPage({ owner, items }: { owner: boolean; items: LiveItem[] }) {
    const t = useTranslator();
    const done = items.filter((item) => item.done === true).length;
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="graduation-cap" color="#7A62C4" className="rm-fig-spot" /><span>University</span></span>} fact={items.length ? t("${} من ${}", done, items.length) : t("لسه فاضي")} intro={t("موادك ومحاضراتك وتسكات الجامعة.")} />
        <UniversityCard items={items} owner={owner} />
    </>;
}

function SubjectCard({ collection, items, owner, title, placeholder, emptyTitle, emptyText }: {
    collection: string;
    items: LiveItem[];
    owner: boolean;
    title: string;
    placeholder: string;
    emptyTitle: string;
    emptyText: string;
}) {
    const t = useTranslator();
    const [name, setName] = React.useState('');
    const [status, setStatus] = React.useState('');
    const add = () => {
        const value = name.trim();
        if (!value) { setStatus('اكتب الاسم الأول'); return; }
        const target = edits(collection);
        if (!target) { setStatus('الحفظ مش متاح هنا'); return; }
        target.add({ title: value });
        setName('');
        setStatus('اتضافت');
    };
    const remove = (id: string) => {
        const target = edits(collection);
        if (target) target.remove(id);
    };
    const done = items.filter((item) => item.done === true).length;

    if (items.length === 0) {
        return <div className="rm-card rm-empty-state">
            <span className="rm-card-title">{emptyTitle}</span>
            <p className="rm-empty">{emptyText}</p>
            <div className="rm-add-row">
                <input className="rm-input" value={name} onChange={(event) => setName(event.target.value)} placeholder={placeholder} />
                <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف")}</button>
            </div>
            {status ? <span className="rm-status">{t(status)}</span> : null}
        </div>;
    }

    return <div className="rm-card">
        <div className="rm-card-head">
            <span className="rm-card-title">{title}</span>
            <span className="rm-card-meta">{t("${} من ${}", done, items.length)}</span>
        </div>
        <div className="rm-list">
            {items.map((item) => <div key={item.id} className="rm-row-wrap">
                <DoneRow collection={collection} item={item} owner={owner} hideDetail />
                {owner ? <button type="button" className="rm-del" onClick={() => remove(item.id)} aria-label={t("امسح")}>✕</button> : null}
            </div>)}
        </div>
        <div className="rm-add-row">
            <input className="rm-input" value={name} onChange={(event) => setName(event.target.value)} placeholder={placeholder} />
            <button type="button" className="rm-add" onClick={add} disabled={!owner}>{t("ضيف")}</button>
        </div>
        {status ? <span className="rm-status">{t(status)}</span> : null}
    </div>;
}

function SubjectPage({ owner, items, collection, title, intro, placeholder, emptyTitle, emptyText, mark, markColor }: {
    owner: boolean;
    items: LiveItem[];
    collection: string;
    title: string;
    intro: string;
    placeholder: string;
    emptyTitle: string;
    emptyText: string;
    mark: SectionIconName;
    markColor: string;
}) {
    const t = useTranslator();
    const done = items.filter((item) => item.done === true).length;
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name={mark} color={markColor} className="rm-fig-spot" /><span>{title}</span></span>} fact={items.length ? t("${} من ${}", done, items.length) : t("لسه فاضي")} intro={intro} />
        <SubjectCard collection={collection} items={items} owner={owner} title={title} placeholder={placeholder} emptyTitle={emptyTitle} emptyText={emptyText} />
    </>;
}

function EnglishPage({ owner, english, plan }: {
    owner: boolean;
    english: LiveItem[];
    plan: LiveItem[];
}) {
    const t = useTranslator();
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const englishToday = english.filter((item) => (item.detail || '').slice(0, 10) === day);
    const sentences = englishToday.filter((item) => item.badge !== 'voice' && item.badge !== 'mistake');
    const doneSentences = sentences.filter((item) => item.done === true).length;
    return <>
        <Header title="English" fact={sentences.length ? t("${} من ${} جمل", doneSentences, sentences.length) : t("5 جمل + فويس نوت")} intro={t("خمس جمل كل يوم، والفويس نوت بتاعك.")} />
        <SubHead title={t("الجمل والصوت")} meta={t("5 جمل + فويس نوت كل يوم")} />
        <div className="rm-list">
            <PlanRow
                kind="english"
                label={t("5 جمل إنجليزي")}
                meta={sentences.length ? t("${} من ${} جملة مسجلة", doneSentences, sentences.length) : t("لسه مفيش جمل مسجلة النهاردة")}
                points={POINTS.englishSentences}
                existing={todayPlan.find((item) => item.badge === 'english')}
                owner={owner}
            />
        </div>
        <EnglishDay day={day} items={englishToday} owner={owner} />
    </>;
}

/* His five-day workout, exactly as the plan he sent: the same day names, the
   same exercise order, and the same numbers. Nothing here is filled in by the
   page; a weight that was never logged stays "مفيش سجل". */
type WorkoutExercise = { name: string; warmup: string; work: string; rest: string; last: string };
type WorkoutDay = { id: string; title: string; note: string; exercises: WorkoutExercise[] };

const WORKOUT_DAYS: WorkoutDay[] = [
    {
        id: 'day-1', title: 'اليوم الأول: ظهر وبايسبس', note: 'Day 1 / Back & Biceps',
        exercises: [
            { name: 'Cable y raises', warmup: '2', work: '3 × 8-12', rest: '2-3', last: '2 بلاطة' },
            { name: 'Wide grip lat pulldown', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Kelso shrugs', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '35 كجم' },
            { name: 'T bar machine', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '40 كجم' },
            { name: 'SA cable lat row', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '5 بلاطات' },
            { name: 'Vertical shrugs', warmup: '1', work: '2 × 6-12', rest: '2-3', last: '25 كجم' },
            { name: 'Cable reverse curl', warmup: '1', work: '1 × 8-12', rest: '1.5-2', last: '5 بلاطات' },
            { name: 'Cable abs crunches', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '5 بلاطات' }
        ]
    },
    {
        id: 'day-2', title: 'اليوم التاني: صدر ودراعات', note: 'Day 2 / Chest & Arms',
        exercises: [
            { name: 'Low incline DB press', warmup: '2', work: '2 × 5-10', rest: '2-3', last: '20 كجم' },
            { name: 'High incline smith press', warmup: '1', work: '2 × 6-12', rest: '2-3', last: '25 كجم' },
            { name: 'Flat chest press machine', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '20 كجم' },
            { name: 'Biceps bayesian curl', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '4 بلاطات' },
            { name: 'Rope triceps pushdown', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '8 بلاطات' },
            { name: 'DB incline curl', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'Rope overhead extension', warmup: '1', work: '1 × 8-12', rest: '1.5-2', last: '5 بلاطات' },
            { name: 'Decline fly machine', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 بلاطات' }
        ]
    },
    {
        id: 'day-3', title: 'اليوم التالت: رجل', note: 'Day 3 / Legs',
        exercises: [
            { name: 'Kelso shrugs', warmup: '2', work: '1 × 6-10', rest: '2-3', last: '35 كجم' },
            { name: 'Cable lat pullover', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '8 بلاطات' },
            { name: 'Seated leg curl', warmup: '1', work: '3 × 6-10', rest: '2-3', last: '7 بلاطات' },
            { name: 'Leg press machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '60 كجم' },
            { name: 'Adductors machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith standing calf raises', warmup: '1', work: '3 × 10-12', rest: '1.5-2', last: '30 كجم' },
            { name: 'Lateral raises machine', warmup: '1', work: '2 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'Cable abs crunches', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '5 بلاطات' }
        ]
    },
    {
        id: 'day-4', title: 'اليوم الرابع: علوي', note: 'Day 4 / Upper',
        exercises: [
            { name: 'T bar machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: '40 كجم' },
            { name: 'Chest fly machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '11 بلاطة' },
            { name: 'Wide grip lat pulldown', warmup: '2', work: '1 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Smith high incline press', warmup: '1', work: '1 × 6-10', rest: '2-3', last: '25 كجم' },
            { name: 'Close grip seated row', warmup: '1', work: '2 × 8-12', rest: '2-3', last: '9 بلاطات' },
            { name: 'Lateral raises machine', warmup: '1', work: '3 × 6-10', rest: '1.5-2', last: '10 كجم' },
            { name: 'DB preacher curl', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '10 كجم' },
            { name: 'Rope triceps pushdown', warmup: '1', work: '2 × 8-12', rest: '1.5-2', last: '8 بلاطات' }
        ]
    },
    {
        id: 'day-5', title: 'اليوم الخامس: رجل كامل', note: 'Day 5 / Full Legs',
        exercises: [
            { name: 'Seated leg curl', warmup: '1', work: '3 × 8-12', rest: '2-3', last: '7 بلاطات' },
            { name: 'Hack squat machine', warmup: '1', work: '2 × 6-10', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Leg extension machine', warmup: '1', work: '3 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Adductors machine', warmup: '1', work: '2 × 8-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith hip thrust', warmup: '1', work: '2 × 6-10', rest: '2-3', last: 'مفيش سجل' },
            { name: 'DB wrist flexion', warmup: '1', work: '2 × 10-12', rest: '2-3', last: 'مفيش سجل' },
            { name: 'Smith standing calf raises', warmup: '1', work: '3 × 8-12', rest: '1.5-2', last: '30 كجم' }
        ]
    }
];

const WORKOUT_TOTAL = WORKOUT_DAYS.reduce((sum, day) => sum + day.exercises.length, 0);

/* One day of the plan: the day's name, then its exercises in order, each with
   the warm-up sets kept apart from the working sets. */
/* The last weight is his to change: tap the tag, type the weight, and the
   value is kept in this browser so it is still there on the next visit. */
const WEIGHT_STORE = 'rm-workout-weights';

function readWeights(): Record<string, string> {
    try {
        const raw = window.localStorage.getItem(WEIGHT_STORE);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed as Record<string, string> : {};
    } catch {
        return {};
    }
}

function WorkoutDayCard({ day }: { day: WorkoutDay }) {
    const t = useTranslator();
    const [open, toggle] = usePlaceOpen(`gym-${day.id}`, day.id === 'day-1');
    const [weights, setWeights] = React.useState<Record<string, string>>(readWeights);
    const setWeight = (key: string, value: string) => {
        setWeights((current) => {
            const next = { ...current };
            if (value.trim()) next[key] = value; else delete next[key];
            try {
                window.localStorage.setItem(WEIGHT_STORE, JSON.stringify(next));
            } catch {
                /* private mode or a full store: the number still shows for this visit */
            }
            return next;
        });
    };
    return <div className="rm-day">
        <button type="button" className="rm-day-head" aria-expanded={open} aria-controls={`gym-${day.id}`} onClick={toggle}>
            <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="rm-day-titles">
                <span className="rm-day-title">{t(day.title)}</span>
                <span className="rm-day-note" lang="en" dir="ltr">{day.note}</span>
            </span>
            <span className="rm-collapse-count">{day.exercises.length}</span>
        </button>
        <div className="rm-day-body" id={`gym-${day.id}`} hidden={!open}>
            {day.exercises.map((exercise, index) => <div key={exercise.name} className="rm-ex">
                <span className="rm-ex-name"><bdi>{index + 1}. {exercise.name}</bdi></span>
                <span className="rm-ex-tags">
                    <span className="rm-ex-tag">{t("تسخين ")}<bdi dir="ltr">{exercise.warmup}</bdi></span>
                    <span className="rm-ex-tag">{t("شغل ")}<bdi dir="ltr">{exercise.work}</bdi></span>
                    <span className="rm-ex-tag">{t("راحة ")}<bdi dir="ltr">{exercise.rest}</bdi>{t(" د")}</span>
                    <span className="rm-ex-tag rm-ex-tag-last">{t("آخر وزن ")}<input
                        className="rm-ex-weight"
                        style={{ width: '9ch', border: 0, background: 'transparent', padding: 0, font: 'inherit', color: 'inherit', textAlign: 'center' }}
                        value={weights[`${day.id}|${exercise.name}`] ?? (exercise.last === 'مفيش سجل' ? '' : exercise.last)}
                        placeholder={t("مفيش سجل")}
                        aria-label={t("آخر وزن ${}", exercise.name)}
                        onChange={(event) => setWeight(`${day.id}|${exercise.name}`, event.target.value)}
                    /></span>
                </span>
            </div>)}
        </div>
    </div>;
}

function GymPage({ owner, gym, plan }: {
    owner: boolean;
    gym: LiveItem[];
    plan: LiveItem[];
}) {
    const t = useTranslator();
    const day = dayKey(new Date());
    const todayPlan = plan.filter((item) => (item.detail || '').slice(0, 10) === day);
    const gymToday = isTrainingDay(gym, new Date());
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="barbell" color="#D2703F" className="rm-fig-spot" /><span>Gym</span></span>} fact={gymToday ? t("يوم تمرين") : t("يوم راحة")} intro={gymToday ? t("تمرين النهاردة وسجل التمارين.") : undefined} />
        {gymToday ? <>
            <SubHead title={t("تمرين النهاردة")} meta={t("سجّل التمارين بالأرقام")} />
            <div className="rm-list">
                <PlanRow
                    kind="gym"
                    label={t("الجيم النهاردة")}
                    meta={t("عدّ التمرين لما تخلصه")}
                    points={POINTS.gym}
                    existing={todayPlan.find((item) => item.badge === 'gym')}
                    owner={owner}
                />
            </div>
            <GymLog items={gym} owner={owner} />
        </> : <p className="rm-story-note">{t("النهاردة يوم راحة، مفيش تمرين في الخطة.")}</p>}

        <SubHead title={t("جدول التمرين")} meta={t("${} أيام · ${} تمرين", WORKOUT_DAYS.length, WORKOUT_TOTAL)} />
        <Group label={t("الجدول كامل · 5 أيام")} heading={t("جدول التمرين الكامل")}>
            <Caption>{t("سيب في التانك تكرار واحد أو صفر (")}<bdi dir="ltr">RIR 0-1</bdi>{t(")، والإيقاع ثانية لثانية.")}</Caption>
            <div className="rm-list rm-anim">
                {WORKOUT_DAYS.map((day) => <WorkoutDayCard key={day.id} day={day} />)}
            </div>
        </Group>
    </>;
}

const TRACK_PLACES = [
    { id: 'place-excel', label: 'Excel' },
    { id: 'place-pbi', label: 'Power BI' },
    { id: 'place-tableau', label: 'Tableau' },
    { id: 'place-sql', label: 'SQL' },
    { id: 'place-python', label: 'Python' },
];

/* Keep the five track shortcuts in the page, separate from site navigation. */
function DataTrackCards() {
    const t = useTranslator();
    const jump = (id: string) => {
        const target = document.getElementById(id);
        if (!target) return;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: calmMotion() ? 'auto' : 'smooth', block: 'start' });
    };
    return <nav className="rm-data-track-grid" aria-label={t("أماكن المسار")}>
        {TRACK_PLACES.map((place) => <button key={place.id} className="rm-home-card rm-data-track-card" type="button" onClick={() => jump(place.id)} aria-controls={place.id}>
            <bdi>{place.label}</bdi>
        </button>)}
    </nav>;
}

/* The five places of the data analysis track: Excel with its lessons, then
   Power BI, Tableau, SQL and Python. مساراتي was removed, so this page is the
   one place they live. */
/* Each place remembers whether its lessons are open, so the page comes back the
   way he left it. Kept in this browser, next to the lesson marks. */
function usePlaceOpen(key: string, fallback = true) {
    const storageKey = `rabea-place-${key}`;
    const [open, setOpen] = React.useState<boolean>(() => {
        try {
            const saved = window.localStorage.getItem(storageKey);
            return saved === null ? fallback : saved === '1';
        } catch (error) {
            return fallback;
        }
    });
    const toggle = React.useCallback(() => {
        setOpen((current) => {
            const next = !current;
            try {
                window.localStorage.setItem(storageKey, next ? '1' : '0');
            } catch (error) {
                /* the list still opens and closes without saving */
            }
            return next;
        });
    }, [storageKey]);
    return [open, toggle] as const;
}

function DataAnalysisPage({ excel, quiz, answers, owner }: {
    excel: ReturnType<typeof useExcel>;
    quiz: LiveItem[];
    answers: LiveItem[];
    owner: boolean;
}) {
    const t = useTranslator();
    const lessonsWithPdf = excel.ordered.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
    const [excelOpen, toggleExcel] = usePlaceOpen('excel');
    const quizByLesson = React.useMemo(() => {
        const map = new Map<string, LiveItem[]>();
        quiz.forEach((item) => {
            const key = item.detail || '';
            if (!key) return;
            const list = map.get(key) || [];
            list.push(item);
            map.set(key, list);
        });
        return map;
    }, [quiz]);

    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="chart-line" color="#4B7BB5" className="rm-fig-spot" /><span>Data Analysis</span></span>} fact={t("5 أماكن")} intro={t("خمس أماكن، وكل مكان له كورساته لوحده.")} />

        <DataTrackCards />
        <Group label={t("المسار كله · 5 أماكن")}>
            <Paragraph>{t("المسار متقسّم خمس أماكن، وكل مكان له كورساته لوحده: ")}<bdi>Excel</bdi>{t(" ثم ")}<bdi>Power BI</bdi>{t(" ثم ")}<bdi>Tableau</bdi>{t(" (اختياري) ثم ")}<bdi>SQL</bdi>{t(" ثم ")}<bdi>Python</bdi>.
            </Paragraph>
            <Caption>{t("Excel هو اللي فيه كورس ومحتوى دلوقتي. الباقي جاهز يستقبل الكورسات اللي هتتحدد، وكل مكان هيفضل لوحده.")}</Caption>
        </Group>

        <div id="place-excel" className="rm-anchor" tabIndex={-1} />
        <Group label={t("1 · فيه كورس كامل")} heading="Excel">
            <Paragraph>{t("الحلقات والمدة من صفحة الكورس على ")}<bdi>Tera Courses</bdi>{t("، والترتيب زي بلاي ليست يوتيوب. ")}<TextLink href="https://www.youtube.com/playlist?list=PLXlHqMRg9lAYiiutr-Ou0J1uU20T-5a4-">{t("افتح البلاي ليست")}</TextLink>
            </Paragraph>
            <Caption>{t("4 دروس في اليوم تخلص الكورس في 17 يوم. دوس \"خلصت\" على الدرس اللي خلصته.")}</Caption>
            <Caption>{t("PDF الدروس: ${} من ${} متسجلين، والباقي لسه ناقص.", lessonsWithPdf, excel.total)}</Caption>
            <button
                type="button"
                className="rm-collapse"
                aria-expanded={excelOpen}
                aria-controls="place-excel-lessons"
                onClick={toggleExcel}
            >
                <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Lessons</span>
                <span className="rm-collapse-count">{excel.total}</span>
            </button>
        </Group>
        <div id="place-excel-lessons" className="rm-place-lessons" hidden={!excelOpen}>
        {CHAPTERS.map((chapter, index) => {
            const items = excel.groups[index];
            const total = items.length || chapter.count;
            const pdfCount = items.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
            return <Group key={chapter.id} label={t("${} من ${} · ${} دقيقة · PDF ${} من ${}", countDone(items), total, chapter.minutes, pdfCount, total)} heading={t(chapter.name)}>
                <div className="rm-list rm-anim">
                    {items.map((item) => <DoneRow key={item.id} collection={chapter.id} item={item} owner={owner} pdfSlot>
                        <Quiz lessonId={item.id} questions={quizByLesson.get(item.id) || []} answers={answers} owner={owner} />
                    </DoneRow>)}
                </div>
            </Group>;
        })}
        </div>

        <div id="place-pbi" className="rm-anchor" tabIndex={-1} />
        <Group label={t("2 · لسه ما بدأتش")} heading="Power BI">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">{t("مكان كورسات Power BI")}</span>
                <p className="rm-empty">{t("الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.")}</p>
            </div>
        </Group>

        <div id="place-tableau" className="rm-anchor" tabIndex={-1} />
        <Group label={t("3 · اختياري")} heading="Tableau">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">{t("مكان كورسات Tableau · اختياري")}</span>
                <p className="rm-empty">{t("مش شرط تكملة المسار، بيتفتح لو احتاجه شغل بعينه.")}</p>
            </div>
        </Group>

        <div id="place-sql" className="rm-anchor" tabIndex={-1} />
        <Group label={t("4 · لسه ما بدأتش")} heading="SQL">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">{t("مكان كورسات SQL")}</span>
                <p className="rm-empty">{t("الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.")}</p>
            </div>
        </Group>

        <div id="place-python" className="rm-anchor" tabIndex={-1} />
        <Group label={t("5 · لسه ما بدأتش")} heading="Python">
            <div className="rm-card rm-empty-state">
                <span className="rm-card-title">{t("مكان كورسات Python")}</span>
                <p className="rm-empty">{t("الكورسات اللي هتتحدد هتظهر هنا، وكل كورس هيتعلّم عليه لوحده.")}</p>
            </div>
        </Group>
    </>;
}

function TracksPage({ excel, english, gym, review, points, plan, sessions, quiz, answers, targets, resources, queue, exam, streak, owner }: {
    excel: ReturnType<typeof useExcel>;
    english: LiveItem[];
    gym: LiveItem[];
    review: LiveItem[];
    points: LiveItem[];
    plan: LiveItem[];
    sessions: LiveItem[];
    quiz: LiveItem[];
    answers: LiveItem[];
    targets: LiveItem[];
    resources: LiveItem[];
    queue: LiveItem[];
    project: LiveItem[];
    exam: LiveItem[];
    streak: { current: number; longest: number; activeToday: boolean };
    owner: boolean;
}) {
    const { language: lang } = React.useContext(LanguageContext);
    const t = useTranslator();
    const englishDays = [...new Set(english.map((item) => (item.detail || '').slice(0, 10)).filter(isDay))].sort().reverse();
    const todayKey = dayKey(new Date());
    const days = englishDays.includes(todayKey) ? englishDays.slice(0, 3) : [todayKey, ...englishDays.slice(0, 2)];
    const weekStart = weekStartOf(new Date());
    const weekKey = dayKey(weekStart);
    const inWeek = (value?: string) => {
        const day = dayOf(value);
        return !!day && day >= weekStart && day <= new Date();
    };
    const lessonsWithPdf = excel.ordered.filter((item) => /^https?:\/\//.test(item.pdf || item.url || '')).length;
    const lessonsThisWeek = excel.items.filter((item) => item.done === true && inWeek(item.badge)).length;
    const gymThisWeek = gym.filter((item) => inWeek(item.badge)).length;
    const activeThisWeek = [...useActiveDays(excel.items, gym, english, plan)].filter((key) => inWeek(key)).length;
    const pointsTotal = firstNumber(points.find((item) => item.id === 'p-total')?.detail);
    const quizByLesson = React.useMemo(() => {
        const map = new Map<string, LiveItem[]>();
        quiz.forEach((item) => {
            const key = item.detail || '';
            if (!key) return;
            const list = map.get(key) || [];
            list.push(item);
            map.set(key, list);
        });
        return map;
    }, [quiz]);
    const sessionStats = useSessionStats(sessions);
    const minutes = (track: string) => ({
        minutesToday: sessionStats.todayByTrack.get(track) || 0,
        minutesWeek: sessionStats.weekByTrack.get(track) || 0,
    });
    const targetValues: Record<string, number> = { excel: excel.done, english: englishDays.length, gym: gym.length };

    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="path" color="#3F7CC4" className="rm-fig-spot" /><span>{t("مساراتي")}</span></span>} fact={t("3 مسارات")} intro={t("فين واصل في كل مسار، وإيه اللي بعده.")} />
        <Group label={t("من فوق لتحت")}>
            <div className="rm-tracks">
                <Track
                    main
                    name="Excel"
                    value={t("${} من ${}", excel.done, excel.total)}
                    share={excel.done / excel.total}
                    note={excel.nextTitle ? t("الجاي: الحلقة ${} — ${}", excel.nextNumber, excel.nextTitle) : t("الجاي: الحلقة ${}", excel.nextNumber)}
                    extra={<TrackTimer track="excel" sessions={sessions} owner={owner} {...minutes('excel')} />}
                />
                <Track
                    name={t("إنجليزي")}
                    value={englishDays.length ? t("${} يوم", englishDays.length) : t("عادة يومية")}
                    note={englishDays.length ? t("آخر يوم: ${}", dayLabel(englishDays[0], lang)) : t("الجاي: 5 جمل النهاردة")}
                    extra={<TrackTimer track="english" sessions={sessions} owner={owner} {...minutes('english')} />}
                />
                <Track
                    name={t("جيم")}
                    value={gym.length ? t("${} جلسة", gym.length) : t("جلسة واحدة")}
                    note={gym.length ? t("آخر جلسة: ${}", dayLabel(gym[0].badge, lang)) : t("الجاي: نفس تمرين 21 نوفمبر، بوزن أعلى")}
                    extra={<TrackTimer track="gym" sessions={sessions} owner={owner} {...minutes('gym')} />}
                />
            </div>
        </Group>

        <Group label={t("هدف لكل مسار")} heading={t("هدف الشهر")}>
            <Targets items={targets} values={targetValues} owner={owner} />
        </Group>

        <Group label={t("5 جمل + فويس نوت كل يوم")} heading="English">
            {days.map((day) => <EnglishDay key={day} day={day} items={english.filter((item) => (item.detail || '').slice(0, 10) === day)} owner={owner} />)}
        </Group>

        <Group label={t("سجل التمرين")} heading="Gym">
            <GymLog items={gym} owner={owner} />
        </Group>

        <Group label={t("اللي بعده إيه، بالترتيب")} heading={t("طابور الكورسات")}>
            <QueueCard items={queue} owner={owner} />
        </Group>

        <Group label={t("من دروس آخر أسبوع")} heading={t("امتحان أسبوعي")}>
            <WeeklyExam quiz={quiz} lessons={excel.ordered} exam={exam} owner={owner} />
        </Group>

        <Group label={t("لينكات وملفات كل مسار")} heading={t("المكتبة")}>
            <Resources items={resources} owner={owner} />
        </Group>

        <Group label={t("من ${}", dayLabel(weekKey, lang))} heading={t("مراجعة الأسبوع")}>
            <WeeklyReview
                items={review}
                owner={owner}
                numbers={[
                    { label: t("دروس خلصت"), value: String(lessonsThisWeek) },
                    { label: t("جلسات جيم"), value: String(gymThisWeek) },
                    { label: t("أيام نشطة"), value: String(activeThisWeek) },
                    { label: t("إجمالي النقط"), value: String(pointsTotal) },
                ]}
            />
        </Group>
    </>;
}

/* Elzero's JavaScript course as a place of its own: the same header, the same
   Lessons strip and the same per-lesson mark as the Excel place, one row per
   video in playlist order. Nothing assumes which lesson he is on. */
function JavaScriptPlace({ items, owner }: { items: LiveItem[]; owner: boolean }) {
    const t = useTranslator();
    const [jsOpen, toggleJs] = usePlaceOpen('javascript');
    const minutes = items.reduce((sum, item) => {
        const raw = String(item.detail || '').split('·').pop() || '';
        const parts = raw.trim().split(':').map((part) => Number(part));
        if (parts.some((part) => Number.isNaN(part))) return sum;
        return sum + (parts.length === 3 ? parts[0] * 60 + parts[1] : parts[0]);
    }, 0);
    const hours = Math.round(minutes / 60);
    return <>
        <div id="place-javascript" className="rm-anchor" />
        <Group label="Elzero Web School · Learn JavaScript in Arabic 2021" heading="JavaScript">
            <Paragraph>{t("الكورس كامل بالترتيب، من الحلقة 1 لـ ")}{items.length}. <TextLink href="https://www.youtube.com/playlist?list=PLDoPjvoNmBAx3kiplQR_oeDqLDBUDYwVv">{t("افتح البلاي ليست")}</TextLink>
            </Paragraph>
            <Caption>{t("${} حلقة · ${} ساعة تقريبًا. كل حلقة لها لينك، والمربع اللي جنبها بيتحفظ في المتصفح.", items.length, hours)}</Caption>
            <button
                type="button"
                className="rm-collapse"
                aria-expanded={jsOpen}
                aria-controls="place-javascript-lessons"
                onClick={toggleJs}
            >
                <svg className="rm-collapse-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Lessons</span>
                <span className="rm-collapse-count">{items.length}</span>
            </button>
        </Group>
        <div id="place-javascript-lessons" className="rm-place-lessons" hidden={!jsOpen}>
            <Group label={t("من الحلقة 1 لـ ${}", items.length)} heading="Elzero">
                <JsLessonList items={items} />
            </Group>
        </div>
    </>;
}

function ProgrammingPage({ owner, items, jsItems }: { owner: boolean; items: LiveItem[]; jsItems: LiveItem[] }) {
    const t = useTranslator();
    const done = items.filter((item) => item.done === true).length;
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="code" color="#3E7A8C" className="rm-fig-spot" /><span>Programming</span></span>} fact={items.length ? t("${} من ${}", done, items.length) : t("لسه فاضي")} intro={t("البرمجة: الكورسات والتمارين، وكورس الجافاسكريبت كامل.")} />
        <JavaScriptPlace items={jsItems} owner={owner} />
        <SubjectCard collection="programming" items={items} owner={owner} title={t("كورسات وتمارين")} placeholder={t("ضيف كورس أو تمرين")} emptyTitle={t("لسه مفيش حاجة هنا")} emptyText={t("ضيف أول كورس أو تمرين برمجة، وتعلّم عليه لما تخلصه.")} />
    </>;
}

/* Points per day over the last two weeks, drawn from the same per-day map the
   total is summed from: nothing here is counted twice. */
function PointsChart({ perDay }: { perDay: Map<string, number> }) {
    const t = useTranslator();
    const host = React.useRef<HTMLDivElement | null>(null);
    const days = React.useMemo(() => {
        const out: { key: string; label: string; value: number }[] = [];
        for (let back = 13; back >= 0; back -= 1) {
            const date = shift(new Date(), -back);
            const key = dayKey(date);
            out.push({ key, label: String(date.getDate()), value: perDay.get(key) || 0 });
        }
        return out;
    }, [perDay]);
    React.useEffect(() => {
        const element = host.current;
        if (!element) return;
        element.innerHTML = '';
        let chart: { destroy?: () => void } | null = null;
        try {
            chart = new Chart(element, {
                type: 'bar',
                height: 132,
                colors: ['#1B2124'],
                animate: calmMotion() ? 0 : 1,
                data: {
                    labels: days.map((day, index) => (index % 2 === 0 ? day.label : '')),
                    datasets: [{ name: t("نقط"), values: days.map((day) => day.value) }]
                },
                axisOptions: { xAxisMode: 'tick', hideYAxis: true, xIsSeries: true, xAxisLabelRotation: 0 },
                barOptions: { spaceRatio: 0.55 },
                tooltipOptions: { formatTooltipY: (value: number) => t("${} نقطة", value) }
            });
        } catch (error) {
            chart = null;
        }
        return () => {
            try { chart?.destroy?.(); } catch (error) { /* nothing left to clean */ }
            element.innerHTML = '';
        };
    }, [days, t]);
    const sum = days.reduce((carry, day) => carry + day.value, 0);
    return <Group label={t("${} نقطة في 14 يوم", sum)} heading={t("آخر أسبوعين")}>
        {sum > 0
            ? <div className="rm-chart" ref={host} />
            : <Paragraph>{t("لسه مفيش نقط مسجلة في آخر أسبوعين. أول ما تعلّم حاجة، عمود اليوم هيتحط هنا.")}</Paragraph>}
        {sum > 0 ? <Caption>{t("كل عمود يوم من آخر أسبوعين، وطوله نقط اليوم نفسه، محسوبة من اللي علّمته.")}</Caption> : null}
    </Group>;
}

function PointsPage({ points, today, streak, earned, possible, total, perDay }: { points: LiveItem[]; today: LiveItem[]; streak: { current: number; longest: number }; earned: number; possible: number; total: number; perDay: Map<string, number> }) {
    const t = useTranslator();
    const ledgerStreak = firstNumber(points.find((item) => item.id === 'p-streak')?.detail);
    const countedTotal = useCountUp(total);
    return <>
        <Header title={<span className="rm-title-with-mark"><SectionMark name="star" color="#C9922E" className="rm-fig-spot" /><span>{t("نقطي")}</span></span>} intro={t("إجمالي النقط، وأيام ورا بعض.")} />
        <div className="rm-points">
            <div className="rm-points-item">
                <span className="rm-points-number">{countedTotal}</span>
                <span className="rm-points-label">{t("إجمالي النقط")}</span>
            </div>
            <div className="rm-points-item">
                <span className="rm-points-number">{Math.max(streak.current, ledgerStreak)}</span>
                <span className="rm-points-label">{t("أيام ورا بعض")}</span>
            </div>
        </div>
        <Group label={t("النهاردة")}>
            <Paragraph>{t("نقط النهاردة: ")}{earned}{t(" من ")}{possible}.
            </Paragraph>
            <Caption>{t("النقط محسوبة من العلامات نفسها: بتزيد لما تعلّم وبتنقص لو شلت العلامة. جدول القيم في كود الصفحة.")}</Caption>
        </Group>
        <PointsChart perDay={perDay} />
    </>;
}


function Dashboard() {
    const [language, setLanguage] = React.useState<Language>(initialLanguage);
    const t = (phrase: string, ...values: unknown[]) => ui(language, phrase, ...values);
    const dir = language === 'en' ? 'ltr' : 'rtl';
    const toggleLanguage = () => {
        const next = language === 'en' ? 'ar' : 'en';
        setLanguage(next);
        try { localStorage.setItem(LANGUAGE_KEY, next); } catch { /* usable without storage */ }
    };
    React.useLayoutEffect(() => {
        document.documentElement.lang = language;
        document.documentElement.dir = dir;
    }, [language, dir]);
    const [dark, setDark] = React.useState(() => {
        try { return window.localStorage.getItem(THEME_KEY) === 'dark'; } catch { return false; }
    });
    React.useLayoutEffect(() => { document.documentElement.dataset.rmTheme = dark ? 'dark' : 'light'; }, [dark]);
    const toggleTheme = () => {
        const next = !dark;
        setDark(next);
        try { window.localStorage.setItem(THEME_KEY, next ? 'dark' : 'light'); } catch { /* preview still works */ }
    };
    useQuranText();
    const context = api.useFileContext ? api.useFileContext() : { ready: true, isOwnerUser: false };
    const owner = context.isOwnerUser === true;
    const here = useLocation();
    const path = (here && here.pathname ? here.pathname : '/') || '/';
    const atHome = path === '/';

    const excel = useExcel();
    const today = useItems('today');
    const english = useItems('english');
    const gym = useItems('gym');
    const review = useItems('review');
    const points = useItems('points');
    const plan = useItems('plan');
    const sessions = useItems('sessions');
    const quiz = useItems('quiz');
    const answers = useItems('answers');
    const targets = useItems('targets');
    const resources = useItems('resources');
    const prayerlog = useItems('prayerlog');
    const journal = useItems('journal');
    const kahflog = useItems('kahf');
    const familylog = useItems('familylog');
    const queue = useItems('queue');
    const exam = useItems('exam');
    const wird = useItems('wird');
    const wirdlog = useItems('wirdlog');
    const university = useItems('university');
    const marketing = useItems('marketing');
    const dataAnalysis = useItems('dataanalysis');
    const programming = useItems('programming');
    const jsElzero = useItems('js-elzero');
    const studytime = useItems('studytime');
    const adhkar = useItems('adhkar');

    /* A JS tick now carries the day it was ticked, so the JavaScript track feeds
       the streak as well. The ticks he made before this change have no date:
       they stay ticked and add nothing, rather than inventing history. */
    const activeDays = React.useMemo(() => {
        const days = useActiveDays(excel.items, gym, english, plan, prayerlog);
        const saved = readStore(JS_WHEN_KEY);
        Object.keys(saved).forEach((id) => {
            const day = saved[id];
            if (typeof day === 'string' && isDay(day)) days.add(day.slice(0, 10));
        });
        return days;
    }, [excel.items, gym, english, plan, prayerlog, path]);
    const streak = React.useMemo(() => streakOf(activeDays), [activeDays]);
    const scores = useActivityScores(excel.items, gym, english, plan, sessions, prayerlog, wirdlog);
    const cells = useYearCells(scores);

    const planLessons = React.useMemo(() => {
        const collectionOf = new Map<string, string>();
        CHAPTERS.forEach((chapter, index) => {
            (excel.groups[index] || []).forEach((item) => collectionOf.set(item.id, chapter.id));
        });
        return excel.ordered
            .filter((item) => item.done !== true)
            .slice(0, 4)
            .map((item) => ({ item, collection: collectionOf.get(item.id) || CHAPTERS[0].id }));
    }, [excel.ordered, excel.groups]);

    const allLessons = React.useMemo(() => excel.ordered.map((item) => ({ item })), [excel.ordered]);
    const examPossible = React.useMemo(() => {
        const weekAgo = shift(new Date(), -6);
        const done = new Set(excel.ordered
            .filter((item) => item.done === true && !!dayOf(item.badge))
            .filter((item) => {
                const day = dayOf(item.badge);
                return !!day && day >= weekAgo && day <= new Date();
            })
            .map((item) => item.id));
        if (done.size < 4) return false;
        const weekKey = dayKey(weekStartOf(new Date()));
        const passed = exam.some((item) => String(item.title || '') === weekKey
            && firstNumber(item.note) > 0
            && firstNumber(item.detail) >= Math.ceil(firstNumber(item.note) * 0.7));
        return !passed;
    }, [excel.ordered, exam]);
    const ledger = usePoints({ lessons: allLessons, english, gym, sessions, prayerlog, wirdlog, kahflog, familylog, examlog: exam, examPossible, scheduledLessons: planLessons.length });
    const total = ledger.total;

    /* Rows that a tap adds, removes or reorders: auto-animate (MIT) eases them
       into place instead of snapping. Only lists marked rm-anim, and nothing
       moves at all when the phone asks for reduced motion. */
    React.useEffect(() => {
        if (calmMotion()) return;
        const attached = new WeakSet<Element>();
        const attach = () => {
            document.querySelectorAll('.rm-anim').forEach((element) => {
                if (attached.has(element)) return;
                attached.add(element);
                try {
                    autoAnimate(element as HTMLElement, { duration: 180, easing: 'ease-out' });
                } catch (error) { /* the list still works without it */ }
            });
        };
        attach();
        const watcher = new MutationObserver(attach);
        watcher.observe(document.body, { childList: true, subtree: true });
        return () => watcher.disconnect();
    }, []);

    return <LanguageContext.Provider value={{ language, toggleLanguage }}><ThemeContext.Provider value={{ dark, toggle: toggleTheme }}><style>{THEME_CSS}</style><FileCard lang={language} dir={dir}>
        <div className="rm-dedication" lang="ar" dir="rtl" translate="no">اللهم صلِّ وسلِّم وبارك على سيدنا محمد</div>
        <div className="rm-id">
            <span className="rm-mark" aria-hidden="true">RM</span>
            <span className="rm-names">
                <span className="rm-name-lat" lang="en">Rabea Mahmoud</span>
            </span>
        </div>
        <HeroRobot full={atHome} pose={atHome ? undefined : (ROBOT_POSES[path] || 'study')} />
        {['/study/marketing', '/study/university', '/study/programming'].includes(path)
            ? <StudyNav sticky /> : <SectionNav sticky />}
        <Routes>
            <Route path="/" element={<Page key="home" className="rm-home"><HomePage streak={streak} /></Page>} />
            <Route path="/today" element={<Page key="today" className="rm-today"><TodayPage today={today} streak={streak} owner={owner} total={total} gym={gym} sessions={sessions} cells={cells} prayerlog={prayerlog} journal={journal} allLessons={allLessons} points={ledger} perDay={ledger.perDay} excel={excel} english={english} studytime={studytime} queue={queue} planLessons={planLessons} /></Page>} />
            <Route path="/app" element={<Page key="today" className="rm-today"><TodayPage today={today} streak={streak} owner={owner} total={total} gym={gym} sessions={sessions} cells={cells} prayerlog={prayerlog} journal={journal} allLessons={allLessons} points={ledger} perDay={ledger.perDay} excel={excel} english={english} studytime={studytime} queue={queue} planLessons={planLessons} /></Page>} />
            <Route path="/religion" element={<Page key="religion"><ReligionPage owner={owner} prayerlog={prayerlog} familylog={familylog} wird={wird} wirdlog={wirdlog} kahflog={kahflog} adhkar={adhkar} /></Page>} />
            <Route path="/study" element={<Page key="study"><StudyPage /></Page>} />
            <Route path="/study/marketing" element={<Page key="study/marketing"><SubjectPage owner={owner} items={marketing} collection="marketing" title="Marketing" intro={t("كورسات وشغل التسويق، خطوة خطوة.")} mark="megaphone" markColor="#C2586E" placeholder={t("ضيف كورس أو موضوع")} emptyTitle={t("لسه مفيش حاجة هنا")} emptyText={t("ضيف أول كورس أو موضوع في التسويق، وتعلّم عليه لما تخلصه.")} /></Page>} />
            <Route path="/study/university" element={<Page key="study/university"><UniversityPage owner={owner} items={university} /></Page>} />
            <Route path="/study/data-analysis" element={<Page key="study/data-analysis"><DataAnalysisPage excel={excel} quiz={quiz} answers={answers} owner={owner} /></Page>} />
            <Route path="/tracks" element={<Page key="tracks"><TracksPage excel={excel} english={english} gym={gym} review={review} points={points} plan={plan} sessions={sessions} quiz={quiz} answers={answers} targets={targets} resources={resources} queue={queue} exam={exam} streak={streak} owner={owner} /></Page>} />
            <Route path="/study/programming" element={<Page key="study/programming"><ProgrammingPage owner={owner} items={programming} jsItems={jsElzero} /></Page>} />
            <Route path="/english" element={<Page key="english"><EnglishPage owner={owner} english={english} plan={plan} /></Page>} />
            <Route path="/gym" element={<Page key="gym"><GymPage owner={owner} gym={gym} plan={plan} /></Page>} />
            <Route path="/points" element={<Page key="points"><PointsPage points={points} today={today} streak={streak} earned={ledger.earned} possible={ledger.possible} total={total} perDay={ledger.perDay} /></Page>} />
            <Route path="/time" element={<Page key="time"><StudyTimePage owner={owner} sessions={studytime} /></Page>} />
        </Routes>
        <Closing>{t("الصفحة بتحفظ عملك لوحدها. اتراجعت في 10 ديسمبر 2026.")}</Closing>
    </FileCard></ThemeContext.Provider></LanguageContext.Provider>;
}


/* The dashboard is the whole site: the root URL opens it, and /app stays as an
   alias so older links keep working. The robot sits inside the page as the hero,
   with the drawn robot standing in until the scene is ready. */
export function App() {
    return <Dashboard />;
    }
