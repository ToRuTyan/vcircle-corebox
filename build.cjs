'use strict'
// 按固定顺序组装配卡器与天平赛助手，生成可直接双击的独立 HTML。
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8')
const data = name => JSON.parse(read(name))
const encode = value => JSON.stringify(value).replaceAll('<', '\\u003c')

function render(page, fields) {
  for (const [field, text] of Object.entries(fields)) {
    const tag = '/*' + field + '*/'
    if (!page.includes(tag)) throw new Error('缺少模板标记 ' + field)
    page = page.replace(tag, () => text)
  }
  return page
}

function buildArena() {
  const payload = {DB: data('arena/data.json'), icons: {}, samples: null}
  const page = render(read('arena/page.html'), {
    STYLES: read('arena/ui.css'),
    DATA: 'window.DraftData=' + encode(payload) + ';window.DraftData.icons=/*CORE_ART*/null',
    HERO: read('arena/hero-ocr.js'),
    BOX: read('arena/box-ocr.js'),
    RANK: read('arena/recommend.js'),
    APP: read('arena/ui.js')
  })
  for (const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(m[1])
  return page
}

function build() {
  const db = data('src/data.json')
  const icons = data('src/icons.json')
  db.release = data('src/release.json')
  for (const card of db.cards) {
    const art = icons[card.art]
    if (!art?.startsWith('data:image/')) throw new Error('找不到心得卡图标 ' + card.name)
    card.art = art
  }
  const styles = ['grid', 'app', 'crew', 'drag', 'follow', 'card-import', 'role-panel', 'swap']
  const scripts = [
    'common', 'team-config', 'unit-scan', 'card-scan', 'card-merge', 'grid', 'export',
    'app', 'report', 'extras', 'crew-ui', 'card-import', 'movement', 'drag', 'swap-solver',
    'swap-search', 'swap-ui', 'role-panel', 'actions'
  ]
  const ui = scripts.map(name => read('src/' + name + '.js'))
  ui.push(read('src/arena.js').replace('/*ARENA_HTML*/null', () => encode(buildArena())))
  const html = render(read('src/shell.html'), {
    STYLE: styles.map(name => read('src/' + name + '.css')).join(''),
    ENGINE: read('src/engine.js'),
    UI: ui.join('\n'),
    DATA: encode(db)
  }).replace('<!--LICENSE-->', () => read('THIRD_PARTY_NOTICES.txt'))
  new vm.Script(html.match(/<script>([\s\S]*)<\/script>/)[1])
  return html
}
module.exports = { build }
if (require.main === module) {
  const page = build()
  fs.writeFileSync(path.join(__dirname, 'index.html'), page)
  console.log('已生成 index.html，' + Buffer.byteLength(page) + ' 字节')
}
