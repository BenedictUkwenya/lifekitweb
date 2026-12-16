import { A } from '../lib/env'
import { useCopy } from '../lib/copy'
import { Ic } from './ui'

const d = (s) => ({ '--d': s })

/** The iPhone 15 Pro mockup with three sample screens: Explore, Gracy chat, a confirmed request. */
export default function Phone({ step = 0 }) {
  const p = useCopy().phone
  const cls = (k) => `scr${k === step ? ' on' : ''}${k < step ? ' out' : ''}`
  return (
    <div className="phone" id="phone" data-k={step}>
      <i className="pbtn act" /><i className="pbtn vup" /><i className="pbtn vdn" /><i className="pbtn pwr" />
      <div className="pside" /><div className="pbody" />
      <div className="scrn">
        <div className="sbr"><b>9:41</b><span className="sic">
          <svg viewBox="0 0 17 11" aria-hidden="true"><rect x="0" y="7" width="3" height="4" rx=".8" fill="currentColor" /><rect x="4.6" y="4.7" width="3" height="6.3" rx=".8" fill="currentColor" /><rect x="9.2" y="2.4" width="3" height="8.6" rx=".8" fill="currentColor" /><rect x="13.8" y="0" width="3" height="11" rx=".8" fill="currentColor" /></svg>
          <svg viewBox="0 0 16 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1.5 4.6a9.2 9.2 0 0 1 13 0" /><path d="M4.2 7.3a5.4 5.4 0 0 1 7.6 0" /><circle cx="8" cy="10.2" r="1.3" fill="currentColor" stroke="none" /></svg>
          <svg className="bat" viewBox="0 0 27 13" aria-hidden="true"><rect x=".6" y=".6" width="23" height="11.6" rx="3.4" fill="none" stroke="currentColor" strokeOpacity=".4" strokeWidth="1.1" /><rect x="2.3" y="2.3" width="19.6" height="8.2" rx="2" fill="currentColor" /><path d="M25.2 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" fillOpacity=".45" /></svg>
        </span></div>
        <div className="isl" />

        <div className={cls(0)}>
          <div className="u-top"><span className="u-loc"><Ic n="location_on" />{p.loc}<Ic n="expand_more" /></span><span className="u-bell"><Ic n="notifications" /></span></div>
          <div className="u-lt">{p.explore}</div>
          <div className="u-search"><Ic n="search" /><span className="u-q">{p.query}<i className="u-caret" /></span><Ic n="mic" /></div>
          <div className="u-chips">
            {['translate', 'apartment', 'description', 'directions_car', 'gavel'].map((ic, i) => (
              <span key={ic} className={i === 0 ? 'on' : undefined}><Ic n={ic} />{p.chips[i]}</span>
            ))}
          </div>
          <div className="u-sec"><b>{p.start}</b><small>{p.seeAll}</small></div>
          <div className="u-tiles">
            {['interpreters', 'accommodation'].map((s, i) => (
              <div className="u-tile" key={s}><img src={`${A}cat-${s}.webp`} alt="" loading="lazy" /><b>{p.tiles[i][0]}</b><small>{p.tiles[i][1]}</small></div>
            ))}
          </div>
          <div className="u-sec"><b>{p.comms}</b></div>
          <div className="u-list">
            {['school', 'forum', 'waving_hand', 'hiking'].map((ic, i) => (
              <div className="u-row" key={ic}><Ic n={ic} className="u-ic" /><div><b>{p.rows[i][0]}</b><small>{p.rows[i][1]}</small></div><Ic n="chevron_right" className="u-chev" /></div>
            ))}
          </div>
        </div>

        <div className={cls(1)}>
          <div className="u-nav"><Ic n="arrow_back_ios_new" className="u-back" /><div className="u-who"><img src={`${A}gracy-face.webp`} alt="" /><b>Gracy</b><small>Preview</small></div><Ic n="more_horiz" className="u-more" /></div>
          <div className="u-chat">
            <div className="u-note"><Ic n="info" />{p.note}</div>
            <small className="u-day">{p.today}</small>
            <div className="u-m ai">{p.m1}</div>
            <div className="u-m me ua" style={d('.25s')}>{p.m2}</div>
            <div className="u-m ai ua" style={d('.8s')}>{p.m3}</div>
            <div className="u-card ua" style={d('1.2s')}><Ic n="translate" /><div><b>{p.card[0]}</b><small>{p.card[1]}</small></div></div>
            <div className="u-qr ua" style={d('1.5s')}><span>{p.qr[0]}</span><span>{p.qr[1]}</span></div>
          </div>
          <div className="u-input"><Ic n="add" /><span className="u-ph">{p.input}</span><Ic n="mic" className="u-mic" /></div>
        </div>

        <div className={cls(2)}>
          <div className="u-nav"><span className="u-bk"><Ic n="arrow_back_ios_new" />{p.plans}</span><b className="u-nt">{p.request}</b><Ic n="ios_share" className="u-more" /></div>
          <div className="u-ok ua"><Ic n="check_circle" /><div><b>{p.ok[0]}</b><small>{p.ok[1]}</small></div></div>
          <div className="u-map ua" style={d('.15s')}>
            <svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="120" fill="#ece5da" /><rect x="198" y="74" width="74" height="36" rx="8" fill="#d3e5c6" /><path d="M-10 16 C70 30 120 2 200 12 S280 32 310 22" fill="none" stroke="#bcd8ea" strokeWidth="13" /><g fill="none" stroke="#fff" strokeLinecap="round"><path strokeWidth="7" d="M-5 62 C80 56 170 70 305 52" /><path strokeWidth="4.5" d="M70 -5 L96 125" /><path strokeWidth="4.5" d="M236 -5 L214 125" /><path strokeWidth="2.6" d="M0 94 L300 86" /><path strokeWidth="2.6" d="M0 38 L300 40" /><path strokeWidth="2.6" d="M30 -5 L44 125" /><path strokeWidth="2.6" d="M150 -5 L156 125" /><path strokeWidth="2.6" d="M188 -5 L182 125" /><path strokeWidth="2.6" d="M272 -5 L264 125" /></g><text x="208" y="96" fontFamily="Inter,sans-serif" fontSize="8" fontWeight="700" fill="#89a37b" letterSpacing="1">{p.park}</text></svg>
            <i className="u-halo" /><Ic n="location_on" className="u-pin" /><small>{p.place}</small>
          </div>
          <div className="u-grp ua" style={d('.3s')}>{p.grp.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
          <div className="u-m ai u-hm ua" style={d('.6s')}><small>{p.helper}</small>{p.hmsg}</div>
          <div className="u-btns ua" style={d('.8s')}><span>{p.btns[0]}</span><span className="pri">{p.btns[1]}</span></div>
          <div className="u-toast ua" style={d('1.4s')}><Ic n="task_alt" />{p.toast}</div>
        </div>

        <div className="tabs">
          {['travel_explore', 'event_note', null, 'chat_bubble', 'person'].map((ic, i) => (
            <span key={i}>{ic ? <Ic n={ic} /> : <img src={`${A}gracy-face.webp`} alt="" />}{p.tabs[i]}</span>
          ))}
        </div>
        <div className="hbar" />
      </div>
      <div className="pglare" />
    </div>
  )
}
