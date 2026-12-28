// ===== Course Data - עסק ללא מתחרים =====
// Shared data for hub, detail pages, and LMS player

const SEMINARS = [
    {
        title: 'סמינר לקהל הרחב ״עסק ללא מתחרים״',
        shortDescription: 'הכירו את השיטה האטומית והעקרונות המרכזיים לבניית עסק ללא מתחרים',
        description: 'סמינר פתיחה מרתק שמציג את השיטה האטומית ומלמד כיצד לבנות עסק שמתנהל מחוץ לתחרות. תגלו את העקרונות שהופכים בעל עסק רגיל לאוטוריטה בתחומו.',
        icon: 'fa-rocket',
        parts: [
            { title: 'חלק א׳', videoId: '3m_uXrZ3tu0', origVideoId: 'xiOdeSKL5yQ' },
            { title: 'חלק ב׳', videoId: 'qTAghibkbvY', origVideoId: 'g6274N0WWHY' }
        ],
        presentationUrl: 'https://docs.google.com/presentation/d/166_NWujaCTtYkGfJYD5RXSKn5wdpXjku/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true'
    },
    {
        title: 'השיטה האטומית',
        shortDescription: 'העקרונות המדעיים מאחורי השיטה האטומית לצמיחה עסקית',
        description: 'צלילה עמוקה לתוך המתודולוגיה האטומית — איך כל רכיב בעסק שלכם מתחבר למערכת אחת חזקה שמייצרת תוצאות מצטברות ובלתי ניתנות לחיקוי.',
        icon: 'fa-atom',
        parts: [
            { title: 'חלק א׳', videoId: 'K-l5LC_jWmk', origVideoId: 'Nmmc2UQ2Iwc' },
            { title: 'חלק ב׳', videoId: 'HKJxIPSa-Gk', origVideoId: 'ii2h4PKEgjo' },
            { title: 'חלק ג׳', videoId: 'sHv9IOc81io', origVideoId: 'CHEQ8f9b3Is' }
        ],
        presentationUrl: 'https://docs.google.com/presentation/d/15FbVFGGLNopX36WAfirzP-5dE3kU0WPj/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true'
    },
    {
        title: 'בורות וסולמות',
        shortDescription: 'זיהוי המלכודות והמנופים בדרך להצלחה עסקית',
        description: 'למדו לזהות את ה"בורות" שמפילים עסקים ואת ה"סולמות" שמאיצים צמיחה. סמינר פרקטי שמלמד איך לנווט נכון בין הטעויות הנפוצות לבין ההזדמנויות האמיתיות.',
        icon: 'fa-chess',
        parts: [
            { title: 'חלק א׳', videoId: 'e3mRuRDm74w', origVideoId: 'tQXFIkvkk6o' },
            { title: 'חלק ב׳', videoId: 'ATZP0Sacmew', origVideoId: '1Z0_hcg0qbE' },
            { title: 'חלק ג׳', videoId: 'DqaEY1wS8uY', origVideoId: 'Mqe-0arFscQ' }
        ],
        presentationUrl: 'https://docs.google.com/presentation/d/1RSKMFIIMcEBUzWgLHJaksYEsb3BipKSi/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true'
    },
    {
        title: 'בחירת מסע לקוח',
        shortDescription: 'עיצוב מסע הלקוח המושלם מגילוי ועד רכישה',
        description: 'סמינר ממוקד על תכנון ובניית מסע לקוח שמוביל בצורה טבעית מחשיפה ראשונית ועד להמרה. תלמדו לבחור את המסלול הנכון עבור העסק והקהל שלכם.',
        icon: 'fa-route',
        parts: [
            { title: 'הסמינר המלא', videoId: '_wQYqOIFedE', origVideoId: 'ylLhKHfgb38' }
        ],
        presentationUrl: 'https://docs.google.com/presentation/d/16ES-WJqyOC4-qMiJvtrowNXrgDDWznN6/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true'
    },
    {
        title: 'פרוטוקול הפידבק האטומי',
        shortDescription: 'מערכת פידבק מתקדמת לשיפור מתמיד של העסק',
        description: 'גלו את הפרוטוקול המובנה לאיסוף, ניתוח ויישום פידבק שמאפשר לכם לשפר את העסק בצורה מתמדת ומדויקת. מהלקוחות, מהשוק ומהנתונים.',
        icon: 'fa-comments',
        parts: [
            { title: 'חלק א׳', videoId: 'xNVqZr6JVZw', origVideoId: 'lD9oHPWa6JY' },
            { title: 'חלק ב׳', videoId: 'v4HGsbJex60', origVideoId: 'fpemqwGE_Es' }
        ],
        presentationUrl: 'https://docs.google.com/presentation/d/1HR86z6rZb4ugzyUSlSNy3sHdWbGBjc6z/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true'
    },
    {
        title: 'היום שאחרי: ממוצר למהפכה',
        shortDescription: 'המעבר ממוצר בודד למהפכה שלמה בשוק',
        description: 'מה קורה אחרי שבניתם מוצר מנצח? סמינר שמלמד איך להפוך מוצר בודד לתנועה שלמה — מותג שמוביל שינוי, קהילה שצומחת, ומהפכה שמשנה את השוק.',
        icon: 'fa-flag',
        parts: [
            { title: 'חלק א׳', videoId: 'BhNx_uIK5Pk', origVideoId: '_bZtgSCxOPo' },
            { title: 'חלק ב׳', videoId: 'pTpSAv8Xaj0', origVideoId: 'yPeOpn09dY8' }
        ],
        presentationUrl: 'https://docs.google.com/presentation/d/13refExLNPw-ut3GQKIjVtzb4Gcc3FSvA/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true'
    },
    {
        title: 'סמינר סיום: האומץ להאמין',
        shortDescription: 'סיכום המסע והכוח הפנימי להוביל שינוי אמיתי',
        description: 'סמינר הסיום של התוכנית — חיבור כל החלקים יחד, חיזוק האמונה ביכולת שלכם, ומתן הכלים האחרונים לצאת לדרך כאוטוריטה אמיתית בתחומכם.',
        icon: 'fa-star',
        parts: [
            { title: 'חלק א׳', videoId: 'Jw5KBoV1MJw', origVideoId: '1eADT_6_iSc' },
            { title: 'חלק ב׳', videoId: 'zMv0dpceDqk', origVideoId: 'nOHpGUXPhk4' },
            { title: 'חלק ג׳', videoId: 'JGct2SLCSYY', origVideoId: 'lVJvwdHevyM' }
        ]
    }
];

const MODULES = [
    {
        title: 'הכנה אטומית',
        icon: 'fa-atom',
        shortDescription: 'התשתית העסקית: הגדרת זהות, מיפוי שוק, בניית בסיס',
        description: 'המודול הראשון מניח את התשתית לכל מה שיבוא אחריו. תלמדו להגדיר את הזהות העסקית שלכם, למפות את השוק בצורה חכמה, ולבנות בסיס יציב שעליו תוכלו לצמוח. זהו השלב שבו אתם מגדירים מי אתם, למי אתם פונים, ומה ההבטחה הייחודית שלכם.',
        presentationUrl: 'https://docs.google.com/presentation/d/1sNYMrZiDM-zNiL0pwu9VMqgpscpwFQyQ/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true',
        aiCoachUrl: 'https://chatgpt.com/g/g-690891a3dad88191b5546c0fe1d4e790-mmn-sq-ll-mtkhrym-hknh-tvmyt',
        weeks: [
            {
                title: 'סרטון פתיחה',
                days: [
                    { title: 'פתיחה לתוכנית ההכשרה', videoId: '4_JROnhBF-A', origVideoId: 'CR72nLX20bI' }
                ]
            },
            {
                title: 'שבוע 1',
                days: [
                    { title: 'להגדיר זמן פריצה יומי', seq: 'יום 1', videoId: 'g-26rOCZNJg', origVideoId: 'Pm7HfmdWziU' },
                    { title: 'לבנות משפך שיווקי אטומי', seq: 'יום 2', videoId: '_SVxrNdZFMs', origVideoId: 'eCaUBdsb3Co' },
                    { title: 'לכתוב את הוירוס הפנימי', seq: 'יום 3', videoId: '5UqKaC3mQRQ', origVideoId: 'Kny7pRefdOY' },
                    { title: 'ליצור רגש חדש ללקוח', seq: 'יום 4', videoId: 'Fm0GKsGjX-U', origVideoId: 'Le3GbdccnfQ' },
                    { title: 'לכתוב חזון אישי ללא מתחרים', seq: 'יום 5', videoId: '09oa8aYGXJc', origVideoId: 'JsXXqEb1UVU' }
                ]
            },
            {
                title: 'שבוע 2',
                days: [
                    { title: 'לבנות תוכנית אימוני צמיחה', seq: 'יום 1', videoId: 'BzOH56g4JLA', origVideoId: 'BvQUBidILYU' },
                    { title: 'לשדרג את המיומנויות באמצעות אימון', seq: 'יום 2', videoId: 'uZ55fUHX8TA', origVideoId: '6MWTRPyQhsM' },
                    { title: 'לזהות פציעות קטנות בתהליך השינוי', seq: 'יום 3', videoId: 'xho3sVoLbmg', origVideoId: 'YCzMHzLoc9w' },
                    { title: 'לחלום על העסק הבא שלך', seq: 'יום 4', videoId: 'MILggXlmo4U', origVideoId: '1yEjtL3ROVY' },
                    { title: 'לזהות את הווירוס שמנצח את העסק שלך', seq: 'יום 5', videoId: 'q4_DaWTGWbc', origVideoId: 'HQXQhpVKXuM' }
                ]
            }
        ]
    },
    {
        title: 'מנהיגות אטומית',
        icon: 'fa-crown',
        shortDescription: 'פיתוח קול מנהיגותי, סמכות טבעית, הובלת דעה',
        description: 'מודול שמלמד אתכם לפתח קול מנהיגותי אותנטי ולבנות סמכות טבעית בתחומכם. תגלו איך להוביל דעה, להשפיע על קהל, וליצור נוכחות שמושכת אליה אנשים — בלי למכור, בלי לשכנע, פשוט להוביל.',
        presentationUrl: 'https://docs.google.com/presentation/d/1UUkuJP65QtnvWsoids24OzoJwA-NxzSZ/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true',
        aiCoachUrl: 'https://chatgpt.com/g/g-690896e066ec81919973c08814a4ac9c-mmn-sq-ll-mtkhrym-mnhygvt-tvmyt',
        extraTools: [
            { label: 'מאמן רגשי - שיח מנהיגות', url: 'https://chatgpt.com/g/g-xmPI79ykE-shykh-mnhygvt-kly-zr', icon: 'fa-heart' }
        ],
        weeks: [
            {
                title: 'שבוע 1',
                days: [
                    { title: 'לבנות מוטיבציה אטומית לצוות', seq: 'יום 1', videoId: 'JYHcEK3FzH0', origVideoId: 'FaSkvCTJz04' },
                    { title: 'לזהות את החזון הגדול של האנשים סביבך', seq: 'יום 2', videoId: 'O9MebtP_T6Q', origVideoId: 'I34D3SoygaE' },
                    { title: 'לצטט את הקול הפנימי שמכשיל אותך', seq: 'יום 3', videoId: 'QwDQMNpkFZo', origVideoId: 'GIUW676Zl4M' },
                    { title: 'למצוא את הצרכים שמניעים את הצוות', seq: 'יום 4', videoId: 'm-8Ju6GpFl0', origVideoId: 'ji7ekKoo20M' },
                    { title: 'להפוך עובדים לשותפים פנימיים', seq: 'יום 5', videoId: 'ecC9uLqBEpg', origVideoId: '0ANOF3g1ww8' }
                ]
            },
            {
                title: 'שבוע 2',
                days: [
                    { title: 'לנסח חזון עסקי שמעורר מוטיבציה', seq: 'יום 1', videoId: 'aUIfp224dwY', origVideoId: 'lSJe09pT0uo' },
                    { title: 'לתמצת את החזון הגדול שלך', seq: 'יום 2', videoId: 'gLnTQ7hX1Gs', origVideoId: 'lqx_YCBIAas' },
                    { title: 'לזהות את הצורך הפנימי של הקול המתנגד', seq: 'יום 3', videoId: 'qwIDLz5PQl0', origVideoId: 'ZhUjAWj99fk' },
                    { title: 'לצייר יומן הרגלים עם תגמולים אישיים', seq: 'יום 4', videoId: 'V2gMRCepu54', origVideoId: 'bP6whiZ0PcY' },
                    { title: 'לזהות את המוצר שמשנה את הזהות', seq: 'יום 5', videoId: 'FmfcT2rT6mI', origVideoId: 'saFQsrTjwFc' }
                ]
            },
            {
                title: 'שבוע 3',
                days: [
                    { title: 'להדליק חזון בכל חלקי הארגון', seq: 'יום 1', videoId: '3a4h_Z9NMus', origVideoId: 'GEX3-Ejfsvs' },
                    { title: 'לעדכן את החזון הגדול שלך', seq: 'יום 2', videoId: 'zfTD04jbofw', origVideoId: '96YU_T6bMMI' },
                    { title: 'לבחון את הבחירות שלך ברגעי חוסר מוטיבציה', seq: 'יום 3', videoId: 'PwbHLyyqzVg', origVideoId: 'kjOaIHwRBDc' },
                    { title: 'לבנות נוסחת שפע משודרגת לעסק', seq: 'יום 4', videoId: 'fI_p2rO-xDo', origVideoId: 'wHjf3PztETs' },
                    { title: 'להציב זמני שפע ביומן', seq: 'יום 5', videoId: 'YAaBMRlWc9U', origVideoId: 'UCGLqxAcXlc' }
                ]
            }
        ]
    },
    {
        title: 'חדשנות אטומית',
        icon: 'fa-lightbulb',
        shortDescription: 'חשיבה שונה, זיהוי הזדמנויות, יתרון תחרותי',
        description: 'מודול שפותח את הראש לחשיבה חדשנית ומלמד לזהות הזדמנויות שאחרים לא רואים. תלמדו ליצור יתרון תחרותי אמיתי — לא על ידי עבודה קשה יותר, אלא על ידי חשיבה שונה לחלוטין מכל מה שקיים בשוק.',
        presentationUrl: 'https://docs.google.com/presentation/d/1K-XxMteGgucwtpNdSmreCr-KHDUl69fb/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true',
        aiCoachUrl: 'https://chatgpt.com/g/g-690897fe7e388191a5e8e73ff59fe929-mmn-sq-ll-mtkhrym-khdshnvt-tvmyt',
        weeks: [
            {
                title: 'שבוע 1',
                days: [
                    { title: 'לזהות את המתנות שיש לך לתת', seq: 'יום 1', videoId: 've6AnNqzeAk', origVideoId: 'f9z6yCgl8cs' },
                    { title: 'לצייר את הלקוח האידיאלי שלך', seq: 'יום 2', videoId: 'dl3SlsDjt4Y', origVideoId: 'Ng-CoLYLWXI' },
                    { title: 'לתת לעצמך תיוגים שליליים', seq: 'יום 3', videoId: 'rnbT3bcFM8A', origVideoId: 'KPChQLVaTNo' },
                    { title: 'לצייר מטרת תהליך שמושכת קהל', seq: 'יום 4', videoId: '09zp2fUuYYo', origVideoId: 'kzzE-fisVIE' },
                    { title: 'לשלב חוזקות ותשוקות לשיטה ייחודית', seq: 'יום 5', videoId: '52O1hEZbQFo', origVideoId: 'HCYTCwQud4M' }
                ]
            },
            {
                title: 'שבוע 2',
                days: [
                    { title: 'לכתוב את ארבעת הכאבים מהפער', seq: 'יום 1', videoId: '-LwwD6ZsVts', origVideoId: 'H8mFC1Adfak' },
                    { title: 'לזהות את הרווח המשני שמחזיק אותך', seq: 'יום 2', videoId: '5EdmUVifojY', origVideoId: 'kUBHkPr8Y3c' },
                    { title: 'להפוך תיוגים שליליים לחוזקות', seq: 'יום 3', videoId: 'CVCRrauP-TE', origVideoId: 'U7PTP_X85UA' },
                    { title: 'להפוך תכונות רעות לכוחות על', seq: 'יום 4', videoId: 'yiQeTIPK8z0', origVideoId: 'wQzieVpgZVs' },
                    { title: 'לכתוב רשימת אבני הדרך והסולמות', seq: 'יום 5', videoId: '9njv1O_1AD0', origVideoId: 'XKljnYtP144' }
                ]
            },
            {
                title: 'שבוע 3',
                days: [
                    { title: 'לכתוב מדיטציה לאהוב את הלקוח', seq: 'יום 1', videoId: '09nVSCHTsiA', origVideoId: '7JESTOdTs14', variants: [ { label: 'גברים', videoId: '7JESTOdTs14' }, { label: 'נשים', videoId: 'lt_vbGVVaq4' } ] },
                    { title: 'לכתוב את הכאבים והחסמים של הלקוח', seq: 'יום 2', videoId: 'qWBPIfk6Z3Q', origVideoId: 'cy3YVIpqk14' },
                    { title: 'לזהות את הקולות הפנימיים שמפריעים לך', seq: 'יום 3', videoId: 'DsAsS8DErX0', origVideoId: 'nnRYt-ISNQE' },
                    { title: 'לזהות את הרווח המשני של הלקוח', seq: 'יום 4', videoId: 'H-E88iARdtY', origVideoId: 'T1pvpNWdMPg' },
                    { title: 'יום 5 - משימת הטמעה', videoId: 'BkHuywAIToQ', origVideoId: 'uVJmjA6Uirk' }
                ]
            }
        ]
    },
    {
        title: 'מוצר משנה חיים',
        icon: 'fa-gem',
        shortDescription: 'בניית הצעה שמוכרת את עצמה, מבנה ותמחור',
        description: 'המודול שמלמד אתכם לבנות מוצר או שירות שהלקוחות מרגישים שהם חייבים. תעברו תהליך מובנה של עיצוב ההצעה, בניית המבנה, תמחור נכון, ויצירת חוויה שגורמת ללקוחות לומר "כן" באופן טבעי.',
        presentationUrl: 'https://docs.google.com/presentation/d/1G3TIsKanFqv-oQdwilJVYaogEb2VDhcQ/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true',
        aiCoachUrl: 'https://chatgpt.com/g/g-690898776c008191b0459163936c472e-mmn-sq-ll-mtkhrym-mvtsr-mshnh-khyym',
        weeks: [
            {
                title: 'שבוע 1',
                days: [
                    { title: 'לבנות מוצר שמשנה חיים', seq: 'יום 1', videoId: 'ETn7F5k0NV8', origVideoId: 'zvGGZxBf6BE' },
                    { title: 'לזהות את האמונות שהמוצר צריך לשנות', seq: 'יום 2', videoId: 'goopjU8_iII', origVideoId: 'JAnDd7SXpWE' },
                    { title: 'לזהות את הבור המוטיבציוני שלך', seq: 'יום 3', videoId: 'Ir_aGNCMLdg', origVideoId: 'OpiNVVxPpfU' },
                    { title: 'לצור חווייה משנת זהות במוצר', seq: 'יום 4', videoId: 'IXitG9xIKa4', origVideoId: '4cP64cEdDA0' },
                    { title: 'לזהות את הנטייה שגומרת את העסק', seq: 'יום 5', videoId: 'CoYnekRqdiM', origVideoId: 'FR2il4NCMHE' }
                ]
            },
            {
                title: 'שבוע 2',
                days: [
                    { title: 'לזהות את מוצר משנה החיים שלך', seq: 'יום 1', videoId: 'b12fQuEeMZg', origVideoId: 'eELg9ST93VQ' },
                    { title: 'לזהות את הפיצול בין הרצונות הסותרים', seq: 'יום 2', videoId: 'SSjBYxPyLgU', origVideoId: '3bVy40j3YII' },
                    { title: 'לנסח מטרה עם שריטה לעסק', seq: 'יום 3', videoId: 'QnMY5QZBzyE', origVideoId: 'hfjk11y28m8', variants: [ { label: 'צביקה', videoId: 'hfjk11y28m8' }, { label: 'תמר', videoId: 'vuarz_Ych-M' } ] },
                    { title: 'לבנות אבני דרך בתהליך', seq: 'יום 4', videoId: 'yjZbA9zxbqU', origVideoId: 'flcxwJkJsDY' },
                    { title: 'לבנות סולמות יציאה לבורות', seq: 'יום 5', videoId: 'IoN6KQHHJnA', origVideoId: 'noKTvTuHwmI' }
                ]
            },
            {
                title: 'שבוע 3 - שבוע הטמעה אישי',
                days: [
                    { title: 'לזהות את המוצר שמשנה לך את החיים', seq: 'יום 1', videoId: 'MijQmlb0_IU', origVideoId: 'G4izsR_45Wk' },
                    { title: 'להגדיר את נקודת התיקון של הלקוח', seq: 'יום 2', videoId: '-4V3z_2H07c', origVideoId: 'F_KXh0ZZB0M' },
                    { title: 'יום 3 (צביקה)', videoId: 'xAqKguOdhgw', origVideoId: 'yhMCeGOe1YA' },
                    { title: 'להגדיר את ההרגלים האטומים של הלקוח', seq: 'יום 4', videoId: '-jUKvy6CW8A', origVideoId: 'UQge4OvcvqA' },
                    { title: 'יום 5 - משימת הטמעה', videoId: 'bsLzRdle1fA', origVideoId: 'hPNvwNpgJaE' }
                ]
            }
        ]
    },
    {
        title: 'הפיצוח האטומי',
        icon: 'fa-bolt',
        shortDescription: 'פריצת דרך, נקודת מנוף, קפיצה מעסק קטן לכוח בשוק',
        description: 'המודול שבו הכל מתחבר לפריצת דרך אמיתית. תלמדו למצוא את נקודת המנוף הספציפית של העסק שלכם — הדבר האחד שאם תשנו אותו, כל השאר ישתנה. מעסק קטן לכוח משמעותי בשוק.',
        presentationUrl: 'https://docs.google.com/presentation/d/1L_gjkcz4BPQvlqA6E9Ld1m5SSYkT1qvS/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true',
        aiCoachUrl: 'https://chatgpt.com/g/g-690899083d5c819182cb301d79e558c7-mmn-sq-ll-mtkhrym-hpytsvkh-htvmy',
        weeks: [
            {
                title: 'שבוע 1',
                days: [
                    { title: 'לתפוס את אמונות העל שמובילות אותך', seq: 'יום 1', videoId: 'iaf-mewqHg0', origVideoId: 'R7s0xuu7zOY' },
                    { title: 'להפוך קורבנות למנהיגים באמצעות אמונות', seq: 'יום 2', videoId: 'Lg2Js1d7HFQ', origVideoId: 'k97S5RTgeao' },
                    { title: 'להפוך את החלק המתנגד לחלק שרוצה', seq: 'יום 3', videoId: '_XpNiXeOg3Y', origVideoId: 'DO_YqMtyvWY' },
                    { title: 'לזהות את שלושת הקונפליקטים הפנימיים של הלקוח', seq: 'יום 4', videoId: 'te8OSTWwCQQ', origVideoId: 'zYIOk6_jO1U' },
                    { title: 'לכתיבת טבלת CPB של קונפליקטי הלקוח', seq: 'יום 5', videoId: '1Uz2lAkAOh0', origVideoId: 'tu9ZK0cnr24' }
                ]
            },
            {
                title: 'שבוע 2',
                days: [
                    { title: 'לזהות את החפיפה בין הצרכים שלכם', seq: 'יום 1', videoId: 'f1vAkHTFVaQ', origVideoId: 'X0yEBnG-t2U' },
                    { title: 'לזהות את התיוגים שמנעים ממך', seq: 'יום 2', videoId: 'BUalzyiv3bk', origVideoId: 'cCAu5yxAy5k' },
                    { title: 'לכתוב את שני הקולות הפנימיים', seq: 'יום 3', videoId: '_FgnQS-NsiE', origVideoId: 'vrtdccnt9Zs' },
                    { title: 'לכתוב שלושה קונפליקטים פנימיים של הלקוח', seq: 'יום 4', videoId: 'GcJb2Ou3C7w', origVideoId: 'T06CoW6evnA' },
                    { title: 'לשקף את המצב ולבנות אמון', seq: 'יום 5', videoId: 'IBmeWv-gxEw', origVideoId: 'Mv5cpiNYxlM' }
                ]
            },
            {
                title: 'שבוע 3',
                days: [
                    { title: 'לזהות אמונות נוגדות שינוי בלקוח', seq: 'יום 1', videoId: '16BLWWjqSkA', origVideoId: 'V-fy0QO-dzM' },
                    { title: 'לבנות מפת פיצוח אמונות ללקוח', seq: 'יום 2', videoId: '8fvFcMrb02s', origVideoId: 'Zzk-b8mBlH8' },
                    { title: 'לקביעת תאריך מפגש חירום עם המסטר מיינד', seq: 'יום 3', videoId: 'mGDhy22jnX4', origVideoId: 'S5K4bFR4-LI' },
                    { title: 'לסדר אמונות חדשות בסדר עולה', seq: 'יום 4', videoId: 'znNoPNf3Hp8', origVideoId: 'r0IJ73PT2Ac' },
                    { title: 'יום 5 - משימת הטמעה', videoId: 'xCJboJQPNz4', origVideoId: 'h_RTLzPF1no' }
                ]
            }
        ]
    },
    {
        title: 'השפעה אטומית',
        icon: 'fa-bullhorn',
        shortDescription: 'תוכן שמושך, מסע לקוח, נוכחות דיגיטלית עם כלי AI',
        description: 'מודול שמלמד ליצור השפעה אמיתית בעולם הדיגיטלי. תבנו מסע לקוח מנצח, תלמדו ליצור תוכן שמושך את הקהל הנכון, ותשתמשו בכלי AI מתקדמים כדי להגביר את הנוכחות שלכם — בלי לעבוד 24/7.',
        presentationUrl: 'https://docs.google.com/presentation/d/1qJ7JV4aZNIefrMCxY9RTM018fcwaQ0Pz/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true',
        aiCoachUrl: 'https://chatgpt.com/g/g-69089a5b2e4481919c9271aca37d58da-mmn-sq-ll-mtkhrym-hshp-h-tvmyt',
        extraTools: [
            { label: 'מוצא הקייסים', url: 'https://chatgpt.com/g/g-vMYXMPJAy-shyvvq-tvmy-hvkkhvt-mkhqryvt-lmvnvt-pytsvkh', icon: 'fa-search' },
            { label: 'קופירייטר למסע לקוח', url: 'https://chatgpt.com/g/g-sl6wmcjzN-shyvvq-tvmy-ktybt-tknym-lms-hlqvkh', icon: 'fa-pen-fancy' }
        ],
        weeks: [
            {
                title: 'שבוע 1',
                days: [
                    { title: 'להפוך תוכן להשפעה משכנעת', seq: 'יום 1', videoId: '1hHkLHXVWWM', origVideoId: '1TqLVPgWzUY' },
                    { title: 'לבנות חווייה שיוצרת מעבר טבעי של אמונות', seq: 'יום 2', videoId: 'ssTEN8tXRWU', origVideoId: 'DFfhc3xWzNk' },
                    { title: 'לעצב חווייה שמכבדת את שני הקולות', seq: 'יום 3', videoId: 'rvnoKPzUABk', origVideoId: '-rb6xNj06pk' },
                    { title: 'לסדר את הידע ולהנגיש אותו בלי הצפה', seq: 'יום 4', videoId: 'YZ_GJTq3Qc0', origVideoId: '72-A93-KVSE' },
                    { title: 'לבנות חווייה משנה זהות לקוח', seq: 'יום 5', videoId: 'XUVo8jrDx7Y', origVideoId: '1RDdiaTmvUg' }
                ]
            },
            {
                title: 'שבוע 2',
                days: [
                    { title: 'לזהות את הלקוחות העקשנים והרדוקים', seq: 'יום 1', videoId: 'tqmR4Iv1zJY', origVideoId: 'iHCMZU2zJ2A' },
                    { title: 'לזהות את החלק שרוצה להצליח', seq: 'יום 2', videoId: '4HaX3cLs0pY', origVideoId: 'i0dwyo9eQy8' },
                    { title: 'לזהות את הפרמטר הלא מדויק בלקוח', seq: 'יום 3', videoId: 'ih0K7Te00aY', origVideoId: 'p0e6e2AUyuU' },
                    { title: 'למפות את ההשלכות של שינוי אמונה', seq: 'יום 4', videoId: 'L2ursvC3TFI', origVideoId: 'lXUYBzs0Q3w' },
                    { title: 'לנסח שאלות שמפצחות אמונות קיימות', seq: 'יום 5', videoId: 'BHThz6wPt4g', origVideoId: '3oxYZo4TM9M' }
                ]
            },
            {
                title: 'שבוע 3',
                days: [
                    { title: 'להפוך שיח מנהיגות לתוכן שיווקי', seq: 'יום 1', videoId: 'i2_RkVPNhrs', origVideoId: 'rxncW0-72Vo' },
                    { title: 'לכתוב הוק שמפתח לופ חייב לסגור', seq: 'יום 2', videoId: 'j7t0A8squKE', origVideoId: 'c8EZrhI0A1k' },
                    { title: 'לבדוק אם הטקסט משקף את כל החלקים', seq: 'יום 3', videoId: 'YUfpe3SAm48', origVideoId: 'krW4Nmi3mjY' },
                    { title: 'לתכנן תוכן שמסווה שינוי אמונה', seq: 'יום 4', videoId: 'XAlNM9ldbFU', origVideoId: 'VujmXNeg-7Y' },
                    { title: 'יום 5 - משימת הטמעה', videoId: '4Zoi4Hle_pQ', origVideoId: 'Y1yaJD6B2bw' }
                ]
            }
        ]
    },
    {
        title: 'המרה אטומית',
        icon: 'fa-handshake',
        shortDescription: 'הפיכת אינטראקציה לפעולה, מנגנון מכירות אוטומטי',
        description: 'המודול שמלמד להפוך כל אינטראקציה עם לקוח פוטנציאלי לפעולה ממשית. תבנו מנגנון מכירות שעובד בצורה אוטומטית — ללא לחץ, ללא מניפולציה, פשוט מערכת שמובילה אנשים לקבל החלטה בטוחה.',
        presentationUrl: 'https://docs.google.com/presentation/d/1SjsU5U70jtjiyaKlKA91k5sTbhJMbb0m/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true',
        aiCoachUrl: 'https://chatgpt.com/g/g-69089b03c0d4819199169b191ce5213a-mmn-sq-ll-mtkhrym-hmrh-tvmyt',
        extraTools: [
            { label: 'שיח מנהיגות בזמן אמת', url: 'https://chatgpt.com/g/g-xmPI79ykE-shykh-mnhygvt-kly-zr', icon: 'fa-comments' }
        ],
        weeks: [
            {
                title: 'שבוע 1',
                days: [
                    { title: 'לזהות את הפרסונה שמעוררת את רגש המטרה', seq: 'יום 1', videoId: 'IpciVCJ-dDw', origVideoId: 'tAREaFEN_Xs' },
                    { title: 'יום 2', videoId: 'FWCCAS2vjBE', origVideoId: 'SzR81xK6-w4' },
                    { title: 'לבחור צעד קדימה משותף לאחר הרגעה', seq: 'יום 3', videoId: 'qWKU5jkIxr0', origVideoId: 'JF6T2reo99w' },
                    { title: 'לנעול עסקה באמצעות רגע המרה', seq: 'יום 4', videoId: 'WKEjaTM4vXQ', origVideoId: 'j5xpoc9rxFI' },
                    { title: 'לכתוב תוכן עם שקיפות', seq: 'יום 5', videoId: 't5h7XdEgNSM', origVideoId: '8nnpNBWhjC8' }
                ]
            },
            {
                title: 'שבוע 2',
                days: [
                    { title: 'לסגור את הלופ המחשבתי בדרך להמרה', seq: 'יום 1', videoId: 'fnRiQj1_Id4', origVideoId: 'nm5LRSBd2xU' },
                    { title: 'לכתוב כותרות לדף ההרשמה', seq: 'יום 2', videoId: 'qRejUuN2tcI', origVideoId: 'rocEFQj0BW8' },
                    { title: 'יום 3 (צביקה)', videoId: '1GyWW5feglU', origVideoId: 'r5MEF0ZC6xI' },
                    { title: 'לכתוב קריאה לפעולה לצעד הבא', seq: 'יום 4', videoId: 'a30ZMiMZMoI', origVideoId: 'S_5BJjT-Lss' },
                    { title: 'לכתוב כותרות ובולטים לתוכן הטרנספורמציה', seq: 'יום 5', videoId: 'UzZwNQdVWJQ', origVideoId: 'bbf51qGA9Rs' }
                ]
            },
            {
                title: 'שבוע 3',
                days: [
                    { title: 'להפוך שיחת פתיחה למעמד השפעה', seq: 'יום 1', videoId: 'OrZEXIjMyE8', origVideoId: 'W7TxKE0_CmE' },
                    { title: 'לשלב בונוסים קטנים בתהליך המכירה', seq: 'יום 2', videoId: 'zZHVcj11E9M', origVideoId: 'NqONCVKUkdY' },
                    { title: 'יום 3 - שיח מנהיגות', videoId: 'nJRIJ1s4_jI', origVideoId: 'I6SXkuFspgc' },
                    { title: 'לנסח שלושה סוגי השלכות ללקוח', seq: 'יום 4', videoId: 'gjcmdsKhsV0', origVideoId: '_6IgiSGTyBs' },
                    { title: 'יום 5', videoId: null, aiToolUrl: 'https://chatgpt.com/g/g-xmPI79ykE-shykh-mnhygvt-kly-zr', aiToolLabel: 'כלי AI: שיח מנהיגות בזמן אמת' }
                ]
            }
        ]
    },
    {
        title: 'אופטימיזציה אטומית',
        icon: 'fa-chart-line',
        shortDescription: 'מדידה, שיפור וחידוד כל חלק במערכת העסקית',
        description: 'המודול האחרון שסוגר את המעגל. תלמדו למדוד כל חלק במערכת העסקית שלכם, לזהות מה עובד ומה לא, ולחדד את הביצועים עד לאופטימום. כאן העסק שלכם הופך ממכונה טובה למכונה מושלמת.',
        presentationUrl: 'https://docs.google.com/presentation/d/1GBPExmty926tgHAD8fhjcvD4kSrQOY5q/edit?usp=sharing&ouid=105866972918707903553&rtpof=true&sd=true',
        aiCoachUrl: 'https://chatgpt.com/g/g-69089b82fb248191952c62dc76130d30-mmn-sq-ll-mtkhrym-vptymyztsyh-tvmyt',
        weeks: [
            {
                title: 'שבוע 1',
                days: [
                    { title: 'לשפר ביצועים בעזרת טסטים מתמשכים', seq: 'יום 1', videoId: 'bFOgXiWJte0', origVideoId: 'T_F70IIDWlM' },
                    { title: 'לזהות חסמים ולמצוא שותפים משלימים', seq: 'יום 2', videoId: 'KkAnSOOszqQ', origVideoId: 'GoOd3flvBlw' },
                    { title: 'לזהות התנגדויות אישיות לאופטימיזציה', seq: 'יום 3', videoId: 'I9esF3JrWTE', origVideoId: 'ywomR2G4UF8' },
                    { title: 'לבנות תהליך אופטימיזציה אסטרטגית', seq: 'יום 4', videoId: '58shJCB6EDw', origVideoId: 'E1pbPim9BVI' },
                    { title: 'לזהות מודעה מנצחת ולבצע טסט', seq: 'יום 5', videoId: '6INpU09EfII', origVideoId: 'SglPX6TLAGY' }
                ]
            },
            {
                title: 'שבוע 2',
                days: [
                    { title: 'לשפר CTR של מודעות קיימות', seq: 'יום 1', videoId: '6QOE8MT0_kw', origVideoId: 'u_Ep1exYO14' },
                    { title: 'לבנות הצעת אופטימיזציה אטומית', seq: 'יום 2', videoId: 'vi_KQtuY7Eg', origVideoId: 'qCQcM9To_4E' },
                    { title: 'לכתוב שיחת מנהיגות שבועית', seq: 'יום 3', videoId: 'EljEs6dIR4o', origVideoId: 'Kf0FkRXN-hk' },
                    { title: 'לזהות שינויים זמניים באסטרטגיה', seq: 'יום 4', videoId: '2rc0-aIr8fM', origVideoId: 'zEioiTvMpA4' },
                    { title: 'להוסיף השלכות ספציפיות בטסטים', seq: 'יום 5', videoId: '8jL1nsIrtcA', origVideoId: 'sM_xS8r6ggQ' }
                ]
            },
            {
                title: 'שבוע 3',
                days: [
                    { title: 'לבנות תוכנית אופטימיזציה רבעונית', seq: 'יום 1', videoId: 'jSw9ohAykIM', origVideoId: '1ywXUls5nw8' },
                    { title: 'ליישם ארבעת ההרגלים ברבעון', seq: 'יום 2', videoId: 'Qmsh1GNnoXk', origVideoId: 'zT6Gv8xmAYk' },
                    { title: 'לכתוב שיח מנהיגות יומי', seq: 'יום 3', videoId: '4VEREmuMPW8', origVideoId: 'M6KvJ_DsQtA' },
                    { title: 'לעצב למידה מותאמת אישית בעזרת AI', seq: 'יום 4', videoId: 'jeUv3I6Lfxk', origVideoId: 'R9tTco5eyis' },
                    { title: 'לאפיין ולשפר תהליכים קיימים', seq: 'יום 5', videoId: '65hWxxUx1bo', origVideoId: 'H2Nrq1p_kgo' }
                ]
            }
        ]
    }
];

// ===== TRACKS — curated cross-module courses =====
// A track is a *view* over lessons that already exist in MODULES, not a copy.
// Every entry points at a real {mi, wi, di} so progress, transcripts and the AI
// coach keep working with zero duplication: marking a track lesson complete is
// the same lesson-key as marking it complete inside its module.
//
// Track 1 — "שיח מנהיגות עם תמר": every Tuesday session in the program.
// Verified 2026-08-16 against the raw transcripts in kb-transcripts/, not
// against titles. Four Tuesday slots were deliberately LEFT OUT because Tamar
// does not speak in them:
//   m3-2-2  מוצר משנה חיים · שבוע 3   — labelled "(צביקה)"
//   m4-1-2  הפיצוח האטומי · שבוע 2    — Tzvika solo, talking *about* Tamar
//   m6-1-2  המרה אטומית · שבוע 2      — labelled "(צביקה)", transcript missing
//   m6-2-2  המרה אטומית · שבוע 3      — titled "שיח מנהיגות" but the content is
//                                        a sales lesson ("המכירה הקלה"). Title is
//                                        wrong in the source course, not here.
const TRACKS = [
    {
        id: 'tamar-tuesday',
        title: 'שיח מנהיגות עם תמר',
        host: 'תמר רוזנברג',
        icon: 'fa-heart-pulse',
        eyebrow: 'מסלול נבחר · יום שלישי',
        shortDescription: 'המסלול הרגשי של התוכנית — כל מפגשי יום שלישי עם תמר, מהשיעור הראשון ועד האחרון',
        description: 'לאורך כל שמונת חודשי ההכשרה, כל יום שלישי הוקדש לצד הרגשי: זיהוי ללא שיפוטיות, פרוטוקול הזהב, הווירוסים הפנימיים ושיח המנהיגות. כאן הם אספו למסלול אחד רציף, בסדר הכרונולוגי, כך שאפשר ללמוד את השיטה הרגשית כקורס עומד בפני עצמו ולא כפיזור בין שמונה מודולים.',
        lessons: [
            { key: 'm0-1-2', mi: 0, wi: 1, di: 2, videoId: '5UqKaC3mQRQ', origVideoId: 'Kny7pRefdOY', title: 'למה תוכנית עסקית צריכה מטפלת רגשית', context: 'מודול 1 · שבוע 1' },
            { key: 'm0-2-2', mi: 0, wi: 2, di: 2, videoId: 'xho3sVoLbmg', origVideoId: 'YCzMHzLoc9w', title: 'פציעות — מה באמת עוצר אותנו מלבצע', context: 'מודול 1 · שבוע 2' },
            { key: 'm1-0-2', mi: 1, wi: 0, di: 2, videoId: 'QwDQMNpkFZo', origVideoId: 'GIUW676Zl4M', title: 'עדכון הגרסה הראשון במקום אנטי־וירוס', context: 'מודול 2 · שבוע 1' },
            { key: 'm1-1-2', mi: 1, wi: 1, di: 2, videoId: 'qwIDLz5PQl0', origVideoId: 'ZhUjAWj99fk', title: 'הקולות שעולים מול החזון הגדול', context: 'מודול 2 · שבוע 2' },
            { key: 'm1-2-2', mi: 1, wi: 2, di: 2, videoId: 'PwbHLyyqzVg', origVideoId: 'kjOaIHwRBDc', title: 'פרוטוקול הזהב — לגייס את החלק שמתנגד', context: 'מודול 2 · שבוע 3' },
            { key: 'm2-0-2', mi: 2, wi: 0, di: 2, videoId: 'rnbT3bcFM8A', origVideoId: 'KPChQLVaTNo', title: 'לעשות משהו אחר עם הווירוסים', context: 'מודול 3 · שבוע 1' },
            { key: 'm2-1-2', mi: 2, wi: 1, di: 2, videoId: 'CVCRrauP-TE', origVideoId: 'U7PTP_X85UA', title: 'התיוגים השליליים שאנחנו מדביקים לעצמנו', context: 'מודול 3 · שבוע 2' },
            { key: 'm2-2-2', mi: 2, wi: 2, di: 2, videoId: 'DsAsS8DErX0', origVideoId: 'nnRYt-ISNQE', title: 'המכתב ללקוח והמשימה של השבוע', context: 'מודול 3 · שבוע 3' },
            { key: 'm3-0-2', mi: 3, wi: 0, di: 2, videoId: 'Ir_aGNCMLdg', origVideoId: 'OpiNVVxPpfU', title: 'עדכוני גרסה בדרך למוצר משנה חיים', context: 'מודול 4 · שבוע 1' },
            { key: 'm3-1-2', mi: 3, wi: 1, di: 2, videoId: 'vuarz_Ych-M', variantIndex: 1, title: 'מוצר משנה חיים — הגרסה של תמר', context: 'מודול 4 · שבוע 2', note: 'לשיעור הזה שתי גרסאות בקורס. המסלול פותח את הגרסה של תמר.' },
            { key: 'm4-0-2', mi: 4, wi: 0, di: 2, videoId: '_XpNiXeOg3Y', origVideoId: 'DO_YqMtyvWY', title: 'שיח מנהיגות בפתח הפיצוח האטומי', context: 'מודול 5 · שבוע 1' },
            { key: 'm4-2-2', mi: 4, wi: 2, di: 2, videoId: 'mGDhy22jnX4', origVideoId: 'S5K4bFR4-LI', title: 'קולות הזהב — אמפתיה עם החלק שמתנגד', context: 'מודול 5 · שבוע 3' },
            { key: 'm5-0-2', mi: 5, wi: 0, di: 2, videoId: 'rvnoKPzUABk', origVideoId: '-rb6xNj06pk', title: 'להיכנס לנעליים של משפיען', context: 'מודול 6 · שבוע 1' },
            { key: 'm5-1-2', mi: 5, wi: 1, di: 2, videoId: 'ih0K7Te00aY', origVideoId: 'p0e6e2AUyuU', title: 'רגע לפני כתיבת מסע הלקוח', context: 'מודול 6 · שבוע 2' },
            { key: 'm5-2-2', mi: 5, wi: 2, di: 2, videoId: 'YUfpe3SAm48', origVideoId: 'krW4Nmi3mjY', title: 'הכלי לניתוח מודעות', context: 'מודול 6 · שבוע 3' },
            { key: 'm6-0-2', mi: 6, wi: 0, di: 2, videoId: 'qWKU5jkIxr0', origVideoId: 'JF6T2reo99w', title: 'שיח מנהיגות בחודש ההמראה', context: 'מודול 7 · שבוע 1' },
            { key: 'm7-0-2', mi: 7, wi: 0, di: 2, videoId: 'I9esF3JrWTE', origVideoId: 'ywomR2G4UF8', title: 'ההתנגדויות שלנו לאופטימיזציה', context: 'מודול 8 · שבוע 1' },
            { key: 'm7-1-2', mi: 7, wi: 1, di: 2, videoId: 'EljEs6dIR4o', origVideoId: 'Kf0FkRXN-hk', title: 'שיח מנהיגות בשוטף — להפוך את זה להרגל', context: 'מודול 8 · שבוע 2' },
            { key: 'm7-2-2', mi: 7, wi: 2, di: 2, videoId: '4VEREmuMPW8', origVideoId: 'M6KvJ_DsQtA', title: 'שיח מנהיגות בשוטף — סיכום המסלול', context: 'מודול 8 · שבוע 3', note: 'הקלטה נוספת של אותו תוכן כמו השיעור הקודם. כך זה מופיע בקורס המקורי.' }
        ]
    }
];

// ===== Computed helpers =====
function getModuleLessonCount(mod) {
    return mod.weeks.reduce((sum, w) => sum + w.days.filter(d => d.videoId).length, 0);
}

function getModuleWeekCount(mod) {
    return mod.weeks.length;
}

function getSeminarPartCount(sem) {
    return sem.parts.length;
}

function getTotalLessonCount() {
    let count = 0;
    SEMINARS.forEach(s => count += s.parts.length);
    MODULES.forEach(m => count += getModuleLessonCount(m));
    return count;
}

// Expose source-of-truth data globally for devtools/debugging. Top-level `const`
// is a lexical global (reachable from other scripts) but NOT a window property,
// which made `window.MODULES` undefined and broke console-driven calls.
if (typeof window !== 'undefined') {
  window.MODULES = MODULES;
  window.SEMINARS = SEMINARS;
  window.TRACKS = TRACKS;
}
