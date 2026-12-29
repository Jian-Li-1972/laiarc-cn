
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === '1') {
      document.body.classList.add('embed-mode');
    }

    const S = 14;
    const OX = 88;
    const OY = 86;

    const fx = (x) => OX + x * S;
    const fy = (y) => OY + (40 - y) * S;
    const fw = (w) => w * S;
    const fh = (h) => h * S;

    let currentLang = params.get('lang') === 'en' ? 'en' : 'zh';
    let currentFloor = params.get('floor') === '1f' ? 'ground' : 'loft';
    let currentUnit = params.get('unit') === 'metric' ? 'metric' : 'imperial';
    let selectedRoomId = currentFloor === 'ground' ? 'great_room' : 'loft_main';
    let zoomLevel = 1.0;
    const layers = { furn: true, dims: true, struct: false, flow: false };

    const t = (zh, en) => (currentLang === 'en' ? en : zh);

    function fmtLen(ft) {
      if (currentUnit === 'imperial') {
        const whole = Math.floor(ft);
        const inches = Math.round((ft - whole) * 12);
        if (inches === 12) return `${whole + 1}'-0"`;
        return `${whole}'-${inches}"`;
      }
      return `${(ft * 0.3048).toFixed(2)} m`;
    }

    function fmtArea(sqft) {
      if (currentUnit === 'imperial') return `${sqft.toLocaleString('en-US')} sq ft`;
      return `${(sqft * 0.092903).toFixed(1)} m²`;
    }

    // BILINGUAL ARCHITECTURAL ROOM & EQUIPMENT DATABASE
    const GROUND_ROOMS = [
      {
        id: 'great_room', floor: 'ground',
        name: { zh: '大客廳 · 開放式客餐廚', en: 'Great Room (Living / Dining / Kitchen)' },
        short: { zh: '大客廳', en: 'Great Room' },
        subTitle: { zh: 'Great Room (Living / Dining / Kitchen)', en: 'Open-Concept Living · 10 ft Ceilings' },
        rect: [15, 0, 40.5, 30], w: 25.5, d: 30, area: 765,
        ceiling: { zh: '10 ft (3.05 m) 平頂 + 4道西部紅雪松假梁', en: '10 ft (3.05 m) Flat w/ 4 Western Red Cedar Box Beams' },
        furniture: {
          zh: [
            '燕麥色亞麻 L 型轉角沙發（10\'×7\'）+ 干邑色真皮單人椅',
            '實木白橡木茶几 + 8\'×10\' 編織麻毛地毯',
            '通頂微水泥質感壁爐 + 懸浮雪松木壁爐架 + 線性燃氣壁爐',
            '壁爐兩側定制鼠尾草綠矮櫃 + 懸浮雪松木層板',
            '6–8 人位實木餐桌配 6 張餐椅 + 11\' 石英石中島配 4 吧椅'
          ],
          en: [
            'Oatmeal linen L-shaped sectional (10\'×7\') + cognac leather accent chair',
            'Solid white oak coffee table + 8\'×10\' woven wool-and-jute rug',
            'Full-height textured plaster fireplace w/ floating cedar mantel & linear firebox',
            'Flanking sage-green built-in lower cabinets + floating cedar shelves w/ LED accents',
            '6–8 seat oak dining table + 11\' Calacatta quartz island (sage base) w/ 4 barstools'
          ]
        },
        appliances: {
          zh: [
            '36" 嵌入式六頭燃氣灶/烤箱 + 灰泥雪松木抽油煙機',
            '36" 零嵌雙開門法式冰箱 + 中島主水槽 + 隱藏垃圾抽屜',
            '後窗下 24" 洗碗機 + 副備餐水槽 + 嵌入式抽屜微波爐'
          ],
          en: [
            '36" 6-burner slide-in gas range/oven + sculptural plaster & cedar range hood',
            '36" counter-depth French-door refrigerator + island undermount sink & pull-out trash',
            '24" built-in dishwasher under rear window + prep/bar sink + microwave drawer'
          ]
        },
        note: {
          zh: '新增閣樓位於東側車棚上方，大客廳完全保留原有 10 英尺層高與 4 道雪松木假梁，不受樓梯或結構柱干擾。',
          en: 'Because the new attic loft sits above the east carport, the Great Room preserves its full unobstructed 10-ft ceiling, four exposed cedar beams, and straight-through sightline to the East Texas pine woods.'
        }
      },
      {
        id: 'primary_bed', floor: 'ground',
        name: { zh: '主臥', en: 'Primary Bedroom' },
        short: { zh: '主臥', en: 'Primary Bed' },
        subTitle: { zh: 'Primary Bedroom', en: 'Quiet Backyard Pine-Woods Wing' },
        rect: [0, 15.5, 15, 30], w: 15, d: 14.5, area: 217.5,
        ceiling: { zh: '10 ft (3.05 m) 平頂', en: '10 ft (3.05 m) Flat Ceiling' },
        furniture: {
          zh: ['King Size 大床（6\'-4"×6\'-8"）+ 雙床頭櫃', '東側斗櫃 / 電視壁掛區 + 北窗下閱讀單椅'],
          en: ['King bed (6\'-4"×6\'-8") with matching nightstands', 'East-wall media dresser + reading armchair by rear woods window']
        },
        appliances: {
          zh: ['65" 智慧電視暗裝線管 + 56" 啞光黑直流吊扇燈'],
          en: ['65" wall-mount TV concealed conduit + 56" matte-black DC ceiling fan']
        },
        note: {
          zh: '安靜面向北側松林，分體式主臥布局保證充分私密性。',
          en: 'Positioned in the quiet NW backyard corner away from the driveway, creating a true split-bedroom luxury suite.'
        }
      },
      {
        id: 'primary_bath', floor: 'ground',
        name: { zh: '主衛（4件套）', en: 'Primary Bathroom (4-Piece)' },
        short: { zh: '主衛', en: 'Primary Bath' },
        subTitle: { zh: 'Primary Bathroom', en: 'Spa Bath + Direct WIC Access' },
        rect: [0, 0, 10, 15.5], w: 10, d: 15.5, area: 155,
        ceiling: { zh: '10 ft (3.05 m)', en: '10 ft (3.05 m) Moisture-Rated Flat' },
        furniture: {
          zh: ['7\'-6" 雙台盆浴室櫃 + 布草高櫃 + 獨立馬桶間'],
          en: ['7\'-6" double-sink quartz vanity + tall linen tower + private water closet']
        },
        appliances: {
          zh: ['66" 獨立浸泡浴缸 + 無框玻璃步入式淋浴房 + 靜音排風扇'],
          en: ['66" freestanding soaking tub + 4\'-6"×5\'-0" frameless glass walk-in shower + quiet exhaust']
        },
        note: {
          zh: '浴缸居中於前立面成對窗下，洗浴後直通步入式衣帽間。',
          en: 'Freestanding tub centers neatly beneath the paired front windows and connects seamlessly into the walk-in closet.'
        }
      },
      {
        id: 'primary_wic', floor: 'ground',
        name: { zh: '主臥衣帽間', en: 'Primary Walk-In Closet' },
        short: { zh: '衣帽間', en: 'Primary WIC' },
        subTitle: { zh: 'Primary Walk-In Closet', en: 'Full 10-ft Vertical Storage' },
        rect: [10, 0, 15, 15.5], w: 5, d: 15.5, area: 77.5,
        ceiling: { zh: '10 ft (3.05 m)', en: '10 ft (3.05 m) w/ Upper Seasonal Shelving' },
        furniture: {
          zh: ['L 型雙層實木掛衣區 + 抽屜鞋櫃 + 全身鏡'],
          en: ['L-shaped double hanging rods + built-in shoe & drawer tower + full-length mirror']
        },
        appliances: {
          zh: ['人體感應線性 LED 照明'],
          en: ['Motion-activated linear LED overhead lighting']
        },
        note: {
          zh: '充分利用 10 英尺層高做三層立體換季收納。',
          en: 'Generous 77.5 sq ft closet leveraging the 10-ft ceiling height for triple-tier seasonal storage.'
        }
      },
      {
        id: 'bed_2', floor: 'ground',
        name: { zh: '次臥 2', en: 'Bedroom 2' },
        short: { zh: '次臥 2', en: 'Bed 2' },
        subTitle: { zh: 'Bedroom 2', en: 'Front Guest / Kid Suite' },
        rect: [49, 0, 60, 11], w: 11, d: 11, area: 121,
        ceiling: { zh: '10 ft (3.05 m)', en: '10 ft (3.05 m) Flat Ceiling' },
        furniture: {
          zh: ['Queen 雙人床 + 雙床頭櫃 + 窗下書桌 + 嵌入式衣櫃'],
          en: ['Queen bed + twin nightstands + study desk under front window + 6\'-6" reach-in closet']
        },
        appliances: {
          zh: ['52" 啞光黑現代吊扇燈'],
          en: ['52" matte-black modern ceiling fan w/ LED light']
        },
        note: {
          zh: '朝向南側前院，採光通透。',
          en: 'South-facing front elevation bedroom aligned with the tall matte-black front windows.'
        }
      },
      {
        id: 'bed_3', floor: 'ground',
        name: { zh: '次臥 3', en: 'Bedroom 3 / Flex Study' },
        short: { zh: '次臥 3', en: 'Bed 3' },
        subTitle: { zh: 'Bedroom 3', en: 'Backyard Bedroom / Home Office' },
        rect: [49, 19, 60, 30], w: 11, d: 11, area: 121,
        ceiling: { zh: '10 ft (3.05 m)', en: '10 ft (3.05 m) Flat Ceiling' },
        furniture: {
          zh: ['Full/Queen 雙人床 + 辦公桌 + 步入式衣帽間'],
          en: ['Full/Queen bed + home office desk under rear window + deep walk-in closet']
        },
        appliances: {
          zh: ['52" 靜音吊扇燈 + 千兆網口預留'],
          en: ['52" quiet ceiling fan + hardwired Cat6 Ethernet drop']
        },
        note: {
          zh: '面向北側安靜松林，適合兒童房或客房。',
          en: 'Quiet north backyard orientation overlooking mature pines—ideal as a third bedroom or secondary office.'
        }
      },
      {
        id: 'mud_laundry', floor: 'ground',
        name: { zh: '洗衣房 · 玄關 & 閣樓樓梯', en: 'Mudroom, Laundry & Loft Stair' },
        short: { zh: '洗衣/樓梯', en: 'Mudroom / Stair' },
        subTitle: { zh: 'Mudroom, Laundry & Loft Stair', en: 'Carport Drop-Zone + Direct Loft Access' },
        rect: [49, 11, 60, 19], w: 11, d: 8, area: 88,
        ceiling: { zh: '10 ft (3.05 m) · 南側設直跑樓梯通往二層閣樓', en: '10 ft (3.05 m) w/ Straight-Run Stair UP to Loft' },
        furniture: {
          zh: [
            '南側緊湊直跑鋼木樓梯（寬 3\'-0"，15 級踏步 UP → 東側二層閣樓）',
            '樓梯高段下方（淨高 5\'–9\'）巧妙內嵌 6\' 雪松木換鞋卡座與掛衣鉤',
            '北側疊衣檯面與頂部收納吊櫃'
          ],
          en: [
            'Compact 3\'-0" wide wood-and-black-steel straight stair rising east to the Loft Suite',
            '6\' cedar mudroom drop-zone bench, shoe cubbies & coat hooks tucked neatly under the high stair run',
            'Folding counter and upper cabinetry along north laundry wall'
          ]
        },
        appliances: {
          zh: ['並排 27" 滾筒洗衣機 + 烘乾機（北牆布置）', '嵌入式不鏽鋼洗衣池（Utility Sink）'],
          en: ['Side-by-side 27" full-size washer & dryer along north wall', 'Built-in stainless utility sink']
        },
        note: {
          zh: '將通往二層觀星閣樓的直跑樓梯緊湊整合在玄關南側，梯下做換鞋收納，零浪費且完全不侵佔一層客廳與臥室。',
          en: 'Smart space integration: the loft staircase rises cleanly along the south edge with under-stair drop-zone storage—leaving the Great Room and all three ground-floor bedrooms 100% untouched.'
        }
      },
      {
        id: 'pantry', floor: 'ground',
        name: { zh: '步入式食品儲藏間', en: 'Walk-In Pantry' },
        short: { zh: '儲藏間', en: 'Pantry' },
        subTitle: { zh: 'Walk-In Pantry', en: '3-Step Grocery Drop from Carport' },
        rect: [40.5, 10, 45.5, 17], w: 5, d: 7, area: 35,
        ceiling: { zh: '10 ft (3.05 m)', en: '10 ft (3.05 m)' },
        furniture: {
          zh: ['U 型 16" 深實木擱板 + 小家電操作台'],
          en: ['U-shaped 16" deep solid wood shelving + small-appliance counter']
        },
        appliances: {
          zh: ['20A 專用小家電插座'],
          en: ['Dedicated 20A counter outlets for coffee bar / air fryer / mixer']
        },
        note: {
          zh: '緊貼廚房後牆並正對車棚玄關，卸載採購物資僅需 3 步。',
          en: 'Positioned directly behind the kitchen and across the hall from the carport mudroom for effortless 3-step grocery unloading.'
        }
      },
      {
        id: 'bath_2', floor: 'ground',
        name: { zh: '次衛（全衛）', en: 'Full Bath 2' },
        short: { zh: '次衛', en: 'Bath 2' },
        subTitle: { zh: 'Full Bath 2', en: 'Shared Bath w/ Natural Window Light' },
        rect: [40.5, 21.5, 45.5, 30], w: 5, d: 8.5, area: 42.5,
        ceiling: { zh: '10 ft (3.05 m)', en: '10 ft (3.05 m)' },
        furniture: {
          zh: ['36" 單台盆浴室櫃 + 鏡櫃'],
          en: ['36" single-sink quartz vanity + framed mirror']
        },
        appliances: {
          zh: ['60"×30" 浴缸淋浴組合 + 馬桶 + 排風扇'],
          en: ['60"×30" tub/shower combo + elongated toilet + exhaust fan']
        },
        note: {
          zh: '北牆設自然採光通風窗，服務次臥 2 與次臥 3。',
          en: 'Serves Bedrooms 2 & 3 with an exterior north window for natural daylight and ventilation.'
        }
      },
      {
        id: 'powder', floor: 'ground',
        name: { zh: '客衛（0.5 衛）', en: 'Half Bath / Powder Room' },
        short: { zh: '客衛 0.5', en: 'Half Bath' },
        subTitle: { zh: 'Half Bath / Powder Room', en: 'Guest Convenience off Great Room' },
        rect: [40.5, 0, 46.5, 6.5], w: 6, d: 6.5, area: 39,
        ceiling: { zh: '10 ft (3.05 m)', en: '10 ft (3.05 m)' },
        furniture: {
          zh: ['30" 懸空木質洗手台 + 圓形黑框鏡'],
          en: ['30" designer wood vanity + matte-black round mirror & sconces']
        },
        appliances: {
          zh: ['節水馬桶 + 靜音排風扇'],
          en: ['Water-efficient toilet + quiet exhaust fan']
        },
        note: {
          zh: '緊鄰大客廳與餐廳入口，賓客使用不打擾臥室區。',
          en: 'Tucked cleanly off the dining/hall transition so guests never enter private bedroom zones.'
        }
      },
      {
        id: 'mech', floor: 'ground',
        name: { zh: '設備間（空調/熱水器）', en: 'HVAC & Mechanical Closet' },
        short: { zh: '設備間', en: 'HVAC / Mech' },
        subTitle: { zh: 'HVAC & Mechanical Closet', en: 'Central Wet-Core Utilities' },
        rect: [40.5, 17, 45.5, 21.5], w: 5, d: 4.5, area: 22.5,
        ceiling: { zh: '10 ft (3.05 m)', en: '10 ft (3.05 m)' },
        furniture: {
          zh: ['側向布草擱架'],
          en: ['Side linen/utility shelving']
        },
        appliances: {
          zh: ['4 噸雙溫區變頻中央空調主機（兼顧二層閣樓獨立溫區）+ 即熱熱水器'],
          en: ['4-ton dual-zone variable-speed heat pump air handler (1F + Loft) + tankless water heater']
        },
        note: {
          zh: '處於全屋濕區核心，同時透過樓板桁架空腔就近為二層閣樓衛浴提供給排水與風道。',
          en: 'Centralized in the wet-core spine to minimize slab-on-grade plumbing runs and serve the upstairs loft bath efficiently.'
        }
      },
      {
        id: 'carport', floor: 'ground',
        name: { zh: '開放式雙車棚（上方承托閣樓）', en: 'Open-Air 2-Car Carport (Below Loft)' },
        short: { zh: '雙車棚', en: 'Carport' },
        subTitle: { zh: 'Open-Air 2-Car Carport', en: 'Continuous Gable Roof · Attic Truss Framing' },
        rect: [60, 0, 82, 30], w: 22, d: 30, area: 660,
        ceiling: { zh: '10 ft 西部紅雪松企口板吊頂', en: '10 ft Stained Western Red Cedar T&G Soffit' },
        furniture: {
          zh: ['後側 8\' 工具工作台 + 8×8 雪松木結構承重方柱與斜撐'],
          en: ['8\' rear storage workbench + 8×8 heavy cedar timber posts & knee braces']
        },
        appliances: {
          zh: ['50A 電動車充電接口 + 6 盞 2700K 嵌入式防水筒燈'],
          en: ['NEMA 14-50 50A EV charger outlet + 6 recessed 2700K wet-rated LED downlights']
        },
        note: {
          zh: '採用閣樓專用工程桁架（Attic Trusses），在不抬高屋脊的前提下於車棚上方無縫創造出二層觀星閣樓。',
          en: 'Engineered attic trusses span the full 30-ft depth seamlessly, accommodating a full-size Texas pickup + SUV below and the stargazing loft suite above.'
        }
      },
      {
        id: 'front_porch', floor: 'ground',
        name: { zh: '前門廊', en: 'Covered Front Porch' },
        short: { zh: '前門廊', en: 'Front Porch' },
        subTitle: { zh: 'Covered Front Porch', en: 'Integrated Cedar Farmhouse Entry' },
        rect: [4.5, -8, 47, 0], w: 42.5, d: 8, area: 340,
        ceiling: { zh: '西部紅雪松企口板吊頂', en: 'Stained Western Red Cedar T&G Soffit' },
        furniture: {
          zh: ['雙人實木搖椅 + 邊几 + 戶外休閒長椅'],
          en: ['Pair of wooden porch rockers + side table + cedar porch bench/swing']
        },
        appliances: {
          zh: ['啞光黑上下打光戶外壁燈 + 門廊筒燈'],
          en: ['Matte-black up/down cylinder sconces + recessed 2700K porch downlights']
        },
        note: {
          zh: '保持原外觀效果圖的 4 跨雪松木柱比例。',
          en: '8-ft deep porch preserves generous circulation past seating while echoing the 4-bay cedar facade rhythm.'
        }
      },
      {
        id: 'back_porch', floor: 'ground',
        name: { zh: '後院有頂休閒露台', en: 'Covered Back Porch' },
        short: { zh: '後露台', en: 'Back Porch' },
        subTitle: { zh: 'Covered Back Porch', en: 'Indoor-Outdoor Texas Entertaining' },
        rect: [15, 30, 40.5, 40], w: 25.5, d: 10, area: 255,
        ceiling: { zh: '西部紅雪松企口板吊頂 + 戶外吊扇', en: 'Cedar T&G Ceiling + Outdoor Ceiling Fan' },
        furniture: {
          zh: ['6 人位戶外餐桌椅 + 雙人藤椅'],
          en: ['6-seat outdoor dining table + pair of woven lounge chairs']
        },
        appliances: {
          zh: ['嵌入式不鏽鋼 BBQ 燃氣燒烤台 + 56" 戶外吊扇'],
          en: ['Built-in stainless gas BBQ grill station + 56" damp-rated matte-black fan']
        },
        note: {
          zh: '與大客廳 12 英尺推拉門直接連通。',
          en: 'Extends seamlessly through the 12-ft black sliding patio doors directly off the Great Room.'
        }
      }
    ];

    const LOFT_ROOMS = [
      {
        id: 'loft_main', floor: 'loft',
        name: { zh: '閣樓睡眠區（Queen 床 + 矮檐收納）', en: 'Loft Sleeping Nook (Queen + Eaves Storage)' },
        short: { zh: '睡眠區', en: 'Sleeping Nook' },
        subTitle: { zh: 'Loft Sleeping Nook', en: 'Exposed Cedar Trusses · Sage Built-Ins' },
        rect: [62.5, 7.5, 74.5, 16.5], w: 12.0, d: 9.0, area: 108,
        ceiling: { zh: '9\'-6" 坡屋頂白漆企口板 + 外露雪松木人字桁架', en: '9\'-6" White Plank Gable w/ Exposed Cedar Trusses & Black Steel Plates' },
        furniture: {
          zh: [
            'Queen Size 實木床（5\'-0"×6\'-8"）緊貼南側低檐布置，釋放中央通行空間',
            '床頭左右對稱定制鼠尾草綠矮檐衣櫃 + 內嵌床頭置物壁龕',
            '床尾寬闊通道直對東側 9 英尺黑框玻璃推拉門與星空露台'
          ],
          en: [
            'Queen platform bed (5\'-0"×6\'-8") tucked cleanly under the south roof slope to maximize floor openness',
            'Symmetrical sage-green built-in eaves wardrobes + recessed cedar bedside niches',
            'Clear visual & walking axis straight out the 9-ft sliding doors to the stargazing terrace'
          ]
        },
        appliances: {
          zh: ['雙側啞光黑壁掛式閱讀燈（帶 USB-C 快充口）', '屋脊隱藏式 2700K 暖光洗牆燈帶 + 獨立溫控空調風口'],
          en: ['Twin matte-black wall reading sconces w/ USB-C charging', 'Concealed 2700K ridge uplighting + dedicated loft HVAC zone']
        },
        note: {
          zh: '嚴格延續一層「暖白 + 西部紅雪松 + 鼠尾草綠 + 啞光黑」美學，巧妙利用斜頂低檐做滿牆定制衣櫃與壁龕。',
          en: 'Strictly maintains the home\'s alabaster, cedar, sage-green, and matte-black design DNA while converting low eaves into sleek built-in closets.'
        }
      },
      {
        id: 'loft_study', floor: 'loft',
        name: { zh: '閣樓學習與工作區（老虎窗採光）', en: 'Loft Study & Work Desk Nook' },
        short: { zh: '工作區', en: 'Study Desk' },
        subTitle: { zh: 'Loft Study & Work Desk Nook', en: 'Glare-Free North Shed Dormer Daylight' },
        rect: [59.5, 16.5, 66.5, 22.5], w: 7.0, d: 6.0, area: 42,
        ceiling: { zh: '8\'-2" 平坡老虎窗（Shed Dormer）充足淨高', en: '8\'-2" Full Headroom Under Matte-Black Shed Dormer' },
        furniture: {
          zh: ['6\'-0" 寬定制西部紅雪松實木工作台（帶雙側文件抽屜）', '3 層懸浮雪松木書架 + 干邑色皮革辦公椅'],
          en: ['6\'-0" custom Western Red Cedar built-in work desk w/ file drawers', '3 floating cedar bookshelves + cognac leather ergonomic desk chair']
        },
        appliances: {
          zh: ['桌面隱藏式排插（AC + USB-C）與千兆有線網口', '啞光黑/黃銅護眼工作檯燈'],
          en: ['Recessed desktop power/USB-C hub + gigabit Ethernet drop', 'Warm matte-black & brass architectural task lamp']
        },
        note: {
          zh: '置於北側老虎窗正下方，兼具完整站立淨高與均勻無眩光的北向自然光線，是安靜獨立的居家辦公角落。',
          en: 'Nestled under the north shed dormer for even, glare-free natural light and quiet focus completely separated from the ground-floor living zone.'
        }
      },
      {
        id: 'loft_bath', floor: 'loft',
        name: { zh: '閣樓獨立衛浴（含天窗浸泡浴缸）', en: 'Loft Compact Full Bath (Skylight Tub)' },
        short: { zh: '閣樓衛浴', en: 'Loft Bath' },
        subTitle: { zh: 'Loft Compact Full Bath w/ Soaking Tub', en: 'Stargazing Skylight Above 60" Tub' },
        rect: [66.5, 16.5, 74.5, 22.5], w: 8.0, d: 6.0, area: 48,
        ceiling: { zh: '坡頂內嵌觀星斜天窗（Skylight）+ 老虎窗淨高', en: 'Sloped Ceiling w/ Operable Stargazing Skylight + Dormer Headroom' },
        furniture: {
          zh: ['啞光黑細框玻璃口袋推拉門（零開門佔地）', '30" 緊湊型鼠尾草綠定制洗手台 + 圓形黑框鏡'],
          en: ['Matte-black framed glass pocket door (zero swing clearance needed)', '30" compact sage-green custom vanity + round matte-black mirror']
        },
        appliances: {
          zh: ['60" 獨立式深泡浴缸，正上方開可開啟式坡頂觀星斜天窗', '啞光黑入牆式浴缸龍頭 + 手持花灑 + 節水馬桶 + 靜音排風扇'],
          en: ['60" freestanding deep soaking tub positioned directly beneath a stargazing roof skylight', 'Wall-mount matte-black tub filler + handheld shower wand + compact toilet + quiet exhaust']
        },
        note: {
          zh: '僅用 8\'×6\'（4.5 m²）即可容納獨立深泡浴缸、洗手台與馬桶三大功能，實現「邊泡澡邊看星空」體驗。',
          en: 'Hyper-efficient 8\'×6\' footprint packs a full 60" soaking tub under the stars, vanity, and toilet—routed through the floor truss cavity straight to the 1F wet wall.'
        }
      },
      {
        id: 'loft_stair', floor: 'loft',
        name: { zh: '樓梯到達廳 & 矮檐儲物', en: 'Stair Landing & Eaves Storage' },
        short: { zh: '樓梯廳', en: 'Landing' },
        subTitle: { zh: 'Stair Landing & Eaves Storage', en: 'Full Ridge Headroom Arrival' },
        rect: [56.5, 7.5, 62.5, 16.5], w: 6.0, d: 9.0, area: 62,
        ceiling: { zh: '坡屋頂挑高淨空（滿足 ≥ 6\'-8" 規範淨高）', en: 'Full Code-Compliant Headroom (≥ 6\'-8") at Ridge' },
        furniture: {
          zh: ['啞光黑細鋼條極簡安全護欄', '南側低檐內嵌行李/換季儲物暗櫃（3\'×6\'）'],
          en: ['Minimalist matte-black steel picket guardrail', 'Built-in 3\'×6\' luggage & seasonal storage cabinet in south eave']
        },
        appliances: {
          zh: ['人體感應樓梯踏步暖光夜燈（2700K）'],
          en: ['Motion-activated 2700K LED stair step lights']
        },
        note: {
          zh: '從一層洗衣玄關順暢上行至二層中央屋脊高點區域，進出完全不碰頭。',
          en: 'Arrives right beneath the central gable ridge for effortless standing height, branching left to the study, ahead to the terrace, and right to the bed nook.'
        }
      },
      {
        id: 'loft_terrace', floor: 'loft',
        name: { zh: '露天觀星小露台（屋面內嵌退台）', en: 'Open-Sky Stargazing Terrace' },
        short: { zh: '觀星露台', en: 'Stargazing Deck' },
        subTitle: { zh: 'Open-Sky Stargazing Terrace', en: 'Recessed Roof-Cut Deck · Zero Overhang' },
        rect: [74.5, 8.0, 82.0, 22.0], w: 7.5, d: 14.0, area: 105,
        ceiling: { zh: '完全露天無頂（Open-to-Sky 屋面切口，零遮擋觀星視野）', en: '100% Open to Sky (Unobstructed Night-Sky Roof Cutout)' },
        furniture: {
          zh: ['防腐西部紅雪松實木甲板地板（下方 TPO 防水與隱形排水）', '2 張可調角度戶外觀星躺椅 + 雪松木邊几 + 黑鋼拉索護欄'],
          en: ['Western Red Cedar deck boards over sloped TPO waterproof membrane', '2 reclining stargazing lounge chairs + cedar side table + matte-black cable railing']
        },
        appliances: {
          zh: ['天文望遠鏡專屬觀測點位 + 戶外防雨插座', '符合暗夜保護標準的 2200K 超暖低位踏步微光照明'],
          en: ['Dedicated astronomy telescope corner + weatherproof GFCI outlet', 'Dark-sky friendly 2200K ultra-warm low-glare step lights']
        },
        note: {
          zh: '嚴格嵌入原建築東側車棚上方坡屋面輪廓內，從外部看與黑金屬屋頂嚴絲合縫；仰望即為無遮擋的松林星空。',
          en: 'Recessed seamlessly inside the east gable roofline above the carport—preserving the clean barndominium silhouette while opening directly to Montgomery\'s starry pine-forest sky.'
        }
      }
    ];

    const APPLIANCE_SCHEDULE = [
      { code: 'L-B1', name: { zh: '60" 獨立浸泡浴缸 + 觀星斜天窗', en: '60" Freestanding Soaking Tub + Skylight' }, loc: { zh: '二層閣樓衛浴', en: 'Loft Bath' }, spec: { zh: '配啞光黑入牆龍頭及手持花灑，天窗帶電動遮光簾', en: 'Matte-black wall filler & handheld shower; motorized blackout shade on skylight' } },
      { code: 'L-S1', name: { zh: '暗夜級 2200K 低位觀星地腳燈', en: 'Dark-Sky 2200K Low-Level Deck Lights' }, loc: { zh: '二層觀星露台', en: 'Stargazing Deck' }, spec: { zh: '防眩光下照，配防雨戶外插座支援天文望遠鏡供電', en: 'Shielded downward glow + weatherproof GFCI outlet for telescope mount' } },
      { code: 'L-W1', name: { zh: '書桌隱藏電源 + 千兆有線網路', en: 'Recessed Desk Power + Cat6 Ethernet' }, loc: { zh: '二層工作台', en: 'Loft Study' }, spec: { zh: '獨立雙溫區空調送風，安靜高效居家辦公', en: 'Dedicated dual-zone HVAC supply for quiet year-round remote work' } },
      { code: 'K1', name: { zh: '36" 六頭燃氣灶 + 烤箱', en: '36" 6-Burner Slide-In Gas Range' }, loc: { zh: '一層開放廚房', en: '1F Kitchen' }, spec: { zh: '不鏽鋼專業級，配灰泥雪松木定制油煙機', en: 'Pro-style stainless range beneath custom plaster & cedar range hood' } },
      { code: 'K2', name: { zh: '36" 雙開門法式冰箱', en: '36" Counter-Depth French-Door Fridge' }, loc: { zh: '一層開放廚房', en: '1F Kitchen' }, spec: { zh: '零嵌平嵌深度，帶內置製冰機', en: 'Flush counter-depth stainless w/ internal water & ice dispenser' } },
      { code: 'K3', name: { zh: '24" 全嵌式洗碗機 + 微波抽屜', en: '24" Built-In Dishwasher + Microwave Drawer' }, loc: { zh: '一層開放廚房', en: '1F Kitchen' }, spec: { zh: '靜音不鏽鋼內膽，緊鄰後窗備餐區', en: 'Quiet stainless tub under rear window; under-counter microwave drawer' } },
      { code: 'W1', name: { zh: '27" 滾筒洗衣機 + 烘乾機', en: '27" Side-by-Side Washer & Dryer' }, loc: { zh: '一層洗衣玄關', en: '1F Mudroom' }, spec: { zh: '並排布置於北牆，避讓南側閣樓直跑樓梯', en: 'Positioned along north wall with direct exterior vent, clearing loft stair' } },
      { code: 'M1', name: { zh: '4 噸雙溫區中央空調 + 熱水器', en: '4-Ton Dual-Zone HVAC + Tankless WH' }, loc: { zh: '一層設備間', en: '1F Mechanical' }, spec: { zh: '1F 與 Loft 獨立溫控，樓板空腔走管', en: 'Independent 1F & Loft thermostats; compact plumbing routed through floor trusses' } },
      { code: 'G1', name: { zh: '60" 現代線性壁爐', en: '60" Linear Gas Fireplace' }, loc: { zh: '一層大客廳', en: '1F Great Room' }, spec: { zh: '微水泥通頂煙囪 + 懸浮雪松木壁爐架', en: 'Full-height textured limewash plaster surround w/ floating cedar mantel' } },
      { code: 'O1', name: { zh: '戶外 BBQ 燒烤台 + 50A 車棚電樁', en: 'Built-In Gas BBQ + 50A EV Outlet' }, loc: { zh: '後露台 / 車棚', en: 'Porch / Carport' }, spec: { zh: '天然氣直連燒烤爐 + NEMA 14-50 EV 預留', en: 'Plumbed gas grill on rear porch + Level 2 EV receptacle in carport' } }
    ];

    const GALLERY_ITEMS = [
      {
        src: '../assets/montgomery-barndo/exterior-loft.jpg',
        title: { zh: '外觀效果圖（含車棚上方觀星閣樓）', en: 'Exterior Hero (With Integrated Stargazing Loft)' },
        desc: { zh: '一體式黑金屬直立鎖邊屋面無痕嵌入平坡老虎窗與雪松露台', en: 'Matte-black standing-seam metal roof seamlessly houses the shed dormer & recessed cedar terrace' },
        cap: { zh: '外觀升級版：鼠尾草綠板條掛板、啞光黑一體式屋面，車棚上方無痕嵌入老虎窗與雪松觀星露台', en: 'Updated Exterior: Muted sage board-and-batten siding, matte-black single roofline, cedar porch & carport with integrated dormer and stargazing balcony' }
      },
      {
        src: '../assets/montgomery-barndo/loft-interior.jpg',
        title: { zh: '二層觀星閣樓室內（床 + 書桌 + 天窗浴缸 + 星空露台）', en: 'Compact Loft Suite Interior (Bed, Study, Skylight Tub & Terrace)' },
        desc: { zh: '260 sq ft 緊湊實用套房，直通 105 sq ft 無頂松林觀星露台', en: '260 sq ft efficient loft opening directly onto a 105 sq ft open-sky cedar stargazing deck' },
        cap: { zh: '二層緊湊觀星閣樓套房：外露雪松桁架、老虎窗書桌、帶天窗浸泡浴缸衛浴、鼠尾草綠矮檐收納床位與露天星空露台', en: 'Compact Stargazing Loft: Exposed cedar trusses, dormer study desk, freestanding soaking tub under skylight, sage eaves storage & starry pine-forest deck' }
      },
      {
        src: '../assets/montgomery-barndo/great-room.jpg',
        title: { zh: '一層大客廳 Great Room（10 ft 層高）', en: 'Ground-Floor Great Room (10-ft Ceilings)' },
        desc: { zh: '西部紅雪松假梁與鼠尾草綠中島、壁爐定制櫃形成室內外色彩呼應', en: 'Western Red Cedar box beams, plaster fireplace & sage built-ins tying exterior palette indoors' },
        cap: { zh: '一層大客廳 Great Room：10 英尺層高雪松木假梁、微水泥壁爐、鼠尾草綠定制矮櫃與開放式廚房中島', en: 'Ground-Floor Great Room: 10-ft ceilings with four cedar box beams, limewash fireplace, sage-green built-ins & Calacatta quartz island' }
      },
      {
        src: '../assets/montgomery-barndo/exterior-base.jpg',
        title: { zh: '單層標準版外觀（對照參考）', en: 'Original Single-Story Exterior (Reference)' },
        desc: { zh: '1,800 sq ft 3 室 2.5 衛標準單層谷倉農舍立面比例', en: 'Baseline 1,800 sq ft 3 Bed / 2.5 Bath single-story barndominium silhouette for comparison' },
        cap: { zh: '單層基礎版外觀（1,800 sq ft）：一體式屋面貫通主體、雪松前門廊與開放式雙車棚', en: 'Baseline Single-Story Exterior (1,800 sq ft): Continuous single roofline spanning main house, cedar front porch, and open 2-car carport' }
      }
    ];

    // SVG RENDERER
    const NS = 'http://www.w3.org/2000/svg';
    function el(tag, attrs = {}, parent = null) {
      const node = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
      if (parent) parent.appendChild(node);
      return node;
    }

    function addText(parent, x, y, text, attrs = {}) {
      const tNode = el('text', {
        x, y, 'text-anchor': 'middle', 'dominant-baseline': 'middle',
        'font-family': 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',
        ...attrs
      }, parent);
      tNode.textContent = text;
      return tNode;
    }

    function rectFt(parent, x, y, w, h, attrs = {}) {
      return el('rect', { x: fx(x), y: fy(y + h), width: fw(w), height: fh(h), ...attrs }, parent);
    }

    function lineFt(parent, x1, y1, x2, y2, attrs = {}) {
      return el('line', { x1: fx(x1), y1: fy(y1), x2: fx(x2), y2: fy(y2), ...attrs }, parent);
    }

    function drawDoor(parent, hx, hy, r, closedDeg, openDeg, isExterior = false) {
      const g = el('g', {}, parent);
      const rad = (d) => (d * Math.PI) / 180;
      const x1 = fx(hx), y1 = fy(hy);
      const cx = fx(hx + r * Math.cos(rad(closedDeg)));
      const cy = fy(hy + r * Math.sin(rad(closedDeg)));
      const ox = fx(hx + r * Math.cos(rad(openDeg)));
      const oy = fy(hy + r * Math.sin(rad(openDeg)));
      el('line', { x1, y1, x2: cx, y2: cy, stroke: '#faf8f4', 'stroke-width': isExterior ? 9 : 6 }, g);
      el('line', { x1, y1, x2: ox, y2: oy, stroke: isExterior ? '#9a6337' : '#334155', 'stroke-width': isExterior ? 3.2 : 2.2, 'stroke-linecap': 'round' }, g);
      let diff = ((openDeg - closedDeg) % 360 + 360) % 360;
      const sweep = diff <= 180 ? 0 : 1;
      el('path', { d: `M ${cx} ${cy} A ${r * S} ${r * S} 0 0 ${sweep} ${ox} ${oy}`, fill: 'none', stroke: '#64748b', 'stroke-width': 1, 'stroke-dasharray': '3,2' }, g);
    }

    function drawPocketDoor(parent, x1, y1, x2, y2, accent = '#475569') {
      lineFt(parent, x1, y1, x2, y2, { stroke: '#faf8f4', 'stroke-width': 6 });
      lineFt(parent, x1, y1, x2, y2, { stroke: accent, 'stroke-width': 2.4, 'stroke-dasharray': '6,3' });
    }

    function drawWindow(parent, x1, y1, x2, y2, thickness = 7) {
      const g = el('g', {}, parent);
      lineFt(g, x1, y1, x2, y2, { stroke: '#ffffff', 'stroke-width': thickness });
      lineFt(g, x1, y1, x2, y2, { stroke: '#1e293b', 'stroke-width': thickness + 1.5, 'stroke-linecap': 'butt' });
      lineFt(g, x1, y1, x2, y2, { stroke: '#e0f2fe', 'stroke-width': thickness - 2.5 });
      lineFt(g, x1, y1, x2, y2, { stroke: '#0f172a', 'stroke-width': 1.2 });
    }

    function estTextWidth(str, fs) {
      let w = 0;
      for (const ch of str) w += /[\u4e00-\u9fff]/.test(ch) ? fs * 1.05 : fs * 0.58;
      return w;
    }

    function drawDimH(parent, x1, x2, y, label, tickDir = 1) {
      const g = el('g', { stroke: '#475569', 'stroke-width': 1 }, parent);
      lineFt(g, x1, y, x2, y);
      lineFt(g, x1, y - 0.55 * tickDir, x1, y + 0.55 * tickDir);
      lineFt(g, x2, y - 0.55 * tickDir, x2, y + 0.55 * tickDir);
      const tTick = 4;
      [fx(x1), fx(x2)].forEach(px => {
        const py = fy(y);
        el('line', { x1: px - tTick, y1: py + tTick, x2: px + tTick, y2: py - tTick, stroke: '#334155', 'stroke-width': 1.4 }, g);
      });
      const mx = fx((x1 + x2) / 2), my = fy(y);
      const bw = Math.max(56, estTextWidth(label, 12) + 14);
      el('rect', { x: mx - bw / 2, y: my - 8, width: bw, height: 16, fill: '#faf8f4', rx: 2, stroke: 'none' }, g);
      addText(g, mx, my, label, { 'font-size': 12, fill: '#1e293b', 'font-weight': 600, stroke: 'none' });
    }

    function drawDimV(parent, x, y1, y2, label) {
      const g = el('g', { stroke: '#475569', 'stroke-width': 1 }, parent);
      lineFt(g, x, y1, x, y2);
      lineFt(g, x - 0.55, y1, x + 0.55, y1);
      lineFt(g, x - 0.55, y2, x + 0.55, y2);
      const tTick = 4;
      [fy(y1), fy(y2)].forEach(py => {
        const px = fx(x);
        el('line', { x1: px - tTick, y1: py + tTick, x2: px + tTick, y2: py - tTick, stroke: '#334155', 'stroke-width': 1.4 }, g);
      });
      const mx = fx(x), my = fy((y1 + y2) / 2);
      el('rect', { x: mx - 30, y: my - 9, width: 60, height: 18, fill: '#faf8f4', rx: 2, stroke: 'none' }, g);
      addText(g, mx, my, label, { 'font-size': 12, fill: '#1e293b', 'font-weight': 600, stroke: 'none' });
    }

    function drawStairRun(parent, xStart, xEnd, yBot, yTop, directionText) {
      const g = el('g', {}, parent);
      rectFt(g, xStart, yBot, xEnd - xStart, yTop - yBot, { fill: '#f3ece0', stroke: '#475569', 'stroke-width': 1.5 });
      const steps = 14, stepW = (xEnd - xStart) / steps;
      for (let i = 1; i < steps; i++) lineFt(g, xStart + i * stepW, yBot, xStart + i * stepW, yTop, { stroke: '#94a3b8', 'stroke-width': 1 });
      const midY = (yBot + yTop) / 2;
      lineFt(g, xStart + 0.8, midY, xEnd - 0.8, midY, { stroke: '#0f172a', 'stroke-width': 1.6, 'marker-end': 'url(#arrow-stair)' });
      const mx = fx((xStart + xEnd) / 2), my = fy(midY);
      const bw = estTextWidth(directionText, 12) + 14;
      el('rect', { x: mx - bw / 2, y: my - 9, width: bw, height: 18, fill: '#f3ece0', 'fill-opacity': 0.92, rx: 3 }, g);
      addText(g, mx, my, directionText, { 'font-size': 12, fill: '#0f172a', 'font-weight': 700 });
    }

    function drawBed(parent, x, y, w, h, headSide = 'west') {
      const g = el('g', {}, parent);
      rectFt(g, x, y, w, h, { fill: '#ffffff', stroke: '#64748b', 'stroke-width': 1.3, rx: 3 });
      if (headSide === 'west') {
        rectFt(g, x + 2.0, y + 0.15, w - 2.15, h - 0.3, { fill: '#f1ece4', stroke: '#94a3b8', 'stroke-width': 0.9, rx: 2 });
        rectFt(g, x + 0.3, y + 0.4, 1.3, h / 2 - 0.6, { fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1, rx: 3 });
        rectFt(g, x + 0.3, y + h / 2 + 0.2, 1.3, h / 2 - 0.6, { fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1, rx: 3 });
      } else if (headSide === 'east') {
        rectFt(g, x + 0.15, y + 0.15, w - 2.15, h - 0.3, { fill: '#f1ece4', stroke: '#94a3b8', 'stroke-width': 0.9, rx: 2 });
        rectFt(g, x + w - 1.6, y + 0.4, 1.3, h / 2 - 0.6, { fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1, rx: 3 });
        rectFt(g, x + w - 1.6, y + h / 2 + 0.2, 1.3, h / 2 - 0.6, { fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1, rx: 3 });
      } else if (headSide === 'south') {
        rectFt(g, x + 0.15, y + 2.0, w - 0.3, h - 2.15, { fill: '#f1ece4', stroke: '#94a3b8', 'stroke-width': 0.9, rx: 2 });
        rectFt(g, x + 0.35, y + 0.3, w / 2 - 0.55, 1.3, { fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1, rx: 3 });
        rectFt(g, x + w / 2 + 0.2, y + 0.3, w / 2 - 0.55, 1.3, { fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1, rx: 3 });
      }
    }

    function drawToilet(parent, cx, cy, dir = 'east') {
      const g = el('g', {}, parent);
      const px = fx(cx), py = fy(cy);
      if (dir === 'east') {
        el('rect', { x: px - 13, y: py - 9, width: 7, height: 18, fill: '#f8fafc', stroke: '#475569', 'stroke-width': 1.1, rx: 1.5 }, g);
        el('ellipse', { cx: px + 2, cy: py, rx: 9, ry: 7, fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.1 }, g);
      } else if (dir === 'west') {
        el('rect', { x: px + 6, y: py - 9, width: 7, height: 18, fill: '#f8fafc', stroke: '#475569', 'stroke-width': 1.1, rx: 1.5 }, g);
        el('ellipse', { cx: px - 2, cy: py, rx: 9, ry: 7, fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.1 }, g);
      } else if (dir === 'north') {
        el('rect', { x: px - 9, y: py + 6, width: 18, height: 7, fill: '#f8fafc', stroke: '#475569', 'stroke-width': 1.1, rx: 1.5 }, g);
        el('ellipse', { cx: px, cy: py - 2, rx: 7, ry: 9, fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.1 }, g);
      }
    }

    function drawSink(parent, cx, cy, rw = 1.5, rh = 1.1) {
      el('rect', { x: fx(cx - rw / 2), y: fy(cy + rh / 2), width: fw(rw), height: fh(rh), fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.1, rx: 4 }, parent);
      el('circle', { cx: fx(cx), cy: fy(cy), r: 2, fill: '#64748b' }, parent);
    }

    function drawCar(parent, x, y, w, h, label, isTruck = false) {
      const g = el('g', {}, parent);
      rectFt(g, x, y, w, h, { fill: '#e2e8f0', stroke: '#475569', 'stroke-width': 1.3, rx: 7 });
      if (isTruck) {
        rectFt(g, x + 0.5, y + 4.8, w - 1.0, 5.2, { fill: '#cbd5e1', stroke: '#64748b', 'stroke-width': 1, rx: 3 });
        rectFt(g, x + 0.5, y + 10.6, w - 1.0, h - 11.4, { fill: '#d8dee6', stroke: '#64748b', 'stroke-width': 1, rx: 2 });
      } else {
        rectFt(g, x + 0.6, y + 3.8, w - 1.2, h - 6.5, { fill: '#cbd5e1', stroke: '#64748b', 'stroke-width': 1, rx: 4 });
      }
      addText(g, fx(x + w / 2), fy(y + h / 2), label, { 'font-size': 12, fill: '#334155', 'font-weight': 500 });
    }

    function drawLabelPill(g, xFt, yFt, mainText, subStr = '') {
      const px = fx(xFt), py = fy(yFt);
      const txtW = Math.max(estTextWidth(mainText, 12.5), estTextWidth(subStr, 12)) + 14;
      el('rect', { x: px - txtW / 2, y: py - 10, width: txtW, height: subStr ? 33 : 20, fill: '#faf8f4', 'fill-opacity': 0.9, rx: 4 }, g);
      addText(g, px, py, mainText, { 'font-size': 12.5, fill: '#0f172a', 'font-weight': 700 });
      if (subStr) addText(g, px, py + 15, subStr, { 'font-size': 12, fill: '#475569', 'font-weight': 500 });
    }

    function initDefs(svg) {
      const defs = el('defs', {}, svg);
      const woodPat = el('pattern', { id: 'pat-wood', width: 28, height: 14, patternUnits: 'userSpaceOnUse' }, defs);
      el('rect', { width: 28, height: 14, fill: '#f6efe4' }, woodPat);
      el('path', { d: 'M0 0 L28 0 M0 7 L28 7', stroke: '#e8dccb', 'stroke-width': 0.7 }, woodPat);

      const cedarDeckPat = el('pattern', { id: 'pat-cedar-deck', width: 10, height: 28, patternUnits: 'userSpaceOnUse' }, defs);
      el('rect', { width: 10, height: 28, fill: '#dfbe96' }, cedarDeckPat);
      el('path', { d: 'M0 0 L0 28 M5 0 L5 28', stroke: '#c59d6d', 'stroke-width': 0.9 }, cedarDeckPat);

      const tilePat = el('pattern', { id: 'pat-tile', width: 14, height: 14, patternUnits: 'userSpaceOnUse' }, defs);
      el('rect', { width: 14, height: 14, fill: '#edf1f2' }, tilePat);
      el('path', { d: 'M14 0 L0 0 0 14', fill: 'none', stroke: '#dce3e6', 'stroke-width': 0.7 }, tilePat);

      const concPat = el('pattern', { id: 'pat-conc', width: 42, height: 42, patternUnits: 'userSpaceOnUse' }, defs);
      el('rect', { width: 42, height: 42, fill: '#ecebe7' }, concPat);
      el('path', { d: 'M42 0 L0 0 0 42', fill: 'none', stroke: '#dfddd6', 'stroke-width': 0.8 }, concPat);

      const roofPat = el('pattern', { id: 'pat-roof', width: 16, height: 16, patternUnits: 'userSpaceOnUse' }, defs);
      el('rect', { width: 16, height: 16, fill: '#e5e7eb' }, roofPat);
      el('path', { d: 'M0 0 L0 16 M8 0 L8 16', stroke: '#cbd5e1', 'stroke-width': 1 }, roofPat);

      const eavePat = el('pattern', { id: 'pat-eave', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
      el('rect', { width: 10, height: 10, fill: '#ecebe7' }, eavePat);
      el('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: '#cbd5e1', 'stroke-width': 1.2 }, eavePat);

      const arrowFlow = el('marker', { id: 'arrow-flow', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: '#0284c7' }, arrowFlow);

      const arrowStair = el('marker', { id: 'arrow-stair', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs);
      el('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: '#0f172a' }, arrowStair);
    }

    function renderSVG() {
      const svg = document.getElementById('floorplan-svg');
      svg.innerHTML = '';
      initDefs(svg);
      el('rect', { x: 0, y: 0, width: 1320, height: 860, fill: '#faf8f4' }, svg);
      if (currentFloor === 'ground') renderGroundFloor(svg);
      else renderLoftFloor(svg);
      drawCompassAndScale(svg);
    }

    function renderGroundFloor(svg) {
      const gFloors = el('g', {}, svg);
      rectFt(gFloors, 60, 0, 22, 30, { fill: 'url(#pat-conc)', stroke: '#cbd5e1', 'stroke-width': 1 });
      rectFt(gFloors, 4.5, -8, 42.5, 8, { fill: 'url(#pat-conc)', stroke: '#cbd5e1', 'stroke-width': 1 });
      rectFt(gFloors, 15, 30, 25.5, 10, { fill: 'url(#pat-conc)', stroke: '#cbd5e1', 'stroke-width': 1 });
      rectFt(gFloors, 23, -9.6, 5, 1.6, { fill: '#e6e4de', stroke: '#d6d3cb', 'stroke-width': 1 });
      rectFt(gFloors, 60, -9.6, 22, 9.6, { fill: '#e6e4de', stroke: '#d6d3cb', 'stroke-width': 1 });

      rectFt(gFloors, 0, 0, 60, 30, { fill: 'url(#pat-wood)' });
      rectFt(gFloors, 0, 0, 10, 15.5, { fill: 'url(#pat-tile)' });
      rectFt(gFloors, 40.5, 0, 6, 6.5, { fill: 'url(#pat-tile)' });
      rectFt(gFloors, 40.5, 21.5, 5, 8.5, { fill: 'url(#pat-tile)' });
      rectFt(gFloors, 49, 11, 11, 8, { fill: 'url(#pat-tile)' });
      rectFt(gFloors, 40.5, 17, 5, 4.5, { fill: '#e7e5e4' });
      rectFt(gFloors, 40.5, 10, 5, 7, { fill: '#f4efe6' });
      rectFt(gFloors, 0, 15.5, 15, 14.5, { fill: '#f8f2e9' });
      rectFt(gFloors, 49, 0, 11, 11, { fill: '#f8f2e9' });
      rectFt(gFloors, 49, 19, 11, 11, { fill: '#f8f2e9' });

      const gHits = el('g', {}, svg);
      GROUND_ROOMS.forEach(rm => {
        const [x0, y0, x1, y1] = rm.rect;
        const isSel = rm.id === selectedRoomId;
        const r = rectFt(gHits, x0, y0, x1 - x0, y1 - y0, {
          fill: '#5e765a', 'fill-opacity': isSel ? 0.16 : 0,
          stroke: isSel ? '#4b6347' : 'none', 'stroke-width': isSel ? 2.5 : 0,
          class: `room-hit ${isSel ? 'active' : ''}`
        });
        r.addEventListener('click', () => selectRoom(rm.id));
      });

      const g = el('g', { display: layers.furn ? 'inline' : 'none' }, svg);
      rectFt(g, 18.0, 12.0, 8.6, 10.6, { fill: '#ebe4d6', stroke: '#c8bca6', 'stroke-width': 1.2, 'stroke-dasharray': '4,2', rx: 2 });
      rectFt(g, 15.0, 14.5, 1.8, 5.5, { fill: '#f5f2eb', stroke: '#475569', 'stroke-width': 1.4 });
      rectFt(g, 16.0, 15.6, 0.7, 3.3, { fill: '#1e293b', stroke: '#0f172a', 'stroke-width': 1 });
      lineFt(g, 16.9, 14.8, 16.9, 19.7, { stroke: '#a96f3e', 'stroke-width': 3.5 });
      rectFt(g, 15.0, 10.0, 1.5, 4.5, { fill: '#7d8e79', stroke: '#4b5b48', 'stroke-width': 1.2 });
      rectFt(g, 15.0, 20.0, 1.5, 4.5, { fill: '#7d8e79', stroke: '#4b5b48', 'stroke-width': 1.2 });
      rectFt(g, 24.4, 13.0, 3.0, 9.6, { fill: '#f8f5ef', stroke: '#64748b', 'stroke-width': 1.3, rx: 3 });
      rectFt(g, 19.2, 19.6, 5.4, 3.0, { fill: '#f8f5ef', stroke: '#64748b', 'stroke-width': 1.3, rx: 3 });
      rectFt(g, 26.6, 13.2, 0.7, 9.2, { fill: '#e8e0d2', stroke: '#94a3b8', 'stroke-width': 0.8, rx: 2 });
      rectFt(g, 19.4, 21.8, 7.2, 0.7, { fill: '#e8e0d2', stroke: '#94a3b8', 'stroke-width': 0.8, rx: 2 });
      const chX = fx(19.6), chY = fy(13.8);
      const chG = el('g', { transform: `rotate(-32 ${chX} ${chY})` }, g);
      el('rect', { x: chX - 18, y: chY - 17, width: 36, height: 34, fill: '#b9723c', stroke: '#7c451c', 'stroke-width': 1.3, rx: 5 }, chG);
      rectFt(g, 20.6, 15.7, 2.5, 3.2, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1.2, rx: 2 });
      rectFt(g, 23.5, 0.8, 4.0, 2.2, { fill: '#e5dfd3', stroke: '#bfb5a2', 'stroke-width': 1, rx: 1 });

      rectFt(g, 31.8, 3.0, 6.8, 3.3, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1.3, rx: 2 });
      [32.9, 35.2, 37.5].forEach(cx => {
        rectFt(g, cx - 0.7, 1.8, 1.4, 1.0, { fill: '#f8fafc', stroke: '#64748b', 'stroke-width': 1, rx: 2 });
        rectFt(g, cx - 0.7, 6.5, 1.4, 1.0, { fill: '#f8fafc', stroke: '#64748b', 'stroke-width': 1, rx: 2 });
      });
      rectFt(g, 38.5, 11.0, 2.0, 19.0, { fill: '#ffffff', stroke: '#64748b', 'stroke-width': 1.2 });
      rectFt(g, 34.8, 28.0, 3.7, 2.0, { fill: '#ffffff', stroke: '#64748b', 'stroke-width': 1.2 });
      rectFt(g, 37.9, 11.4, 2.5, 3.2, { fill: '#cbd5e1', stroke: '#334155', 'stroke-width': 1.4, rx: 2 });
      addText(g, fx(39.15), fy(13.0), 'REF', { 'font-size': 12, fill: '#1e293b', 'font-weight': 700 });
      rectFt(g, 38.2, 17.5, 2.2, 3.2, { fill: '#e2e8f0', stroke: '#334155', 'stroke-width': 1.4 });
      [18.2, 19.1, 20.0].forEach(by => {
        el('circle', { cx: fx(38.85), cy: fy(by), r: 3.5, fill: '#334155' }, g);
        el('circle', { cx: fx(39.75), cy: fy(by), r: 3.5, fill: '#334155' }, g);
      });
      rectFt(g, 35.1, 28.0, 2.0, 1.9, { fill: '#cbd5e1', stroke: '#475569', 'stroke-width': 1.2 });
      addText(g, fx(36.1), fy(28.95), 'DW', { 'font-size': 12, fill: '#1e293b', 'font-weight': 600 });
      drawSink(g, 38.3, 29.0, 1.4, 1.1);
      rectFt(g, 31.4, 12.6, 3.6, 10.8, { fill: '#ffffff', stroke: '#556952', 'stroke-width': 2.2, rx: 2 });
      rectFt(g, 31.55, 12.75, 0.55, 10.5, { fill: '#7d8e79', stroke: 'none' });
      drawSink(g, 33.4, 18.0, 1.7, 2.4);
      [14.0, 16.6, 19.2, 21.8].forEach(sy => el('circle', { cx: fx(30.65), cy: fy(sy), r: 8.5, fill: '#c89b6e', stroke: '#5c4028', 'stroke-width': 1.2 }, g));

      drawBed(g, 0.5, 19.4, 6.6, 6.4, 'west');
      rectFt(g, 0.5, 17.2, 1.8, 1.8, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1.1, rx: 1 });
      rectFt(g, 0.5, 26.2, 1.8, 1.8, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1.1, rx: 1 });
      rectFt(g, 13.0, 18.0, 1.8, 5.5, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1.1 });
      rectFt(g, 8.6, 26.6, 2.4, 2.4, { fill: '#e8e0d2', stroke: '#64748b', 'stroke-width': 1.1, rx: 4 });
      rectFt(g, 1.4, 1.0, 5.4, 2.7, { fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.5, rx: 12 });
      rectFt(g, 1.85, 1.35, 4.5, 2.0, { fill: '#f1f5f9', stroke: '#94a3b8', 'stroke-width': 0.9, rx: 9 });
      rectFt(g, 0.2, 10.5, 4.4, 4.8, { fill: '#e2eff5', stroke: '#475569', 'stroke-width': 1.3 });
      lineFt(g, 0.2, 10.5, 4.6, 15.3, { stroke: '#94a3b8', 'stroke-width': 0.7 });
      lineFt(g, 0.2, 15.3, 4.6, 10.5, { stroke: '#94a3b8', 'stroke-width': 0.7 });
      drawToilet(g, 1.2, 8.2, 'east');
      rectFt(g, 7.9, 3.0, 2.0, 7.6, { fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.2 });
      drawSink(g, 8.9, 4.8, 1.2, 1.6); drawSink(g, 8.9, 8.8, 1.2, 1.6);
      rectFt(g, 7.9, 0.4, 2.0, 2.3, { fill: '#e2e8f0', stroke: '#64748b', 'stroke-width': 1 });
      rectFt(g, 13.4, 0.3, 1.5, 14.9, { fill: '#efe7dc', stroke: '#94a3b8', 'stroke-width': 1 });
      rectFt(g, 10.2, 0.3, 3.2, 1.6, { fill: '#efe7dc', stroke: '#94a3b8', 'stroke-width': 1 });
      rectFt(g, 10.2, 3.2, 1.5, 6.2, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1 });

      rectFt(g, 40.7, 0.3, 2.8, 1.8, { fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.2 });
      drawSink(g, 42.1, 1.2, 1.4, 1.0); drawToilet(g, 45.0, 1.6, 'north');
      rectFt(g, 40.6, 10.2, 1.3, 6.6, { fill: '#efe7dc', stroke: '#94a3b8', 'stroke-width': 1 });
      rectFt(g, 41.9, 10.2, 3.4, 1.2, { fill: '#efe7dc', stroke: '#94a3b8', 'stroke-width': 1 });
      rectFt(g, 41.9, 15.6, 3.4, 1.2, { fill: '#efe7dc', stroke: '#94a3b8', 'stroke-width': 1 });
      rectFt(g, 40.8, 17.5, 2.4, 2.4, { fill: '#cbd5e1', stroke: '#334155', 'stroke-width': 1.2 });
      addText(g, fx(42.0), fy(18.7), 'HVAC', { 'font-size': 12, fill: '#1e293b', 'font-weight': 700 });
      el('circle', { cx: fx(44.2), cy: fy(19.9), r: 12, fill: '#cbd5e1', stroke: '#334155', 'stroke-width': 1.2 }, g);
      addText(g, fx(44.2), fy(19.9), 'WH', { 'font-size': 12, fill: '#1e293b', 'font-weight': 700 });
      rectFt(g, 40.7, 27.3, 4.6, 2.5, { fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.3, rx: 3 });
      rectFt(g, 41.1, 27.6, 3.8, 1.9, { fill: '#f1f5f9', stroke: '#94a3b8', 'stroke-width': 0.9, rx: 6 });
      drawToilet(g, 41.8, 25.5, 'east');
      rectFt(g, 40.7, 21.8, 1.9, 3.0, { fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.2 });
      drawSink(g, 41.65, 23.3, 1.1, 1.5);

      drawBed(g, 53.1, 3.0, 6.5, 5.2, 'east');
      rectFt(g, 58.0, 1.2, 1.6, 1.5, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1 });
      rectFt(g, 58.0, 8.5, 1.6, 1.5, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1 });
      rectFt(g, 49.4, 0.4, 3.4, 1.7, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1 });

      rectFt(g, 50.0, 16.5, 2.3, 2.3, { fill: '#cbd5e1', stroke: '#334155', 'stroke-width': 1.3, rx: 2 });
      addText(g, fx(51.15), fy(17.65), 'W', { 'font-size': 12, fill: '#1e293b', 'font-weight': 700 });
      rectFt(g, 52.5, 16.5, 2.3, 2.3, { fill: '#cbd5e1', stroke: '#334155', 'stroke-width': 1.3, rx: 2 });
      addText(g, fx(53.65), fy(17.65), 'D', { 'font-size': 12, fill: '#1e293b', 'font-weight': 700 });
      rectFt(g, 55.0, 16.9, 3.8, 1.9, { fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.2 });
      drawSink(g, 56.9, 17.85, 1.5, 1.1);
      drawStairRun(g, 49.0, 59.8, 11.1, 14.0, t('UP → 閣樓', 'UP → LOFT'));

      drawBed(g, 53.1, 21.4, 6.5, 5.2, 'east');
      rectFt(g, 58.0, 19.6, 1.6, 1.5, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1 });
      rectFt(g, 49.6, 27.9, 3.6, 1.7, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1 });
      rectFt(g, 45.7, 24.7, 1.2, 5.0, { fill: '#efe7dc', stroke: '#94a3b8', 'stroke-width': 1 });

      drawCar(g, 61.8, 4.5, 7.0, 19.2, t('皮卡 Pickup', 'Pickup Truck'), true);
      drawCar(g, 72.5, 6.0, 6.6, 16.5, 'SUV', false);
      rectFt(g, 61.5, 27.6, 8.0, 2.0, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1.2 });
      rectFt(g, 8.8, -6.2, 2.4, 2.4, { fill: '#e8e0d2', stroke: '#64748b', 'stroke-width': 1.1, rx: 4 });
      rectFt(g, 13.0, -6.2, 2.4, 2.4, { fill: '#e8e0d2', stroke: '#64748b', 'stroke-width': 1.1, rx: 4 });
      rectFt(g, 35.5, -5.8, 5.0, 2.2, { fill: '#c89b6e', stroke: '#7c4e26', 'stroke-width': 1.1, rx: 2 });
      rectFt(g, 29.0, 33.2, 7.2, 3.4, { fill: '#c89b6e', stroke: '#7c4e26', 'stroke-width': 1.2, rx: 2 });
      rectFt(g, 16.5, 37.2, 6.2, 2.2, { fill: '#cbd5e1', stroke: '#334155', 'stroke-width': 1.3 });
      addText(g, fx(21.2), fy(38.3), 'BBQ', { 'font-size': 12, fill: '#1e293b', 'font-weight': 700 });
      rectFt(g, 16.8, 32.0, 2.5, 2.5, { fill: '#e8e0d2', stroke: '#64748b', 'stroke-width': 1.1, rx: 4 });
      rectFt(g, 20.4, 32.0, 2.5, 2.5, { fill: '#e8e0d2', stroke: '#64748b', 'stroke-width': 1.1, rx: 4 });

      const gW = el('g', {}, svg);
      rectFt(gW, 0, 0, 60, 30, { fill: 'none', stroke: '#1e293b', 'stroke-width': 8 });
      [[15,0,15,25.5],[0,15.5,15,15.5],[10,0,10,15.5],[0,10.5,4.6,10.5],[0,5.8,3.8,5.8],[3.8,5.8,3.8,10.5],
       [40.5,0,40.5,6.5],[40.5,10,40.5,30],[40.5,6.5,49,6.5],[46.5,0,46.5,6.5],[45.5,10,45.5,30],[40.5,10,45.5,10],
       [40.5,17,45.5,17],[40.5,21.5,45.5,21.5],[45.5,24.5,49,24.5],[49,0,49,11.0],[49,14.0,49,30],[49,11,60,11],[49,19,60,19]
      ].forEach(([x1, y1, x2, y2]) => lineFt(gW, x1, y1, x2, y2, { stroke: '#334155', 'stroke-width': 4.5, 'stroke-linecap': 'square' }));

      rectFt(gW, 60, 0, 22, 30, { fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.5, 'stroke-dasharray': '6,4' });
      rectFt(gW, 4.5, -8, 42.5, 8, { fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.5 });
      rectFt(gW, 15, 30, 25.5, 10, { fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.5 });
      [[4.8,-7.7],[15.4,-7.7],[25.8,-7.7],[36.2,-7.7],[46.6,-7.7],[71.0,0.3],[81.6,0.3],[81.6,15.0],[71.0,29.7],[81.6,29.7],[15.4,39.6],[23.6,39.6],[32.0,39.6],[40.1,39.6]].forEach(([px, py]) => {
        rectFt(gW, px - 0.45, py - 0.45, 0.9, 0.9, { fill: '#b47b48', stroke: '#6c3f1a', 'stroke-width': 1.5 });
      });

      drawWindow(gW, 1.8, 0, 6.6, 0); drawWindow(gW, 17.5, 0, 20.5, 0); drawWindow(gW, 31.8, 0, 38.2, 0);
      drawWindow(gW, 42.4, 0, 44.4, 0); drawWindow(gW, 52.4, 0, 56.6, 0);
      drawWindow(gW, 3.2, 30, 9.6, 30); drawWindow(gW, 17.0, 30, 21.0, 30);
      drawWindow(gW, 22.0, 30, 32.5, 30, 8.5); drawWindow(gW, 34.8, 30, 39.2, 30);
      drawWindow(gW, 41.8, 30, 44.2, 30); drawWindow(gW, 52.4, 30, 56.6, 30);

      drawDoor(gW, 24.0, 0, 3.0, 0, 90, true); drawDoor(gW, 60.0, 16.8, 2.8, 270, 180, true);
      drawDoor(gW, 15.0, 28.8, 2.8, 270, 180); drawPocketDoor(gW, 6.2, 15.5, 8.8, 15.5);
      drawPocketDoor(gW, 10.0, 11.4, 10.0, 14.0); drawDoor(gW, 3.8, 6.4, 2.3, 90, 0);
      drawDoor(gW, 43.0, 6.5, 2.4, 0, 270); drawPocketDoor(gW, 45.5, 12.2, 45.5, 14.8);
      drawDoor(gW, 45.5, 20.5, 2.4, 270, 0); drawDoor(gW, 45.5, 22.0, 2.4, 90, 180);
      drawDoor(gW, 49.0, 10.4, 2.6, 270, 0); drawPocketDoor(gW, 49.0, 1.2, 49.0, 5.4);
      drawDoor(gW, 49.0, 16.8, 2.6, 270, 0); drawDoor(gW, 49.0, 20.0, 2.6, 90, 0); drawDoor(gW, 49.0, 25.4, 2.4, 90, 180);

      const gSt = el('g', { display: layers.struct ? 'inline' : 'none' }, svg);
      lineFt(gSt, -1.5, 15, 83.5, 15, { stroke: '#b45309', 'stroke-width': 2.5, 'stroke-dasharray': '10,5' });
      rectFt(gSt, 59.5, 7.5, 22.5, 15.0, { fill: '#b45309', 'fill-opacity': 0.12, stroke: '#b45309', 'stroke-width': 2, 'stroke-dasharray': '6,3' });
      addText(gSt, fx(71), fy(15), t('上方：二層觀星閣樓與露台投影', 'Above: Stargazing Loft & Terrace Footprint'), { 'font-size': 12, fill: '#92400e', 'font-weight': 700 });
      [18.2, 24.5, 30.8, 37.2].forEach(bx => rectFt(gSt, bx - 0.35, 0.5, 0.7, 29.0, { fill: '#b47b48', 'fill-opacity': 0.25, stroke: '#92400e', 'stroke-width': 1.2, 'stroke-dasharray': '4,2' }));

      const gFl = el('g', { display: layers.flow ? 'inline' : 'none' }, svg);
      rectFt(gFl, 39.8, 0, 6.2, 30, { fill: '#0ea5e9', 'fill-opacity': 0.12, stroke: '#0284c7', 'stroke-width': 1.5, 'stroke-dasharray': '5,3' });
      rectFt(gFl, 0, 0, 10, 15.5, { fill: '#0ea5e9', 'fill-opacity': 0.10, stroke: '#0284c7', 'stroke-width': 1.5, 'stroke-dasharray': '5,3' });
      el('path', { d: `M ${fx(66)} ${fy(15.4)} L ${fx(55)} ${fy(15.4)} L ${fx(47.2)} ${fy(14.5)} L ${fx(43.5)} ${fy(13.5)}`, fill: 'none', stroke: '#0284c7', 'stroke-width': 2.5, 'stroke-dasharray': '6,4', 'marker-end': 'url(#arrow-flow)' }, gFl);
      el('path', { d: `M ${fx(25.5)} ${fy(-9)} L ${fx(25.5)} ${fy(9)} L ${fx(27.5)} ${fy(33)}`, fill: 'none', stroke: '#059669', 'stroke-width': 2.5, 'stroke-dasharray': '6,4', 'marker-end': 'url(#arrow-flow)' }, gFl);

      const gL = el('g', { 'pointer-events': 'none' }, svg);
      drawLabelPill(gL, 9.2, 21.8, t('主臥 Primary Bed', 'Primary Bedroom'), `${fmtLen(15)} × ${fmtLen(14.5)}`);
      drawLabelPill(gL, 6.7, 13.0, t('主衛 Bath 1', 'Primary Bath'), `${fmtLen(10)} × ${fmtLen(15.5)}`);
      drawLabelPill(gL, 12.5, 12.4, t('衣帽間', 'WIC'));
      drawLabelPill(gL, 22.8, 8.6, t('大客廳 Great Room', 'Great Room'), t('10 ft 層高 · 開放式客餐廚', '10 ft Ceiling · Open Living'));
      drawLabelPill(gL, 35.2, 8.8, t('餐廳 Dining', 'Dining'));
      drawLabelPill(gL, 35.4, 25.4, t('廚房 Kitchen', 'Kitchen'));
      drawLabelPill(gL, 43.5, 4.5, t('客衛 0.5衛', 'Half Bath'));
      drawLabelPill(gL, 43.0, 13.5, t('儲藏間', 'Pantry'), t('Pantry', '5\'×7\''));
      drawLabelPill(gL, 43.2, 24.4, t('次衛', 'Bath 2'), t('Bath 2', 'Full'));
      drawLabelPill(gL, 54.4, 9.8, t('次臥 2 Bed 2', 'Bedroom 2'), `${fmtLen(11)} × ${fmtLen(11)}`);
      drawLabelPill(gL, 54.5, 15.2, t('洗衣/玄關 Mudroom', 'Mudroom / Laundry'));
      drawLabelPill(gL, 54.4, 20.5, t('次臥 3 Bed 3', 'Bedroom 3'), `${fmtLen(11)} × ${fmtLen(11)}`);
      drawLabelPill(gL, 71.0, 25.8, t('開放式雙車棚（上方閣樓）', 'Open 2-Car Carport (Loft Above)'), `${fmtLen(22)} × ${fmtLen(30)}`);
      drawLabelPill(gL, 25.6, -4.2, t('前門廊 Covered Front Porch', 'Covered Front Porch'), `${fmtLen(42.5)} × ${fmtLen(8)}`);
      drawLabelPill(gL, 32.5, 38.2, t('後院休閒露台 Back Porch', 'Covered Back Porch'), `${fmtLen(25.5)} × ${fmtLen(10)}`);

      const gD = el('g', { display: layers.dims ? 'inline' : 'none' }, svg);
      drawDimH(gD, 0, 60, 44.2, `${t('主體', 'Main')} ${fmtLen(60)}`, 1);
      drawDimH(gD, 60, 82, 44.2, `${t('車棚', 'Carport')} ${fmtLen(22)}`, 1);
      drawDimH(gD, 0, 82, 42.0, `${t('總寬', 'Total Width')} ${fmtLen(82)}`, 1);
      drawDimH(gD, 0, 15, -10.8, fmtLen(15), 1);
      drawDimH(gD, 15, 40.5, -10.8, fmtLen(25.5), 1);
      drawDimH(gD, 40.5, 60, -10.8, fmtLen(19.5), 1);
      drawDimH(gD, 60, 82, -10.8, fmtLen(22), 1);
      drawDimV(gD, -3.2, 0, 30, fmtLen(30));
      drawDimV(gD, -3.2, -8, 0, fmtLen(8));
      drawDimV(gD, -3.2, 30, 40, fmtLen(10));
      drawDimV(gD, 84.8, 0, 30, fmtLen(30));
    }

    function renderLoftFloor(svg) {
      const gRoof = el('g', {}, svg);
      rectFt(gRoof, 4.5, -8, 42.5, 8, { fill: '#f1f0ec', stroke: '#cbd5e1', 'stroke-width': 1, 'stroke-dasharray': '4,3' });
      rectFt(gRoof, 15, 30, 25.5, 10, { fill: '#f1f0ec', stroke: '#cbd5e1', 'stroke-width': 1, 'stroke-dasharray': '4,3' });
      addText(gRoof, fx(25.5), fy(-4), t('一層前門廊屋面（下方）', 'Front Porch Roof Below'), { 'font-size': 12, fill: '#94a3b8' });
      addText(gRoof, fx(27.5), fy(35), t('一層後露台屋面（下方）', 'Back Porch Roof Below'), { 'font-size': 12, fill: '#94a3b8' });

      rectFt(gRoof, 0, 0, 82, 30, { fill: 'url(#pat-roof)', stroke: '#64748b', 'stroke-width': 2 });
      lineFt(gRoof, 0, 15, 56.5, 15, { stroke: '#64748b', 'stroke-width': 1.8, 'stroke-dasharray': '8,4' });
      addText(gRoof, fx(28), fy(19), t('一層主體上方直立鎖邊黑金屬坡屋面', 'Standing-Seam Matte-Black Metal Gable Roof'), { 'font-size': 13, fill: '#475569', 'font-weight': 600 });
      addText(gRoof, fx(28), fy(16.6), t('維持原有單層輪廓，內部保留工程桁架空間', 'Preserves original single-story barndominium roofline over 1F living spaces'), { 'font-size': 12, fill: '#64748b' });
      lineFt(gRoof, 28, 12, 28, 4, { stroke: '#94a3b8', 'stroke-width': 1.3, 'marker-end': 'url(#arrow-stair)' });
      lineFt(gRoof, 28, 22, 28, 28, { stroke: '#94a3b8', 'stroke-width': 1.3, 'marker-end': 'url(#arrow-stair)' });

      lineFt(gRoof, 60, 0, 60, 30, { stroke: '#94a3b8', 'stroke-width': 1.2, 'stroke-dasharray': '5,5' });
      addText(gRoof, fx(47.8), fy(2.2), t('一層主體/車棚分界 →', '1F Carport Line →'), { 'font-size': 12, fill: '#64748b' });

      rectFt(gRoof, 56.5, 0, 25.5, 7.5, { fill: 'url(#pat-eave)', stroke: '#94a3b8', 'stroke-width': 1 });
      rectFt(gRoof, 56.5, 22.5, 25.5, 7.5, { fill: 'url(#pat-eave)', stroke: '#94a3b8', 'stroke-width': 1 });
      addText(gRoof, fx(69), fy(3.5), t('南坡低矮屋檐（內嵌定制衣櫃與儲物暗櫃）', 'South Low Eave (Built-In Wardrobes & Storage)'), { 'font-size': 12, fill: '#64748b' });
      addText(gRoof, fx(69), fy(28.2), t('北坡屋面 + 平坡老虎窗（Shed Dormer 採光增高）', 'North Roof Slope + Low-Profile Shed Dormer'), { 'font-size': 12, fill: '#64748b' });

      const gFlr = el('g', {}, svg);
      rectFt(gFlr, 56.5, 7.5, 18.0, 15.0, { fill: 'url(#pat-wood)' });
      rectFt(gFlr, 66.5, 16.5, 8.0, 6.0, { fill: 'url(#pat-tile)' });
      rectFt(gFlr, 74.5, 8.0, 7.5, 14.0, { fill: 'url(#pat-cedar-deck)', stroke: '#8c5a32', 'stroke-width': 1.5 });

      const gHits = el('g', {}, svg);
      LOFT_ROOMS.forEach(rm => {
        const [x0, y0, x1, y1] = rm.rect;
        const isSel = rm.id === selectedRoomId;
        const r = rectFt(gHits, x0, y0, x1 - x0, y1 - y0, {
          fill: rm.id === 'loft_terrace' ? '#1d4ed8' : '#5e765a',
          'fill-opacity': isSel ? 0.16 : 0,
          stroke: isSel ? (rm.id === 'loft_terrace' ? '#1e40af' : '#4b6347') : 'none',
          'stroke-width': isSel ? 2.5 : 0,
          class: `room-hit ${isSel ? 'active' : ''}`
        });
        r.addEventListener('click', () => selectRoom(rm.id));
      });

      const g = el('g', { display: layers.furn ? 'inline' : 'none' }, svg);
      drawStairRun(g, 49.0, 59.8, 11.1, 14.0, t('DN → 一層', 'DN → 1F'));
      lineFt(g, 49.0, 14.1, 59.8, 14.1, { stroke: '#0f172a', 'stroke-width': 2.5 });
      lineFt(g, 49.0, 11.0, 59.8, 11.0, { stroke: '#0f172a', 'stroke-width': 2.5 });
      rectFt(g, 56.7, 7.7, 5.5, 2.3, { fill: '#7d8e79', stroke: '#4b5b48', 'stroke-width': 1.2 });
      addText(g, fx(59.45), fy(8.85), t('儲物櫃', 'Closet'), { 'font-size': 12, fill: '#ffffff', 'font-weight': 600 });

      rectFt(g, 60.0, 20.1, 6.2, 2.2, { fill: '#c89b6e', stroke: '#7c4e26', 'stroke-width': 1.4, rx: 1.5 });
      rectFt(g, 62.4, 20.8, 1.4, 0.9, { fill: '#334155', stroke: '#0f172a', 'stroke-width': 1, rx: 1 });
      el('circle', { cx: fx(60.9), cy: fy(21.4), r: 5, fill: '#f59e0b', stroke: '#78350f', 'stroke-width': 1 }, g);
      rectFt(g, 62.1, 18.0, 2.0, 1.9, { fill: '#b9723c', stroke: '#7c451c', 'stroke-width': 1.2, rx: 4 });
      rectFt(g, 56.8, 17.0, 1.3, 5.2, { fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 1.1 });

      rectFt(g, 67.0, 17.2, 2.7, 5.0, { fill: '#ffffff', stroke: '#334155', 'stroke-width': 1.6, rx: 12 });
      rectFt(g, 67.35, 17.6, 2.0, 4.2, { fill: '#f0f9ff', stroke: '#64748b', 'stroke-width': 0.9, rx: 9 });
      rectFt(g, 66.9, 18.2, 2.9, 3.8, { fill: '#bae6fd', 'fill-opacity': 0.25, stroke: '#0284c7', 'stroke-width': 1.4, 'stroke-dasharray': '4,2' });
      addText(g, fx(68.35), fy(19.7), t('天窗浴缸', 'Skylight'), {
        'font-size': 11, fill: '#0369a1', 'font-weight': 700,
        transform: `rotate(-90 ${fx(68.35)} ${fy(19.7)})`
      });
      rectFt(g, 71.1, 20.5, 3.1, 1.8, { fill: '#7d8e79', stroke: '#4b5b48', 'stroke-width': 1.2 });
      drawSink(g, 72.65, 21.4, 1.5, 1.0);
      drawToilet(g, 73.1, 18.0, 'west');

      rectFt(g, 62.8, 7.6, 2.4, 2.1, { fill: '#7d8e79', stroke: '#4b5b48', 'stroke-width': 1.2 });
      rectFt(g, 71.8, 7.6, 2.4, 2.1, { fill: '#7d8e79', stroke: '#4b5b48', 'stroke-width': 1.2 });
      rectFt(g, 65.2, 7.6, 0.9, 1.4, { fill: '#c89b6e', stroke: '#7c4e26', 'stroke-width': 1 });
      rectFt(g, 70.9, 7.6, 0.9, 1.4, { fill: '#c89b6e', stroke: '#7c4e26', 'stroke-width': 1 });
      drawBed(g, 66.0, 7.7, 5.0, 6.6, 'south');
      rectFt(g, 64.8, 13.8, 7.4, 2.2, { fill: '#ebe4d6', stroke: '#c8bca6', 'stroke-width': 1, 'stroke-dasharray': '3,2', rx: 2 });

      const l1x = fx(77.3), l1y = fy(18.5);
      const lg1 = el('g', { transform: `rotate(14 ${l1x} ${l1y})` }, g);
      el('rect', { x: l1x - 14, y: l1y - 34, width: 28, height: 68, fill: '#f5f0e6', stroke: '#7c4e26', 'stroke-width': 1.3, rx: 4 }, lg1);
      el('rect', { x: l1x - 11, y: l1y - 30, width: 22, height: 14, fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 0.9, rx: 2 }, lg1);

      const l2x = fx(77.3), l2y = fy(11.5);
      const lg2 = el('g', { transform: `rotate(-14 ${l2x} ${l2y})` }, g);
      el('rect', { x: l2x - 14, y: l2y - 34, width: 28, height: 68, fill: '#f5f0e6', stroke: '#7c4e26', 'stroke-width': 1.3, rx: 4 }, lg2);
      el('rect', { x: l2x - 11, y: l2y + 16, width: 22, height: 14, fill: '#d6b68d', stroke: '#8c6b43', 'stroke-width': 0.9, rx: 2 }, lg2);

      el('circle', { cx: fx(77.4), cy: fy(15.0), r: 10, fill: '#b47b48', stroke: '#6c3f1a', 'stroke-width': 1.2 }, g);
      const tx = fx(80.2), ty = fy(15.2);
      el('circle', { cx: tx, cy: ty, r: 10, fill: '#1e293b', 'fill-opacity': 0.12, stroke: '#1e293b', 'stroke-width': 1, 'stroke-dasharray': '2,2' }, g);
      el('line', { x1: tx - 8, y1: ty + 5, x2: tx + 8, y2: ty - 5, stroke: '#92400e', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
      el('circle', { cx: tx, cy: ty, r: 2.5, fill: '#0f172a' }, g);
      addText(g, fx(79.3), fy(13.5), t('望遠鏡', 'Scope'), { 'font-size': 11.5, fill: '#1e293b', 'font-weight': 600 });
      [9.5, 13.5, 16.5, 20.5].forEach(ly => el('circle', { cx: fx(75.0), cy: fy(ly), r: 3.5, fill: '#f59e0b', stroke: '#92400e', 'stroke-width': 0.8 }, g));

      const gW = el('g', {}, svg);
      rectFt(gW, 56.5, 7.5, 18.0, 15.0, { fill: 'none', stroke: '#1e293b', 'stroke-width': 7 });
      lineFt(gW, 66.5, 16.5, 74.5, 16.5, { stroke: '#334155', 'stroke-width': 4.5 });
      lineFt(gW, 66.5, 16.5, 66.5, 22.5, { stroke: '#334155', 'stroke-width': 4.5 });
      drawPocketDoor(gW, 66.5, 17.4, 66.5, 20.0, '#0f172a');
      drawWindow(gW, 60.5, 22.5, 65.8, 22.5, 7.5);
      drawWindow(gW, 71.2, 22.5, 73.8, 22.5, 6.5);
      drawWindow(gW, 74.5, 10.2, 74.5, 16.2, 8.5);
      lineFt(gW, 74.1, 13.2, 74.9, 13.2, { stroke: '#0f172a', 'stroke-width': 2.5 });
      lineFt(gW, 74.5, 8.0, 82.0, 8.0, { stroke: '#0f172a', 'stroke-width': 4 });
      lineFt(gW, 82.0, 8.0, 82.0, 22.0, { stroke: '#0f172a', 'stroke-width': 4 });
      lineFt(gW, 74.5, 22.0, 82.0, 22.0, { stroke: '#0f172a', 'stroke-width': 4 });
      [[81.8, 8.2], [81.8, 15.0], [81.8, 21.8]].forEach(([px, py]) => rectFt(gW, px - 0.35, py - 0.35, 0.7, 0.7, { fill: '#b47b48', stroke: '#0f172a', 'stroke-width': 1.4 }));

      const gSt = el('g', { display: layers.struct ? 'inline' : 'none' }, svg);
      lineFt(gSt, 56.5, 15.0, 74.5, 15.0, { stroke: '#b45309', 'stroke-width': 2.6, 'stroke-dasharray': '10,5' });
      [62.5, 68.5, 74.2].forEach(tx2 => rectFt(gSt, tx2 - 0.3, 7.6, 0.6, 14.8, { fill: '#b47b48', 'fill-opacity': 0.3, stroke: '#92400e', 'stroke-width': 1.2, 'stroke-dasharray': '4,2' }));
      addText(gSt, fx(66), fy(15.0), t('外露西部紅雪松人字桁架與屋脊梁', 'Exposed Western Red Cedar Trusses & Ridge'), { 'font-size': 12, fill: '#92400e', 'font-weight': 700 });
      lineFt(gSt, 74.8, 8.3, 81.7, 21.7, { stroke: '#0284c7', 'stroke-width': 1.2, 'stroke-dasharray': '5,5' });
      lineFt(gSt, 74.8, 21.7, 81.7, 8.3, { stroke: '#0284c7', 'stroke-width': 1.2, 'stroke-dasharray': '5,5' });
      addText(gSt, fx(78.3), fy(20.6), t('無頂露天星空切口 (OPEN TO SKY)', 'OPEN TO SKY CUTOUT'), { 'font-size': 12, fill: '#0369a1', 'font-weight': 700 });

      const gFl = el('g', { display: layers.flow ? 'inline' : 'none' }, svg);
      rectFt(gFl, 66.5, 16.5, 8.0, 6.0, { fill: '#0ea5e9', 'fill-opacity': 0.14, stroke: '#0284c7', 'stroke-width': 1.5, 'stroke-dasharray': '5,3' });
      el('path', { d: `M ${fx(66.5)} ${fy(19.5)} L ${fx(59.8)} ${fy(19.5)} L ${fx(45.5)} ${fy(19.5)}`, fill: 'none', stroke: '#0284c7', 'stroke-width': 2.2, 'stroke-dasharray': '4,3', 'marker-end': 'url(#arrow-flow)' }, gFl);
      addText(gFl, fx(53), fy(20.7), t('樓板桁架空腔給排水回接一層濕區', 'Plumbing Routed via Truss Cavity to 1F Wet Core'), { 'font-size': 12, fill: '#0369a1', 'font-weight': 700 });
      el('path', { d: `M ${fx(59.8)} ${fy(12.5)} L ${fx(63.5)} ${fy(15.2)} L ${fx(76.2)} ${fy(14.0)}`, fill: 'none', stroke: '#059669', 'stroke-width': 2.5, 'stroke-dasharray': '6,4', 'marker-end': 'url(#arrow-flow)' }, gFl);

      const gL = el('g', { 'pointer-events': 'none' }, svg);
      drawLabelPill(gL, 62.2, 16.9, t('學習工作區', 'Study Nook'), `${fmtLen(7)} × ${fmtLen(6)}`);
      drawLabelPill(gL, 72.5, 19.3, t('閣樓衛浴', 'Bath'), `${fmtLen(8)} × ${fmtLen(6)}`);
      drawLabelPill(gL, 69.2, 14.3, t('睡眠區', 'Sleeping Nook'), `${fmtLen(12)} × ${fmtLen(9)}`);
      drawLabelPill(gL, 78.8, 25.0, t('露天觀星露台', 'Stargazing Terrace'), `${fmtLen(7.5)} × ${fmtLen(14)}`);
      drawLabelPill(gL, 61.8, 12.6, t('到達廳', 'Landing'));

      const gD = el('g', { display: layers.dims ? 'inline' : 'none' }, svg);
      drawDimH(gD, 56.5, 74.5, 33.2, `${t('閣樓室內', 'Loft')} ${fmtLen(18)}`, 1);
      drawDimH(gD, 74.5, 82.0, 33.2, `${t('露台', 'Deck')} ${fmtLen(7.5)}`, 1);
      drawDimH(gD, 0, 82.0, 42.0, `${t('原建築一體式總寬', 'Original Continuous Roof Width')} ${fmtLen(82)}`, 1);
      drawDimH(gD, 59.5, 66.5, 24.4, fmtLen(7), 1);
      drawDimH(gD, 66.5, 74.5, 24.4, fmtLen(8), 1);
      drawDimV(gD, 84.8, 8.0, 22.0, fmtLen(14));
      drawDimV(gD, 53.5, 7.5, 22.5, fmtLen(15));
      drawDimV(gD, -3.2, 0, 30, fmtLen(30));
    }

    function drawCompassAndScale(svg) {
      const cx = 1265, cy = 72, g = el('g', {}, svg);
      el('circle', { cx, cy, r: 22, fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1.2 }, g);
      el('polygon', { points: `${cx},${cy - 17} ${cx + 6},${cy + 4} ${cx},${cy - 1} ${cx - 6},${cy + 4}`, fill: '#1e293b' }, g);
      addText(g, cx, cy + 12, 'N', { 'font-size': 12, fill: '#1e293b', 'font-weight': 700 });

      const sx = 1090, sy = 838;
      const barLen = currentUnit === 'imperial' ? 10 * S : (3 / 0.3048) * S;
      el('rect', { x: sx, y: sy - 5, width: barLen / 2, height: 5, fill: '#1e293b' }, g);
      el('rect', { x: sx + barLen / 2, y: sy - 5, width: barLen / 2, height: 5, fill: '#ffffff', stroke: '#1e293b', 'stroke-width': 1 }, g);
      addText(g, sx, sy - 14, '0', { 'font-size': 12, fill: '#475569', 'font-weight': 500 });
      addText(g, sx + barLen / 2, sy - 14, currentUnit === 'imperial' ? '5 ft' : '1.5 m', { 'font-size': 12, fill: '#475569', 'font-weight': 500 });
      addText(g, sx + barLen, sy - 14, currentUnit === 'imperial' ? '10 ft' : '3 m', { 'font-size': 12, fill: '#475569', 'font-weight': 500 });
    }

    // FULL UI LOCALIZATION & INTERACTION
    function getActiveRooms() { return currentFloor === 'ground' ? GROUND_ROOMS : LOFT_ROOMS; }

    function renderStaticUI() {
      document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
      document.title = t(
        '得州蒙哥馬利谷倉農舍 + 觀星閣樓套房：互動式建築平面圖與 3D 效果圖 | LAIARC',
        'Montgomery, TX Barndominium + Stargazing Loft: Interactive Floor Plan & 3D Views | LAIARC'
      );

      document.getElementById('nav-home').textContent = t('首頁', 'CN Home');
      document.getElementById('nav-main').textContent = t('EN 主站', 'LAIARC Main');
      document.getElementById('nav-shop').textContent = t('官方商城 SHOP ↗', 'SHOP ↗');
      document.getElementById('nav-contact').textContent = t('聯絡合作', 'Contact');

      const backLink = document.getElementById('back-link');
      backLink.textContent = t('← 返回 LAIARC 首頁', '← Back to LAIARC');
      backLink.href = currentLang === 'en' ? 'https://www.laiarc.com' : '../index.html';
      document.getElementById('back-hint').textContent = t(
        '支援互動點擊查閱尺寸、英/公制實時換算、圖層疊加與 SVG 匯出',
        'Click any room for dimensions & furniture specs · Live Imperial/Metric conversion & SVG export'
      );

      document.getElementById('page-h1').textContent = t(
        '得州蒙哥馬利谷倉農舍 + 觀星閣樓套房',
        'Montgomery, TX Barndominium + Stargazing Loft Suite'
      );
      document.getElementById('page-badge').textContent = t(
        'Montgomery, TX · 互動平面圖',
        'Interactive Architectural Blueprint'
      );
      document.getElementById('page-subtitle').innerHTML = t(
        `總套內空調面積 <strong>${fmtArea(2060)}</strong>（一層 ${fmtArea(1800)} + 閣樓 ${fmtArea(260)}）· 3 室 + 觀星閣樓 / 3.5 衛 · 露天觀星露台 <strong>${fmtArea(105)}</strong>`,
        `Total Conditioned Living <strong>${fmtArea(2060)}</strong> (1F ${fmtArea(1800)} + Loft ${fmtArea(260)}) · 3 Bed + Stargazing Loft / 3.5 Bath · Open-Sky Terrace <strong>${fmtArea(105)}</strong>`
      );

      document.getElementById('floor-1').textContent = t('一層平面 (1F)', 'Ground Floor (1F)');
      document.getElementById('floor-2').textContent = t('二層觀星閣樓 (Loft)', 'Stargazing Loft (2F)');
      document.getElementById('unit-imp').textContent = t('英制 ft', 'Imperial ft');
      document.getElementById('unit-met').textContent = t('公制 m', 'Metric m');
      document.getElementById('btn-furn').textContent = t('家具家電', 'Furniture');
      document.getElementById('btn-dims').textContent = t('尺寸標註', 'Dimensions');
      document.getElementById('btn-struct').textContent = t('屋面/雪松梁', 'Roof & Beams');
      document.getElementById('btn-flow').textContent = t('動線與濕區', 'Flow & Wet Zones');
      document.getElementById('btn-export').textContent = t('匯出 SVG', 'Export SVG');

      document.getElementById('leg-sage').textContent = t('鼠尾草綠定制櫃/中島', 'Sage Built-Ins / Island');
      document.getElementById('leg-cedar').textContent = t('西部紅雪松柱/書桌/露台', 'Western Red Cedar');
      document.getElementById('leg-app').textContent = t('家電與衛浴設備', 'Appliances & Fixtures');
      document.getElementById('leg-glass').textContent = t('天窗/玻璃推拉門', 'Skylight / Glass Doors');
      document.getElementById('btn-reset').textContent = t('重置', 'Reset');

      document.getElementById('lbl-sum-f1').textContent = t('一層套內面積 (1F Conditioned)', 'Ground Floor Conditioned (1F)');
      document.getElementById('lbl-sum-f2').textContent = t('二層閣樓套內 (Loft Suite)', 'Attic Loft Suite (2F)');
      document.getElementById('lbl-sum-deck').textContent = t('露天觀星小露台 (Stargazing Deck)', 'Open-Sky Stargazing Terrace');
      document.getElementById('lbl-sum-total').textContent = t('全屋總空調面積 (Total Living)', 'Total Conditioned Living');

      document.getElementById('tab-room').textContent = t('空間與家具明細', 'Room & Furniture Details');
      document.getElementById('tab-appliances').textContent = t('全屋家電清單', 'Appliance Schedule');
      document.getElementById('gallery-heading').textContent = t('配套寫實 3D 效果圖（點擊放大預覽）', 'Photorealistic 3D Renderings (Click to Enlarge)');
      document.getElementById('lightbox-close-btn').textContent = t('關閉 ✕', 'Close ✕');

      document.getElementById('footer-copy').innerHTML = t(
        '© 2026 LAIARC. 版權所有 | <a href="https://www.laiarc.com" target="_blank" rel="noopener noreferrer">LAIARC 主站</a> | <a href="https://shop.laiarc.com" target="_blank" rel="noopener noreferrer" style="color: var(--accent-gold);">官方商城</a> | <a href="mailto:contact@laiarc.com">contact@laiarc.com</a>',
        '© 2026 LAIARC. All Rights Reserved | <a href="https://www.laiarc.com" target="_blank" rel="noopener noreferrer">LAIARC.com</a> | <a href="https://shop.laiarc.com" target="_blank" rel="noopener noreferrer" style="color: var(--accent-gold);">Official Shop</a> | <a href="mailto:contact@laiarc.com">contact@laiarc.com</a>'
      );

      document.getElementById('lang-zh').classList.toggle('active', currentLang === 'zh');
      document.getElementById('lang-en').classList.toggle('active', currentLang === 'en');
    }

    function renderGallery() {
      document.getElementById('gallery-grid').innerHTML = GALLERY_ITEMS.map((item, idx) => `
        <div class="gallery-card" onclick="openLightbox(${idx})">
          <img src="${item.src}" alt="${item.title[currentLang]}" loading="lazy" />
          <div class="gallery-cap">
            <h3>${item.title[currentLang]}</h3>
            <p>${item.desc[currentLang]}</p>
          </div>
        </div>
      `).join('');
    }

    function renderInspector() {
      const list = getActiveRooms();
      const rm = list.find(r => r.id === selectedRoomId) || list[0];
      selectedRoomId = rm.id;

      document.getElementById('room-detail-card').innerHTML = `
        <div class="room-head">
          <div>
            <h2>${rm.name[currentLang]}</h2>
            <div class="room-en">${rm.subTitle[currentLang]}</div>
          </div>
          <span class="area-pill">${fmtArea(rm.area)}</span>
        </div>
        <div class="stat-grid">
          <div class="stat-box">
            <div class="stat-k">${t('淨尺寸 (W × D)', 'Clear Dimensions (W × D)')}</div>
            <div class="stat-v" style="font-family:monospace;">${fmtLen(rm.w)} × ${fmtLen(rm.d)}</div>
          </div>
          <div class="stat-box">
            <div class="stat-k">${t('層高與頂面', 'Ceiling & Structure')}</div>
            <div class="stat-v">${rm.ceiling[currentLang]}</div>
          </div>
        </div>
        <div class="list-block">
          <div class="list-title">${t('家具與定制櫃布置', 'Furniture & Built-In Millwork')}</div>
          <ul>${rm.furniture[currentLang].map(f => `<li>${f}</li>`).join('')}</ul>
        </div>
        <div class="list-block">
          <div class="list-title">${t('家電與機電衛浴配置', 'Appliances, Fixtures & MEP')}</div>
          <ul>${rm.appliances[currentLang].map(a => `<li>${a}</li>`).join('')}</ul>
        </div>
        <div class="note-box"><strong>${t('設計說明：', 'Design Note: ')}</strong>${rm.note[currentLang]}</div>
      `;

      document.getElementById('pills-heading').textContent = currentFloor === 'loft'
        ? t('二層觀星閣樓空間列表', 'Loft Level Spaces')
        : t('一層空間列表', 'Ground Floor Spaces');
      document.getElementById('room-pills').innerHTML = list.map(r =>
        `<button class="room-pill ${r.id === selectedRoomId ? 'active' : ''}" onclick="selectRoom('${r.id}')">${r.short[currentLang]}</button>`
      ).join('');

      document.getElementById('sum-f1').textContent = fmtArea(1800);
      document.getElementById('sum-f2').textContent = fmtArea(260);
      document.getElementById('sum-deck').textContent = fmtArea(105);
      document.getElementById('sum-total').textContent = fmtArea(2060);

      document.getElementById('floor-1').classList.toggle('active', currentFloor === 'ground');
      document.getElementById('floor-2').classList.toggle('active', currentFloor === 'loft');
      document.getElementById('unit-imp').classList.toggle('active', currentUnit === 'imperial');
      document.getElementById('unit-met').classList.toggle('active', currentUnit === 'metric');
    }

    function renderAppliancesTab() {
      document.getElementById('appliance-list').innerHTML = APPLIANCE_SCHEDULE.map(item => `
        <div class="app-card">
          <div class="app-top">
            <span><span class="app-code">[${item.code}]</span>${item.name[currentLang]}</span>
            <span class="app-loc">${item.loc[currentLang]}</span>
          </div>
          <div class="app-spec">${item.spec[currentLang]}</div>
        </div>
      `).join('');
    }

    function safeRun(fn, label) {
      try { fn(); } catch (e) { console.error("[LAIARC FloorPlan]", label, e); }
    }
    function renderAll() {
      safeRun(renderStaticUI, "staticUI");
      safeRun(renderSVG, "svg");
      safeRun(renderInspector, "inspector");
      safeRun(renderGallery, "gallery");
      safeRun(renderAppliancesTab, "appliances");
      var fb = document.getElementById("svg-fallback");
      var sw = document.getElementById("svg-wrapper");
      if (fb) fb.style.display = "none";
      if (sw) sw.style.display = "block";
    }

    function setLang(l) {
      currentLang = l;
      renderAll();
    }
    function setFloor(fl) {
      currentFloor = fl;
      selectedRoomId = fl === 'ground' ? 'mud_laundry' : 'loft_main';
      renderSVG(); renderInspector();
    }
    function selectRoom(id) { selectedRoomId = id; setSideTab('room'); renderSVG(); renderInspector(); }
    function setUnit(u) { currentUnit = u; renderStaticUI(); renderSVG(); renderInspector(); }
    function toggleLayer(name) {
      layers[name] = !layers[name];
      document.getElementById(`btn-${name}`).setAttribute('data-active', String(layers[name]));
      renderSVG();
    }
    function setSideTab(tab) {
      const isRoom = tab === 'room';
      document.getElementById('panel-room').classList.toggle('hidden', !isRoom);
      document.getElementById('panel-appliances').classList.toggle('hidden', isRoom);
      document.getElementById('tab-room').classList.toggle('active', isRoom);
      document.getElementById('tab-appliances').classList.toggle('active', !isRoom);
    }
    function adjustZoom(delta) {
      zoomLevel = Math.min(1.9, Math.max(0.7, +(zoomLevel + delta).toFixed(2)));
      applyZoom();
    }
    function resetZoom() { zoomLevel = 1.0; applyZoom(); }
    function applyZoom() {
      document.getElementById('svg-wrapper').style.transform = `scale(${zoomLevel})`;
      document.getElementById('zoom-label').textContent = `${Math.round(zoomLevel * 100)}%`;
    }
    function downloadSVG() {
      const svgEl = document.getElementById('floorplan-svg');
      const source = '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(svgEl);
      const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `laiarc-montgomery-barndo-${currentFloor}-${currentLang}-${currentUnit}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    function openLightbox(idx) {
      const item = GALLERY_ITEMS[idx];
      document.getElementById('lightbox-img').src = item.src;
      document.getElementById('lightbox-cap').textContent = item.cap[currentLang];
      document.getElementById('lightbox').classList.add('open');
    }
    function closeLightbox(e, force = false) {
      if (force || e.target.id === 'lightbox') {
        document.getElementById('lightbox').classList.remove('open');
      }
    }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(e, true); });

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", renderAll);
    } else {
      renderAll();
    }
