# كيف تساهم في Aresta Climb

يُعد **Aresta Climb** منظومة مفتوحة المصدر صُنعت على أيدي متسلقين ومن أجل المتسلقين. هدفنا هو الحفاظ على ذاكرة الجبال، وتقدير جهود فاتحي المسارات والجمعيات المحلية، وضمان وصول مخططات موثوقة إلى سفح المسار **بنسبة 100% دون اتصال بالإنترنت**.

يمكنك المساهمة بثلاث طرق متكاملة — **حتى دون كتابة سطر واحد من الشيفرة البرمجية**.

---

## 1. توثيق المواقع والقطاعات وتصحيح المسارات (بدون برمجة)

إذا كنت ترتاد الصخور، أو فتحت مسارات جديدة، أو لاحظت درجة صعوبة أو نقطة حماية أو طريق وصول غير محدّث:

- **عبر Aresta Editor (للحاسوب):** حمّل مجاناً [Aresta Editor لأنظمة Windows أو macOS أو Linux](/editor)، وارسم المسارات المتجهة فوق الصور، وعدّل البيانات الفنية ثم انقر على إرسال — سيقوم التطبيق بإنشاء مقترح المراجعة تلقائياً نيابةً عنك.
- **عبر تطبيق الهاتف المحمول:** اضغط على زر الملاحظات في شاشة المسار أو القطاع نفسه للإبلاغ عن التصحيحات أو تنبيهات السلامة الميدانية.
- **استقلالية للمؤلفين وفاتحي المسارات:** إذا كنت مؤلف مخطط أو فاتح مسارات محلياً، اطّلع على [دليل المؤلفين في `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/AUTORES.md) لاعتماد أو مراجعة المقترحات في قطاعاتك مباشرة.

---

## 2. اقتراح الأفكار وطرح ميزات جديدة (PMAs)

لتجنب إعادة العمل وضمان التفكير الجماعي في كل تطور داخل المنظومة قبل البدء في برمجته، نعتمد **مقترحات تحسين Aresta (PMAs — Propostas de Melhoria do Aresta)**.

### الخطوة أ — هل الفكرة لا تزال أولية؟ ابدأ في GitHub Discussions
هل لديك مشكلة فعلية في الميدان أو فكرة مبدئية تود إنضاجها مع المجتمع؟
- افتح موضوعاً حراً في **[GitHub Discussions لمنظومة Aresta Climb](https://github.com/orgs/aresta-climb/discussions)** (فئة **Ideias**). لا حاجة لمعرفة البرمجة أو البنية المعمارية.

### الخطوة ب — تقديم مقترح تحسين منظم (`PMA-NNNN`)
تولد كل ميزة جديدة أو تغيير في العقود المشتركة كوثيقة داخل مجلد **[`pmas/` في مستودع `aresta_api`](https://github.com/aresta-climb/aresta_api/tree/main/pmas)** وفق القالب **[`PMA-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/PMA-modelo.md)** المقسّم إلى **طبقتين** (مصحوباً بـ **الملحق التقني الإلزامي** في `pmas/anexos/PMA-NNNN-anexo-tecnico.md` للمقترحات التقنية الكاملة):

1. **الطبقة 1 — رؤية المنتج وتجربة المستخدم (قراءة وكتابة متاحة للجميع):**
   تشرح بلغة بسيطة ملخص الفكرة، والمشكلة التي تحلها، وكيف تعمل عملياً (بما في ذلك السلوك دون اتصال بالإنترنت) وما يقع **خارج النطاق**.
   > **يمكن لأي شخص فتح PMA بملء الطبقة 1 فقط!** يكفي إضافة `- **Status**: Rascunho` في الترويسة والتوقف عند خط الفصل في الوثيقة تماماً (مع الاستغناء عن الطبقة 2 والملحق التقني) — وسيساعد المشرفون في تصميم الجانب التقني أثناء مراجعة Pull Request.
2. **الطبقة 2 — الهندسة بلغة واضحة + الملحق التقني الإلزامي:**
   تسرد بأسلوب خفيف وسلس كيف يعمل الحل خلف الكواليس (مع ذكر التقنيات والقرارات دون إغراق بأسماء الملفات أو المسارات)، وتوثّق البدائل المستبعدة والمخاطر، وتختم بخريطة المستودعات والعقود — بينما تُجمع التفاصيل التقنية منخفضة المستوى (حقول `.proto` وSQL/RLS والمسارات والملفات واستراتيجية الاختبارات) في الملحق التقني الإلزامي (`pmas/anexos/PMA-NNNN-anexo-tecnico.md` وفق **[`PMA-anexo-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/anexos/PMA-anexo-modelo.md)**).
   > **بدون حقل `Status` متكرر:** طالما كانت وثيقة PMA ضمن Pull Request مفتوح فهي مسودة قيد المراجعة؛ وبمجرد دمجها في الفرع `main` لمستودع `aresta_api` تصبح معتمدة رسمياً. لا نُدرج `- **Status**:` إلا في الحالات الاستثنائية (`Rascunho` عند الاكتفاء بالطبقة 1، أو `Rejeitada` عند التراجع عن المقترح، أو `Substituída por PMA-NNNN`).

**كيفية ترقيم وثيقة PMA دون تعارض:**
- أثناء كتابة المسودة في فرعك، سمِّ الملفين `pmas/PMA-0000-nome-curto.md` و`pmas/anexos/PMA-0000-anexo-tecnico.md`.
- عند فتح Pull Request في `aresta-climb/aresta_api`، استخدم الأرقام الأربعة لرقم الـ PR نفسه (على سبيل المثال، إذا أنشأ GitHub الطلب `#72`، فأعد تسميتهما إلى `PMA-0072-nome-curto.md` و`anexos/PMA-0072-anexo-tecnico.md`).
- **هل تستخدم وكلاء ذكاء اصطناعي (Antigravity أو Claude Code أو Cursor)؟** تتضمن مستودعاتنا مهارات جاهزة: شغّل `/explorar-pma` لاستكشاف الفكرة عبر جميع المستودعات، و`/grill-me` لاختبار الحالات الحدية، و`/propor-pma` لإنشاء وفتح Pull Request في `aresta_api`، و`/implementar-pma` بعد الاعتماد في `main`.

---

## 3. المساهمة بالشيفرة البرمجية وإصلاح الأعطال والهندسة

يُوزَّع الكود المصدري لدينا بموجب رخصة **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)**، وتُوزَّع البيانات الوصفية المهيكلة للمخططات والبيانات المجتمعية بموجب **[Open Database License 1.0 (ODbL 1.0)](https://opendatacommons.org/licenses/odbl/1-0/)**.

### متى أحتاج إلى PMA قبل البدء في البرمجة؟

| طبيعة المساهمة | المسار المطلوب |
|---|---|
| **ميزة جديدة أو تدفق واجهة جديد أو تغيير في عقد** | **1.** وثيقة PMA معتمدة في `aresta_api/pmas/` ← **2.** مواصفة محلية في `openspec/` بالمستودع ← **3.** برمجة بأسلوب TDD + Pull Request |
| **إصلاح عطل أو انهيار في Sentry أو تحسين أداء أو إعادة هيكلة داخلية** | **المسار السريع المباشر:** TDD + Pull Request مع تحديد *Dispensa PMA* في الوصف (استخدام OpenSpec التقني اختياري) |

### المعايير التقنية غير القابلة للتفاوض (`AGENTS.md`)

قبل فتح Pull Request للشيفرة في أي مستودع (`aresta_app` أو `aresta_db` أو `aresta_backend` أو `aresta_api` أو `fixalog` أو `arestaclimb.com`)، اقرأ ملف `AGENTS.md` في جذر المشروع:

1. **كل شيء باللغة البرتغالية البرازيلية:** التوثيق والتعليقات وأسماء الفئات والدوال والمتغيرات ورسائل الـ commit.
2. **أسلوب TDD (*Red-Green-Refactor*) وتغطية 100% بنسبة 1:1:** اكتب الاختبار الفاشل قبل التنفيذ؛ ولكل ملف إنتاجي ملف اختبار مناظر يتحقق من السلوكيات العامة الفعلية (دون استخدام mocks للشيفرة الداخلية).
3. **منع تام للبيانات الوهمية في الإنتاج:** يُحظر إدراج قيم بديلة مختلقة أو تقديرات مصطنعة في شيفرة الإنتاج؛ اعرض حالات عدم التوفر الفعلية عند غياب القياس.
4. **كل شيء عبر Pull Request + توقيع DCO (`-s`) + ترويسة SPDX:** لا نقوم بالدفع المباشر إلى الفرع `main`. وقّع جميع الـ commits باستخدام `git commit -s -m "..."` (Developer Certificate of Origin v1.1) وحافظ على ترويسة SPDX `MPL-2.0` في ملفات الشيفرة.

---

## البيانات المفتوحة والترخيص

تفصل منظومة Aresta Climb صراحةً بين تراخيص الشيفرة المصدرية والبيانات المجتمعية المفتوحة وطبقات الطقس التابعة لأطراف ثالثة (راجع الوثيقة الرسمية العامة على **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)** و**[ملخص التراخيص وحقوق النشر في `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md)**):

- **الشيفرة المصدرية:** مرخّصة بموجب **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)**.
- **البيانات الوصفية المهيكلة للمخططات (`aresta_db`) والبيانات المجتمعية الديناميكية (`dinamico.arestaclimb.com`):** مرخّصة بموجب **[Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/)**.
  - **من أين تستهلك البيانات المجتمعية المفتوحة لكل موقع:** تُنشر تصويتات درجات الصعوبة وتعليقات البيتا وتنبيهات السلامة النشطة لكل موقع بشكل دوري بصيغة ثنائية مدمجة (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb`) وبـ **نسخة مرآة مقروءة بنسبة 1:1 بصيغة YAML** (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.yaml`).
  - **الإسناد المطلوب:** *"يحتوي على بيانات مجتمعية من Aresta Climb (arestaclimb.com)، متاحة بموجب رخصة ODbL 1.0."*
  - **ملاحظة خصوصية:** تعكس الحزم المجتمعية الحالة العامة الراهنة ولا يتم تصديرها إلى سجل Git الخاص بـ `aresta_db`؛ وتُزال مساهمات الحسابات المجدول حذفها أو المحذوفة نهائياً عند عمليات إعادة النشر الدورية.
- **بيانات الطقس والفهرس الديناميكي العالمي (`v1/picos/{pico_id}/previsao.*` و`v1/indice.*`):** **ليست** مشمولة برخصة ODbL 1.0. فهي تخضع بالكامل لتراخيص وشروط الإسناد الخاصة بمصادر الطقس الأصلية (**ECMWF/Open-Meteo** و**MET Norway CC BY 4.0** و**CEMADEN** و**INMET** و**RainViewer** و**NASA FIRMS/INPE** و**Google DeepMind PARDIG**)، كما هو مفصل في **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)**.

---

## المستودعات الرئيسية على GitHub

- **[`aresta-climb/aresta_api`](https://github.com/aresta-climb/aresta_api):** العقود القياسية (`proto` و`sql` و`openapi`) ومركز **PMAs (`pmas/`)** و**GitHub Discussions**.
- **[`aresta-climb/aresta_app`](https://github.com/aresta-climb/aresta_app):** تطبيق الهاتف المحمول لنظامي Android وiOS بلغة Flutter (يعمل دون اتصال أولاً).
- **[`aresta-climb/aresta_db`](https://github.com/aresta-climb/aresta_db):** قاعدة البيانات المفتوحة للمخططات ومصرّف الحزم و**Aresta Editor** (Python / Qt).
- **[`aresta-climb/aresta_backend`](https://github.com/aresta-climb/aresta_backend):** خدمات Cloudflare Workers الطرفية وSupabase Edge Functions.
- **[`aresta-climb/fixalog`](https://github.com/aresta-climb/fixalog):** تطبيق التدقيق الفني والتقارير الخبرية لوسائل الحماية الثابتة.
- **[`aresta-climb/arestaclimb.com`](https://github.com/aresta-climb/arestaclimb.com):** البوابة المؤسسية والتوثيق القانوني العام.
