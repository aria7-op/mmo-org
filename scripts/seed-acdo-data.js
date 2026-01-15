import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/database.js';

// Import models
import Program from '../models/programModel.js';
import FocusArea from '../models/focusAreaModel.js';
import TeamMember from '../models/teamMemberModel.js';
import News from '../models/newsModel.js';
import Event from '../models/eventModel.js';
import FAQ from '../models/faqsModel.js';
import OrganizationProfile from '../models/organizationProfileModel.js';

dotenv.config();

// ACDO Data with proper translations
const acdoData = {
  // Organization Profile
  organizationProfile: {
    organizationName: {
      en: 'Asia Community Development Organization (ACDO)',
      per: 'سازمان توسعه جامعه آسیا (ACDO)',
      ps: 'د آسیا د ټولنې پراختیا سازمان (ACDO)'
    },
    registrationNumber: '2014',
    registrationDate: new Date('2014-01-01'),
    registeredWith: {
      en: 'Ministry of Economy of Afghanistan',
      per: 'وزارت اقتصاد افغانستان',
      ps: 'د افغانستان د اقتصاد وزارت'
    },
    address: {
      en: 'ShirPoor - Kabul, Afghanistan',
      per: 'شیرپور - کابل، افغانستان',
      ps: 'شیرپور - کابل، افغانستان'
    },
    profile: {
      en: 'ACDO is an Afghan non-governmental, non-political, and non-profit humanitarian organization established in 2014. Its mission is to provide humanitarian and development assistance to vulnerable, at-risk, and underserved communities throughout Afghanistan.',
      per: 'ACDO یک سازمان بشردوستانه غیردولتی، غیرسیاسی و غیرانتفاعی افغان است که در سال 2014 تأسیس شده است. مأموریت آن ارائه کمک‌های بشردوستانه و توسعه‌ای به جوامع آسیب‌پذیر، در معرض خطر و محروم در سراسر افغانستان است.',
      ps: 'ACDO یو افغان غیردولتي، غیرسیاسي او غیرانتفاعي بشري سازمان دی چې په 2014 کال کې تاسیس شوی. د هغه ماموریت د افغانستان په ټول کې د نازک، د خطر سره مخامخ او محرومو ټولنو ته د بشري او پراختیايي مرستو وړاندې کول دي.'
    },
    approach: {
      en: 'ACDO envisions a balanced, educated, ecologically protected, and socio-culturally conscious Afghan society. The organization aims to transform Afghanistan from a post-war emergency state into a prosperous nation where every individual lives with dignity and pursues their social, economic, and political development.',
      per: 'ACDO یک جامعه افغان متعادل، تحصیل‌کرده، از نظر اکولوژیکی محافظت شده و از نظر اجتماعی-فرهنگی آگاه را تصور می‌کند. این سازمان قصد دارد افغانستان را از حالت اضطراری پس از جنگ به یک ملت مرفه تبدیل کند که در آن هر فرد با کرامت زندگی می‌کند و توسعه اجتماعی، اقتصادی و سیاسی خود را دنبال می‌کند.',
      ps: 'ACDO یو متعادل، زده‌کړه‌یافته، د اکولوژیکي پلوه ساتل شوی او د ټولنیز-کلتوري پلوه پوه افغان ټولنه تصور کوي. سازمان غواړي افغانستان د د جګړې وروسته د اضطراري حالت څخه یو بریالی هېواد ته بدل کړي چې پکې هر فرد د عزت سره ژوند کوي او خپل ټولنیز، اقتصادي او سیاسي پراختیا تعقیبوي.'
    }
  },

  // Programs (Core Competencies)
  programs: [
    {
      name: {
        en: 'Education',
        per: 'آموزش',
        ps: 'زده‌کړه'
      },
      description: {
        en: 'Providing equal education opportunities for everyone, ensuring access to quality education for all children and adults in Afghanistan.',
        per: 'ارائه فرصت‌های آموزشی برابر برای همه، اطمینان از دسترسی به آموزش با کیفیت برای تمام کودکان و بزرگسالان در افغانستان.',
        ps: 'د هرچا لپاره د زده‌کړې د برابرو فرصتونو وړاندې کول، د افغانستان په ټول کې د ټولو ماشومانو او لویانو لپاره د کیفیت لرونکي زده‌کړې لاسرسی تضمین کول.'
      },
      startDate: new Date('2014-01-01'),
      status: 'active'
    },
    {
      name: {
        en: 'Child Protection Services',
        per: 'خدمات حمایت از کودکان',
        ps: 'د ماشومانو د ساتنې خدمات'
      },
      description: {
        en: 'Offering protection and returnee services at critical points such as the Zero point of Islam Qala, ensuring the safety and well-being of children.',
        per: 'ارائه خدمات حفاظت و بازگشت در نقاط بحرانی مانند نقطه صفر اسلام قلعه، اطمینان از ایمنی و رفاه کودکان.',
        ps: 'د اسلام قلعې د صفر نقطې په څیر د بحراني نقطو کې د ساتنې او بیرته راګرځیدونکو خدماتو وړاندې کول، د ماشومانو د امنیت او ښه والي تضمین کول.'
      },
      startDate: new Date('2015-06-01'),
      status: 'active'
    },
    {
      name: {
        en: 'WASH (Water, Sanitation, and Hygiene)',
        per: 'آب، بهداشت و بهداشت',
        ps: 'اوبه، صفایي او روغتیا'
      },
      description: {
        en: 'Implementing water, sanitation, and hygiene facilities for the most vulnerable individuals, improving access to clean water and sanitation.',
        per: 'اجرای تأسیسات آب، بهداشت و بهداشت برای آسیب‌پذیرترین افراد، بهبود دسترسی به آب پاک و بهداشت.',
        ps: 'د ترټولو نازکو کسانو لپاره د اوبو، صفایي او روغتیا د تاسیساتو پلي کول، د پاکو اوبو او صفایي لاسرسی ښه کول.'
      },
      startDate: new Date('2016-03-01'),
      status: 'active'
    },
    {
      name: {
        en: 'Humanitarian Response',
        per: 'پاسخ بشردوستانه',
        ps: 'بشري غبرګون'
      },
      description: {
        en: 'Conducting emergency responses to flood-affected people in provinces like Baghlan, providing immediate relief and support.',
        per: 'انجام پاسخ‌های اضطراری به مردم آسیب‌دیده از سیل در ولایات مانند بغلان، ارائه کمک‌های فوری و پشتیبانی.',
        ps: 'د بغلان په څیر د ولایتونو کې د سیلابونو څخه متاثر شویو خلکو ته د اضطراري غبرګونونو ترسره کول، د فوري مرستو او ملاتړ وړاندې کول.'
      },
      startDate: new Date('2017-01-01'),
      status: 'active'
    },
    {
      name: {
        en: 'Cash Distribution',
        per: 'توزیع نقدی',
        ps: 'د پیسو ویش'
      },
      description: {
        en: 'Distributing cash assistance to the most vulnerable households in various districts, providing direct financial support.',
        per: 'توزیع کمک‌های نقدی به آسیب‌پذیرترین خانوارها در مناطق مختلف، ارائه پشتیبانی مالی مستقیم.',
        ps: 'د مختلفو ولسوالیو کې د ترټولو نازکو کورنیو ته د نغدو مرستو ویش، د مستقیمو مالي ملاتړونو وړاندې کول.'
      },
      startDate: new Date('2018-01-01'),
      status: 'active'
    },
    {
      name: {
        en: 'Agriculture and Food Security',
        per: 'کشاورزی و امنیت غذایی',
        ps: 'کرهڼه او د خوراکي امنیت'
      },
      description: {
        en: 'Supporting agricultural development and food security initiatives to improve livelihoods and food availability.',
        per: 'پشتیبانی از توسعه کشاورزی و ابتکارات امنیت غذایی برای بهبود معیشت و در دسترس بودن غذا.',
        ps: 'د کرهڼې پراختیا او د خوراکي امنیت د پرمختګونو ملاتړ د ژوندانه د ښه کولو او د خوراک د شتون لپاره.'
      },
      startDate: new Date('2019-01-01'),
      status: 'active'
    },
    {
      name: {
        en: 'Livelihoods',
        per: 'معیشت',
        ps: 'ژوندانه'
      },
      description: {
        en: 'Creating sustainable livelihood opportunities for communities, promoting economic empowerment and self-reliance.',
        per: 'ایجاد فرصت‌های معیشتی پایدار برای جوامع، ترویج توانمندسازی اقتصادی و خودکفایی.',
        ps: 'د ټولنو لپاره د پایدارو ژوندانه فرصتونو رامینځته کول، د اقتصادي ځواک ورکولو او ځان بسیاینه ترویج کول.'
      },
      startDate: new Date('2020-01-01'),
      status: 'active'
    }
  ],

  // Focus Areas
  focusAreas: [
    {
      name: {
        en: 'Gender Equality and Social Inclusion',
        per: 'برابری جنسیتی و شمولیت اجتماعی',
        ps: 'د جنسونو برابري او ټولنیز شاملول'
      },
      description: {
        en: 'Promoting gender equality with 48.7% women in the workforce, empowering women and promoting their participation in decision-making processes.',
        per: 'ترویج برابری جنسیتی با 48.7٪ زنان در نیروی کار، توانمندسازی زنان و ترویج مشارکت آنان در فرآیندهای تصمیم‌گیری.',
        ps: 'د 48.7٪ ښځو سره د جنسونو برابري ترویج کول په کارګر ځواک کې، د ښځو ځواک ورکول او د هغوی د ګډون ترویج کول د پریکړو کولو په پروسو کې.'
      },
      status: 'active'
    },
    {
      name: {
        en: 'Rural Development',
        per: 'توسعه روستایی',
        ps: 'کلیوالي پراختیا'
      },
      description: {
        en: 'Focusing on rural areas affected by poverty, conflict, and displacement, implementing small-scale projects in education, healthcare, and infrastructure.',
        per: 'تمرکز بر مناطق روستایی تحت تأثیر فقر، درگیری و آوارگی، اجرای پروژه‌های کوچک در آموزش، مراقبت‌های بهداشتی و زیرساخت.',
        ps: 'د فقر، جګړې او بې کوره والي څخه متاثر شویو کلیوالي سیمو ته تمرکز کول، د زده‌کړې، روغتیايي پاملرنې او زیربناوو کې د کوچنیو پروژو پلي کول.'
      },
      status: 'active'
    },
    {
      name: {
        en: 'Emergency Response',
        per: 'پاسخ اضطراری',
        ps: 'د اضطراري غبرګون'
      },
      description: {
        en: 'Responding to emergencies in conflict and disaster-affected regions, providing immediate humanitarian assistance.',
        per: 'پاسخ به موارد اضطراری در مناطق تحت تأثیر درگیری و فاجعه، ارائه کمک‌های بشردوستانه فوری.',
        ps: 'د جګړې او فاجعه څخه متاثر شویو سیمو کې د اضطراري حالاتو ته غبرګون، د فوري بشري مرستو وړاندې کول.'
      },
      status: 'active'
    }
  ],

  // Executive Team
  teamMembers: [
    {
      name: {
        en: 'Barakatullah Rasooli',
        per: 'برکت‌الله رسولی',
        ps: 'برکت‌الله رسولی'
      },
      position: {
        en: 'Executive Director',
        per: 'مدیر اجرایی',
        ps: 'اجرایوي مدیر'
      },
      role: 'Executive', // Capital E - matches enum
      department: {
        en: 'Executive Management',
        per: 'مدیریت اجرایی',
        ps: 'اجرایوي مدیریت'
      },
      bio: {
        en: 'Executive Director leading ACDO\'s mission to provide humanitarian and development assistance.',
        per: 'مدیر اجرایی که مأموریت ACDO را برای ارائه کمک‌های بشردوستانه و توسعه‌ای رهبری می‌کند.',
        ps: 'اجرایوي مدیر چې د ACDO ماموریت د بشري او پراختیايي مرستو وړاندې کولو لپاره رهبري کوي.'
      },
      featured: true,
      active: true,
      status: 'Published'
    },
    {
      name: {
        en: 'Tahira Masoodi',
        per: 'طاهره مسعودی',
        ps: 'طاهره مسعودی'
      },
      position: {
        en: 'Other', // Not in enum, using default
        per: 'سایر',
        ps: 'نور'
      },
      role: 'Executive', // Capital E - matches enum
      department: {
        en: 'Executive Management',
        per: 'مدیریت اجرایی',
        ps: 'اجرایوي مدیریت'
      },
      bio: {
        en: 'Deputy Executive Director supporting organizational leadership and strategic planning.',
        per: 'معاون مدیر اجرایی که از رهبری سازمانی و برنامه‌ریزی استراتژیک پشتیبانی می‌کند.',
        ps: 'د اجرایوي مدیر معاون چې د سازماني رهبرۍ او استراتژیکي پلان جوړونې ملاتړ کوي.'
      },
      featured: true,
      active: true,
      status: 'Published'
    },
    {
      name: {
        en: 'Najeebullah Qadri',
        per: 'نجیب‌الله قادری',
        ps: 'نجیب‌الله قادری'
      },
      position: {
        en: 'Other', // Not in enum, using default
        per: 'سایر',
        ps: 'نور'
      },
      role: 'Executive', // Capital E - matches enum
      department: {
        en: 'Advisory',
        per: 'مشاوره',
        ps: 'سلاکاره'
      },
      bio: {
        en: 'Senior Advisor providing strategic guidance and expertise to ACDO programs.',
        per: 'مشاور ارشد که راهنمایی استراتژیک و تخصص را به برنامه‌های ACDO ارائه می‌دهد.',
        ps: 'لوی سلاکار چې د ACDO پروګرامونو ته استراتژیکي لارښود او تخصص وړاندې کوي.'
      },
      featured: true,
      active: true,
      status: 'Published'
    },
    {
      name: {
        en: 'Sultan Aziz Karokhail',
        per: 'سلطان عزیز کروخیل',
        ps: 'سلطان عزیز کروخیل'
      },
      position: {
        en: 'Program Manager',
        per: 'مدیر برنامه',
        ps: 'د پروګرام مدیر'
      },
      role: 'Management', // Using Management instead of Executive
      department: {
        en: 'Programs',
        per: 'برنامه‌ها',
        ps: 'پروګرامونه'
      },
      bio: {
        en: 'Program Manager overseeing implementation of ACDO\'s development and humanitarian programs.',
        per: 'مدیر برنامه که اجرای برنامه‌های توسعه و بشردوستانه ACDO را نظارت می‌کند.',
        ps: 'د پروګرام مدیر چې د ACDO د پراختیا او بشري پروګرامونو پلي کول کنترول کوي.'
      },
      featured: true,
      active: true,
      status: 'Published'
    }
  ],

  // News/Updates
  news: [
    {
      title: {
        en: 'ACDO Expands Operations Across Afghanistan',
        per: 'ACDO عملیات خود را در سراسر افغانستان گسترش می‌دهد',
        ps: 'ACDO د افغانستان په ټول کې عملیات پراخوي'
      },
      content: {
        en: 'ACDO has expanded its operational footprint, establishing 15 regional and provincial offices across Afghanistan. The organization has diversified its programming to include agriculture, food security, livelihoods, WASH, and emergency response efforts.',
        per: 'ACDO دامنه عملیاتی خود را گسترش داده و 15 دفتر منطقه‌ای و ولایتی در سراسر افغانستان ایجاد کرده است. این سازمان برنامه‌های خود را متنوع کرده و شامل کشاورزی، امنیت غذایی، معیشت، WASH و تلاش‌های پاسخ اضطراری شده است.',
        ps: 'ACDO خپل عملیاتي دامنه پراخ کړی او د افغانستان په ټول کې 15 سیمه‌ایز او ولایتي دفترونه رامینځته کړي. سازمان خپل پروګرامونه متنوع کړي او کرهڼه، د خوراکي امنیت، ژوندانه، WASH او د اضطراري غبرګون هڅې شاملې کړي.'
      },
      status: 'Published',
      featured: true
    },
    {
      title: {
        en: 'Gender Equality Milestone: 48.7% Women in Workforce',
        per: 'نقطه عطف برابری جنسیتی: 48.7٪ زنان در نیروی کار',
        ps: 'د جنسونو د برابري مهمه نقطه: 48.7٪ ښځې په کارګر ځواک کې'
      },
      content: {
        en: 'ACDO has made significant strides in gender equality, with 48.7% of its workforce being women. Empowering women and promoting their participation in decision-making processes has become a central component of ACDO\'s programs.',
        per: 'ACDO در برابری جنسیتی پیشرفت قابل توجهی داشته است و 48.7٪ نیروی کار آن را زنان تشکیل می‌دهند. توانمندسازی زنان و ترویج مشارکت آنان در فرآیندهای تصمیم‌گیری به یک مؤلفه مرکزی برنامه‌های ACDO تبدیل شده است.',
        ps: 'ACDO د جنسونو په برابري کې مهم پرمختګونه کړي دي او 48.7٪ د هغه کارګر ځواک ښځې دي. د ښځو ځواک ورکول او د هغوی د ګډون ترویج کول د پریکړو کولو په پروسو کې د ACDO د پروګرامونو مرکزي برخه شوې ده.'
      },
      status: 'Published',
      featured: true
    }
  ],

  // Events
  events: [
    {
      title: {
        en: 'Emergency Response to Flood-Affected Communities in Baghlan',
        per: 'پاسخ اضطراری به جوامع آسیب‌دیده از سیل در بغلان',
        ps: 'د بغلان کې د سیلابونو څخه متاثر شویو ټولنو ته د اضطراري غبرګون'
      },
      description: {
        en: 'ACDO is conducting emergency response operations to provide immediate relief and support to flood-affected communities in Baghlan province.',
        per: 'ACDO در حال انجام عملیات پاسخ اضطراری برای ارائه کمک و پشتیبانی فوری به جوامع آسیب‌دیده از سیل در ولایت بغلان است.',
        ps: 'ACDO د بغلان ولایت کې د سیلابونو څخه متاثر شویو ټولنو ته د فوري مرستو او ملاتړ وړاندې کولو لپاره د اضطراري غبرګون عملیات ترسره کوي.'
      },
      location: {
        en: 'Baghlan Province',
        per: 'ولایت بغلان',
        ps: 'بغلان ولایت'
      },
      eventDate: new Date('2024-06-15'),
      status: 'past'
    },
    {
      title: {
        en: 'Child Protection Services at Islam Qala Zero Point',
        per: 'خدمات حمایت از کودکان در نقطه صفر اسلام قلعه',
        ps: 'د اسلام قلعې د صفر نقطې کې د ماشومانو د ساتنې خدمات'
      },
      description: {
        en: 'ACDO is providing protection and returnee services at the critical point of Islam Qala Zero Point, ensuring the safety and well-being of children.',
        per: 'ACDO در نقطه بحرانی نقطه صفر اسلام قلعه خدمات حفاظت و بازگشت ارائه می‌دهد و ایمنی و رفاه کودکان را تضمین می‌کند.',
        ps: 'ACDO د اسلام قلعې د صفر د بحراني نقطې کې د ساتنې او بیرته راګرځیدونکو خدمات وړاندې کوي او د ماشومانو د امنیت او ښه والي تضمین کوي.'
      },
      location: {
        en: 'Islam Qala',
        per: 'اسلام قلعه',
        ps: 'اسلام قلعه'
      },
      eventDate: new Date('2024-08-20'),
      status: 'ongoing'
    }
  ],

  // FAQs
  faqs: [
    {
      question: {
        en: 'What is ACDO?',
        per: 'ACDO چیست؟',
        ps: 'ACDO څه دی؟'
      },
      answer: {
        en: 'ACDO is an Afghan non-governmental, non-political, and non-profit humanitarian organization established in 2014. Its mission is to provide humanitarian and development assistance to vulnerable, at-risk, and underserved communities throughout Afghanistan.',
        per: 'ACDO یک سازمان بشردوستانه غیردولتی، غیرسیاسی و غیرانتفاعی افغان است که در سال 2014 تأسیس شده است. مأموریت آن ارائه کمک‌های بشردوستانه و توسعه‌ای به جوامع آسیب‌پذیر، در معرض خطر و محروم در سراسر افغانستان است.',
        ps: 'ACDO یو افغان غیردولتي، غیرسیاسي او غیرانتفاعي بشري سازمان دی چې په 2014 کال کې تاسیس شوی. د هغه ماموریت د افغانستان په ټول کې د نازک، د خطر سره مخامخ او محرومو ټولنو ته د بشري او پراختیايي مرستو وړاندې کول دي.'
      },
      category: 'general',
      status: 'Published'
    },
    {
      question: {
        en: 'What programs does ACDO offer?',
        per: 'ACDO چه برنامه‌هایی ارائه می‌دهد؟',
        ps: 'ACDO کوم پروګرامونه وړاندې کوي؟'
      },
      answer: {
        en: 'ACDO offers programs in Education, Child Protection Services, WASH (Water, Sanitation, and Hygiene), Humanitarian Response, Cash Distribution, Agriculture and Food Security, and Livelihoods.',
        per: 'ACDO برنامه‌هایی در زمینه آموزش، خدمات حمایت از کودکان، WASH (آب، بهداشت و بهداشت)، پاسخ بشردوستانه، توزیع نقدی، کشاورزی و امنیت غذایی و معیشت ارائه می‌دهد.',
        ps: 'ACDO د زده‌کړې، د ماشومانو د ساتنې خدماتو، WASH (اوبه، صفایي او روغتیا)، بشري غبرګون، د پیسو ویش، کرهڼه او د خوراکي امنیت او ژوندانه په برخه کې پروګرامونه وړاندې کوي.'
      },
      category: 'programs',
      status: 'Published'
    },
    {
      question: {
        en: 'How can I contact ACDO?',
        per: 'چگونه می‌توانم با ACDO تماس بگیرم؟',
        ps: 'زه څنګه کولی شم د ACDO سره اړیکه ونیسم؟'
      },
      answer: {
        en: 'You can contact ACDO at info@acdo.org or call (+93) 730906667. The office is located in ShirPoor - Kabul, Afghanistan.',
        per: 'می‌توانید با ACDO از طریق info@acdo.org تماس بگیرید یا با شماره (+93) 730906667 تماس بگیرید. دفتر در شیرپور - کابل، افغانستان واقع شده است.',
        ps: 'تاسو کولی شئ د ACDO سره د info@acdo.org له لارې اړیکه ونیسئ یا د (+93) 730906667 شمیرې ته زنګ ووهئ. دفتر د شیرپور - کابل، افغانستان کې موقعیت لري.'
      },
      category: 'contact',
      status: 'Published'
    }
  ]
};

// Seed functions
const seedOrganizationProfile = async () => {
  try {
    const existing = await OrganizationProfile.findOne();
    if (existing) {
      console.log('ℹ️  Organization profile already exists, updating...');
      await OrganizationProfile.findOneAndUpdate({}, acdoData.organizationProfile, { upsert: true });
      console.log('✅ Organization profile updated');
    } else {
      await OrganizationProfile.create(acdoData.organizationProfile);
      console.log('✅ Organization profile created');
    }
  } catch (error) {
    console.error('❌ Error seeding organization profile:', error.message);
  }
};

const seedPrograms = async () => {
  try {
    let count = 0;
    for (const program of acdoData.programs) {
      const existing = await Program.findOne({ 'name.en': program.name.en });
      if (existing) {
        console.log(`  ⏭️  Program already exists: ${program.name.en}`);
        continue;
      }
      await Program.create(program);
      count++;
    }
    console.log(`✅ Seeded ${count} programs`);
  } catch (error) {
    console.error('❌ Error seeding programs:', error.message);
  }
};

const seedFocusAreas = async () => {
  try {
    let count = 0;
    for (const focusArea of acdoData.focusAreas) {
      const existing = await FocusArea.findOne({ 'name.en': focusArea.name.en });
      if (existing) {
        console.log(`  ⏭️  Focus area already exists: ${focusArea.name.en}`);
        continue;
      }
      await FocusArea.create(focusArea);
      count++;
    }
    console.log(`✅ Seeded ${count} focus areas`);
  } catch (error) {
    console.error('❌ Error seeding focus areas:', error.message);
  }
};

const seedTeamMembers = async () => {
  try {
    let count = 0;
    for (const member of acdoData.teamMembers) {
      const existing = await TeamMember.findOne({
        'name.en': member.name.en
      });
      if (existing) {
        console.log(`  ⏭️  Team member already exists: ${member.name.en}`);
        continue;
      }
      await TeamMember.create(member);
      count++;
    }
    console.log(`✅ Seeded ${count} team members`);
  } catch (error) {
    console.error('❌ Error seeding team members:', error.message);
  }
};

const seedNews = async () => {
  try {
    let count = 0;
    for (const newsItem of acdoData.news) {
      const existing = await News.findOne({ 'title.en': newsItem.title.en });
      if (existing) {
        console.log(`  ⏭️  News already exists: ${newsItem.title.en}`);
        continue;
      }
      await News.create({
        ...newsItem,
        publishDate: new Date(),
        publishBy: 'ACDO'
      });
      count++;
    }
    console.log(`✅ Seeded ${count} news items`);
  } catch (error) {
    console.error('❌ Error seeding news:', error.message);
  }
};

const seedEvents = async () => {
  try {
    let count = 0;
    for (const event of acdoData.events) {
      const existing = await Event.findOne({ 'title.en': event.title.en });
      if (existing) {
        console.log(`  ⏭️  Event already exists: ${event.title.en}`);
        continue;
      }
      await Event.create({
        ...event,
        startTime: '09:00 AM',
        endTime: '05:00 PM'
      });
      count++;
    }
    console.log(`✅ Seeded ${count} events`);
  } catch (error) {
    console.error('❌ Error seeding events:', error.message);
  }
};

const seedFAQs = async () => {
  try {
    let count = 0;
    for (const faq of acdoData.faqs) {
      const existing = await FAQ.findOne({ 'question.en': faq.question.en });
      if (existing) {
        console.log(`  ⏭️  FAQ already exists: ${faq.question.en}`);
        continue;
      }
      await FAQ.create(faq);
      count++;
    }
    console.log(`✅ Seeded ${count} FAQs`);
  } catch (error) {
    console.error('❌ Error seeding FAQs:', error.message);
  }
};

// Main seeding function
const seedACDOData = async () => {
  try {
    console.log('🌱 Starting ACDO data seeding...\n');
    
    await connectDB();
    console.log('✅ Connected to database\n');

    await seedOrganizationProfile();
    await seedPrograms();
    await seedFocusAreas();
    await seedTeamMembers();
    await seedNews();
    await seedEvents();
    await seedFAQs();

    console.log('\n🎉 ACDO data seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding ACDO data:', error);
    process.exit(1);
  }
};

// Run the seeder
seedACDOData();

