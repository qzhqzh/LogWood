// 固定的本地教学场景。只挂载到各自的舞台，输入的文字只能进入 textContent 或 value。
export function createScope(root, improved, assets, signal) {
  const timers = new Set();
  const disposals = new Set();
  const q = selector => root.querySelector(selector);
  signal.addEventListener("abort", () => {
    for (const timer of timers) clearTimeout(timer);
    for (const dispose of disposals) dispose();
    timers.clear();
    disposals.clear();
  }, { once:true });
  return {
    root, improved, assets, q, signal,
    html(markup) { root.innerHTML = markup; },
    on(target, event, handler, options = {}) {
      const element = typeof target === "string" ? q(target) : target;
      element.addEventListener(event, handler, { ...options, signal });
    },
    later(handler, delay) {
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (!signal.aborted) handler();
      }, delay);
      timers.add(timer);
      return timer;
    },
    cancel(timer) { clearTimeout(timer); timers.delete(timer); },
    disposeWith(fn) { disposals.add(fn); },
    get reduced() { return matchMedia("(prefers-reduced-motion: reduce)").matches; },
    animate(element, frames, timing) {
      if (this.reduced || !element.animate) return;
      const animation = element.animate(frames, timing);
      const cancel = () => animation.cancel();
      disposals.add(cancel);
      animation.finished.then(() => disposals.delete(cancel), () => disposals.delete(cancel));
      return animation;
    },
    status(message, tone = "") {
      const node = q(".result");
      node.textContent = message;
      node.dataset.tone = tone;
    }
  };
}

function textButton(label, key, solid = false) {
  return `<button type="button" class="lab-button${solid ? " solid" : ""}" data-key="${key}">${label}</button>`;
}

function resultLine() { return '<p class="result" role="status"></p>'; }

function installPhoto(context, selector) {
  context.q(selector).src = context.assets.full;
}

function pressFeedback(c) {
  c.html(`<article class="single-note"><img class="note-art" alt="层叠的松林与远山"><p class="mini-title">林间步道记录</p><button class="press-target" type="button"><span class="solid-face">保存笔记</span></button>${resultLine()}</article>`);
  installPhoto(c, ".note-art");
  const button = c.q(".press-target");
  let holdTimer;
  let saves = 0;
  function save() { c.status(`已保存 · 第 ${++saves} 次`); }
  c.on(button, "click", save);
  c.on(button, "keydown", event => {
    if (event.key === " " || event.key === "Enter") button.classList.add("held");
  });
  for (const eventName of ["keyup", "blur", "pointercancel"]) {
    c.on(button, eventName, () => button.classList.remove("held"));
  }
  return () => {
    c.cancel(holdTimer);
    button.classList.add("held");
    holdTimer = c.later(() => { button.classList.remove("held"); save(); }, 650);
  };
}

function saveStatus(c) {
  c.html(`<form class="pad" novalidate><label class="field"><span>笔记标题</span><input name="title" value="林间步道记录" maxlength="60" autocomplete="off"></label><label class="toggle"><input type="checkbox">下次模拟失败</label><div><button class="lab-button solid save-button" type="submit">保存</button></div>${resultLine()}</form>`);
  const form = c.q("form"), field = c.q("[name=title]"), button = c.q(".save-button"), fail = c.q("[type=checkbox]");
  let running = false;
  function save() {
    if (running) return;
    const title = field.value.trim();
    if (!title) { c.status("先写一个笔记标题。","error"); field.focus(); return; }
    const failThisSave = fail.checked;
    fail.checked = false;
    running = true;
    form.classList.toggle("saving", c.improved);
    form.setAttribute("aria-busy","true");
    field.readOnly = true;
    if (c.improved) {
      button.textContent = "保存中";
      button.setAttribute("aria-disabled","true");
    }
    c.status("");
    c.later(() => {
      running = false;
      form.removeAttribute("aria-busy");
      button.removeAttribute("aria-disabled");
      field.readOnly = false;
      if (failThisSave) {
        if (c.improved) button.textContent = "重试保存";
        c.status("保存失败，输入已保留。","error");
      } else {
        if (c.improved) button.textContent = "已保存";
        c.status(`已写入本次实验 · ${title}`);
      }
    }, 1100);
  }
  c.on(form,"submit", e => { e.preventDefault(); save(); });
  c.on(field,"input", () => { if (!running) { button.textContent="保存"; c.status(""); } });
  return save;
}

function undoRemoval(c) {
  c.html(`<div class="pad"><p class="pad-title">我的清单</p><div class="note-rows"></div><div class="feedback-box" hidden></div>${resultLine()}</div>`);
  const titles = ["山脊草图","林线观察","步道手记"];
  const removed = [], rows = c.q(".note-rows"), feedback = c.q(".feedback-box");
  let pending = null;
  function render() {
    rows.replaceChildren();
    titles.forEach((name, i) => {
      if (removed.includes(i)) return;
      const row = document.createElement("div");
      row.className="note-row";
      row.innerHTML=`<span>${name}</span><button type="button" class="text-btn" data-remove="${i}" aria-label="移出${name}">移出</button>`;
      rows.append(row);
    });
    if (!rows.children.length) rows.textContent="清单已空";
    feedback.hidden = true;
    if (pending !== null) {
      feedback.innerHTML=`<p>移出「${titles[pending]}」？</p><div class="control-row">${textButton("取消","cancel")}${textButton("确认移出","confirm",true)}</div>`;
      feedback.hidden=false;
    } else if (c.improved && removed.length) {
      feedback.innerHTML=`<span>已移出「${titles[removed[removed.length-1]]}」</span>${textButton("撤销移出","undo")}`;
      feedback.hidden=false;
    }
  }
  function focusRow(index) {
    (rows.querySelector(`[data-remove="${index}"]`) || rows.querySelector("button") || c.q(".result")).focus();
  }
  function cancel() {
    const index=pending;
    pending=null;
    render();
    focusRow(index);
    c.status("已取消，清单保留原位。");
  }
  function remove(index) {
    if (index === null || removed.includes(index)) return;
    pending=null;
    removed.push(index);
    render();
    if (c.improved) c.q('[data-key="undo"]').focus();
    else focusRow(index);
    c.status(`清单剩 ${titles.length-removed.length} 条。`);
  }
  c.q(".result").tabIndex=-1;
  c.on(c.root,"click", e => {
    const target = e.target.closest("button");
    if (!target) return;
    if (target.hasAttribute("data-remove")) {
      const index=Number(target.dataset.remove);
      if (c.improved) remove(index);
      else { pending=index; render(); c.q('[data-key="cancel"]').focus(); }
    } else if (target.dataset.key==="confirm") remove(pending);
    else if (target.dataset.key==="cancel") cancel();
    else if (target.dataset.key==="undo" && removed.length) {
      const index=removed.pop(); render(); focusRow(index); c.status(`已恢复「${titles[index]}」，位置不变。`);
    }
  });
  c.on(c.root,"keydown", e => { if (e.key==="Escape" && pending!==null) { e.preventDefault(); cancel(); } });
  render();
}

function patientValidation(c) {
  const messageId="email-feedback-"+(c.improved?"b":"a");
  c.html(`<form class="pad" novalidate><label class="field"><span>接收笔记的邮箱</span><input type="email" autocomplete="off" placeholder="lin@example.com" aria-describedby="${messageId}"></label><div><button class="lab-button solid" type="submit">提交邮箱</button></div><p id="${messageId}" class="result" role="status"></p></form>`);
  const field=c.q("input");
  let hasError=false;
  function check(submitted=false) {
    const value=field.value.trim();
    const valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    hasError=!valid;
    field.setAttribute("aria-invalid",String(!valid));
    c.status(valid ? (submitted?"邮箱已通过校验。":"格式正确。") : (value?"邮箱还缺少完整域名。":"请填写邮箱。"), valid?"":"error");
  }
  c.on(field,"input", () => {
    if (!c.improved || hasError) check();
    else { c.status(""); field.removeAttribute("aria-invalid"); }
  });
  c.on(field,"blur", () => check());
  c.on("form","submit", e => { e.preventDefault(); check(true); if (hasError) field.focus(); });
  return () => { hasError=false; field.removeAttribute("aria-invalid"); field.value="lin@"; field.dispatchEvent(new Event("input",{bubbles:true})); };
}


function magneticSnap(c) {
  c.html(`<div class="frame-block"><div class="drag-board"><div class="drop-slot" aria-hidden="true"></div><button class="drag-tile" type="button" aria-label="移动图块，方向键微调，回车放下"><img alt="" draggable="false"></button></div>${resultLine()}</div>`);
  installPhoto(c,".drag-tile img");
  const board=c.q(".drag-board"), tile=c.q(".drag-tile"), slot=c.q(".drop-slot");
  let x=0, y=0, grab=null, placed=false, previousWidth=0, previousHeight=0;
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  function target() { return { x:slot.offsetLeft, y:slot.offsetTop }; }
  function position(rawX,rawY,drop=false) {
    const t=target(), margin=tile.offsetWidth/2;
    const near=Math.hypot(rawX-t.x,rawY-t.y)<=26;
    const attach=c.improved && near;
    x=clamp(attach?t.x:rawX, margin, board.clientWidth-margin);
    y=clamp(attach?t.y:rawY, margin, board.clientHeight-margin);
    placed=Math.hypot(x-t.x,y-t.y)<=2;
    tile.style.left=x+"px"; tile.style.top=y+"px";
    slot.classList.toggle("near",attach && !drop);
    tile.dataset.placed=String(placed);
    if (drop) c.status(placed? (c.improved?"已吸附到框中心。":"已手动对齐。") : `已放下，距框中心 ${Math.round(Math.hypot(x-t.x,y-t.y))} 像素。`);
  }
  function reflow() {
    const currentWidth=board.clientWidth,currentHeight=board.clientHeight;
    if (!currentWidth || !currentHeight) return;
    const t=target();
    const newX=placed?t.x:(previousWidth?x*currentWidth/previousWidth:currentWidth*.22);
    const newY=placed?t.y:(previousHeight?y*currentHeight/previousHeight:currentHeight*.5);
    previousWidth=currentWidth; previousHeight=currentHeight;
    position(newX,newY);
    if (!grab) slot.classList.remove("near");
  }
  function local(event) {
    const rect=board.getBoundingClientRect();
    return {x:event.clientX-rect.left-board.clientLeft,y:event.clientY-rect.top-board.clientTop};
  }
  c.on(tile,"pointerdown", e => {
    if (e.button!==0 || grab) return;
    const pt=local(e);
    grab={id:e.pointerId,dx:pt.x-x,dy:pt.y-y,startX:x,startY:y};
    tile.setPointerCapture(e.pointerId);
    tile.focus({preventScroll:true});
    c.status("正在拖动。");
    e.preventDefault();
  });
  c.on(tile,"pointermove", e => {
    if (!grab || grab.id!==e.pointerId) return;
    const pt=local(e);
    position(pt.x-grab.dx,pt.y-grab.dy);
  });
  c.on(tile,"pointerup", e => {
    if (!grab || grab.id!==e.pointerId) return;
    const pt=local(e);
    position(pt.x-grab.dx,pt.y-grab.dy,true);
    grab=null;
    tile.releasePointerCapture(e.pointerId);
  });
  c.on(tile,"pointercancel", () => { if (grab) { position(grab.startX,grab.startY,true); grab=null; } });
  let keyPoint=null;
  c.on(tile,"keydown", e => {
    const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if (arrows[e.key]) {
      e.preventDefault();
      if (!keyPoint) keyPoint={x,y};
      const step=e.shiftKey?15:4;
      keyPoint.x=clamp(keyPoint.x+arrows[e.key][0]*step,26,board.clientWidth-26);
      keyPoint.y=clamp(keyPoint.y+arrows[e.key][1]*step,26,board.clientHeight-26);
      position(keyPoint.x,keyPoint.y);
    } else if (e.key==="Enter" || e.key===" ") {
      e.preventDefault();
      position(keyPoint?.x??x,keyPoint?.y??y,true);
      keyPoint=null;
    }
  });
  c.on(tile,"pointerdown",()=>{keyPoint=null;});
  reflow();
  const observer=new ResizeObserver(reflow);
  observer.observe(board);
  c.disposeWith(()=>observer.disconnect());
  c.status("图块在左侧，目标框在右侧。");
  return () => { keyPoint=null; const t=target(); position(t.x-15,t.y+6,true); };
}

function easingMenu(c) {
  c.html(`<div class="pad"><p class="pad-title">阅读视图</p><div>${textButton("展开菜单","open",true)}</div><div class="menu-slot"><div class="menu-list" hidden><button type="button" data-view="摘要">摘要视图</button><button type="button" data-view="全文">全文视图</button></div></div><div class="trajectory" aria-hidden="true"><i></i></div>${resultLine()}</div>`);
  const button=c.q('[data-key="open"]'), menu=c.q(".menu-list"), dot=c.q(".trajectory i");
  const ease=c.improved?"cubic-bezier(.16,.76,.24,1)":"linear";
  function close() {
    menu.hidden=true; button.setAttribute("aria-expanded","false"); button.textContent="展开菜单";
    dot.style.left="0";
    for (const el of [menu,dot]) el.getAnimations?.().forEach(a=>a.cancel());
  }
  function open() {
    close();
    menu.hidden=false;
    button.textContent="收起菜单"; button.setAttribute("aria-expanded","true");
    dot.style.left="100%";
    c.animate(menu,[{opacity:.35,transform:"translateY(-26px)"},{opacity:1,transform:"translateY(0)"}],{duration:480,easing:ease});
    c.animate(dot,[{left:"0%"},{left:"100%"}],{duration:480,easing:ease});
  }
  close(); c.status("当前使用摘要视图。");
  c.on(button,"click",()=>menu.hidden?open():close());
  c.on(menu,"click", e => {
    const option=e.target.closest("[data-view]");
    if (option) { c.status(`已选${option.dataset.view}视图。`); close(); button.focus(); }
  });
  c.on(c.root,"keydown",e=>{ if(e.key==="Escape" && !menu.hidden){close();button.focus();} });
  return open;
}

function directionWizard(c) {
  c.html(`<div class="pad wizard"><p class="step-label"></p><div class="wiz-page"></div><div class="wiz-actions">${textButton("上一步","back")}${textButton("下一步","next",true)}</div>${resultLine()}</div>`);
  const page=c.q(".wiz-page"), prev=c.q('[data-key="back"]'), next=c.q('[data-key="next"]');
  let step=0, title="林间笔记", category="步道观察", done=false;
  function paint(direction=0) {
    c.q(".step-label").textContent=done?"完成":`${step+1} / 3`;
    page.replaceChildren();
    if (done) {
      page.innerHTML='<h4 class="pad-title" tabindex="-1">笔记已建立</h4><p class="summary"></p>';
      page.querySelector(".summary").textContent=`${title} · ${category}`;
    } else if (step===0) {
      page.innerHTML='<label class="field"><span>笔记标题</span><input name="title" maxlength="50"></label>';
      page.querySelector("input").value=title;
    } else if (step===1) {
      page.innerHTML='<label class="field"><span>收进哪个分类</span><select class="preview-select" name="category"><option>步道观察</option><option>林间摘录</option><option>待整理</option></select></label>';
      page.querySelector("select").value=category;
    } else {
      page.innerHTML='<h4 class="pad-title" tabindex="-1">确认笔记</h4><p class="summary"></p>';
      page.querySelector(".summary").textContent=`${title} · ${category}`;
    }
    prev.disabled=step===0 || done;
    next.textContent=done?"回到开头":(step===2?"完成":"下一步");
    if (direction) {
      const sign=c.improved?direction:1;
      page.dataset.enterFrom=sign===1?"right":"left";
      c.animate(page,[{opacity:.35,transform:`translateX(${sign*28}px)`},{opacity:1,transform:"translateX(0)"}],{duration:280,easing:"ease-out"});
      page.querySelector("input,select,h4")?.focus({preventScroll:true});
    }
  }
  function store() {
    if (step===0) title=page.querySelector("input")?.value.trim()??title;
    if (step===1) category=page.querySelector("select")?.value??category;
  }
  c.on(next,"click",()=>{
    if (done) { done=false;step=0;c.status("");paint(-1);return; }
    store();
    if (!title) { c.status("先写一个标题。","error");page.querySelector("input")?.focus();return; }
    c.status("");
    if (step===2) done=true; else step++;
    paint(1);
  });
  c.on(prev,"click",()=>{ if (step>0 && !done) {store();step--;c.status("");paint(-1);} });
  paint();
}

function shakeToFind(c) {
  c.html(`<div class="frame-block"><div class="v-screen shake-screen" aria-label="可移动鼠标的模拟桌面"><i class="fake-window w1"></i><i class="fake-window w2"></i><i class="fake-window w3"></i><i class="fake-pointer" aria-hidden="true"></i></div><div>${textButton("模拟摇动","shake")}</div>${resultLine()}</div>`);
  const screen=c.q(".v-screen"), pointer=c.q(".fake-pointer");
  let prev=null, lastTurn=0, sign=0, axis="", turns=0, foundTimer, simulated=0;
  function move(x,y,now) {
    const px=Math.max(1,Math.min(screen.clientWidth-14,x)), py=Math.max(1,Math.min(screen.clientHeight-19,y));
    pointer.style.left=px+"px"; pointer.style.top=py+"px";
    if (prev) {
      const dx=x-prev.x, dy=y-prev.y;
      const newAxis=Math.abs(dx)>Math.abs(dy)?"x":"y";
      const delta=newAxis==="x"?dx:dy;
      if (Math.abs(delta)>3) {
        if (now-lastTurn>520 || newAxis!==axis) { turns=0; sign=0; }
        const nextSign=Math.sign(delta);
        if (sign && sign!==nextSign) {
          turns++;
          if (turns>=3) {
            pointer.classList.toggle("found",c.improved);
            c.status(c.improved?(c.reduced?"已用静态描边标出指针。":"已找到，指针暂时放大。"):"摇动后指针仍为原尺寸。");
            c.cancel(foundTimer);
            foundTimer=c.later(()=>{pointer.classList.remove("found");},850);
            turns=0;
          }
        }
        sign=nextSign;axis=newAxis;lastTurn=now;
        prev={x,y};
      }
    } else prev={x,y};
  }
  function simulate() {
    const generation=++simulated;
    prev=null;sign=0;axis="";turns=0;
    const y=screen.clientHeight*.55, x=screen.clientWidth*.55;
    [0,-18,20,-22,22,0].forEach((offset,i)=>{
      c.later(()=>{
        if (generation!==simulated) return;
        move(x+offset,y,performance.now());
        if (c.reduced) { pointer.style.left=x+"px";pointer.style.top=y+"px"; }
      },i*42);
    });
  }
  c.on(screen,"pointermove",e=>{
    const r=screen.getBoundingClientRect();
    move(e.clientX-r.left,e.clientY-r.top,performance.now());
  });
  c.on(screen,"pointerleave",()=>{ prev=null;turns=0; });
  c.on('[data-key="shake"]',"click",simulate);
  c.status("箭头位于模拟桌面内。");
  return simulate;
}

function magicCorner(c) {
  c.html(`<div class="frame-block"><div class="v-screen corner-screen" aria-label="模拟屏幕"><i class="fake-window w2"></i><div class="corner-menu" hidden><strong>笔记菜单</strong><button type="button" class="text-btn" data-key="close">收起</button></div><button type="button" class="corner-start" aria-expanded="false">菜单</button><i class="fake-pointer" aria-hidden="true"></i></div><div>${textButton("推向左下角","corner")}</div>${resultLine()}</div>`);
  const screen=c.q(".corner-screen"), pointer=c.q(".fake-pointer"), start=c.q(".corner-start"), menu=c.q(".corner-menu");
  let active=null;
  function locate(x,y,commit=false) {
    const px=Math.max(0,Math.min(screen.clientWidth-1,x)), py=Math.max(0,Math.min(screen.clientHeight-1,y));
    pointer.style.left=px+"px";pointer.style.top=py+"px";
    pointer.style.transform=`scale(${px>screen.clientWidth-15?-1:1},${py>screen.clientHeight-20?-1:1})`;
    if (!commit) return;
    const hit=px>=start.offsetLeft && px<start.offsetLeft+start.offsetWidth && py>=start.offsetTop && py<start.offsetTop+start.offsetHeight;
    c.status(hit?"命中「菜单」，入口已打开。":"落在按钮外。试着对准「菜单」再松手。",hit?"":"error");
    screen.dataset.hit=String(hit);
    menu.hidden=!hit;
    start.setAttribute("aria-expanded",String(hit));
  }
  function eventPoint(e,commit) {
    const r=screen.getBoundingClientRect();
    locate(e.clientX-r.left-screen.clientLeft,e.clientY-r.top-screen.clientTop,commit);
  }
  c.on(screen,"pointerdown",e=>{
    if (e.button!==0 || e.target.closest("button")) return;
    active=e.pointerId;screen.setPointerCapture(active);eventPoint(e,false);
  });
  c.on(screen,"pointermove",e=>{ if(active===e.pointerId) eventPoint(e,false); });
  c.on(screen,"pointerup",e=>{if(active===e.pointerId){eventPoint(e,true);active=null;screen.releasePointerCapture(e.pointerId);}});
  c.on(screen,"pointercancel",()=>{active=null;});
  c.on(start,"click",()=>locate(start.offsetLeft+start.offsetWidth/2,start.offsetTop+start.offsetHeight/2,true));
  c.on('[data-key="close"]',"click",()=>{menu.hidden=true;start.setAttribute("aria-expanded","false");start.focus();c.status("菜单已收起。");});
  function fling() { locate(-40,screen.clientHeight+40,true); }
  c.on('[data-key="corner"]',"click",fling);
  c.status("可直接点击菜单，也可从屏内拖到角落。");
  return fling;
}


function progressiveImage(c) {
  c.html(`<div class="pad"><p class="mini-title">山脊图版</p><div class="land-frame"><span>尚未加载</span></div><div>${textButton("加载图片","load",true)}</div>${resultLine()}</div>`);
  const frame=c.q(".land-frame");
  let run=0;
  function loadImage() {
    const ticket=++run;
    frame.replaceChildren();
    frame.dataset.state="loading";
    frame.setAttribute("aria-busy","true");
    if (c.improved) {
      const small=new Image();
      small.alt="山脊低清预览";small.className="low"; small.src=c.assets.low;
      frame.append(small);
    }
    c.status(c.improved?"已显示低清预览，原图加载中。":"原图加载中，画面暂时留白。");
    const full=new Image();
    full.alt="晨雾中起伏的山脊与松林";
    full.src=c.assets.full;
    const ready=full.decode ? full.decode() : new Promise((resolve,reject)=>{
      if (full.complete && full.naturalWidth) resolve();
      else { full.onload=resolve;full.onerror=reject; }
    });
    // 只在学习展厅用固定的本地延迟模拟慢速到达，两版共用同一张本地原图。
    Promise.all([ready,new Promise(resolve=>c.later(resolve,1250))]).then(()=>{
      if (c.signal.aborted || run!==ticket) return;
      frame.replaceChildren(full);
      frame.dataset.state="sharp";frame.removeAttribute("aria-busy");
      c.status("清晰原图已就绪。");
    }).catch(()=>{
      if (c.signal.aborted || run!==ticket) return;
      frame.replaceChildren();
      frame.dataset.state="error";frame.removeAttribute("aria-busy");
      c.status("图版未能读取，可以再加载一次。","error");
    });
  }
  c.on('[data-key="load"]',"click",loadImage);
  return loadImage;
}

function opticalAlignment(c) {
  c.html(`<div class="pad"><p class="pad-title">山脊静音图集</p><div class="player-row"><button type="button" class="play-disc" aria-label="播放图集" aria-pressed="false"><span class="play-shape" aria-hidden="true"></span></button><div class="player-display"><img alt="山林局部"></div></div><div>${textButton("显示中心线","guide")}</div>${resultLine()}</div>`);
  installPhoto(c,".player-display img");
  const disc=c.q(".play-disc"), photo=c.q("img"), guide=c.q('[data-key="guide"]');
  const names=["松林","谷地","远山"], positions=["bottom","center","top"];
  let playing=false, index=0, timer;
  function show() {
    photo.style.objectPosition="center "+positions[index];
    c.status(`${playing?"播放中":"已停留"} · ${names[index]}（${index+1}/3）`);
  }
  function tick() {
    if (!playing) return;
    index=(index+1)%names.length;show();timer=c.later(tick,950);
  }
  c.on(disc,"click",()=>{
    playing=!playing; c.cancel(timer);
    disc.setAttribute("aria-pressed",String(playing));
    disc.setAttribute("aria-label",playing?"暂停图集":"播放图集");
    if (playing) tick(); else show();
  });
  function toggleGuides() {
    const on=disc.classList.toggle("guides");
    guide.textContent=on?"隐藏中心线":"显示中心线";
    guide.setAttribute("aria-pressed",String(on));
  }
  guide.setAttribute("aria-pressed","false");
  c.on(guide,"click",toggleGuides);
  show();
  return toggleGuides;
}

function balancedTitle(c) {
  const phrases=["沿着","林间","小径","寻找","雨后的","新绿"];
  const headline=phrases.join("");
  c.html(`<div class="pad"><p class="type-sample"></p><hr class="mini-rule"><label class="field"><span>文字栏宽</span><span class="range-row"><input type="range" min="8" max="15" step="1" value="12"><output></output></span></label></div>`);
  const field=c.q("input"), title=c.q(".type-sample");
  function setWidth() {
    const size=Number(field.value);
    title.style.setProperty("--measure",size+"em");
    title.textContent=headline;
    if (c.improved) {
      title.replaceChildren();
      for (const phrase of phrases) {
        const part=document.createElement("span");
        part.className="phrase";
        part.textContent=phrase;
        title.append(part);
      }
      if (!CSS.supports("text-wrap","balance") && headline.length>size) {
        const ideal=Math.ceil(headline.length/Math.ceil(headline.length/size));
        title.style.setProperty("--measure",Math.max(ideal,8)+"em");
      }
    }
    c.q("output").textContent=size+" 字";
  }
  c.on(field,"input",setWidth);
  setWidth();
  return ()=>{field.value=Number(field.value)===12?"9":"12"; setWidth();};
}

function softShadow(c) {
  c.html(`<div class="pad"><div class="layer-scene"><p class="mini-title">林间手记</p><div class="page-lines" aria-hidden="true"></div><div class="excerpt" hidden><strong>步道摘录</strong><p>晨雾散开，林线渐渐清楚。</p><button type="button" class="text-btn" data-key="collect">加入待读</button></div></div><div>${textButton("打开摘录","open",true)}</div>${resultLine()}</div>`);
  const layer=c.q(".excerpt"), toggle=c.q('[data-key="open"]'), collect=c.q('[data-key="collect"]');
  function setOpen(on) {
    layer.hidden=!on;toggle.textContent=on?"收起摘录":"打开摘录";
    toggle.setAttribute("aria-expanded",String(on));
  }
  c.on(toggle,"click",()=>setOpen(layer.hidden));
  c.on(collect,"click",()=>{setOpen(false);c.status("「步道摘录」已加入待读。");toggle.focus({preventScroll:true});});
  c.on(c.root,"keydown",e=>{if(e.key==="Escape"&&!layer.hidden){setOpen(false);toggle.focus();}});
  setOpen(false);
  return ()=>setOpen(true);
}

function edgeFade(c) {
  const names=["山口出发","石阶与松针","林线转折","溪流交汇","午后风向","苔色样本","背阴坡地","回程路标"];
  c.html(`<div class="pad"><p class="pad-title">沿途目录</p><div class="scroll-frame"><div class="scroll-list" tabindex="0" aria-label="可滚动的沿途目录">${names.map((n,i)=>`<button type="button" aria-pressed="false"><span class="mono">${String(i+1).padStart(2,"0")}</span>　${n}</button>`).join("")}</div></div>${resultLine()}</div>`);
  const list=c.q(".scroll-list"), frame=c.q(".scroll-frame");
  function update() {
    const atEnd=list.scrollTop+list.clientHeight>=list.scrollHeight-1;
    frame.classList.toggle("has-more",!atEnd);
  }
  c.on(list,"scroll",update,{passive:true});
  c.on(list,"click",e=>{
    const selected=e.target.closest("button");
    if (!selected) return;
    for(const item of list.querySelectorAll("button")) item.setAttribute("aria-pressed",String(item===selected));
    c.status("已选 · "+names[Array.from(list.children).indexOf(selected)]);
  });
  c.on(list,"keydown",e=>{
    if (e.key==="End" || e.key==="Home") {
      e.preventDefault();
      list.scrollTop=e.key==="End"?list.scrollHeight:0;
      update();
    }
  });
  const observer=new ResizeObserver(update);
  observer.observe(list);c.disposeWith(()=>observer.disconnect());
  update();
  return ()=>{list.scrollTop=list.scrollTop+list.clientHeight>=list.scrollHeight-1?0:list.scrollHeight;update();};
}


function proximityForm(c) {
  const labels=["观察地点","天气","记录人"];
  const sample=["杉树林道","多云","观察员甲"];
  c.html(`<form class="pad" novalidate><div class="group-form">${labels.map((x,i)=>`<label class="group-field"><span>${x}</span><input name="f${i}" maxlength="36" autocomplete="off"></label>`).join("")}</div><div><button class="lab-button solid" type="submit">保存记录</button></div>${resultLine()}</form>`);
  const fields=Array.from(c.root.querySelectorAll("input"));
  c.on("form","submit",e=>{
    e.preventDefault();
    const index=fields.findIndex(field=>!field.value.trim());
    if (index!==-1) { fields[index].setAttribute("aria-invalid","true");c.status("请填写"+labels[index]+"。","error");fields[index].focus();return; }
    c.status("已保存 · "+fields.map(field=>field.value.trim()).join(" / "));
  });
  c.on("form","input",e=>{e.target.removeAttribute("aria-invalid");c.status("");});
  return ()=>{fields.forEach((f,i)=>{f.value=sample[i];f.removeAttribute("aria-invalid");});c.status("示例已填，可以修改或保存。");};
}

function groupedNumber(c) {
  const numbers=["0012345600789012","0042789000167354","0008291460357281"];
  c.html(`<form class="pad" novalidate><span class="small-label">观察记录编号</span><p class="long-ref"></p><label class="field"><span>第 9 至 12 位</span><input name="part" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="输入四位数字"></label><div class="control-row"><button type="submit" class="lab-button solid">核对</button>${textButton("复制原始值","copy")}</div><label class="field manual-copy" hidden><span>原始值已选中，可手动复制</span><input readonly></label>${resultLine()}</form>`);
  let index=0;
  const ref=c.q(".long-ref"), field=c.q('[name="part"]'), manual=c.q(".manual-copy"), plain=manual.querySelector("input");
  function paint() {
    const raw=numbers[index];
    ref.replaceChildren();
    if(c.improved) {
      for(const group of raw.match(/.{4}/g)) {
        const text=document.createElement("span");text.className="group-digits";text.textContent=group;ref.append(text);
      }
    } else ref.textContent=raw;
    ref.setAttribute("aria-label",raw);
    field.value="";field.removeAttribute("aria-invalid");manual.hidden=true;plain.value=raw;c.status("");
  }
  c.on("form","submit",e=>{
    e.preventDefault();
    const ok=field.value===numbers[index].slice(8,12);
    field.setAttribute("aria-invalid",String(!ok));
    c.status(ok?"核对正确，前导零也保留了。":"再看第 9 至 12 位，按原样输入。",ok?"":"error");
  });
  c.on('[data-key="copy"]',"click",async()=>{
    const raw=numbers[index];
    try {
      if (!navigator.clipboard?.writeText) throw new Error("manual");
      await navigator.clipboard.writeText(raw);
      if (!c.signal.aborted && numbers[index]===raw) c.status("已复制完整原值 · "+raw);
    } catch {
      if (c.signal.aborted || numbers[index]!==raw) return;
      manual.hidden=false;plain.value=raw;plain.focus();plain.select();
      let copied=false;
      try { copied=document.execCommand("copy"); } catch { /* 手动复制框可继续使用。 */ }
      if (copied) { manual.hidden=true;c.q('[data-key="copy"]').focus();c.status("已复制完整原值 · "+raw); }
      else c.status("请用系统的复制命令。");
    }
  });
  paint();
  return ()=>{index=(index+1)%numbers.length;paint();};
}

function tolerantPhone(c) {
  const sample="020-5550 0186 转 08";
  c.html(`<form class="pad" novalidate><label class="field"><span>联系电话（演示）</span><input type="tel" name="phone" autocomplete="off" maxlength="64" placeholder="号码，可带分机"></label><div class="control-row"><button type="submit" class="lab-button solid">校验号码</button>${textButton("填入示例","sample")}</div>${resultLine()}</form>`);
  const field=c.q("input");
  function validate() {
    const raw=field.value.trim();
    let main=raw, extension="";
    if (c.improved) {
      const suffix=raw.match(/\s*(?:转|x|ext\.?)\s*(\d{1,6})$/i);
      if (suffix) {main=raw.slice(0,suffix.index);extension=suffix[1];}
      main=main.replace(/[\s\-‐‑–]/g,"");
    } else {
      const suffix=raw.match(/x(\d{1,6})$/);
      if (suffix) {main=raw.slice(0,suffix.index);extension=suffix[1];}
    }
    const ok=/^\+?\d{7,15}$/.test(main);
    field.setAttribute("aria-invalid",String(!ok));
    if (ok) c.status("已接受 · "+main+(extension?"　分机 "+extension:""));
    else c.status(c.improved?"请检查主号（7 至 15 位）和分机。":"请输入连续数字，可带开头的 + 和 x 分机。","error");
  }
  function fill() {
    field.value=sample;field.removeAttribute("aria-invalid");c.status("已填入示例，点「校验号码」。");
  }
  c.on("form","submit",e=>{e.preventDefault();validate();});
  c.on(field,"input",()=>{field.removeAttribute("aria-invalid");c.status("");});
  c.on('[data-key="sample"]',"click",fill);
  return fill;
}


export const examples = {
  "01": pressFeedback,
  "02": saveStatus,
  "03": undoRemoval,
  "04": patientValidation,
  "05": magneticSnap,
  "06": easingMenu,
  "07": directionWizard,
  "08": shakeToFind,
  "09": magicCorner,
  "10": progressiveImage,
  "11": opticalAlignment,
  "12": balancedTitle,
  "13": softShadow,
  "14": edgeFade,
  "15": proximityForm,
  "16": groupedNumber,
  "17": tolerantPhone
};

// 拖动后立即切项时，部分触屏浏览器会吞掉下一次兼容 click。
// 仅接管工具栏内完整、短距离的单指轻点。滚动、长按和键盘仍交给浏览器。
export function supportTap(button, signal) {
  let start;
  button.addEventListener("touchstart",event=>{
    const point=event.touches[0];
    start=event.touches.length===1?{x:point.clientX,y:point.clientY,time:performance.now()}:null;
  },{passive:true, signal});
  button.addEventListener("touchmove",event=>{
    const point=event.touches[0];
    if (!start || event.touches.length!==1 || Math.hypot(point.clientX-start.x,point.clientY-start.y)>8) start=null;
  },{passive:true, signal});
  button.addEventListener("touchcancel",()=>{start=null;},{passive:true, signal});
  button.addEventListener("touchend",event=>{
    const tap=start, point=event.changedTouches[0];
    start=null;
    if (!tap || !event.cancelable || event.touches.length || performance.now()-tap.time>550) return;
    if (Math.hypot(point.clientX-tap.x,point.clientY-tap.y)>8 || !button.contains(document.elementFromPoint(point.clientX,point.clientY))) return;
    event.preventDefault();
    button.click();
  },{passive:false, signal});
}
