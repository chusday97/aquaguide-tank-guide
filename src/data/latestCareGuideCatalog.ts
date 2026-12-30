// Restored from the Antigravity/Aquapedia 34-guide bilingual authority.
// The original external master files are not present in this repository; this catalog is the current runtime content authority. Keep the Chinese recovery snapshot aligned with reviewed content corrections.
export type LatestCareGuideStep = {
  step: number; title: string; titleEn: string; how: string; howEn: string; why: string; whyEn: string; imageUrl: string;
};
export type LatestCareGuide = {
  id: string; category: string; categoryEn: string; title: string; titleEn: string; condition: string; conditionEn: string; avoid: string; avoidEn: string; imageUrl: string; coverUrl: string; steps: LatestCareGuideStep[];
};

export const latestCareGuides: LatestCareGuide[] = [
  {
    "id": "care_01",
    "category": "入缸与转水",
    "categoryEn": "Acclimatization & Introduction",
    "title": "新买的鱼到家入缸（过水定水）",
    "titleEn": "Acclimatizing and Introducing New Fish into the Tank",
    "condition": "新鱼从短途购买或长途运输到家后，袋水与接收缸的温度、水质可能不同；长途密闭运输还可能积累氨和二氧化碳，开袋后氨毒性风险上升。先准备已循环、适合鱼种的独立隔离缸，不能把所有运输状态都套入固定泡袋加水流程。",
    "conditionEn": "New fish may arrive after a short local trip or long transport, with different water temperatures and chemistry. Long sealed transport can accumulate ammonia and carbon dioxide; opening the bag may raise the toxic ammonia fraction. Prepare a cycled, species-appropriate quarantine tank and choose acclimation according to the transport water and the fish, not one fixed bag-mixing recipe.",
    "avoid": "不要把未经隔离、未核验混养关系的新鱼直接加入已有鱼群或未建立硝化系统的缸；不要把运输袋水倒入养鱼缸，也不要让长途运输鱼在已开袋污水里长时间等待。",
    "avoidEn": "Do not place unquarantined or unassessed fish among established tankmates or into an uncycled aquarium; do not pour transport bag water into the receiving tank or leave long-shipped fish waiting in opened, potentially ammonia-rich bag water.",
    "imageUrl": "/care-guides-handdrawn/covers/01_new_fish_acclimatization_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/01_new_fish_acclimatization_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先准备隔离缸，再核对水温",
        "titleEn": "Prepare the quarantine tank and compare water temperatures",
        "how": "先确认独立隔离缸已建立稳定过滤、供氧和适合鱼种的水质，并检查新鱼能否与未来目标缸的生物相容。调暗灯光，观察鱼的呼吸和运输袋是否破损；袋体完好且鱼状态允许时，可让密封袋在隔离缸水面安全漂浮，逐渐接近水温，不以固定分钟数代替观察。",
        "howEn": "Confirm a separate quarantine tank is cycled, filtered, aerated and suitable for the species; check future tankmate compatibility before any later display-tank move. Dim the lights and check the fish and bag for distress or leaks. If the sealed bag is intact and the fish is stable, float it safely in the quarantine tank to approach the receiving temperature, monitoring the actual difference rather than a fixed timer.",
        "why": "密封袋对温只处理温差，不能证明水质一致，也不能代替隔离检疫；破袋、缺氧或明显异常时应避免机械等待。",
        "whyEn": "Floating an intact sealed bag addresses temperature differences but does not match pH, hardness or salinity, nor replace quarantine. A leaking bag or visibly distressed fish should not be held to an arbitrary waiting time.",
        "imageUrl": "/care-guides-handdrawn/01_new_fish_acclimation_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "按短途或长途情况选择过水",
        "titleEn": "Choose acclimation based on transport duration and bag-water condition",
        "how": "短途带回、袋水状态正常且鱼呼吸稳定时，可在独立洁净容器中逐次加入少量隔离缸水，观察鱼对水质差异的反应。长途运输、袋水明显变差或鱼呼吸异常时，不要开袋后继续长时间分次兑水；在准备好相容水体后尽快轻柔转移。若盐度等关键参数差异较大，先遵循该鱼种及运输方的专门过水要求。",
        "howEn": "For a short local trip with acceptable bag water and stable fish, use a separate clean container to add small amounts of quarantine-tank water gradually while observing the fish. After long shipping, degraded bag water or respiratory distress, avoid prolonging exposure to an opened, potentially ammonia-rich bag: transfer gently to prepared compatible water promptly. For major salinity or species-specific chemistry differences, follow an appropriate specialist acclimation protocol rather than a universal schedule.",
        "why": "短途且袋水安全时可以渐进调整水质；长途密闭袋开封后，二氧化碳逸散可能使pH升高并增加非离子氨比例，延长过水反而有风险。",
        "whyEn": "Gradual mixing may help with short-trip water differences, but after long sealed transport, escaping carbon dioxide can raise pH and increase the toxic un-ionized ammonia fraction. Do not extend time in poor bag water by default.",
        "imageUrl": "/care-guides-handdrawn/01_new_fish_acclimation_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "轻柔转入隔离缸并观察",
        "titleEn": "Transfer gently into quarantine and monitor the fish",
        "how": "用适合鱼体大小的柔软鱼网或光滑容器尽量轻柔地把鱼转入已准备好的隔离缸，运输袋水单独弃掉，不倒入养鱼缸。保持安静与适当供氧，观察鱼的呼吸、游姿和受伤情况；确认隔离观察完成、主缸水质及混养条件合适后，再考虑转入主缸。",
        "howEn": "Use a soft, species-appropriate net or smooth container to move fish gently into the prepared quarantine tank; discard transport water separately, not into the fish tank. Keep conditions quiet and aerated, and monitor breathing, swimming and injuries. Consider a move to the display tank only after quarantine and checks of its water quality and tankmate compatibility.",
        "why": "运输水可能含氨和病原风险；隔离观察有助于发现新鱼异常，温和转移和后续水质、行为复查比直接混入已有鱼群更稳妥。",
        "whyEn": "Bag water may contain ammonia or pathogens. Quarantine and post-transfer observation reduce avoidable disease introduction and handling stress; no fish should be added to an uncycled or incompatible display tank.",
        "imageUrl": "/care-guides-handdrawn/01_new_fish_acclimation_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_02",
    "category": "入缸与转水",
    "categoryEn": "Acclimatization & Introduction",
    "title": "新买水草隔离检查与防夹带入缸",
    "titleEn": "Inspecting and Quarantining New Aquatic Plants Before Introduction",
    "condition": "新买的水草可能夹带蜗牛、卵团、附着的小型生物、植物碎片或其它不希望带入主缸的 hitchhiker。不同水草对化学处理的耐受性差异很大，因此防夹带的第一步应是检查、冲洗和隔离观察，而不是默认使用同一种“消毒药浴”。",
    "conditionEn": "New aquatic plants can carry snails, egg masses, small hitchhiking organisms, plant fragments, or other unwanted material into an established aquarium. Plant tolerance to chemical treatments varies, so inspection, rinsing, and separate observation should come before any generic disinfection dip.",
    "avoid": "不要按水体“浅粉色”估算高锰酸钾或其它强氧化剂浓度，也不要把同一种化学浸泡方案泛化到所有沉水草、莫丝或椒草。",
    "avoidEn": "Do not estimate potassium permanganate or other strong oxidizer concentration by water color, and do not generalize one chemical dip to all submerged plants, mosses, or Cryptocoryne-type plants.",
    "imageUrl": "/care-guides-handdrawn/covers/02_plant_dip_disinfection_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/02_plant_dip_disinfection_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "放在浅色盆里冲洗并逐叶检查",
        "titleEn": "Rinse in a light-colored basin and inspect leaves, stems, and roots",
        "how": "把水草放在浅色盆或托盘里，用清水轻柔冲洗，重点检查叶背、茎节和根部，手动去除可见蜗牛、卵团、附着碎片和腐烂叶；商家袋水或运输水不要倒入主缸。",
        "howEn": "Place the plants in a light-colored basin or tray, rinse gently with clean water, and inspect leaf undersides, stem nodes, and roots. Manually remove visible snails, egg masses, attached fragments, and decaying leaves, and do not pour seller or transport water into the display aquarium.",
        "why": "浅色背景更容易看到随植物带入的小型动物和碎片，物理检查与去除不会把所有植物暴露在同一种化学处理风险下。",
        "whyEn": "A light background makes hitchhiking animals and fragments easier to see, while physical inspection and removal avoid exposing every plant species to the same chemical-treatment risk.",
        "imageUrl": "/care-guides-handdrawn/02_plant_disinfection_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "单独隔离观察并反复复检夹带生物",
        "titleEn": "Keep new plants separate and re-inspect for hitchhikers before introduction",
        "how": "把新水草暂时放在与主缸分开的干净容器或隔离缸中，提供适合该植物的光照和水温。观察期间反复检查叶背、根部和容器底部，新出现的蜗牛、卵团或水草碎片及时手动移除，不把隔离水带回主缸。",
        "howEn": "Keep new plants temporarily in a clean container or quarantine tank separate from the display aquarium, with light and temperature appropriate for the plant. Re-inspect leaf undersides, roots, and the container bottom, manually remove newly observed snails, egg masses, or plant fragments, and keep quarantine water out of the display tank.",
        "why": "隔离给夹带生物一个被发现和移除的机会，也能避免在不知道植物耐受性的情况下用强氧化剂做通用浸泡。",
        "whyEn": "Separate observation provides repeated opportunities to detect and remove hitchhikers without defaulting to a strong oxidizer when the plant's chemical tolerance is unknown.",
        "imageUrl": "/care-guides-handdrawn/02_plant_disinfection_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "入主缸前再次检查并用干净水冲洗",
        "titleEn": "Re-inspect and rinse with clean water immediately before planting",
        "how": "准备入主缸前再检查一次叶背、根系和基质，去掉新发现的螺、卵团或腐烂组织，并用干净的除氯水轻柔冲洗后再栽种，隔离容器里的水直接弃掉。若确实需要化学去污，先确认具体植物类型，并只采用对该植物有明确适用边界的公开方案或产品标签。",
        "howEn": "Before planting, inspect leaf undersides, roots, and attached substrate again, remove any newly found snails, egg masses, or decaying tissue, and rinse gently with clean dechlorinated water. Discard the quarantine water. If chemical decontamination is genuinely needed, identify the plant type first and use only a published or labeled method with a clear scope for that plant.",
        "why": "不同水生植物对化学处理的耐受性并不相同，复检和干净水冲洗能降低夹带风险，同时把需要专项方案的化学处理留在明确适用边界内。",
        "whyEn": "Aquatic plants differ in chemical tolerance. Re-inspection and clean-water rinsing reduce hitchhiker risk while keeping any chemical treatment within a clearly defined plant-specific scope.",
        "imageUrl": "/care-guides-handdrawn/02_plant_disinfection_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_03",
    "category": "入缸与转水",
    "categoryEn": "Acclimatization & Introduction",
    "title": "新鱼缸开缸养水（建立硝化系统）",
    "titleEn": "Cycling a New Aquarium (Establishing the Biological Filter)",
    "condition": "新缸即使水很清澈，生物过滤也可能尚未建立。含氮废物产生的氨和亚硝酸盐可能积累，伤害鱼只。是否能入鱼，应通过连续监测氨、亚硝酸盐和硝酸盐的变化来判断，而不是只看水色或等待固定天数。",
    "conditionEn": "A new aquarium can look crystal clear even when its biological filter has not matured. Ammonia and nitrite from nitrogenous waste can accumulate and harm fish. Readiness must be assessed from monitored ammonia, nitrite and nitrate trends, not clear water or a fixed number of days.",
    "avoid": "不要因为水变透明或已经过了固定天数就入鱼；无鱼养水时氨或亚硝酸盐未稳定为零前不要放鱼，不要停过滤或过度清洗生物滤材来代替检测，已放鱼且水质异常时需要另按有鱼缸的应急水质方案评估换水。",
    "avoidEn": "Do not add fish solely because the water looks clear or a fixed number of days have passed. During fishless cycling, do not add fish before ammonia and nitrite have stabilized at undetectable levels, and do not stop filtration or overclean biological media instead of testing, but if fish are already present with abnormal readings, assess water changes under a separate fish-in water-quality emergency protocol.",
    "imageUrl": "/care-guides-handdrawn/covers/03_tank_cycling_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/03_tank_cycling_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "除氯后持续运行过滤与供氧",
        "titleEn": "Condition the Water and Keep Filtration and Aeration Running",
        "how": "使用合适的除氯处理配好新水，按设备说明启动过滤与供氧并保持持续运行。确认水温适合计划饲养的物种；不要把过滤器空转几天当作硝化系统已经建立的证据。",
        "howEn": "Treat new tap water with a suitable dechlorinator, then run filtration and aeration continuously as directed. Check that water temperature suits the intended species. A few days of running a filter alone do not establish that the biological cycle is complete.",
        "why": "硝化微生物需要水流、氧气与可用的氮源才能逐步在滤材上形成群落；除氯保护微生物，单纯循环或水变清并不能证明滤材具备处理废物的能力。",
        "whyEn": "Nitrifying microbes need oxygen, water flow and a nitrogen source to establish in filter media. Dechlorination protects the developing colony, while circulation and visual clarity alone do not prove waste-processing capacity.",
        "imageUrl": "/care-guides-handdrawn/03_new_tank_cycling_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "选择安全的无鱼氮源并监测变化",
        "titleEn": "Establish a Fishless Nitrogen Source and Track Water Readings",
        "how": "在缸内暂不放鱼。按可靠的无鱼开缸方法提供氮源，可用适合的鱼粮分解方式或标明适用于无鱼开缸的产品；若用菌种产品，遵守其标签说明，不套用“一瓶盖”或固定几粒鱼粮。每隔一两天检测并记录氨、亚硝酸盐，必要时补查硝酸盐。",
        "howEn": "Keep fish out while cycling. Use a suitable fishless nitrogen source, such as a controlled fish-food method or a product labeled for fishless cycling. Follow product directions for any starter culture; do not assume one capful or a fixed number of pellets. Measure and record ammonia and nitrite every one or two days and check nitrate as appropriate.",
        "why": "菌群建立需要时间，通常会看到氨与亚硝酸盐先升后降，并出现硝酸盐。检测记录比固定剂量或单次读数更能反映实际进展；不同缸体和滤材成熟速度可能差异很大。",
        "whyEn": "The biological filter takes time to establish: ammonia and nitrite may rise and then fall as nitrate appears. Serial measurements reveal progress more reliably than arbitrary pellet counts or one isolated reading; timing varies between aquariums.",
        "imageUrl": "/care-guides-handdrawn/03_new_tank_cycling_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "复测氨和亚硝酸盐后再决定入鱼",
        "titleEn": "Verify Ammonia and Nitrite Stability Before Adding Fish",
        "how": "持续运行过滤，并确认氨、亚硝酸盐曾出现变化后降至检测不到的水平，结合硝酸盐记录和后续复测确认过滤状态稳定。只要氨或亚硝酸盐尚未稳定为零，就继续无鱼养水；不要仅凭水变透明或固定天数入鱼。若已养鱼而测到异常，应另按有鱼缸的水质应急规则处理。",
        "howEn": "Keep filtration running. Confirm that ammonia and nitrite have risen and fallen to undetectable levels, review nitrate trends, and repeat measurements to check the cycle is stable. If either remains measurable or rises again, continue fishless cycling; do not add fish based on water clarity or elapsed days. If fish are already present with abnormal readings, use an in-stocked-tank water-quality emergency protocol instead.",
        "why": "新缸硝化系统是否成熟要看氨和亚硝酸盐处理能力及复测结果；水体由浑浊转清透并不等于生物过滤完成。确认稳定后仍应逐步少量增加鱼只，并继续监测水质。",
        "whyEn": "Biofilter readiness depends on demonstrated ammonia and nitrite processing and stable follow-up tests, not a change from cloudy to clear water. Introduce fish gradually after confirmation and keep monitoring water quality.",
        "imageUrl": "/care-guides-handdrawn/03_new_tank_cycling_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_04",
    "category": "水质与环境突发",
    "categoryEn": "Water Quality & Emergencies",
    "title": "水质突发发白变浑浊、发臭",
    "titleEn": "Sudden Cloudy or Foul-Smelling Aquarium Water (Symptom Triage)",
    "condition": "鱼缸水突然发白、浑浊或有异味，可能与残饵腐败、悬浮颗粒、微生物增殖或过滤与供氧异常有关。不能仅凭水色和气味认定为细菌暴发或硝化系统崩溃。先观察鱼是否浮头、呼吸急促，并检测氨、亚硝酸盐、pH 和水温，再决定如何处理。",
    "conditionEn": "A tank may suddenly become milky, cloudy, or foul-smelling because of suspended debris, decaying organics, microbial growth, or filtration and aeration problems. Appearance alone cannot identify a bacterial bloom or prove biofilter failure. Check whether fish are gasping and measure ammonia, nitrite, pH, and temperature before choosing treatment.",
    "avoid": "不要仅凭水白或异味就固定比例换水、停过滤或大洗生物滤材；不要未经检查就添加药物、澄清剂或所谓万能硝化菌急救剂。",
    "avoidEn": "Do not apply a fixed water-change percentage, stop filtration, or aggressively rinse biological media based solely on cloudiness. Do not add medication, clarifiers, or starter products without a specific indication.",
    "imageUrl": "/care-guides-handdrawn/04_cloudy_water_fix.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/04_cloudy_water_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先检查鱼的呼吸与过滤供氧",
        "titleEn": "Check Fish Breathing, Filtration, and Aeration",
        "how": "观察鱼是否浮头、呼吸急促或明显无力，确认过滤器正常出水、气泵运转以及水面有足够扰动。若供氧不足，先恢复供氧；发现残饵可及时清理，并按鱼只状态减少过量投喂，不按统一天数强制禁食。",
        "howEn": "Observe whether fish are gasping at the surface, breathing rapidly, or unusually weak. Verify filter outflow, air-pump function, and surface agitation. Restore aeration if inadequate; remove leftover food and reduce excess feeding as appropriate rather than imposing a fixed fasting period.",
        "why": "水体浑浊不等于确定的病因；鱼只呼吸和设备状态能帮助判断是否需要优先处理供氧风险，也能减少残饵继续污染水体。",
        "whyEn": "Cloudiness alone does not establish a cause. Fish breathing and equipment checks help identify urgent aeration problems and prevent uneaten food from adding to the organic load.",
        "imageUrl": "/care-guides-handdrawn/04_cloudy_water_fix_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "检测氨、亚硝酸盐并核对水源",
        "titleEn": "Measure Ammonia, Nitrite, and Source-Water Conditions",
        "how": "检测并记录氨、亚硝酸盐、pH 和水温，核对过滤是否停转、近期是否大量喂食或清洗滤材；同时确认准备补入的水是否经过适当除氯，水源是否含氨或氯胺。没有试剂时不要凭水色判断数值，尽快取得检测或咨询专业人员。",
        "howEn": "Test and record ammonia, nitrite, pH, and temperature. Check for filter stoppage, recent heavy feeding, or excessive media cleaning. Verify that replacement water is properly dechlorinated and consider ammonia or chloramines in the source water. Without testing, do not infer safe readings from water clarity.",
        "why": "氨和亚硝酸盐异常、过滤故障及原水差异会影响处理方式；测量比单凭发白或异味套用换水比例更可靠。",
        "whyEn": "Elevated ammonia or nitrite, a disrupted biofilter, and source-water chemistry change which interventions are safe. Measurements are more informative than automatically changing a fixed fraction of cloudy water.",
        "imageUrl": "/care-guides-handdrawn/04_cloudy_water_fix_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "按检测结果处理并及时复查",
        "titleEn": "Respond to Test Results and Recheck Fish and Water",
        "how": "若氨或亚硝酸盐异常、鱼明显缺氧，优先维持供氧，并根据实测数值、pH、原水水质与鱼种耐受选择适当的除氯、温度匹配换水方案；不要套用固定四分之一比例，也不要大洗承担生物过滤的滤材。持续记录氨、亚硝酸盐、鱼只呼吸与过滤出水；如果鱼持续浮头、死亡或水质难以控制，尽快联系水生动物兽医或有经验的专业人员。",
        "howEn": "If ammonia or nitrite is elevated or fish show respiratory distress, maintain aeration and choose a suitable water-change response based on measured readings, pH, source-water quality, and species tolerance; use conditioned temperature-matched water. Do not apply a universal one-quarter change or aggressively wash biological media. Recheck ammonia, nitrite, fish breathing, and filter flow. Seek aquatic-veterinary or qualified specialist help for persistent distress, deaths, or uncontrolled water problems.",
        "why": "严重水质异常可能需要及时换水，但更换比例与速度应服从具体检测和原水条件。保住供氧和生物过滤，并在处理后复测，才能避免仅把水变清却没有解决氨、亚硝酸盐风险。",
        "whyEn": "Some water-quality emergencies require prompt changes, but their size and pace depend on measured chemistry and source water. Protecting aeration and biological filtration, then retesting, matters more than making water appear clear.",
        "imageUrl": "/care-guides-handdrawn/04_cloudy_water_fix_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_05",
    "category": "水质与环境突发",
    "categoryEn": "Water Quality & Emergencies",
    "title": "冬季水温突降 / 加热棒故障断电",
    "titleEn": "Winter Temperature Plunge / Heater Failure or Power Outage",
    "condition": "冬季停电或加热棒故障后，水温快速下降，或已经低于当前鱼种的适温下限；鱼可能出现活动下降、趴底、收鳍等应激表现。不同鱼种耐受范围不同，不能把统一的18°C当作所有热带鱼的危险线。",
    "conditionEn": "During a winter power outage or heater failure, aquarium temperature may fall quickly or below the reviewed lower limit for the species. Fish may become less active, rest on the bottom, or clamp their fins. Temperature tolerance varies by species, so one universal 18°C threshold should not be treated as the danger line for all tropical fish.",
    "avoid": "严禁直接向缸内倒入热水或开水；严禁把低温中的鱼直接转入明显更暖的水体，也不要一次把加热棒旋钮调到最终目标温度。",
    "avoidEn": "Do not pour hot or boiling water directly into the aquarium; do not move chilled fish straight into substantially warmer water or jump the heater setting directly to the final target temperature.",
    "imageUrl": "/care-guides-handdrawn/05_temp_drop_emergency.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/05_temperature_drop_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先量水温并确认停电影响到哪些设备",
        "titleEn": "Measure the Water Temperature and Check Which Equipment Stopped",
        "how": "用可靠温度计记录当前水温，并确认加热、过滤、气泵或其它供氧设备是否停转；再对照当前鱼种已审核的适温范围判断偏离程度。",
        "howEn": "Record the current water temperature with a reliable thermometer and check whether the heater, filter, air pump, or other aeration equipment has stopped. Compare the measured temperature with the reviewed range for the actual species.",
        "why": "停电可能同时影响温控、过滤和供氧，而鱼类温度耐受存在明显物种差异，先确认实际状态比套用统一低温阈值更可靠。",
        "whyEn": "A power outage can interrupt temperature control, filtration, and aeration at the same time, while temperature tolerance varies substantially by species. Measuring the real condition is more reliable than applying one universal low-temperature cutoff.",
        "imageUrl": "/care-guides-handdrawn/05_temp_drop_emergency_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "从缸外保温，优先恢复安全供电与供氧",
        "titleEn": "Insulate the Tank Externally and Restore Safe Power and Aeration First",
        "how": "冬季断电时，可用毛毯、睡袋或报纸从鱼缸外侧保温，保留水面气体交换和设备散热空间；若有安全备用电源，优先恢复加热器以及必要的泵、过滤或供氧设备。",
        "howEn": "During a winter outage, insulate the outside of the aquarium with a blanket, sleeping bag, or newspapers while leaving gas exchange and equipment ventilation unobstructed. If a safe backup power source is available, prioritize the heater and essential pump, filtration, or aeration equipment.",
        "why": "兽医应急指南建议冬季停电先减少热量散失并持续监测温度；停电还会让泵和过滤停机，持续时间变长时供氧和水质同样需要关注。",
        "whyEn": "Veterinary outage guidance recommends reducing heat loss and monitoring water temperature during winter outages. Power loss can also stop pumps and filtration, so oxygenation and water quality become increasingly important as the outage continues.",
        "imageUrl": "/care-guides-handdrawn/05_temp_drop_emergency_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "恢复加热后分阶段回到该鱼种适温范围",
        "titleEn": "After Heating Is Restored, Return Gradually to the Species Range",
        "how": "确认加热棒和温控正常后，不要一次把设定值跳到最终温度；根据温度计分阶段小幅上调，待实际水温稳定后再继续，直到进入当前鱼种已审核的适温范围。",
        "howEn": "Once the heater and thermostat are confirmed to be working, do not jump directly to the final setting. Increase the setting in small stages, verify the actual water temperature with a thermometer, and continue only after it stabilizes until the reviewed range for the species is reached.",
        "why": "鱼类对突然温变敏感，即使只变化几度也可能造成应激；可接受的变化速度因鱼种而异，因此回温目标应由物种适温范围决定，而不是统一恢复到26°C。",
        "whyEn": "Fish are sensitive to sudden temperature changes, and even a shift of only a few degrees can cause stress. Tolerance varies among species, so recovery should target the reviewed species range rather than one universal temperature.",
        "imageUrl": "/care-guides-handdrawn/05_temp_drop_emergency_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_06",
    "category": "水质与环境突发",
    "categoryEn": "Water Quality & Emergencies",
    "title": "水面产生大量难消泡沫与油膜",
    "titleEn": "Excessive Surface Foam, Bubbles, and Oily Protein Slick",
    "condition": "鱼缸表面出现彩色反光薄膜或持续泡沫，不一定是水质污染或缺氧：部分气泡来自过滤与换水，也可能是斗鱼、丝足鱼的正常泡巢。先看鱼种、泡沫位置、异味、残饵和鱼只呼吸；若浮头或呼吸异常，检查过滤、供氧、氨和亚硝酸盐，不要先把所有泡沫都舀掉。",
    "conditionEn": "A surface sheen or persistent bubbles do not automatically prove pollution or low oxygen. Some bubbles come from filters or water changes, and male bettas or gouramis can make normal bubble nests. Observe fish species, bubble location, odors, leftover food and breathing. For gasping fish, check filtration, aeration, ammonia and nitrite before removing foam.",
    "avoid": "不要使用洗洁精、化学去油剂或有香味的湿巾清洗鱼缸，不把斗鱼等迷鳃鱼的正常泡巢当作污泡搅散，不为去油膜而对不耐强流的鱼种直接开最大水流。",
    "avoidEn": "Never use detergents, chemical degreasers or scented wipes in an aquarium, disturb normal betta or gourami bubble nests as dirty foam, or force high flow on species requiring gentler surface movement.",
    "imageUrl": "/care-guides-handdrawn/06_oil_film_removal.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/06_surface_oil_film_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "确认是油膜后用干净纸巾轻触表面",
        "titleEn": "Blot Actual Surface Film With Plain Unscented Paper",
        "how": "确认是浮膜而非正常泡巢后，用干净、无香精、无印刷的纸巾轻贴水面短暂吸附，再整体提起丢弃，避免纸屑掉入水中。若鱼呼吸异常，先排查水质和供氧。",
        "howEn": "First distinguish oily film from a normal fish bubble nest. When removal is warranted, briefly touch the surface with a clean, unscented and unprinted paper towel, then lift it out intact without leaving paper debris. If fish are gasping, prioritize aeration and water testing.",
        "why": "物理吸附可去掉部分油膜，但并不能说明水中氨、亚硝酸盐或溶氧已经正常。",
        "whyEn": "Surface blotting can remove some film but does not establish that ammonia, nitrite or dissolved oxygen are safe.",
        "imageUrl": "/care-guides-handdrawn/06_oil_film_removal_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "仅舀走确认异常的局部污泡",
        "titleEn": "Gently Scoop Unwanted Foam, Not Natural Bubble Nests",
        "how": "如果泡沫确实与残饵或腐败物积聚有关，且排除正常繁殖泡巢，可用洁净无化学残留的小杯沿水面轻轻舀去少量污泡和表层水，避免惊扰鱼只，同时清除残饵等污染来源。",
        "howEn": "If persistent foam appears linked to leftover food or decay rather than a natural bubble nest, use a clean residue-free cup to gently scoop a little foam and surface water without disturbing fish. Remove uneaten food and other sources as well.",
        "why": "舀走异常泡沫可以短暂清洁水面，但不能替代减少有机物输入，正常繁殖泡巢则不需要去除。",
        "whyEn": "Scooping abnormal foam can improve appearance, but it cannot replace controlling excess waste; normal breeding nests do not need removal.",
        "imageUrl": "/care-guides-handdrawn/06_oil_film_removal_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "按鱼种温和调整水面流动并复查",
        "titleEn": "Adjust Gentle Surface Flow and Recheck Water Conditions",
        "how": "确认过滤和供氧设备正常，依鱼种和水草需要轻微调整出水方向，让水面适度流动，避免固定把出水口抬高一厘米或形成强烈瀑布。核对残饵、投喂、清洁剂接触和设备变化，有条件时检测氨、亚硝酸盐并观察呼吸，持续异常应咨询专业人员。",
        "howEn": "Check filtration and aeration, and adjust the outlet for gentle surface movement appropriate to the fish and plants, not a forced waterfall or fixed height. Review leftovers, feeding, possible cleaner exposure and equipment changes; test ammonia and nitrite when possible and observe breathing. Seek qualified help for persistent distress.",
        "why": "水面轻微扰动有利于气体交换，但强流可能使缓流鱼应激并破坏正常泡巢，持续浮膜需排查原因。",
        "whyEn": "Gentle surface movement supports gas exchange; excessive current can stress slow-water fish and disrupt bubble nests, so recurring film still needs cause investigation.",
        "imageUrl": "/care-guides-handdrawn/06_oil_film_removal_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_07",
    "category": "水质与环境突发",
    "categoryEn": "Water Quality & Emergencies",
    "title": "鱼缸水体突然变绿（绿水爆发）",
    "titleEn": "Sudden Pea-Soup Green Water (Planktonic Algae Outbreak)",
    "condition": "鱼缸水体突然明显发绿、浑浊，可能是悬浮绿藻增殖，但不能仅凭颜色确认藻种或确定水质安全。先观察鱼是否浮头、呼吸急促，确认过滤和供氧；检测氨、亚硝酸盐、pH、水温，有条件时记录硝酸盐、磷酸盐，再核对阳光直射、灯具时长、投喂及近期换水变化。",
    "conditionEn": "Sudden green, cloudy water may reflect suspended green-algae growth, but appearance alone cannot identify the organism or establish safe water chemistry. Observe fish for gasping or rapid breathing, check filtration and aeration, and test ammonia, nitrite, pH and temperature. When possible, record nitrate, phosphate, direct sunlight, lighting duration, feeding and recent maintenance changes.",
    "avoid": "不要未经核对水草、鱼种和供氧条件就把全缸密闭遮光固定三四天，也不要统一把气泵调到最大，不可裸露照射或直视 UV-C 灯管，UV 整机能否浸没及如何断电维护应按具体型号的防水和安装说明判断，不以固定30%换水代替氨、亚硝酸盐与原水检测",
    "avoidEn": "Do not wrap every aquarium airtight for a fixed three- or four-day blackout or run air pumps at maximum regardless of fish and plants. Never expose or stare at a UV-C lamp; only a particular model's safety rating and manual can establish whether its complete enclosed unit is submersible or inline and how it must be disconnected for maintenance. Do not substitute an arbitrary 30% water change for checking ammonia, nitrite, and replacement-water quality.",
    "imageUrl": "/care-guides-handdrawn/covers/07_green_water_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/07_green_water_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先确认鱼只状态与供氧、水质",
        "titleEn": "Check Fish Breathing, Aeration, and Water Chemistry",
        "how": "观察鱼是否浮头、呼吸急促或明显无力，确认过滤出水、气泵和水面扰动正常，并记录氨、亚硝酸盐、pH 和水温；有条件时记录硝酸盐和磷酸盐。若鱼呼吸困难，及时改善供氧并按水质实测情况处理，不能只把水变绿当成美观问题。",
        "howEn": "Check for gasping, rapid breathing or weakness. Confirm filter flow, aeration and surface agitation, and record ammonia, nitrite, pH and temperature; add nitrate and phosphate measurements if available. If fish are struggling to breathe, restore appropriate aeration and address measured water-quality risks promptly rather than treating the green tint as cosmetic alone.",
        "why": "悬浮藻类和其它生物会消耗氧气，藻类大量死亡也可能带来溶氧、氨和亚硝酸盐变化。鱼只状态和水质异常需要优先于除藻操作处理。",
        "whyEn": "Suspended algae and other organisms respire, while a rapid algal die-off can affect oxygen and nitrogen chemistry. Respiratory distress and water-quality abnormalities take priority over cosmetic algae removal.",
        "imageUrl": "/care-guides-handdrawn/07_green_water_fix_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "核查阳光、灯光和营养来源，适度调整",
        "titleEn": "Review Light, Feeding, and Nutrient Sources",
        "how": "核对鱼缸是否有阳光直射、照明是否过久，以及是否有残饵、过量投喂或近期施肥变化；按现有水草和鱼种的需要适度调整光照，清理残饵并记录水体颜色变化。避免直接用黑塑料袋密封鱼缸或强制全缸三四天无光；保留气体交换并持续观察鱼只。",
        "howEn": "Review direct sunlight, photoperiod, leftover food, heavy feeding, and recent fertilizer changes. Adjust lighting according to existing aquatic plants and fish, remove excess food and track the green-water trend. Do not wrap the tank airtight or mandate three or four days of complete darkness; preserve gas exchange and monitor livestock.",
        "why": "绿水常与光照和营养盐输入共同有关。强制长时间遮光可能损害水草，藻类快速死亡后还可能出现氨、亚硝酸盐上升；需要先识别诱因，再按缸况调整。",
        "whyEn": "Green water often results from both excess light and nutrient inputs. Extended blackouts can harm live plants, and rapid algae die-off can contribute to ammonia or nitrite rises; identify causes and tailor light reduction to the tank.",
        "imageUrl": "/care-guides-handdrawn/07_green_water_fix_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "必要时考虑合规封闭UV设备并复测",
        "titleEn": "Consider a Rated Enclosed UV Clarifier When Appropriate, Then Recheck",
        "how": "若水体仍持续发绿，先核对是否为悬浮藻类，并检查光照与投喂。专用、封闭式 UV-C 澄清器仅作为候选设备：有的型号只能外接水路，有的整机明确标注可浸没；应核对具体型号的防水等级、水路连接、安装位置与断电维护要求，无法确认时不要自行安装。严禁裸露灯管照射或带电拆装。处理期间继续观察鱼只呼吸并复测氨、亚硝酸盐；换水依据实测与原水条件，不机械套用30%。若鱼持续浮头或水质异常，优先寻求专业帮助。",        "howEn": "If green water persists, first check whether suspended algae are likely and review lighting and feeding. A purpose-built enclosed UV-C clarifier is only an equipment option: some models are strictly in-line while others are specifically rated as fully submersible. Check the exact model's water-resistance rating, plumbing, installation location and power-disconnection maintenance instructions; do not install if the model or conditions are uncertain. Never expose the operating UV-C lamp or work on an energized device. Continue observing fish breathing and testing ammonia and nitrite; tailor any water change to measured conditions rather than an automatic 30%. Seek qualified help for persistent gasping or abnormal water readings.",        "why": "合规封闭式 UV-C 澄清器可能减少经过设备的悬浮藻类，但并不能治疗患病鱼只，也不能代替查找光照、投喂和水质问题。不同型号的浸没与管路安装权限不同，任何电气操作都不能仅凭问答说明获准。",        "whyEn": "A model-appropriate enclosed UV-C clarifier may reduce suspended algae passing through it, but it is not a treatment for sick fish and does not correct lighting, feeding or water-quality causes. Inline and submersible installation permissions differ by exact model; a written answer is never electrical-operation authorization.",        "imageUrl": "/care-guides-handdrawn/07_green_water_fix_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_08",
    "category": "水质与环境突发",
    "categoryEn": "Water Quality & Emergencies",
    "title": "缸壁与水草大面积爆发褐色/黑色藻类",
    "titleEn": "Heavy Brown Diatom and Black Algae Outbreak on Glass and Plants",
    "condition": "玻璃上的棕色粉状薄膜常见于硅藻，叶片、沉木上的黑色刷状附着物可能属于黑毛藻等丝状藻。两者处理方式并不相同，不能只凭颜色断定病因；留意是新缸还是成熟缸、光照时间、残饵和水质记录，先判断实际影响，再有针对性清理。",
    "conditionEn": "A powdery brown film on glass can be diatoms, while black brush-like tufts on leaves or wood may be black beard algae or another filamentous growth. Different algae need different management, and appearance alone cannot establish the cause. Check tank maturity, lighting, leftover feed, and water readings before deciding what needs removal.",
    "avoid": "不要未经检查就大剂量投放除藻药剂，也不要仅为除藻直接新增工具鱼、虾或螺，如果考虑增加生物，必须先通过缸体空间、水质、群居和既有生物的混养判断。",
    "avoidEn": "Do not dose algaecides indiscriminately or introduce fish, shrimp, or snails solely as a cleanup tool. Any proposed livestock requires a separate compatibility assessment of tank size, water, group needs, food, and existing animals.",
    "imageUrl": "/care-guides-handdrawn/08_algae_control.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/08_brown_algae_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先确认缸壁材质，再轻柔清除藻膜",
        "titleEn": "Use a Tank-Safe Scraper to Remove Algae From the Viewing Pane",
        "how": "先确认鱼缸是玻璃还是亚克力，选择对应材质适用的刮藻刷或刮片；清理时避开可能夹入砂粒的边缘，轻柔去除玻璃等观赏面附着的薄膜，必要时用虹吸吸走脱落的藻屑，避免刮伤缸壁。",
        "howEn": "Confirm whether the aquarium wall is glass or acrylic and use a scraper or pad rated for that material. Keep trapped sand away from the blade, remove the surface film gently, and siphon loose debris if needed to avoid scratching the pane.",
        "why": "物理清除能改善观赏面而不引入新的生物；玻璃和亚克力对刮片的耐受不同，砂粒夹在刷具下也会造成划痕。",
        "whyEn": "Mechanical removal can clear the viewing pane without adding livestock. Glass and acrylic tolerate different tools, and trapped grains can scratch either surface.",
        "imageUrl": "/care-guides-handdrawn/08_algae_control_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "只修剪严重附藻的旧叶并移出藻屑",
        "titleEn": "Trim Heavily Affected Old Leaves and Remove Loose Growth",
        "how": "检查叶片与沉木上的黑色刷状或丝状附着物，尽量先手动移除或用适合的工具清理；只有老叶严重被覆盖且不易清除时才适度修剪并捞出，保留健康叶片，避免为除藻一次剪光水草。",
        "howEn": "Inspect brush-like or filamentous growth on plants and wood and remove what can be lifted safely by hand or suitable tools. Trim only old leaves that are heavily coated and cannot reasonably be cleaned, remove cut material, and preserve healthy foliage rather than stripping every plant.",
        "why": "黑毛藻可能牢固附着在受损或老化叶片上，局部修剪可减少附着物，但保留健康叶片更有利于水草持续生长和吸收营养盐。",
        "whyEn": "Brush algae can be difficult to detach from older or damaged leaves. Selective trimming removes affected material while keeping healthy plants growing and competing for nutrients.",
        "imageUrl": "/care-guides-handdrawn/08_algae_control_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "复查光照、投喂和营养盐后再调整",
        "titleEn": "Review Lighting, Feeding, and Nutrients Before Adjusting Care",
        "how": "记录近期光照时长、是否直射日光、喂食量、残饵与换水变化，有条件时检测硝酸盐和磷酸盐并核对水草长势。根据现有水草与鱼种的实际需要调整光照或投喂，清理可见残饵并观察藻类是否继续扩散；不套用每天固定五六小时开灯，也不因长藻直接添加清洁鱼、虾、螺。",
        "howEn": "Record recent lighting duration, direct sunlight, feeding, uneaten food, and maintenance changes. Check nitrate and phosphate where possible and observe plant health. Adjust light or feeding to the needs of existing plants and fish, remove leftover food, and monitor whether algae continues spreading; do not impose a universal five- or six-hour photoperiod or add algae-eating livestock automatically.",
        "why": "藻类复发往往与光照、营养来源及缸内平衡有关。新增生物本身需要适宜的体积、水质、群居数量和长期食物，不能替代对藻类诱因的排查与混养审核。",
        "whyEn": "Recurring algae is often linked to lighting, nutrient inputs, and the aquarium's balance. New algae-eating animals have their own space, water, social, and ongoing feeding requirements, so buying them cannot replace cause-oriented maintenance and compatibility review.",
        "imageUrl": "/care-guides-handdrawn/08_algae_control_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_09",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Disease & Physical Emergencies",
    "title": "鱼群浮头大口喘气（紧急排查）",
    "titleEn": "Fish Gasping at the Surface (Urgent Assessment)",
    "condition": "多条鱼聚集水面大口喘气、呼吸急促或逐渐无力，是需要立即处理的异常信号；可能与溶氧不足、亚硝酸盐、氨氮等水质问题或鳃部疾病有关。先改善供氧并检查水质，不要仅凭浮头就断定病因。",
    "conditionEn": "Fish gathering at the surface and gasping, breathing rapidly or becoming weak need urgent attention. Low dissolved oxygen, nitrite or ammonia problems, and gill disease can all contribute. Improve aeration promptly and check water quality; gasping alone does not establish a diagnosis.",
    "avoid": "缺氧时严禁喂食；严禁在浮头未缓解时大量下药。",
    "avoidEn": "Strictly prohibit feeding during oxygen depletion; do not dose medications into the tank until gasping symptoms have completely subsided.",
    "imageUrl": "/care-guides-handdrawn/09_gasping_fish_emergency.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/09_gasping_fish_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "立即开启大流量打氧",
        "titleEn": "Immediately turn on high-flow aeration",
        "how": "立刻将气泵气石放入水中开至最大，或将过滤器出水口抬出水面剧烈冲砸出白色气泡水花。",
        "howEn": "Place an air stone on maximum output or raise the filter outflow pipe above the water surface to create crashing white foam ripples.",
        "why": "水面水花剧烈震荡能最快速将空气中的氧分子压入水体，解除窒息。",
        "whyEn": "Violent surface water agitation rapidly drives atmospheric oxygen molecules into the water column to relieve asphyxiation.",
        "imageUrl": "/care-guides-handdrawn/09_gasping_fish_emergency_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "捞走吃不完的残饵",
        "titleEn": "Net out uneaten food and organic debris",
        "how": "用细网把漂浮在水面和沉在底部的残余饲料迅速捞出丢掉。",
        "howEn": "Use a fine mesh net to quickly scoop out all floating and settled food particles from the substrate and discard them.",
        "why": "残留饲料在水中分解会疯狂吞噬宝贵氧气，捞走残饵即刻遏制耗氧。",
        "whyEn": "Decomposing food consumes enormous amounts of dissolved oxygen; removing it stops ongoing biochemical oxygen depletion immediately.",
        "imageUrl": "/care-guides-handdrawn/09_gasping_fish_emergency_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "检查水质，按结果处理",
        "titleEn": "Check water quality and respond to findings",
        "how": "持续保持供氧，尽快检查氨、亚硝酸盐、pH、水温和过滤运行情况；若检测到异常，需要换水时先确认新水已除氯、温度和水质适合鱼种，再按实际问题处理并复测。不要仅凭浮头就套用固定换水比例；呼吸困难持续、失衡或侧翻时尽快联系水生动物兽医。",
        "howEn": "Keep aeration running and promptly check ammonia, nitrite, pH, temperature, and filtration. If testing identifies an issue and a water change is appropriate, use dechlorinated water with temperature and chemistry suitable for the species, then retest. Do not apply a fixed water-change percentage based on gasping alone. Seek aquatic veterinary help promptly if difficulty breathing persists or fish lose balance.",
        "why": "浮头不能单独区分缺氧、氮循环异常与鳃部问题；保持供氧、检查实测水质和新水条件，能减少盲目换水及突然改变水质的风险。",
        "whyEn": "Gasping alone cannot distinguish inadequate oxygen from nitrogen waste problems or gill disease. Maintaining aeration and checking measured water quality and replacement water conditions reduces the risk of inappropriate water changes.",
        "imageUrl": "/care-guides-handdrawn/09_gasping_fish_emergency_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_10",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Disease & Physical Emergencies",
    "title": "鱼体布满密密麻麻的小白点（白点病）",
    "titleEn": "Fish Covered in Fine White Sugar-Like Dots (Ich / White Spot Disease)",
    "condition": "鱼身或鱼鳍出现像盐粒一样的小白点，并伴随蹭缸、食欲下降或活动减少时，可以怀疑白点病；但白点外观不能单独确诊，最好通过皮肤或鳃湿片显微镜确认。",
    "conditionEn": "Salt-grain-like white spots with flashing, reduced appetite, or reduced activity can suggest Ich, but appearance alone is not diagnostic; confirmation by skin or gill wet mount is preferred.",
    "avoid": "不要把升温到30°C当成通用疗法；不要在不知道鱼种耐盐性时直接加盐；未测总碱度时不要自行使用硫酸铜。",
    "avoidEn": "Do not treat 30°C heat as a universal cure, do not add salt without knowing the species' salinity tolerance, and do not use copper sulfate without measuring total alkalinity.",
    "imageUrl": "/care-guides-handdrawn/10_ich_white_spot.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/10_white_spot_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先把水温稳定在鱼种可耐受的24–26°C附近",
        "titleEn": "Keep temperature stable near 24–26°C (75–79°F) if the species tolerates it",
        "how": "若该鱼种的正常适温范围允许，将水温稳定在24–26°C附近，避免突然大幅升温。",
        "howEn": "If this range is appropriate for the species, keep the water stable around 24–26°C (75–79°F) and avoid abrupt temperature changes.",
        "why": "UF/IFAS 以75–79°F作为暖水治疗时的生命周期参考范围；此时白点虫生命周期约3–6天，并不需要把水温强行升到30°C。",
        "whyEn": "UF/IFAS uses 75–79°F as the warm-water treatment context, where the Ich life cycle is about 3–6 days; treatment does not require forcing the tank to 30°C.",
        "imageUrl": "/care-guides-handdrawn/10_ich_white_spot_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "耐盐的淡水鱼可使用4–5 g/L盐度持续7–10天",
        "titleEn": "For salt-tolerant freshwater fish, use 4–5 g/L salinity for 7–10 days",
        "how": "只有确认鱼种和缸内植物能够耐受时，才把氯化钠盐度维持在4–5 g/L，持续7–10天；不能确认耐受性时不要直接使用这一方案。",
        "howEn": "Only if the fish species and aquarium plants can tolerate it, maintain sodium chloride at 4–5 g/L for 7–10 days; do not use this regimen when tolerance is uncertain.",
        "why": "UF/IFAS 资料指出3–5 ppt盐度可抑制游动期幼虫，并可减轻受损体表的渗透调节压力。",
        "whyEn": "UF/IFAS notes that 3–5 ppt salinity is poorly tolerated by free-swimming theronts and can reduce osmoregulatory stress from damaged external tissues.",
        "imageUrl": "/care-guides-handdrawn/10_ich_white_spot_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "隔天清理底部残渣和附着虫囊",
        "titleEn": "Clean bottom debris and attached cysts every other day",
        "how": "每隔一天虹吸底部有机残渣和沉积物；需要补水时使用温度匹配、已除氯的新水，并避免把废水或残渣倒到其他鱼缸附近。",
        "howEn": "Every other day, siphon organic debris and sediment from the bottom. Refill with temperature-matched, dechlorinated water as needed, and keep discarded water and debris away from other aquaria.",
        "why": "白点虫的虫囊会黏附在有机残渣和缸内表面；清理残渣能在游动幼虫释放前减少环境中的虫囊数量。",
        "whyEn": "Ich tomont cysts can adhere to organic debris and tank surfaces; removing debris reduces cysts before infective theronts emerge.",
        "imageUrl": "/care-guides-handdrawn/10_ich_white_spot_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_11",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Disease & Physical Emergencies",
    "title": "鱼鳍裂开、边缘发白腐烂（烂尾烂鳍）",
    "titleEn": "Frayed, Whitish, or Eroded Fin Margins (Fin Damage / Suspected Fin Rot)",
    "condition": "尾鳍或背鳍出现撕裂、缺口、边缘发白或逐渐向内腐蚀，是鳍损伤/烂鳍样表现，但不能仅凭外观确认细菌感染。追咬、尖锐造景、搬运损伤、水质恶化和应激都可能造成或加重鳍损伤；Aeromonas、Pseudomonas 等细菌感染也可出现鳍、尾部出血或组织坏死，需要结合进展速度、其他症状和必要的培养检查判断。",
    "conditionEn": "Ragged, split, whitish, or progressively eroding fin margins are a fin-damage/fin-rot pattern, not proof of bacterial infection. Aggression, sharp decor, handling injury, poor water quality, and other stressors can cause or worsen fin damage; Aeromonas, Pseudomonas, and other bacterial disease can also produce fin or tail hemorrhage and necrosis and may require culture-based confirmation.",
    "avoid": "不要把所有破鳍都当成细菌感染，也不要使用成分、浓度不明确的“黄粉/杀菌水”按颜色估药或在未确认病因前直接进行固定时长药浴。",
    "avoidEn": "Do not assume every damaged fin is bacterial. Do not dose an unidentified 'yellow powder' or antiseptic by water color, and do not start a fixed-duration antimicrobial bath before the cause and treatment product are defined.",
    "imageUrl": "/care-guides-handdrawn/covers/11_fin_rot_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/11_fin_rot_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先确认破鳍是否还在扩大，并排除追咬和机械损伤",
        "titleEn": "First confirm whether the fin damage is progressing and remove trauma or aggression",
        "how": "观察缺口是否持续向鳍根扩大、是否出现红肿或溃疡，同时检查同缸追咬、尖锐造景、卡缝和强水流；先移除明确诱因。若病鱼持续被追咬或伤口快速扩大，可转入水质和水温与原缸接近、稳定曝气的安静隔离缸，避免反复捞取。",
        "howEn": "Check whether the lesion is progressing toward the fin base and whether redness or ulceration is developing. Inspect for aggression, sharp decor, entrapment points, and excessive flow, and remove any demonstrated cause first. If the fish is repeatedly attacked or the lesion is rapidly progressing, move it to a quiet, well-aerated hospital tank with water conditions close to the original tank while minimizing repeated handling.",
        "why": "机械损伤和持续应激既能直接造成破鳍，也会增加机会性细菌感染风险；先阻断可确认的损伤来源，能避免把非感染性问题直接当作烂尾用药。",
        "whyEn": "Mechanical damage and chronic stress can directly injure fins and also predispose fish to opportunistic bacterial disease. Removing a demonstrated cause first prevents noninfectious damage from being treated automatically as bacterial fin rot.",
        "imageUrl": "/care-guides-handdrawn/11_fin_rot_treatment_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "检查水质和有机负荷，针对异常渐进纠正",
        "titleEn": "Check water quality and organic load, then correct demonstrated problems gradually",
        "how": "检查氨、亚硝酸盐、pH、温度、溶氧、过滤和底部残饵/污物；若有异常，先针对异常本身处理。需要换水时使用除氯、温度匹配的新水，并避免一次性大幅改变水温或pH；过滤材料以恢复水流为目标轻柔清理，不要同时把生物过滤彻底洗掉。",
        "howEn": "Check ammonia, nitrite, pH, temperature, dissolved oxygen, filtration, and accumulated waste. Correct identified problems first. If a water change is needed, use dechlorinated, temperature-matched water and avoid abrupt temperature or pH shifts. Clean filter media only enough to restore flow rather than stripping the biological filter.",
        "why": "差水质、有机负荷、缺氧和明显温度变化都会增加机会性细菌病风险；稳定环境是判断伤口是否自行停止恶化、以及后续是否真的需要抗菌治疗的基础。",
        "whyEn": "Poor water quality, organic loading, hypoxia, and marked temperature changes predispose fish to opportunistic bacterial disease. Environmental stabilization is the foundation for judging whether fin damage stops progressing and whether antimicrobial treatment is actually warranted.",
        "imageUrl": "/care-guides-handdrawn/11_fin_rot_treatment_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "继续腐蚀、出血或溃疡时先确认感染再选抗菌方案",
        "titleEn": "If erosion, hemorrhage, or ulceration progresses, confirm infection before choosing antimicrobials",
        "how": "若鳍缘持续向内腐蚀，出现明显红肿、出血、溃疡、拒食、精神下降或同缸多鱼发病，尽快联系水生动物兽医或鱼病实验室；怀疑细菌感染时优先做培养和药敏，并依据病原、鱼种和具体产品标签选择治疗方式。",
        "howEn": "If erosion continues toward the fin base or redness, hemorrhage, ulceration, anorexia, lethargy, or multiple affected fish develop, contact an aquatic veterinarian or fish-disease laboratory. When bacterial disease is suspected, culture and susceptibility testing should guide the antimicrobial choice, route, species suitability, and product-label use.",
        "why": "多种细菌和非感染性损伤可以形成相似鳍部外观；培养和药敏比按“黄粉颜色”或固定药浴时间更能判断是否需要抗菌治疗以及选择什么药。",
        "whyEn": "Different bacteria and noninfectious injuries can create similar fin lesions. Culture and susceptibility testing are more reliable than dosing by powder color or a fixed bath duration for deciding whether antimicrobials are needed and which treatment is appropriate.",
        "imageUrl": "/care-guides-handdrawn/11_fin_rot_treatment_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_12",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Disease & Physical Emergencies",
    "title": "鱼肚子朝天漂浮、沉底翻滚或无法维持浮力（先排查原因）",
    "titleEn": "Belly-Up Floating, Bottom Rolling, or Loss of Buoyancy Control (Triage the Cause First)",
    "condition": "翻肚漂浮、侧翻沉底、无法主动上浮下潜或持续翻滚，都属于严重的异常游姿与浮力体征，但不能仅凭外观直接诊断为“失鳔病”，也不能默认是暴食、便秘或受冷。环境毒性、气体过饱和、鱼鳔或其他内部结构异常、物种特异吞气与摄食问题，以及神经或其他疾病都可能出现类似表现。",
    "conditionEn": "Belly-up floating, rolling on the bottom, inability to ascend or descend normally, and persistent loss of orientation are serious abnormal-swimming and buoyancy signs. Appearance alone does not diagnose a single 'swim bladder disorder' and should not be assumed to result from overfeeding, constipation, or cold water. Environmental toxicity, gas supersaturation, gas-bladder or other internal abnormalities, species-specific aerophagia or feeding problems, and neurologic or other disease can produce similar signs.",
    "avoid": "不要把翻肚或沉底直接等同便秘或失鳔病；不要把固定浅水厘米数、统一28°C、固定72小时停食或豌豆泥当作所有鱼的默认处理。",
    "avoidEn": "Do not equate belly-up floating or bottom rolling with constipation or a single swim-bladder diagnosis; do not use a fixed shallow-water depth, universal 28°C warming, a fixed 72-hour fast, or pea mash as default treatment for every fish.",
    "imageUrl": "/care-guides-handdrawn/covers/12_swim_bladder_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/12_swim_bladder_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先稳定环境并减少挣扎",
        "titleEn": "Stabilize the environment and reduce struggling first",
        "how": "先确认鱼鳃始终浸没、供氧稳定，并减弱会把鱼持续推翻的强水流；只有在原缸存在追咬、强流或无法安全休息时，才转入水质和温度匹配、过滤与供氧稳定的隔离容器。不要套用固定浅水深，也不要为了浮力异常额外统一升温。",
        "howEn": "First keep the gills submerged, maintain stable oxygenation, and reduce strong flow that repeatedly rolls the fish. Move the fish only when aggression, excessive current, or inability to rest safely makes isolation necessary, using a hospital container with matched water quality and temperature plus stable filtration and aeration. Do not impose a fixed shallow-water depth or universally warm the water for a buoyancy problem.",
        "why": "浮力失控的首要目标是避免额外应激和力竭，同时保持稳定的水环境；固定浅水深和统一高温没有跨物种通用边界。",
        "whyEn": "The immediate goal in loss of buoyancy control is to prevent additional stress and exhaustion while keeping the aquatic environment stable. Fixed shallow-water depths and universal warming do not have a cross-species safety boundary.",
        "imageUrl": "/care-guides-handdrawn/12_swim_bladder_care_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "检查水质、气体过饱和与近期变化",
        "titleEn": "Check water quality, gas supersaturation, and recent changes",
        "how": "检测氨、亚硝酸盐、pH、温度并检查过滤、曝气、水泵和进水；记录是单鱼还是多鱼同时异常，以及是否伴随呼吸急促、凸眼、鳍或皮下细小气泡、腹部膨大/消瘦、近期换粮或表面抢食。发现明确环境异常时分步纠正，并把温度保持在该物种正常范围。",
        "howEn": "Check ammonia, nitrite, pH, temperature, filtration, aeration, pumps, and water intake. Record whether one or multiple fish are affected and note rapid breathing, exophthalmia, tiny bubbles in fins or under the skin, abdominal swelling or wasting, recent feed changes, or surface feeding. Correct demonstrated environmental problems gradually and keep temperature within the normal range for the species.",
        "why": "环境毒性和气体过饱和都可能造成异常游动或浮力问题；先找到可测量的异常，比把症状默认解释成便秘并固定停食更可靠。",
        "whyEn": "Environmental toxicity and gas supersaturation can both cause abnormal swimming or buoyancy problems. Identifying measurable abnormalities is more reliable than assuming constipation and imposing a fixed fast.",
        "imageUrl": "/care-guides-handdrawn/12_swim_bladder_care_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "按物种评估摄食线索，持续异常时检查内部结构",
        "titleEn": "Assess feeding clues by species and evaluate internal structures if signs persist",
        "how": "若是部分 fancy goldfish（如 oranda、ryukin），且浮力异常明显与表面进食或吞气相关，可改用适合该鱼种的下沉饲料并观察；其他鱼不要机械套用豌豆“通便”。若仍无法正常上浮下潜、反复翻肚或持续恶化，联系水生动物兽医评估鱼鳔及其他内部结构，必要时用 X 光或超声等影像检查。",
        "howEn": "For some fancy goldfish such as orandas and ryukins, when buoyancy problems are clearly associated with surface feeding or aerophagia, switch to an appropriate sinking diet and observe. Do not mechanically apply peas as a universal 'laxative' for other fish. If the fish still cannot ascend or descend normally, repeatedly rolls belly-up, or continues to deteriorate, contact an aquatic veterinarian to evaluate the gas bladder and other internal structures, using radiography or ultrasonography when indicated.",
        "why": "Merck 只把吞气和下沉饲料作为部分 fancy goldfish 的物种特异线索；持续浮力异常可能涉及鱼鳔或其他内部结构，需要直接检查而不是继续经验性通便。",
        "whyEn": "Merck describes aerophagia and sinking-feed management as species-specific considerations for some fancy goldfish. Persistent buoyancy abnormalities may involve the gas bladder or other internal structures and warrant direct evaluation rather than continued empirical laxative treatment.",
        "imageUrl": "/care-guides-handdrawn/12_swim_bladder_care_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_13",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Disease & Physical Emergencies",
    "title": "鱼鳞片像松果一样炸开、腹部水肿（炸鳞腹水）",
    "titleEn": "Scales Flared Out Like a Pinecone with Abdominal Swelling (Dropsy)",
    "condition": "鳞片像松果一样外立并伴随腹部肿胀，是严重的全身性症状，但不能仅凭外观认定为某一种细菌感染或肾衰竭。Aeromonas 等系统性细菌感染可能出现腹水/松果鳞，也需要结合水质、其他症状以及必要的培养和药敏来判断病因。",
    "conditionEn": "Pineconing scales with abdominal swelling is a serious systemic sign, but appearance alone does not prove a single bacterial infection or kidney failure. Systemic bacterial disease such as Aeromonas infection can cause dropsy/pineconing, and the cause should be narrowed with water-quality review, other clinical signs, and laboratory testing when needed.",
    "avoid": "切勿把炸鳞直接当作某一种细菌感染；切勿自行使用固定剂量泻盐、统一升温方案或经验性广谱药浴。",
    "avoidEn": "Do not treat pineconing as proof of one bacterial disease. Do not default to a fixed Epsom-salt dose, a universal temperature increase, or an empirical broad-spectrum bath without diagnostic support.",
    "imageUrl": "/care-guides-handdrawn/covers/13_dropsy_pinecone_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/13_dropsy_pinecone_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先隔离观察，保持安静和稳定氧合",
        "titleEn": "Isolate for observation and keep conditions calm and well oxygenated",
        "how": "若条件允许，将病鱼转入水温和水质与原缸接近的隔离缸，减少追逐和强水流并保持稳定曝气；转移时不要突然改变温度或pH。",
        "howEn": "If practical, move the fish to a quiet hospital tank with water conditions close to the original tank, gentle flow, and reliable aeration. Avoid abrupt temperature or pH changes during transfer.",
        "why": "隔离能减少可能的传播，也便于连续观察和后续定向处理；额外的温度波动、缺氧和操作应激都可能让病情进一步恶化。",
        "whyEn": "Isolation supports observation and targeted care while reducing possible spread. Temperature swings, hypoxia, and handling stress can predispose fish to worsening systemic disease.",
        "imageUrl": "/care-guides-handdrawn/13_dropsy_pinecone_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "立即检查水质和环境诱因",
        "titleEn": "Check water quality and environmental stressors immediately",
        "how": "优先检查氨、亚硝酸盐、pH、温度、过滤和氧合；发现异常时针对问题本身渐进纠正，水温保持在该物种正常范围内，不设置统一的治疗温度。",
        "howEn": "Check ammonia, nitrite, pH, temperature, filtration, and aeration first. Correct identified problems gradually and keep temperature within the normal range for the species rather than using a universal treatment temperature.",
        "why": "水质恶化、温度剧烈变化、缺氧和其他应激会增加细菌性疾病暴发风险，也可能单独造成严重全身状态恶化。",
        "whyEn": "Poor water quality, marked temperature changes, hypoxia, and other stressors can predispose fish to bacterial disease and can independently worsen systemic illness.",
        "imageUrl": "/care-guides-handdrawn/13_dropsy_pinecone_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "尽快做培养药敏或专业病因确认",
        "titleEn": "Seek culture, susceptibility testing, or professional diagnostic confirmation",
        "how": "若腹胀和炸鳞持续，或同时出现溃疡、出血、凸眼、拒食、活动明显下降，尽快联系水生动物兽医或鱼病实验室并按要求提交样本；病因明确前不要自行启动经验性治疗。",
        "howEn": "If swelling and pineconing persist, especially with ulcers, hemorrhage, exophthalmia, anorexia, or marked lethargy, contact an aquatic veterinarian or fish-disease laboratory and submit samples as directed. Avoid starting empirical treatment before the cause is narrowed.",
        "why": "Aeromonas 等细菌感染确实可造成腹水和松果鳞，但外观无法决定具体病原；培养和药敏能帮助判断是否需要抗菌治疗以及选择更合适的方案。",
        "whyEn": "Aeromonas and other bacterial infections can cause dropsy and pineconing, but appearance cannot identify the pathogen. Culture and susceptibility testing help determine whether antimicrobial treatment is appropriate and which option is most likely to work.",
        "imageUrl": "/care-guides-handdrawn/13_dropsy_pinecone_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_14",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Disease & Physical Emergencies",
    "title": "鱼眼睛蒙上一层白雾甚至向外突出（蒙眼凸眼）",
    "titleEn": "Opaque Whitish Film Covering Fish Eyes (Cloudy Eye / Cataract Disease)",
    "condition": "鱼眼出现白雾、混浊、局部肿胀或向外突出，是眼部异常表现，不等于已经确认细菌性角膜感染。外伤、感染、眼部寄生虫、晶状体混浊以及气体过饱和等都可能造成相似外观，需要先结合单眼/双眼、眼表或眼内位置及其他症状判断。",
    "conditionEn": "Cloudiness, a whitish haze, swelling, or protrusion is an eye abnormality rather than proof of bacterial corneal infection. Trauma, infection, ocular parasites, lens opacity, and gas supersaturation can produce similar appearances, so laterality, lesion location, and accompanying signs should be assessed first.",
    "avoid": "不要反复捞鱼、摩擦或按压眼球；不要仅凭蒙眼/凸眼外观直接涂抗生素眼膏，也不要在未确认病因前把所有眼病都按细菌感染处理。",
    "avoidEn": "Do not repeatedly net, rub, or press the eye. Do not apply antibiotic eye ointment solely because the eye looks cloudy or protruding, and do not assume every eye disorder is bacterial before the cause is narrowed.",
    "imageUrl": "/care-guides-handdrawn/covers/14_cloudy_eye_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/14_cloudy_eye_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先看清是一只眼还是两只眼、眼表还是眼内",
        "titleEn": "First identify whether one or both eyes are affected and where the opacity sits",
        "how": "尽量让鱼留在水中观察：记录单眼还是双眼，白雾是在眼球表面还是更像眼内混浊，并留意擦伤、溃疡、可见寄生物、细小气泡或明显凸眼；避免为了检查反复捞鱼。",
        "howEn": "Observe the fish in the water when possible. Note whether one or both eyes are affected, whether the haze appears superficial or internal, and whether there is trauma, ulceration, a visible parasite, tiny bubbles, or marked protrusion. Avoid repeated handling just to inspect the eye.",
        "why": "眼部混浊和凸眼有多种原因；受累位置、单眼或双眼以及伴随线索会改变后续判断，不能只凭‘发白’直接指定一种药。",
        "whyEn": "Cloudiness and exophthalmia have multiple causes. Laterality, lesion location, and accompanying clues change the differential and should be established before choosing treatment.",
        "imageUrl": "/care-guides-handdrawn/14_cloudy_popeye_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "检查水质、外伤和气泡病线索，先处理明确诱因",
        "titleEn": "Check water quality, trauma, and gas-bubble clues before treating a presumed infection",
        "how": "检查氨、亚硝酸盐、pH、温度、过滤和氧合，并查看缸内尖锐造景、追咬或撞击风险；若眼睛、鳍或鳃可见细小气泡，同时检查水泵、管路和进水是否可能造成气体过饱和。发现明确异常时先针对诱因渐进纠正。",
        "howEn": "Check ammonia, nitrite, pH, temperature, filtration, and aeration, and inspect the tank for sharp decor, aggression, or collision risk. If tiny bubbles are visible in the eyes, fins, or gills, investigate pumps, plumbing, and incoming water for gas supersaturation. Correct identified environmental causes gradually.",
        "why": "环境刺激、机械损伤和气体过饱和都可能造成眼部异常；先去除可确认的诱因能避免把非细菌性问题错误地当作感染用药。",
        "whyEn": "Environmental irritation, mechanical injury, and gas supersaturation can all produce ocular abnormalities. Correcting a demonstrated cause first helps avoid unnecessary antimicrobial treatment.",
        "imageUrl": "/care-guides-handdrawn/14_cloudy_popeye_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "持续、双眼或恶化时做专业检查再决定是否抗菌",
        "titleEn": "Escalate persistent, bilateral, or worsening eye disease before choosing antimicrobials",
        "how": "若混浊持续不退，出现双眼受累、明显凸眼、出血、溃疡、视物困难或全身状态下降，尽快联系水生动物兽医或鱼病实验室；怀疑感染时优先做培养和药敏，再决定是否需要抗菌治疗。",
        "howEn": "If cloudiness persists or becomes bilateral, markedly protruding, hemorrhagic, ulcerated, vision-impairing, or accompanied by systemic decline, contact an aquatic veterinarian or fish-disease laboratory. When infection is suspected, culture and susceptibility testing should guide whether antimicrobial treatment is needed.",
        "why": "抗菌药并不适用于所有蒙眼或凸眼，且具体药物应由病原和敏感性支持；晶状体混浊、寄生虫或气泡病等原因也不会因为经验性抗菌处理而被纠正。",
        "whyEn": "Antimicrobials are not appropriate for every cloudy or protruding eye, and drug choice should be supported by the pathogen and susceptibility profile. Lens opacity, parasites, and gas-bubble disease require different management.",
        "imageUrl": "/care-guides-handdrawn/14_cloudy_popeye_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_15",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Disease & Physical Emergencies",
    "title": "鱼频繁擦身、蹭石或突然甩身（先排查刺激与体外寄生虫）",
    "titleEn": "Frequent Flashing, Rubbing, or Sudden Body Flicking (Triage Irritation and External Parasites)",
    "condition": "鱼反复用身体或鳃盖蹭石、蹭底、突然甩身（flashing）说明皮肤或鳃受到刺激，但不能只凭这个动作确诊锚头鳋、指环虫或其他体外寄生虫。氨/亚硝酸盐、pH或温度异常、其他环境刺激，以及白点、单殖吸虫等寄生虫或其他皮肤/鳃疾病都可能出现类似表现；需要结合单鱼还是群发、呼吸、体表和实际水质继续判断。",
    "conditionEn": "Repeated flashing, rubbing the body or opercula on objects, or sudden body flicking indicates skin or gill irritation, but the behavior alone does not diagnose anchor worms, flukes, or another external parasite. Ammonia or nitrite, pH or temperature problems, other environmental irritation, ich, monogeneans, and other skin or gill disease can produce similar signs; triage should consider whether one or multiple fish are affected, respiration, external findings, and measured water conditions.",
    "avoid": "不要仅凭擦身就确诊寄生虫，也不要自行用镊子拔除不明体表附着物；不要在未确认病原和产品适用范围前全缸下杀虫药，虾螺等无脊椎动物是否兼容必须看具体产品标签。",
    "avoidEn": "Do not diagnose parasites from flashing alone or pull unidentified attached material from the fish with tweezers; do not dose a whole-tank antiparasitic before the cause and product scope are confirmed, and check the specific product label for invertebrate compatibility.",
    "imageUrl": "/care-guides-handdrawn/covers/15_flukes_scratch_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/15_flukes_scratch_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先测水质并记录擦身模式与伴随体征",
        "titleEn": "Check water quality and record the flashing pattern and accompanying signs",
        "how": "先测氨、亚硝酸盐、pH和温度，确认过滤与供氧正常；记录是单鱼偶发还是同缸多鱼反复擦身，重点观察呼吸是否加快、是否擦鳃、黏液是否增多，以及有没有白点、红斑、溃损或清晰可见的附着物。拍照记录可疑附着物，不要自行用镊子拔除。",
        "howEn": "Measure ammonia, nitrite, pH, and temperature first and confirm filtration and oxygenation. Record whether flashing is occasional in one fish or repeated across multiple tankmates, and look for rapid breathing, gill rubbing, excess mucus, white spots, redness, lesions, or clearly attached material. Photograph suspicious attachments rather than pulling them off yourself.",
        "why": "擦身是皮肤或鳃刺激的行为信号，不是病原名称；先排除水质刺激并记录伴随体征，可以减少把环境问题或不同皮肤/鳃疾病误当成同一种寄生虫。",
        "whyEn": "Flashing is a behavioral sign of skin or gill irritation, not a pathogen name. Checking environmental irritation and documenting accompanying findings helps avoid treating different skin, gill, or water-quality problems as the same parasite.",
        "imageUrl": "/care-guides-handdrawn/15_fluke_parasite_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "持续擦身时做皮肤或鳃湿片确认",
        "titleEn": "Use skin or gill wet mounts when flashing persists",
        "how": "如果水质已处于该物种正常范围，但鱼仍反复擦身、擦鳃、黏液增多或呼吸异常，联系水生动物兽医或鱼病实验室，用新鲜皮肤/鳃湿片或显微检查确认是否存在单殖吸虫等外寄生虫；肉眼看到较大的附着物时，也先确认其类型再处理。",
        "howEn": "If water conditions are within the species' normal range but repeated flashing, gill rubbing, excess mucus, or respiratory changes persist, contact an aquatic veterinarian or fish-health laboratory for fresh skin or gill wet mounts or microscopy to confirm monogeneans or other external parasites. Even a large visible attachment should be identified before treatment.",
        "why": "UF/IFAS 的单殖吸虫资料要求通过皮肤或鳃湿片确认，而且不同寄生虫的生物学与处理方式并不相同；擦身本身不足以选择药物。",
        "whyEn": "UF/IFAS guidance uses skin or gill wet mounts to confirm monogeneans, and parasite biology and treatment differ among organisms. Flashing alone is not enough to select a medication.",
        "imageUrl": "/care-guides-handdrawn/15_fluke_parasite_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "确认原因后按病原与产品标签处理并复查",
        "titleEn": "Treat only the confirmed cause and follow the product-specific label and recheck plan",
        "how": "只有检查支持具体寄生虫或其他病因后，才选择适用于该鱼种和目标病原的处理方案，并严格遵循该产品或专业方案对剂量、疗程、换水、过滤材料和无脊椎动物兼容性的说明；不要把固定48小时、换水1/3或统一放活性炭当成所有处理的收尾步骤。",
        "howEn": "Only after diagnostics support a specific parasite or other cause should treatment be selected for the actual fish species and target organism. Follow the specific product or professional protocol for dose, duration, water changes, filter media, and invertebrate compatibility; do not use a universal 48-hour, one-third water-change, or activated-carbon cleanup schedule for every treatment.",
        "why": "水产药物和化学处理具有具体物种、适应证和产品标签边界；后续换水和是否使用活性炭也取决于实际处理方案，而不能从“擦身”直接推导。",
        "whyEn": "Aquatic drugs and chemical treatments have species-, indication-, and product-specific boundaries. Follow-up water changes and activated-carbon use likewise depend on the actual treatment rather than being inferred from flashing alone.",
        "imageUrl": "/care-guides-handdrawn/15_fluke_parasite_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_16",
    "category": "繁殖、争斗与日常维护",
    "categoryEn": "Breeding, Conflicts & Maintenance",
    "title": "母鱼怀孕临产与鱼苗抢救",
    "titleEn": "Pregnant Mother Fish Giving Birth and Newborn Fry Rescue",
    "condition": "孔雀鱼、玛丽鱼、剑尾鱼等胎生鱼母鱼腹部增大、胎斑加深或较常躲藏，可能与怀卵有关，但不能只凭腹型、胎斑或躲角落判断一定马上生产。若同时呼吸明显急促、失衡或无力，应先检查同缸追咬、供氧和水质，而非直接认定为正常临产。",
    "conditionEn": "A fuller abdomen, darker gravid spot, or hiding in livebearing species such as guppies, mollies and swordtails may indicate pregnancy, but appearance or hiding alone cannot confirm imminent birth. Marked rapid breathing, weakness or imbalance warrants checking chasing, oxygen and water quality instead of attributing distress to labor.",
    "avoid": "不要因为肚子变大就立即把母鱼捞入狭小繁殖盒，避免反复捞鱼或长期限制母鱼活动；保护鱼苗时应先检查水质、躲藏和空间，不要把鱼苗放进未经稳定循环或供氧不足的育苗容器",
    "avoidEn": "Do not automatically net every gravid female into a cramped breeder box or repeatedly chase and confine her, and never treat fry separation as an excuse to ignore water quality, gentle filtration, space or species-specific needs.",
    "imageUrl": "/care-guides-handdrawn/covers/16_guppy_birth_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/16_guppy_birth_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先观察母鱼状态，确认水质与追咬情况",
        "titleEn": "Check the Female’s Condition, Tankmates, and Water",
        "how": "记录鱼种、腹型和胎斑的变化、呼吸、游姿、食欲及是否被持续追咬，确认水温、过滤与供氧正常；若母鱼明显浮头、失衡或无力，检查氨和亚硝酸盐，有持续异常时咨询水生动物兽医。不要仅凭肚子变方就把她捞进狭小的繁殖盒。",
        "howEn": "Record species, changes in belly shape or gravid spot, breathing, swimming, appetite and chasing by tankmates. Check temperature, filtration and aeration; if breathing or balance is abnormal, test ammonia and nitrite and seek an aquatic veterinarian for persistent distress. Do not net a female into a cramped breeding trap based on a boxy belly alone.",
        "why": "胎斑与腹部变化不是精确的分娩倒计时，追咬或水质异常也可能导致躲藏、呼吸急促；强制转移会增加母鱼压力。",
        "whyEn": "Belly and gravid-spot changes are not a precise countdown to birth. Hiding or heavy breathing may also reflect harassment or water problems, and forced transfer can stress a gravid female.",
        "imageUrl": "/care-guides-handdrawn/16_pregnant_fish_care_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "优先布置鱼苗躲藏区，减少母鱼应激",
        "titleEn": "Provide Fry Hiding Cover While Minimizing Female Stress",
        "how": "检查主缸是否有适合现有鱼种的茂密水草、浮草根系或安全躲藏结构，让新生幼鱼可避开成年鱼，并避免强光、频繁敲缸和追捞母鱼。若考虑独立生产缸，只使用已经稳定循环、温度水质相容、空间和供氧充足的方案，不把小型挂盒视为每条母鱼的必备步骤。",
        "howEn": "Provide species-appropriate dense live plants, floating roots or safe fine hiding structures so newborn fry can escape adult fish. Reduce harsh disturbance and avoid chasing the mother. If a separate birthing aquarium is warranted, use an established cycled, temperature-compatible, adequately spacious and aerated setup, rather than treating a tiny hanging trap as mandatory.",
        "why": "植物和细密躲藏处可在不强迫母鱼进入狭小盒子的情况下提高幼鱼存活机会；已有循环的育苗空间可降低新缸水质问题。",
        "whyEn": "Plant cover lets fry evade predation without confining a gravid female. A properly established nursery avoids the water-quality risks of a newly set-up, uncycled container.",
        "imageUrl": "/care-guides-handdrawn/16_pregnant_fish_care_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "看到鱼苗后按风险决定是否单独育苗",
        "titleEn": "Once Fry Appear, Assess Predation Risk and Nursery Options",
        "how": "发现能自由游动的鱼苗后，观察是否被成年鱼追食及是否有足够躲藏区。若需要提高幼鱼存活率，可温和地把鱼苗转入水质匹配、供氧和轻柔过滤到位的成熟育苗缸，或使用适合幼鱼而非强制关母鱼的育苗网盒；留意进食、残饵与氨、亚硝酸盐，别让幼鱼被过滤进水口吸入。若追咬母鱼或呼吸异常持续，及时寻求专业建议。",
        "howEn": "After free-swimming fry appear, observe whether adults are eating them and whether shelter is sufficient. If extra protection is needed, gently move fry to an established water-compatible, well-aerated nursery with gentle fry-safe filtration, or use a suitable fry nursery mesh rather than automatically boxing the mother. Watch feeding, leftovers, ammonia and nitrite, and protect fry from filter intakes. Seek qualified advice if maternal distress or harassment persists.",
        "why": "成年胎生鱼可能捕食幼鱼，独立育苗或茂密躲藏区都可以作为条件适用的策略；选择取决于鱼缸密度、空间和育苗环境，不是每次都必须捞出母鱼。",
        "whyEn": "Adult livebearers may prey on fry. Dense cover or a properly maintained nursery are conditional options depending on predation, stocking and available space—not a reason to net the mother by default.",
        "imageUrl": "/care-guides-handdrawn/16_pregnant_fish_care_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_17",
    "category": "繁殖、争斗与日常维护",
    "categoryEn": "Breeding, Conflicts & Maintenance",
    "title": "刚出生的小鱼苗开口喂食（育苗保活）",
    "titleEn": "Feeding Newly Hatched Fish Fry (First Food & Survival Care)",
    "condition": "鱼苗需要开口饵的时间取决于鱼种与发育状态：孔雀鱼等胎生鱼出生后通常能游动觅食，部分卵生鱼刚孵化时仍靠卵黄囊供能，尚未进入主动摄食阶段。先确认鱼种、卵黄囊是否吸收、是否平游和嘴巴大小，观察水质、过滤水流与鱼苗存活情况；不能把出生第二天当作全部鱼种的固定开口时刻。",
    "conditionEn": "First-feeding timing depends on the species and developmental stage. Livebearer fry such as guppies are generally free-swimming at birth, whereas newly hatched egg-layer larvae may still rely on a yolk sac before they can seek food. Identify the species, check yolk-sac absorption, free swimming, mouth size and nursery conditions; do not use day two after birth or hatching as a universal feeding rule.",
    "avoid": "不要把熟蛋黄水当作所有鱼苗必用的开口饲料；也不要未经确认鱼苗能吞食就投入大颗粒成鱼饲料或过量饵料，以免残饵污染育苗水体。",
    "avoidEn": "Do not use boiled egg-yolk slurry as a universal first food for every fry species or offer particles too large for their mouths; avoid excess feeding that fouls nursery water.",
    "imageUrl": "/care-guides-handdrawn/covers/17_fry_feeding_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/17_fry_feeding_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "确认鱼苗能平游，再选择适口的开口饵",
        "titleEn": "Confirm Free Swimming and Choose a Species-Appropriate First Food",
        "how": "先识别鱼种并观察是否已平游、卵黄囊是否吸收、鱼苗能否主动追食。极细小的卵生鱼苗可根据鱼种资料准备合适的洄水等微型活饵或专用微粒饲料；体型较大的胎生鱼苗可考虑细碎适口饲料或适龄丰年虾无节幼体。不要统一煮蛋黄调水投喂，也不要在尚未开始主动摄食时强行喂食。",
        "howEn": "Identify the species and observe whether larvae are free-swimming, the yolk sac has been absorbed, and they can seek food. Tiny egg-layer fry may need infusoria or appropriately sized fry powder; larger livebearer fry may manage finely crushed food or newly hatched baby brine shrimp when the mouth size allows. Do not default to boiled egg-yolk slurry or force feeding before the fish can feed independently.",
        "why": "鱼苗开口时间、吞食能力和饵料粒径都随鱼种与发育阶段不同而变化；蛋黄水容易增加有机物负荷，不能直接当作通用高营养开口配方。",
        "whyEn": "First-feeding readiness and suitable particle size vary by species and stage. Egg-yolk slurry may increase organic waste and is not a validated universal starter feed.",
        "imageUrl": "/care-guides-handdrawn/17_fry_feeding_care_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "用干净滴管少量投喂已确认适口的微型饵料",
        "titleEn": "Use a Clean Pipette to Offer Small Amounts of Suitable Microfood",
        "how": "确认鱼苗已能主动摄食、饵料粒径适宜后，可用洁净滴管将微量洄水或其他适用液体微型饵料缓慢送至鱼苗活动水层附近，不要用滴管对准鱼嘴强行注入；若用细碎饲料则按产品说明少量分次投喂。观察是否真正摄食，并避免一次性投加大量悬浮物。",
        "howEn": "Once the fry are actively feeding and the food is small enough, a clean pipette may deliver a tiny amount of suitable infusoria or other appropriate suspended microfood near their swimming area, without squirting it directly into their mouths. Offer other small prepared fry foods according to their instructions, monitor actual feeding and avoid clouds of excess particles.",
        "why": "温和少量投喂有助于鱼苗接触适口食物，也能减少残饵；不能仅凭腹部颜色认定已经吃饱，更不能套用固定滴数。",
        "whyEn": "Gentle small portions let fry encounter appropriately sized food while limiting waste. Belly color alone does not prove adequate feeding, and a fixed droplet count does not fit every nursery.",
        "imageUrl": "/care-guides-handdrawn/17_fry_feeding_care_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "保护鱼苗，轻柔清理残饵并复测水质",
        "titleEn": "Protect Fry While Removing Uneaten Food and Rechecking Water",
        "how": "每次投喂后观察是否有剩余食物及水质变化，按实际残饵情况使用细软吸管或滴管轻轻清除，先确认吸水口不会吸走鱼苗，避免猛烈搅动或不必要的大量换水；确保适宜的温和过滤和供氧，出现异常时检测氨、亚硝酸盐并检查水温。无需一律等待两小时才清理。",
        "howEn": "After feeding, look for leftovers and changes in water clarity. When needed, remove waste gently with fine airline tubing or a pipette while shielding fry from suction and avoiding violent water movement. Maintain gentle fry-safe filtration and aeration; check ammonia, nitrite and temperature when conditions or fry behavior change. Do not impose a universal two-hour cleanup delay.",
        "why": "幼鱼更容易受到残饵污染、水质波动和强吸水口影响；清理应根据残饵与实际水质，而不是固定延时或一次抽走大量水。",
        "whyEn": "Fry are vulnerable to waste accumulation, unstable water chemistry and strong suction. Gentle context-based cleaning protects them better than a fixed post-feeding interval.",
        "imageUrl": "/care-guides-handdrawn/17_fry_feeding_care_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_18",
    "category": "繁殖、争斗与日常维护",
    "categoryEn": "Breeding, Conflicts & Maintenance",
    "title": "两只鱼疯狂打架追咬、咬烂鱼鳞（领地争斗）",
    "titleEn": "Aggressive Fish Fighting and Biting (Territorial Disputes & Fin Damage)",
    "condition": "鱼持续追咬同缸鱼，受攻击的鱼可能出现鳍撕裂、鳞片损伤、躲藏或拒食。持续追逐需要干预，但不能只凭追咬断言是领地争斗；需检查鱼种、体型差异、空间和近期入缸变化。",
    "conditionEn": "Persistent chasing and biting between tankmates can cause torn fins, scale injuries and hiding. Stop ongoing attacks promptly, but check species compatibility, size, space and recent additions instead of assuming all conflict is territorial.",
    "avoid": "不要放任持续追咬；不要未经混养评估就把伤鱼放回攻击者身边，也不要以狭小隔离盒长期代替合适水体，或指望重排造景必然解决鱼种不相容。",
    "avoidEn": "Do not ignore persistent biting, return injured fish without checking compatibility, use a tiny nursery box as a permanent home, or assume moving decorations resolves incompatible species.",
    "imageUrl": "/care-guides-handdrawn/18_fish_fighting_isolation.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/18_fish_fighting_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先安全隔开打架的鱼并检查伤情",
        "titleEn": "Separate the fighting fish and check injuries",
        "how": "立即制止持续追咬，可按鱼种和空间条件使用安全固定的隔板分区，或将伤鱼温和转入已循环、温度水质适合并有供氧的独立隔离缸。检查鳍、鳞片、呼吸与游姿，伤势明显或持续异常应咨询水生动物兽医。小型漂浮盒仅在空间和水流适宜时短时过渡，不是永久住所。",
        "howEn": "Stop ongoing attacks using a safely secured divider when suitable, or move injured fish gently to a cycled, species-appropriate separate tank with compatible water and aeration. Check fin and scale injuries, breathing and swimming; seek aquatic-veterinary advice for serious or persistent distress. A floating box is only a short-term option with adequate space and circulation, never a permanent home.",
        "why": "安全分隔先阻止继续受伤，合适水质、供氧和空间比一律把所有伤鱼塞进小盒更有利于后续观察。",
        "whyEn": "Safe separation stops further injury while suitable water, oxygenation and space support recovery; one small box is not appropriate for every species.",
        "imageUrl": "/care-guides-handdrawn/18_fish_fighting_isolation_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "核对鱼种混养关系及攻击原因",
        "titleEn": "Check species compatibility and the cause of aggression",
        "how": "核对双方鱼种、成体体型、领地性、群游与性别需求，再检查鱼缸空间、躲避处和新鱼入缸变化。用混养系统独立判断是否适合同缸；若鱼种或空间不相容，维持分隔，安排长期分缸或妥善安置，不直接放回试运气。",
        "howEn": "Check both species, adult sizes, territorial and social needs, tank space, shelters and recent introductions. Assess compatibility independently; if species or space are incompatible, maintain separation and arrange appropriate long-term housing or rehoming instead of trying the same mix again.",
        "why": "环境与领地布局能影响部分鱼的攻击行为，却不能保证消除鱼种不相容。先确定冲突原因再决定是否可以调整环境。",
        "whyEn": "Territory and layout can affect aggression in some species, but moving decorations cannot reliably resolve incompatible species or inadequate space.",
        "imageUrl": "/care-guides-handdrawn/18_fish_fighting_isolation_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "确认可混养后再补充视线遮挡与躲避处",
        "titleEn": "Use safe visual barriers only if coexistence is appropriate",
        "how": "仅在鱼种可混养且空间允许时，增加适合鱼体型的平滑陶洞、沉木或水草作为视线遮挡，可适度调整部分造景，不大幅翻缸。保持隔离并观察，确认条件合适才考虑重新接触；若追咬仍然持续，应继续分开，不靠躲避处硬凑混养。",
        "howEn": "Only where tankmates and space are compatible, add fish-safe smooth caves, plants or driftwood as sight barriers; adjust some decor if helpful, not every item. Keep fish separated while monitoring. Reintroduce only after compatibility checks; if chasing persists or recurs, maintain separation.",
        "why": "视线遮挡可能降低部分可混养鱼的相互追逐，但过少躲避处也可能加剧竞争，不能替代必要的分缸。",
        "whyEn": "Suitable shelters can reduce visual contact in compatible groups; scarce hides may increase competition and cannot replace permanent separation where needed.",
        "imageUrl": "/care-guides-handdrawn/18_fish_fighting_isolation_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_19",
    "category": "繁殖、争斗与日常维护",
    "categoryEn": "Breeding, Conflicts & Maintenance",
    "title": "清洗过滤器滤材（保护生物过滤）",
    "titleEn": "Cleaning Filter Media While Preserving Biological Filtration",
    "condition": "过滤器水流明显减弱或滤材积累污物时，先确认是否需要清洁，以及滤棉承担机械过滤还是生物过滤。生化滤材宜在取出的缸水或适当除氯水中轻轻漂洗；未经除氯的自来水强冲、过度清洗或一次更换大量滤材可能损伤有益菌、影响水质稳定，但不能仅凭短时间冲洗就断定菌群全部死亡或鱼缸必然崩溃。",
    "conditionEn": "When filter flow weakens or media accumulates debris, first check whether cleaning is needed and whether the media supports mechanical or biological filtration. Gently rinse biological media in removed aquarium water or suitable dechlorinated water. Vigorous rinsing in untreated tap water, over-cleaning, or replacing much of the biological media at once can harm beneficial bacteria and destabilize water quality; a brief rinse alone does not establish that all bacteria have died or that the aquarium will inevitably crash.",
    "avoid": "不要用未经除氯、可能含氯或氯胺的自来水强冲承担生物过滤的陶瓷环、海绵或其他滤材，纯机械预滤棉应按厂家说明另行区分清洗方式；不要用洗洁精、肥皂或其他清洁剂清洗会与鱼缸水接触的滤材。",
    "avoidEn": "Avoid untreated tap water with chlorine or chloramine on biologically active ceramic or sponge media; distinguish mechanical-only prefilters according to the manufacturer's guidance. Do not use dishwashing detergent, soap, or other cleaners on aquarium-contact filter media.",
    "imageUrl": "/care-guides-handdrawn/19_filter_cleaning_proper.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/19_filter_cleaning_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "拔掉电源，盛一盆鱼缸老水备用",
        "titleEn": "Unplug power and draw a bucket of old aquarium tank water",
        "how": "拔掉过滤器插头，从鱼缸里抽出一小塑料盆原缸旧水放置在身旁。",
        "howEn": "Disconnect filter power and siphon a plastic basin of old tank water into a bucket placed beside you.",
        "why": "生化滤材承载参与硝化的有益菌，优先用原缸水或合适的除氯、温度相近的水轻轻清洁，可减少未经除氯水和过度冲洗带来的扰动。",
        "whyEn": "Biological media supports nitrifying bacteria. Gentle rinsing in removed tank water or suitable dechlorinated water at a similar temperature helps reduce disruption from untreated tap water or over-cleaning.",
        "imageUrl": "/care-guides-handdrawn/19_filter_cleaning_proper_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "先确认滤棉用途，再选择清洗方法",
        "titleEn": "Check whether filter floss also supports biological filtration before cleaning",
        "how": "取出最表层滤棉，不能只凭颜色或位置认定它只做机械过滤。若兼任生物过滤，放进原缸旧水中轻轻漂洗，避免一次性全部更换；只有确认是独立、纯机械预滤棉且不承担主要生物过滤时，才可按说明用自来水清理，磨损或无法清洁时再更换。",
        "howEn": "Remove the top floss pad; color or position alone does not mean it is mechanical-only. If it also supports biological filtration, gently rinse it in removed tank water and avoid replacing all such media at once. Only rinse a separate, mechanical-only prefilter under tap water if it has no primary biological role and its instructions allow this; replace it when worn or no longer cleanable.",
        "why": "部分滤棉也承担生物过滤，未经处理的自来水强洗或一次换光可能损失有益菌；只有独立纯机械滤棉适用单独冲洗或按需更换。",
        "whyEn": "Some floss or cartridges also host beneficial bacteria. Aggressive cleaning in untreated tap water or replacing all such media at once can disrupt biological filtration; separate mechanical-only floss can be cleaned or replaced as needed.",
        "imageUrl": "/care-guides-handdrawn/19_filter_cleaning_proper_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "确认滤材用途后温和漂洗生物陶瓷环",        "titleEn": "Gently rinse biological ceramic media according to its role",        "how": "在已断开过滤设备电源并确认型号维护要求后，将承担生物过滤的陶瓷环或生化球放入取出的原缸水或合适的除氯水中轻轻漂洗，去除明显污物即可。不要以固定晃荡次数作为标准，也不要一次性强洗或替换全部生物滤材；按设备说明复位并确认安全后再恢复运行。",        "howEn": "After disconnecting filter power and checking the model's maintenance instructions, gently rinse biological ceramic rings or bio-balls in removed aquarium water or suitable dechlorinated water, removing only obvious debris. Do not use a fixed number of shakes or aggressively wash or replace all biological media at once. Reassemble according to the device instructions and restore operation only when safe.",        "why": "生物滤材的重点是保留参与处理氨和亚硝酸盐的微生物；避免含氯或氯胺的未处理自来水与过度清洗。清洁方式应按滤材的生物或机械功能判断，而不是按“陶瓷环晃荡两下”的固定动作。",        "whyEn": "Biological media supports microbes that process ammonia and nitrite. Avoid untreated chlorine or chloramine exposure and over-cleaning. Rinsing depends on the medium's biological or mechanical role, not a fixed two-shake recipe.",        "imageUrl": "/care-guides-handdrawn/19_filter_cleaning_proper_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_20",
    "category": "繁殖、争斗与日常维护",
    "categoryEn": "Breeding, Conflicts & Maintenance",
    "title": "出差或长假外出数天不在家（长假托养准备）",
    "titleEn": "Preparing Tank for Long Holidays and Vacations (Safe Care While Away)",
    "condition": "假期离家数天，需确认供电、过滤、供氧、水温和适宜投喂；外出多久、鱼种与照料人可用性决定具体安排。",
    "conditionEn": "A trip requires reliable power, filtration, aeration, temperature and appropriate feeding; duration, species and caretaker availability determine the plan.",
    "avoid": "不要临行前突然大清洗或一律换水三分之一、清洗生化滤材；不要多喂补偿，也不要默认所有鱼能断食7–10天，更不要直接使用没测试的喂食器或固定每天5小时灯光。",
    "avoidEn": "Avoid sudden deep cleaning, a universal one-third water change or disturbing biofilter media. Do not overfeed, assume all species can fast for seven to ten days, use an untested feeder or set a universal five-hour light period.",
    "imageUrl": "/care-guides-handdrawn/covers/20_holiday_care_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/20_holiday_care_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "提前按水质安排正常维护并检查设备",
        "titleEn": "Check water quality and equipment before departure",
        "how": "提前检查鱼只状态、水温、过滤、供氧和水位；有条件时检测氨与亚硝酸盐。若平时维护计划需要换水或吸除残饵，使用处理过且温度适宜的新水做惯常维护，并预留观察时间。不要临行前大翻缸、强制换三分之一水或大洗生化滤材。",
        "howEn": "Before leaving, check fish, water temperature, filtration, aeration and water level; test ammonia and nitrite if possible. Perform only due, routine partial water maintenance with appropriately conditioned and temperature-matched water and allow time to observe results. Avoid sudden deep cleaning, a mandatory one-third change or disturbing biofilter media.",
        "why": "尽量维持稳定水质并及时发现设备异常，而不是突然用固定比例的大清洗冒险。",
        "whyEn": "Stable routine maintenance and observing equipment changes are safer than an unplanned fixed-volume deep clean.",
        "imageUrl": "/care-guides-handdrawn/20_holiday_vacation_care_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "按鱼种和离家时长安排投喂及照料",
        "titleEn": "Arrange feeding and a reliable caregiver for your fish",
        "how": "安排可靠照料人按实际需要检查鱼只与设备，预先分装适量饲料，不补喂错过的份量。自动喂食器要提前试运行并核对落料量；不建议使用缓释投食块。部分健康成鱼可能短期耐饿，但鱼苗、患病或消瘦鱼及特殊食性鱼不能套用断食；不要默认7–10天无人巡查安全。",
        "howEn": "Arrange a reliable caregiver to check fish and equipment as needed, with food pre-portioned and no doubled-up missed meals. Test an automatic feeder before travel and verify portions; avoid dissolving holiday blocks. Some healthy adults tolerate short feeding gaps, but fry, ill or thin fish and special diets need tailored care; never assume seven to ten unattended days is safe for all.",
        "why": "饲养对象、健康状态与外出时长共同决定喂食安排；可靠巡查比盲目多喂或长时间没人照看更可控。",
        "whyEn": "Species, age, health and trip length determine feeding needs, while reliable checks help detect failures.",
        "imageUrl": "/care-guides-handdrawn/20_holiday_vacation_care_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "验证照明定时、设备巡查与应急联络",
        "titleEn": "Test the light schedule and emergency contact plan",
        "how": "提前测试照明定时器，保持鱼缸已经适用的昼夜光照安排，不统一改成5小时。检查加热、过滤、供氧的供电与水位；向照料人留下投喂表、设备巡查要点、停电时的紧急联系方式。",
        "howEn": "Test the lighting timer and maintain the tank’s established appropriate day/night schedule rather than imposing five hours. Confirm power, heater, filtration, aeration and water level. Leave the caregiver feeding portions, equipment checks and emergency contact instructions for failures.",
        "why": "光周期按鱼缸实际情况保持稳定，照料人和故障应急计划才能及时发现并处理供氧、过滤或供电中断。",
        "whyEn": "A stable lighting routine plus equipment monitoring and an emergency plan reduce unnoticed outage risks.",
        "imageUrl": "/care-guides-handdrawn/20_holiday_vacation_care_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_21",
    "category": "日常维护与基础运维",
    "categoryEn": "Routine Maintenance",
    "title": "鱼缸日常科学换水（每周例行吸污换水）",
    "titleEn": "Routine Aquarium Water Change (Weekly Siphon & Safe Refill)",
    "condition": "日常换水的频率和比例应结合鱼种、密度、硝酸盐、氨与亚硝酸盐检测、蒸发及水源条件调整。自来水可能含游离氯或较稳定的氯胺；仅敞口晾水或短时打氧不能可靠处理氯胺。补水前需要使用能够同时处理游离氯和氯胺的水质调理剂，确认温度和其他水质条件适宜。出现严重水质异常时，应采用对应的应急处理而不是机械照搬日常比例。",
    "conditionEn": "Routine water-change frequency and volume depend on species, stocking, nitrate, ammonia and nitrite tests, evaporation, and source-water conditions. Municipal water may contain free chlorine or more persistent chloramine: simply standing or briefly aerating water does not reliably neutralize chloramine. Treat replacement water with a conditioner suitable for both chlorine and chloramine and match temperature and relevant chemistry. Severe water-quality emergencies require their own response, not a routine fixed fraction.",
    "avoid": "不要直接往鱼缸加入未经处理的自来水；不能用静置或曝气代替氯胺处理，也不要用固定四分之一换水量替代检测。日常换水避免一次性全换或过度扰动，但发生氨中毒等紧急情况时应根据实测数据采用相应方案。",
    "avoidEn": "Never add untreated tap water or assume 24 hours of standing removes chloramine. Do not replace testing with a universal one-quarter change. Avoid excessive disturbance or complete changes in routine maintenance; respond to measured emergencies such as ammonia toxicity using a separate appropriate protocol.",
    "imageUrl": "/care-guides-handdrawn/21_routine_water_change.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/21_routine_water_change_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "按水源处理新水，确认氯与氯胺已去除",
        "titleEn": "Condition Replacement Water for Chlorine and Chloramine",
        "how": "先确认自来水是否使用氯或氯胺消毒，按实际水量和产品说明使用能够处理氯及氯胺的水质调理剂。条件允许时检测游离氯和总氯，确认处理后无可检出残留；同时核对水温、pH 与缸内鱼种的适应范围。不要用静置或打氧时长代替除氯处理。",
        "howEn": "Check whether your tap water contains chlorine or chloramine. Dose a water conditioner suitable for both chlorine and chloramine according to the actual volume and product label. Where possible, test free and total chlorine to confirm none remains detectable; also check temperature, pH, and species needs. Do not substitute hours of standing or aeration for proper conditioning.",
        "why": "氯和氯胺会刺激和损伤鱼鳃，也可能伤及生物过滤菌群；氯胺较稳定，不会像游离氯那样可靠地靠短时间敞口挥发。使用合适产品并核对结果，比凭经验晾水更安全。",
        "whyEn": "Chlorine and chloramine can harm fish gills and biofiltration. Chloramine is relatively stable and cannot be removed reliably by short periods of standing. Appropriate conditioner and confirmation are safer than relying on evaporation.",
        "imageUrl": "/care-guides-handdrawn/21_routine_water_change_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "轻柔吸走残饵污物，按水质决定换水量",
        "titleEn": "Siphon Debris Gently and Choose Change Volume from Conditions",
        "how": "观察缸内鱼只，记录硝酸盐、氨、亚硝酸盐等检测结果，结合鱼种、密度和既往换水习惯决定本次更换量。用洗砂器轻柔吸走表层残饵和可见污物，避免深翻全部底床或扰动生物过滤材料；不要不分缸况固定换掉四分之一。",
        "howEn": "Check fish behavior and recent nitrate, ammonia, and nitrite readings. Choose a suitable partial change based on species, stocking, and the tank's history. Gently siphon visible food and debris from the substrate surface without disturbing the whole bed or biological media; do not impose exactly one-quarter on every tank.",
        "why": "合适的例行换水可移除部分溶解废物，但生物过滤主要依赖滤材、底床等附着面的微生物，而不是保留某个固定百分比的旧水。是否换更多或更少应看实际水质。",
        "whyEn": "Routine partial changes remove dissolved waste. Biological filtration relies largely on microbes attached to media and surfaces, not retaining an arbitrary percentage of old water. The right amount depends on actual readings and system conditions.",
        "imageUrl": "/care-guides-handdrawn/21_routine_water_change_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "缓慢补入已处理且温度适宜的新水",
        "titleEn": "Refill Slowly with Conditioned, Temperature-Compatible Water",
        "how": "确认补入的新水已按说明去除氯和氯胺，温度及水质变化适合当前鱼种后，沿缸壁或用导流方式缓慢加回原水位，避免扬起底砂或冲击鱼只。完成后确认过滤与供氧正常，必要时复测氨、亚硝酸盐及其他异常参数。",
        "howEn": "Confirm the replacement water has been conditioned for chlorine and chloramine and that temperature and chemistry are suitable for the stocked species. Refill gently along the glass or through a diffuser, avoiding substrate disturbance. Check filtration and aeration afterwards and remeasure ammonia or nitrite when indicated.",
        "why": "缓慢加入适配的新水有助于降低突发温度和水质变化造成的应激；关键在于水已安全处理且参数适合鱼种，而不是严格规定五分钟或统一一度温差。",
        "whyEn": "Gentle refill with properly conditioned, compatible water reduces sudden environmental stress. Safe chemistry and species-appropriate conditions matter more than an arbitrary five-minute refill or universal one-degree target.",
        "imageUrl": "/care-guides-handdrawn/21_routine_water_change_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_22",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Diseases & Emergencies",
    "title": "鱼鳍紧缩夹拢、趴在缸底不动（夹尾缩鳍先排查）",
    "titleEn": "Clamped Fins and Bottom Sitting (Triage the Cause First)",
    "condition": "鱼鳍持续夹紧、趴底、躲角落、活动下降或拒食，都属于明显不适或患病体征，但不能只凭这些表现判断为“受凉”或急性温差应激。水质恶化、低氧、温度异常、寄生虫或感染等都可能出现类似表现；需要结合具体物种、单鱼还是群发、呼吸和体表变化，以及实际水质数据继续判断。",
    "conditionEn": "Persistently clamped fins, bottom sitting, hiding, reduced activity, or anorexia are clear signs of distress or illness, but they do not by themselves diagnose chilling or thermal shock. Water-quality deterioration, hypoxia, temperature problems, parasites, infections, and other disease processes can produce similar signs; triage should consider the species, whether one or multiple fish are affected, breathing and external findings, and measured water conditions.",
    "avoid": "不要因为夹鳍趴底就统一升温或固定换水比例；不要机械规定所有鱼强制停食；不要在原因未明时盲目使用抗生素、驱虫药或其他猛药，也不要强行喂食。",
    "avoidEn": "Do not respond to clamped fins and bottom sitting with universal warming or a fixed water-change percentage; do not impose a universal forced fast; do not use antibiotics, antiparasitic drugs, or other aggressive treatments while the cause is unclear, and do not force-feed.",
    "imageUrl": "/care-guides-handdrawn/covers/22_clamped_fins_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/22_clamped_fins_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先测水质、温度和供氧并记录群发情况",
        "titleEn": "Measure water quality, temperature, and oxygenation and record the affected pattern",
        "how": "先测氨、亚硝酸盐、pH和温度，确认过滤、曝气、加热棒和近期换水是否正常；同时记录是单鱼还是同缸多鱼夹鳍趴底、是否伴随浮头、呼吸急促、颜色变暗、白点、擦蹭或体表病灶。不要在未确认温度异常前直接把水升到26–28°C。",
        "howEn": "Measure ammonia, nitrite, pH, and temperature first, and confirm filtration, aeration, heater function, and recent water changes. Record whether one fish or multiple tankmates have clamped fins or bottom sitting and whether there is surface piping, rapid breathing, darkening, white spots, flashing, or external lesions. Do not raise the tank to 26–28°C unless a real temperature problem has first been established for that species.",
        "why": "夹鳍、趴底和拒食是非特异性患病信号；Merck 强调鱼病判断要结合受影响数量、物种、饲养史与完整水质，而不是从一个动作表现直接推断受凉。",
        "whyEn": "Clamped fins, bottom sitting, and anorexia are nonspecific illness signs. Merck emphasizes the number and species affected, husbandry history, and complete water-quality assessment rather than inferring chilling from one behavior alone.",
        "imageUrl": "/care-guides-handdrawn/22_clamped_fins_bottom_sitting_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "只纠正确认存在的环境问题",
        "titleEn": "Correct only demonstrated environmental problems",
        "how": "如果实测发现氨、亚硝酸盐、温度、pH或供氧异常，先处理对应原因：使用除氯且温度接近原缸的新水分步换水、清除残饵、检查生物过滤与曝气，并持续复测；如果这些参数正常，不要为了“治夹鳍”机械执行固定20%换水或统一升温。",
        "howEn": "If testing confirms abnormal ammonia, nitrite, temperature, pH, or oxygenation, correct the demonstrated cause: use dechlorinated replacement water closely matched to the tank as needed, remove uneaten food, check biofiltration and aeration, and retest. If these parameters are normal, do not mechanically perform a fixed 20% water change or universal warming simply to 'treat clamped fins.'",
        "why": "氨、亚硝酸盐等水质问题需要检测后处理；换水量和温度纠偏应由实际异常决定，而不是由夹鳍这个非特异体征决定。",
        "whyEn": "Ammonia, nitrite, and other water-quality problems should be confirmed by testing. Water-change amount and temperature correction should respond to the measured problem rather than to clamped fins as a nonspecific sign.",
        "imageUrl": "/care-guides-handdrawn/22_clamped_fins_bottom_sitting_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "持续夹鳍趴底时按伴随体征升级检查",
        "titleEn": "Escalate evaluation when clamping and bottom sitting persist",
        "how": "保持环境稳定、减少不必要的捞取和惊扰；不要强行喂食，但也不要机械规定所有鱼禁食48小时。若水质已恢复到该物种正常范围而夹鳍趴底仍持续，或出现白点、擦蹭、呼吸异常、体表损伤、消瘦或死亡增加，隔离明显异常个体，并联系水生动物兽医或鱼病实验室做针对性的皮肤/鳃检查或其他诊断。",
        "howEn": "Keep conditions stable and minimize unnecessary capture or disturbance. Do not force-feed, but do not impose a universal 48-hour fast either. If water conditions are back within the species' normal range yet clamping and bottom sitting persist, or white spots, flashing, respiratory changes, external lesions, wasting, or increasing mortality appear, isolate clearly affected fish and seek targeted skin/gill or other diagnostic evaluation from an aquatic veterinarian or fish-health laboratory.",
        "why": "夹鳍也可见于白点等寄生虫病和其他疾病；环境问题纠正后仍持续的症状需要根据伴随体征继续鉴别，而不是靠黑暗静养或固定禁食替代诊断。",
        "whyEn": "Clamped fins can occur with ich and other diseases. Signs that persist after environmental correction require differential diagnosis based on accompanying findings rather than replacing diagnosis with darkness or a fixed fasting period.",
        "imageUrl": "/care-guides-handdrawn/22_clamped_fins_bottom_sitting_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_23",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Diseases & Emergencies",
    "title": "鱼体出现白色棉絮样附着物（疑似水霉，需鉴别）",
    "titleEn": "White Cotton-Like Growth on Fish (Suspected Water Mold; Differential Needed)",
    "condition": "皮肤、鳍、眼或鳃表面出现灰白色棉絮样附着物时，水霉（Saprolegnia）是常见可能之一，尤其在外伤、低于物种适温、水质或有机物问题后；但柱状病等细菌性病变也可能出现棉絮样表面渗出物，不能只凭肉眼把所有“白毛”都确诊为真菌。",
    "conditionEn": "Gray-white cotton-like material on the skin, fins, eyes, or gills can be consistent with Saprolegnia, especially after trauma, suboptimal temperature, or sanitation problems. However, bacterial disease such as columnaris can also produce cotton-like surface exudates, so appearance alone should not be treated as a confirmed fungal diagnosis.",
    "avoid": "不要用镊子、棉签或擦拭方式强行剥离棉絮样病灶；不要按水体颜色估算甲基蓝、碘伏或其他化学药物，也不要把统一升温当作所有鱼的水霉治疗方案。",
    "avoidEn": "Do not pull, swab, or scrape cotton-like lesions off by force. Do not dose methylene blue, povidone-iodine, or other chemicals by water color, and do not use a universal temperature increase as a treatment for every fish.",
    "imageUrl": "/care-guides-handdrawn/covers/23_cotton_wool_fungus_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/23_cotton_wool_fungus_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先记录病灶位置和进展，减少操作损伤",
        "titleEn": "Document lesion location and progression while minimizing handling trauma",
        "how": "观察白色棉絮样物位于皮肤、鳍、眼还是鳃，是否覆盖伤口、伴随出血/溃疡、呼吸急促或快速扩散；同时记录最近是否有追咬、捞鱼擦伤、低温波动、残饵腐败或死鱼。若需要隔离，使用与原缸水质和温度接近、稳定曝气的容器并减少反复捞取。",
        "howEn": "Note whether the cotton-like material is on skin, fins, eyes, or gills, whether it overlies a wound, and whether hemorrhage, ulceration, respiratory distress, or rapid spread is present. Also record recent aggression, netting injury, temperature problems, decaying waste, or dead fish. If isolation is needed, use stable, well-aerated water close to the original tank conditions and minimize repeated handling.",
        "why": "Saprolegnia 常作为外伤或环境问题后的继发侵入者；先找出并停止持续损伤来源，能减少病灶继续扩大，也为后续鉴别提供线索。",
        "whyEn": "Saprolegnia commonly acts as a secondary invader after trauma or environmental stress. Removing ongoing injury and environmental triggers helps limit progression and provides diagnostic context.",
        "imageUrl": "/care-guides-handdrawn/23_cotton_wool_fungus_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "检查水质和温度，并用湿片/刮片区分水霉与细菌性病变",
        "titleEn": "Check water quality and temperature, then distinguish water mold from bacterial lesions with a wet mount or scrape",
        "how": "检查氨、亚硝酸盐、pH、温度、过滤和有机残渣，并把温度恢复到该物种正常范围而不是统一升温。病灶持续、扩散或伴随溃疡/出血时，尽快联系水生动物兽医或鱼病实验室做新鲜病灶湿片/刮片；观察到无隔菌丝可支持水霉判断，细菌性棉絮样病变则需要不同处理。",
        "howEn": "Check ammonia, nitrite, pH, temperature, filtration, and organic debris, and restore temperature to the normal range for the species rather than using a universal heat target. If lesions persist, spread, ulcerate, or hemorrhage, seek an aquatic veterinarian or fish-disease laboratory for a fresh wet mount or scrape. Large nonseptate filaments support Saprolegnia, whereas cotton-like bacterial lesions require different management.",
        "why": "水霉和柱状病等细菌性病变都可能呈棉絮样外观；直接显微检查比按外观先下药更能避免把不同病因当成同一种病。",
        "whyEn": "Saprolegnia and bacterial disease such as columnaris can both look cotton-like. Direct microscopy is more reliable than treating appearance alone as a fungal diagnosis.",
        "imageUrl": "/care-guides-handdrawn/23_cotton_wool_fungus_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "确认外部水霉后，再按鱼种和具体产品选择定向处理",
        "titleEn": "After external Saprolegnia is supported, choose targeted treatment for the species and exact product",
        "how": "先完成卫生、残渣、受伤来源和物种适温的纠正。若显微检查支持外部 Saprolegnia 且病灶仍在扩大，由专业人员或产品标签根据鱼种、用途、水体体积和具体制剂选择外用处理；不要把某一种化学药、颜色深浅或固定温度/天数泛化到所有观赏鱼。",
        "howEn": "First correct sanitation, decaying material, injury sources, and species-appropriate temperature. If microscopy supports external Saprolegnia and lesions continue to progress, use professional guidance or a product label that matches the species, intended use, water volume, and exact formulation. Do not generalize one chemical, water color, temperature, or duration to all ornamental fish.",
        "why": "权威资料显示外部水霉可使用特定化学治疗，但有效浓度、适用鱼种、用途和安全边界都依赖具体制剂；先确认病因并按标签处理比经验性点涂或按颜色估药更可靠。",
        "whyEn": "Authoritative references describe chemical options for external Saprolegnia, but concentration, species suitability, intended use, and safety depend on the exact formulation. Diagnosis-led, label-specific treatment is safer than empirical swabbing or dosing by color.",
        "imageUrl": "/care-guides-handdrawn/23_cotton_wool_fungus_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_24",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Diseases & Emergencies",
    "title": "鱼拖着白色透明细丝便、食欲或体况下降（消化道异常先排查）",
    "titleEn": "White Stringy Feces with Appetite or Condition Loss (GI Signs Need Triage)",
    "condition": "白色或透明黏液样细丝便可与食欲下降、消瘦或精神变差一起出现在部分消化道寄生虫、原虫感染或其他胃肠问题中，但单凭粪便外观不能直接确诊“肠炎”“内寄”或六鞭毛虫。需要结合物种、受影响数量、体况变化、饲养与水质背景，并在持续异常时通过消化道内容物湿片、显微检查或专业诊断进一步区分原因。",
    "conditionEn": "White or translucent stringy mucus-like feces can occur together with reduced appetite, weight loss, or poor condition in some intestinal parasitic, protistan, or other gastrointestinal disorders, but fecal appearance alone does not diagnose enteritis, internal parasites, or Spironucleus. Species, number affected, body condition, husbandry, and water quality should be reviewed, with wet-mount or other professional gastrointestinal diagnostics used when signs persist.",
    "avoid": "不要仅凭白色细丝便直接诊断肠炎、内寄或六鞭毛虫；不要把固定停食天数、统一28°C、大蒜汁、人用抗生素或驱虫药当作所有白便的默认方案。",
    "avoidEn": "Do not diagnose enteritis, internal parasites, or Spironucleus from white stringy feces alone; do not use a fixed fasting period, universal 28°C target, garlic juice, human antibiotics, or antiparasitic drugs as a default regimen for every case.",
    "imageUrl": "/care-guides-handdrawn/covers/24_white_stringy_poop_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/24_white_stringy_poop_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先记录食欲、体况与排便变化",
        "titleEn": "Record appetite, body condition, and fecal changes first",
        "how": "记录白色细丝便持续多久、是否每次排便都出现、鱼是否仍主动进食、腹部是消瘦还是膨大，以及同缸有几条鱼出现类似变化；及时清除残饵和明显有机残渣，不要为了“治白便”强行喂食或套用固定停食天数。",
        "howEn": "Record how long the stringy feces persist, whether they occur with every bowel movement, whether the fish is still eating voluntarily, whether the abdomen is losing condition or enlarging, and how many tankmates are affected. Remove uneaten food and obvious waste, but do not force-feed or impose a fixed fasting duration simply to treat the appearance.",
        "why": "白色细丝便本身只是一个体征；食欲、体况、持续时间和群体分布能帮助区分暂时性消化异常与需要进一步检查的寄生或其他消化道疾病。",
        "whyEn": "White stringy feces are a sign rather than a diagnosis. Appetite, body condition, duration, and whether multiple fish are affected help determine whether further gastrointestinal investigation is warranted.",
        "imageUrl": "/care-guides-handdrawn/24_white_stringy_poop_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "检查水质、饲养变化与物种适温",
        "titleEn": "Check water quality, husbandry changes, and species-appropriate temperature",
        "how": "检查氨、亚硝酸盐、pH、温度、过滤与供氧，并回顾近期换粮、过量投喂、拥挤、运输或频繁捞取等变化；发现明确异常时分步纠正，并把温度维持在该物种正常范围，不要统一升到28°C。",
        "howEn": "Check ammonia, nitrite, pH, temperature, filtration, and oxygenation, and review recent feed changes, overfeeding, crowding, shipping, or repeated handling. Correct demonstrated problems gradually and keep temperature within the normal range for the species rather than universally raising it to 28°C.",
        "why": "拥挤、卫生与其他应激因素会影响鱼的体况，也可促使部分肠道寄生问题暴发；先纠正确认存在的环境问题，能减少把非特异体征误当成单一病原。",
        "whyEn": "Crowding, sanitation problems, and other stressors can worsen condition and contribute to outbreaks of some intestinal parasites. Correcting demonstrated husbandry problems helps avoid treating a nonspecific sign as proof of one pathogen.",
        "imageUrl": "/care-guides-handdrawn/24_white_stringy_poop_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "白便伴持续拒食或消瘦时咨询水生动物兽医",        "titleEn": "Seek aquatic veterinary assessment if white feces accompany persistent anorexia or weight loss",        "how": "若白色细丝便反复出现，并伴持续拒食、消瘦、明显嗜睡或同缸多鱼异常，记录物种、食欲、体况、水质与近期变化后联系水生动物兽医或鱼病实验室。是否需要新鲜样本湿片、显微镜或组织学检查，应由专业人员根据临床表现决定；不要自行取组织或仅凭白便推断病原、开始驱虫或抗菌治疗。",        "howEn": "If white stringy feces recur alongside persistent refusal to eat, weight loss, marked lethargy, or illness affecting several fish, record the species, appetite, condition, water readings and recent changes and contact an aquatic veterinarian or fish-health laboratory. A qualified professional should determine whether fresh-sample wet mounts, microscopy or histology are appropriate; do not collect invasive tissue samples or diagnose parasites or start antimicrobials from fecal appearance alone.",        "why": "白色细丝便是非特异性观察结果；部分鱼类疾病文献会同时描述苍白粪便与其他体征，但病原判断需要结合物种、病史、体况和专业检查，不能把单一粪便颜色直接等同于寄生虫或肠炎。",        "whyEn": "White stringy or pale feces are nonspecific observations. Some fish diseases include pale feces alongside other signs, but identifying a cause requires species, history, body condition and appropriate professional testing—not stool appearance alone.",        "imageUrl": "/care-guides-handdrawn/24_white_stringy_poop_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_25",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Diseases & Emergencies",
    "title": "鱼突然惊慌乱撞与跳出鱼缸（惊缸与跳缸急救）",
    "titleEn": "Fish Darting into Glass & Jumping Out (Acute Panic & Rescue)",
    "condition": "鱼突然乱撞、急速游动或跳出水面，可能与惊吓、追咬、水质或供氧异常、环境缺口等有关；不能只凭乱撞判断是神经系统损伤。若鱼已跳到缸外，应尽快安全返回适宜的充氧水中；若仍在缸内，不要为执行“急救”而额外捞出。观察呼吸、游姿、外伤和同缸其他鱼，并检查水质与设备。",
    "conditionEn": "Sudden darting, collisions or jumping can arise from fright, aggression, poor water quality, low oxygen or tank openings; behavior alone does not diagnose a neurological disorder. If a fish is out of water, promptly and gently return it to suitable aerated aquarium water; do not net a fish that remains inside merely to perform a rescue routine. Observe breathing, swimming, injuries, tankmates, water conditions and equipment.",
    "avoid": "不要让跳缸鱼长时间暴露于空气中，不要用干燥粗糙的手、纸巾摩擦或紧握鱼体，也不要把鱼按在强力过滤出水口强制冲鳃。鱼已在缸内时避免不必要的反复抓捞，出现持续呼吸困难或失衡应寻求专业帮助。",
    "avoidEn": "Do not prolong air exposure, rub or squeeze a fish with dry hands or tissue, or hold it against a forceful filter outlet to drive water over the gills. Avoid repeated unnecessary handling of a fish already in water; seek professional help for persistent abnormal breathing or balance loss.",
    "imageUrl": "/care-guides-handdrawn/covers/25_fish_jumping_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/25_fish_jumping_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "区分是否跳缸，必要时轻柔送回充氧水",
        "titleEn": "If Out of Water, Return Gently to Suitable Aerated Water",
        "how": "先确认鱼是否真的跳出缸外。若仍在水中乱撞，保持供氧并观察，不要额外捞出；若鱼在缸外且仍有生命迹象，沾湿洁净无残留的手或使用湿润、光滑的容器轻托鱼体，尽量减少离水与抓握时间，尽快轻柔放回水温和水质适宜、供氧正常的水中。不要用干纸巾擦拭黏膜，也不要把鱼强行按在高流速出水口冲鳃。",
        "howEn": "First check whether the fish is actually out of the aquarium. If it is still in the water and darting, keep aeration working and observe rather than netting it. If it has jumped out and still shows signs of life, use clean wet hands or a smooth wetted vessel to support it with minimal handling and air exposure; gently return it to compatible, well-aerated aquarium water. Do not rub its skin with dry tissue or hold it against a powerful filter outlet.",
        "why": "尽快恢复水中呼吸、减少鱼体黏液层和鳃部损伤是首要目标。某些专业复苏可涉及轻柔水流辅助，但强水流冲击或持续手持固定不应当作所有鱼种的家庭默认操作。",
        "whyEn": "Rapid return to suitable water and minimizing injury to skin mucus and gills are priorities. Specialist resuscitation may sometimes involve carefully controlled water flow, but a forceful outlet and prolonged manual restraint are not safe default instructions for every fish.",
        "imageUrl": "/care-guides-handdrawn/25_fish_jumping_panic_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "检查跳缸缝隙并安装通风盖板",
        "titleEn": "Secure Tank Gaps With a Ventilated Jump-Prevention Cover",
        "how": "确认跳出的位置以及上盖、线孔、过滤管道附近是否留有逃逸缝隙，安装牢固且保留正常通风与设备运行空间的防跳网罩或合适盖板；同时观察是否有追咬或长期惊扰，不要只盖住缸却忽略诱因。",
        "howEn": "Find the likely escape gap around the lid, cables or filter pipes and secure a well-fitting mesh or suitable cover without restricting normal ventilation or equipment. Check for chasing and repeated disturbance; a cover does not replace finding why the fish jumped.",
        "why": "防跳盖板能降低再次跳出的风险，但水质异常、追咬与环境刺激可能持续存在，仍须检查根因。",
        "whyEn": "A properly fitted cover reduces the chance of another escape, but water problems, aggression or disturbance may remain and still need investigation.",
        "imageUrl": "/care-guides-handdrawn/25_fish_jumping_panic_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "降低惊扰并持续观察呼吸和水质",
        "titleEn": "Reduce Stress and Recheck Breathing, Injuries and Water",
        "how": "避免敲缸、突发强光与频繁抓捞，保持过滤与供氧稳定；记录鱼是否能正常保持平衡、呼吸、游动与进食，观察皮肤和鱼鳍是否受伤，检测氨、亚硝酸盐、pH 与温度并留意同缸鱼情况。鱼持续呼吸困难、失衡、出血或伤口恶化时尽快联系水生动物兽医，不套用统一的避光时长，而应根据恢复情况及时复查。",
        "howEn": "Avoid tapping glass, sudden bright light and repeated handling while keeping filtration and aeration stable. Record whether the fish can maintain balance, breathe, swim and eat; check skin and fins for injuries and measure ammonia, nitrite, pH and temperature while watching tankmates. Seek an aquatic veterinarian promptly for persistent breathing trouble, loss of balance, bleeding or worsening wounds. Do not require a fixed 24-hour blackout for every case.",
        "why": "恢复后的鱼仍可能存在迟发的皮肤与鳃部损伤；持续观察与排查环境因素比简单关灯计时更能发现需要进一步处理的问题。",
        "whyEn": "Skin and gill injuries can become apparent after the initial rescue. Observation and checking environmental stressors are more useful than relying on a universal timed blackout.",
        "imageUrl": "/care-guides-handdrawn/25_fish_jumping_panic_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_26",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Fish Abnormalities & Emergency Care",
    "title": "鳃丝发白/黏液增多、急促呼吸（烂鳃与鳃病排查）",
    "titleEn": "Pale or Mucus-Coated Gills with Rapid Breathing (Gill Disease Triage)",
    "condition": "鳃丝发白、黏液增多和急促呼吸可见于柱状病或细菌性鳃病，也可能来自缺氧、亚硝酸盐、寄生虫或机械损伤。仅凭外观不能确认柱状黄杆菌；鳃湿片、培养或专业检查才能把病因进一步缩小。",
    "conditionEn": "Pale or mucus-coated gills with rapid breathing can occur with columnaris or bacterial gill disease, but also with hypoxia, nitrite toxicity, parasites, or mechanical injury. Appearance alone does not confirm Flavobacterium; gill wet mounts, culture, or veterinary examination are needed to narrow the cause.",
    "avoid": "未确认病因前不要自行做呋喃西林、聚维酮碘或其它抗生素药浴；不要用手或棉签擦拭受损鳃丝。",
    "avoidEn": "Do not improvise nitrofurazone, povidone-iodine, or other antibiotic baths before the cause is confirmed; never rub or swab damaged gill filaments.",
    "imageUrl": "/care-guides-handdrawn/covers/26_bacterial_gill_rot_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/26_bacterial_gill_rot_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先隔离观察并把供氧拉稳",
        "titleEn": "Isolate for Observation and Stabilize Oxygen First",
        "how": "将明显呼吸困难的鱼转入水质稳定、温度匹配的隔离缸，持续加强水面扰动和充氧，减少反复捞取与触碰鳃部。",
        "howEn": "Move fish with obvious respiratory distress to a stable, temperature-matched hospital tank, maintain strong surface agitation and aeration, and minimize repeated netting or gill handling.",
        "why": "鳃部受损时最直接的风险是气体交换能力下降；先稳定供氧属于支持性处理，不需要预设病原。",
        "whyEn": "Damaged gills reduce gas exchange, so stabilizing oxygen is immediate supportive care without assuming a specific pathogen.",
        "imageUrl": "/care-guides-handdrawn/26_bacterial_gill_rot_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "检查水质并降低有机负荷",
        "titleEn": "Check Water Quality and Reduce Organic Load",
        "how": "优先检查氨、亚硝酸盐、温度、过滤和供氧；发现残饵、鱼便或水质异常时，虹吸污物并补充等温、已除氯的新水，同时避免过密和过量投喂。",
        "howEn": "Check ammonia, nitrite, temperature, filtration, and aeration first. If waste, uneaten food, or water-quality problems are present, siphon debris and replace water with temperature-matched, dechlorinated water while reducing crowding and overfeeding.",
        "why": "Merck 将高有机负荷、拥挤和水质问题列为细菌性鳃病与柱状病的重要诱因；先纠正环境问题也能降低复发风险。",
        "whyEn": "Merck identifies high organic load, crowding, and poor water quality as major predisposing factors for bacterial gill disease and columnaris; correcting them also reduces recurrence risk.",
        "imageUrl": "/care-guides-handdrawn/26_bacterial_gill_rot_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "确认病原后再选择针对治疗",
        "titleEn": "Use Targeted Treatment Only After the Cause Is Narrowed",
        "how": "若鳃湿片、培养或专业检查支持细菌性鳃病/柱状病，或病灶继续扩大、出现死亡，联系水生动物兽医并依据病原、药敏及鱼种适用标签选择治疗，不要仅凭外观自行套用治疗方案。",
        "howEn": "If wet mount, culture, or veterinary examination supports bacterial gill disease or columnaris, or lesions continue to spread or deaths occur, use aquatic-veterinary guidance and pathogen-, susceptibility-, and species-appropriate labeling rather than an improvised treatment recipe.",
        "why": "柱状病治疗取决于病程、鱼种和药物适用范围；权威资料强调先确认病原并针对治疗，而不是把一种短时药浴当成所有观赏鱼的通用方案。",
        "whyEn": "Columnaris treatment depends on disease stage, species, and labeled drug use; authoritative guidance supports diagnosis and targeted therapy rather than one universal short bath for all ornamental fish.",
        "imageUrl": "/care-guides-handdrawn/26_bacterial_gill_rot_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_27",
    "category": "鱼体异常与疾病急救",
    "categoryEn": "Fish Abnormalities & Emergency Care",
    "title": "眼球突出/充血、角膜蒙白（凸眼症状排查）",
    "titleEn": "Bulging, Bloody, or Cloudy Eye (Exophthalmia Triage)",
    "condition": "凸眼、充血或角膜蒙白是症状，不是单一疾病。原因可能包括外伤、局部或全身感染、眼部寄生虫，以及溶解气体过饱和造成的气泡病；仅凭眼球突出不能直接判断为细菌感染。",
    "conditionEn": "Exophthalmia, hemorrhage, or corneal cloudiness are signs rather than one disease. Causes can include trauma, local or systemic infection, ocular parasites, and gas bubble disease from dissolved-gas supersaturation; a bulging eye alone does not prove bacterial infection.",
    "avoid": "不要挤压或擦拭外突眼球；不要把泻盐或广谱抗菌药当作所有凸眼的默认治疗；未确认病因前不要自行连续药浴。",
    "avoidEn": "Do not squeeze or swab a protruding eye; do not treat Epsom salt or broad-spectrum antimicrobials as a default cure for every case; do not start repeated medicated baths before the cause is narrowed.",
    "imageUrl": "/care-guides-handdrawn/covers/27_popeye_disease_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/27_popeye_disease_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先保护眼球并隔离观察",
        "titleEn": "Protect the Eye and Isolate for Observation",
        "how": "用柔软捞网将鱼移入水质稳定、无尖锐装饰、低冲击水流的隔离缸，避免同伴啄咬、碰撞和反复捞取。",
        "howEn": "Gently move the fish to a stable hospital tank with no sharp decor and low-impact flow, preventing nipping, collisions, and repeated handling.",
        "why": "外伤本身就是鱼类凸眼和眼内出血的常见原因，先减少二次损伤比直接假设感染更安全。",
        "whyEn": "Trauma is a recognized cause of exophthalmia and ocular hemorrhage in fish, so preventing further injury is safer than assuming infection first.",
        "imageUrl": "/care-guides-handdrawn/27_popeye_disease_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "先排查气泡病与环境异常",
        "titleEn": "Check for Gas Bubble Disease and Environmental Triggers",
        "how": "观察角膜、鳍或鳃上是否有细小气泡，玻璃内侧是否持续挂满微气泡，并回想近期是否使用深井水、改动水泵或管路。若这些线索明显，立即加强曝气并排查进水与泵体是否把气体压入水中。",
        "howEn": "Look for tiny bubbles in the cornea, fins, or gills, persistent microbubbles on the glass, and recent well-water, pump, or plumbing changes. If these clues are present, vigorously aerate the water and correct any source that is forcing gas into the system.",
        "why": "气体过饱和可直接造成眼部气栓和凸眼；Merck 将强力曝气和修复泵/管路等过饱和来源列为核心处理。",
        "whyEn": "Dissolved-gas supersaturation can directly cause ocular gas emboli and exophthalmos; Merck recommends vigorous aeration and correction of the mechanical source.",
        "imageUrl": "/care-guides-handdrawn/27_popeye_disease_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "按单眼/双眼与全身症状决定下一步",
        "titleEn": "Use Laterality and Whole-Body Signs to Decide the Next Step",
        "how": "若单眼异常且近期有碰撞、运输或捞鱼史，先稳定环境并观察；若双眼同时突出、多个鱼出现相同问题，或伴随出血、溃疡、食欲下降、持续恶化或死亡，联系水生动物兽医做湿片、培养等检查后再决定针对治疗。",
        "howEn": "If only one eye is affected after recent transport, netting, or collision, stabilize the environment and observe. If both eyes are affected, multiple fish show the same problem, or hemorrhage, ulcers, appetite loss, progression, or deaths occur, seek aquatic-veterinary examination such as wet mounts or culture before targeted treatment.",
        "why": "凸眼可能来自外伤、气泡病或多种感染，先根据分布和伴随症状缩小病因能避免把所有病例都误当作细菌感染。",
        "whyEn": "Exophthalmia can result from trauma, gas bubble disease, or several infections; using distribution and accompanying signs to narrow the cause avoids treating every case as bacterial disease.",
        "imageUrl": "/care-guides-handdrawn/27_popeye_disease_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_28",
    "category": "行为与神经异常排查",
    "categoryEn": "Behavioral & Neurological Issues",
    "title": "鱼原地左右摇摆、S形扭动或游不动（异常游姿先排查）",
    "titleEn": "Stationary Wobbling, S-Curve Swaying, or Failure to Swim Forward (Triage Abnormal Swimming First)",
    "condition": "鱼原地左右摇摆、S形扭动、抽搐样游动或明显无法正常前进，都属于异常游姿，并不是一个可以仅凭动作确诊的“摇摆病”。水温或其他水质突变、低氧、氨等环境毒性、严重的pH/硬度不适，以及感染、神经或其他疾病都可能出现相似表现。需要先结合具体物种、单鱼还是群发、呼吸与体表变化，以及实际水质数据判断。",
    "conditionEn": "Stationary wobbling, S-shaped body swaying, convulsive swimming, or inability to move forward are abnormal swimming signs rather than a diagnosis of a single 'shimmies' disease. Temperature or other water-quality shifts, hypoxia, ammonia or other environmental toxicity, severe pH or hardness mismatch, and infectious, neurologic, or other disease can produce similar signs. Triage should start with the actual species, whether one or multiple fish are affected, breathing and external findings, and measured water conditions.",
    "avoid": "不要因为“摇摆”就统一加盐、升到26–28°C或追求固定pH；不要在原因未明时直接用抗生素、驱虫药或强碱快速改水。",
    "avoidEn": "Do not respond to wobbling with universal salt, a 26–28°C target, or one fixed pH; do not use antibiotics, antiparasitic drugs, or rapid alkaline correction while the cause is unclear.",
    "imageUrl": "/care-guides-handdrawn/covers/28_the_shimmies_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/28_the_shimmies_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先测水质并记录异常范围",
        "titleEn": "Measure water quality and record the pattern first",
        "how": "先测氨、亚硝酸盐、pH、温度，并确认过滤与供氧是否正常；记录是单鱼还是同缸多鱼同时摇摆、是否伴随浮头、呼吸急促、颜色变暗、拒食或近期换水/停电/加热棒异常。不要在未测量前直接升温。",
        "howEn": "Measure ammonia, nitrite, pH, and temperature first, and confirm filtration and oxygenation. Record whether one fish or multiple tankmates are wobbling and whether there is surface piping, rapid breathing, darkening, anorexia, a recent water change, power loss, or heater malfunction. Do not warm the tank before measuring the problem.",
        "why": "Merck 将异常游动列为一般患病信号；低氧、氨和温度波动等环境问题都可能造成异常行为，因此水质与群发模式应先于经验治疗。",
        "whyEn": "Merck treats abnormal swimming as a general illness sign, and environmental problems such as hypoxia, ammonia, and temperature fluctuation can cause abnormal behavior. Water data and the affected-fish pattern should therefore come before empirical treatment.",
        "imageUrl": "/care-guides-handdrawn/28_the_shimmies_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "只纠正确认存在的环境偏差",
        "titleEn": "Correct only demonstrated environmental mismatches",
        "how": "把实测温度、pH和硬度与该具体鱼种的已审核适宜范围比较；如果确有偏离，使用与原缸温度接近、已除氯且参数合适的新水分步纠正，并持续复测。不要把2 g/L盐、26–28°C或某个固定pH当成孔雀鱼、玛丽鱼、剑尾鱼乃至所有热带鱼的共同治疗值。",
        "howEn": "Compare the measured temperature, pH, and hardness with reviewed ranges for the actual species. If a real mismatch exists, correct it gradually with dechlorinated replacement water matched closely to the tank and continue retesting. Do not treat 2 g/L salt, 26–28°C, or one fixed pH as a shared therapy for guppies, mollies, swordtails, or tropical fish in general.",
        "why": "温度、pH、硬度和盐度的意义具有明显物种差异；环境参数应按具体物种纠偏，而不是根据一个动作表现反推统一的“缺矿”或盐疗需求。",
        "whyEn": "The significance of temperature, pH, hardness, and salinity is species-dependent. Environmental parameters should be corrected against the actual species' requirements rather than inferring universal mineral deficiency or salt need from one movement pattern.",
        "imageUrl": "/care-guides-handdrawn/28_the_shimmies_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "水质正常仍持续摇摆时升级诊断",
        "titleEn": "Escalate diagnosis when wobbling persists despite normal water conditions",
        "how": "如果关键水质已经恢复到该物种正常范围，但鱼仍持续原地扭动、抽搐样游动、失去方向，或同时出现明显消瘦、腹胀、体表病灶、呼吸异常和死亡增加，隔离明显异常个体并联系水生动物兽医或鱼病实验室进一步检查，不要继续叠加盐、升温或药物试错。",
        "howEn": "If key water parameters are back within the species' normal range but the fish continues to wobble in place, swim convulsively, lose orientation, or develops marked wasting, swelling, skin lesions, respiratory changes, or increasing mortality, isolate clearly affected fish and seek aquatic-veterinary or fish-health laboratory evaluation. Do not keep layering salt, warming, or medications by trial and error.",
        "why": "持续异常游姿在环境因素纠正后仍然存在时，不能再用“酸水/缺矿”解释全部情况；感染、神经系统或其他疾病需要进一步鉴别。",
        "whyEn": "When abnormal swimming persists after demonstrated environmental problems are corrected, acid water or mineral deficiency cannot explain every case; infectious, neurologic, and other disease processes require further differentiation.",
        "imageUrl": "/care-guides-handdrawn/28_the_shimmies_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_29",
    "category": "行为与神经异常排查",
    "categoryEn": "Behavioral & Neurological Issues",
    "title": "鱼突然高速打转、翻滚失衡（异常游姿先排查）",
    "titleEn": "Rapid Spinning, Tumbling, or Loss of Balance (Symptom Triage)",
    "condition": "鱼突然高速打转、追尾或翻滚失衡属于异常游姿，不能仅凭这些表现确诊“旋转病”、氨中毒或前庭损伤。氨等水质问题可能伴随失向或异常游泳；先记录鱼种、发病时间、单鱼还是群发、呼吸与食欲，并在条件允许时检查氨、亚硝酸盐、pH、水温和供氧。若持续失衡、继续恶化或多鱼受累，尽快联系水生动物兽医或鱼病实验室确认原因。",
    "conditionEn": "Rapid spinning, tail-chasing, tumbling, or loss of balance is an abnormal swimming sign, not a diagnosis. Whirling disease, ammonia toxicity, and vestibular injury cannot be diagnosed from swimming behavior alone. Elevated ammonia and other water-quality problems may contribute to disorientation; record the species, onset, affected fish, breathing, and appetite, and check ammonia, nitrite, pH, temperature, and aeration when possible. Seek an aquatic veterinarian or fish-health laboratory if symptoms persist, worsen, or affect multiple fish.",
    "avoid": "切勿将打转病鱼与凶猛鱼类混养以防被啄食；切勿下敌百虫等神经毒性杀虫猛药以免加速死亡。",
    "avoidEn": "Never house a whirling fish with aggressive tankmates that will attack it; never dose neurotoxic organophosphate pesticides.",
    "imageUrl": "/care-guides-handdrawn/covers/29_whirling_disease_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/29_whirling_disease_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "记录异常游姿和受影响鱼",
        "titleEn": "Record the abnormal swimming and affected fish",
        "how": "记录鱼种、第一次异常的时间、持续情况及单鱼还是多鱼受累；观察呼吸、食欲和体表变化，可拍下短视频，并记下近期加鱼或设备变化。",
        "howEn": "Record the species, when the abnormal swimming started, how long it lasts, and whether one or several fish are affected. Note breathing, appetite, visible changes, and recent additions or equipment changes; a short video may help a fish-health professional.",
        "why": "异常游姿本身不能确诊疾病；症状经过、受累范围和环境变化可帮助判断下一步需要核查什么。",
        "whyEn": "Abnormal swimming alone does not diagnose a disease. Timing, affected fish, and environmental changes help focus the next checks.",
        "imageUrl": "/care-guides-handdrawn/29_spinning_triage_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "检查水质、供氧与设备状态",
        "titleEn": "Check water quality, aeration and equipment",
        "how": "确认过滤与供氧设备正常运行；如能测量，记录氨、亚硝酸盐、pH 和水温，并留意是否有多鱼呼吸异常。若检测到水质问题，先核对水源和除氯处理，再依据实际测量与专业指导决定纠正方式；不要只凭打转就立即采用固定换水方案。",
        "howEn": "Check that filtration and aeration are working. If testing is available, record ammonia, nitrite, pH, and temperature, and watch for respiratory distress in other fish. If water quality is abnormal, check source-water and conditioner safety before choosing corrective action based on measurements and professional guidance; spinning alone does not justify a fixed water-change recipe.",
        "why": "氨等水质问题可能导致失向，但症状不特异；水源中的氨或氯胺及酸碱变化也会影响换水是否安全。",
        "whyEn": "Ammonia and other water problems can contribute to disorientation, but these signs are nonspecific. Source-water ammonia or chloramines and pH changes also affect water-change safety.",
        "imageUrl": "/care-guides-handdrawn/29_spinning_triage_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "复查变化并联系鱼病专业人员",
        "titleEn": "Recheck the signs and seek fish-health assessment",
        "how": "再次记录游姿、呼吸、食欲和受影响鱼的数量；若失衡持续、加重或多鱼出现异常，带上水质数据和症状记录尽快联系水生动物兽医或鱼病实验室。未明确原因前，不自行投加治疗药物或营养补充剂。",
        "howEn": "Recheck swimming, breathing, appetite, and the number of affected fish. If balance loss persists, worsens, or affects multiple fish, contact an aquatic veterinarian or fish-health laboratory with the water results and symptom history. Do not add medications or supplements before the cause is evaluated.",
        "why": "不同水质问题和疾病可能出现相似游姿；后续处置应以实际检查和病因判断为依据。",
        "whyEn": "Different environmental problems and diseases can produce similar swimming signs. Further treatment should follow the findings, not appearance alone.",
        "imageUrl": "/care-guides-handdrawn/29_spinning_triage_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_30",
    "category": "行为与神经异常排查",
    "categoryEn": "Behavioral & Neurological Issues",
    "title": "鱼头朝下、尾巴浮起或异常悬停（浮力异常先排查）",
    "titleEn": "Head-Down, Tail-Up, or Abnormal Hovering (Triage Buoyancy Problems First)",
    "condition": "头下尾上、持续漂浮或倾斜、需要不断划水才能维持姿势，都属于异常游姿或浮力体征，并不等同于“便秘压迫鱼鳔”。环境问题（包括气体过饱和）、鱼鳔或其他内部结构异常、物种特异的摄食/吞气，以及神经或其他疾病都可能出现类似表现。判断时要结合物种、单鱼还是群发、呼吸和体表变化、腹部体况、食欲、近期投喂与设备变化。",
    "conditionEn": "Head-down tail-up posture, persistent drifting or tilting, or continuous paddling to maintain position are abnormal swimming or buoyancy signs, not a diagnosis of constipation compressing the swim bladder. Environmental problems such as gas supersaturation, gas-bladder or other internal abnormalities, species-specific feeding or aerophagia, and neurologic or other disease can produce similar signs. Triage should consider species, whether one or multiple fish are affected, respiration and external findings, body condition, appetite, recent feeding, and equipment changes.",
    "avoid": "不要把倒立直接等同便秘或鱼鳔病；不要把固定多日停食、统一升温、豌豆泥或手动掰正鱼身当作所有鱼的默认处理。",
    "avoidEn": "Do not equate head-down posture with constipation or a swim-bladder diagnosis; do not use a fixed multi-day fast, universal warming, pea feeding, or manual body repositioning as a default treatment for every fish.",
    "imageUrl": "/care-guides-handdrawn/covers/30_head_down_hovering_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/30_head_down_hovering_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先记录姿势、物种与伴随体征",
        "titleEn": "Record posture, species, and accompanying signs first",
        "how": "记录异常是突然还是渐进、单鱼还是同缸多鱼，鱼是否还能主动上浮和下潜、呼吸是否异常、腹部是膨大还是消瘦，以及是否有凸眼、体表细小气泡或外伤；同时回顾近期换粮、表面进食、过量投喂、搬缸和设备变化。及时清除残饵，但不要为了“排气”直接套用固定停食天数。",
        "howEn": "Record whether the change was sudden or gradual, whether one or multiple fish are affected, whether the fish can still rise and descend voluntarily, breathing changes, abdominal swelling or wasting, and any exophthalmia, tiny external bubbles, or trauma. Also review recent feed changes, surface feeding, overfeeding, moves, and equipment changes. Remove uneaten food, but do not impose a fixed fasting period simply to 'release gas.'",
        "why": "异常游姿和漂浮属于一般患病信号而不是单一诊断；物种、群发情况和伴随体征能帮助先区分环境问题、个体内部问题和摄食相关线索。",
        "whyEn": "Abnormal swimming and buoyancy are general illness signs rather than a single diagnosis. Species, whether the problem is individual or group-wide, and accompanying findings help separate environmental, internal, and feeding-related causes.",
        "imageUrl": "/care-guides-handdrawn/30_head_down_hovering_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "检查水质、氧合、温度与设备",
        "titleEn": "Check water quality, oxygenation, temperature, and equipment",
        "how": "检查氨、亚硝酸盐、pH、温度、过滤和曝气，并确认加热棒、水泵和进水没有异常；发现问题时分步纠正，把温度维持在该物种正常范围。若同时看到鱼眼、鳍或皮下细小气泡，或缸壁持续出现大量细泡，重点排查气体过饱和并加强曝气、检查泵和管路。",
        "howEn": "Check ammonia, nitrite, pH, temperature, filtration, and aeration, and verify that the heater, pump, and water intake are functioning normally. Correct demonstrated problems gradually and keep temperature within the species' normal range. If tiny bubbles appear in the eyes, fins, or under the skin, or persistent fine bubbles collect on the aquarium glass, investigate gas supersaturation, increase aeration, and inspect pumps and plumbing.",
        "why": "环境毒性和气体过饱和都可能造成异常游动或浮力问题；先纠正确认存在的环境问题，比把所有鱼统一升温更安全。",
        "whyEn": "Environmental toxicity and gas supersaturation can both produce abnormal swimming or buoyancy problems. Correcting demonstrated environmental causes is safer than universally warming every fish.",
        "imageUrl": "/care-guides-handdrawn/30_head_down_hovering_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "按物种与持续情况调整喂食或升级检查",
        "titleEn": "Adjust feeding by species or escalate diagnostics if signs persist",
        "how": "若是部分 fancy goldfish（如 oranda、ryukin），且异常与表面进食或吞气明显相关，可改用适合该鱼种的下沉饲料并观察；其他鱼不要机械套用豌豆“通便”。若异常持续、反复、无法正常上浮下潜，或伴随明显腹胀、消瘦和继续恶化，联系水生动物兽医评估鱼鳔及其他内部结构，必要时使用 X 光或超声等影像检查。",
        "howEn": "For some fancy goldfish such as orandas and ryukins, when the problem is clearly associated with surface feeding or aerophagia, switch to an appropriate sinking diet and observe. Do not mechanically apply peas as a universal 'laxative' for other fish. If abnormal buoyancy persists, recurs, prevents normal ascent or descent, or is accompanied by marked swelling, wasting, or deterioration, contact an aquatic veterinarian to evaluate the gas bladder and other internal structures, using radiography or ultrasonography when indicated.",
        "why": "Merck 对部分 fancy goldfish 明确记录了吞气相关浮力问题和下沉饲料这一物种特异措施；持续浮力异常则可能需要直接评估鱼鳔或内部肿块，不能靠便秘经验配方代替诊断。",
        "whyEn": "Merck specifically describes aerophagia-related buoyancy problems in some fancy goldfish and a species-specific benefit from sinking feed. Persistent buoyancy abnormalities may require direct evaluation of the gas bladder or internal masses rather than a generic constipation regimen.",
        "imageUrl": "/care-guides-handdrawn/30_head_down_hovering_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_31",
    "category": "繁殖与特定体征养护",
    "categoryEn": "Breeding & Special Anatomy Care",
    "title": "幼鱼尾鳍夹拢、批量无力（俗称“针尾”，需先排查）",
    "titleEn": "Clamped Needle-Like Tails & Weakness in Fry (Symptom Pattern; Cause Needs Triage)",
    "condition": "幼鱼尾鳍夹拢成针尖样、在水面或缸底无力摇摆，是需要尽快排查的体征组合，但不是一个可以仅凭外观确诊的“针尾病”。氨/亚硝酸盐、缺氧、温度波动、拥挤和寄生虫等都可能造成幼鱼批量夹鳍或衰弱；怀疑三代虫等单殖吸虫时需要通过皮肤/鳃湿片确认，而不是直接按固定盐度处理。",
    "conditionEn": "Clamped needle-like tails and weakness in fry are a concerning symptom pattern, not a diagnosis that can be made from appearance alone. Ammonia or nitrite stress, hypoxia, temperature instability, crowding, and parasites can all produce group weakness or fin clamping; suspected monogeneans such as Gyrodactylus should be confirmed with skin or gill wet mounts rather than treated by a fixed salinity assumption.",
    "avoid": "不要把幼鱼夹尾直接等同三代虫或水霉；不要用固定盐度、统一高温或强水流作为所有幼鱼的默认处理。",
    "avoidEn": "Do not equate clamped fry tails with Gyrodactylus or water mold; do not use a fixed salinity, universal high temperature, or strong current as a default treatment for all fry.",
    "imageUrl": "/care-guides-handdrawn/covers/31_needle_tail_in_fry_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/31_needle_tail_in_fry_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先测氨、亚硝酸盐、温度和氧合",
        "titleEn": "Check ammonia, nitrite, temperature, and oxygenation first",
        "how": "记录幼鱼夹尾/无力开始的时间、死亡数量和进食变化，同时检测氨、亚硝酸盐、pH、温度并确认曝气与过滤是否正常。若发现氨或亚硝酸盐异常，减少过量投喂和残饵负荷，用除氯且温度匹配的新水分次纠正，并持续复测，不要一次性制造新的温度或pH突变。",
        "howEn": "Record when clamping or weakness began, mortality, and feeding changes, then test ammonia, nitrite, pH, and temperature and confirm aeration and filtration are functioning. If ammonia or nitrite is abnormal, reduce excess feeding and waste, correct the problem with dechlorinated temperature-matched water in stages, and retest rather than creating a new abrupt temperature or pH shift.",
        "why": "氨和亚硝酸盐只能通过检测确认，幼鱼又比成鱼更容易受水质和快速环境变化影响；先确认并纠正真实环境问题，比按症状直接下药更可靠。",
        "whyEn": "Ammonia and nitrite problems must be confirmed by testing, and fry are particularly vulnerable to water-quality and rapid environmental changes. Correcting a demonstrated environmental problem is safer than treating the appearance alone.",
        "imageUrl": "/care-guides-handdrawn/31_needle_tail_in_fry_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "持续夹尾或批量衰弱时做皮肤/鳃湿片",
        "titleEn": "Use skin or gill wet mounts when clamping or group weakness persists",
        "how": "如果水质已稳定但幼鱼仍持续夹尾、擦蹭、黏液增多、呼吸异常或批量死亡，尽快联系水生动物兽医或鱼病实验室，用新鲜皮肤/鳃湿片检查单殖吸虫等外寄生虫。不要因为怀疑三代虫就默认加盐；不同单殖吸虫对盐度的耐受差异很大。",
        "howEn": "If water quality is stable but fry continue to clamp fins, flash, produce excess mucus, breathe abnormally, or die in groups, seek an aquatic veterinarian or fish-disease laboratory for fresh skin and gill wet mounts to look for monogeneans and other ectoparasites. Do not default to salt simply because Gyrodactylus is suspected; salinity tolerance varies widely among monogeneans.",
        "why": "单殖吸虫最可靠的确认方式是湿片；UF/IFAS 对孔雀鱼 Gyrodactylus 的资料显示，低盐并不具有统一杀虫效果，某些种类在约3 g/L盐度下数量反而增加。",
        "whyEn": "Wet mounts are the primary diagnostic method for monogeneans. UF/IFAS data on guppy Gyrodactylus show that low salinity is not a universal treatment and that some species increased in number around 3 g/L salinity.",
        "imageUrl": "/care-guides-handdrawn/31_needle_tail_in_fry_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "稳定育苗卫生、密度和物种适温",
        "titleEn": "Stabilize nursery hygiene, stocking pressure, and species-appropriate temperature",
        "how": "保持柔和但持续的曝气和过滤，及时吸走未吃完的饵料、死亡幼鱼和明显有机残渣，避免过度拥挤，并把水温维持在该鱼种/发育阶段的正常范围内而不是统一设定高温。继续记录进食、活动和死亡趋势，若恶化则按检测结果升级诊断。",
        "howEn": "Maintain gentle continuous aeration and filtration, remove uneaten food, dead fry, and obvious organic debris promptly, avoid overcrowding, and keep temperature within the normal range for the species and developmental stage rather than using a universal high target. Continue tracking feeding, activity, and mortality and escalate diagnostics if the trend worsens.",
        "why": "高密度、残饵、有机负荷、低氧和温度波动都会增加幼鱼应激和疾病风险；稳定环境也能让后续寄生虫或感染判断更清楚。",
        "whyEn": "Crowding, uneaten food, organic loading, hypoxia, and temperature instability all increase stress and disease risk in fry. A stable nursery also makes later parasite or infection assessment more interpretable.",
        "imageUrl": "/care-guides-handdrawn/31_needle_tail_in_fry_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_32",
    "category": "繁殖与特定体征养护",
    "categoryEn": "Breeding & Special Anatomy Care",
    "title": "背脊消瘦如刀片、腹部深陷营养耗竭（刀片背 / 严重消瘦病）",
    "titleEn": "Razor-Thin Spine & Sunken Belly (Knifeback / Severe Wasting Disease)",
    "condition": "鱼体持续消瘦、背部肌肉明显减少、腹部深陷，即使仍有进食也可能逐渐衰弱，是严重的消瘦综合征，不等于已经确诊“内寄”。内鞭毛虫、肠道蠕虫、慢性分枝杆菌感染、营养摄入不足或其他慢性疾病都可能出现相似体态，需要结合进食、排泄、同缸发病情况和必要的显微/实验室检查区分。",
    "conditionEn": "Progressive loss of body and dorsal muscle with a sunken abdomen is a severe wasting syndrome, not proof of 'internal parasites.' Internal flagellates, intestinal helminths, chronic mycobacterial disease, inadequate nutrition, and other chronic disorders can look similar, so appetite, feces, tank-level patterns, and appropriate microscopic or laboratory testing should be used to narrow the cause.",
    "avoid": "切勿仅凭白色拉丝便或消瘦外观自行按固定比例配制驱虫药饵；切勿用大量高脂高蛋白食物强行催肥或让严重虚弱的鱼在强水流中挣扎。",
    "avoidEn": "Do not diagnose internal parasites from white stringy feces or wasting alone and then mix a fixed-ratio medicated feed; do not force-feed large amounts of rich food or keep severely weakened fish in turbulent flow.",
    "imageUrl": "/care-guides-handdrawn/covers/32_wasting_disease_knifeback_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/32_wasting_disease_knifeback_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "记录消瘦进展、进食和排泄物，不把白便当确诊",
        "titleEn": "Document wasting, appetite, and feces without treating white feces as a diagnosis",
        "how": "记录是否仍主动进食、腹部和背部肌肉是否继续变薄、排泄物外观，以及同缸是否有其他鱼同步消瘦；同时留意溃疡、出血、凸眼或骨骼变形。若需要隔离观察，保持水质、水温和氧合稳定并减少反复捞取。",
        "howEn": "Record appetite, whether the abdomen and dorsal muscle continue to thin, fecal appearance, and whether other fish in the tank are also losing condition. Also note ulcers, hemorrhage, exophthalmia, or skeletal deformity. If observation in isolation is needed, keep water quality, temperature, and aeration stable and minimize repeated handling.",
        "why": "严重消瘦可见于多种内寄生虫、慢性感染和营养问题；白色拉丝便本身不能确定六鞭毛虫或线虫，也不能单独决定治疗药物。",
        "whyEn": "Severe wasting occurs with several internal parasites, chronic infections, and nutritional problems. White stringy feces alone do not identify flagellates or nematodes and cannot determine the treatment.",
        "imageUrl": "/care-guides-handdrawn/32_wasting_disease_knifeback_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "做显微或实验室检查，先区分内寄与慢性感染",
        "titleEn": "Use microscopic or laboratory testing to distinguish parasites from chronic infection",
        "how": "若消瘦持续、进食下降或同缸出现更多病例，尽快联系水生动物兽医或鱼病实验室，并按要求提交活体/新鲜样本和水样。根据怀疑病因选择湿片、直接观察、组织学或细菌学检查，而不是只看粪便颜色判断。",
        "howEn": "If wasting persists, appetite declines, or more tankmates become affected, contact an aquatic veterinarian or fish-disease laboratory and submit live or fresh specimens plus a water sample as directed. Use wet mounts, direct visualization, histology, or bacteriology as appropriate to the suspected cause rather than diagnosing from fecal color alone.",
        "why": "内鞭毛虫、Cryptobia、肠道线虫和分枝杆菌病都可能造成明显消瘦，但诊断方法和处理方式不同；先确认病因能避免把所有消瘦都按同一种“内寄”处理。",
        "whyEn": "Internal flagellates, Cryptobia, intestinal nematodes, and mycobacterial disease can all cause marked wasting, but their diagnostic methods and management differ. Establishing the cause prevents every wasting case from being treated as the same parasite problem.",
        "imageUrl": "/care-guides-handdrawn/32_wasting_disease_knifeback_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "按确认病因治疗，并小量恢复物种适配的完整营养",
        "titleEn": "Treat the confirmed cause and rebuild nutrition gradually with a species-appropriate complete diet",
        "how": "依据显微/实验室结果和专业建议选择与病原、鱼种及用途相匹配的处理方案。仍能进食的鱼先少量多次提供适合该物种的完整饲料，观察是否能正常吞咽和消化并及时清理残饵；不能进食或继续快速消瘦时不要强行催肥，应升级专业诊疗。",
        "howEn": "Choose management based on microscopic or laboratory findings and professional guidance, matching the identified cause, species, and intended use. If the fish still eats, offer small frequent portions of a species-appropriate complete diet, confirm that it can swallow and digest the food, and remove leftovers. Do not force-feed a fish that is anorectic or continuing to waste rapidly; escalate professional care instead.",
        "why": "不同病因需要不同治疗，有些内寄需要特定抗寄生虫方案，有些慢性感染并不存在通用有效药物；营养恢复也应建立在病因控制和可正常进食的基础上。",
        "whyEn": "Different causes require different treatment; some parasites need organism-specific therapy, while some chronic infections have no universally effective drug treatment. Nutritional recovery should follow cause control and the fish's ability to eat normally.",
        "imageUrl": "/care-guides-handdrawn/32_wasting_disease_knifeback_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_33",
    "category": "繁殖与特定体征养护",
    "categoryEn": "Breeding & Special Anatomy Care",
    "title": "胎生鳉科母鱼临产迟迟未产、呼吸急促（先排查环境与应激）",
    "titleEn": "Pregnant Livebearer Not Delivering & Breathing Rapidly (Check Environment and Stress First)",
    "condition": "母孔雀鱼、玛丽鱼等胎生鳉科母鱼腹部明显膨大、接近生产，同时出现长时间躲藏、呼吸急促或状态变差。仅凭腹形、胎斑颜色或“数小时未产”不能确认难产；先把它作为临产期异常体征处理，排查水质、供氧、温度稳定性与追逐应激。",
    "conditionEn": "A heavily pregnant guppy, molly, or other livebearer may hide, breathe rapidly, or appear unwell near parturition. Belly shape, gravid-spot color, or several hours without fry does not by itself confirm dystocia; first treat this as a periparturient warning pattern and check water quality, oxygenation, temperature stability, and social stress.",
    "avoid": "切勿挤压腹部或用棉签等方式强行催产；切勿用骤变温度、固定比例换水或反复捞动来“催产”，也不要让公鱼持续追逐。",
    "avoidEn": "Do not squeeze the abdomen or attempt mechanical delivery; do not use abrupt temperature shifts, fixed-percentage water changes, or repeated netting to force labor, and do not allow persistent male chasing.",
    "imageUrl": "/care-guides-handdrawn/covers/33_pregnant_fish_dystocia_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/33_pregnant_fish_dystocia_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "先确认是否真的出现临产异常",
        "titleEn": "Confirm a Real Periparturient Problem First",
        "how": "先观察母鱼是否仍能正常游动、呼吸和进食，是否已有幼鱼产出，以及是否被持续追逐；不要只凭腹大、胎斑或几小时未产就判定“难产”。",
        "howEn": "Observe whether the female can still swim, breathe, and feed normally, whether any fry have already been delivered, and whether she is being persistently chased. Do not diagnose dystocia from a large abdomen, gravid spot, or a few hours without fry alone.",
        "why": "胎生鱼的生产节律存在个体差异；把外观直接等同于难产会诱发不必要的搬动和刺激。",
        "whyEn": "Parturition timing varies among livebearers; treating external appearance as proof of dystocia can lead to unnecessary handling and stress.",
        "imageUrl": "/care-guides-handdrawn/33_pregnant_fish_dystocia_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "检查水质并保持温度稳定",
        "titleEn": "Check Water Quality and Keep Temperature Stable",
        "how": "确认加热、过滤和供氧正常；有测试条件时检查氨、亚硝酸与水温，并把温度维持在该物种已审核适宜范围。不要人为制造温差或按固定比例换水来催产；只有发现水质异常时才针对问题纠正。",
        "howEn": "Confirm heater, filtration, and aeration are working. When testing is available, check ammonia, nitrite, and water temperature and keep temperature within the reviewed range for the species. Do not create a temperature swing or use a fixed-percentage water change to induce labor; correct water only when an actual water-quality problem is found.",
        "why": "突然温变和水质异常本身都可能造成鱼类应激；目前没有可靠证据支持把固定温差或固定换水比例作为孔雀鱼、玛丽鱼的通用催产方案。",
        "whyEn": "Abrupt temperature changes and poor water quality can themselves stress fish; current reviewed evidence does not support a fixed temperature shift or fixed water-change percentage as a universal labor-induction method for guppies or mollies.",
        "imageUrl": "/care-guides-handdrawn/33_pregnant_fish_dystocia_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "减少追逐和搬动，给母鱼稳定空间",
        "titleEn": "Reduce Chasing and Handling, Keep the Female Stable",
        "how": "优先减少公鱼追逐、强光和频繁捞动，提供遮蔽物并维持水流与供氧稳定。幼鱼出生后，如需保护幼鱼，可用能与主缸充分换水的网状育苗区或单独稳定育苗缸。",
        "howEn": "Reduce male chasing, bright disturbance, and repeated netting; provide cover while keeping circulation and aeration stable. After fry are born, use a mesh nursery with good water exchange or a separate stable nursery tank if fry need protection.",
        "why": "稳定环境和遮蔽物有助于减少额外应激；幼鱼需要避免被成鱼捕食，但没有依据要求把临产母鱼放进固定容量的狭小产盒。",
        "whyEn": "Stable conditions and cover reduce avoidable stress. Fry may need protection from adults, but current evidence does not support confining a pregnant female in a fixed-volume small breeding box.",
        "imageUrl": "/care-guides-handdrawn/33_pregnant_fish_dystocia_step_3_1x1.jpg"
      }
    ]
  },
  {
    "id": "care_34",
    "category": "繁殖与特定体征养护",
    "categoryEn": "Breeding & Special Anatomy Care",
    "title": "鱼脊柱弯曲、游动吃力（先排查原因）",
    "titleEn": "Curved Spine & Difficulty Swimming (Symptom Triage)",
    "condition": "鱼体出现侧向弯曲或驼背、游动费力。发育、遗传、营养、损伤及其他健康问题都可能与体态异常有关；维生素C摄入不足是部分鱼类可能的原因之一，但不能仅凭外观确定具体病因。记录鱼种、首次发现时间、是否自幼存在和其他鱼是否受累；若新近出现、持续恶化或伴随拒食、明显活动受限，尽快联系水生动物兽医或鱼病实验室。",
    "conditionEn": "A fish may show a sideways curved spine or arched back and have difficulty swimming. Developmental, genetic, nutritional, injury-related, and other health problems are possible. Vitamin C deficiency is one documented nutritional cause in fish, but the specific cause cannot be diagnosed from appearance alone. Record the species, onset, whether the change has been present since youth, and whether other fish are affected. Seek an aquatic veterinarian or fish-health laboratory if the change is new, worsening, or accompanied by loss of appetite or impaired swimming.",
    "avoid": "不要自行在带电水体中测试电器，也不要仅凭体态猜测缺乏某种营养而添加额外补充剂或药物；如怀疑设备损坏，请远离潮湿电器并由专业人员检查。",
    "avoidEn": "Do not probe energized equipment in aquarium water or add supplements or medication solely because the spine looks curved. If equipment appears damaged, avoid contact with wet electrical devices and seek qualified assistance.",
    "imageUrl": "/care-guides-handdrawn/covers/34_spine_deformity_scoliosis_cover.jpg",
    "coverUrl": "/care-guides-handdrawn/covers/34_spine_deformity_scoliosis_cover.jpg",
    "steps": [
      {
        "step": 1,
        "title": "记录体态变化并观察设备状态",
        "titleEn": "Record Body Changes and Observe Tank Equipment",
        "how": "记录鱼种、体态开始变化的时间、游姿与进食情况，观察过滤、供氧及水温是否正常；如发现电线或设备明显损坏，请勿接触潮湿带电器材，交由具备资质的人员检查。",
        "howEn": "Record the species, when the body shape changed, swimming, and appetite. Observe filtration, aeration, and water temperature. If cables or equipment appear damaged, avoid contact with wet energized devices and ask a qualified professional to inspect them.",
        "why": "症状出现时间、受累范围与环境运行情况有助于缩小排查范围，但不能据此认定某种电器故障造成了脊柱弯曲。",
        "whyEn": "The timeline, affected fish, and equipment observations help narrow the investigation, but do not establish an electrical fault as the cause of spine curvature.",
        "imageUrl": "/care-guides-handdrawn/34_spine_deformity_scoliosis_step_1_1x1.jpg"
      },
      {
        "step": 2,
        "title": "核对饮食与生长记录",
        "titleEn": "Review Feed and Growth History",
        "how": "核对鱼种、年龄、日常饲料是否为对应物种的完整配方，以及饲料保存状况；记录食欲、体态变化和其他鱼是否有类似表现。必要时带上这些记录咨询水生动物兽医，不要自行混入额外补充剂。",
        "howEn": "Review the species, age, whether the regular feed is a complete diet appropriate for that species, and feed storage. Record appetite, body changes, and whether other fish show similar signs. Bring the history to an aquatic veterinarian if needed; do not add unassessed supplements.",
        "why": "营养失衡可能影响鱼类骨骼发育，但不同物种需求不同。检查饲料与生长史只是排查步骤，不表示已经证实某种营养缺乏或弯曲能够逆转。",
        "whyEn": "Nutritional imbalance can affect skeletal development, but requirements vary among species. Checking diet and growth history does not diagnose a deficiency or establish that a deformity is reversible.",
        "imageUrl": "/care-guides-handdrawn/34_spine_deformity_scoliosis_step_2_1x1.jpg"
      },
      {
        "step": 3,
        "title": "按需设置缓流觅食区并保持供氧",
        "titleEn": "Offer a Calm Feeding Area Without Reducing Filtration",
        "how": "若观察到鱼在现有水流中难以维持游姿或取得食物，先核对鱼种所需水流，再以安全的水草、沉木或出水挡流设置局部缓流觅食区，按实际食性提供适口饲料；不要一律调小全缸过滤流量或关闭供氧，持续确认水面气体交换、过滤运转与鱼只呼吸。若仍无法正常摄食或持续失衡，尽快咨询水生动物兽医。",
        "howEn": "If the fish struggles to hold position or reach food, first check species-specific flow needs, then create a local calm feeding area using safe plants, driftwood or flow deflection and offer food suitable for that species. Do not routinely restrict whole-tank filtration or switch off aeration; keep checking surface gas exchange, filter operation and fish breathing. Seek aquatic-veterinary advice if feeding or balance remains impaired.",
        "why": "局部缓流可能帮助确实游动困难的鱼取得食物，但不应以损害全缸过滤和供氧为代价；辅助照护不能代表已确诊病因或保证脊柱弯曲会恢复。",
        "whyEn": "A local calm zone can help a fish with observed swimming difficulty reach food, but must not compromise tank filtration or aeration; supportive care does not diagnose the cause or guarantee spinal recovery.",
        "imageUrl": "/care-guides-handdrawn/34_spine_deformity_scoliosis_step_3_1x1.jpg"
      }
    ]
  }
] as LatestCareGuide[];

const latestCareGuideById = new Map(latestCareGuides.map((guide) => [guide.id, guide]));
export const getLatestCareGuide = (id: string | undefined | null) => id ? latestCareGuideById.get(id) || null : null;
