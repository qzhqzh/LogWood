export const typography = [
  {
    id: "t01",
    title: "信息层级",
    heading: "这个标题属于哪一段？",
    note: "标题靠近它引出的正文，光靠上下间距也能看出归属。字号、粗细、颜色可以少用几样。",
    source: "排版与层级",
    prompt: "不动字号，只交换标题上方和下方的留白。看「交付记录」是粘在上段，还是明确带出下面的内容。",
    tip: "设置页优先让名称和说明靠近。密集表格有跨行核对需求，可以保留细分隔线。",
    guide: "把标题和正文放入 lw-prose。尽量先调整留白，再增加字重。",
    snippets: [
      { lang: 'CSS', code: String.raw`.lw-prose h2 {font-size:var(--section-size,1.375rem);line-height:1.35;margin-block:1.8em .55em;text-wrap:balance}
.lw-prose p {margin-block:0 1em}
.lw-prose h2 + p {margin-block-start:0}` },
    ],
  },
  {
    id: "t02",
    title: "行宽与行高",
    heading: "换到下一行时，会读串吗？",
    note: "作者用约四十个汉字的栏宽演示中文长文。行越长，回到下一行越费力，行高要跟着试调。大标题、小标签也各有合适的字距。",
    source: "间距与阅读",
    prompt: "先缩小行高，再把文字拉宽。找出目光回到下一行起点最省力的一组值。行宽受到屏幕宽度限制。",
    tip: "长文用相对行高，让字号放大后仍能阅读。标题、表格和正文可以分别取值。",
    guide: "给正文容器添加 lw-prose。可用项目的行宽和行高变量覆盖示例值。",
    snippets: [
      { lang: 'CSS', code: String.raw`.lw-prose {max-inline-size:var(--prose-width,38em);font-size:var(--body-size,1rem);line-height:var(--body-leading,1.75);overflow-wrap:anywhere;text-wrap:pretty}` },
    ],
  },
  {
    id: "t03",
    title: "段落断行",
    heading: "标题只剩一两个字落在末行",
    note: "短标题可平衡各行长度，遇到有意义的停顿则优先顾句意。正文容许自然的短末行，窄栏做两端对齐时要当心词间空洞。",
    source: "段落排版",
    prompt: "先改列宽，再比较自然换行和均衡换行。留意「客户档案」这样的词组有没有被拆开。",
    tip: "短标题可试 text-wrap: balance。动态正文允许自然换行，浏览器支持时再试 pretty。",
    guide: "让短标题在可用宽度内换行。动态正文另用自然断行。",
    snippets: [
      { lang: 'CSS', code: String.raw`.lw-heading { text-wrap: balance; overflow-wrap: anywhere; }` },
    ],
  },
  {
    id: "t04",
    title: "字体辨识",
    heading: "能分清 I、l 和 1 吗？",
    note: "大字号样张能展示性格，菜单小字更能检验辨识度。作者用易混字符比较字形，也区分了整串等宽和仅让数字等宽两种需求。",
    source: "挑选字体",
    prompt: "尝试读出下面的订单编号。换字体后再看，尤其留意零和字母 O，英文小写 l 和大写 I。",
    tip: "在订单号和代码上试等宽体。整页都换等宽体会挤占空间，先看真实列宽。",
    guide: "用于编号或代码。斜线零需要字体支持，仍要在实际字号下检查。",
    snippets: [
      { lang: 'CSS', code: String.raw`.lw-identifier {font-family:ui-monospace,"Cascadia Mono",monospace;font-variant-numeric:slashed-zero;overflow-wrap:anywhere}` },
    ],
  },
  {
    id: "t05",
    title: "视觉大小",
    heading: "同字号的字，墨迹有多高？",
    note: "字号描述字身框，同为 16 px 的两款字体，小写字母的实际高度可能不同。即使对齐了 x 字高，还要看整行宽度和浓淡。",
    source: "字号与视觉大小",
    prompt: "字号规定字身的尺度。英文小写字母占用的高度、汉字留白和笔画粗细，都会改变视感。三行字号完全一致。",
    tip: "测量的是当前浏览器里小写 x 的墨迹高度，取整与字体回退都可能让结果相同。中文还要看字面和重心。",
    guide: "在目标字体就绪后调用，element 是待测文字元素。测量值仅代表当前浏览器中的小写 x。",
    snippets: [
      { lang: 'JavaScript', code: String.raw`const ctx = document.createElement("canvas").getContext("2d");
ctx.font = getComputedStyle(element).font;
const m = ctx.measureText("x");
const xHeight = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;` },
    ],
  },
  {
    id: "t06",
    title: "中英混排",
    heading: "数字和单位能一起换行吗？",
    note: "汉字与西文并排，要一起看字面、基线和留白。固定文案可保护少数关键词及数值单位，动态内容需要更多自然断行的位置。",
    source: "中英混排",
    prompt: "拖动宽度，让 GB 落到下一行。再把数值和单位放进同一个短语，看看换行位置的变化。",
    tip: "视觉留白和数据内容分开处理。合同号或可复制命令里，不能为了好看就改原字符串。",
    guide: "给数值和单位一起包一层 span，类名为 lw-unit。不要替换原数据或给整句禁止换行。",
    snippets: [
      { lang: 'CSS', code: String.raw`.lw-unit {white-space:nowrap}` },
    ],
  },
  {
    id: "t07",
    title: "字号体系",
    heading: "先看金额，还是先看时间？",
    note: "作者用 Craft Agents 说明紧凑界面为何会有相邻的小字号。文件名、工具记录和长回复各有阅读任务，长回复同时加大了行高。",
    source: "字号体系",
    prompt: "同一条回款信息，按主值、说明和辅助信息三种用途分配字号。业务表格里，金额还可以右对齐并用等宽数字。",
    tip: "这组 24、16、14px 仅供对照。正式项目用已有的字号变量，不给每个页面建一套新值。",
    guide: "在数值列上用 lw-amount，主值和说明分别放入 strong 与 small。字号可换用项目变量。",
    snippets: [
      { lang: 'CSS', code: String.raw`.lw-amount {font-variant-numeric:tabular-nums;text-align:end}
.lw-amount strong { display: block; font-size: 1.5rem; line-height: 1.35; }
.lw-amount small { font-size: .875rem; }` },
    ],
  },
  {
    id: "t08",
    title: "字体加载",
    heading: "字体换了，按钮跟着跑了吗？",
    note: "后备字体让文字先出现，换成网页字体时可能重新折行。作者讨论了校准后备字体，以及固定文案裁字集、动态中文按字符范围加载的取舍。",
    source: "字体加载",
    prompt: "用两款本地字体模拟字体替换，观察标题换行和下面按钮的位置。这里没有下载字体，也没有测量真实网络速度。",
    tip: "优先选择字宽和行高接近的后备字体，在慢网、缓存命中和字体加载失败时分别看。中文系统字体常能免去额外下载。",
    guide: "在异步函数中传入目标按钮 button，并在字体完成加载前开始记录。偏移量也可能来自其他布局变化。",
    snippets: [
      { lang: 'JavaScript', code: String.raw`const before = button.getBoundingClientRect().top;
await document.fonts.ready;
const shift = button.getBoundingClientRect().top - before;` },
    ],
  },
]
