/* 时区移民局 · 三方向初稿共用内核：算时间，不负责长相 */
(function () {
  'use strict';

  var CITIES = [
    {tz:'Pacific/Honolulu', p:'honolulu',    cn:'檀香山',   role:'夏威夷岛民', line:'海浪把闹钟搅碎了，没人去捡。'},
    {tz:'America/Los_Angeles', p:'los-angeles', cn:'洛杉矶',   role:'加州浪人',   line:'海雾还没散，冲浪板先醒了。'},
    {tz:'America/Denver', p:'denver',      cn:'丹佛',     role:'落基山猎手', line:'山里的空气比闹钟管用。'},
    {tz:'America/Mexico_City', p:'mexico-city', cn:'墨西哥城', role:'墨西哥早鸟', line:'玉米饼摊的火先点着了。'},
    {tz:'America/Chicago', p:'chicago',     cn:'芝加哥',   role:'中西部老实人', line:'深盘披萨还在炉子里，门口已经有人等。'},
    {tz:'America/New_York', p:'new-york',    cn:'纽约',     role:'纽约金融精英', line:'开盘前那杯咖啡，刚好够凉一凉。'},
    {tz:'America/Sao_Paulo', p:'sao-paulo',   cn:'圣保罗',   role:'桑巴舞者',   line:'昨晚的鼓点还没停，天就亮了。'},
    {tz:'America/Argentina/Buenos_Aires', p:'buenos-aires', cn:'布宜诺斯艾利斯', role:'探戈客', line:'这座城本来就习惯很晚才睡。'},
    {tz:'Atlantic/Reykjavik', p:'reykjavik',  cn:'雷克雅未克', role:'冰岛隐士', line:'极光刚退，世界还很安静。'},
    {tz:'Europe/London', p:'london',       cn:'伦敦',     role:'英国绅士',   line:'红茶沏好了，报纸躺在门垫上。'},
    {tz:'Europe/Paris', p:'paris',        cn:'巴黎',     role:'巴黎浪子',   line:'街角咖啡馆刚把卷帘门拉起来。'},
    {tz:'Europe/Berlin', p:'berlin',       cn:'柏林',     role:'柏林电子客', line:'夜店刚散场，最早清醒的人走在街上。'},
    {tz:'Europe/Rome', p:'rome',         cn:'罗马',     role:'罗马闲人',   line:'广场上还没有人来喂鸽子。'},
    {tz:'Africa/Cairo', p:'cairo',        cn:'开罗',     role:'开罗商人',   line:'集市的第一壶茶正在烧。'},
    {tz:'Africa/Johannesburg', p:'johannesburg', cn:'约翰内斯堡', role:'南非旅人', line:'草原刚醒，第一缕光落在草尖上。'},
    {tz:'Europe/Moscow', p:'moscow',       cn:'莫斯科',   role:'战斗民族',   line:'伏特加还没醒，街上只有扫雪的人。'},
    {tz:'Asia/Dubai', p:'dubai',          cn:'迪拜',     role:'迪拜土豪',   line:'骆驼刚上班，玻璃幕墙先亮了。'},
    {tz:'Asia/Karachi', p:'karachi',        cn:'卡拉奇',   role:'南亚生意人', line:'第一杯奶茶已经下锅。'},
    {tz:'Asia/Kolkata', p:'mumbai',        cn:'孟买',     role:'孟买上班族', line:'第一班本地火车已经挤满了人。'},
    {tz:'Asia/Dhaka', p:'dhaka',          cn:'达卡',     role:'达卡纺织工', line:'缝纫机比太阳先开工。'},
    {tz:'Asia/Bangkok', p:'bangkok',        cn:'曼谷',     role:'曼谷慢生活', line:'街边摊刚支起第一口锅。'},
    {tz:'Asia/Singapore', p:'singapore',      cn:'新加坡',   role:'狮城精英',   line:'金融区的电梯开始往上走。'},
    {tz:'Asia/Shanghai', p:'shanghai',       cn:'上海',     role:'本地人',     line:'弄堂口的豆浆刚滚，护照还是新的。'},
    {tz:'Asia/Hong_Kong', p:'hong-kong',      cn:'香港',     role:'港式早茶客', line:'第一笼虾饺刚出屉。'},
    {tz:'Asia/Taipei', p:'taipei',         cn:'台北',     role:'台北文青',   line:'豆浆店刚磨好第一锅。'},
    {tz:'Asia/Seoul', p:'seoul',          cn:'首尔',     role:'首尔卷王',   line:'补习班刚下课，街上全是背着书包的影子。'},
    {tz:'Asia/Tokyo', p:'tokyo',          cn:'东京',     role:'东京社畜',   line:'满员电车还有十分钟才来。'},
    {tz:'Australia/Sydney', p:'sydney',    cn:'悉尼',     role:'澳洲冲浪党', line:'海面正好，板子已经绑上车顶。'},
    {tz:'Pacific/Noumea', p:'noumea',      cn:'努美阿',   role:'南太平洋岛民', line:'海水温度刚好，会议可以等。'},
    {tz:'Pacific/Auckland', p:'auckland',    cn:'奥克兰',   role:'中土世界人', line:'羊群先起了，草上还挂着露水。'},
    {tz:'Pacific/Apia', p:'apia',        cn:'阿皮亚',   role:'萨摩亚闲人', line:'这里的时间本来就比别处慢一天。'}
  ];

  var LEVELS = ['自律得可疑','轻度时差','深度时差','时区漂移','已换国籍'];

  /* 一天里的几个时刻，每个时刻都能拿去对表 */
  var SCENES = [
    {id:'wake',   label:'起床',  verb:'起床',   at:480,  target:'08:00'},
    {id:'lunch',  label:'午饭',  verb:'吃午饭', at:720,  target:'12:00'},
    {id:'off',    label:'下班',  verb:'下班',   at:1080, target:'18:00'},
    {id:'dinner', label:'晚饭',  verb:'吃晚饭', at:1170, target:'19:30'},
    {id:'sleep',  label:'睡觉',  verb:'睡',     at:1380, target:'23:00'}
  ];

  var SCENE_LINES = {
    lunch: [
      '{city}的街上，有人端着盘子站在门口吃。',
      '{city}的遮阳棚底下坐满了人。',
      '{city}的午后有点长，谁都吃得不急。',
      '{city}的塑料凳已经摆到马路边。'
    ],
    off: [
      '{city}的街上开始有人拎着菜往家走。',
      '{city}的路口堵起来，全是往家赶的人。',
      '{city}的写字楼门口，烟点了一排。',
      '{city}的天还没黑透，楼里的灯先灭了。'
    ],
    dinner: [
      '{city}的巷子里飘出油烟味。',
      '{city}的餐厅门口开始有人排队。',
      '{city}的桌上摆了一圈杯子。',
      '{city}夜里最热闹的几个小时，刚开始。'
    ],
    sleep: [
      '{city}的窗户一片片黑下去。',
      '{city}的街上只剩便利店还亮着。',
      '{city}的最后一班车刚开走。',
      '{city}安静下来了，连狗都不叫。'
    ]
  };

  function sceneOf(id){
    for (var i=0;i<SCENES.length;i++) if (SCENES[i].id === id) return SCENES[i];
    return SCENES[0];
  }

  /* 一天是圆的：23:50 和 00:10 只差 20 分钟 */
  function ring(a, b){
    var d = Math.abs(a - b);
    return Math.min(d, 1440 - d);
  }

  function verdictFor(sc, cn){
    var head;
    if (sc.id === 'wake') head = cn + '的早晨';
    else if (sc.id === 'lunch') head = cn + '的午饭';
    else if (sc.id === 'off') head = '在' + cn + '下班';
    else if (sc.id === 'dinner') head = cn + '的晚饭';
    else head = cn + '的夜';
    return {t: head + '。', h: '<b>' + head + '</b>。'};
  }

  function partsIn(tz, d){
    var f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hour12:false,
      year:'numeric', month:'2-digit', day:'2-digit',
      hour:'2-digit', minute:'2-digit', second:'2-digit'
    });
    var o = {}, ps = f.formatToParts(d);
    for (var i=0;i<ps.length;i++) o[ps[i].type] = ps[i].value;
    var h = parseInt(o.hour,10); if (h === 24) h = 0;
    return {y:+o.year, m:+o.month, d:+o.day, h:h, mi:+o.minute, s:+o.second};
  }

  function offsetMin(tz, d){
    var p = partsIn(tz, d);
    return Math.round((Date.UTC(p.y, p.m-1, p.d, p.h, p.mi, p.s) - d.getTime()) / 60000);
  }

  function minutesOfDay(tz, d){
    var p = partsIn(tz, d);
    return p.h * 60 + p.mi + p.s / 60;
  }

  function pad(n){ return (n<10?'0':'') + n; }
  function hhmm(tz, d){ var p = partsIn(tz, d); return pad(p.h) + ':' + pad(p.mi); }

  function offsetLabel(tz, d){
    var m = offsetMin(tz, d), a = Math.abs(m);
    return 'UTC' + (m<0?'−':'+') + (a%60===0 ? a/60 : (a/60).toFixed(1).replace('.0',''));
  }

  function enName(tz){ return tz.split('/').pop().replace(/_/g,' ').toUpperCase(); }

  function findCity(tz){
    for (var i=0;i<CITIES.length;i++) if (CITIES[i].tz === tz) return CITIES[i];
    return {tz:tz, cn:tz.split('/').pop().replace(/_/g,' '), role:'本地人', line:'你本来就住这儿。'};
  }

  var deviceZone = '';
  try { deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch(e){}

  var state = {
    here: deviceZone || 'Asia/Shanghai',
    wake: null,
    pick: null,
    force: '',
    scene: 'wake'
  };

  function baseInstant(){ return state.wake || new Date(); }

  function compute(){
    var now = baseInstant();
    var sc = sceneOf(state.scene);
    var target = sc.at;
    var here = findCity(state.here);
    var hereMin = minutesOfDay(state.here, now);

    var list = CITIES.map(function(c){
      var m = minutesOfDay(c.tz, now);
      return {city:c, min:m, gap:ring(m, target)};
    }).sort(function(a,b){ return a.gap - b.gap; });

    var chosen = null, i;
    if (state.force){
      for (i=0;i<list.length;i++) if (list[i].city.tz === state.force) chosen = list[i];
    }
    if (!chosen && state.pick){
      for (i=0;i<list.length;i++) if (list[i].city.tz === state.pick) chosen = list[i];
    }
    if (!chosen) chosen = list[0];

    var city = chosen.city;
    var cityMin = chosen.min;
    var cityTime = hhmm(city.tz, now);
    var hereTime = hhmm(state.here, now);
    var diff = cityMin - hereMin;
    if (diff > 720) diff -= 1440;
    if (diff < -720) diff += 1440;

    var vd = verdictFor(sc, city.cn);
    var verdict = vd.t, vhtml = vd.h;

    var late = ring(hereMin, target);
    var lv = late <= 15 ? 0 : late <= 60 ? 1 : late <= 180 ? 2 : late <= 300 ? 3 : 4;

    /* 候选条只留时间不一样的：同一时区重复出现没意义 */
    var shown = [], seen = {}, k;
    for (i=0;i<list.length && shown.length<8;i++){
      var key = Math.round(list[i].min);
      if (seen[key]) continue;
      seen[key] = 1; shown.push(list[i]);
    }
    var inShown = false;
    for (i=0;i<shown.length;i++) if (shown[i].city.tz === city.tz) inShown = true;
    if (!inShown) shown.unshift(chosen);

    var chips = shown.map(function(it){
      return {
        tz: it.city.tz, cn: it.city.cn, role: it.city.role,
        time: hhmm(it.city.tz, now), active: it.city.tz === city.tz
      };
    });

    var diffHours = Math.abs(diff/60);
    var diffHoursText = (Math.abs(diffHours - Math.round(diffHours)) < 0.05)
      ? String(Math.round(diffHours)) : diffHours.toFixed(1);

    var ci = 0;
    for (i=0;i<CITIES.length;i++) if (CITIES[i].tz === city.tz) ci = i;
    var pool = SCENE_LINES[sc.id];
    var line = sc.id === 'wake' ? city.line : pool[ci % pool.length].replace('{city}', city.cn);

    return {
      sceneId: sc.id,
      sceneLabel: sc.label,
      sceneVerb: sc.verb,
      sceneTarget: sc.target,
      hereTz: state.here,
      hereName: here.cn,
      hereEn: enName(state.here),
      hereTime: hereTime,
      hereOffset: offsetLabel(state.here, now),
      cityTz: city.tz,
      cityName: city.cn,
      cityEn: enName(city.tz),
      photo: 'assets/photos/' + (city.p || 'moscow') + '.jpg',
      photoNight: 'assets/photos/night/' + (city.p || 'moscow') + '.jpg',
      isNight: (parseInt(cityTime.slice(0, 2), 10) >= 19 || parseInt(cityTime.slice(0, 2), 10) < 6),
      cityTime: cityTime,
      cityOffset: offsetLabel(city.tz, now),
      role: city.role,
      line: line,
      verdict: verdict,
      verdictHtml: vhtml,
      levelIndex: lv,
      levelName: LEVELS[lv],
      levelCount: LEVELS.length,
      diffHoursText: diffHoursText,
      diffDir: diff < 0 ? -1 : diff > 0 ? 1 : 0,
      chips: chips,
      serial: 1467 + Math.abs(city.tz.length * 37) % 900
    };
  }

  function emit(){
    document.dispatchEvent(new CustomEvent('tz:view', {detail: compute()}));
  }

  function setWake(hhmmStr){
    if (!hhmmStr) return;
    var p = partsIn(state.here, new Date());
    var hh = parseInt(hhmmStr.split(':')[0],10), mm = parseInt(hhmmStr.split(':')[1],10);
    var u = Date.UTC(p.y, p.m-1, p.d, hh, mm, 0);
    state.wake = new Date(u - offsetMin(state.here, new Date()) * 60000);
    state.pick = null;
    emit();
  }

  function setHere(tz){
    state.here = tz; state.wake = null; state.pick = null; emit();
  }

  function setForce(tz){ state.force = tz || ''; state.pick = null; emit(); }

  function setPick(tz){ state.pick = tz; state.force = ''; emit(); }

  function shuffle(){
    var v = compute();
    var pool = CITIES.filter(function(c){ return c.tz !== v.cityTz; });
    state.pick = pool[Math.floor(Math.random()*pool.length)].tz;
    state.force = '';
    emit();
  }

  function setScene(id){ state.scene = sceneOf(id).id; state.pick = null; state.force = ''; emit(); }

  function copyText(){
    var v = compute();
    return '我 ' + v.hereTime + ' 才' + v.sceneVerb + '，但' + v.cityName + '这会儿才 ' + v.cityTime + '。\n' +
      '所以我今天是' + v.role + '。\n' +
      v.line + '\n#时区移民局';
  }

  function copy(){
    var txt = copyText();
    if (navigator.clipboard && window.isSecureContext){
      navigator.clipboard.writeText(txt).then(function(){ flash('已复制'); }, function(){ legacy(txt); });
    } else { legacy(txt); }
  }

  function legacy(txt){
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch(e){}
    document.body.removeChild(ta);
    flash(ok ? '已复制' : '复制失败，手动选中吧');
  }

  function flash(msg){
    var t = document.getElementById('toast');
    if (!t){ t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = 'toast show';
    clearTimeout(flash._t);
    flash._t = setTimeout(function(){ t.className = 'toast'; }, 1500);
  }

  window.TZ = {
    cities: CITIES,
    levels: LEVELS,
    scenes: SCENES,
    init: function(cb){ document.addEventListener('tz:view', function(e){ cb(e.detail); }); emit(); },
    setWake: setWake, setHere: setHere, setForce: setForce, setPick: setPick,
    setScene: setScene,
    shuffle: shuffle, copy: copy, copyText: copyText,
    compute: compute, flash: flash
  };
})();
