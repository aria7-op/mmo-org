import mongoose from 'mongoose';
import Program from './models/Program.js';
import dotenv from 'dotenv';

dotenv.config();

const seedPrograms = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ngo-website', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log('Connected to MongoDB');

        // Clear existing programs
        await Program.deleteMany({});
        console.log('Cleared existing programs');

        // Seed programs data
        const programs = [
            {
                title: {
                    en: 'SITC - Stay in International Training Center',
                    dr: 'SITC - مرکز آموزشی بین‌المللی اقامت',
                    ps: 'SITC - د نړیالو تربیه کور داخلی'
                },
                description: {
                    en: 'Empowering professionals through world-class training and education',
                    dr: 'توانمندسازی حرفه‌ایان از طریق آموزش و تعلیم در سطح جهانی',
                    ps: 'په نړیالو کې د نړیالو تربیه کولو توانمندول'
                },
                overview: {
                    en: 'SITC is a premier training center dedicated to building capacity and empowering professionals across Afghanistan. We offer comprehensive training programs that combine international standards with local relevance, ensuring our participants are equipped to meet challenges of today\'s dynamic work environment.',
                    dr: 'SITC یک مرکز آموزشی برجسته است که به ساختن ظرفیت و توانمندسازی حرفه‌ایان در سراسر افغانستان اختصاص دارد. ما برنامه‌های آموزشی جامع ارائه می‌دهیم که استانداردهای بین‌المللی را با ارتباط محلی ترکیب می‌کند و اطمینان حاصل می‌کنیم که شرکت‌کنندگان ما برای مقابله با چالش‌های محیط کاری پویای امروز مجهز باشند.',
                    ps: 'SITC یو مشهور تربیه مرکز دی چی چې د افغانستان په ټولو کې د ظرفیت جوړولو او د نړیالو توانمندولو لپاره ځان لړی دی. مونږ جامع تربیه پروګرام وړاندې چی نړیالو استاندارده سره د محلي اړیکه سره یوړی کوي او ډاډی کو چې مونږ د شرکتوالو کولی شئی په اوسني په پړو کاري چاپيريالو کي چمت سره وي.'
                },
                slug: 'sitc',
                readMoreLink: {
                    en: 'https://sitc.mmo.org.af',
                    dr: 'https://sitc.mmo.org.af',
                    ps: 'https://sitc.mmo.org.af'
                },
                features: [
                    {
                        icon: 'fas fa-graduation-cap',
                        title: {
                            en: 'Professional Training',
                            dr: 'آموزش حرفه‌ای',
                            ps: 'حرفه ای تربیه'
                        },
                        description: {
                            en: 'Industry-relevant courses designed by international experts',
                            dr: 'دوره‌های مرتبط با صنعت که توسط متخصصان بین‌المللی طراحی شده‌اند',
                            ps: 'د صنعت سره اړی کورسونه چې نړیالو متخصصانو لخوا طراحی کړي'
                        }
                    },
                    {
                        icon: 'fas fa-certificate',
                        title: {
                            en: 'Certification Programs',
                            dr: 'برنامه‌های گواهینامه',
                            ps: 'سندیزه پروګرام'
                        },
                        description: {
                            en: 'Internationally recognized certifications upon completion',
                            dr: 'گواهینامه‌های شناخته شده بین‌المللی پس از اتمام',
                            ps: 'د بشپړولو وروسته نړیالو منل شناخت سندیزه'
                        }
                    },
                    {
                        icon: 'fas fa-users',
                        title: {
                            en: 'Expert Instructors',
                            dr: 'مربیان متخصص',
                            ps: 'متخصص مربیان'
                        },
                        description: {
                            en: 'Learn from experienced professionals and industry leaders',
                            dr: 'از حرفه‌ایان باتجربه و رهبران صنعت یاد بگیرید',
                            ps: 'د تجربه لرو نړیالو او صنعت مشرانو څخه زده'
                        }
                    },
                    {
                        icon: 'fas fa-globe',
                        title: {
                            en: 'Global Standards',
                            dr: 'استانداردهای جهانی',
                            ps: 'نړیالو استاندارده'
                        },
                        description: {
                            en: 'Curriculum aligned with international best practices',
                            dr: 'برنامه درسی همسو با بهترین شیوه‌های بین‌المللی',
                            ps: 'کریکولم سره د نړیالو غوره عملونو سره یوړی شوی'
                        }
                    }
                ],
                impacts: [
                    {
                        number: {
                            en: '5,000+',
                            dr: '۵,۰۰۰+',
                            ps: '۵,۰۰۰+'
                        },
                        label: {
                            en: 'Trainees',
                            dr: 'آموزش‌دیدگان',
                            ps: 'تربیته شوي'
                        }
                    },
                    {
                        number: {
                            en: '150+',
                            dr: '۱۵۰+',
                            ps: '۱۵۰+'
                        },
                        label: {
                            en: 'Courses',
                            dr: 'دوره‌ها',
                            ps: 'کورسونه'
                        }
                    },
                    {
                        number: {
                            en: '95%',
                            dr: '۹۵٪',
                            ps: '۹۵٪'
                        },
                        label: {
                            en: 'Satisfaction Rate',
                            dr: 'نرخ رضایت',
                            ps: 'رضایت نرخ'
                        }
                    },
                    {
                        number: {
                            en: '50+',
                            dr: '۵۰+',
                            ps: '۵۰+'
                        },
                        label: {
                            en: 'Expert Instructors',
                            dr: 'مربیان متخصص',
                            ps: 'متخصص مربیان'
                        }
                    }
                ],
                isActive: true,
                order: 1
            },
            {
                title: {
                    en: 'TABAAN - Technical and Business Advisory Network',
                    dr: 'تابان - شبکه مشاوره فنی و تجاری',
                    ps: 'تابان - تخنیکي او سوداګري مشورتي شبکه'
                },
                description: {
                    en: 'Connecting businesses with expert technical and business advisory services',
                    dr: 'اتصال کسب‌وکارها با خدمات مشاوره فنی و تجاری متخصص',
                    ps: 'سوداګريو د متخصص تخنیکي او سوداګري مشورو خدماتو سره يوړي کول'
                },
                overview: {
                    en: 'TABAAN serves as a bridge between businesses and professional expertise, offering comprehensive advisory services that help organizations navigate challenges and seize opportunities. Our network of experts provides tailored solutions in technical, financial, and operational domains.',
                    dr: 'تابان به عنوان پلی بین کسب‌وکارها و تخصص حرفه‌ای عمل می‌کند و خدمات مشاوره جامع ارائه می‌دهد که به سازمان‌ها کمک می‌کند تا چالش‌ها را پشت سر گذاشته و از فرصت‌ها استفاده کنند. شبکه متخصصان ما راه‌حل‌های سفارشی در حوزه‌های فنی، مالی و عملیاتی ارائه می‌دهد.',
                    ps: 'تابان د سوداګريو او حرفه ای تخصص تر منځن پل په توګه کار کوي او جامع مشورو خدمات وړاندې چی سوداګريو ته د چالشونو لارې کولو او د فرصتونو څخه د کارولو لپاره مرسته کوي. د متخصصانو شبکه مونږ د تخنیکي، مالي او عملیاتي ساحو کې دودیزه حل لارې کوي.'
                },
                slug: 'taaban',
                readMoreLink: {
                    en: 'https://taaban.mmo.org.af',
                    dr: 'https://taaban.mmo.org.af',
                    ps: 'https://taaban.mmo.org.af'
                },
                features: [
                    {
                        icon: 'fas fa-handshake',
                        title: {
                            en: 'Business Advisory',
                            dr: 'مشاوره تجاری',
                            ps: 'سوداګري مشوره'
                        },
                        description: {
                            en: 'Strategic guidance for business growth and development',
                            dr: 'راهنمایی استراتژیک برای رشد و توسعه کسب‌وکار',
                            ps: 'د سوداګري وده او پراختیال لپاره استراتژیک لارړنی'
                        }
                    },
                    {
                        icon: 'fas fa-cogs',
                        title: {
                            en: 'Technical Support',
                            dr: 'پشتیبانی فنی',
                            ps: 'تخنیکي ملات'
                        },
                        description: {
                            en: 'Expert technical solutions for operational challenges',
                            dr: 'راه‌حل‌های فنی متخصص برای چالش‌های عملیاتی',
                            ps: 'د عملیاتي چالشونو لپاره متخصص تخنیکي حل'
                        }
                    },
                    {
                        icon: 'fas fa-chart-line',
                        title: {
                            en: 'Market Analysis',
                            dr: 'تحلیل بازار',
                            ps: 'بازار تحلیل'
                        },
                        description: {
                            en: 'Comprehensive market research and insights',
                            dr: 'تحقیق و بینش جامع بازار',
                            ps: 'جامع بازار څیړنه او پوهنی'
                        }
                    }
                ],
                impacts: [
                    {
                        number: {
                            en: '200+',
                            dr: '۲۰۰+',
                            ps: '۲۰۰+'
                        },
                        label: {
                            en: 'Businesses Supported',
                            dr: 'کسب‌وکارهای پشتیبانی شده',
                            ps: 'ملات شوي سوداګري'
                        }
                    },
                    {
                        number: {
                            en: '1,000+',
                            dr: '۱,۰۰۰+',
                            ps: '۱,۰۰۰+'
                        },
                        label: {
                            en: 'Advisory Sessions',
                            dr: 'جلسات مشاوره',
                            ps: 'مشوره ناستي'
                        }
                    },
                    {
                        number: {
                            en: '85%',
                            dr: '۸۵٪',
                            ps: '۸۵٪'
                        },
                        label: {
                            en: 'Success Rate',
                            dr: 'نرخ موفقیت',
                            ps: 'بریايلي نرخ'
                        }
                    }
                ],
                isActive: true,
                order: 2
            },
            {
                title: {
                    en: 'Stay in Afghanistan',
                    dr: 'اقامت در افغانستان',
                    ps: 'په افغانستان کې پاتې'
                },
                description: {
                    en: 'Empowering youth to build their future in Afghanistan',
                    dr: 'توانمندسازی جوانان برای ساختن آینده‌شان در افغانستان',
                    ps: 'د افغانستان کې د خپل راتلونکي جوړولو لپاره د ځوانانو توانمندول'
                },
                overview: {
                    en: 'Stay in Afghanistan is a comprehensive program designed to retain and develop local talent, providing opportunities for Afghan youth to contribute to their country\'s growth while building successful careers. We offer mentorship, training, and employment pathways.',
                    dr: 'اقامت در افغانستان یک برنامه جامع است که برای حفظ و توسعه استعداد محلی طراحی شده و فرصت‌هایی را برای جوانان افغان فراهم می‌کند تا به رشد کشور خود کمک کنند در حالی که حرفه‌های موفق می‌سازند. ما مربیگری، آموزش و مسیرهای شغلی ارائه می‌دهیم.',
                    ps: 'په افغانستان کې پاتې یو جامع پروګرام دی چی د ځایی استعداد ساتلو او پراختیال لپاره طراحی شوی او د افغان ځوانانو لپاره فرصتونه وړاندې چی د خپل هېواد راتلونکي کې مرسته کوي او بریالې کیری. مونږ مشوره، تربیه او دندن لارې وړوو.'
                },
                slug: 'stay-in-afghanistan',
                readMoreLink: {
                    en: 'https://stayin.mmo.org.af',
                    dr: 'https://stayin.mmo.org.af',
                    ps: 'https://stayin.mmo.org.af'
                },
                features: [
                    {
                        icon: 'fas fa-user-graduate',
                        title: {
                            en: 'Youth Development',
                            dr: 'توسعه جوانان',
                            ps: 'ځوانان وده'
                        },
                        description: {
                            en: 'Comprehensive development programs for young Afghans',
                            dr: 'برنامه‌های توسعه جامع برای جوانان افغان',
                            ps: 'د افغان ځوانانو لپاره جامع وده پروګرام'
                        }
                    },
                    {
                        icon: 'fas fa-briefcase',
                        title: {
                            en: 'Career Guidance',
                            dr: 'راهنمایی شغلی',
                            ps: 'دندن لارړنی'
                        },
                        description: {
                            en: 'Professional career counseling and planning',
                            dr: 'مشاوره و برنامه‌ریزی شغلی حرفه‌ای',
                            ps: 'حرفه ای دندن مشوره او پلان جوړونه'
                        }
                    },
                    {
                        icon: 'fas fa-users',
                        title: {
                            en: 'Mentorship Network',
                            dr: 'شبکه مربیگری',
                            ps: 'مشوره شبکه'
                        },
                        description: {
                            en: 'Connect with experienced professionals and mentors',
                            dr: 'با حرفه‌ایان باتجربه و مربیان ارتباط برقرار کنید',
                            ps: 'د تجربه لرو حرفه ایانو او مشورانو سره یوړی کول'
                        }
                    }
                ],
                impacts: [
                    {
                        number: {
                            en: '10,000+',
                            dr: '۱۰,۰۰۰+',
                            ps: '۱۰,۰۰۰+'
                        },
                        label: {
                            en: 'Youth Reached',
                            dr: 'جوانان تحت پوشش',
                            ps: 'رسیدي ځوانان'
                        }
                    },
                    {
                        number: {
                            en: '500+',
                            dr: '۵۰۰+',
                            ps: '۵۰۰+'
                        },
                        label: {
                            en: 'Jobs Created',
                            dr: 'شغل‌های ایجاد شده',
                            ps: 'جوړي شوي دندن'
                        }
                    },
                    {
                        number: {
                            en: '90%',
                            dr: '۹۰٪',
                            ps: '۹۰٪'
                        },
                        label: {
                            en: 'Retention Rate',
                            dr: 'نرخ حفظ',
                            ps: 'ساتل نرخ'
                        }
                    }
                ],
                isActive: true,
                order: 3
            },
            {
                title: {
                    en: 'Emergency Response',
                    dr: 'پاسخ اضطراری',
                    ps: 'ضریعت پاسخ'
                },
                description: {
                    en: 'Rapid response to humanitarian crises and natural disasters',
                    dr: 'پاسخ سریع به بحران‌های بشردوستانه و بلایای طبیعی',
                    ps: 'د بشري بحرانونو او طبيعي بلايانو لپاره چټک پاسخ'
                },
                overview: {
                    en: 'Emergency Response program provides immediate assistance during crises, delivering essential supplies, medical aid, and shelter to affected communities. Our rapid deployment teams work 24/7 to save lives and support recovery efforts across Afghanistan.',
                    dr: 'برنامه پاسخ اضطراری کمک فوری در طول بحران‌ها ارائه می‌دهد، لوازم ضروری، کمک‌های پزشکی و پناهگاه را به جوامع آسیب‌دیده تحویل می‌دهد. تیم‌های استقرار سریع ما ۲۴/۷ کار می‌کنند تا جان‌ها را نجات دهند و از تلاش‌های بازیابی در سراسر افغانستان حمایت کنند.',
                    ps: 'ضریعت پاسخ پروګرام بحران په جريان کې فوری مرسته کوي، ضروري اسباب، طبي مرسته او پناهگ د اغيزو شويو ټولو ته وړي. د مونږ چټک deployment ټیمونه ۲۴/۷ کار کوي چې ژونې وساتل شي او د افغانستان په ټولو کې د بيا رغونې هڅوونو ته ملات وکړي.'
                },
                slug: 'emergency-response',
                readMoreLink: {
                    en: 'https://emergency.mmo.org.af',
                    dr: 'https://emergency.mmo.org.af',
                    ps: 'https://emergency.mmo.org.af'
                },
                features: [
                    {
                        icon: 'fas fa-ambulance',
                        title: {
                            en: 'Rapid Deployment',
                            dr: 'استقرار سریع',
                            ps: 'چټک deployment'
                        },
                        description: {
                            en: '24/7 emergency response teams ready for immediate deployment',
                            dr: 'تیم‌های پاسخ اضطراری ۲۴/۷ آماده استقرار فوری',
                            ps: '۲۴/۷ ضریعت پاسخ ټیمونه چې د فوري deployment لپاره چمت دي'
                        }
                    },
                    {
                        icon: 'fas fa-first-aid',
                        title: {
                            en: 'Medical Aid',
                            dr: 'کمک پزشکی',
                            ps: 'طبي مرسته'
                        },
                        description: {
                            en: 'Emergency medical care and supplies distribution',
                            dr: 'مراقبت‌های پزشکی اضطراری و توزیع لوازم',
                            ps: 'ضریعت طبي پاملنه او اسباب ویشل'
                        }
                    },
                    {
                        icon: 'fas fa-home',
                        title: {
                            en: 'Shelter Support',
                            dr: 'پشتیبانی پناهگاه',
                            ps: 'پناهگ ملات'
                        },
                        description: {
                            en: 'Temporary shelter and housing for displaced families',
                            dr: 'پناهگاه موقت و مسکن برای خانواده‌های آواره',
                            ps: 'د بېړه شويو کورنيو لپاره موقت پناهگ او کور'
                        }
                    }
                ],
                impacts: [
                    {
                        number: {
                            en: '50,000+',
                            dr: '۵۰,۰۰۰+',
                            ps: '۵۰,۰۰۰+'
                        },
                        label: {
                            en: 'People Assisted',
                            dr: 'افراد کمک شده',
                            ps: 'مرسته شوي خلک'
                        }
                    },
                    {
                        number: {
                            en: '100+',
                            dr: '۱۰۰+',
                            ps: '۱۰۰+'
                        },
                        label: {
                            en: 'Emergency Missions',
                            dr: 'مأموریت‌های اضطراری',
                            ps: 'ضریعت ماموريتونه'
                        }
                    },
                    {
                        number: {
                            en: '72hrs',
                            dr: '۷۲ساعت',
                            ps: '۷۲ساعته'
                        },
                        label: {
                            en: 'Response Time',
                            dr: 'زمان پاسخ',
                            ps: 'پاسخ وخت'
                        }
                    }
                ],
                isActive: true,
                order: 4
            }
        ];

        // Insert programs
        await Program.insertMany(programs);
        console.log('Programs seeded successfully!');

        // Disconnect from MongoDB
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');

    } catch (error) {
        console.error('Error seeding programs:', error);
        process.exit(1);
    }
};

// Run the seed function
seedPrograms();
