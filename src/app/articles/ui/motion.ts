export const motion = [
  {
    id: "01",
    title: "按下反馈",
    heading: "按下时，按钮轻轻缩一下",
    note: "可以把它用在可点击的主按钮上，只缩按钮外观，命中区和相邻控件都留在原位。它能回答「按到了吗」，保存结果另由文字交代。密集的小图标或开启减少动态效果时，用底色变化就够了。",
    family: "动态表现",
    prompt: "分别按住两个保存按钮，再松手。观察按钮什么时候回应。",
    before: "尺寸保持不变",
    after: "按下时轻缩",
    use: "密集操作中的主要按钮。按下给出触感，松手后仍可看见保存结果。",
    skip: "小图标缩小后更难辨认。开启「减少动态效果」时，底色变化就够了。",
    paired: "同步按住",
    guide: "把背景和内边距放在按钮内的 span 上。减少动效时只改底色。",
    snippets: [
      { lang: 'CSS', code: String.raw`/* 01 · button 内放一个占满按钮的 span，背景与内边距放在 span 上。 */
.lw-press > span {display:flex;align-items:center;justify-content:center;transition:transform var(--press-duration,90ms) ease-out}
.lw-press:not(:disabled):active > span {transform:scale(.97)}
@media (prefers-reduced-motion: reduce) {
  .lw-press > span { transition: none }
  .lw-press:not(:disabled):active > span { transform: none; filter: brightness(.92) }
}` },
    ],
  },
  {
    id: "02",
    title: "保存状态",
    heading: "把保存状态写在原按钮里",
    note: "可以用于需要等待回执的保存，按钮预留能容纳三种文案的宽度，等待期间防止重复提交。若后端只接收了一个长任务，此时写「已提交」，让用户从任务记录看最终结果。",
    family: "操作反馈",
    prompt: "改一个标题，再保存。勾选「下次模拟失败」，试试失败后能否继续。",
    before: "按钮始终写着「保存」",
    after: "状态跟着原按钮走",
    use: "提交后需要等回执的表单。用户能在刚点过的地方分清等待、成功和重试。",
    skip: "后台只接单、尚未写完时，应写「已提交」。长任务的最终结果留在任务记录里。",
    paired: "同时保存",
    guide: "每个保存目标创建一个 singleFlight。示例在本地模拟等待和失败。接入时还要在服务端去重，只有确认写入成功后才显示「已保存」。",
    snippets: [
      { lang: 'JavaScript', code: String.raw`// 02 · 复用在途 Promise。真实服务端仍需请求去重。成功、已受理和失败由接入方分别处理。
export function singleFlight(commit) {
  let pending;
  return (...args) => pending ??= Promise.resolve().then(() => commit(...args))
    .finally(() => { pending = undefined });
}` },
    ],
  },
  {
    id: "03",
    title: "撤销移除",
    heading: "给可恢复的操作留一次撤销",
    note: "可以用于移出收藏或可恢复的归档。点「撤销」应把原条目放回原来的位置，键盘也能触达入口。彻底删除的文件、已经发给对方的消息都可能收不回来，这类重要操作要在执行前确认。",
    family: "操作反馈",
    prompt: "从清单移出一条笔记，试着把它找回来，并留意原来的顺序。",
    before: "移出前先确认",
    after: "移出后可以撤销",
    use: "归档、移出收藏等真正可恢复的操作。撤销后条目应回到原位置。",
    skip: "永久删除、对外发送或有实际后果的操作，需要在执行前确认。",
    paired: "",
    guide: "只适用于顺序稳定的本地列表。恢复已持久化的条目前，先确认权限、冲突和服务端回执。",
    snippets: [
      { lang: 'JavaScript', code: String.raw`// 03 · 仅用于原列表顺序稳定的本地撤销。持久化恢复要先取得服务端回执。
export function restoreAt(items, item, index, key = x => x.id) {
  if (items.some(x => key(x) === key(item))) return items;
  const copy = [...items];
  copy.splice(Math.max(0, Math.min(index, items.length)), 0, item);
  return copy;
}` },
    ],
  },
  {
    id: "04",
    title: "耐心的校验",
    heading: "等用户填完，再指出格式错误",
    note: "可以在首次离开字段或直接提交时检查邮箱，把错误放回对应输入框下方。已经提示过的错误，改对就清掉。若下一次输入会超过字数上限，实时给出余量更有用。",
    family: "输入体验",
    prompt: "输入半个邮箱，停一下，再移开焦点。改对后看看错误何时消失。",
    before: "每敲一个字就检查",
    after: "离开字段或提交时检查",
    use: "有明确完整格式的邮箱和日期。首次填写给足时间，已有错误改对就消失。",
    skip: "字数即将超限时要提前告知。直接按回车提交也要检查，不能只依赖离开输入框。",
    paired: "填入半个邮箱",
    guide: "用 aria-describedby 关联错误提示，在表单提交时调用 check，卸载时调用 dispose。",
    snippets: [
      { lang: 'JavaScript', code: String.raw`// 04 · error 元素用 aria-describedby 与该字段关联。提交时也要调用 check。
export function delayedError(input, error, validate) {
  let touched = false;
  function check() {
    touched = true;
    const message = validate(input.value) || '';
    error.textContent = message;
    input.setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
  }
  const update = e => { if (touched && !e.isComposing) check(); };
  input.addEventListener('blur', check);
  input.addEventListener('input', update);
  input.addEventListener('compositionend', update);
  return {check, dispose() {
    input.removeEventListener('blur', check);
    input.removeEventListener('input', update);
    input.removeEventListener('compositionend', update);
  }};
}` },
    ],
  },
  {
    id: "05",
    title: "拖拽吸附",
    heading: "拖近目标时吸附",
    note: "可以用于流程画布对齐节点，靠近先预示落点，松手再落位，拖远即可脱离。两个候选位置挨得很近时缩小吸附范围，需要逐像素微调时允许暂时关闭吸附。",
    family: "动态表现",
    prompt: "拖动图块到虚线框附近再松手。也可聚焦图块，用方向键移动、回车放下。",
    before: "停在实际松手的位置",
    after: "靠近时预示并对齐落点",
    use: "画布节点、图片排版等有明确目标的位置。松手前应能预见结果。",
    skip: "自由绘图或多个落点过近时，吸附会抢位置。保留精细移动的方式。",
    paired: "试拖到框边",
    guide: "点位与目标使用同一容器内的 CSS 像素。拖动时先预览，松手或按回车才提交。",
    snippets: [
      { lang: 'JavaScript', code: String.raw`// 05 · 坐标均为同一容器内的 CSS 像素。拖动中预览，松手再提交。
export function snap(point, targets, radius = 12) {
  let best = point, distance = radius;
  for (const target of targets) {
    const d = Math.hypot(target.x - point.x, target.y - point.y);
    if (d <= distance && (best === point || d < distance)) { best = target; distance = d; }
  }
  return best;
}` },
    ],
  },
  {
    id: "06",
    title: "先快后慢",
    heading: "出场先快后慢",
    note: "可以用于菜单或浮层的短距离出场，让内容尽早可读、可操作。跟手拖动应紧贴指针，真实进度应跟随已完成的工作量，这两处套同一条减速曲线都会误导。",
    family: "动态表现",
    prompt: "同时展开两个菜单。两边都是 480 毫秒，看哪边更早到达可读位置。",
    before: "等速展开",
    after: "先快后慢地就位",
    use: "菜单、浮层的短距离出场。即使总时长相同，前段走得快也更快接近目标。",
    skip: "跟手拖动和真实任务进度要忠实反映指针与完成量。",
    paired: "同步展开",
    guide: "演示刻意放慢到 480 毫秒，复用时按真实距离调时长。菜单可立即点击。",
    snippets: [
      { lang: 'CSS', code: String.raw`/* 06 · 只给短距离入场用。键盘焦点与点击无需等动画结束。 */
@keyframes lw-enter {from {transform:translateY(.35rem);opacity:.65} to {transform:translateY(0);opacity:1}}
.lw-enter {animation:lw-enter var(--enter-duration,180ms) cubic-bezier(.16,1,.3,1)}
@media (prefers-reduced-motion: reduce) { .lw-enter { animation: none } }` },
    ],
  },
  {
    id: "07",
    title: "前进与返回",
    heading: "前进和返回沿相反方向走",
    note: "可以用于有前后顺序的创建向导，返回时一起恢复上一步的输入和焦点。并列的工作区没有天然的前后关系，直接切换更清楚。减少动态效果时保留步骤号和标题即可。",
    family: "动态表现",
    prompt: "先填标题，进入下一步，再返回。对照返回方向和保留的内容。",
    before: "前进和返回都向左",
    after: "前进向左，返回向右",
    use: "有明确先后顺序的向导。运动方向帮助定位，返回后保留刚才的输入。",
    skip: "并列工作区没有前后关系，直接切换更自然。减少动态效果时保留步骤号。",
    paired: "",
    guide: "仅用于有先后顺序的步骤。调用方仍要保存字段、移动焦点。",
    snippets: [
      { lang: 'JavaScript', code: String.raw`// 07 · 调用方负责恢复数据与焦点。没有明确顺序或减少动画时不移动。
export function enterStep(panel, previous, next) {
  if (previous === next || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  return panel.animate([{transform:'translateX(' + Math.sign(next - previous) * 14 + 'px)'}, {transform:'translateX(0)'}], {duration:180,easing:'ease-out'});
}` },
    ],
  },
  {
    id: "08",
    title: "摇动找指针",
    heading: "摇一下，找回指针",
    note: "可以优先让桌面大屏用户沿用系统的指针定位功能。普通网页里自行监听快速移动，容易在圈选、拖拽时误触。触屏没有这个寻找目标，省掉即可。",
    family: "动态表现",
    prompt: "在小桌面里快速来回移动鼠标。手机可点「模拟摇动」，观察箭头。",
    before: "箭头保持原样",
    after: "摇动后暂时放大",
    use: "大屏、多窗口环境里找不到鼠标时。真实桌面优先沿用系统已有的查找功能。",
    skip: "普通网页不宜全局监听鼠标摇动。触屏用明确的模拟入口理解这个动作。",
    paired: "模拟摇动",
    guide: "定位指针优先用系统功能。下例只给局部演示按钮提供焦点提示，无须监听全页鼠标。",
    snippets: [
      { lang: 'CSS', code: String.raw`.lw-locator:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }` },
    ],
  },
  {
    id: "09",
    title: "屏幕角落",
    heading: "借屏幕角落帮指针停住",
    note: "可以在全屏工作台里考虑把常用、低风险入口的可点区域延伸到真实屏边。普通卡片的圆角留不住指针，双屏接缝也可能穿过去，这两处应靠足够大的命中区。",
    family: "点击区域",
    prompt: "在模拟屏幕上将指针拖向左下角并松手，或用「推向左下角」比较命中。",
    before: "入口离角落还有空隙",
    after: "入口的可点区贴住屏边",
    use: "全屏工作台的常用入口。指针停在真实屏边，手不用在最后几像素减速瞄准。",
    skip: "卡片内角和多屏接缝留不住系统指针。这里用虚拟屏边模拟这一差异。",
    paired: "推向左下角",
    guide: "窗口内应保证操作目标足够大。下例扩大按钮命中区，保留图标原尺寸。",
    snippets: [
      { lang: 'CSS', code: String.raw`.lw-corner { display: grid; place-items: center; min-inline-size: 44px; min-block-size: 44px; }` },
    ],
  },
  {
    id: "10",
    title: "先模糊后清晰",
    heading: "图片从模糊预览变清晰",
    note: "可以用于图片目录，先用同一张图、同一比例的低清版占好位置。已缓存的清晰图直接显示，加载失败给出重试。二维码或需要读数的图表要等内容清楚再呈现，朦胧轮廓不足以供人判断。",
    family: "动态表现",
    prompt: "同时加载同一张林景，留意清晰原图就绪前能看到什么。",
    before: "等待时留白",
    after: "先看同构图的低清预览",
    use: "图片目录里先认出大致内容。预览与清晰图保持比例，版面不跳动。",
    skip: "二维码、图表数值要看清才能判断。已有清晰缓存时应直接显示。",
    paired: "同时加载",
    guide: "两个 img 依次放入同一容器，指定一致宽高比。设置高清图地址后调用 revealImage，失败时保留预览并提供重试。无需复制演示延迟。",
    snippets: [
      { lang: 'CSS', code: String.raw`/* 10 · 容器下层放同宽高比缩略图，上层高清图 decode 成功才设 data-loaded。 */
.lw-preview {display:grid;overflow:hidden}
.lw-preview > img {grid-area:1/1;display:block;width:100%;height:100%;object-fit:cover}
.lw-preview > img:first-child {filter:blur(8px);transform:scale(1.08)}
.lw-preview > img:last-child {position:relative;opacity:0;transition:opacity 180ms ease-out}
.lw-preview[data-loaded] > img:last-child {opacity:1}
@media (prefers-reduced-motion: reduce) { .lw-preview > img:last-child { transition: none } }` },
      { lang: 'JavaScript', code: String.raw`// 10 · 使用对象相同、已经设置 src 的高清图。失败或更换 src 时保留占位，调用方决定重试。
export async function revealImage(container, image) {
  const src = image.src;
  container.removeAttribute('data-loaded');
  await image.decode();
  if (src === image.src && container.contains(image)) container.setAttribute('data-loaded','');
}` },
    ],
  },
  {
    id: "11",
    title: "视觉居中",
    heading: "图标按视觉重心居中",
    note: "可以把不对称图标放回产品实际字号，和同排图标并看，只调内部图形。外层命中区与焦点框仍按网格对齐。片里放大示意的位移量不能直接套给小图标。",
    family: "视觉排版",
    prompt: "打开中心线，观察三角形在圆里的重心。点一下可播放或暂停静音图集。",
    before: "图形外框几何居中",
    after: "只将三角形向右微调",
    use: "播放等形状不对称的小图标。把图标放回实际显示尺寸，再决定偏移量。",
    skip: "对称图标无需跟着挪。命中区与键盘焦点仍要对齐外层网格。",
    paired: "切换中心线",
    guide: "只移动图形。按项目的图标尺寸调偏移，保留原命中区。",
    snippets: [
      { lang: 'CSS', code: String.raw`/* 11 · 仅移动播放图形，容器和命中区不动。按实际图形微调。 */
.lw-play-glyph {display:inline-block;transform:translateX(var(--optical-shift,.06em))}` },
    ],
  },
  {
    id: "12",
    title: "标题换行",
    heading: "给短标题安排自然的换行",
    note: "可以在两三行的中文卡片标题上兼看行宽和词组，例如尽量让「文件交付」保持连读。客户自定义标题可能很长，窄屏和放大字号也会重排，这时允许自然增行，别把换行写死。",
    family: "视觉排版",
    prompt: "拖动栏宽滑杆，观察末行是否只剩一个字，以及短标题的行长。",
    before: "按剩余空间换行",
    after: "尽量平衡各行长度",
    use: "两三行的卡片标题，尤其是最后只剩一两个字时。",
    skip: "长正文、自定义长标题要允许自然增行。不要写死只适合某个宽度的换行。",
    paired: "切换栏宽",
    guide: "仅对固定短标题按词组包裹 span，标签之间不留空格。12em 是示例栏宽，可按版面调整。动态文案用纯文本，让它随宽度自然增行。",
    snippets: [
      { lang: 'HTML', code: String.raw`<h2 class="lw-heading"><span>沿着</span><span>林间</span><span>小径</span><span>寻找</span><span>雨后的</span><span>新绿</span></h2>` },
      { lang: 'CSS', code: String.raw`.lw-heading {
  max-inline-size: 12em;
  text-wrap: balance;
  overflow-wrap: anywhere;
}
.lw-heading > span {
  display: inline-block;
  white-space: nowrap;
}` },
    ],
  },
  {
    id: "13",
    title: "轻柔阴影",
    heading: "用柔和阴影交代前后层次",
    note: "可以用在覆盖正文的菜单、浮层，让人看出它压在哪一层。密集表格更需要稳定的行边界，高对比模式和键盘焦点也需要可辨的描边，阴影在这些位置只能作辅助。",
    family: "视觉排版",
    prompt: "打开两份笔记的摘录，比较浮起的一层如何与下方纸面区分。",
    before: "用实线围出浮层",
    after: "用柔和阴影拉开层次",
    use: "覆盖另一层内容的菜单、摘要或浮层。少量阴影足以说明前后关系。",
    skip: "表格行界、输入框和键盘焦点仍需清楚的边界，高对比模式尤其如此。",
    paired: "同时打开摘录",
    guide: "优先使用项目浮层变量。保留键盘焦点和高对比度下的边界。",
    snippets: [
      { lang: 'CSS', code: String.raw`/* 13 */
.lw-floating {box-shadow:var(--shadow-popover,0 4px 18px rgb(0 0 0 / .10))}
@media(forced-colors:active){.lw-floating{outline:1px solid CanvasText}}` },
    ],
  },
  {
    id: "14",
    title: "边缘渐隐",
    heading: "在列表边缘暗示还有下一行",
    note: "这是一层静态渐变。我会只在下方确有内容时显示，滚到底就撤掉，让末条全文和操作露出来。列表本来就一屏放得下，或者渐变会遮住焦点时，省掉它。",
    family: "视觉排版",
    prompt: "滚动两份目录到最底，再向上滚。看底边提示何时出现和消失。",
    before: "边缘直接截断",
    after: "有更多内容时底边渐隐",
    use: "固定高度的可滚动清单。静态渐变提示下方仍有条目，滚到底后让出全文。",
    skip: "内容都放得下时省去提示。渐变不能挡住点击或遮住正在聚焦的条目。",
    paired: "切换首尾位置",
    guide: "把所有列表项放在同一层内，传入滚动容器和内容层。卸载时调用返回的清理函数。",
    snippets: [
      { lang: 'CSS', code: String.raw`/* 14 · 配合 watchOverflow，末端有内容且无键盘焦点时才显示。 */
.lw-list {overflow:auto}
.lw-list[data-more]:not(:focus-within) {mask-image:linear-gradient(to bottom,black 0,black calc(100% - 1.25rem),transparent)}` },
      { lang: 'JavaScript', code: String.raw`// 14 · 让滚动容器中仅有一层内容包装元素，内容和容器变化都重新判断。
export function watchOverflow(el, inner) {
  const update = () => el.toggleAttribute('data-more', el.scrollHeight - el.scrollTop - el.clientHeight > 1);
  const observer = new ResizeObserver(update);
  observer.observe(el);
  if (inner) observer.observe(inner);
  el.addEventListener('scroll', update, {passive:true});
  update();
  return () => { observer.disconnect(); el.removeEventListener('scroll', update); el.removeAttribute('data-more'); };
}` },
    ],
  },
  {
    id: "15",
    title: "间距分组",
    heading: "用距离说明字段属于哪一组",
    note: "可以先把「标签、输入、说明或错误」摆成一组，再调组间距。这样表单即使变成单列，也看得出错误归谁。需要逐行比数字的表格则应保持行距和列线稳定。",
    family: "视觉排版",
    prompt: "填一条观察记录，看看每个字段名和说明更像属于哪个输入框。",
    before: "组内组外间距相同",
    after: "字段内近，字段间远",
    use: "表单标签、输入和说明自然成组，窄屏重排后还能一眼认出归属。",
    skip: "需要逐行比数字的表格优先保持网格稳定，不能靠随意拉大行距分组。",
    paired: "填入观察记录",
    guide: "外层用 lw-fields，每个标签和字段放在一个 lw-field 中。保留标签与输入框的关联。",
    snippets: [
      { lang: 'CSS', code: String.raw`/* 15 */
.lw-fields,.lw-field {display:grid;gap:var(--field-gap,1.25rem)}
.lw-field {gap:var(--label-gap,.375rem)}` },
    ],
  },
  {
    id: "16",
    title: "长号分段",
    heading: "长号码分段，方便眼睛核对",
    note: "可以按号码本身的格式分组展示，复制业务编号时给出完整原值，保留前导零。电话号码、带校验位的编号各有读法，先确认分段有意义，再决定每组几位。",
    family: "视觉排版",
    prompt: "找出编号第 9 至 12 位，输入后核对。复制时看前导零和完整值。",
    before: "连续显示 16 位",
    after: "按四位分组展示",
    use: "用户需要口述、比对的长编号。显示可分段，复制仍给出完整字符串。",
    skip: "电话号码和业务编码各有自己的分组规则。格式未知时不要一律按四位切。",
    paired: "换个编号",
    guide: "传入十进制字符串。分段只用于显示，存储和复制始终用原值。",
    snippets: [
      { lang: 'JavaScript', code: String.raw`// 16 · 仅处理十进制编号字符串，原值用于提交与复制。
export function displayNumber(raw) {
  if (typeof raw !== 'string' || !/^[0-9]+$/.test(raw)) throw new TypeError('请传入完整的数字字符串');
  return raw.replace(/([0-9]{4})(?=[0-9])/g, '$1 ');
}` },
    ],
  },
  {
    id: "17",
    title: "宽容的输入",
    heading: "允许带空格或短横线粘贴",
    note: "可以保留键入时的光标位置，到提交时只清理已知等价的分隔符，再校验号码。国际区号的加号、分机和前导零要留住。密码和含短横线的业务编码需要原样保存。",
    family: "输入体验",
    prompt: "粘贴带空格、短横线和分机的电话，再校验。留意保留下来的号码。",
    before: "要求先手工去掉分隔符",
    after: "按电话规则整理再校验",
    use: "允许粘贴人们平时使用的电话格式，保留国际前缀、前导零与分机。",
    skip: "密码和含短横线的业务编码有各自语义。只对已知等价的分隔符做清理。",
    paired: "填入带分隔符示例",
    guide: "仅在提交时生成候选号码。分机、区号和未知格式由业务规则核验。保留输入原值。",
    snippets: [
      { lang: 'JavaScript', code: String.raw`// 17 · 提交时生成候选值，不改输入。仅处理常见展示分隔符，分机与未识别格式原样交给业务校验。
export function phoneCandidate(raw) {
  const value = raw.trim();
  return /^\+?[0-9]+(?:[ \u00a0\u3000-]+[0-9]+)*$/.test(value) ? value.replace(/[ \u00a0\u3000-]/g, '') : raw;
}` },
    ],
  },
]
