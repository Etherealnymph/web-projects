(function (root) {
  'use strict';
  const lib = typeof module === 'object' ? require('./engine.js') : root.Cellarium;
  const { decodeRLE, LIFE } = lib;
  const rules = [
    ['康威生命游戏', LIFE, '经典规则，既能保持稳定结构，也会产生移动和振荡。'],
    ['高等生命', 'B36/S23', '增加 6 邻居诞生条件，试试能一分为二的复制子。'],
    ['种子', 'B2/S', '所有活细胞只活一代，成对的细胞会点燃新的波纹。'],
    ['迷宫', 'B3/S12345', '细胞沿着细长的通道蔓延，逐步形成迷宫。'],
    ['昼与夜', 'B3678/S34678', '将活细胞与空格对调，环绕画布上的演化也恰好反转。'],
    ['不朽生命', 'B3/S012345678', '所有活细胞都将保留，适合观察不断延伸的生长路径。'],
    ['奇偶复制', 'B1357/S1357', '周围有奇数个活细胞时点亮，形成重复的分形。'],
    ['珊瑚', 'B3/S45678', '密集区域留存，新生细胞勾勒出珊瑚般的分枝。'],
    ['钻石变形虫', 'B35678/S5678', '大片细胞会聚成菱形，边缘持续起伏。'],
    ['二乘二', 'B36/S125', '成组的方块能组成特殊的振荡结构。'],
    ['退火', 'B4678/S35678', '大小不一的团块逐渐连成平滑的区域。'],
    ['莫利', 'B368/S245', '密集的细胞群会分裂为小岛，偶尔有飞船穿过。']
  ].map(([name, code, description]) => ({ name, code, description }));

  // Handmade half-wing, mirrored about the central column. Every mark is alive.
  const half = [
    '                         ####',
    '                     ###### ##',
    '     ##           ######  # ##',
    '    #  #        #####   ##  ##',
    '    #         ####   ####  ##',
    '   #        ####  ###### # ##',
    '   #       ###  ######  ## ###',
    '  #      ###  ######   ### ##',
    '  #     ###  #####  ##  #  ##',
    ' #     ###  ###   #####   ###',
    ' #    ###  ##  ######## ## #',
    '###  ### ##  ########  ### #',
    '### ### #  ########   ### ##',
    ' # ### # ######    ##### ##',
    '## ##  ####    ########  ##',
    '##### ##   #########  # ##',
    '## ###   #######    ## ##',
    '## ##  #####    ##### ##',
    '###  ###    ####### ##',
    '## ####  ###########',
    '##  #############',
    '### ###    #########',
    '## ##  ####    #######',
    '##  ##  ######   ## ###',
    '## # ##  ########  #  ##',
    '## #  ##  ###  ###  # ##',
    '#  ## ###  #    ## ## ##',
    '#  ##  ##  #    ## ## ##',
    '#   ##  ##  ####  ## ##',
    '#   ##  ###     ###  ##',
    '#    ##   ######## ###',
    '     ###  ##  ##  ###',
    '      ###   ##  ####',
    '       ############',
    '        ###  ####',
    '              ##',
    '               ##',
    '                ##',
    '                ##',
  ];
  function mirrored(rows) {
    const mid = Math.max(...rows.map(s => s.length)) - 1;
    const points = [];
    rows.forEach((s, y) => [...s].forEach((c, x) => {
      if (c !== '#') return;
      points.push([mid + x, y]);
      if (x) points.push([mid - x, y]);
    }));
    return { w: mid * 2 + 1, h: rows.length, points };
  }
  const butterfly = mirrored(half);
  function fromRows(rows) {
    const points = [];
    rows.forEach((line, y) => [...line].forEach((c, x) => { if (c === '#') points.push([x, y]); }));
    return { w: Math.max(...rows.map(s => s.length)), h: rows.length, points };
  }
  function rle(w, h, body) {
    return decodeRLE('x = ' + w + ', y = ' + h + '\n' + body);
  }
  function rosette(rad, petals, width, phase) {
    const points = [];
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) {
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      const f = Math.cos(a * petals + phase);
      if (Math.abs(r - (rad - 1) * (0.63 + 0.34 * f)) < width ||
          Math.abs(r - (rad - 1) * (0.36 - 0.19 * f)) < 0.65 || r < 1.1)
        points.push([x + rad, y + rad]);
    }
    return { w: 2 * rad + 1, h: 2 * rad + 1, points };
  }
  function constellation() {
    const points = [];
    for (let i = 0; i < 4; i++) {
      const pattern = rle(3, 3, 'bo$2bo$3o!');
      for (let [x, y] of pattern.points) {
        x -= 13; y -= 13;
        for (let r = 0; r < i; r++) [x, y] = [-y, x];
        points.push([x + 13, y + 13]);
      }
    }
    return { w: 27, h: 27, points };
  }
  const patterns = [];
  function add(id, title, category, description, data, hue, rule = LIFE) {
    patterns.push({ ...data, id, title, category, description, hue, rule });
  }
  add('wings', '极光蝶', '创意', '对称的蝶翼会在第一代散开。试着擦去一侧的几个细胞，比较两翼的轨迹。', butterfly, 0);
  add('glider', '滑翔机', '飞船', '5 个细胞构成的小飞船，每 4 代沿对角线移动一格。', rle(3, 3, 'bo$2bo$3o!'), 1);
  add('pulsar', '脉冲星', '振荡', '四组对称的振荡结构，每 3 代回到初始形状。',
    rle(13, 13, '2b3o3b3o2$o4bobo4bo$o4bobo4bo$o4bobo4bo$2b3o3b3o2$2b3o3b3o$o4bobo4bo$o4bobo4bo$o4bobo4bo2$2b3o3b3o!'), 2);
  add('ship', '轻型飞船', '飞船', '向左飞行的轻型飞船，每 4 代水平前进两格。', rle(5, 4, 'bo2bo$o4b$o3bo$4o!'), 3);
  add('heart', '心跳', '创意', '心形边缘会向内收缩，细胞散开后又在中心相遇。',
    mirrored(['   ####','  ##  ##',' ##    ##','##   #  #','#   ### #','#  ##  ##','#     ##','     ##','    ##','   ##','  ##',' ##','##','#']), 4);
  add('gun', '滑翔机枪', '发射器', '高斯帕滑翔机枪每 30 代发射一架滑翔机，向右下方飞行。',
    rle(36, 9, '24bo$22bobo$12b2o6b2o12b2o$11bo3bo4b2o12b2o$2o8bo5bo3b2o$2o8bo3bob2o4bobo$10bo5bo7bo$11bo3bo$12b2o!'), 5);
  add('replicator', '复制子', '异规则', '在高等生命中，每隔一段时间分裂复制。第 12 代能看到两个副本。',
    rle(5, 5, '2b3o$bo2bo$o3bo$o2bo$3o!'), 1, 'B36/S23');
  add('lace', '冰花', '异规则', '种子规则下的八瓣冰花，沿着四角不断迸发新枝。', rosette(14, 8, 0.8, 0), 5, 'B2/S');
  add('labyrinth', '回廊', '异规则', '观察弯曲的细线如何从花心向外铺满画布。', rosette(9, 4, 1.1, Math.PI), 3, 'B3/S12345');
  add('collision', '四向碰撞', '飞船', '四架滑翔机同时向中心靠拢，会留下什么？', constellation(), 0);
  add('lotus', '星莲', '创意', '双层的八瓣花在康威规则下重新组合。', rosette(19, 8, 1.2, Math.PI), 4);
  add('pentadecathlon', '五连钻', '振荡', '一排 10 个细胞在短暂变化后进入周期为 15 的循环。', rle(10, 1, '10o!'), 2);
  add('r', 'R 五连块', '长寿', '5 个细胞引发长时间的变化。缩小视图追踪飞离中心的滑翔机。', rle(3, 3, 'b2o$2o$bo!'), 4);
  add('acorn', '橡果', '长寿', '由 7 个细胞起步，逐渐散成复杂的细胞群。', rle(7, 3, 'bo$3bo$2o2b3o!'), 1);
  add('beacon', '信标', '振荡', '两个斜对的方块交替失去和补回内角，每两代闪烁一次。', rle(4, 4, '2o$2o$2b2o$2b2o!'), 3);
  add('toad', '蟾蜍', '振荡', '两排错开的短线，在两个形态间切换。', rle(4, 2, 'b3o$3o!'), 5);
  add('blink', '闪烁器', '振荡', '三个相连的细胞，每一代旋转 90 度。', rle(3, 1, '3o!'), 2);
  add('fractal', '万花筒', '异规则', '一个十字在奇偶复制规则下不断复制，形成对称的分形。', fromRows([' # ', '###', ' # ']), 0, 'B1357/S1357');

  const api = { rules, patterns };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign(lib, api);
})(globalThis);
