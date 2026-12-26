export interface CountryRecord {
  status?: 'visited' | 'wish' | 'planned';
  who?: 'me' | 'her' | 'both';
  memories?: Memory[];
}
interface Memory {
  id: string; date: string; title: string; text: string; rating: number;
  city: string; lat?: number; lng?: number; photos: { src: string; caption?: string }[];
}
export interface Tour {
  id: string; title: string; status: string; priority: string; description: string;
  startDate: string; endDate: string; currency: string; budget: number; cover?: string;
  photos: Memory["photos"]; stops: ReturnType<typeof stop>[];
  checklist: { id: string; title: string; assignee: string; done: boolean }[];
}
export interface SavedPlace {
  id: string; title: string; location: string; note: string; photo: string;
}
interface AtlasState {
  savedPlaces?: SavedPlace[];
  version: number; demo: boolean; mood?: string; theme?: string;
  profile: { me: string; her: string; since: string; meColor: string; herColor: string };
  countries: Record<string, CountryRecord>; tours: Tour[]; activeTourId: string | null;
}

// Country label coordinates: Natural Earth, public domain (naturalearthdata.com).
// ISO crosswalk and locale data: Unicode CLDR (unicode.org/cldr).
// Each row contains ISO alpha-2, alpha-3, numeric code, latitude, longitude, and local names.
const countryRows = `
AD AND 020 42.5476 1.5394
AE ARE 784 23.4663 54.5473|الإمارات العربية المتحدة
AF AFG 004 34.1643 66.4966|افغانستان
AG ATG 028 17.3522 -61.7906
AI AIA 660 18.243 -63.0264
AL ALB 008 40.6549 20.1138|Shqipëri
AM ARM 051 40.4591 44.8006|Հայաստան
AO AGO 024 -12.1828 17.9842
AQ ATA 010 -79.8432 35.8855
AR ARG 032 -33.5012 -64.1733
AS ASM 016 -14.3267 -170.7472
AT AUT 040 47.5189 14.1305|Österreich
AU AUS 036 -24.1295 134.0497
AW ABW 533 12.5174 -69.9728
AX ALA 248 60.1565 19.8697|Åland
AZ AZE 031 40.4024 47.211|Azərbaycan|Азәрбајҹан
BA BIH 070 44.0911 18.0684|Bosna i Hercegovina|Босна и Херцеговина
BB BRB 052 13.1637 -59.569
BD BGD 050 24.215 89.685|বাংলাদেশ
BE BEL 056 50.7854 4.8004|België|Belgique|Belgien
BF BFA 854 12.673 -1.3639
BG BGR 100 42.5088 25.1571|България
BH BHR 048 26.056 50.5548|البحرين
BI BDI 108 -3.3328 29.9171|Uburundi
BJ BEN 204 10.3248 2.352|Bénin
BL BLM 652 17.902 -62.8332|Saint-Barthélemy
BM BMU 060 32.2966 -64.7636
BN BRN 096 4.4483 114.5519
BO BOL 068 -16.666 -64.5934
BQ BES 535 17.5438 -63.1334|Caribisch Nederland
BR BRA 076 -12.0987 -49.5594|Brasil
BS BHS 044 26.4018 -77.1467
BT BTN 064 27.5367 90.0403|འབྲུག
BV BVT 074 -54.4153 3.4145
BW BWA 072 -22.1026 24.1792
BY BLR 112 53.8219 28.4177
BZ BLZ 084 17.2021 -88.713
CA CAN 124 60.3243 -101.9107
CC CCK 166 -12.1596 96.8301
CD COD 180 -1.8582 23.4588|Congo-Kinshasa
CF CAF 140 6.9897 20.9069|Ködörösêse tî Bêafrîka|République centrafricaine
CG COG 178 0.1423 15.9005|Congo-Brazzaville
CH CHE 756 46.7191 7.464|Schweiz|Schwiiz|Suisse|Svizzera
CI CIV 384 7.4914 -5.5686
CK COK 184 -21.216 -159.7857
CL CHL 152 -38.1518 -72.3189
CM CMR 120 4.585 12.4735|Cameroun
CN CHN 156 32.4982 106.3373|中国
CO COL 170 3.3731 -73.1743
CR CRI 188 10.0651 -84.0779
CU CUB 192 21.334 -77.9759
CV CPV 132 15.0748 -23.6394|Cabo Verde
CW CUW 531 12.145 -68.9206
CX CXR 162 -10.4908 105.6726
CY CYP 196 34.9133 33.0842|Κύπρος|Kıbrıs
CZ CZE 203 49.8824 15.3776|Česko
DE DEU 276 50.9617 9.6783|Deutschland
DJ DJI 262 11.9763 42.4988|جيبوتي
DK DNK 208 55.967 9.0182|Danmark
DM DMA 212 15.4588 -61.345
DO DOM 214 19.1041 -70.654|República Dominicana
DZ DZA 012 27.3974 2.8082|الجزائر|Algérie
EC ECU 218 -1.2591 -78.1884
EE EST 233 58.7249 25.8671|Eesti
EG EGY 818 26.1862 29.4458|مصر
EH ESH 732 23.9676 -12.6303|الصحراء الغربية
ER ERI 232 15.7874 38.2856|ኤርትራ|إريتريا
ES ESP 724 40.091 -3.4647|España
ET ETH 231 8.0328 39.0886|ኢትዮጵያ
FI FIN 246 63.2524 27.2764|Suomi
FJ FJI 242 -17.8261 177.9754
FK FLK 238 -51.6089 -58.7386
FM FSM 583 6.8876 158.234
FO FRO 234 62.1856 -7.0584|Føroyar
FR FRA 250 46.6961 2.5523
GA GAB 266 -0.4377 11.8359
GB GBR 826 54.4027 -2.1163
GD GRD 308 12.1132 -61.6805
GE GEO 268 41.8701 43.7357|საქართველო
GF GUF 254 3.9992 -53.0683|Guyane française
GG GGY 831 49.4635 -2.5617
GH GHA 288 7.7176 -1.0369
GI GIB 292 36.1294 -5.3467
GL GRL 304 74.3194 -39.3353|Kalaallit Nunaat
GM GMB 270 13.6417 -14.9983
GN GIN 324 10.6185 -10.0164|Guinée
GP GLP 312 16.2993 -61.4336
GQ GNQ 226 2.333 8.9902|Guinea Ecuatorial|Guinée équatoriale|Guiné Equatorial
GR GRC 300 39.4928 21.7257|Ελλάδα
GS SGS 239 -55.6834 -31.0632
GT GTM 320 14.9821 -90.4971
GU GUM 316 13.3542 144.7036
GW GNB 624 12.1637 -14.5241|Guiné-Bissau
GY GUY 328 5.1243 -58.9426
HK HKG 344 22.4488 114.0978|中國香港特別行政區
HM HMD 334 -53.1035 73.5052
HN HND 340 14.7948 -86.8876
HR HRV 191 45.8058 16.3724|Hrvatska
HT HTI 332 19.2638 -72.2241|Haïti
HU HUN 348 47.0868 19.4479|Magyarország
ID IDN 360 -0.9544 101.8929
IE IRL 372 53.0787 -7.7986|Éire
IL ISR 376 30.9111 34.8479|ישראל|إسرائيل
IM IMN 833 54.2208 -4.5301|Ellan Vannin
IN IND 356 22.6869 79.3581|भारत
IO IOT 086 -6.1908 71.3483
IQ IRQ 368 33.094 43.2618|العراق
IR IRN 364 32.1662 54.9315|ایران
IS ISL 352 64.7793 -18.6737|Ísland
IT ITA 380 44.7325 11.0769|Italia
JE JEY 832 49.2208 -2.0901
JM JAM 388 18.1371 -77.3188
JO JOR 400 30.805 36.376|الأردن
JP JPN 392 36.1425 138.4422|日本
KE KEN 404 0.549 37.9076
KG KGZ 417 41.6685 74.5326|Кыргызстан
KH KHM 116 12.6476 104.5049|កម្ពុជា
KI KIR 296 1.8204 -157.3846
KM COM 174 -11.7277 43.3181|جزر القمر|Comores
KN KNA 659 17.3366 -62.758
KP PRK 408 39.8853 126.4445|북한
KR KOR 410 36.3849 128.1295|대한민국
KW KWT 414 29.4136 47.314|الكويت
KY CYM 136 19.3199 -81.2405
KZ KAZ 398 49.0541 68.6855|Қазақстан
LA LAO 418 19.4318 102.5339|ລາວ
LB LBN 422 34.1334 35.9929|لبنان
LC LCA 662 13.8924 -60.9801
LI LIE 438 47.1114 9.5594|Liächteschtäi
LK LKA 144 7.5811 80.7048|ශ්‍රී ලංකාව|இலங்கை
LR LBR 430 6.4472 -9.4604
LS LSO 426 -29.4802 28.2466
LT LTU 440 55.1037 24.0899|Lietuva
LU LUX 442 49.7337 6.0776|Lëtzebuerg|Luxemburg
LV LVA 428 57.0669 25.4587|Latvija
LY LBY 434 26.6389 18.011|ليبيا
MA MAR 504 31.6507 -7.1873|المغرب|Maroc|Meṛṛuk
MC MCO 492 43.7397 7.3983
MD MDA 498 47.435 28.4879|Republica Moldova
ME MNE 499 42.8031 19.1437|Crna Gora
MF MAF 663 18.0813 -63.0494|Saint-Martin
MG MDG 450 -18.6283 46.7042|Madagasikara
MH MHL 584 7.0826 171.1936
MK MKD 807 41.5582 21.5558|Северна Македонија
ML MLI 466 18.6927 -2.0385
MM MMR 104 21.5739 95.8045|မြန်မာ
MN MNG 496 45.9975 104.1504|Монгол
MO MAC 446 22.1297 113.556|中國澳門特別行政區|Macau, RAE da China
MP MNP 580 15.1882 145.7344
MQ MTQ 474 14.712 -61.0557
MR MRT 478 19.5871 -9.7403|موريتانيا
MS MSR 500 16.7372 -62.1883
MT MLT 470 35.8929 14.433
MU MUS 480 -20.2995 57.5658|Maurice
MV MDV 462 4.1744 73.5076
MW MWI 454 -13.3867 33.6081
MX MEX 484 23.92 -102.2894|México
MY MYS 458 2.5287 113.8371
MZ MOZ 508 -13.9432 37.8379|Moçambique
NA NAM 516 -20.5753 17.1082
NC NCL 540 -21.0647 165.084|Nouvelle-Calédonie
NE NER 562 17.4462 9.5044
NF NFK 574 -29.033 167.9545
NG NGA 566 9.4398 7.5032|Nàìjíríà
NI NIC 558 12.6707 -85.0693
NL NLD 528 52.4222 5.6114|Nederland
NO NOR 578 61.3571 9.68|Norge|Noreg
NP NPL 524 28.2979 83.6399|नेपाल
NR NRU 520 -0.5203 166.9326
NU NIU 570 -19.046 -169.8626
NZ NZL 554 -39.759 172.787|Aotearoa
OM OMN 512 22.1204 57.3366|عُمان
PA PAN 591 8.722 -80.3521|Panamá
PE PER 604 -12.9767 -72.9002|Perú
PF PYF 258 -17.6281 -149.4616|Polynésie française
PG PNG 598 -5.6953 143.9102
PH PHL 608 11.198 122.465|Pilipinas
PK PAK 586 29.3284 68.5456|پاکستان
PL POL 616 51.9903 19.4905|Polska
PM SPM 666 47.0403 -56.3324|Saint-Pierre-et-Miquelon
PN PCN 612 -24.3646 -128.3175
PR PRI 630 18.2347 -66.4811
PS PSE 275 32.0474 35.2913|الأراضي الفلسطينية
PT PRT 620 39.6067 -8.2718
PW PLW 585 7.5183 134.5802
PY PRY 600 -21.6745 -60.1464
QA QAT 634 25.2374 51.1435|قطر
RE REU 638 -21.1135 55.5357|La Réunion
RO ROU 642 45.7332 24.9726|România
RS SRB 688 44.1899 20.788|Србија|Srbija
RU RUS 643 58.2494 44.6865
RW RWA 646 -1.8972 30.1039|U Rwanda
SA SAU 682 23.8069 44.6996|المملكة العربية السعودية
SB SLB 090 -8.0295 159.1705
SC SYC 690 -4.6767 55.4802
SD SDN 729 16.3307 29.2607|السودان
SE SWE 752 65.8592 19.0171|Sverige
SG SGP 702 1.3666 103.8169|新加坡|Singapura|சிங்கப்பூர்
SH SHN 654 -15.9505 -5.7126
SI SVN 705 46.0608 14.9153|Slovenija
SJ SJM 744 78.7783 18.0807|Svalbard og Jan Mayen
SK SVK 703 48.734 19.0499|Slovensko
SL SLE 694 8.6174 -11.7637
SM SMR 674 43.9339 12.4412
SN SEN 686 15.1381 -14.7786|Senegaal|Sénégal
SO SOM 706 3.5689 45.1924|Soomaaliya|الصومال
SR SUR 740 4.144 -55.9109
SS SSD 728 7.2305 30.3902
ST STP 678 0.9709 7.021|São Tomé e Príncipe
SV SLV 222 13.6854 -88.8901
SX SXM 534 18.0409 -63.0701|Sint-Maarten
SY SYR 760 35.0066 38.2778|سوريا
SZ SWZ 748 -26.5337 31.4673
TC TCA 796 21.8166 -71.7527
TD TCD 148 15.143 18.645|تشاد|Tchad
TF ATF 260 -49.3037 69.1221
TG TGO 768 8.8072 1.0581
TH THA 764 15.4597 101.0732|ไทย
TJ TJK 762 38.1998 72.5873|Тоҷикистон
TK TKL 772 -8.5618 -172.4863
TL TLS 626 -8.8037 125.8547
TM TKM 795 39.8552 58.6766|Türkmenistan
TN TUN 788 33.6873 9.0079|تونس|Tunisie
TO TON 776 -21.21 -175.163
TR TUR 792 39.3454 34.5083
TT TTO 780 10.9989 -60.9184
TV TUV 798 -8.5137 179.2096
TW TWN 158 23.6524 120.8682|台灣
TZ TZA 834 -6.0519 34.9592
UA UKR 804 49.7247 32.1409|Україна
UG UGA 800 1.9726 32.9486
UM UMI 581 19.2857 166.6445
US USA 840 39.5385 -97.4826
UY URY 858 -32.9611 -55.9669
UZ UZB 860 41.6936 64.0054|Oʻzbekiston|Ўзбекистон
VA VAT 336 41.9033 12.4534|Città del Vaticano
VC VCT 670 13.0879 -61.3359
VE VEN 862 7.1825 -64.5994
VG VGB 092 18.4266 -64.6366
VI VIR 850 17.7467 -64.7792
VN VNM 704 21.7154 105.3873|Việt Nam
VU VUT 548 -15.3715 166.9088
WF WLF 876 -14.2864 -178.1374|Wallis-et-Futuna
WS WSM 882 -13.6391 -172.4382
XK XKK 983 42.5936 20.8607|Kosovë
YE YEM 887 15.3282 45.8744|اليمن
YT MYT 175 -12.7748 45.1513
ZA ZAF 710 -29.7088 23.6657
ZM ZMB 894 -14.6608 26.3953
ZW ZWE 716 -18.9116 29.9254
`;

// Major cities and national capitals: Natural Earth 1:50m populated places.
const cityRows = `
abakan RU 53.7037 91.445|Абакан|Abakan
abeche TD 13.84 20.83|Абеше|Abéché
abidjan CI 5.3231 -4.0202|Абиджан|Abidjan
abu-dhabi AE 24.4667 54.3666|Абу-Даби|Abu Dhabi
abuja NG 9.0546 7.4895|Абуджа|Abuja
acapulco MX 16.85 -99.916|Акапулько|Acapulco de Juárez|Acapulco
accra GH 5.552 -0.2187|Аккра|Accra
adana TR 36.9969 35.3181|Адана|Adana
addis-ababa ET 9.0353 38.6981|Аддис-Абеба|Addis Ababa
adelaide AU -34.933 138.5981|Аделаида|Adelaide
aden YE 12.7797 45.0095|Аден|Aden
agadez NE 16.9959 7.9828|Агадес|Agadez
agana GU 13.47 144.75|Хагатна|Hagåtña|Agana
agra IN 27.1724 78.0131|Агра|Agra
ahmedabad IN 23.032 72.5781|Ахмадабад|Ahmedabad
ahvaz IR 31.2819 48.7181|Ахваз|Ahwaz|Ahvaz
akola IN 20.71 77.01|Акола|Akola
al-jawf LY 24.2 23.29|Эль-Джауф|Al Jawf
albany AU -35.0169 117.8916|Албани|Albany
albuquerque US 35.105 -106.6413|Альбукерке|Albuquerque
aldan RU 58.603 125.3894|Алдан|Aldan
aleppo SY 36.2319 37.1681|Алеппо|Aleppo
alexandria EG 31.202 29.948|Александрия|Alexandria
algiers DZ 36.765 3.0486|Алжир|Algiers
alice-springs AU -23.701 133.88|Алис-Спрингс|Alice Springs
aligarh IN 27.8942 78.0598|Алигарх|Aligarh
allahabad IN 25.4569 81.8381|Праяградж|Allahabad
almaty KZ 43.3269 76.9131|Алма-Ата|Almaty
alta-floresta BR -9.9 -55.91|Алта-Флореста|Alta Floresta
altay CN 47.8666 88.1166|Алтай|Altay City|Altay
alvorada BR -12.47 -49.082|Алворада|Alvorada
amaravati IN 16.5337 80.5243|Амаравати|Amaravati
amarillo US 35.23 -101.83|Амарилло|Amarillo
ambarchik RU 69.651 162.3336|Амбарчик|Ambarchik
ambon ID -3.7167 128.2|Амбон|Ambon
amman JO 31.952 35.9314|Амман|Amman
amritsar IN 31.6419 74.868|Амритсар|Amritsar
amsterdam NL 52.3519 4.9147|Амстердам|Amsterdam
an-najaf IQ 32.0003 44.3354|Ан-Наджаф|Najaf
anadyr RU 64.737 177.475|Анадырь|Anadyr
anchorage US 61.214 -149.8874|Анкоридж|Anchorage
andijon UZ 40.79 72.34|Андижан|Andijan
andorra AD 42.5108 1.5266|Андорра-ла-Велья|Andorra la Vella|Andorra
angarsk RU 52.56 103.92|Ангарск|Angarsk
ankang CN 32.68 109.02|Анькан|Ankang
ankara TR 39.9292 32.8624|Анкара|Ankara
annaba DZ 36.92 7.76|Аннаба|Annaba
anshan CN 41.117 122.9381|Аньшань|Anshan
antananarivo MG -18.9147 47.5147|Антананариву|Antananarivo
antofagasta CL -23.65 -70.4|Антофагаста|Antofagasta
antsiranana MG -12.2765 49.3115|Анциранана|Antsiranana
apia WS -13.8357 -171.7686|Апиа|Apia
aqtobe KZ 50.28 57.17|Актобе|Aktobe|Aqtobe
archangel RU 64.575 40.545|Архангельск|Arkhangelsk|Archangel
arctic-bay CA 73.0333 -85.1666|Арктик-Бей|Arctic Bay
arequipa PE -16.418 -71.532|Арекипа|Arequipa
arica CL -18.5 -70.29|Арика|Arica
armidale AU -30.5123 151.6675|Армидейл|Armidale
arusha TZ -3.36 36.67|Аруша|Arusha
arviat CA 61.1086 -94.0586|Арвиат|Arviat
asansol IN 23.6853 86.9814|Асансол|Asansol
ashgabat TM 37.95 58.3833|Ашхабад|Ashgabat
asmara ER 15.3333 38.9333|Асмэра|Asmara
assab ER 13.01 42.73|Асэб|Assab
astana KZ 51.1811 71.4278|Нур-Султан|Nur-Sultan
astrakhan RU 46.3487 48.055|Астрахань|Astrakhan
asuncion PY -25.2907 -57.6258|Асунсьон|Asunción
aswan EG 24.0875 32.8989|Асуан|Aswan
asyut EG 27.19 31.1799|Асьют|Asyut
atakpame TG 7.53 1.12|Атакпаме|Atakpamé
atar MR 20.5166 -13.05|Атар|Atar
athens GR 37.9853 23.7314|Афины|Athens
atlanta US 33.7395 -84.3676|Атланта|Atlanta
atyrau KZ 47.1127 51.92|Атырау|Atyrau
auckland NZ -36.8481 174.763|Окленд|Auckland
augusta US 44.3106 -69.78|Огаста|Augusta
aurangabad IN 19.8617 75.3289|Аурангабад|Aurangabad
austin US 30.2689 -97.7447|Остин|Austin
ayoun-el-atrous MR 16.6666 -9.6167|Аюн-эль-Атрус|Ayoun el Atrous
baghdad IQ 33.3406 44.3919|Багдад|Baghdad
baguio-city PH 16.43 120.5699|Багио|Baguio
bahia-blanca AR -38.74 -62.265|Баия-Бланка|Bahía Blanca
bahir-dar ET 11.6001 37.3833|Бахр-Дар|Bahir Dar
baku AZ 40.3972 49.8603|Баку|Baku
balikpapan ID -1.25 116.83|Баликпапан|Balikpapan
baltimore US 39.2815 -76.6146|Балтимор|Baltimore
bamako ML 12.652 -8.002|Бамако|Bamako
bambari CF 5.762 20.6672|Бамбари|Bambari
bamenda CM 5.96 10.15|Баменда|Bamenda
banda-aceh ID 5.55 95.32|Банда-Ачех|Banda Aceh
bandar-e-abbas IR 27.2041 56.2721|Бендер-Аббас|Bandar Abbas|Bandar-e-Abbas
bandar-lampung ID -5.4281 105.2681|Бандар-Лампунг|Bandar Lampung
bandar-seri-begawan BN 4.8833 114.9333|Бандар-Сери-Бегаван|Bandar Seri Begawan
bandjarmasin ID -3.33 114.5801|Банджармасин|Banjarmasin|Bandjarmasin
bandundu CD -3.31 17.38|Бандунду|Bandundu
bandung ID -6.9481 107.5681|Бандунг|Bandung
banghazi LY 32.1187 20.0648|Бенгази|Benghazi|Banghazi
bangkok TH 13.7519 100.5147|Бангкок|Bangkok
bangui CF 4.3666 18.5583|Банги|Bangui
banja-luka BA 44.7804 17.18|Баня-Лука|Banja Luka
banjul GM 13.4539 -16.5917|Банжул|Banjul
baoshan CN 25.12 99.15|Баошань|Baoshan
baotou CN 40.6542 109.8201|Баотоу|Baotou
barcelona ES 41.3852 2.1814|Барселона|Barcelona
bari IT 41.1142 16.8728|Бари|Bari
barnaul RU 53.355 83.745|Барнаул|Barnaul
barranquilla CO 10.9619 -74.8019|Барранкилья|Barranquilla
barreiras BR -12.14 -45.0|Баррейрас|Barreiras
basra IQ 30.5155 47.8116|Басра|Basra
basseterre KN 17.302 -62.717|Бастер|Basseterre
batagay RU 67.656 134.635|Батагай|Batagay
baton-rouge US 30.4579 -91.1402|Батон-Руж|Baton Rouge
battambang KH 13.1 103.2|Баттамбанг|Battambang
batumi GE 41.6 41.63|Батуми|Batumi
beian CN 48.2463 126.5286|Бэйань|Bei'an
beijing CN 39.9017 116.3942|Пекин|Beijing
beira MZ -19.82 34.87|Бейра|Beira
beirut LB 33.8739 35.5078|Бейрут|Beirut
belem BR -1.4481 -48.482|Белен|Belém
belfast GB 54.5942 -5.9282|Белфаст|Belfast
belgrade RS 44.8206 20.466|Белград|Belgrade
belmopan BZ 17.252 -88.7671|Бельмопан|Belmopan
belo-horizonte BR -19.9131 -43.9169|Белу-Оризонти|Belo Horizonte
bendigo AU -36.76 144.28|Бендиго|Bendigo
bengaluru IN 12.9719 77.5581|Бангалор|Bengaluru
benguela AO -12.5783 13.4072|Бенгела|Benguela
benin-city NG 6.3424 5.6181|Бенин-Сити|Benin City
bergen NO 60.391 5.3245|Берген|Bergen
berlin DE 52.5238 13.3996|Берлин|Berlin
bern CH 46.9167 7.467|Берн|Bern
bethel US 60.7933 -161.7558|Бетел|Bethel
bhagalpur IN 25.23 86.98|Бхагалпур|Bhagalpur
bhilai IN 21.2113 81.3722|Бхилаи|Bhilai
bhopal IN 23.2519 77.408|Бхопал|Bhopal
bhubaneshwar IN 20.2724 85.8254|Бхубанешвар|Bhubaneswar
bilbao ES 43.25 -2.93|Бильбао|Bilbao
billings US 45.7883 -108.54|Биллингс|Billings
bir-lehlou EH 26.1192 -9.6525|Бир-Лелу|Bir Lehlou
birmingham GB 52.4769 -1.9219|Бирмингем|Birmingham
bishkek KG 42.875 74.5833|Бишкек|Bishkek
bismarck US 46.8083 -100.7833|Бисмарк|Bismarck
bissau GW 11.865 -15.5984|Бисау|Bissau
blagoveshchensk RU 50.2666 127.5333|Благовещенск|Blagoveshchensk
blantyre MW -15.79 34.9899|Блантайр|Blantyre
blenheim NZ -41.5135 173.955|Бленем|Blenheim
bloemfontein ZA -29.12 26.2299|Блумфонтейн|Bloemfontein
boa-vista BR 2.8161 -60.666|Боа-Виста|Boa Vista
bobo-dioulasso BF 11.18 -4.29|Бобо-Диуласо|Bobo Dioulasso
bogota CO 4.5984 -74.0853|Богота|Bogotá|Bogota
boise US 43.6086 -116.2275|Бойсе|Boise
bologna IT 44.5004 11.34|Болонья|Bologna
bordeaux FR 44.852 -0.597|Бордо|Bordeaux
bose CN 23.8997 106.6133|Байчэн|Baicheng|Bose
boston US 42.3319 -71.072|Бостон|Boston
bouake CI 7.69 -5.03|Буаке|Bouaké
brandon CA 49.8333 -99.95|Брандон|Brandon
brasilia BR -15.7814 -47.918|Бразилиа|Brasília
bratislava SK 48.15 17.117|Братислава|Bratislava
bratsk RU 56.157 101.615|Братск|Bratsk
brazzaville CG -4.2572 15.2827|Браззавиль|Brazzaville
brest BY 52.1 23.7|Брест|Brest
bridgeport US 41.1819 -73.2019|Бриджпорт|Bridgeport
bridgetown BB 13.102 -59.6165|Бриджтаун|Bridgetown
brisbane AU -27.4531 153.0331|Брисбен|Brisbane
broken-hill AU -31.95 141.4331|Брокен-Хилл|Broken Hill
broome AU -17.9618 122.2308|Брум|Broome
brussels BE 50.8353 4.3314|Брюссель|Brussels
bryansk RU 53.26 34.43|Брянск|Bryansk
bucharest RO 44.4353 26.098|Бухарест|Bucharest
budapest HU 47.502 19.0814|Будапешт|Budapest
buenos-aires AR -34.6107 -58.4325|Буэнос-Айрес|Buenos Aires
buffalo US 42.8819 -78.8819|Буффало|Buffalo
bujumbura BI -3.3761 29.36|Бужумбура|Bujumbura
bukachacha RU 52.9833 116.9166|Букачача|Bukachacha
bukhara UZ 39.78 64.43|Бухара|Bukhara
bulawayo ZW -20.17 28.58|Булавайо|Bulawayo
bumba CD 2.19 22.46|Бумба|Bumba
bur-said EG 31.26 32.29|Порт-Саид|Port Said|Bur Said
burlington US 44.4758 -73.2125|Бёрлингтон|Burlington
bursa TR 40.2019 29.0681|Бурса|Bursa
busan KR 35.097 129.0081|Пусан|Busan
busselton AU -33.6564 115.3487|Басселтон|Busselton
butembo CD 0.13 29.28|Бутембо|Butembo
cairns AU -16.8878 145.7633|Кэрнс|Cairns
cairo EG 30.0519 31.248|Каир|Cairo
calgary CA 51.0849 -114.0819|Калгари|Calgary
cali CO 3.4019 -76.5019|Кали|Cali
cambridge-bay CA 69.117 -105.0333|Кеймбридж-Бей|Cambridge Bay
campeche MX 19.83 -90.5|Сан-Франсиско-де-Кампече|Campeche
campinas BR -22.9079 -47.0559|Кампинас|Campinas
campo-grande BR -20.4481 -54.6186|Кампу-Гранди|Campo Grande
canberra AU -35.283 149.129|Канберра|Canberra
cancun MX 21.17 -86.83|Канкун|Cancun|Cancún
cape-town ZA -33.9181 18.433|Кейптаун|Cape Town
caracas VE 10.5029 -66.919|Каракас|Caracas
cardiff GB 51.4826 -3.1676|Кардифф|Cardiff
cartagena CO 10.4017 -75.5163|Картахена|Cartagena
casablanca MA 33.6019 -7.6183|Касабланка|Casablanca
casper US 42.8469 -106.3232|Каспер|Casper
castries LC 14.0079 -60.9929|Кастри|Castries
catania IT 37.5 15.08|Катания|Catania
caxias BR -4.833 -43.35|Кашиас|Caxias
caxias-do-sul BR -29.18 -51.17|Кашиас-ду-Сул|Caxias do Sul
cayenne GF 4.933 -52.33|Кайенна|Cayenne
cebu PH 10.3219 123.8981|Себу|Cebu City|Cebu
chandigarh IN 30.7219 76.7781|Чандигарх|Chandigarh
changchun CN 43.867 125.338|Чанчунь|Changchun
changsha CN 28.2019 112.968|Чанша|Changsha
charleston US 38.3497 -81.6327|Чарлстон|Charleston
charlottetown CA 46.2493 -63.1313|Шарлоттаун|Charlottetown
chattogram BD 22.3319 91.798|Читтагонг|Chattogram
chelyabinsk RU 55.1569 61.4367|Челябинск|Chelyabinsk
chengdu CN 30.6719 104.0681|Чэнду|Chengdu
chennai IN 13.0919 80.2781|Ченнаи|Chennai
chesterfield-inlet CA 63.3383 -90.7001|Честерфилд-Инлет|Chesterfield Inlet
cheyenne US 41.14 -104.8197|Шайенн|Cheyenne
chiang-mai TH 18.8 98.98|Чиангмай|Chiang Mai
chicago US 41.848 -87.6352|Чикаго|Chicago
chifeng CN 42.272 118.948|Чифэн|Chifeng
chihuahua MX 28.6469 -106.0869|Чиуауа|Chihuahua City|Chihuahua
chimbote PE -9.07 -78.57|Чимботе|Chimbote
chisinau MD 47.005 28.8577|Кишинёв|Chișinău
chita RU 52.055 113.465|Чита|Chita
chitungwiza ZW -18.0 31.1|Читунгвиза|Chitungwiza
chokurdakh RU 70.6183 147.8946|Чокурдах|Chokurdakh
chongqing CN 29.5669 106.593|Чунцин|Chongqing
choybalsan MN 48.0666 114.506|Чойбалсан|Choibalsan
christchurch NZ -43.535 172.63|Крайстчерч|Christchurch
churchill CA 58.766 -94.166|Черчилл|Churchill
cincinnati US 39.1638 -84.4589|Цинциннати|Cincinnati
ciudad-del-este PY -25.5167 -54.6161|Сьюдад-дель-Эсте|Ciudad del Este
ciudad-guayana VE 8.37 -62.62|Сьюдад-Гуаяна|Ciudad Guayana
cleveland US 41.4719 -81.6969|Кливленд|Cleveland
coihaique CL -45.57 -72.07|Койайке|Coyhaique|Coihaique
coimbatore IN 11.0019 76.9481|Коимбатур|Coimbatore
cold-bay US 55.2 -162.7151|Колд-Бей|Cold Bay
colider BR -10.8173 -55.4506|Колидер|Colíder
colima MX 19.23 -103.72|Колима|Colima
colombo LK 6.932 79.8578|Коломбо|Colombo
colorado-springs US 38.863 -104.792|Колорадо-Спрингс|Colorado Springs
columbia US 33.9969 -81.0313|Колумбия|Columbia
comodoro-rivadavia AR -45.87 -67.5|Комодоро-Ривадавия|Comodoro Rivadavia
conakry GN 9.5335 -13.6822|Конакри|Conakry
concepcion CL -36.83 -73.05|Консепсьон|Concepción
constanta RO 44.2027 28.61|Констанца|Constanța
constantine DZ 36.36 6.5999|Константина|Constantine
copiapo CL -27.3718 -70.33|Копьяпо|Copiapó
cordoba AR -31.398 -64.1842|Кордова|Córdoba
cordoba ES 37.88 -4.77|Кордова|Córdoba
corpus-christi US 27.7428 -97.4019|Корпус-Кристи|Corpus Christi
corumba BR -19.016 -57.65|Корумба|Corumbá
cotonou BJ 6.363 2.4044|Котону|Cotonou
cottica SR 3.85 -54.2333|Коттика|Cottica
cruzeiro-do-sul BR -7.63 -72.67|Крузейру-ду-Сул|Cruzeiro do Sul
cuenca EC -2.9 -79.0|Куэнка|Cuenca
cuiaba BR -15.5677 -56.0869|Куяба|Cuiabá
culiacan MX 24.8319 -107.3819|Кульякан|Culiacán
curitiba BR -25.4181 -49.3219|Куритиба|Curitiba
cusco PE -13.525 -71.9722|Куско|Cuzco|Cusco
cuttack IN 20.47 85.8899|Каттак|Pochinki|Cuttack
da-nang VN 16.06 108.25|Дананг|Da Nang
daejeon KR 36.3375 127.4231|Тэджон|Daejeon
dakar SN 14.7178 -17.4751|Дакар|Dakar
dalandzadgad MN 43.5836 104.4403|Даланзадгад|Dalanzadgad|Dalandzadgad
dalian CN 38.9248 121.6279|Далянь|Dalian
dallas US 32.772 -96.7947|Даллас|Dallas
dalnegorsk RU 44.5372 135.5172|Дальнегорск|Dalnegorsk
damascus SY 33.502 36.2981|Дамаск|Damascus
daqing CN 46.5819 124.9981|Дацин|Daqing
dar-es-salaam TZ -6.7981 39.2664|Дар-эс-Салам|Dar es Salaam
darwin AU -12.4254 130.85|Дарвин|Darwin
davao PH 7.112 125.6281|Давао|Davao City|Davao
david PA 8.4333 -82.4333|Давид|David
dawson-city CA 64.0666 -139.4167|Доусон|Dawson City
delhi IN 28.6719 77.2281|Дели|Delhi
denver US 39.7411 -104.986|Денвер|Denver
des-moines US 41.58 -93.62|Де-Мойн|Des Moines
detroit US 42.3336 -83.0513|Детройт|Detroit
devonport AU -41.1927 146.3311|Девонпорт|Devonport
dhaka BD 23.725 90.4066|Дакка|Dhaka
dhanbad IN 23.8023 86.418|Дханбад|Dhanbad
dikson RU 73.507 80.5451|Диксон|Dikson
dili TL -8.5594 125.5795|Дили|Dili
dire-dawa ET 9.59 41.86|Дыре-Дауа|Dire Dawa
dispur IN 26.144 91.7666|Диспур|Dispur
djenne ML 13.9 -4.55|Дженне|Djenné
djibouti DJ 11.595 43.148|Джибути|Djibouti
dnipro UA 48.4819 34.9981|Днепр|Dnipro
dodoma TZ -6.1833 35.75|Додома|Dodoma
doha QA 25.2866 51.533|Доха|Doha
donetsk UA 48.0019 37.828|Донецк|Donetsk
dongguan CN 23.0215 113.7505|Дунгуань|Dongguan
dongola SD 19.1666 30.4833|Донгола|Karma|Dongola
douala CM 4.0624 9.708|Дуала|Douala
douglas IM 54.1491 -4.4803|Дуглас|Douglas
dresden DE 51.05 13.75|Дрезден|Dresden
dubai AE 25.2149 55.2869|Дубай|Dubai
dubbo AU -32.26 148.5973|Даббо|Dubbo
dublin IE 53.3467 -6.257|Дублин|Dublin
dulan CN 36.1666 98.2666|Дулан|Dulan
dund-us MN 48.0166 91.6333|Ховд|Khovd|Dund-Us
dunedin NZ -45.8854 170.491|Данидин|Dunedin
dunhuang CN 40.1427 94.662|Дуньхуан|Dunhuang
durazno UY -33.41 -56.51|Дурасно|Durazno
durban ZA -29.8607 31.0109|Дурбан|Durban
dushanbe TJ 38.56 68.7739|Душанбе|Dushanbe
east-london ZA -32.97 27.87|Ист-Лондон|East London
ebolowa CM 2.9 11.15|Эболова|Ebolowa
edinburgh GB 55.9483 -3.2191|Эдинбург|Edinburgh
edmonton CA 53.552 -113.5019|Эдмонтон|Edmonton
ekibastuz KZ 51.73 75.3199|Экибастуз|Ekibastuz
el-calafate AR -50.3333 -72.3|Эль-Калафате|El Calafate
el-faiyum EG 29.31 30.84|Файюм|Faiyum|El Faiyum
el-obeid SD 13.1833 30.2167|Эль-Обейд|Al-Ubayyid
el-paso US 31.7819 -106.5119|Эль-Пасо|El Paso
eldoret KE 0.52 35.27|Элдорет|Eldoret
elko US 40.8325 -115.762|Элко|Elko
enugu NG 6.45 7.5|Энугу|Enugu
erdenet MN 49.0533 104.1183|Эрдэнэт|Erdenet
eureka US 40.793 -124.1504|Юрика|Eureka
fairbanks US 64.837 -147.7107|Фэрбанкс|Fairbanks
fargo US 46.8772 -96.7894|Фарго|Fargo
faridabad IN 28.4353 77.3147|Фаридабад|Faridabad
feira-de-santana BR -12.25 -38.97|Фейра-ди-Сантана|Feira de Santana
fez MA 34.0565 -5.0023|Фес|Fez
fianarantsoa MG -21.4333 47.0833|Фианаранцуа|Fianarantsoa
flagstaff US 35.1981 -111.6505|Флагстафф|Flagstaff
florence IT 43.78 11.25|Флоренция|Florence
florianopolis BR -27.578 -48.522|Флорианополис|Florianópolis
formosa AR -26.1728 -58.1828|Формоса|Formosa
fort-good-hope CA 66.2666 -128.6333|Форт-Гуд-Хоп|Fort Good Hope
fort-mcmurray CA 56.7333 -111.3833|Форт-Мак-Мюррей|Fort McMurray
fort-severn CA 55.9833 -87.65|Форт-Северн|Fort Severn
fort-smith CA 60.0 -111.8833|Форт-Смит|Fort Smith
fort-st-john CA 56.25 -120.8333|Форт-Сент-Джон|Fort St. John
fortaleza BR -3.7481 -38.5819|Форталеза|Fortaleza
franceville GA -1.6333 13.5833|Франсвиль|Franceville
francistown BW -21.17 27.5|Франсистаун|Francistown
frankfurt DE 50.1 8.675|Франкфурт-на-Майне|Frankfurt
freeport BS 26.5333 -78.7|Фрипорт|Freeport
freetown SL 8.472 -13.2362|Фритаун|Freetown
fresno US 36.7477 -119.773|Фресно|Fresno
ft-worth US 32.74 -97.34|Форт-Уэрт|Fort Worth|Ft.  Worth
fukuoka JP 33.597 130.4081|Фукуока|Fukuoka
funafuti TV -8.5167 179.2166|Фунафути|Funafuti
funchal PT 32.65 -16.88|Фуншал|Funchal
fuzhou CN 26.0819 119.2981|Фучжоу|Fuzhou
gaborone BW -24.6463 25.9119|Габороне|Gaborone
gao ML 16.2666 -0.05|Гао|Gao
garoua CM 9.3 13.39|Гаруа|Garoua
gaza PS 31.53 34.445|Газа|Gaza City
gdansk PL 54.36 18.64|Гданьск|Gdańsk
gejiu CN 23.38 103.1501|Гэцзю|Gejiu
geneina SD 13.45 22.44|Эль-Генейна|Geneina
general-santos PH 6.1108 125.1747|Генерал-Сантос|General Santos
geneva CH 46.21 6.14|Женева|Geneva
genoa IT 44.41 8.93|Генуя|Genoa
george ZA -33.95 22.45|Джордж|George
george-town KY 19.2947 -81.3716|Джорджтаун|George Town
george-town MY 5.4136 100.3294|Джорджтаун|George Town
georgetown GY 6.802 -58.167|Джорджтаун|Georgetown
geraldton AU -28.7666 114.6|Джералдтон|Geraldton
ghardaia DZ 32.49 3.67|Гардая|Ghardaia
ghaziabad IN 28.6623 77.4064|Газиабад|Ghaziabad
gibraltar GI 36.1283 -5.346|Гибралтар|Gibraltar
gifu JP 35.4231 136.7628|Гифу|Gifu
glasgow GB 55.8623 -4.2391|Глазго|Glasgow
goiania BR -16.7181 -49.302|Гояния|Goiânia
gold-coast AU -28.0815 153.4482|Голд-Кост|Gold Coast
golmud CN 36.4166 94.8833|Голмуд|Golmud
goma CD -1.6788 29.2218|Гома|Goma
gonder ET 12.61 37.46|Гондэр|Gondar
goroka PG -6.0833 145.3855|Горока|Goroka
gorontalo ID 0.55 123.07|Горонтало|Gorontalo
grand-turk TC 21.4664 -71.136|Коберн-Таун|Cockburn Town|Grand Turk
great-falls US 47.5003 -111.3|Грейт-Фолс|Great Falls
griffith AU -34.29 146.04|Гриффит|Griffith
grootfontein NA -19.5666 18.1166|Хрутфонтейн|Grootfontein
groznyy RU 43.3187 45.6987|Грозный|Grozny
guadalajara MX 20.672 -103.332|Гвадалахара|Guadalajara
guangzhou CN 23.1247 113.2618|Гуанчжоу|Guangzhou
guatemala GT 14.6231 -90.5289|Гватемала|Guatemala City
guayaquil EC -2.2181 -79.922|Гуаякиль|Guayaquil
guaymas MX 27.93 -110.89|Гуаймас|Guaymas
guilin CN 25.2819 110.2781|Гуйлинь|Guilin
guiyang CN 26.582 106.7181|Гуйян|Guiyang
gujranwala PK 32.1624 74.1831|Гуджранвала|Gujranwala
gulu UG 2.78 32.28|Гулу|Gulu
guwahati IN 26.162 91.768|Гувахати|Guwahati
gwalior IN 26.2 78.1692|Гвалиор|Gwalior
gwangju KR 35.1729 126.9085|Кванджу|Gwangju
hailar CN 49.2 119.7|Хайлар|Hailar
haiphong VN 20.832 106.6781|Хайфон|Haiphong
hakodate JP 41.795 140.74|Хакодате|Hakodate
halifax CA 44.65 -63.6|Галифакс|Halifax
hamadan IR 34.796 48.515|Хамадан|Hamadan
hamburg DE 53.552 9.9981|Гамбург|Hamburg
hami CN 42.827 93.515|Ичжоу|Yizhou|Hami
hamilton BM 32.2942 -64.7839|Гамильтон|Hamilton
hamilton NZ -37.7783 175.2896|Гамильтон|Hamilton
hammerfest NO 70.6613 23.688|Хаммерфест|Hammerfest
handan CN 36.5819 114.478|Ханьдань|Handan
hangzhou CN 30.2519 120.1681|Ханчжоу|Hangzhou
hanoi VN 21.0353 105.8481|Ханой|Hanoi
harare ZW -17.8158 31.0428|Хараре|Harare
harbin CN 45.7519 126.648|Харбин|Harbin
havana CU 23.1339 -82.3661|Гавана|Havana
hefei CN 31.852 117.2781|Хэфэй|Hefei
helena US 46.5927 -112.0353|Хелена|Helena
helsinki FI 60.1638 24.9325|Хельсинки|Helsinki
hengyang CN 26.882 112.5881|Хэнъян|Hengyang
herat AF 34.33 62.17|Герат|Herat
hermosillo MX 29.0989 -110.9541|Эрмосильо|Hermosillo
hilo US 19.7056 -155.0815|Хило|Hilo
hiroshima JP 34.3898 132.441|Хиросима|Hiroshima
ho-chi-minh-city VN 10.7621 106.703|Хошимин|Ho Chi Minh City
hobart AU -42.85 147.295|Хобарт|Hobart
hohhot CN 40.8219 111.6581|Хух-Хото|Hohhot
hong-kong HK 22.3069 114.1831|Гонконг|Hong Kong
honiara SB -9.438 159.9498|Хониара|Honiara
honolulu US 21.3034 -157.8583|Гонолулу|Honolulu
hotan CN 37.0997 79.9269|Хотан|Hotan
houma CN 35.62 111.21|Хоума|Houma
houston US 29.7413 -95.3484|Хьюстон|Houston
huainan CN 32.6319 116.978|Хуайнань|Huainan
huaiyin CN 33.5852 119.066|Хуайань|Huai'an|Huaiyin
huambo AO -12.748 15.7581|Уамбо|Huambo
huancayo PE -12.08 -75.2|Уанкайо|Huancayo
hubballi IN 15.3619 75.1231|Хубли|Hubli|Hubballi
hyderabad IN 17.4019 78.478|Хайдарабад|Hyderabad
hyderabad PK 25.3819 68.373|Хайдарабад|Hyderabad
iasi RO 47.1683 27.5749|Яссы|Iași
ibadan NG 7.382 3.928|Ибадан|Ibadan
ica PE -14.068 -75.7255|Ика|Ica
igloolik CA 69.2565 -81.7936|Иглулик|Igloolik
iloilo PH 10.705 122.545|Илоило|Iloilo City|Iloilo
incheon KR 37.4781 126.6403|Инчхон|Incheon
indianapolis US 39.7519 -86.172|Индианаполис|Indianapolis
indore IN 22.717 75.8631|Индаур|Indore
international-falls US 48.6011 -93.4108|Интернешнл-Фоллс|International Falls
iqaluit CA 63.7505 -68.5002|Икалуит|Iqaluit
iquique CL -20.25 -70.13|Икике|Iquique
iquitos PE -3.75 -73.25|Икитос|Iquitos
irkutsk RU 52.2846 104.2839|Иркутск|Irkutsk
isfahan IR 32.702 51.6981|Исфахан|Isfahan
islamabad PK 33.6894 73.0806|Исламабад|Islamabad
istanbul TR 41.0176 28.9743|Стамбул|Istanbul
izmir TR 38.4381 27.1498|Измир|İzmir
jabalpur IN 23.177 79.9531|Джабалпур|Jabalpur
jackson US 32.2988 -90.185|Джэксон|Jackson
jacksonville US 30.332 -81.6719|Джэксонвилл|Jacksonville
jaipur IN 26.9231 75.808|Джайпур|Jaipur
jakarta ID -6.1725 106.8275|Джакарта|Jakarta
jammu IN 32.7137 74.8448|Джамму|Jammu
jamshedpur IN 22.7895 86.1956|Джамшедпур|Jamshedpur
jayapura ID -2.533 140.7|Порт-Нумбай|Jayapura
jeddah SA 21.5188 39.2173|Джидда|Jeddah
jerusalem IL 31.7784 35.2066|Иерусалим|Jerusalem
ji-parana BR -10.8333 -61.967|Жи-Парана|Ji-Paraná
jiamusi CN 46.832 130.3481|Цзямусы|Jiamusi
jiayuguan CN 39.82 98.3|Цзяюйгуань|Jiayuguan City|Jiayuguan
jilin CN 43.8519 126.5481|Гирин|Jilin City|Jilin
jinan CN 36.6769 116.9931|Цзинань|Jinan
jinxi CN 40.7523 120.828|Цзиньси|Lianshan|Jinxi
jixi CN 45.3019 130.9681|Цзиси|Jixi
jodhpur IN 26.2937 73.0148|Джодхпур|Jodhpur
johannesburg ZA -26.1681 28.0281|Йоханнесбург|Johannesburg
juba SS 4.83 31.58|Джуба|Juba
jullundur IN 31.3369 75.5671|Джаландхар|Jalandhar|Jullundur
juneau US 58.3034 -134.4007|Джуно|Juneau
kabul AF 34.5186 69.1813|Кабул|Kabul
kabwe ZM -14.44 28.45|Кабве|Kabwe
kaduna NG 10.522 7.4381|Кадуна|Kaduna
kaedi SN 16.15 -13.5|Каэди|Kaédi
kalaburagi IN 17.35 76.82|Гулбарга|Gulbarga|Kalaburagi
kalemie CD -5.9333 29.2|Калемие|Kalemie
kalgoorlie AU -30.7354 121.46|Калгурли|Kalgoorlie
kaliningrad RU 54.7 20.4973|Калининград|Kaliningrad
kampala UG 0.3186 32.5814|Кампала|Kampala
kananga CD -5.8881 22.3981|Кананга|Kananga
kandahar AF 31.61 65.6949|Кандагар|Kandahar
kandy LK 7.28 80.67|Канди|Kandy
kankan GN 10.39 -9.31|Канкан|Kankan
kano NG 12.0019 8.5181|Кано|Kano
kanpur IN 26.4619 80.318|Канпур|Kanpur
kansas-city US 39.109 -94.606|Канзас-Сити|Kansas City
kaohsiung TW 22.6333 120.2666|Гаосюн|Kaohsiung
kaolack SN 14.15 -16.1|Каолак|Kaolack
karachi PK 24.8719 66.9881|Карачи|Karachi
karratha AU -20.7304 116.87|Каррата|Karratha
kashgar CN 39.4763 75.9699|Кашгар|Kashgar City|Kashgar
kasongo CD -4.45 26.66|Касонго|Kasongo
kassala SD 15.46 36.39|Кассала|Kassala
katherine AU -14.4666 132.2666|Кэтрин|Katherine
kathmandu NP 27.7186 85.3147|Катманду|Kathmandu
kayes CG -4.18 13.28|Кайес|Kayes
kayes ML 14.45 -11.44|Каес|Kayes
kazan RU 55.7519 49.1244|Казань|Kazan
kemerovo RU 55.34 86.09|Кемерово|Kemerovo
khabarovsk RU 48.455 135.12|Хабаровск|Khabarovsk
kharkiv UA 50.0019 36.2481|Харьков|Kharkiv
khartoum SD 15.59 32.5322|Хартум|Khartoum
khatanga RU 72.0411 102.465|Хатанга|Khatanga
khulna BD 22.8419 89.5581|Кхулна|Khulna
kiev UA 50.4353 30.5147|Киев|Kyiv
kigali RW -1.9516 30.0586|Кигали|Kigali
kikwit CD -5.03 18.85|Киквит|Kikwit
kingston JM 17.9771 -76.7674|Кингстон|Kingston
kingstown VC 13.1558 -61.2202|Кингстаун|Kingstown
kinshasa CD -4.3278 15.313|Киншаса|Kinshasa
kirkuk IQ 35.4722 44.3923|Киркук|Kirkuk
kirov RU 58.5901 49.67|Киров|Kirov
kisangani CD 0.52 25.22|Кисангани|Kisangani
kitwe ZM -12.81 28.22|Китве-Нкана|Kitwe
knoxville US 35.97 -83.92|Ноксвилл|Knoxville
kobenhavn DK 55.6805 12.5615|Копенгаген|Copenhagen|København
kochi IN 10.017 76.222|Кочин|Kochi
kochi JP 33.5624 133.5375|Коти|Kōchi
kodiak US 57.79 -152.407|Кадьяк|Kodiak
kolhapur IN 16.7 74.22|Колхапур|Kolhapur
kolkata IN 22.5696 88.3691|Калькутта|Kolkata
kolwezi CD -10.7167 25.4724|Колвези|Kolwezi
konya TR 37.877 32.4731|Конья|Konya
kota IN 25.1819 75.8331|Кота|Kota
kozhikode IN 11.2524 75.768|Кожикоде|Kozhikode
krakow PL 50.0619 19.9581|Краков|Kraków
krasnodar RU 45.02 39.0|Краснодар|Krasnodar
krasnoyarsk RU 56.0159 92.8641|Красноярск|Krasnoyarsk
kristiansand NO 58.1456 7.975|Кристиансанн|Kristiansand
kuala-lumpur MY 3.1398 101.6887|Куала-Лумпур|Kuala Lumpur
kuching MY 1.53 110.33|Кучинг|Kuching
kugluktuk CA 67.7987 -115.1253|Куглуктук|Kugluktuk
kunming CN 25.0429 102.6974|Куньмин|Kunming
kupang ID -10.1787 123.583|Купанг|Kupang
kushiro JP 42.975 144.3747|Кусиро|Kushiro
kuujjuaq CA 58.1 -68.4|Кууджуак|Kuujjuaq
kuujjuarapik CA 55.2815 -77.7658|Кууджуарапик|Kuujjuarapik
kuwait-city KW 29.3717 47.9764|Эль-Кувейт|Kuwait City
kyoto JP 35.0319 135.7481|Киото|Kyoto
kyzyl RU 51.7067 94.3831|Кызыл|Kyzyl
la-paz BO -16.496 -68.1519|Ла-Пас|La Paz
la-paz MX 24.14 -110.32|Ла-Пас|La Paz
la-serena CL -29.9 -71.25|Ла-Серена|La Serena
laayoune MA 27.15 -13.2|Эль-Аюн|Laayoune
labrador-city CA 52.9414 -66.9159|Лабрадор-Сити|Labrador City
lae PG -6.733 146.99|Лаэ|Lae
lagos NG 6.4452 3.3896|Лагос|Lagos
lahore PK 31.5619 74.3481|Лахор|Lahore
lanzhou CN 36.058 103.7901|Ланьчжоу|Lanzhou
laoag PH 18.1988 120.5936|Лаоаг|Laoag
laredo US 27.5061 -99.5072|Ларедо|Laredo
larkana PK 27.5618 68.2068|Ларкана|Larkana
las-palmas ES 28.1 -15.43|Лас-Пальмас-де-Гран-Канария|Las Palmas de Gran Canaria|Las Palmas
las-vegas US 36.1648 -115.1514|Лас-Вегас|Las Vegas
le-havre FR 49.505 0.105|Гавр|Le Havre
leh IN 34.1616 77.5723|Лех|Leh
lensk RU 60.7253 114.947|Ленск|Lensk
leon MX 21.1519 -101.702|Леон-де-лос-Альдама|León de Los Aldama|León
leticia CO -4.2012 -69.9553|Летисия|Leticia
lhasa CN 29.645 91.1|Лхаса|Lhasa
libreville GA 0.3854 9.458|Либревиль|Libreville
lille FR 50.6519 3.0781|Лилль|Lille
lilongwe MW -13.9833 33.7833|Лилонгве|Lilongwe
lima PE -12.0461 -77.052|Лима|Lima
linyi CN 35.0819 118.328|Линьи|Linyi
lisbon PT 38.7247 -9.1468|Лиссабон|Lisbon
liupanshui CN 26.5964 104.8314|Люпаньшуй|Liupanshui
livingstone ZM -17.86 25.86|Ливингстон|Livingstone
ljubljana SI 46.0553 14.515|Любляна|Ljubljana
lobamba SZ -26.4667 31.2|Лобамба|Lobamba
lome TG 6.1339 1.2208|Ломе|Lomé
london GB 51.5019 -0.1187|Лондон|London
longyearbyen SJ 78.221 15.6209|Лонгйир|Longyearbyen
los-angeles CL -37.4797 -72.3469|Лос-Анхелес|Los Ángeles|Los Angeles
los-angeles US 34.0492 -118.232|Лос-Анджелес|Los Angeles
luanda AO -8.8363 13.2325|Луанда|Luanda
lubango AO -14.91 13.49|Лубанго|Lubango
lubumbashi CD -11.6781 27.4781|Лубумбаши|Lubumbashi
lucknow IN 26.857 80.9131|Лакхнау|Lucknow
luderitz NA -26.648 15.1594|Людериц|Lüderitz
ludhiana IN 30.9297 75.8703|Лудхияна|Ludhiana
lulea SE 65.5966 22.1584|Лулео|Luleå
lusaka ZM -15.4147 28.2814|Лусака|Lusaka
luxembourg LU 49.6117 6.13|Люксембург|Luxembourg
luxor EG 25.7 32.65|Луксор|Luxor
lvov UA 49.835 24.03|Львов|Lviv
lyon FR 45.772 4.8281|Лион|Lyon
macapa BR 0.033 -51.05|Макапа|Macapá
macau MO 22.1891 113.5444|Макао|Macau
maceio BR -9.6181 -35.7319|Масейо|Maceió
madrid ES 40.402 -3.6853|Мадрид|Madrid
madurai IN 9.922 78.1181|Мадурай|Madurai
magadan RU 59.575 150.81|Магадан|Magadan
magnitogorsk RU 53.4227 58.98|Магнитогорск|Magnitogorsk
mahajanga MG -15.67 46.345|Махадзанга|Mahajanga
mahalapye BW -23.1 26.82|Махалапье|Mahalapye
maiduguri NG 11.8519 13.1581|Майдугури|Maiduguri
majuro MH 7.103 171.38|Маджуро|Majuro
makassar ID -5.138 119.4301|Макасар|Makassar
makkah SA 21.432 39.8181|Мекка|Mecca|Makkah
makurdi NG 7.73 8.53|Макурди|Makurdi
malabo GQ 3.75 8.7833|Малабо|Malabo
malakal SS 9.5369 31.656|Малакаль|Malakal
malang ID -7.978 112.6081|Маланг|Malang
malanje AO -9.54 16.34|Маланже|Malanje
male MV 4.172 73.5089|Мале|Malé
malmo SE 55.5994 13.0231|Мальмё|Malmö
managua NI 12.155 -86.2704|Манагуа|Managua
manama BH 26.2361 50.5831|Манама|Manama
manaus BR -3.0981 -60.002|Манаус|Manaus
manchester GB 53.4753 -2.2487|Манчестер|Manchester
mandalay MM 21.9719 96.0831|Мандалай|Mandalay
mandurah AU -32.5235 115.7471|Манджера|Mandurah
mangaluru IN 12.9 74.85|Мангалор|Mangalore|Mangaluru
manila PH 14.6061 120.9803|Манила|Manila
manizales CO 5.06 -75.52|Манисалес|Manizales
manukau NZ -37.0 174.885|Манукау|Manukau City|Manukau
maputo MZ -25.9533 32.5872|Мапуту|Maputo
mar-del-plata AR -38.0 -57.58|Мар-дель-Плата|Mar del Plata
maraba BR -5.35 -49.116|Мараба|Marabá
maracaibo VE 10.7319 -71.6619|Маракайбо|Maracaibo
maradi NE 13.4916 7.0964|Маради|Niamey
mariehamn AX 60.097 19.949|Мариехамн|Mariehamn
maroua CM 10.5956 14.3247|Маруа|Maroua
marrakesh MA 31.6319 -8.0019|Марракеш|Marrakesh
marseille FR 43.2919 5.3731|Марсель|Marseille
mary TM 37.6 61.8333|Мары|Mary
maseru LS -29.3167 27.4833|Масеру|Maseru
mashhad IR 36.272 59.5681|Мешхед|Mashhad
matadi CD -5.8166 13.45|Матади|Matadi
matamoros MX 25.88 -97.5|Матаморос|Matamoros
matsuyama JP 33.8455 132.7658|Мацуяма|Matsuyama
mazar-e-sharif AF 36.7 67.1|Мазари-Шариф|Mazar-i-Sharif
mazatlan MX 23.2211 -106.42|Масатлан|Juarez|Mazatlán
mbabane SZ -26.3167 31.1333|Мбабане|Mbabane
mbale UG 1.0904 34.17|Мбале|Mbale
mbandaka CD 0.04 18.26|Мбандака|Mbandaka
mbeya TZ -8.89 33.43|Мбея|Mbeya
mbuji-mayi CD -6.1481 23.5981|Мбужи-Майи|Mbuji-Mayi
medan ID 3.5819 98.6481|Медан|Medan
medellin CO 6.2769 -75.577|Медельин|Medellin|Medellín
medina SA 24.5019 39.5781|Медина|Medina
meerut IN 29.0024 77.6981|Мератх|Meerut
mekele ET 13.5 39.47|Мэкэле|Mek'ele|Mekele
melbourne AU -37.8181 144.9731|Мельбурн|Melbourne
melekeok PW 7.4874 134.6265|Мелекеок|Melekeok
memphis US 35.1447 -90.0288|Мемфис|Memphis
mendoza AR -32.8814 -68.8186|Мендоса|Mendoza
menongue AO -14.6666 17.7|Менонгве|Menongue
merida MX 20.9686 -89.6186|Мерида|Mérida
merida VE 8.5695 -71.1825|Мерида|Mérida
meru KE 0.06 37.64|Меру|Meru
mexicali MX 32.6519 -115.482|Мехикали|Mexicali
mexico-city MX 19.4444 -99.1329|Мехико|Mexico City
miami US 25.7896 -80.2261|Майами|Miami
mianyang CN 31.4648 104.69|Мяньян|Mianyang
middelburg ZA -31.5 25.01|Мидделбург|Middelburg
milan IT 45.4719 9.2031|Милан|Milan
milwaukee US 43.0296 -87.9167|Милуоки|Milwaukee
minneapolis US 44.9819 -93.2537|Миннеаполис|Minneapolis
minot US 48.2325 -101.2958|Майнот|Minot
minsk BY 53.9019 27.5647|Минск|Minsk
mirnyy RU 62.54 113.9614|Мирный|Mirny
misratah LY 32.38 15.1|Мисурата|Misrata
missoula US 46.8722 -113.9931|Мизула|Missoula
mitu CO 1.1983 -70.1736|Миту|Mitú
miyazaki JP 31.9182 131.4184|Миядзаки|Miyazaki
mogadishu SO 2.0686 45.3647|Могадишо|Mogadishu
mombasa KE -4.0381 39.688|Момбаса|Mombasa
monaco MC 43.7396 7.4069|Монако|Monaco
monrovia LR 6.3146 -10.7997|Монровия|Monrovia
monterrey MX 25.6719 -100.3319|Монтеррей|Monterrey
montes-claros BR -16.72 -43.86|Монтис-Кларус|Montes Claros
montevideo UY -34.9054 -56.1868|Монтевидео|Montevideo
montgomery US 32.3616 -86.2792|Монтгомери|Montgomery
montreal CA 45.5019 -73.5852|Монреаль|Montreal|Montréal
moradabad IN 28.8437 78.7548|Морадабад|Muradabad|Moradabad
morogoro TZ -6.82 37.66|Морогоро|Morogoro
moroni KM -11.7042 43.2402|Морони|Moroni
moscow RU 55.7541 37.6136|Москва|Moscow
mosul IQ 36.3469 43.1431|Мосул|Mosul
moundou TD 8.55 16.09|Мунду|Moundou
mount-isa AU -20.7239 139.49|Маунт-Айза|Mount Isa
mt-hagen PG -5.8632 144.2168|Маунт-Хаген|Mount Hagen|Mt.  Hagen
mufulira ZM -12.55 28.26|Муфулира|Mufulira
multan PK 30.2019 71.4531|Мултан|Multan
mumbai IN 19.0684 72.8758|Мумбаи|Mumbai
munich DE 48.1319 11.573|Мюнхен|Munich
murmansk RU 68.97 33.1|Мурманск|Murmansk
muscat OM 23.5852 58.3783|Маскат|Muscat
mwanza TZ -2.52 32.93|Мванза|Mwanza
mysuru IN 12.3119 76.6581|Майсур|Mysore|Mysuru
mzuzu MW -11.46 34.02|Мзузу|Mzuzu
nacala MZ -14.5186 40.715|Накала|Nacala
nagano JP 36.65 138.17|Нагано|Nagano
nagasaki JP 32.765 129.885|Нагасаки|Nagasaki
nagoya JP 35.1569 136.913|Нагоя|Nagoya
nagpur IN 21.1719 79.088|Нагпур|Nagpur
naha JP 26.2072 127.673|Наха|Naha
nain CA 56.5474 -61.686|Нейн|Nain
nairobi KE -1.2814 36.8147|Найроби|Nairobi
nakhon-ratchasima TH 15.0 102.1|Накхонратчасима|Nakhon Ratchasima
naltchik RU 43.4981 43.6179|Нальчик|Nalchik
namibe AO -15.19 12.16|Намибе|Moçâmedes
nampula MZ -15.136 39.293|Нампула|Nampula
nanchang CN 28.6819 115.8781|Наньчан|Nanchang
nanchong CN 30.7824 106.1281|Наньчун|Nanchong
nanded IN 19.1973 77.3083|Нандер|Nanded
nanjing CN 32.052 118.778|Нанкин|Nanjing
nanning CN 22.8219 108.3181|Наньнин|Nanning
nantes FR 47.2104 -1.59|Нант|Nantes
nanyang CN 33.0023 112.5281|Наньян|Nanyang
napier NZ -39.49 176.9265|Нейпир|Napier
naples IT 40.842 14.2431|Неаполь|Naples
narsarsuaq GL 61.1666 -45.4166|Нарсарсуак|Narsarsuaq
nashville US 36.1719 -86.7819|Нашвилл|Nashville
nasik IN 20.0024 73.778|Насик|Nashik|Nasik
nassau BS 25.0834 -77.35|Нассау|Nassau
natal BR -5.7781 -35.242|Натал|Natal
naypyidaw MM 19.7685 96.1167|Нейпьидо|Naypyidaw
ndele CF 8.4091 20.653|Нделе|N'Délé
ndjamena TD 12.115 15.0472|Нджамена|N'Djamena
neijiang CN 29.5823 105.0481|Нэйцзян|Neijiang
neuquen AR -38.95 -68.06|Неукен|Neuquén
new-delhi IN 28.6 77.2|Нью-Дели|New Delhi
new-orleans US 29.9689 -90.0884|Новый Орлеан|New Orleans
new-york US 40.7216 -73.9957|Нью-Йорк|New York City|New York
newcastle AU -32.9295 151.7702|Ньюкасл|Newcastle
niamey NE 13.5187 2.1147|Ниамей|Niamey
nicosia CY 35.1667 33.3666|Никосия|Nicosia
ningbo CN 29.8819 121.5481|Нинбо|Ningbo
niyala SD 12.06 24.89|Ньяла|Nyala
nizhneyansk RU 71.4333 136.0666|Нижнеянск|Nizhneyansk
nizhny-novgorod RU 56.335 43.9981|Нижний Новгород|Nizhny Novgorod
nizhny-tagil RU 57.92 59.975|Нижний Тагил|Nizhny Tagil
nogales MX 31.305 -110.945|Ногалес|Nogales
nome US 64.5061 -165.4064|Ном|Nome
norfolk US 36.85 -76.28|Норфолк|Norfolk
norilsk RU 69.34 88.225|Норильск|Norilsk
north-bay CA 46.3 -79.45|Норт-Бей|North Bay
nouadhibou MR 20.9 -17.056|Нуадибу|Nouadhibou
nouakchott MR 18.0864 -15.9753|Нуакшот|Nouakchott
noumea NC -22.2625 166.4443|Нумеа|Noumea|Nouméa
novi-sad RS 45.2504 19.8499|Нови-Сад|Novi Sad
novokuznetsk RU 53.75 87.115|Новокузнецк|Novokuznetsk
novosibirsk RU 55.0319 82.9581|Новосибирск|Novosibirsk
nuevo-laredo MX 27.5 -99.55|Нуэво-Ларедо|Nuevo Laredo
nukualofa TO -21.1385 -175.2206|Нукуалофа|Nuku'alofa
nukus UZ 42.47 59.615|Нукус|Nukus
nuuk GL 64.1983 -51.7327|Нуук|Nuuk
nzerekore GN 7.76 -8.83|Нзерекоре|Nzérékoré
oaxaca MX 17.0827 -96.67|Оахака-де-Хуарес|Oaxaca de Juárez|Oaxaca
obo CF 5.4 26.5|Обо|Obo
odessa UA 46.492 30.7081|Одесса|Odessa
ogbomosho NG 8.132 4.238|Огбомошо|Ogbomosho
okha RU 53.5739 142.9479|Оха|Okha
okhotsk RU 59.383 143.217|Охотск|Okhotsk
oklahoma-city US 35.472 -97.5206|Оклахома-Сити|Oklahoma City
olympia US 47.038 -122.8994|Олимпия|Olympia
omaha US 41.24 -96.01|Омаха|Omaha
omdurman SD 15.6167 32.48|Омдурман|Omdurman
omsk RU 54.9919 73.398|Омск|Omsk
oran DZ 35.7119 -0.6219|Оран|Oran
orange AU -33.28 149.1|Ориндж|Orange
oranjestad AW 12.5215 -70.0255|Ораньестад|Oranjestad
orenburg RU 51.78 55.11|Оренбург|Orenburg
orlando US 28.5119 -81.382|Орландо|Orlando
osaka JP 34.6911 135.5038|Осака|Osaka|Ōsaka
oskemen KZ 49.99 82.6149|Усть-Каменогорск|Oskemen
oslo NO 59.9186 10.748|Осло|Oslo
ottawa CA 45.4186 -75.702|Оттава|Ottawa
ouagadougou BF 12.3723 -1.5267|Уагадугу|Ouagadougou
oujda MA 34.69 -1.91|Уджда|Taza|Oujda
padang ID -0.9581 100.3581|Паданг|Padang
pago-pago AS -14.2766 -170.7066|Паго-Паго|Pago Pago
palana RU 59.084 159.95|Палана|Palana
palembang ID -2.9781 104.7481|Палембанг|Palembang
palermo IT 38.127 13.3481|Палермо|Palermo
palikir FM 6.9166 158.15|Паликир|Palikir
panama-city PA 8.97 -79.535|Панама|Panama City
papeete PF -17.5334 -149.5667|Папеэте|Papeete
parakou BJ 9.34 2.62|Параку|Parakou
paramaribo SR 5.835 -55.167|Парамарибо|Paramaribo
parepare ID -4.0167 119.6333|Паре-Паре|Parepare
paris FR 48.8581 2.353|Париж|Paris
pasto CO 1.2136 -77.2811|Пасто|San Juan de Pasto|Pasto
patna IN 25.6269 85.1281|Патна|Patna
pavlodar KZ 52.3 76.95|Павлодар|Pavlodar
peace-river CA 56.2333 -117.2833|Пис-Ривер|Peace River
pelotas BR -31.75 -52.33|Пелотас|Pelotas
pemba MZ -12.983 40.5323|Пемба|Pemba
penza RU 53.18 45.0|Пенза|Penza
perm RU 58.0019 56.248|Пермь|Perm
perth AU -31.9531 115.8381|Перт|Perth
peshawar PK 34.007 71.5331|Пешавар|Peshawar
petrolina BR -9.38 -40.51|Петролина|Petrolina
petropavlovsk-kamchatskiy RU 53.062 158.623|Петропавловск-Камчатский|Petropavlovsk-Kamchatsky
petrozavodsk RU 61.7813 34.3612|Петрозаводск|Petrozavodsk
philadelphia US 39.9459 -75.1798|Филадельфия|Philadelphia
phnom-penh KH 11.552 104.9147|Пномпень|Phnom Penh
phoenix US 33.4483 -112.0674|Финикс|Phoenix
pierre US 44.3683 -100.3506|Пирр|Pierre
pingxiang CN 27.622 113.8481|Пинсян|Pingxiang
pittsburgh US 40.4319 -80.0019|Питтсбург|Pittsburgh
piura PE -5.21 -80.63|Пьюра|Piura
podgorica ME 42.466 19.2663|Подгорица|Podgorica
point-hope US 68.3477 -166.808|Пойнт-Хоуп|Point Hope
pointe-noire CG -4.77 11.88|Пуэнт-Нуар|Pointe-Noire
ponta-delgada PT 37.7483 -25.6666|Понта-Делгада|Ponta Delgada
ponta-grossa BR -25.09 -50.16|Понта-Гроса|Ponta Grossa
port-au-prince HT 18.543 -72.338|Порт-о-Пренс|Port-au-Prince
port-elizabeth ZA -33.9681 25.5981|Порт-Элизабет|Port Elizabeth
port-gentil GA -0.72 8.78|Порт-Жантиль|Port-Gentil
port-harcourt NG 4.8119 7.0081|Порт-Харкорт|Port Harcourt
port-hedland AU -20.3104 118.606|Порт-Хедленд|Port Hedland
port-lincoln AU -34.7332 135.8666|Порт-Линкольн|Port Lincoln
port-louis MU -20.1666 57.5|Порт-Луи|Port Louis
port-moresby PG -9.4647 147.1925|Порт-Морсби|Port Moresby
port-of-spain TT 10.652 -61.517|Порт-оф-Спейн|Port of Spain|Port-of-Spain
port-sudan SD 19.6158 37.2164|Порт-Судан|Port Sudan
port-vila VU -17.7334 168.3166|Порт-Вила|Port Vila
portland AU -38.34 141.59|Портленд|Portland
portland US 45.522 -122.6819|Портленд|Portland
porto-alegre BR -30.0481 -51.202|Порту-Алегри|Porto Alegre
porto-novo BJ 6.4833 2.6166|Порто-Ново|Porto-Novo
porto-velho BR -8.75 -63.9|Порту-Велью|Porto Velho
posadas AR -27.3578 -55.8851|Посадас|Posadas
prague CZ 50.087 14.4229|Прага|Prague
praia CV 14.9167 -23.5167|Прая|Praia
pretoria ZA -25.705 28.2275|Претория|Pretoria
prince-rupert CA 54.3167 -130.33|Принс-Руперт|Prince Rupert
prudhoe-bay US 70.2922 -148.6694|Прадхо-Бей|Prudhoe Bay
pskov RU 57.83 28.3299|Псков|Pskov
pucallpa PE -8.3689 -74.535|Пукальпа|Pucallpa
puducherry IN 11.935 79.83|Пондичерри|Pondicherry|Puducherry
puebla MX 19.0326 -98.2037|Пуэбла-де-Сарагоса|Puebla City|Puebla
puerto-ayacucho VE 5.6639 -67.6236|Пуэрто-Аякучо|Puerto Ayacucho
puerto-deseado AR -47.75 -65.9|Пуэрто-Десеадо|Puerto Deseado
puerto-limon CR 10.0 -83.0333|Лимон|Limón
puerto-montt CL -41.47 -72.93|Пуэрто-Монт|Puerto Montt
pune IN 18.5164 73.8519|Пуна|Pune
punta-arenas CL -53.165 -70.94|Пунта-Аренас|Punta Arenas
putrajaya MY 2.9325 101.695|Путраджая|Putrajaya
pyongyang KP 39.0214 125.7527|Пхеньян|Pyongyang
qaanaaq GL 77.4665 -69.2296|Каанаак|Qaanaaq
qaraghandy KZ 49.885 73.115|Караганда|Karaganda|Qaraghandy
qingdao CN 36.0919 120.3281|Циндао|Qingdao
qiqihar CN 47.3469 123.988|Цицикар|Qiqihar
quanzhou CN 24.902 118.578|Цюаньчжоу|Quanzhou
quebec CA 46.84 -71.2456|Квебек|Quebec City|Québec
quelimane MZ -17.88 36.89|Келимане|Quelimane
quetta PK 30.2219 67.023|Кветта|Quetta
quetzaltenango GT 14.83 -91.52|Кесальтенанго|Quetzaltenango
quito EC -0.213 -78.502|Кито|Quito
qyzylorda KZ 44.8 65.465|Кызылорда|Kyzylorda|Qyzylorda
raba ID -8.45 118.7666|Раба|Raba
rabat MA 34.0253 -6.8364|Рабат|Rabat
rabaul PG -4.2055 152.1434|Рабаул|Rabaul
raipur IN 21.2369 81.6331|Райпур|Raipur
rajkot IN 22.312 70.7981|Раджкот|Rajkot
rajshahi BD 24.3769 88.6031|Раджшахи|Rajshahi
raleigh US 35.7727 -78.647|Роли|Raleigh
ramallah PS 31.9029 35.2062|Рамалла|Ramallah
ranchi IN 23.372 85.3281|Ранчи|Ranchi
rangoon MM 16.7853 96.1647|Янгон|Yangon
rawson AR -43.3 -65.1|Росон|Rawson
recife BR -8.0605 -34.9088|Ресифи|Recife
regina CA 50.45 -104.617|Реджайна|Regina
reno US 39.53 -119.82|Рино|Reno
repulse-bay CA 66.5295 -86.2829|Репалс-Бей|Naujaat
resolute CA 74.6833 -94.9|Резольют|Resolute
reykjavik IS 64.1435 -21.9365|Рейкьявик|Reykjavík
ribeirao-preto BR -21.17 -47.83|Рибейран-Прету|Ribeirão Preto
riberalta BO -10.983 -66.1|Риберальта|Riberalta
richmond US 37.552 -77.4519|Ричмонд|Richmond
riga LV 56.95 24.1|Рига|Riga
rio-branco BR -9.9666 -67.8|Риу-Бранку|Rio Branco
rio-de-janeiro BR -22.9073 -43.2121|Рио-де-Жанейро|Rio de Janeiro
rio-gallegos AR -51.6333 -69.2166|Рио-Гальегос|Río Gallegos
riyadh SA 24.6345 46.7205|Эр-Рияд|Riyadh
rochester US 43.1724 -77.6219|Рочестер|Rochester
rockhampton AU -23.3639 150.52|Рокгемптон|Rockhampton
rome IT 41.8979 12.4813|Рим|Rome
rosario AR -32.9492 -60.6683|Росарио|Rosario
roseau DM 15.301 -61.387|Розо|Roseau
rostov RU 47.2366 39.7107|Ростов-на-Дону|Rostov-on-Don|Rostov
rouen FR 49.4304 1.08|Руан|Rouen
rovaniemi FI 66.5 25.7159|Рованиеми|Rovaniemi
rudny KZ 52.9527 63.13|Рудный|Rudniy
ryazan RU 54.62 39.72|Рязань|Ryazan
sabha LY 27.0333 14.4333|Себха|Sabha
sacramento US 38.577 -121.472|Сакраменто|Sacramento
safi MA 32.32 -9.24|Сафи|Safi
saharanpur IN 29.97 77.55|Сахаранпур|Saharanpur
saint-george-s GD 12.0526 -61.7416|Сент-Джорджес|St. George's|Saint George's
saint-john-s AG 17.118 -61.85|Сент-Джонс|Saint John's
sakata JP 38.92 139.8501|Саката|Sakata
salem IN 11.6719 78.1781|Салем|Salem
salem US 44.9281 -123.0239|Сейлем|Salem
salt-lake-city US 40.777 -111.932|Солт-Лейк-Сити|Salt Lake City
salta AR -24.7834 -65.4166|Сальта|Salta
salvador BR -12.968 -38.4819|Салвадор|Salvador
samara RU 53.197 50.1493|Самара|Samara
samarqand UZ 39.67 66.945|Самарканд|Samarkand
samsun TR 41.28 36.3437|Самсун|Samsun
san-antonio US 29.4198 -98.4927|Сан-Антонио|San Antonio
san-bernardino US 34.1223 -117.302|Сан-Бернардино|San Bernardino
san-carlos-de-bariloche AR -41.15 -71.3|Сан-Карлос-де-Барилоче|Bariloche
san-cristobal VE 7.77 -72.25|Сан-Кристобаль|San Cristóbal
san-diego US 32.7189 -117.1509|Сан-Диего|San Diego
san-francisco US 37.7843 -122.3996|Сан-Франциско|San Francisco
san-jose CR 9.9304 -84.0788|Сан-Хосе|San José
san-jose US 37.3309 -121.8882|Сан-Хосе|San Jose
san-juan AR -31.55 -68.52|Сан-Хуан|San Juan
san-juan PR 18.44 -66.13|Сан-Хуан|San Juan
san-luis-potosi MX 22.1719 -101.0019|Сан-Луис-Потоси|San Luis Potosí
san-marino SM 43.9361 12.4418|Сан-Марино|San Marino
san-salvador SV 13.7033 -89.2156|Сан-Сальвадор|San Salvador
sanaa YE 15.3567 44.2046|Сана|Sanaa
santa-barbara US 34.4108 -119.7166|Санта-Барбара|Santa Barbara
santa-cruz BO -17.752 -63.2279|Санта-Крус-де-ла-Сьерра|Santa Cruz de la Sierra|Santa Cruz
santa-cruz EC -0.5333 -90.35|Санта-Круз|Santa Cruz
santa-fe AR -31.6239 -60.69|Санта-Фе|Santa Fe
santa-fe US 35.6869 -105.9372|Санта-Фе|Santa Fe
santa-rosa AR -36.62 -64.3|Санта-Роса|Santa Rosa
santarem BR -2.4333 -54.7|Сантарен|Santarém
santiago CL -33.4402 -70.6505|Сантьяго|Santiago
santiago DO 19.5 -70.67|Сантьяго-де-лос-Трейнта-Кабальерос|Santiago de los Caballeros|Santiago
santiago-de-cuba CU 20.025 -75.8213|Сантьяго-де-Куба|Santiago de Cuba
santo-domingo DO 18.4707 -69.9297|Санто-Доминго|Santo Domingo
sao-luis BR -2.514 -44.2679|Сан-Луис|São Luís
sao-paulo BR -23.5567 -46.627|Сан-Паулу|São Paulo
sao-tome ST 0.3375 6.7297|Сан-Томе|São Tomé
sapporo JP 43.0769 141.3381|Саппоро|Sapporo
sarajevo BA 43.85 18.383|Сараево|Sarajevo
saratov RU 51.5819 46.0281|Саратов|Saratov
saskatoon CA 52.17 -106.67|Саскатун|Saskatoon
sault-ste-marie US 46.4953 -84.3453|Су-Сент-Мари|Sault Ste. Marie
savannah US 32.0211 -81.11|Саванна|Savannah
seattle US 47.6004 -122.3153|Сиэтл|Seattle
segou ML 13.44 -6.26|Сегу|Ségou
semarang ID -6.9647 110.4181|Семаранг|Semarang
semey KZ 50.435 80.275|Семей|Semey
sendai JP 38.2684 140.8697|Сендай|Sendai
seoul KR 37.5683 126.9978|Сеул|Seoul
serowe BW -22.39 26.71|Серове|Serowe
sevastapol RU 44.6039 33.5244|Севастополь|Sevastopol
seville ES 37.405 -5.98|Севилья|Seville
shache CN 38.4261 77.25|Яркенд|Yarkant County|Shache
shanghai CN 31.2184 121.4346|Шанхай|Shanghai
shantou CN 23.372 116.6681|Шаньтоу|Shantou
shaoguan CN 24.8 113.58|Шаогуань|Shaoguan
shenyeng CN 41.8069 123.448|Шэньян|Shenyang|Shenyeng
shenzhen CN 22.5481 114.0612|Шэньчжэнь|Shenzhen
shijiazhuang CN 38.052 114.478|Шицзячжуан|Shijiazhuang
shiraz IR 29.6319 52.5681|Шираз|Shiraz
shizuishan CN 39.2333 106.769|Шицзуйшань|Shizuishan
sholapur IN 17.6724 75.8981|Солапур|Solapur|Sholapur
shreveport US 32.5 -93.77|Шривпорт|Shreveport
shymkent KZ 42.32 69.595|Шымкент|Shymkent
siem-reap KH 13.3666 103.85|Сиемреап|Siem Reap
singapore SG 1.295 103.8539|Сингапур|Singapore
sinuiju KP 40.0859 124.4213|Синыйджу|Sinuiju
sioux-falls US 43.55 -96.73|Су-Фолс|Sioux Falls
sisimiut GL 66.95 -53.6666|Сисимиут|Sisimiut
sitka US 57.0604 -135.3275|Ситка|Sitka
sittwe MM 20.14 92.88|Ситуэ|Sittwe
skopje MK 42.0 21.4335|Скопье|Skopje
smolensk RU 54.7827 32.0473|Смоленск|Smolensk
sochi RU 43.59 39.73|Сочи|Sochi
sofia BG 42.6853 23.3147|София|Sofia
sokoto NG 13.06 5.24|Сокото|Sokoto
sorocaba BR -23.49 -47.47|Сорокаба|Sorocaba
sousse TN 35.83 10.625|Сус|Sousse
spokane US 47.67 -117.4199|Спокан|Spokane
springbok ZA -29.6667 17.8833|Спрингбок|Springbok
sri-jawewardenepura-kotte LK 6.9 79.95|Шри-Джаяварденепура-Котте|Sri Jayawardenepura Kotte
srinagar IN 34.0695 74.8283|Сринагар|Srinagar
st-denis RE -20.8789 55.4481|Сен-Дени|Saint-Denis|St.-Denis
st-john-s CA 47.585 -52.681|Сент-Джонс|St. John's
st-louis US 38.637 -90.2419|Сент-Луис|St. Louis
st-paul US 44.944 -93.085|Сент-Пол|Saint Paul|St.  Paul
st-petersburg RU 59.941 30.3141|Санкт-Петербург|Saint Petersburg|St.  Petersburg
stanley FK -51.7 -57.85|Порт-Стэнли|Stanley
stavropol RU 45.05 41.98|Ставрополь|Stavropol
stockholm SE 59.3241 18.0663|Стокгольм|Stockholm
strasbourg FR 48.58 7.75|Страсбург|Strasbourg
sucre BO -19.041 -65.2595|Сукре|Sucre
suez EG 30.005 32.5499|Суэц|Suez
sukhumi GE 43.02 41.02|Сухум|Sukhumi
sundsvall SE 62.4001 17.3167|Сундсвалль|Sundsvall
surabaya ID -7.2473 112.7489|Сурабая|Surabaya
surakarta ID -7.565 110.825|Суракарта|Surakarta
surat IN 21.2019 72.8381|Сурат|Surat
surat-thani TH 9.1501 99.3401|Сураттхани|Surat Thani
surgut RU 61.2599 73.425|Сургут|Surgut
suva FJ -18.133 178.4417|Сува|Suva
suzhou CN 31.3024 120.6181|Сучжоу|Suzhou
suzhou CN 33.6381 116.9769|Сучжоу|Suzhou
sydney AU -33.8714 151.2125|Сидней|Sydney
sydney CA 46.0661 -60.18|Сидней|Sydney
syracuse US 43.05 -76.15|Сиракьюс|Syracuse
tabriz IR 38.0882 46.2993|Тебриз|Tabriz
tabuk SA 28.3838 36.555|Табук|Tabuk
tacna PE -18.0 -70.25|Такна|Tacna
tahoua NE 14.9 5.2599|Тахуа|Tahoua
taichung TW 24.1521 120.6817|Тайчжун|Taichung
taipei TW 25.0358 121.5683|Тайбэй|Taipei
taiyuan CN 37.877 112.5431|Тайюань|Taiyuan
taizz YE 13.6064 44.0375|Таиз|Ta'izz|Taizz
tallahassee US 30.45 -84.28|Таллахасси|Tallahassee
tallinn EE 59.4339 24.728|Таллин|Tallinn
taloyoak CA 69.5333 -93.5333|Талойоак|Taloyoak
tamanrasset DZ 22.785 5.5228|Таманрассет|Tamanrasset
tampa US 27.9489 -82.4606|Тампа|Tampa
tampere FI 61.5 23.75|Тампере|Tampere
tampico MX 22.3 -97.87|Тампико|Ciudad Madero Tamaulipas|Tampico
tanjungpandan ID -2.75 107.65|Танджунгпандан|Tanjung Pandan
tarakan ID 3.3 117.633|Таракан|Tarakan
tarawa KI 1.3382 173.0176|Южная Тарава|South Tarawa|Tarawa
taraz KZ 42.9 71.365|Тараз|Taraz
tarija BO -21.5167 -64.75|Тариха|Tarija
tashkent UZ 41.3038 69.2688|Ташкент|Tashkent
tbilisi GE 41.727 44.7888|Тбилиси|Tbilisi
tegucigalpa HN 14.104 -87.2195|Тегусигальпа|Tegucigalpa
tehran IR 35.6739 51.4224|Тегеран|Tehran
tel-aviv-yafo IL 32.0819 34.7681|Тель-Авив|Tel Aviv
teresina BR -5.0931 -42.782|Терезина|Teresina
ternate ID 0.793 127.363|Тернате|Ternate
tete MZ -16.17 33.58|Тете|Tete
the-hague NL 52.08 4.27|Гаага|The Hague
thessaloniki GR 40.6981 22.8831|Салоники|Thessaloniki
thimphu BT 27.473 89.639|Тхимпху|Thimphu
thiruvananthapuram IN 8.5155 76.9252|Тривандрам|Thiruvananthapuram
thompson CA 55.7499 -97.8666|Томпсон|Thompson
thunder-bay CA 48.4462 -89.275|Тандер-Бей|Thunder Bay
tianjin CN 39.0828 117.1966|Тяньцзинь|Tianjin
tianshui CN 34.602 105.918|Тяньшуй|Tianshui
tijuana MX 32.502 -117.0819|Тихуана|Tijuana
tiksi RU 71.6269 128.835|Тикси|Tiksi
timbuktu ML 16.7666 -3.0166|Томбукту|Timbuktu
timmins CA 48.4666 -81.3333|Тимминс|Timmins
tirana AL 41.3275 19.8189|Тирана|Tirana
tiruchirappalli IN 10.8005 78.6875|Тируччираппалли|Trichy|Tiruchirappalli
tmassah LY 26.3666 15.8|Тмасса|Tmassa
tokyo JP 35.687 139.7495|Токио|Tokyo
toliara MG -23.3568 43.69|Тулиара|Toliara
tomsk RU 56.495 84.975|Томск|Tomsk
tongliao CN 43.6219 122.268|Тунляо|Tongliao
topeka US 39.05 -95.67|Топика|Topeka
toronto CA 43.6646 -79.3895|Торонто|Toronto
torreon MX 25.572 -103.4219|Торреон|Torreón
toulouse FR 43.6219 1.448|Тулуза|Toulouse
townsville AU -19.2499 146.77|Таунсвилл|Townsville
trinidad BO -14.8334 -64.9|Тринидад|Trinidad
tripoli LY 32.8925 13.18|Триполи|Tripoli
tromso NO 69.6351 18.992|Тромсё|Tromsø
trondheim NO 63.4167 10.4167|Тронхейм|Trondheim
trujillo PE -8.12 -79.02|Трухильо|Trujillo
tucson US 32.2069 -110.8919|Тусон|Tucson
tucuman AR -26.8141 -65.2186|Сан-Мигель-де-Тукуман|San Miguel de Tucumán|Tucumán
tulsa US 36.12 -95.93|Талса|Tulsa
tunis TN 36.8028 10.1797|Тунис|Tunis
turin IT 45.0723 7.668|Турин|Turin
turkmenabat TM 39.11 63.58|Туркменабад|Türkmenabat
turkmenbasy TM 40.023 52.9697|Туркменбашы|Türkmenbaşy
tuxtla-gutierrez MX 16.75 -93.15|Тустла-Гутьеррес|Tuxtla Gutiérrez
tver RU 56.86 35.89|Тверь|Tver
tyumen RU 57.14 65.53|Тюмень|Tyumen
uberlandia BR -18.9 -48.28|Уберландия|Uberlândia
ufa RU 54.7919 56.0381|Уфа|Ufa
ugolnye-kopi RU 64.7333 177.7|Угольные Копи|Ugolnye Kopi
ulaanbaatar MN 47.9186 106.9147|Улан-Батор|Ulaanbaatar
ulan-ude RU 51.825 107.625|Улан-Удэ|Ulan-Ude
ulanhot CN 46.08 122.08|Улан-Хото|Ulan Hot
ulyanovsk RU 54.33 48.41|Ульяновск|Ulyanovsk
upernavik GL 72.7094 -56.1417|Упернавик|Upernavik
upington ZA -28.46 21.23|Апингтон|Upington
urumqi CN 43.807 87.5731|Урумчи|Ürümqi
ust-nera RU 64.5666 143.2|Усть-Нера|Ust-Nera
ust-ulimsk RU 57.99 102.6333|Усть-Илимск|Ust-Ilimsk
utqia-vik US 71.2906 -156.7886|Барроу|Utqiagvik|Utqiaġvik
vaasa FI 63.1 21.6|Вааса|Vaasa
vadodara IN 22.312 73.1781|Вадодара|Vadodara
vaduz LI 47.1337 9.5167|Вадуц|Vaduz
valdez US 61.136 -146.3483|Валдиз|Valdez
valdivia CL -39.8217 -73.2331|Вальдивия|Valdivia
valencia ES 39.487 -0.402|Валенсия|Valencia
valencia VE 10.2319 -67.982|Валенсия|Valencia
valletta MT 35.8997 14.5147|Валлетта|Valletta
valparaiso CL -33.0477 -71.617|Вальпараисо|Valparaíso
vancouver CA 49.2754 -123.1236|Ванкувер|Vancouver
vancouver US 45.6303 -122.64|Ванкувер|Vancouver
varanasi IN 25.3319 82.9981|Варанаси|Varanasi
vatican-city VA 41.9033 12.4534|Ватикан|Vatican City
venice IT 45.4387 12.335|Венеция|Venice
veracruz MX 19.1773 -96.16|Веракрус|Veracruz
victoria CA 48.4333 -123.35|Виктория|Victoria
victoria SC -4.6166 55.45|Виктория|Victoria
vienna AT 48.202 16.3647|Вена|Vienna
vientiane LA 17.9667 102.6|Вьентьян|Vientiane
vigo ES 42.22 -8.73|Виго|Vigo
vijayawada IN 16.5219 80.6281|Виджаявада|Vijayawada
vila-velha BR -20.338 -40.2902|Вила-Велья|Vila Velha
vilhena BR -12.7166 -60.1166|Вильена|Vilhena
vilnius LT 54.6834 25.3166|Вильнюс|Vilnius
vishakhapatnam IN 17.6829 83.2198|Вишакхапатнам|Visakhapatnam|Vishakhapatnam
vitoria-da-conquista BR -14.85 -40.84|Витория-да-Конкиста|Vitória da Conquista
vladivostok RU 43.13 131.91|Владивосток|Vladivostok
volgograd RU 48.712 44.498|Волгоград|Volgograd
vologda RU 59.21 39.92|Вологда|Vologda
vorkuta RU 67.5 64.01|Воркута|Vorkuta
voronezh RU 51.6654 39.1868|Воронеж|Voronezh
walvis-bay NA -22.9575 14.5053|Уолфиш-Бей|Walvis Bay
wangaratta AU -36.36 146.3|Уонгаратта|Wangaratta
warri NG 5.52 5.76|Варри|Warri
warsaw PL 52.2309 21.0053|Варшава|Warsaw
washington-d-c US 38.9015 -77.0114|Вашингтон|Washington|Washington,  D.C.
wau SS 7.7 27.99|Вау|Wau
welkom ZA -27.97 26.73|Велком|Welkom
wellington NZ -41.2921 174.7772|Веллингтон|Wellington
wenzhou CN 28.0219 120.6481|Вэньчжоу|Wenzhou
whitehorse CA 60.7167 -135.05|Уайтхорс|Whitehorse
whyalla AU -33.025 137.5614|Уайалла|Whyalla
willemstad CW 12.1123 -68.8724|Виллемстад|Willemstad
wilmington US 34.2255 -77.945|Уилмингтон|Wilmington
windhoek NA -22.57 17.0835|Виндхук|Windhoek
windorah AU -25.4332 142.6502|Виндора|Windorah
winnipeg CA 49.883 -97.166|Виннипег|Winnipeg
wonsan KP 39.1605 127.4308|Вонсан|Wonsan
worcester ZA -33.64 19.4399|Вустер|Worcester
wuhan CN 30.582 114.2681|Ухань|Wuhan
wuwei CN 37.928 102.641|Увэй|Wuwei
wuxi CN 31.5819 120.298|Уси|Wuxi
wuzhou CN 23.48 111.32|Учжоу|Wuzhou
xai-xai MZ -25.04 33.64|Шаи-Шаи|Xai-Xai
xiamen CN 24.4519 118.0781|Сямэнь|Xiamen
xian CN 34.277 108.8931|Сиань|Xi'an|Xian
xichang CN 27.88 102.3|Сичан|Xichang
xigaze CN 29.25 88.8833|Шигадзе|Xigazê|Xigaze
xining CN 36.6219 101.7681|Синин|Xining
xuzhou CN 34.282 117.1781|Сюйчжоу|Xuzhou
yakutsk RU 62.035 129.735|Якутск|Yakutsk
yamoussoukro CI 6.8184 -5.2755|Ямусукро|Yamoussoukro
yantai CN 37.5324 121.3981|Яньтай|Yantai
yaounde CM 3.8686 11.5147|Яунде|Yaoundé
yaroslavl RU 57.62 39.87|Ярославль|Yaroslavl
yazd IR 31.9201 54.37|Йезд|Yazd
yekaterinburg RU 56.852 60.598|Екатеринбург|Yekaterinburg
yellowknife CA 62.442 -114.397|Йеллоунайф|Yellowknife
yerevan AM 40.1831 44.5116|Ереван|Yerevan
yinchuan CN 38.4699 106.2711|Иньчуань|Yinchuan
yining CN 43.9 81.35|Кульджа|Yining City|Yining
yueyang CN 29.382 113.0981|Юэян|Yueyang
yulin CN 22.6319 110.1481|Юйлинь|Yulin
yulin CN 38.2833 109.7333|Юйлинь|Yulin
yuzhno-sakhalinsk RU 46.965 142.74|Южно-Сахалинск|Yuzhno-Sakhalinsk|Yuzhno Sakhalinsk
zagreb HR 45.8 16.0|Загреб|Zagreb
zamboanga PH 6.9219 122.0781|Замбоанга|Zamboanga City|Zamboanga
zanzibar TZ -6.16 39.2|Занзибар|Zanzibar City|Zanzibar
zaozhuang CN 34.8819 117.5681|Цзаочжуан|Zaozhuang
zhangye CN 38.93 100.45|Чжанъе|Zhangye
zhanjiang CN 21.2019 110.3781|Чжаньцзян|Zhanjiang
zhengzhou CN 34.7569 113.6631|Чжэнчжоу|Zhengzhou
zhigansk RU 66.7697 123.3711|Жиганск|Zhigansk
zhytomyr UA 50.2456 28.6622|Житомир|Zhytomyr
zibo CN 36.8214 117.9965|Цзыбо|Zibo
zinder NE 13.8 8.9833|Зиндер|Zinder
zurich CH 47.3819 8.5481|Цюрих|Zürich
zuwarah LY 32.9344 12.0791|Зуара|Zuwara
`;

const destinationRows = `
antalya TR 36.8969 30.7133|Анталья|Antalya|Анталия|AYT
bodrum TR 37.0344 27.4305|Бодрум|Bodrum|BJV
cesme TR 38.3236 26.3057|Чешме|Çeşme
fethiye TR 36.6217 29.1169|Фетхие|Fethiye
goreme TR 38.6431 34.8289|Гёреме|Göreme|Каппадокия|Cappadocia|Goreme
istanbul TR 41.0082 28.9784|Стамбул|Istanbul|İstanbul|Константинополь|IST|SAW
kas TR 36.2015 29.6377|Каш|Kaş
kusadasi TR 37.8579 27.2603|Кушадасы|Kuşadası
nevsehir TR 38.6244 34.7142|Невшехир|Nevşehir|NAV
pamukkale TR 37.9204 29.1194|Памуккале|Pamukkale|Иераполис
side TR 36.7675 31.3914|Сиде|Side
uchisar TR 38.6291 34.8053|Учхисар|Uçhisar
kutaisi GE 42.2679 42.6946|Кутаиси|Kutaisi|ქუთაისი|KUT
stepantsminda GE 42.6567 44.6434|Степанцминда|Stepantsminda|Казбеги|Kazbegi
tbilisi GE 41.7151 44.8271|Тбилиси|Tbilisi|თბილისი|TBS
vik IS 63.4197 -19.006|Вик|Vík í Mýrdal|Vik
akureyri IS 65.6839 -18.1105|Акюрейри|Akureyri
phuket TH 7.8804 98.3923|Пхукет|Phuket|ภูเก็ต|HKT
krabi TH 8.0863 98.9063|Краби|Krabi|กระบี่
ubud ID -8.5069 115.2625|Убуд|Ubud|Бали|Bali
hoi-an VN 15.8801 108.338|Хойан|Hội An|Hoi An
cambrils ES 41.0672 1.0596|Камбрильс|Cambrils
cinque-terre IT 44.1281 9.7116|Чинкве-Терре|Cinque Terre|Монтероссо
positano IT 40.6281 14.4849|Позитано|Positano
sintra PT 38.7974 -9.3904|Синтра|Sintra
meteora GR 39.7217 21.6319|Каламбака|Kalambaka|Метеоры|Meteora
oia GR 36.4618 25.3753|Ия|Oia|Санторини|Santorini
cappadocia-airport TR 38.7719 34.5345|Аэропорт Каппадокии|Nevşehir Kapadokya Airport
`;

const countryAliases = {
  AE: ['ОАЭ', 'Эмираты', 'UAE'],
  AM: ['Армении', 'Армению', 'Hayastan'],
  CN: ['КНР', 'Китая', 'People’s Republic of China', 'Zhongguo'],
  CZ: ['Чешская Республика', 'Czech Republic', 'Česko'],
  DE: ['Германию', 'Германии', 'ФРГ'],
  EG: ['Египта', 'Эль-Миср', 'Misr'],
  ES: ['Испанию', 'Испании', 'España'],
  FR: ['Францию', 'Франции'],
  GB: ['Британия', 'Англия', 'Великобританию', 'Соединённое Королевство', 'UK', 'Britain', 'Great Britain', 'England'],
  GE: ['Грузию', 'Грузии', 'Sakartvelo'],
  GR: ['Грецию', 'Греции', 'Hellas'],
  ID: ['Индонезию', 'Индонезии'],
  IN: ['Индию', 'Индии', 'Bharat'],
  IS: ['Исландию', 'Исландии'],
  IT: ['Италию', 'Италии'],
  JP: ['Японию', 'Японии', 'Nihon', 'Nippon'],
  KG: ['Киргизия', 'Киргизию', 'Kyrgyz Republic'],
  KR: ['Корея', 'Южную Корею', 'Республика Корея', 'Republic of Korea'],
  KZ: ['Казахстана', 'Qazaqstan'],
  MD: ['Молдавия', 'Молдову'],
  MM: ['Мьянму', 'Бирма', 'Burma'],
  NL: ['Голландия', 'Голландию', 'Holland'],
  RU: ['РФ', 'Россию', 'России', 'Российская Федерация', 'Russian Federation'],
  TH: ['Тай', 'Тайланда', 'Тайланд', 'Таиланда'],
  TR: ['Турции', 'Турцию', 'Turkey', 'Türkiye', 'Turkiye'],
  US: ['США', 'Америка', 'Соединённые Штаты Америки', 'United States of America', 'US', 'USA'],
  VN: ['Вьетнама', 'Viet Nam'],
};

const russianRegions = new Intl.DisplayNames('ru', { type: 'region' });
const englishRegions = new Intl.DisplayNames('en', { type: 'region' });

export const countryCatalog = countryRows.trim().split('\n').map((row) => {
  const [fields, ...localNames] = row.split('|');
  const [code, alpha3, numeric, lat, lng] = fields.split(' ');
  const flag = String.fromCodePoint(...Array.from(code, (letter) => letter.codePointAt(0) + 127397));
  return {
    code, alpha3, numeric, flag, lat: Number(lat), lng: Number(lng),
    name: russianRegions.of(code), nameEn: englishRegions.of(code),
    aliases: [...localNames, ...(countryAliases[code] ?? [])], kind: 'country',
  };
});

const countriesByCode = new Map(countryCatalog.flatMap((country) => [
  [country.code, country], [country.alpha3, country], [country.numeric, country],
]));

export function getCountry(code) {
  const id = String(code ?? '').trim().toUpperCase();
  return countriesByCode.get(/^\d+$/.test(id) ? id.padStart(3, '0') : id);
}

function parseCity(row) {
  const [fields, name, nameEn, ...aliases] = row.split('|');
  const [slug, country, lat, lng] = fields.split(' ');
  const region = getCountry(country);
  return {
    id: `${slug}-${country.toLowerCase()}`, name, nameEn, country, code: country,
    lat: Number(lat), lng: Number(lng), aliases, kind: 'city', flag: region.flag,
  };
}

const citiesById = new Map();
for (const city of cityRows.trim().split('\n').map(parseCity)) {
  if (!citiesById.has(city.id)) citiesById.set(city.id, city);
}
for (const city of destinationRows.trim().split('\n').map(parseCity)) {
  citiesById.set(city.id, city);
}
export const cityCatalog = [...citiesById.values()].sort((a, b) => a.name.localeCompare(b.name, 'ru'));

function normalizeSearch(value) {
  return String(value ?? '').toLowerCase().normalize('NFKD').replace(/\p{Mark}/gu, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, ' ').trim();
}

function indexPlace(place) {
  const country = getCountry(place.code);
  const words = [place.name, place.nameEn, ...place.aliases];
  if (place.kind === 'country') words.push(place.code, place.alpha3, place.numeric);
  const terms = [...new Set(words.map(normalizeSearch))];
  const countryTerms = [country.name, country.nameEn, country.code, ...country.aliases].map(normalizeSearch);
  return { place, terms, countryTerms };
}

const countryIndex = countryCatalog.map(indexPlace);
const cityIndex = cityCatalog.map(indexPlace);
const placeIndex = [...countryIndex, ...cityIndex];

function rankPlace(entry, query) {
  if (entry.terms[0] === query) return 5;
  if (entry.terms.includes(query)) return 4;
  if (entry.terms.some((term) => term.startsWith(query))) return 3;
  if (query.length >= 2 && entry.terms.some((term) => term.includes(query))) return 2;
  const tokens = query.split(' ');
  if (entry.place.kind === 'city' && tokens.length > 1 && entry.terms.some((term) => tokens.some((token) => term.startsWith(token)))) {
    const possibleMatches = [...entry.terms, ...entry.countryTerms];
    if (tokens.every((token) => possibleMatches.some((term) => term.includes(token)))) return 1;
  }
  return 0;
}

function searchIndex(index, query) {
  const normalized = normalizeSearch(query);
  if (!normalized) return index.map(({ place }) => place);
  return index.map((entry) => ({ place: entry.place, rank: rankPlace(entry, normalized) }))
    .filter(({ rank }) => rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map(({ place }) => place);
}

export function searchCities(query) {
  return searchIndex(cityIndex, query);
}

export function searchPlaces(query) {
  return searchIndex(placeIndex, query);
}

const photographs = {
  istanbul: { src: '/images/turkey-istanbul.webp', caption: 'Стамбул над Босфором' },
  cappadocia: { src: '/images/turkey-cappadocia.webp', caption: 'Воздушные шары над долинами Каппадокии' },
  antalya: { src: '/images/turkey-antalya.webp', caption: 'Средиземноморское побережье Антальи' },
  georgia: { src: '/images/georgia.webp', caption: 'Грузия, где хочется задержаться' },
  italy: { src: '/images/italy.webp', caption: 'Итальянские каникулы' },
};

function stop(id, day, cityId, date, title, description, options: { photo?: string; attractions?: [string, number, number][]; expenses?: [string, number, number?][]; visited?: boolean } = {}) {
  const { name, country, lat, lng } = citiesById.get(cityId);
  const { photo, attractions = [], expenses = [], visited = false } = options;
  return {
    id, day, name, title, country, code: country, lat, lng, date, description, visited,
    photos: photo ? [{ ...photographs[photo] }] : [],
    attractions: attractions.map(([name, lat, lng]) => ({ name, lat, lng, visited })),
    expenses: expenses.map(([title, planned, actual = 0]) => ({ title, planned, actual })),
  };
}

const turkeySchedule: [string, string, [string,number,number][], [string,number,number?][], string?][] = [
  ['Вечер у Босфора', 'Заселяемся в Каракёе. Оставляем чемоданы и идём к воде за первым чаем и симитом.',
    [['Галатский мост', 41.0206, 28.9733]], [['Перелёт', 46000], ['Жильё в Стамбуле', 42000], ['Такси и ужин', 4000]], 'istanbul'],
  ['Султанахмет', 'Приходим на площадь пораньше. После мечетей спускаемся в подземную цистерну, а обед оставляем на террасе.',
    [['Айя-София', 41.0086, 28.98], ['Голубая мечеть', 41.0054, 28.9768], ['Цистерна Базилика', 41.0084, 28.9778]], [['Билеты', 5200], ['Еда', 2800]]],
  ['Двор дворца', 'Гуляем по Топкапы, через парк Гюльхане спускаемся к парому. На закате остаёмся на набережной.',
    [['Дворец Топкапы', 41.0115, 28.9833], ['Парк Гюльхане', 41.0132, 28.9801]], [['Билеты во дворец', 5000], ['Паром и еда', 2600]]],
  ['Галата и Истикляль', 'Находим вид на крыши с Галатской башни. Вечером идём по Истикляль до площади Таксим.',
    [['Галатская башня', 41.0256, 28.9741], ['Улица Истикляль', 41.0333, 28.9776]], [['Подъём на башню', 3300], ['Ужин', 2700]]],
  ['Через пролив', 'Переправляемся в Кадыкёй, обедаем на рынке и гуляем по Моде. По дороге назад ловим свет на воде.',
    [['Рынок Кадыкёй', 40.9895, 29.0257], ['Набережная Моды', 40.9802, 29.0269]], [['Паром и транспорт', 700], ['Обед на рынке', 2900]]],
  ['Цветные улицы Балата', 'Без спешки поднимаемся по холмам Балата за кофе и фотографиями, а вечером выбираем специи на рынке.',
    [['Улица Киремит', 41.0303, 28.9492], ['Египетский базар', 41.0169, 28.9706]], [['Кофе и еда', 3100]]],
  ['Принцевы острова', 'Едем на утреннем пароме на Бююкаду. На острове оставляем время для пешей прогулки и обеда у причала.',
    [['Бююкада', 40.8567, 29.1201]], [['Паром', 1400], ['Обед', 2600]]],
  ['Переезд в Каппадокию', 'Летим в Невшехир и добираемся до Гёреме. Вечером отмечаем на карте смотровые площадки.',
    [['Смотровая Гёреме', 38.6405, 34.8323]], [['Перелёт и трансфер', 13500], ['Жильё в Гёреме', 28000]], 'cappadocia'],
  ['Рассвет в воздухе', 'Если погода позволит, встречаем рассвет на воздушном шаре. День оставляем свободным для отдыха и прогулки.',
    [['Долина Любви', 38.6654, 34.8108]], [['Полёт на шаре', 32000], ['Завтрак и ужин', 2900]], 'cappadocia'],
  ['Гёреме под открытым небом', 'Смотрим скальные церкви и фрески, потом гуляем по Тёмной долине. Берём воду и проверяем время закрытия музея.',
    [['Музей Гёреме', 38.6404, 34.8453], ['Тёмная церковь', 38.6379, 34.8462]], [['Входные билеты', 3900], ['Еда', 2400]]],
  ['Учхисар и Голубиная долина', 'Поднимаемся к скальной крепости, а обратно идём пешком по долине. Закат встречаем возле деревни.',
    [['Крепость Учхисар', 38.6302, 34.8058], ['Голубиная долина', 38.6265, 34.8064]], [['Вход в крепость', 700], ['Транспорт и обед', 2600]]],
  ['Подземный город', 'Спускаемся в Деринкую и обедаем в Аваносе. Вечер оставляем на случай перенесённого полёта.',
    [['Деринкую', 38.3742, 34.7342], ['Аванос', 38.7167, 34.8483]], [['Экскурсия и билеты', 6800], ['Обед', 2400]]],
  ['Дорога к морю', 'Переезжаем в Анталью, заселяемся рядом с Калеичи. Вечером идём к старой гавани.',
    [['Старая гавань', 36.8847, 30.7034]], [['Переезд', 9500], ['Жильё в Анталье', 37000], ['Ужин', 2600]], 'antalya'],
  ['Лабиринт Калеичи', 'Входим в старый город через ворота Адриана, собираем фотографии дверей и спускаемся к морю.',
    [['Ворота Адриана', 36.8858, 30.7083], ['Башня Хыдырлык', 36.8826, 30.7042]], [['Кофе и ужин', 2900]]],
  ['Первая длинная пауза', 'Проводим полдня на Коньяалты. В единственный обязательный пункт записываем купание.',
    [['Пляж Коньяалты', 36.8655, 30.6538]], [['Пляж и еда', 3400]]],
  ['Дюден у моря', 'По набережной Лары идём к водопаду. После прогулки возвращаемся в Калеичи на поздний обед.',
    [['Нижний Дюден', 36.8516, 30.7830]], [['Транспорт и еда', 2900]]],
  ['Камни Перге', 'Осматриваем колоннады и стадион. После древнего города по возможности заезжаем в Аспендос.',
    [['Перге', 36.9615, 30.8533], ['Аспендос', 36.9391, 31.1728]], [['Билеты и транспорт', 7300], ['Обед', 2400]]],
  ['Кораблик и бирюзовая бухта', 'Закладываем полдня на прогулку по морю. С собой берём книгу, полотенца и плёнку для камеры.',
    [['Марина Антальи', 36.8837, 30.7033]], [['Морская прогулка', 5300], ['Ужин', 2600]]],
  ['Последний закат', 'Утром рынок и подарки. Вечером выбираем любимое кафе и записываем, чего нам будет не хватать.',
    [['Парк Караалиоглу', 36.8816, 30.7063]], [['Подарки', 3500], ['Прощальный ужин', 4200]]],
  ['Домой', 'Собираем вещи и едем в аэропорт. В полёте выбираем фото для первой записи в дневник.',
    [['Аэропорт Антальи', 36.8987, 30.8005]], [['Обратный перелёт', 35000], ['Трансфер', 1900]]],
];

function makeTurkeyTour() {
  const stops = turkeySchedule.map(([title, description, attractions, expenses, photo], index) => {
    const cityId = index < 7 ? 'istanbul-tr' : index < 12 ? 'goreme-tr' : 'antalya-tr';
    const date = new Date(Date.UTC(2027, 5, 12 + index)).toISOString().slice(0, 10);
    return stop(`turkey-day-${index + 1}`, index + 1, cityId, date, title, description, { attractions, expenses, photo });
  });
  const budget = stops.flatMap(({ expenses }) => expenses).reduce((sum, entry) => sum + entry.planned, 0);
  return {
    id: 'turkish-express', title: 'Турецкий экспресс', status: 'planned', priority: 'high',
    description: 'Двадцать дней между двумя морями. Чай и паромы в Стамбуле, воздушные шары над Каппадокией и неделя у Средиземного моря.',
    startDate: stops[0].date, endDate: stops.at(-1).date, currency: 'RUB', budget,
    cover: photographs.cappadocia.src,
    photos: ['istanbul', 'cappadocia', 'antalya'].map((id) => ({ ...photographs[id] })), stops,
    checklist: [
      { id: 'turkey-passports', title: 'Проверить сроки действия паспортов', assignee: 'both', done: true },
      { id: 'turkey-flight', title: 'Сверить рейсы и багаж', assignee: 'me', done: true },
      { id: 'turkey-balloon', title: 'Забронировать полёт на шаре', assignee: 'her', done: false },
      { id: 'turkey-insurance', title: 'Оформить страховку', assignee: 'me', done: false },
      { id: 'turkey-cash', title: 'Подготовить наличные на первые дни', assignee: 'both', done: false },
    ],
  };
}

function makeGeorgiaTour() {
  return {
    id: 'georgia-roads', title: 'Дороги Грузии', status: 'completed', priority: 'want',
    description: 'Тёплые балконы Тбилиси, дорога по Военно-Грузинской магистрали и чай с видом на Казбек.',
    startDate: '2026-09-03', endDate: '2026-09-09', currency: 'RUB', budget: 92000,
    cover: photographs.georgia.src, photos: [{ ...photographs.georgia }],
    stops: [
      stop('georgia-1', 1, 'tbilisi-ge', '2026-09-03', 'Первый вечер в Тбилиси', 'Оставили вещи и гуляли по Сололаки, пока не закрылись последние кофейни.', {
        photo: 'georgia', visited: true, attractions: [['Серные бани', 41.6871, 44.8113]],
        expenses: [['Перелёт и жильё', 52000, 49600], ['Ужин', 3500, 3190]],
      }),
      stop('georgia-3', 3, 'stepantsminda-ge', '2026-09-05', 'Утро под Казбеком', 'Поднялись к Гергетской церкви до облаков. На обратном пути ещё долго сидели у реки.', {
        visited: true, attractions: [['Гергетская церковь', 42.6626, 44.6204]],
        expenses: [['Трансфер и ночёвки', 19500, 20500], ['Обеды', 3500, 3290]],
      }),
      stop('georgia-6', 6, 'tbilisi-ge', '2026-09-08', 'Возвращение по горной дороге', 'Купили специи на рынке и выбрали самый длинный маршрут до дома вдоль Куры.', {
        visited: true, attractions: [['Сухой мост', 41.7024, 44.8036]], expenses: [['Подарки и обратная дорога', 13500, 11700]],
      }),
    ],
    checklist: [
      { id: 'georgia-stay', title: 'Забронировать гостевой дом в горах', assignee: 'her', done: true },
      { id: 'georgia-car', title: 'Подтвердить время трансфера', assignee: 'me', done: true },
    ],
  };
}

function makeItalyTour() {
  return {
    id: 'italy-notebook', title: 'Итальянские каникулы', status: 'dream', priority: 'high',
    description: 'Начать с кофе у Пантеона, проехать через Флоренцию и проснуться среди каналов Венеции.',
    startDate: '', endDate: '', currency: 'RUB', budget: 210000,
    cover: photographs.italy.src, photos: [{ ...photographs.italy }],
    stops: [
      stop('italy-1', 1, 'rome-it', '', 'Рим пешком', 'Оставить первый день для площади Навона, Пантеона и прогулки по Трастевере.', {
        photo: 'italy', attractions: [['Пантеон', 41.8986, 12.4769]], expenses: [['Перелёт и Рим', 105000]],
      }),
      stop('italy-4', 4, 'florence-it', '', 'Флорентийский свет', 'Провести утро в Уффици и взять ужин с собой на площадь Микеланджело.', {
        attractions: [['Галерея Уффици', 43.7687, 11.2559]], expenses: [['Поезд и Флоренция', 45000]],
      }),
      stop('italy-7', 7, 'venice-it', '', 'Венеция утром', 'Сесть на вапоретто пораньше, а на второй день оставить время для Бурано.', {
        attractions: [['Мост Риальто', 45.438, 12.3359]], expenses: [['Поезд, Венеция и дорога домой', 60000]],
      }),
    ],
    checklist: [{ id: 'italy-budget', title: 'Сравнить перелёт и поезд', assignee: 'both', done: false }],
  };
}

export function createEmptyState(): AtlasState {
  return {
    version: 1, demo: false,
    profile: { me: 'Я', her: 'Партнёр', since: '', meColor: '#77dbce', herColor: '#ff987c' },
    countries: {}, tours: [], activeTourId: null,
  };
}

export function createDemoState() {
  const state = createEmptyState();
  const tour = makeTurkeyTour();
  state.demo = true;
  state.profile = { ...state.profile, me: 'Алекс', her: 'Маша', since: '2023-05-21' };
  state.tours = [tour, makeGeorgiaTour(), makeItalyTour()];
  state.activeTourId = tour.id;

  const countryGroups = [
    { status: 'visited', who: 'both', codes: ['RU', 'GE', 'AM', 'IT', 'GR', 'ES', 'FR', 'CZ', 'AT', 'HU', 'ME', 'AE'] },
    { status: 'visited', who: 'me', codes: ['DE', 'KZ', 'FI'] },
    { status: 'visited', who: 'her', codes: ['EG', 'TH'] },
    { status: 'planned', who: 'both', codes: ['TR', 'PT'] },
    { status: 'wish', who: 'both', codes: ['JP', 'IS', 'MA', 'NO', 'ID', 'NZ'] },
  ];
  for (const { status, who, codes } of countryGroups as { status: CountryRecord["status"]; who: CountryRecord["who"]; codes: string[] }[]) {
    for (const code of codes) state.countries[code] = { status, who, memories: [] };
  }

  const notes = [
    ['georgia-morning', 'tbilisi-ge', '2026-09-03', 'Первый чай в Тбилиси', 'Зашли погреться в крошечное кафе возле старого дворика. Хозяйка вынесла варенье из айвы и показала на карте, где смотреть закат.', 5, 'georgia'],
    ['italy-rome-sun', 'rome-it', '2025-04-18', 'Вечер у Тибра', 'Ноги устали после целого дня пешком. Купили один стаканчик джелато на двоих и дождались, пока над рекой зажгутся фонари.', 5, 'italy'],
  ];
  for (const [id, cityId, date, title, text, rating, photo] of notes as [string, string, string, string, string, number, string][]) {
    const { name: city, country, lat, lng } = citiesById.get(cityId);
    state.countries[country].memories.push({ id, date, title, text, rating, city, lat, lng, photos: [{ ...photographs[photo] }] });
  }
  return state;
}
