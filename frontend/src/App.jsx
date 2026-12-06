import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowUpRight, BarChart3, Check, Clipboard, ExternalLink, Link2, LoaderCircle, MousePointerClick, Plus, RefreshCw, Sparkles, Zap } from 'lucide-react'

const API = 'http://localhost:8080'
const shortLink = (code) => `${API}/${code}`

export default function App() {
  const [urls, setUrls] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')
  const [selected, setSelected] = useState(null)
  const [analytics, setAnalytics] = useState(null)

  async function loadUrls() {
    setFetching(true)
    try {
      const res = await fetch(`${API}/api/urls`)
      if (!res.ok) throw new Error('Could not load links')
      setUrls(await res.json())
      setError('')
    } catch { setError('Cannot connect to backend. Start the Spring Boot server on port 8080.') }
    finally { setFetching(false) }
  }
  useEffect(() => { loadUrls() }, [])

  async function createUrl(e) {
    e.preventDefault()
    if (!input.trim()) return
    setLoading(true); setError('')
    try {
      const res = await fetch(`${API}/api/urls`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ originalUrl: input }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Unable to shorten URL')
      setInput('')
      await loadUrls()
      setSelected(data.shortCode)
      await loadAnalytics(data.shortCode)
    } catch (err) { setError(err.message || 'Something went wrong') }
    finally { setLoading(false) }
  }

  async function loadAnalytics(code) {
    setSelected(code)
    try {
      const res = await fetch(`${API}/api/urls/${code}/analytics`)
      if (!res.ok) throw new Error('Analytics unavailable')
      setAnalytics(await res.json())
    } catch { setAnalytics(null) }
  }
  async function copy(value, key) {
    try { await navigator.clipboard.writeText(value); setCopied(key); setTimeout(() => setCopied(''), 1600) }
    catch { setError('Clipboard access failed. Copy the link manually.') }
  }

  const totalClicks = useMemo(() => urls.reduce((sum, item) => sum + (item.clicks || 0), 0), [urls])
  const mostClicked = useMemo(() => [...urls].sort((a,b) => b.clicks-a.clicks)[0], [urls])

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Link2 size={21}/></div><span>linklytics</span></div>
      <div className="side-label">WORKSPACE</div>
      <div className="nav-item active"><BarChart3 size={18}/> Overview</div>
      <div className="nav-item"><Link2 size={18}/> My links</div>
      <div className="nav-item"><Activity size={18}/> Analytics</div>
      <div className="sidebar-bottom"><div className="avatar">LS</div><div><b>Workspace</b><small>Personal dashboard</small></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">LINK MANAGEMENT / OVERVIEW</div><h1>Your links, <span>made smarter.</span></h1><p>Shorten, share, and understand every click.</p></div><button className="refresh" onClick={loadUrls}><RefreshCw size={16}/> Refresh</button></header>
      <section className="hero-card">
        <div className="hero-copy"><div className="pill"><Sparkles size={13}/> SIMPLE. SMART. TRACKABLE.</div><h2>One link. <em>More insights.</em></h2><p>Turn long URLs into clean, shareable links and track their performance in real time.</p></div>
        <div className="hero-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="link-orb"><Link2 size={42}/></div><div className="float-tag tag-top"><Zap size={14}/> Fast redirects</div><div className="float-tag tag-bottom"><MousePointerClick size={14}/> Click analytics</div></div>
      </section>

      <section className="create-section">
        <div className="section-heading"><div><div className="eyebrow">GET STARTED</div><h2>Create a short link</h2></div><span className="secure"><span className="green-dot"></span> Ready to shorten</span></div>
        <form className="url-form" onSubmit={createUrl}><div className="input-wrap"><Link2 size={19}/><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Paste your long URL here (e.g. https://example.com/article)" /></div><button disabled={loading || !input.trim()}>{loading ? <LoaderCircle className="spin" size={17}/> : <Plus size={18}/>} Shorten URL</button></form>
        {error && <div className="error">{error}</div>}
      </section>

      <section className="stats-grid">
        <Stat icon={<Link2/>} label="Total links" value={urls.length} note="Links created" />
        <Stat icon={<MousePointerClick/>} label="Total clicks" value={totalClicks} note="Tracked visits" />
        <Stat icon={<BarChart3/>} label="Top performing" value={mostClicked?.clicks ?? 0} note={mostClicked ? `Clicks · ${mostClicked.shortCode}` : 'No clicks yet'} />
      </section>

      <section className="content-grid">
        <div className="panel links-panel"><div className="panel-heading"><div><div className="eyebrow">YOUR COLLECTION</div><h2>Recent links</h2></div><span className="count">{urls.length} links</span></div>
          {fetching ? <div className="empty"><LoaderCircle className="spin"/> Loading your links...</div> : urls.length === 0 ? <div className="empty"><div className="empty-icon"><Link2/></div><b>No links yet</b><span>Create your first short link above to see it here.</span></div> :
          <div className="link-list">{urls.map(item=><div className={`link-row ${selected===item.shortCode?'chosen':''}`} key={item.id} onClick={()=>loadAnalytics(item.shortCode)}>
            <div className="link-symbol"><Link2 size={17}/></div><div className="link-info"><b>{item.shortCode}</b><a href={item.originalUrl} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()}>{item.originalUrl}<ExternalLink size={12}/></a><small>{new Date(item.createdAt).toLocaleString()}</small></div>
            <div className="click-count"><b>{item.clicks}</b><small>clicks</small></div><button className="icon-btn" title="Copy short link" onClick={e=>{e.stopPropagation();copy(shortLink(item.shortCode),item.shortCode)}}>{copied===item.shortCode?<Check size={17}/>:<Clipboard size={17}/>}</button><button className="icon-btn open-btn" title="Open short link" onClick={e=>{e.stopPropagation();window.open(shortLink(item.shortCode),'_blank')}}><ArrowUpRight size={17}/></button>
          </div>)}</div>}
        </div>
        <div className="panel analytics-panel"><div className="panel-heading"><div><div className="eyebrow">PERFORMANCE</div><h2>Link analytics</h2></div><Activity size={19} className="muted"/></div>
          {!analytics ? <div className="empty analytics-empty"><div className="empty-icon"><BarChart3/></div><b>Select a link</b><span>Choose any link from your collection to inspect its click activity.</span></div> :
          <div className="analytics-detail"><div className="selected-link"><span>SELECTED SHORT LINK</span><b>{analytics.shortUrl}</b><button className="text-copy" onClick={()=>copy(analytics.shortUrl,'analytics')}>{copied==='analytics'?<Check size={14}/>:<Clipboard size={14}/>} Copy</button></div><div className="big-number"><strong>{analytics.totalClicks}</strong><span>Total clicks</span></div><div className="recent-title">Recent activity <span>Latest 20</span></div>{analytics.recentClicks.length===0?<p className="no-activity">No visits recorded yet. Open the short link to generate your first click.</p>:<div className="activity-list">{analytics.recentClicks.map((click,i)=><div className="activity-row" key={i}><span className="activity-dot"></span><div><b>Link visited</b><small>{click.referrer}</small></div><time>{new Date(click.clickedAt).toLocaleString()}</time></div>)}</div>}</div>}
        </div>
      </section>
      <footer>Built with care · URL Shortener with Analytics <span>© 2026 Linklytics</span></footer>
    </main>
  </div>
}
function Stat({icon,label,value,note}) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon">{icon}</div></div><strong>{value.toLocaleString()}</strong><small>{note}</small></div> }
