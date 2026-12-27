/* A photographic itinerary. Conditions are evaluated against the actual
   exposure, route, weather, location and camera when the shutter fires. */
window.FieldGuide = (() => {
  const tasks = [
    {
      title: '烟过长桥',
      caption: '在桥上，用环绕镜头拍一列蒸汽客车。',
      train: 0,
      weather: 0,
      hour: 7.65,
      view: 0,
      d: 644,
      test: (t, v) => t.kind === 'bridge' && t.train.type === 'steam' && v.effective === 0,
    },
    {
      title: '海风入窗',
      caption: '在海桥上，用乘客视角拍下左侧海面。',
      train: 3,
      weather: 0,
      hour: 10.2,
      view: 2,
      d: 585,
      test: (t, v) =>
        v.effective === 2 && !v.flip && t.track.kind(t.d - v.train.cars[v.car].shift) === 'bridge',
    },
    {
      title: '雪中前行',
      caption: '选择飘雪天气，从驾驶室拍一张雪景。',
      train: 6,
      weather: 4,
      hour: 10.6,
      view: 1,
      d: 246,
      test: (t, v) => v.effective === 1 && t.weather === 4 && v.inside < 0.1,
    },
    {
      title: '烟雨水巷',
      caption: '阵雨中，坐在车厢右侧取景。',
      train: 2,
      weather: 3,
      hour: 14.7,
      view: 2,
      flip: true,
      d: 251,
      test: (t, v) => t.wet && v.effective === 2 && v.flip && v.inside < 0.1,
    },
    {
      title: '金色时刻',
      caption: '16:00 至 18:30，在桥上切到航拍。',
      train: 1,
      weather: 0,
      hour: 17.27,
      view: 5,
      d: 700,
      test: (t, v) => t.kind === 'bridge' && t.hour >= 16 && t.hour <= 18.5 && v.effective === 5,
    },
    {
      title: '荒原星河',
      caption: '在晴夜星光下，环绕取景拍下货运列车。',
      train: 4,
      weather: 6,
      hour: 22.6,
      view: 0,
      d: 342,
      test: (t, v) =>
        v.effective === 0 &&
        t.train.car === 'goods' &&
        t.weather === 6 &&
        (t.hour < 5.3 || t.hour > 18.7),
    },
    {
      title: '风车与铁道',
      caption: '在旷野用道旁机位拍下行驶的列车。',
      train: 5,
      weather: 0,
      hour: 12.9,
      view: 4,
      d: 228,
      test: (t, v) => v.effective === 4 && t.kind === 'field' && t.v > 1,
    },
    {
      title: '霓虹交会',
      caption: '夜晚，在两车车头相距 150 米内取景。',
      train: 7,
      weather: 0,
      hour: 19.48,
      view: 0,
      d: 514,
      test: (t, v) =>
        (t.hour >= 19 || t.hour < 5.4) && v.inside < 0.1 && Math.abs(t.reverseD - t.d) <= 150,
    },
    {
      title: '大渡河上',
      caption: '从列车后方看蒸汽机车过桥。',
      train: 9,
      weather: 0,
      hour: 8.74,
      view: 3,
      d: 791,
      test: (t, v) => v.effective === 3 && t.train.type === 'steam' && t.kind === 'bridge',
    },
    {
      title: '椰影斜阳',
      caption: '太阳落山前，从车头拍海桥。',
      train: 27,
      weather: 0,
      hour: 17.21,
      view: 6,
      d: 614,
      test: (t, v) => v.effective === 6 && t.kind === 'bridge' && t.hour >= 16 && t.hour < 18.68,
    },
    {
      title: '雪过关山',
      caption: '雪中从道旁拍一列动车。',
      train: 31,
      weather: 4,
      hour: 9.16,
      view: 4,
      d: 223,
      test: (t, v) => v.effective === 4 && t.weather === 4 && t.train.type === 'emu',
    },
    {
      title: '楚天春色',
      caption: '晴天从旅客车窗看江汉平原。',
      train: 19,
      weather: 0,
      hour: 9.2,
      view: 2,
      flip: true,
      d: 304,
      test: (t, v) => v.effective === 2 && t.weather === 0 && t.kind === 'field',
    },
    {
      title: '黑土之秋',
      caption: '午后在空中俯瞰原野。',
      train: 26,
      weather: 1,
      hour: 16.65,
      view: 5,
      d: 202,
      test: (t, v) => v.effective === 5 && t.kind === 'field' && t.hour >= 12 && t.hour < 18.7,
    },
    {
      title: '徽州雾色',
      caption: '在晨雾中从车尾拍下轨道。',
      train: 25,
      weather: 2,
      hour: 7.7,
      view: 7,
      d: 392,
      test: (t, v) => v.effective === 7 && t.weather === 2 && t.hour >= 5 && t.hour < 10,
    },
    {
      title: '秦岭深处',
      caption: '从驾驶室拍下隧道内壁灯。',
      train: 30,
      weather: 0,
      hour: 10.78,
      view: 1,
      d: 1312,
      test: (t, v) => v.effective === 1 && t.kind === 'tunnel' && v.inside > 0.5,
    },
    {
      title: '珠江入夜',
      caption: '天黑后用环绕机位拍桥上动车。',
      train: 28,
      weather: 6,
      hour: 21.48,
      view: 0,
      d: 622,
      test: (t, v) =>
        v.effective === 0 &&
        t.train.type === 'emu' &&
        t.kind === 'bridge' &&
        (t.hour >= 19 || t.hour < 5.4),
    },
    {
      title: '燕山晴雪',
      caption: '雪后天晴，从车头看北方山林。',
      train: 26,
      weather: 8,
      hour: 9.28,
      view: 6,
      d: 281,
      test: (t, v) => v.effective === 6 && t.weather === 8,
    },
    {
      title: '峡江飞渡',
      caption: '航拍一列过桥的动车组。',
      train: 3,
      weather: 0,
      hour: 13.34,
      view: 5,
      d: 611,
      test: (t, v) => v.effective === 5 && t.kind === 'bridge' && t.train.type === 'emu',
    },
    {
      title: '窗外茶山',
      caption: '下午三点到六点，坐在过道右侧看梯田。',
      train: 31,
      weather: 0,
      hour: 16.1,
      view: 2,
      flip: true,
      d: 305,
      test: (t, v) =>
        v.effective === 2 &&
        v.flip &&
        t.seatMode !== 2 &&
        t.hour >= 15 &&
        t.hour < 18 &&
        t.kind === 'field',
    },
    {
      title: '黔桂晨雾',
      caption: '上午十点前，薄雾里环绕拍摄车头。',
      train: 28,
      weather: 2,
      hour: 7.54,
      view: 0,
      d: 655,
      test: (t, v) => v.effective === 0 && t.weather === 2 && t.hour >= 5 && t.hour < 10,
    },
  ]
  function ready(t, v) {
    return tasks[t.routeId].test(t, v)
  }
  function journey(id) {
    const task = tasks[id]
    const t = new Rail.Trip({
      route: id,
      train: task.train,
      mode: 1,
      hour: task.hour,
      weather: task.weather,
      timeScale: 0,
    })
    t.d = task.d
    t.next = 1
    t.reverseD = t.d + (id === 7 ? 286 : 980)
    return { t, view: task.view, flip: !!task.flip }
  }
  function shelf(data) {
    return (
      '<h3>沿途摄影　' +
      Object.keys(data.captures).length +
      ' / ' +
      tasks.length +
      '</h3><p>按条件拍照即可收集景色。点取景地会开始一段新的观景旅程，按 H 或相机按钮定格，再按快门。</p><div class="collections">' +
      tasks
        .map((m, i) => {
          const line = Rail.routes[i]
          const done = data.captures[line.id]
          return (
            '<button data-guide="' +
            i +
            '"><img src="assets/route' +
            i +
            '.jpg" alt=""><span><b>' +
            m.title +
            '</b><small>' +
            line.name +
            ' · ' +
            m.caption +
            '</small></span><strong>' +
            (done ? '已收集' : '去取景') +
            '</strong></button>'
          )
        })
        .join('') +
      '</div>'
    )
  }
  return { tasks, journey, ready, shelf }
})()
