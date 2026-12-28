import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';

type Issue={why:string; caption:string; visual:string};
const issues:Record<string,Partial<Record<1|2|3,Issue>>>={
 care_01:{
  1:{why:'旧图明确写整袋泡水20分钟，忽略运输袋破损、鱼呼吸异常和先确认已循环隔离缸；固定分钟数不是所有运输情境的安全指令',caption:'1. 准备隔离缸并核对水温',visual:'已循环、过滤和供氧的独立隔离缸、密封运输袋旁温度对照与鱼呼吸观察；不出现20分钟计时或直接进入原有鱼群'},
  2:{why:'旧图对所有鱼默认开袋加接收缸水，没有区别短途干净袋水与长途氨积累或大盐度差异；长期在开袋运输水中过水可能提高氨风险',caption:'2. 按运输情况选择过水方式',visual:'清洁独立观察容器旁用运输时间、袋水与鱼呼吸作条件判断；只在短途且水质合适时展示温和少量兑水，不要把开袋兑水画成长途通用操作或固定三次'}
 },
 care_02:{
  2:{why:'原图明确要求浅粉色化学药浴5分钟，现行指南仅隔离观察并反复复检，不允许按颜色或固定时间做通用强氧化剂消毒',caption:'2. 单独隔离观察并复检夹带物',visual:'透明洁净的独立水草隔离容器，逐叶观察叶背和根系、查看小蜗牛及卵团并手动移除；不出现粉色药水、任何药剂、计时器或5分钟'},
  3:{why:'原图强制清水漂洗3遍后直接入缸，未展示当前要求的入缸前再次复查卵团/根系并弃隔离水；固定次数给错误保证',caption:'3. 复查叶背和根系后入缸',visual:'种植前在浅色盆中轻柔检查叶背根部和卵团，干净除氯水冲洗后植入主缸，隔离容器的旧水另行弃掉；不画必须3遍或药水残留'}
 },
 care_05:{1:{why:'旧画直接教用户将装温水塑料瓶放在缸中，但现行指南的第一步必须测温并确认停电后加热/过滤/供氧受影响范围；温水瓶属于已废弃的应急配方',caption:'1. 测量水温并检查停机设备',visual:'鱼缸外可靠的温度计与安全观察设备状态：温度读数、停电的加热器、滤泵和供氧确认；绝不出现温水塑料瓶、热水入缸、统一18°C线'}},
 care_03:{
  1:{why:'旧图宣称固定开缸天数/清水即安全，不能代替硝化证据',caption:'1. 除氯并运行过滤供氧',visual:'已正确除氯的新鱼缸、正常运转的过滤和气泡，不能出现三天倒计时'},
  2:{why:'旧图含无证据统一氮源用量/固定等待天数',caption:'2. 记录无鱼氮源和水质变化',visual:'无鱼缸旁标记的氨、亚硝酸盐测试工具，无固定剂量文字'},
  3:{why:'旧图将固定天数或清水视为可入鱼条件',caption:'3. 复测氨和亚硝酸盐',visual:'复测氨和亚硝酸盐的水样/记录；不出现无检测直接入鱼'}
 },
 care_04:{
  1:{why:'旧图写固定禁食而非先查鱼呼吸和过滤',caption:'1. 检查鱼的呼吸与供氧',visual:'观察鱼是否浮头，过滤和水面供氧正常，不是固定禁食'},
  2:{why:'旧图写必须换1/4水，未核对测值和水源',caption:'2. 检测氨、亚硝酸盐与水源',visual:'检测水质和对照处理过的原水，不显示固定百分比换水'},
  3:{why:'旧图写直接自来水冲洗滤棉等不安全动作',caption:'3. 按检测结果处理并复查',visual:'水质记录、稳定供氧和复查，不展示未经判断的自来水冲洗滤材'}
 },
 care_06:{3:{why:'旧图猛烈瀑布水流和固定抬高出水口，未考虑斗鱼等缓流鱼及正常泡巢',caption:'3. 温和调整水流并复查水质',visual:'轻微水面波纹和氨/亚硝酸盐复查，不要强力瀑布或固定厘米标尺'}},
 care_07:{
  1:{why:'旧图文字要求固定遮光3天，植物及水质风险未评估',caption:'1. 检查呼吸、供氧与水质',visual:'绿水缸、适度水面供氧、氨和亚硝酸盐检测，不出现遮光三天'},
  2:{why:'旧图要求最大流量/强冲击打氧',caption:'2. 排查光照和投喂',visual:'阳光直射、灯具时长及残饵观察，不用黑色密封遮光或最大水流'},
  3:{why:'旧图把UV灯装入开放过滤槽，存在紫外线暴露风险',caption:'3. 按需用封闭UV并复测',visual:'完全封闭的专用UV澄清器外壳与水路、水质复测，不出现裸露UV灯管'}
 },
 care_08:{
  3:{why:'旧图直接放黑壳虾和工具鱼，绕过混养判断',caption:'3. 复查光照、投喂与营养盐',visual:'核对灯光、残饵与硝酸盐/磷酸盐的简洁观察画面，不新增鱼虾螺'}
 },
 care_09:{
  3:{why:'原图图注“换少量温水，关灯静养”与权威步骤需要温度匹配、已除氯的水和实际水质判断不一致；画面只显示关灯，容易把“温水”误读为额外加温且遗漏水质/供氧复核',caption:'3. 检查水质，按结果处理',visual:'原系列水彩：浮头待排查鱼缸旁水温/氨及亚硝酸盐记录、运行的气石、适温除氯水条件性补入；不得画直接倒热水、强制固定百分比或关掉供氧'},
 },
 care_10:{
  1:{why:'旧原图直接画“30°C”并写加温至30度，当前权威步骤明确只有鱼种适温允许才稳定在24–26°C附近，禁止统一升温30°C',caption:'1. 先确认鱼种适温并维持稳定',visual:'温度计和鱼种适温区间对照的淡彩场景，不出现30°C必达或直接调高温度旋钮'},
  2:{why:'原图直接向主缸倒入一勺无碘盐，既无盐度测量、鱼种/植物耐盐判断，也不能对应当前4–5g/L且7–10天仅耐盐淡水鱼适用的条件',caption:'2. 仅对耐盐鱼评估规范盐处理',visual:'耐盐判断和测量标注的独立记录板，强调鱼种/植物适用性与来源复核；禁止一勺盐直接倒缸、无测量随意用盐'},
  3:{why:'原图写“换水吸走脱落虫体”，把残渣/附着虫囊的隔天清理误画成虫体脱落后换水，遗漏周期和适温除氯补水条件，属于与当前操作重点不同的旧步骤',caption:'3. 隔天吸除底部残渣并安全补水',visual:'原系列细线水彩：虹吸底部有机残渣、记录隔天复查，必要补入已除氯适温水；不画必然靠换水移除可见寄生虫或能单独治愈'}
 },
 care_11:{
  1:{why:'原图固定把所有烂鳍鱼捞入独立药盒，不评估追咬/锐物/水质与伤口进展；当前只在持续攻击或快速恶化时选择成熟稳定隔离缸',caption:'1. 先观察鳍损伤并排查追咬锐物',visual:'观察鳍缘、造景锐角、其他鱼追咬的原系列水彩，必要时才示意正常过滤供氧的已循环隔离缸，不画统一捞鱼小药杯'},
  2:{why:'原图明确写“滴入微量黄粉药浴”，实际用黄色未知浓度液体；当前第二步只检查氨、亚硝酸盐、水温和过滤，禁止无诊断按颜色估药',caption:'2. 测水质并分步处理异常',visual:'氨/亚硝酸盐水质检测、温度计和过滤状态核对；严禁黄色药液、滴管、无标签药浴或固定药量'},
  3:{why:'原图写“主缸换水三分之一”，而现行第三步是侵蚀加重时咨询水生动物兽医、尽可能做病原培养与药敏，并非强制固定比例换水',caption:'3. 持续恶化时联系水生动物兽医',visual:'鱼鳍病变进展记录、联系水生动物兽医或实验室诊断的场景，禁止统一换1/3水或未确诊直接下药'}
 },
 care_12:{
  1:{why:'原图把“浅水盒静养”作为所有异常浮力鱼的必选操作；现行只在追咬、强流或无法休息时才用水质/温度匹配且过滤供氧稳定的容器，不可固定浅水深',caption:'1. 稳定供氧并按需要减少挣扎',visual:'鱼鳃持续浸没、正常供氧、鱼可安全休息；只在必要时画同水质的隔离容器，不画固定浅水盒'},
  2:{why:'原图仅画打叉的“彻底断食3天”，没有呈现现行第二步必须核对氨/亚硝酸盐、温度、设备和气体过饱和的检测行动；否定旧法不等于教会新法',caption:'2. 测水质并核对近期设备变化',visual:'水质氨/亚硝酸盐测量、温度计和曝气/进水设备安全观察，可能的鳍部微气泡观察；不写固定禁食三天'},
  3:{why:'原图写“喂熟豌豆泥”并画勺喂，旧“万能通便”假设与现行仅部分fancy goldfish、且确实因表面吞气关联才选适宜下沉饲料及必要兽医影像检查的规则冲突',caption:'3. 按鱼种核对摄食线索并求助检查',visual:'部分圆身金鱼的表层摄食观察和品种适宜的下沉饲料条件性选择、持续恶化记录或兽医影像咨询；禁止豌豆泥万能疗法'}
 },
 care_13:{
  1:{why:'原图隔离加泻盐并撒盐，现行仅要求必要时稳定隔离与曝气，未支持统一盐疗',caption:'1. 先观察隔离需求并保持稳定供氧',visual:'原系列水彩：浮鳞鱼在水质相近且有曝气的安静隔离缸；无盐罐与撒盐药浴'},
  2:{why:'原图恒温28°C与现行按鱼种适温、检测水质矛盾',caption:'2. 检查水质并核对鱼种适温',visual:'温度计和氨/亚硝酸盐检测，供氧正常；无固定28°C治疗设定'},
  3:{why:'原图直接滴蓝色抗菌药浴，现行要求培养药敏或专业诊断前不经验性下药',caption:'3. 异常持续时尽快联系专业诊断',visual:'症状进展记录与兽医实验室，不画无诊断直接药浴'}
 },
 care_14:{
  1:{why:'原图每天换水1/5，现行首先区分单眼双眼和眼表眼内，固定比例换水无病因前提',caption:'1. 记录单眼双眼与眼部表现',visual:'鱼在水中观察眼部、拍摄记录；无固定换水1/5'},
  2:{why:'原图捞出鱼用棉签涂眼膏，伤眼且未检查水质、外伤和气体过饱和',caption:'2. 检查水质和眼部受伤诱因',visual:'观察鱼眼、氨/亚硝酸盐检测、管路与锐角观察；不直接棉签涂眼'},
  3:{why:'原图把关强光当眼病第三步，但现行要求持续/双眼/恶化时专业诊断及必要培养药敏',caption:'3. 恶化时求助兽医并确认病因',visual:'病眼记录与水生动物兽医诊断，无关灯万能疗法'}
 },
 care_15:{
  1:{why:'原图用镊子夹鱼体寄生虫，现行强调记录擦身水质，禁止自行拔除附着物',caption:'1. 记录擦身和水质异常',visual:'鱼在水中擦身、氨亚硝酸盐检测、可疑附着物拍照；无镊子接触鱼体'},
  2:{why:'原图往过滤器直接浇驱虫药，现行须先专业湿片显微确认',caption:'2. 反复擦身时做湿片或显微检查',visual:'鱼病实验室显微镜与皮肤鳃湿片，不往过滤器下药'},
  3:{why:'原图换水放活性炭作固定收尾，现行按病原与制剂标签制定疗程及滤材处理',caption:'3. 确认病原后按具体方案处理并复查',visual:'专业诊断和具体产品标签及复测记录，不画固定换水/加活性炭'}
 },
 care_22:{
  1:{why:'原图加热到26–28°C，现行先检测水质温度并按物种适温，仅实测异常才纠正',caption:'1. 检测水质与供氧并记录夹鳍状况',visual:'夹鳍鱼、水质测试和温度记录，不转加热旋钮至固定温度'},
  2:{why:'原图统一换水1/5，现行仅纠正确认的环境异常，不盲目固定换水比例',caption:'2. 仅针对测出的环境异常渐进纠正',visual:'按测值渐进纠正水质并复测，不固定1/5标线'},
  3:{why:'原图关灯停食48小时，现行需复查并在持续症状时专业检查，不统一禁食或关灯',caption:'3. 观察进展，持续异常时专业检查',visual:'观察鱼呼吸体态和兽医求助，保持必要过滤供氧，无48h停食计时'}
 },
 care_23:{
  1:{why:'原图离水棉签蘸碘伏点涂白毛病灶，现行先观察病灶记录并减少抓捞伤害',caption:'1. 在水中记录棉絮状病灶变化',visual:'鱼在水中观察白毛、拍照记录，无离水棉签药物点涂'},
  2:{why:'原图隔离盒直接滴甲基蓝药水，现行先检查水质并专业湿片区分真菌细菌',caption:'2. 检查水质并请专业人员辨别病原',visual:'氨亚硝酸盐检查与显微病原鉴别，无未诊断甲基蓝药液'},
  3:{why:'原图恒温28°C真菌自然脱落，现行按鱼种适温且须确诊后定向治疗，不保证自行脱落',caption:'3. 确认病因后按鱼种与产品标签处理',visual:'物种适温记录、病原检查与产品标签，禁止固定28°C或必然自愈图示'}
 },
 care_24:{
  1:{why:'原图统一禁食3天，现行记录食欲体况排便和清理残饵而非固定禁食',caption:'1. 观察食欲、体况与排便模式',visual:'观察食欲、白色细丝便及体况变化，不画统一3天停食'},
  2:{why:'原图换水1/4并升温28°C，现行检测水质与温度并按物种需要处理，不固定量温',caption:'2. 检查水质与近期饲养变化',visual:'水质温度检测和喂食变化记录，禁统一换水1/4及28°C'},
  3:{why:'原图稀释大蒜汁抑菌调理，现行持续消瘦拒食应做专业消化道诊断',caption:'3. 持续异常时做专业消化道检查',visual:'兽医显微检查与病鱼变化记录，不喂大蒜汁当通用疗法'}
 },
 care_16:{
  1:{why:'旧图把怀孕母鱼立即捞进狭小繁殖盒作为必需',caption:'1. 观察母鱼和水质',visual:'母鱼在主缸自由游动，观察呼吸与追咬和水质，不拿网捞母鱼'},
  2:{why:'旧图只在封闭小盒内放水草，继续强制关母鱼',caption:'2. 布置鱼苗躲藏区',visual:'主缸里的莫斯或细密浮草根、躲藏幼鱼，不是小盒子里关着母鱼'},
  3:{why:'旧图规定产后立即捞走母鱼并把幼鱼留盒',caption:'3. 视风险保护鱼苗',visual:'已经稳定运转的幼鱼安全育苗区和柔和过滤，母鱼保持自由活动，不强制二次捞鱼'}
 },
 care_18:{
  1:{why:'旧图把受伤弱鱼一律塞进悬浮小育苗盒，当前指南首先需按鱼种选安全隔板或成熟独立隔离缸并检查伤情；小盒不保证空间、水流及安全',caption:'1. 先安全隔开并检查伤情',visual:'简洁水彩：鱼缸内安全的透明隔板分开两条鱼、或已循环独立隔离缸；温和观察伤鱼鳍鳞、呼吸，不画把鱼关入狭小育苗盒或强制高蛋白投喂'},
  2:{why:'旧图强调伸手彻底翻动所有沉木造景并承诺领地记忆完全重置，但现行第二步必须先核对鱼种相容、体型与空间，造景调整不能修复不相容',caption:'2. 核对鱼种相容与攻击原因',visual:'在安全分隔的鱼缸旁直观比较两种鱼体型、适合空间和混养判断；不画伸手彻底拆缸、鱼种立刻和好或只靠石头沉木解决冲突'}
 },
 care_17:{1:{why:'旧图强制把熟蛋黄调成水，忽略卵黄囊吸收、平游时机及物种口径差异',caption:'1. 确认平游并选择适口饵料',visual:'自由平游的小鱼苗与微型饲料选项，先确认鱼种、卵黄囊和口径；无熟蛋黄、固定第2天或统一剂量'}},
 care_19:{
  2:{why:'原画直接用流动自来水冲洗一整片滤棉，没有说明只有经确认完全独立的纯机械预滤棉才可这样清洗；现行指南强调滤棉可能兼任生物过滤，不能仅凭颜色/位置用自来水强洗',caption:'2. 先确认滤棉用途，再选清洗方式',visual:'保持原系列淡彩和顶部细框：两类滤棉按实际用途区分；兼任生物过滤的滤棉在原缸老水盆里轻柔漂洗，纯机械预滤棉仅在已确认和说明允许时清理；不画所有滤棉直接对水龙头冲洗'}
 },
 care_20:{
  1:{why:'原图明确画出并标注“换水1/3”，旧指南曾强制外出前48小时换三分之一水；新指南必须按水质和已计划的正常维护决定换水，不能临行强制翻缸',caption:'1. 按水质和原计划维护并检查设备',visual:'同系列细线水彩：鱼缸旁温度计、过滤/供氧运行观察和适量正常清理残饵；不要画固定换水1/3、30%容量或48小时倒计时'},
  3:{why:'原图写“定时器控制5小时光照”且绘5h计时器，和适用鱼缸既定光周期、照料人巡查及应急设备检查的第三步不符',caption:'3. 验证光照定时与照料应急联络',visual:'适用鱼缸的正常昼夜定时器、过滤和供氧设备外观、照料人的巡查备忘；不出现一律5小时/5h/必然绿水的图示'}
 },
 care_21:{
  1:{why:'旧图写敞口晾水24小时等于除氯，不能可靠去氯胺',caption:'1. 正确处理氯与氯胺',visual:'新水容器、适合氯和氯胺的调理剂、测试工具，不能画晾水24小时'},
  2:{why:'旧图要求所有鱼缸固定换掉1/4旧水',caption:'2. 按检测决定换水量',visual:'温和虹吸残饵及水质记录，不画统一换1/4水的容量标线'}
 },
 care_25:{
  1:{why:'旧图用湿纸巾捧鱼并按在强力过滤出口强制冲鳃',caption:'1. 必要时轻柔送回水中',visual:'确实跳缸的鱼使用湿手或光滑湿容器短时温柔送回适宜水中，不用纸巾或高压水流'},
  3:{why:'旧图要求所有跳缸鱼固定关灯静养24小时',caption:'3. 观察呼吸、伤口和水质',visual:'安静鱼缸里观察鱼呼吸、游姿和水质，不写固定24小时黑暗'}
 },
 care_26:{
  1:{why:'旧图病鱼悬在隔离盒水面上，画“隔离病鱼开启微打氧”，未展现现行步骤水质温度匹配、稳定充氧和减少反复捞取；画面可能误导把呼吸困难鱼保持离水',caption:'1. 稳定供氧并按情况安全隔离',visual:'原系列浅色细线水彩：鱼完全浸没在匹配水质、正常过滤和气石的安静隔离缸中观察呼吸；不要画病鱼高于水面、捞出停留或隔离当万能动作'},
  2:{why:'旧图直接滴黄色黄粉短时药浴，现行第二步优先测氨、亚硝酸盐、温度、供氧与残饵，无未确诊的药浴',caption:'2. 检查水质并处理有机负荷',visual:'温度/氨亚硝酸盐测试、正常曝气、按需虹吸残饵；无黄色滴管或药浴'},
  3:{why:'旧图第三步只写主缸换水吸净底部污物，现行Step3要求湿片或培养确认病原，兽医按药敏和鱼种决定治疗',caption:'3. 确认鳃病病原后再决定治疗',visual:'专业鱼病湿片显微检查与诊断/药敏记录，不画强制主缸换水替代确诊'}
 },
 care_27:{
  1:{why:'原图手指抓按凸眼鱼并在浅盆中捞取，标静水避光隔离；现行需保护眼部并用软网轻柔转入水质稳定无锐物的隔离缸，不能用手抓压眼部',caption:'1. 保护鱼眼并温和安排隔离',visual:'鱼在水中经柔软网具轻柔转入匹配水质、持续供氧的安静医院缸，无手指按压鱼头或浅盆强制隔离'},
  2:{why:'旧图直接往鱼缸加泻盐消肿，现行Step2首先排查气体过饱和、微气泡、水泵进水，禁止未查原因统一加盐',caption:'2. 排查气泡病与设备环境线索',visual:'鱼眼/鳍微气泡观察、泵管进水与充分曝气检查，不画泻盐勺或直接撒盐'},
  3:{why:'旧图直接滴广谱水溶抗菌药浴，现行按单眼双眼、全身状态与兽医湿片/培养决定是否治疗',caption:'3. 按眼部进展决定是否专业检查',visual:'单眼双眼症状进展记录，水生动物兽医检查/培养依据，不画未确认病因的黄色药浴'}
 },
 care_28:{
  1:{why:'原图直接缓慢升温到26–28°C，现行Step1应先测氨/亚硝酸盐/pH/温度并观察摇摆范围，未经测量不得升温',caption:'1. 先测水质并记录异常范围',visual:'鱼摇摆体征记录、氨亚硝酸盐pH温度测试，温控器保持不动，不画固定升温26–28'},
  2:{why:'旧图添加水族千分之二粗盐，现行Step2仅针对实际测到的参数偏差渐进纠正，反对把2g/L盐当所有胎生鳉治疗',caption:'2. 按具体鱼种与实测偏差调整',visual:'物种适温适pH的水质核对与渐进更换合适已除氯水，不画统一2g/L撒盐'},
  3:{why:'旧图仅“检测并缓慢回调水质pH”且画固定7.2–7.5pH色阶；现行Step3要水质正常仍摇摆时专业诊断，不套固定pH范围',caption:'3. 水质恢复仍异常时咨询专业诊断',visual:'水质正常记录、鱼持续异常游姿及兽医或鱼病实验室判断，无所有鱼pH7.2–7.5定值'}
 },
 care_30:{
  1:{why:'原图严格停食排肠道气体，且画胃肠和空勺，现行Step1应记录游姿、腹胀、呼吸、设备和摄食历史，不机械禁食',caption:'1. 记录异常游姿与伴随症状',visual:'头朝下鱼的姿势变化、呼吸、腹部与观察记录，不画停食排气万能疗法'},
  2:{why:'原图加热到28°C促进胃肠蠕动，现行Step2应按鱼种适温测水质、气体过饱和与设备异常，不统一升温',caption:'2. 检查水质、温度与设备',visual:'氨亚硝酸盐检测、鱼种适温和泵/管路/曝气核验，禁固定28°C加热'},
  3:{why:'原图统一喂煮熟去皮豌豆泥，现行仅部分吞气相关fancy goldfish可试物种适宜下沉饲料，其他鱼需诊断',caption:'3. 按鱼种评估摄食和持续浮力异常',visual:'部分圆身金鱼条件性适配下沉饲料或兽医影像检查，不画万能豌豆泥通便'}
 },
 care_31:{
  1:{why:'原图滴流法极慢换水1/3作为固定起手，现行先检测氨亚硝酸盐并仅对实测异常分步纠正，不规定1/3',caption:'1. 检测幼鱼水质与氧合',visual:'幼鱼、氨亚硝酸盐检测、轻柔曝气，异常才逐步安全换水，无固定换1/3滴流'},
  2:{why:'原图维持千分之二微盐环境，现行Step2水质稳定但持续夹尾应专业鳃/皮肤湿片排寄生虫，不默认加盐',caption:'2. 夹尾持续时安排专业湿片检查',visual:'水生动物兽医或实验室显微湿片和幼鱼观察，无0.2%统一撒盐'},
  3:{why:'原图“每日吸尽死卵与残余活饵”，画猛烈吸底和幼鱼周围污物；现行Step3应兼顾温和供氧、过滤、密度与依物种适温及时清洁，不能强吸尽误伤鱼苗',caption:'3. 温和清除残饵并保持育苗环境',visual:'细口低流量吸管轻柔清理育苗缸的残饵和死鱼，鱼苗安全避开，过滤供氧正常，不写每日吸尽死卵'}
 },
 care_32:{
  1:{why:'旧画仅显微镜下挑出寄生虫/线虫，和现行首步记录鱼食欲、背肌消瘦、体况、粪便及群发情况不符，容易提前确诊内寄',caption:'1. 记录体况变化与进食排便',visual:'消瘦鱼在缸里被观察，体态前后记录与摄食排便情况，不画初步观察即夹出“确诊虫体”'},
  2:{why:'旧图直接将“Metronidazole”甲硝唑滴入饲料，现行Step2应先专业湿片、组织学或培养区分病因，不能未证实先用抗菌/抗原虫药',caption:'2. 联系专业检查并辨别内寄与慢性感染',visual:'水生动物兽医/显微湿片和样本送检，不往饲料加甲硝唑'},
 },
 care_33:{
  1:{why:'旧图先提供密植水草暗光静养而未观察是否真正临产异常，和现行Step1优先核对呼吸、游动、进食、是否已产鱼苗及持续追咬不同；旧序号图会替代排查',caption:'1. 观察母鱼状态并确认是否异常',visual:'胎生鱼母鱼在原缸游动，周围自然水草与观察记录，对比呼吸与是否已有幼鱼，不能假设难产或要求暗光固定静养'},
  2:{why:'旧图“注入微量2度温差新水刺激”，主动制造温差诱产；现行Step2明确禁止人为温差及无异常强制换水',caption:'2. 检查水质并稳定鱼种适温',visual:'温度计、过滤和供氧正常，水质氨亚硝酸盐测量，禁2°C人为温差催产或固定换水'},
 },
 care_34:{
  1:{why:'旧图暗示直接用仪器探测带电水体，电击风险',caption:'1. 记录体态并检查设备外观',visual:'鱼体态记录、观察过滤和设备外观，不把手或仪表探针插入带电水体'},
  2:{why:'旧图把维生素/骨粉补充剂当作脊柱弯曲治疗',caption:'2. 核对日粮和生长记录',visual:'核对鱼饲料包装、食欲和年龄的记录，不喂骨粉或维生素治疗'},
  3:{why:'原画仍有明显喷淋射流，旧指南要求一律调小过滤出口并统一沉底投喂；新指南应仅在实际游泳/摄食困难时按鱼种设置局部缓流，不减全缸过滤与供氧',caption:'3. 按需设置缓流觅食区并保持供氧',visual:'原系列细线淡彩鱼缸：真实受限鱼可在水草或沉木后形成的局部缓流区获取符合其食性的食物；正常过滤与轻微水面气体交换可见；不画关闭过滤、强喷淋、统一沉底饲料或完全治好脊柱'}
 }
};
const source=fs.readFileSync('src/pages/CareEncyclopedia.tsx','utf8');
for(const key of ['care_01','care_02','care_05','care_18','care_03','care_04','care_06','care_07','care_08','care_16','care_17','care_21','care_25','care_34']){
 assert.ok(source.includes(`topic.id === '${key}'`)||source.includes(`topic.id !== '${key}'`),`image hold UI disappeared ${key}`);
}
assert.ok(source.includes('topic.id !== \'care_16\'')&&source.includes('topic.id !== \'care_07\''),'global withheld figure rendering rule missing');
const pendingWarning=new Set<string>();
// These original paintings were visually checked against the current action.
// Their scene/caption match does not imply expert or user aesthetic approval.
const sourceAlignedOriginals=new Set(['care_20:step_2','care_18:step_3','care_05:step_2','care_05:step_3','care_02:step_1','care_01:step_3','care_06:step_1','care_06:step_2','care_17:step_2','care_17:step_3','care_08:step_1','care_08:step_2','care_09:step_1','care_09:step_2','care_19:step_1','care_19:step_3','care_21:step_3','care_25:step_2','care_32:step_3','care_33:step_3']);
const sha=(path:string)=>createHash('sha256').update(fs.readFileSync(path)).digest('hex');
const entries=latestCareGuides.flatMap(g=>g.steps.map(st=>{
 const n=st.step as 1|2|3;
 const issue=issues[g.id]?.[n];
 const key=`${g.id}:step_${n}`;
 const state=issue?'confirmed_caption_conflict_withheld':g.id==='care_29'?'new_candidate_visual_signoff_pending':sourceAlignedOriginals.has(key)?'source_aligned_original_retained':'visible_audit_not_complete';
 const path='public'+st.imageUrl;
 assert.ok(fs.existsSync(path),`missing ${path}`);
 return {
  key,guideId:g.id,guideTitle:g.title,step:n,
  canonicalTitle:st.title,canonicalHow:st.how,canonicalWhy:st.why,
  sourceImagePath:path,sourceImageSha256:sha(path),
  imageStatus:state, currentUiImageShown:state!=='confirmed_caption_conflict_withheld',
  needNewArt:!!issue,needsUserVisualSignoff:!!issue||g.id==='care_29',
  priorityForContinuedSourceAudit:pendingWarning.has(g.id),
  reason:issue?.why??(g.id==='care_29'?'三张Antigravity安全新图已在本地显示，但原系列画风尚未得到用户最终认可':sourceAlignedOriginals.has(key)?'已直接检查原画动作、编号图注与现行指南匹配；仍不等于用户视觉认可或专业签审':'尚未做原图逐张与当前权威文案的完整人工视觉比对，不推断正确或错误'),
  proposedChineseCaption:issue?.caption??null,
  imageBrief:issue?.visual??null,
  sourceStatus:'care_action_candidate_not_approved'
 };
}));
assert.equal(latestCareGuides.length,34);
assert.equal(entries.length,102);
const counts={guides:34,allStepImages:102,confirmedWithheld:entries.filter(x=>x.imageStatus==='confirmed_caption_conflict_withheld').length,newCandidateVisualHold:entries.filter(x=>x.imageStatus==='new_candidate_visual_signoff_pending').length,visibleAwaitingImageAudit:entries.filter(x=>x.imageStatus==='visible_audit_not_complete').length,verifiedReusableOriginals:entries.filter(x=>x.imageStatus==='source_aligned_original_retained').length,sourceActionCandidates:203,sourceActionHumanApproved:0};
assert.deepEqual([counts.confirmedWithheld,counts.newCandidateVisualHold,counts.visibleAwaitingImageAudit,counts.verifiedReusableOriginals],[79,3,0,20]);
assert.equal(counts.confirmedWithheld+counts.newCandidateVisualHold+counts.visibleAwaitingImageAudit+counts.verifiedReusableOriginals,102);
for(const g of Object.keys(issues))assert.equal(entries.filter(x=>x.guideId===g&&x.needNewArt).length,Object.keys(issues[g]).length);
// Covers are separate from the 34 × 3 step-image denominator. Preserve
// their original hashes and include them in the same final artwork batch.
const supplementalCoverHolds=[{
 guideId:'care_02',
 sourceImagePath:'public/care-guides-handdrawn/covers/02_plant_dip_disinfection_cover.jpg',
 sourceImageSha256:sha('public/care-guides-handdrawn/covers/02_plant_dip_disinfection_cover.jpg'),
 currentUiImageShown:false,
 reason:'旧封面写水草消毒并描绘粉色药浴，与当前以检查和隔离复检为先的水草指南冲突',
 proposedChineseTitle:'水草隔离检查',
 imageBrief:'保留原系列封面纵向书法、浅色水彩线条与留白；绘浅色检查盆、叶背、根系、手动移除卵团，不能画粉色药浴或药剂',
 sourceStatus:'original_archived_art_unapproved'
}];
// Keep the lit/submerged-heater handling cue out of the card before a new
// authentic watercolor cover is approved.
supplementalCoverHolds.push({
 guideId:'care_05',
 sourceImagePath:'public/care-guides-handdrawn/covers/05_temperature_drop_cover.jpg',
 sourceImageSha256:sha('public/care-guides-handdrawn/covers/05_temperature_drop_cover.jpg'),
 currentUiImageShown:false,
 reason:'旧封面人物把发光的加热棒握在水里，易使用户误以为通电时可以徒手接触浸水设备，存在设备与用电安全误导',
 proposedChineseTitle:'水温骤降应急',
 imageBrief:'同原系列竖向书法和透明水彩，只画温度计、缸外保温与断电设备安全检查；无人伸手入水碰带电加热棒，也不画热水瓶',
 sourceStatus:'original_archived_art_unapproved'
});
assert.ok(source.includes("if (topic.id === 'care_02') return '';"),'old chemical-dip cover must be hidden in actual Care card');
assert.ok(source.includes("if (topic.id === 'care_05') return '';"),'old lit-heater cover must be hidden in actual Care card');
const report={
 schemaVersion:1,
 lastReviewedAt:'2026-10-30',
 policy:'DO NOT GENERATE OR REPLACE IMAGES IN CHATGPT. Finish source/photo audits and consolidate exactly one Antigravity batch prompt only when every affected guide and image is confirmed.',
 sourceOfTruth:'src/data/latestCareGuideCatalog.ts',
 iconographyReference:'evaluation/product/care29-style-reference/original-8-reference-manifest.json',
 contactSheet:'evaluation/product/care29-style-reference/original-8-reference-contact-sheet.jpg',
 noImageGenerationRequested:true,
 batchPromptState:'READY_ONE_ANTIGRAVITY_CANDIDATE_BATCH_79_STEPS_2_COVERS_USER_SIGNOFF_REQUIRED',
 finalAestheticSignoff:'USER_ONLY_NOT_AUTOMATIC',
 originalUnsafeCare29Archives:[1,2,3].map(i=>({path:`public/care-guides-handdrawn/29_whirling_disease_step_${i}_1x1.jpg`,sha256:sha(`public/care-guides-handdrawn/29_whirling_disease_step_${i}_1x1.jpg`),status:'retired_unsafe_archive_not_counted_as_active_102'})),
 supplementalCoverHolds,
 counts,
 pendingWarningGuideIds:[...pendingWarning].sort(),
 entries
};
const grouped=Object.keys(issues).sort().map(id=>{
 const g=latestCareGuides.find(x=>x.id===id)!;
 const lines=entries.filter(x=>x.guideId===id&&x.needNewArt).map(x=>`  - Step ${x.step}: **${x.reason}**; replacement caption: \`${x.proposedChineseCaption}\`; illustration: ${x.imageBrief}; original: \`${x.sourceImagePath}\` (sha256 \`${x.sourceImageSha256}\`)`);
 return `### ${id} — ${g.title} (${lines.length} replacement drawings)\n${lines.join('\n')}`;
});
const extraCoverMd=supplementalCoverHolds.map(c=>`- \`${c.guideId}\`: **${c.reason}**；原图 \`${c.sourceImagePath}\` (sha256 \`${c.sourceImageSha256}\`)；当前 UI 已隐藏，重绘标题 \`${c.proposedChineseTitle}\`。画面要求：${c.imageBrief}。保留源文件并纳入最终唯一 Antigravity 批次。`).join('\n');
const md=`# Aqua 34指南·教学图冲突与Antigravity统一生图待办（唯一清单）\n\n**2026-10-30 本地审计。禁止ChatGPT直接生成图片、替换旧图或把加载成功当作风格验收。**\n\n## 统计（不是医学或视觉审批率）\n\n- 34 篇指南、102 个当前步骤配图位置；**${counts.confirmedWithheld}张确认与改过的步骤冲突，已在现有双语UI停用，等待原系列重画**。\n- **${counts.newCandidateVisualHold}张 care_29 新JPG已在本地启用，但尚待用户原系列画风最终验收**；其历史误治疗JPG独立归档，不额外算作102张。\n- **${counts.verifiedReusableOriginals}张原图已逐张核对现行操作和原画图注，可保留**；这不是专业签审或用户审美认可。\n- **${counts.visibleAwaitingImageAudit}张仍需逐张人工审查图文对应性**；即使指南警示专项通过，也不等于对应图片已经通过视觉审计。\n- 203 条养护操作仍为候选证据，**0条正式人工签审**，与生图审批分离。\n\n## 已确认需要重画（${counts.confirmedWithheld}张，原文件全部保留）\n\n${grouped.join('\n\n')}\n\n## 额外封面待重画（不计入102张步骤图）\n\n${extraCoverMd}\n\n## 候选图需做的事\n\n- \`care_29\` Step 1–3：三个新的Antigravity JPG已经启用，技术加载检查通过；只做真实原系列并排视觉比对，**如用户认可不重复生成**。严禁恢复旧15cm/1⁄3换水/维生素B图片或早前扁平SVG。\n\n## 全部34篇结尾提醒已完成专项核验，仍有其他图片待审\n\n- 34篇中英文结尾提醒均已通过专项浏览器检查；\`care_34\` 的三张历史步骤图都已比对并撤下，其他图片继续逐张核对。\n- 其余${counts.visibleAwaitingImageAudit}张 \`visible_audit_not_complete\` 并非“错误图”，也**不是已确认正确**；先对照当前中英文 \`title/how/why\` 和真实图片文字，再决定保留或补充重画，不做盲目整库生图。\n\n## 原画风参考与统一产物规则\n\n- 读取 \`evaluation/product/care29-style-reference/original-8-reference-manifest.json\` 中8张**真实原图**，配合 \`original-8-reference-contact-sheet.jpg\` 横向比对；不得只凭“日系水彩”四字自创画风。\n- 约 412×561 竖向画幅，白底、顶部细黑矩形画框、稀疏的铅笔描边与极浅透明水彩、单个主要操作场景；下方留白并写简洁醒目的**准确中文编号说明**。不要全幅厚涂、扁平SVG、卡通UI、复杂拼贴、渐变或多余元素。\n- 所有新作品以**新文件名**保存，保留历史文件及sha256；文字内容严格对应当前权威步骤。不允许把错误治疗图仅在旁边加提示后重新展示。\n- 等全部剩余图片的图文冲突核查完成，再**一次生成单份可复制的Antigravity批量提示词**；不提前逐批生图，不把待审图混入必须重画清单。\n- 生成成果必须逐张做文字正确性、原系列同风格、中文文字可读性及中英文页面步骤匹配验证；最终视觉认可属于用户。\n\n## 机器可读资产账\n\n完整102项、每个原文件sha256/当前状态/需重画原因/新图主题/中文文案：\`evaluation/product/care-illustration-remediation-registry.v1.json\`。运行 \`npm run test:care-illustration-inventory\` 检测源图与清单是否漂移；需要同步清单时使用 \`npm run build:care-illustration-inventory\`。\n`;
const jsonPath='evaluation/product/care-illustration-remediation-registry.v1.json';
const mdPath='evaluation/product/care-illustration-remediation-registry.v1.md';
if(process.argv.includes('--write')){
 fs.writeFileSync(jsonPath,JSON.stringify(report,null,2)+'\n');
 fs.writeFileSync(mdPath,md);
 console.log('CARE_IMAGE_INVENTORY_WRITTEN',JSON.stringify(counts));
}else{
 assert.deepEqual(JSON.parse(fs.readFileSync(jsonPath,'utf8')),report,'image registry out of date, regenerate with --write');
 assert.equal(fs.readFileSync(mdPath,'utf8'),md,'image review Markdown out of date, regenerate with --write');
 console.log('CARE_IMAGE_INVENTORY=PASS',JSON.stringify(counts),'0 generic-warning Guides unresolved; 0 unreviewed original step images; single Antigravity prompt may be authored, 3 Care29 visual candidates + 203 action signoffs remain pending');
}
