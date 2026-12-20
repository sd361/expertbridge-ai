import {pathList} from './phases.mjs';
import {keyOf} from './project-course.mjs';

// Original, synthetic arithmetic exercises. No file ingestion or external data.
export const notes=[];
function exercise(id,branch,phase,related,name,question,expression,hint){
 const route=pathList.find(s=>s.branch.id===branch&&s.phase.id===phase);
 const answer=hint.map(s=>'<bdi dir="ltr">'+expression+'</bdi><br>'+s);
 notes.push({id,branch,route,related,name,question,answer,
  source:['مسألة حسابية افتراضية','Synthetic numerical exercise']});
}
exercise('pack','relay','construction','rfq',
 ['كم حزمة نحتاج؟','How many packs?'],
 ['يضم مختبر افتراضي 7 طاولات، على كل طاولة 3 نماذج ريليه. تُباع النماذج في حزم من 5. كم حزمة تكفي؟','A virtual lab has 7 benches with 3 relay models each. Models are sold in packs of 5. How many packs cover the need?'],
 '7 × 3 = 21   ·   5 × 5 = 25',
 ['أربع حزم توفّر 20 نموذجاً فقط. نحتاج إلى خمس حزم ويتبقى أربعة نماذج.','Four packs supply just 20. Five packs leave four models spare.']);
exercise('repeat','relay','commissioning','quality',
 ['نسبة اجتياز المحاكاة','Simulation pass rate'],
 ['نجحت 27 محاولة من 30 في محاكي الريليه. أُعيدت ثلاث محاولات ونجحت اثنتان. كم كانت نسبة النجاح من أول مرة؟','A relay simulator passed 27 out of 30 trials. Two of the three retries passed. What was the first-pass rate?'],
 '27 ÷ 30 × 100 = 90%',
 ['نحسب المحاولات الأولى وحدها. تُسجّل إعادة الاختبار كمؤشر مستقل.','Only initial trials count for this measure. Report retry performance separately.']);
exercise('charts','pms','operation','resources',
 ['توزيع لوحات PMS','PMS dashboard allocation'],
 ['في محاكي PMS لدينا 18 رسماً بيانياً موزعة بالتساوي على 3 شاشات. أضفنا 6 رسوم. كم رسماً لكل شاشة بعد إعادة التوزيع؟','A simulated PMS dashboard shows 18 charts on 3 screens. Six more charts are added. How many per screen after equal redistribution?'],
 '(18 + 6) ÷ 3 = 8',
 ['ثمانية رسوم لكل شاشة، بزيادة رسمين عن التوزيع الأول.','Eight charts per screen, two more than before.']);
exercise('peak','pms','operation','earned',
 ['نسبة الذروة إلى المتوسط','Peak versus average'],
 ['أظهر محاكي إدارة القدرة ثلاث عينات متساوية المدة بقيم 12 و15 و18 kW. كم تزيد الذروة على المتوسط كنسبة مئوية؟','A power management simulator shows 12, 15 and 18 kW over equal intervals. How much higher is peak than average?'],
 '(12 + 15 + 18) ÷ 3 = 15 kW   ·   (18 − 15) ÷ 15 = 20%',
 ['المقام هو المتوسط 15. الفارق 3 kW يمثّل 20% منه.','The denominator is the 15 kW average. The 3 kW difference represents 20% of it.']);
exercise('slots','lab','commissioning','schedule',
 ['جدولة مختبر افتراضي','Virtual lab scheduling'],
 ['يستغرق التمرين 12 دقيقة. توجد محطتا تدريب متطابقتان و10 متدربين. ما أقل زمن إذا بدأ الاثنان معاً دون فواصل؟','A simulated exercise takes 12 minutes. Two identical seats serve ten learners. Find the shortest time with simultaneous starts and no breaks.'],
 '10 ÷ 2 × 12 = 60 min',
 ['تعمل المحطتان على خمس دفعات متتالية. لا يشمل التقدير زمن تبديل المستخدمين.','Five batches run in sequence. This estimate excludes time between learners.']);
exercise('budget','lab','construction','evaluate',
 ['مقارنة كلفة تراخيص المختبر','Lab licence comparison'],
 ['رخصة سنوية موحّدة بكلفة 360 أو رخصة فردية بكلفة 24 للمتدرب سنوياً. أين تتساوى الكلفة؟','A flat annual licence costs 360. Individual annual licences cost 24 each. Where do costs match?'],
 '360 ÷ 24 = 15',
 ['تتساوى الكلفتان عند 15 متدرباً بافتراض تساوي المزايا.','The costs match at 15 learners, assuming identical features.']);
exercise('energy','power','operation','measurement',
 ['الطاقة في حصتين','Energy over two classes'],
 ['يستهلك نموذج افتراضي قدرة ثابتة 2 kW لساعة ونصف، ثم 1 kW لنصف ساعة. ما الطاقة الكلية؟','A virtual load draws 2 kW for 1.5 hours and then 1 kW for 0.5 hours. What is the total energy?'],
 '2 × 1.5 + 1 × 0.5 = 3.5 kWh',
 ['نضرب القدرة في زمن كل فترة ثم نجمع الطاقتين.','Multiply power by time in each interval and sum both energy amounts.']);
exercise('saving','power','construction','change',
 ['نسبة خفض الاستهلاك','Reduction in consumption'],
 ['تعرض محاكاة خيارين يستهلكان 80 و68 kWh لنفس المهمة. ما الخفض مقارنة بالخيار الأول؟','Two simulations use 80 and 68 kWh for the same task. What reduction does the second offer relative to the first?'],
 '(80 − 68) ÷ 80 × 100 = 15%',
 ['الفرق المطلق 12 kWh. المقارنة النسبية تستخدم الخيار الأول أساساً.','The absolute difference is 12 kWh. The first option provides the percentage baseline.']);
exercise('median','instruments','commissioning','quality',
 ['الوسيط في عيّنة القياس','Median of a sample'],
 ['قراءات افتراضية بوحدة واحدة هي 11 و18 و10 و14 و12. ما الوسيط؟','A virtual sensor returns 11, 18, 10, 14 and 12 in the same unit. What is the median?'],
 '10, 11, 12, 14, 18',
 ['القيمة الثالثة بعد الترتيب هي 12، وتحيط بها قيمتان من كل جانب.','The third sorted value is 12 with two readings on either side.']);
exercise('range','instruments','operation','risk',
 ['مدى القراءات','Spread of readings'],
 ['لدينا مجموعتان من قراءات الحساسات في محاكاة. سجلت الأولى 7 و10 و13 والثانية 9 و10 و11. أي مجموعة أقل مدى؟','Two simulated sensor groups show 7, 10, 13 and 9, 10, 11. Which has the smaller range?'],
 '13 − 7 = 6   ·   11 − 9 = 2',
 ['المجموعة الثانية مداها 2. هذا الوصف وحده لا يكفي لتحديد الدقة.','The second range is 2. This statistic alone cannot establish accuracy.']);
exercise('queue','loops','commissioning','resources',
 ['توزيع تمارين الحلقات','Allocating loop exercises'],
 ['يوجد 23 تمريناً افتراضياً وأربعة فرق. ما أقرب توزيع متساوٍ من دون تقسيم التمرين؟','Twenty-three virtual loop exercises are shared across four teams. How can you balance the workload without splitting an exercise?'],
 '23 = 4 × 5 + 3',
 ['تحصل ثلاثة فرق على ستة تمارين وفريق واحد على خمسة.','Three teams get six exercises each. One team gets five.']);
exercise('table','controls','construction','scope',
 ['عدد حالات جدول المنطق','Truth table size'],
 ['لنموذج منطقي ثلاثة مدخلات مستقلة لكل منها حالتان. كم صفاً يشمل كل الاحتمالات؟','A logic model has three independent binary inputs. How many rows cover all possibilities?'],
 '2 × 2 × 2 = 8',
 ['كل مدخل ثنائي يضاعف عدد التركيبات. إضافة رابع يجعلها 16.','Each binary input doubles the combinations. A fourth input gives 16.']);
exercise('rate','controls','operation','terms',
 ['حجم بيانات محاكي','Simulator data volume'],
 ['يولّد برنامج تعليمي 5 سجلات في الثانية لمدة 8 دقائق. لو احتاج كل سجل 20 بايت، ما الحجم الخام؟','A teaching app creates 5 records per second for 8 minutes. Each record uses 20 bytes. What is the raw size?'],
 '5 × 8 × 60 × 20 = 48,000 B',
 ['الحجم 48 ألف بايت قبل إضافة أي بيانات وصفية أو ضغط.','The raw size is 48 thousand bytes before metadata or compression.']);
exercise('percent','valves','commissioning','quality',
 ['نقاط مئوية أم نسبة؟','Percentage points or percent?'],
 ['زاد موضع صمام على نموذج رسومي من 40% إلى 50%. ما الفرق بين الزيادة بالنقاط والزيادة النسبية؟','A graphical valve model changes from 40% to 50%. How do the percentage-point and relative changes differ?'],
 '50 − 40 = 10   ·   10 ÷ 40 × 100 = 25%',
 ['الزيادة عشر نقاط مئوية، أو 25% من القيمة الأولى.','The increase is ten percentage points, or 25% relative to the initial value.']);
exercise('volume','pumps','operation','measurement',
 ['حجم الماء في محاكاة','Simulated water volume'],
 ['يمثّل نموذج مضخة تدفقاً ثابتاً قدره 9 لترات في الدقيقة لمدة 20 دقيقة. كم متراً مكعباً يمثّل؟','A model pump represents a steady flow of 9 litres per minute for 20 minutes. How many cubic metres is that?'],
 '9 × 20 = 180 L = 0.18 m³',
 ['كل ألف لتر يساوي متراً مكعباً. نقسم الحجم باللترات على ألف.','One cubic metre is one thousand litres. Divide litres by one thousand.']);
exercise('scale','compressors','construction','rfq',
 ['مقياس نموذج ضاغط','Compressor model scale'],
 ['طول ضاغط افتراضي 3 أمتار. نريد مجسّماً بمقياس 1 إلى 25 للتعليم. ما طوله بالسنتيمتر؟','A fictional compressor is 3 metres long. What length in centimetres is required for a 1 to 25 scale teaching model?'],
 '300 ÷ 25 = 12 cm',
 ['حوّل الطول أولاً للسنتيمترات ثم اقسمه على معامل التصغير.','Convert the length to centimetres first, then divide by the scale factor.']);
exercise('turns','turbines','operation','schedule',
 ['الدوران في رسوم المحاكي','Rotation in a training animation'],
 ['يدور نموذج توربين على الشاشة 90 دورة في الدقيقة. كم دورة يظهر خلال 20 ثانية؟','A turbine animation rotates at 90 revolutions per minute. How many turns appear over 20 seconds?'],
 '90 × 20 ÷ 60 = 30',
 ['عشرون ثانية تساوي ثلث دقيقة، فتظهر ثلاثون دورة على الشاشة.','Twenty seconds is one third of a minute, giving thirty turns on screen.']);
exercise('length','piping','construction','vendor',
 ['كمية مادة المجسّم','Material for a scale model'],
 ['يحتاج مجسّم أنابيب 8 قطع طول كل منها 25 سم. طول شريط النموذج 120 سم. كم شريطاً يلزم من دون فاقد قص؟','A pipe model needs eight 25 cm pieces. Each modelling strip is 120 cm long. How many strips are needed with no cutting loss?'],
 '4 × 25 = 100 cm   ·   8 ÷ 4 = 2',
 ['يعطي كل شريط أربع قطع، ويتبقى إجمالاً 40 سم بعد قص الشريطين.','Each strip yields four pieces. Both strips together leave 40 cm unused.']);
export const findNote=id=>notes.find(n=>n.id===id);
export const noteAsk=n=>'ask/'+n.route.area+'/'+n.route.variant+'/note-'+n.id;
export function searchNotes(q){
 const terms=keyOf(q).split(/\s+/);
 return notes.filter(n=>{
  const corpus=keyOf([...n.name,...n.question,...n.route.branch.name,...n.route.dept.name].join(' '));
  return terms.every(w=>corpus.includes(w));
 });
}
