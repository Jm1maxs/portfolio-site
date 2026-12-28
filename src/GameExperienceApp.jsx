import { useMemo, useState } from 'react'
import { gameExperienceList, topMilestones } from './data.js'
import { FadeIn, ScrollProgressBar } from './components/mira/Primitives.jsx'

const IS_SINGLE = import.meta.env.VITE_SINGLE_FILE === '1'
const HOME_HREF = IS_SINGLE ? '#/' : './index.html'
const PROJECTS_HREF = IS_SINGLE ? '#projects' : './index.html#projects'
const CONTACT_HREF = IS_SINGLE ? '#contact' : './index.html#contact'

export default function GameExperienceApp() {
  const [selectedGenre, setSelectedGenre] = useState('')
  const [platformFilter, setPlatformFilter] = useState('all')
  const [sortByHours, setSortByHours] = useState(false)
  const [query, setQuery] = useState('')

  const analytics = useMemo(() => {
    const totalHours = gameExperienceList.reduce((acc, g) => acc + g.hours, 0)
    const pcGames = gameExperienceList.filter(g => g.platform === 'pc')
    const mobileGames = gameExperienceList.filter(g => g.platform === 'mobile')
    const pcHours = pcGames.reduce((acc, g) => acc + g.hours, 0)
    const mobileHours = mobileGames.reduce((acc, g) => acc + g.hours, 0)

    const genreMap = new Map()
    const genreList = []
    for (const g of gameExperienceList) {
      for (const genre of g.genres) {
        if (!genreMap.has(genre)) {
          genreMap.set(genre, { genre, hours: 0, count: 0 })
          genreList.push(genre)
        }
        const entry = genreMap.get(genre)
        entry.hours += g.hours
        entry.count += 1
      }
    }
    const topGenres = [...genreMap.values()].sort((a, b) => b.hours - a.hours).slice(0, 8)
    const maxGenreHours = topGenres[0]?.hours || 1

    return {
      totalGames: gameExperienceList.length,
      totalHours,
      pcCount: pcGames.length,
      mobileCount: mobileGames.length,
      pcHours,
      mobileHours,
      pcPct: Math.round((pcHours / totalHours) * 100),
      mobilePct: Math.round((mobileHours / totalHours) * 100),
      genreList,
      topGenres,
      maxGenreHours,
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = gameExperienceList.filter(g => {
      if (platformFilter !== 'all' && g.platform !== platformFilter) return false
      if (selectedGenre && !g.genres.includes(selectedGenre)) return false
      if (q) {
        const hit =
          g.name.toLowerCase().includes(q) ||
          g.genres.some(gr => gr.toLowerCase().includes(q)) ||
          g.achievement.toLowerCase().includes(q)
        if (!hit) return false
      }
      return true
    })
    return sortByHours ? [...list].sort((a, b) => b.hours - a.hours) : list
  }, [platformFilter, selectedGenre, query, sortByHours])

  const filteredHours = useMemo(() => filtered.reduce((acc, g) => acc + g.hours, 0), [filtered])
  const pcFiltered = useMemo(() => filtered.filter(g => g.platform === 'pc'), [filtered])
  const mobileFiltered = useMemo(() => filtered.filter(g => g.platform === 'mobile'), [filtered])

  return (
    <div className="mira-log">
      <ScrollProgressBar />
      <div className="mira-log__container">
        <FadeIn immediate delay={0} y={-16}>
          <header className="mira-log__nav">
            <a href={HOME_HREF}>← 返回计铭一主页</a>
            <a href={PROJECTS_HREF}>精选作品</a>
            <a href={CONTACT_HREF}>联系我</a>
          </header>
        </FadeIn>

        <FadeIn immediate delay={0.1} y={24}>
          <section className="mira-log__hero">
            <div>
              <span className="mono-label">玩家数据档案 · 36 款跨平台深度记录</span>
              <h1 className="hero-heading mira-log__title">6,660 小时游戏经历</h1>
            </div>
            <p className="mira-log__lead">
              累计深度游玩 <strong>{analytics.totalGames}</strong> 款核心作品，总计{' '}
              <strong>{analytics.totalHours.toLocaleString('zh-CN')}</strong> 小时，覆盖射击、动作角色扮演、策略卡牌、多人竞技与长线手游，将一线玩家体感持续转化为系统策划判断。
            </p>

            <div className="mira-log__kpis">
              <div className="mira-log__kpi mira-log__kpi--featured">
                <span className="mono-label">累计游戏总时长</span>
                <strong>{analytics.totalHours.toLocaleString('zh-CN')} 小时</strong>
                <small>
                  {analytics.totalGames} 款跨平台记录 · 端游 {analytics.pcPct}% / 移动 {analytics.mobilePct}%
                </small>
              </div>
              <div className="mira-log__kpi">
                <span className="mono-label">PC / 主机（{analytics.pcPct}%）</span>
                <strong>{analytics.pcHours.toLocaleString('zh-CN')} 小时</strong>
                <small>{analytics.pcCount} 款硬核端游与主机</small>
              </div>
              <div className="mira-log__kpi">
                <span className="mono-label">移动端（{analytics.mobilePct}%）</span>
                <strong>{analytics.mobileHours.toLocaleString('zh-CN')} 小时</strong>
                <small>{analytics.mobileCount} 款长线与轻竞技手游</small>
              </div>
            </div>

            <div className="mira-log__ratio">
              <div className="mira-log__ratio-labels">
                <span>PC / 主机 · {analytics.pcPct}%</span>
                <span>移动端 · {analytics.mobilePct}%</span>
              </div>
              <div className="mira-log__ratio-bar">
                <div className="mira-log__ratio-pc" style={{ width: `${analytics.pcPct}%` }} />
                <div className="mira-log__ratio-mob" style={{ width: `${analytics.mobilePct}%` }} />
              </div>
            </div>
          </section>
        </FadeIn>

        <FadeIn delay={0.12} y={24}>
          <section className="mira-log__dna">
            <div className="mira-log__panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>核心品类时长分布（点击筛选）</h2>
                {selectedGenre && (
                  <button
                    type="button"
                    className="mira-log__pill"
                    onClick={() => setSelectedGenre('')}
                  >
                    清除 ×
                  </button>
                )}
              </div>
              <div className="mira-log__bars">
                {analytics.topGenres.map(item => {
                  const pct = Math.max(10, Math.round((item.hours / analytics.maxGenreHours) * 100))
                  const active = selectedGenre === item.genre
                  return (
                    <button
                      key={item.genre}
                      type="button"
                      className={`mira-log__bar-btn ${active ? 'is-active' : ''}`}
                      onClick={() => setSelectedGenre(prev => (prev === item.genre ? '' : item.genre))}
                    >
                      <span>
                        {item.genre} <small style={{ opacity: 0.6 }}>({item.count})</small>
                      </span>
                      <span className="mira-log__bar-track">
                        <span className="mira-log__bar-fill" style={{ width: `${pct}%` }} />
                      </span>
                      <span style={{ textAlign: 'right', color: '#c2d0dc', fontSize: '0.8rem' }}>
                        {item.hours} 小时
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mira-log__panel">
              <h2>代表性竞技与深度成就</h2>
              <div className="mira-log__milestones">
                {topMilestones.map(m => (
                  <div key={m.game} className="mira-log__milestone">
                    <div className="mira-log__milestone-top">
                      <strong>{m.game}</strong>
                      <span>{m.hours}</span>
                    </div>
                    <p>{m.badge}</p>
                    <span className="mono-label">{m.genre}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </FadeIn>

        <section className="mira-log__filters">
          <div className="mira-log__filter-top">
            <div className="mira-log__tabs">
              {[
                { id: 'all', label: `全部 (${analytics.totalGames})` },
                { id: 'pc', label: `PC / 主机 (${analytics.pcCount})` },
                { id: 'mobile', label: `移动端 (${analytics.mobileCount})` },
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  className={`mira-log__pill ${platformFilter === tab.id ? 'is-active' : ''}`}
                  onClick={() => setPlatformFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="mira-log__tools">
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="搜索游戏名 / 品类 / 成就…"
                className="mira-log__search"
              />
              <button
                type="button"
                className={`mira-log__pill ${sortByHours ? 'is-active' : ''}`}
                onClick={() => setSortByHours(v => !v)}
              >
                {sortByHours ? '↓ 按时长降序' : '⇅ 按时长排序'}
              </button>
            </div>
          </div>

          <div className="mira-log__chips">
            <button
              type="button"
              className={`mira-log__pill ${selectedGenre === '' ? 'is-active' : ''}`}
              onClick={() => setSelectedGenre('')}
            >
              全部类型
            </button>
            {analytics.genreList.map(genre => (
              <button
                key={genre}
                type="button"
                className={`mira-log__pill ${selectedGenre === genre ? 'is-active' : ''}`}
                onClick={() => setSelectedGenre(prev => (prev === genre ? '' : genre))}
              >
                {genre}
              </button>
            ))}
          </div>

          <div style={{ fontSize: '0.86rem', color: 'rgba(227,232,247,0.72)' }} role="status">
            当前匹配 <strong>{filtered.length}</strong> 项经历 · 累计{' '}
            <strong>{filteredHours.toLocaleString('zh-CN')}</strong> 小时
          </div>
        </section>

        {pcFiltered.length > 0 && (
          <section className="mira-log__ledger-card">
            <div className="mira-log__ledger-head">
              <h2>PC / 主机</h2>
              <span className="mono-label">
                {pcFiltered.length} 款 · {pcFiltered.reduce((s, g) => s + g.hours, 0).toLocaleString('zh-CN')} 小时
              </span>
            </div>
            {pcFiltered.map(item => (
              <div key={`pc-${item.name}`} className="mira-log__row">
                <div className="mira-log__row-name">
                  <strong>{item.name}</strong>
                  <small>{item.genres.join(' · ')}</small>
                </div>
                <div className="mira-log__row-hours">
                  <span>{item.hours} 小时</span>
                  <span className="mira-log__bar-track">
                    <span
                      className="mira-log__bar-fill"
                      style={{ width: `${Math.min(100, Math.round((item.hours / 1000) * 100))}%` }}
                    />
                  </span>
                </div>
                <div className="mira-log__row-note">{item.achievement}</div>
              </div>
            ))}
          </section>
        )}

        {mobileFiltered.length > 0 && (
          <section className="mira-log__ledger-card">
            <div className="mira-log__ledger-head">
              <h2>移动端</h2>
              <span className="mono-label">
                {mobileFiltered.length} 款 · {mobileFiltered.reduce((s, g) => s + g.hours, 0).toLocaleString('zh-CN')} 小时
              </span>
            </div>
            {mobileFiltered.map(item => (
              <div key={`mob-${item.name}`} className="mira-log__row">
                <div className="mira-log__row-name">
                  <strong>{item.name}</strong>
                  <small>{item.genres.join(' · ')}</small>
                </div>
                <div className="mira-log__row-hours">
                  <span>{item.hours} 小时</span>
                  <span className="mira-log__bar-track">
                    <span
                      className="mira-log__bar-fill"
                      style={{ width: `${Math.min(100, Math.round((item.hours / 1000) * 100))}%` }}
                    />
                  </span>
                </div>
                <div className="mira-log__row-note">{item.achievement}</div>
              </div>
            ))}
          </section>
        )}

        <div style={{ marginTop: 32, textAlign: 'center' }}>
          <a href={HOME_HREF} className="mira-live-btn">
            ← 返回作品集首页
          </a>
        </div>
      </div>
    </div>
  )
}
