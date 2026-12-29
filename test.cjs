'use strict'
// 在仓库根目录运行 node test.cjs，无需安装依赖或提供游戏截图。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { build } = require('./build.cjs')
const core = require('./src/data.json')
const engine = require('./src/engine.js')()
const { rosterInput } = require('./src/team-config.js')
const arena = require('./arena/data.json')
const rank = require('./arena/recommend.js')

const html = build()
const index = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')
const normalize = s => s.replaceAll('\r\n', '\n')
assert.ok(normalize(html) === normalize(index), 'index.html 与源码不一致，请运行 node build.cjs')
assert.ok(html.includes('天平赛助手') && html.includes('我知道了'))
assert.deepEqual(core.initial.units, [])
assert.deepEqual(core.initial.deck, [])
assert.equal(core.cards.length, 58)
assert.ok(core.cards.every(c => c.art))
console.log('PASS 单文件构建、空白初始阵容和背包、58 张卡牌图标')

// 固定候选顺序。只开放中间两行，另有两次可用开格，逐一复算每个最优解。
const board = core.presets.find(x => x.mode === 'pve' && x.name === '三角进攻')
const units = [
  { name: '星瞳', w: 520, l: 360, p: 320 },
  { name: '七海', w: 350, l: 450, p: 290 },
  { name: '扇宝', w: 410, l: 240, p: 380 }
]
const card = name => core.cards.find(x => x.name === name).id
const input = rosterInput({
  ...core.initial, board: board.id, special: board.special, units,
  open: Array.from({ length: 12 }, (_, i) => i + 12), k: 2,
  count: 3, chooseCount: false, goal: 'stars', pick: 'order',
  deck: [[card('贴贴'), 3], [card('意念合一'), 4]]
}, board, id => core.cards.find(x => x.id === id))
for (const count of [1, 2, 3]) {
  const result = engine.crew(input, count)
  assert.ok(result.exact)
  const best = result.front[0]
  assert.equal(best.roles.length, count)
  assert.ok(best.route.length <= input.k)
  const stats = engine.inspect(engine.assignment(input, best.ids), best)
  assert.equal(stats.stars, [17, 32, 54][count - 1])
}
console.log('PASS 三角进攻 1 / 2 / 3 人最高星数为 17 / 32 / 54')

const candidates = [
  [['折原露露', '好大哥', 'B+ A B+'], ['宣小纸', '不灭之纸', 'S B+ C'], ['恬豆', '奶豆', 'B+ A B+']],
  [['东爱璃', '圣恩', 'B- B- A+'], ['星瞳', '破军', 'B+ A- A-'], ['扇宝', '铁壁', 'A+ C+ B+']],
  [['塔菲', '至高之塔', 'B+ S C+'], ['宣小纸', '冲锋之骑', 'C B+ A+'], ['雫lulu', '武牙', 'B+ A B+']]
]
const team = []
for (const group of candidates) {
  const round = group.map(([name, styleName, grades]) => ({
    name, grades: grades.split(' '),
    style: arena.styles.find(s => s.characterName === name && s.name === styleName).styleId
  }))
  const [best] = rank.heroes(team, round, arena)
  assert.ok(best.eligible && best.reasons.length)
  team.push(round[best.index])
}
assert.deepEqual(team.map(r => r.name), ['恬豆', '星瞳', '雫lulu'])
assert.deepEqual(rank.formation(team, arena), [2, 3, 1])
const boxes = [
  { name: '区域骑士', cards: ['钓鱼', '暴言', '限流'] },
  { name: '合锋破阵', cards: ['暴言', '中门对狙', '心之壁'] },
  { name: '合锋破阵', cards: ['暴言', '限流', '鲸落'] }
]
assert.equal(rank.boxes(team, boxes, arena)[0].index, 2)
;[boxes[1].cards, boxes[2].cards] = [boxes[2].cards, boxes[1].cards]
assert.equal(rank.boxes(team, boxes, arena)[0].index, 1)
const blank = { width: 320, height: 240, data: new Uint8ClampedArray(320 * 240 * 4).fill(127) }
for (const kind of ['hero', 'box']) {
  assert.deepEqual(require(`./arena/${kind}-ocr.js`).scan(blank), [])
}
console.log('PASS 天平赛三轮选人、站位、同名芯盒换卡、空图识别')
