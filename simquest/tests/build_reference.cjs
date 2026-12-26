// Regenerate the reference after changing lesson fields or adding a lesson.
const fs = require('node:fs')
const path = require('node:path')
const Q = require('../library')
for (const name of ['circuits', 'labs', 'analog', 'digital']) require('../' + name)
const zh = (s) => Q.text(s, 'zh')
const escape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('|', '&#124;')
const headings = ['LTspice', 'Spectre', 'SystemVerilog', 'ModelSim']
const rows = [
  '# SimQuest 语句速查',
  '',
  '[返回使用说明](README.md) · [打开练习](index.html) · ' +
    headings.map((name) => '[' + name + '](#' + name.toLowerCase() + ')').join(' · '),
  '',
  '共 ' +
    Q.all.length +
    ' 个练习。点击标题进入对应关卡。表中列出默认语句片段，运行时请从游戏内的「完整示例」取得电路、模型或测试平台。使用浏览器查找功能可搜索命令、器件和用途。',
  '',
  '第一次可以依次练习 [瞬态分析](index.html#tran)、[参数扫描](index.html#step) 和 [联动扫描](index.html#steptran)。',
  '',
]
for (const [dialect, heading] of headings.entries()) {
  rows.push('## ' + heading, '')
  let section
  for (const item of Q.all.filter((l) => l.dialect === dialect)) {
    if (section !== item.section) {
      section = item.section
      rows.push(
        '### ' + zh(Q.groupNames[section]),
        '',
        '| 进入练习 | 默认片段 | 用途 |',
        '| --- | --- | --- |',
      )
    }
    const cmd = escape(Q.line(item, Q.initial(item))).replaceAll('\n', '<br>')
    rows.push(
      '| [' +
        zh(item.title) +
        '](index.html#' +
        item.id +
        ') | <code>' +
        cmd +
        '</code> | ' +
        escape(zh(item.help)) +
        ' |',
    )
    if (Q.all[Q.all.indexOf(item) + 1]?.section !== section) rows.push('')
  }
}
const output = rows.join('\n')
const file = path.join(__dirname, '..', 'COMMANDS.md')
if (process.argv.includes('--check')) {
  if (fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== output)
    throw Error('Run node tests/build_reference.cjs to update COMMANDS.md')
} else fs.writeFileSync(file, output)
