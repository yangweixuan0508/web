import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowUp, ArrowUpRight, Copy, Download, Mail, MoveRight } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ProjectsShowcase from './ProjectsShowcase'
import SideRays from './SideRays'
import SplitText from './SplitText'
import './styles.css'

gsap.registerPlugin(ScrollTrigger)

const experiences = [
  { period: '2024—2027', title: '南华大学', role: '金融硕士｜能源金融方向' },
  { period: '2026.04—2026.07', title: '中国农业银行广州北秀支行', role: '数智运营实习生' },
  { period: '2020—2024', title: '齐鲁工业大学', role: '国际经济与贸易本科' },
]

const campusItems = [
  { period: '2026', title: '中国农业银行 × 跨境电商广交会', detail: '展会筹备 · 现场协调 · 组织支持' },
  { period: '2021—2022', title: '校生活卫生部｜部长', detail: '部门统筹 · 活动组织 · 跨部门协作' },
  { period: '2021', title: '山东省对外经济学会', detail: '活动筹备 · 会务执行 · 现场协作' },
]

const stats = [
  { value: '30,159', label: '建模样本', en: 'MODELING SAMPLES' },
  { value: '602', label: '有效问卷', en: 'VALID SURVEY RESPONSES' },
  { value: '4', label: '完整研究项目', en: 'END-TO-END PROJECTS' },
  { value: 'AI-ASSISTED', label: '信息整理 · 分析辅助 · 重复任务提效', en: 'WORKFLOW' , kind: 'workflow' },
]

const workMethods = [
  { no: '01', en: 'ANALYZE', title: '我如何分析', description: '从分散的数据、指标与文本中梳理问题，建立清晰的分析路径。' },
  { no: '02', en: 'UNDERSTAND', title: '我如何理解用户', description: '结合问卷、开放文本与真实业务场景，识别用户需求和行为差异。' },
  { no: '03', en: 'ACT', title: '我如何推动落地', description: '将分析结果转化为优先级、策略建议和可执行方案。' },
]

const strengths = [
  { no: '01', title: '数据分析', meta: 'DATA CLEANING / MODELING / METRICS', description: '从分散数据与业务指标中定位问题，建立可复用的判断框架。' },
  { no: '02', title: '用户洞察', meta: 'RESEARCH / TEXT MINING / SEGMENTATION', description: '结合问卷、文本与真实场景，识别重点对象和差异化需求。' },
  { no: '03', title: '运营策略', meta: 'PRIORITIZATION / ACTION / ITERATION', description: '把分析结论转化为优先级、策略建议与可执行的下一步。' },
  { no: '04', title: 'AI 协作', meta: 'GPT SKILLS / WORKFLOW / AUTOMATION', description: '将生成式 AI 用于信息整理、分析辅助与重复任务提效。' },
]

function BrandMark({ compact = false }) {
  return <a className={`brand-mark ${compact ? 'is-compact' : ''}`} href="#top" aria-label="返回首页"><span className="brand-monogram">YW</span>{!compact && <span className="brand-role">DATA / INSIGHT /<br />OPERATIONS</span>}</a>
}

function SectionEyebrow({ index, children, light = false }) {
  return <div className={`section-eyebrow ${light ? 'is-light' : ''}`}><span>{index}</span><p>{children}</p></div>
}

function App() {
  const pageRef = useRef(null)
  const heroRef = useRef(null)
  const aboutRef = useRef(null)
  const strengthsRef = useRef(null)
  const contactRef = useRef(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('top')
  const [copyState, setCopyState] = useState('复制邮箱')

  useEffect(() => {
    let navigationFrame = 0
    let previousScrolledState = false
    const updateNavigation = () => {
      const nextScrolledState = window.scrollY > window.innerHeight - 120
      if (nextScrolledState === previousScrolledState) return
      previousScrolledState = nextScrolledState
      setIsScrolled(nextScrolledState)
    }
    const scheduleNavigationUpdate = () => {
      if (navigationFrame) return
      navigationFrame = window.requestAnimationFrame(() => {
        navigationFrame = 0
        updateNavigation()
      })
    }
    const sections = ['top', 'about', 'work', 'strengths', 'contact'].map((id) => document.getElementById(id)).filter(Boolean)
    const observer = new IntersectionObserver((entries) => {
      const current = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (current) setActiveSection(current.target.id)
    }, { rootMargin: '-35% 0px -52% 0px', threshold: [0, .1, .3] })

    updateNavigation()
    sections.forEach((section) => observer.observe(section))
    window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true })
    window.addEventListener('resize', scheduleNavigationUpdate)
    return () => {
      observer.disconnect()
      if (navigationFrame) window.cancelAnimationFrame(navigationFrame)
      window.removeEventListener('scroll', scheduleNavigationUpdate)
      window.removeEventListener('resize', scheduleNavigationUpdate)
    }
  }, [])

  useLayoutEffect(() => {
    const page = pageRef.current
    const hero = heroRef.current
    const about = aboutRef.current
    const strengthsSection = strengthsRef.current
    const contactSection = contactRef.current
    if (!page || !hero) return undefined

    const context = gsap.context(() => {
      const media = gsap.matchMedia()
      const navigation = page.querySelector('.site-nav')
      const heroMedia = hero.querySelector('.hero-media')
      // The responsive hero image lives inside a <picture>; target the rendered image
      // rather than a non-existent direct child to avoid no-op GSAP work on every load.
      const heroImage = hero.querySelector('.hero-media picture img')
      const heroMask = hero.querySelector('.hero-opening-mask')
      const heroRays = hero.querySelector('.hero-rays')
      const heroStatus = hero.querySelector('.hero-status')
      const heroLabel = hero.querySelector('.hero-heading > p')
      const heroTitle = hero.querySelector('#hero-title')
      const heroSupporting = hero.querySelectorAll('.hero-heading > strong, .hero-heading > span, .hero-work-link')
      const heroFooter = hero.querySelector('.hero-footer')
      const heroMotionTargets = [
        heroMedia,
        heroImage,
        heroRays,
        navigation,
        heroStatus,
        heroLabel,
        heroTitle,
        ...heroSupporting,
        heroFooter,
      ].filter(Boolean)

      const makeSectionTimeline = (section, start = 'top 76%') => gsap.timeline({
        defaults: { ease: 'expo.out' },
        scrollTrigger: {
          trigger: section,
          start,
          once: true,
          invalidateOnRefresh: true,
        },
      })

      media.add('(prefers-reduced-motion: no-preference)', () => {
        const hasHeroOpeningTargets = Boolean(
          heroMask && heroMedia && heroImage && navigation && heroRays
          && heroStatus && heroLabel && heroTitle && heroSupporting.length && heroFooter,
        )

        if (hasHeroOpeningTargets) {
          const opening = gsap.timeline({ defaults: { ease: 'power4.out' } })
          opening
            .set(heroMotionTargets, { willChange: 'transform, opacity' })
            .set(heroMask, { autoAlpha: 1, scaleY: 1, transformOrigin: 'bottom center' })
            .fromTo(heroMedia,
              { clipPath: 'inset(13% 7% 10% 7% round 2px)', scale: .955 },
              { clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, duration: 1.55, ease: 'expo.inOut' },
              0,
            )
            .fromTo(heroImage,
              { scale: 1.2, xPercent: -2.5, yPercent: 1.2 },
              { scale: 1.035, xPercent: 0, yPercent: 0, duration: 2.45, ease: 'power3.out' },
              .04,
            )
            .to(heroMask, { scaleY: 0, duration: 1.25, ease: 'power4.inOut' }, .1)
            .fromTo(navigation, { autoAlpha: 0, y: -28 }, { autoAlpha: 1, y: 0, duration: .92 }, .58)
            .fromTo(heroRays, { autoAlpha: 0 }, { autoAlpha: .82, duration: 1.6, ease: 'sine.out' }, .54)
            .fromTo(heroStatus, { autoAlpha: 0, x: 42 }, { autoAlpha: 1, x: 0, duration: .96 }, .75)
            .fromTo(heroLabel, { autoAlpha: 0, y: 30, letterSpacing: '0.16em' }, { autoAlpha: 1, y: 0, letterSpacing: '0.08em', duration: .95 }, .84)
            .fromTo(heroTitle, { autoAlpha: 0, scaleX: .72, xPercent: -4, transformOrigin: '50% 50%' }, { autoAlpha: 1, scaleX: 1, xPercent: 0, duration: 1.35, ease: 'expo.out' }, .98)
            .fromTo(heroSupporting, { autoAlpha: 0, y: 42 }, { autoAlpha: 1, y: 0, duration: 1.05, stagger: .15 }, 1.52)
            .fromTo(heroFooter, { autoAlpha: 0, y: 38 }, { autoAlpha: 1, y: 0, duration: 1 }, 1.72)
            .set(heroMotionTargets, { clearProps: 'willChange' })
        }

        if (heroImage) {
          gsap.fromTo(heroImage,
            { yPercent: 0 },
            {
              yPercent: 5,
              immediateRender: false,
              ease: 'none',
              scrollTrigger: {
                trigger: hero,
                start: 'top top',
                end: 'bottom top',
                scrub: .8,
                invalidateOnRefresh: true,
              },
            },
          )
        }
      })

      media.add('(min-width: 861px) and (prefers-reduced-motion: no-preference)', () => {
        if (about) {
          const eyebrow = about.querySelector('.section-eyebrow')
          const title = about.querySelector('.about-title')
          const profile = about.querySelector('.about-profile')
          const kicker = about.querySelector('.about-kicker')
          const themes = about.querySelectorAll('.about-themes article')
          const rows = about.querySelectorAll('.contact-list .contact-row')
          const experience = about.querySelector('.experience')
          const experienceItems = about.querySelectorAll('.experience article')
          const statItems = about.querySelectorAll('.stats > div')
          const portrait = about.querySelector('.portrait')
          const portraitImage = about.querySelector('.portrait img')

          if (eyebrow && eyebrow.querySelector('span') && title && profile && kicker && themes.length && rows.length && experience && experienceItems.length && statItems.length) {
            const timeline = makeSectionTimeline(about)
            timeline
              .fromTo(eyebrow, { autoAlpha: 0, x: -96 }, { autoAlpha: 1, x: 0, duration: 1.05 }, 0)
              .fromTo(eyebrow.querySelector('span'), { scale: .45, rotate: -56 }, { scale: 1, rotate: 0, duration: .9 }, .12)
              .fromTo(title, { autoAlpha: 0, xPercent: -9, scaleX: .86, transformOrigin: 'left center' }, { autoAlpha: 1, xPercent: 0, scaleX: 1, duration: 1.22 }, .18)
              .fromTo(profile, { autoAlpha: 0, y: 84, clipPath: 'inset(0 0 100% 0)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 1.24 }, .34)
              .fromTo(kicker, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .82 }, .5)
              .fromTo(themes, { autoAlpha: 0, y: 62, clipPath: 'inset(0 0 100% 0)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 1.02, stagger: .15 }, .62)
              .fromTo(rows, { autoAlpha: 0, x: -32 }, { autoAlpha: 1, x: 0, duration: .82, stagger: .11 }, .98)
              .fromTo(experience, { autoAlpha: 0, x: 68 }, { autoAlpha: 1, x: 0, duration: 1.1 }, .5)
              .fromTo(experienceItems, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: .82, stagger: .13 }, .75)
              .fromTo(statItems, { autoAlpha: 0, y: 58, clipPath: 'inset(0 0 100% 0)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: .98, stagger: .14 }, 1.18)
          }

          if (portrait && portraitImage) {
            gsap.fromTo(portraitImage,
              { yPercent: -8, scale: 1.12 },
              {
                yPercent: 7,
                scale: 1.06,
                ease: 'none',
                scrollTrigger: {
                  trigger: portrait,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: .75,
                  invalidateOnRefresh: true,
                },
              },
            )
          }
        }

        if (strengthsSection) {
          const eyebrow = strengthsSection.querySelector('.section-eyebrow')
          const title = strengthsSection.querySelector('.strengths-title')
          const label = strengthsSection.querySelector('.strengths-heading > p')
          const cards = strengthsSection.querySelectorAll('.strength-list article')

          if (eyebrow && eyebrow.querySelector('span') && title && label && cards.length) {
            const timeline = makeSectionTimeline(strengthsSection)
            timeline
              .fromTo(eyebrow, { autoAlpha: 0, x: -102 }, { autoAlpha: 1, x: 0, duration: 1.08 }, 0)
              .fromTo(eyebrow.querySelector('span'), { scale: .45, rotate: -56 }, { scale: 1, rotate: 0, duration: .9 }, .1)
              .fromTo(title, { autoAlpha: 0, xPercent: -11, scaleX: .8, transformOrigin: 'left center' }, { autoAlpha: 1, xPercent: 0, scaleX: 1, duration: 1.38 }, .2)
              .fromTo(label, { autoAlpha: 0, x: 38 }, { autoAlpha: 1, x: 0, duration: .96 }, .54)
              .fromTo(cards, { autoAlpha: 0, y: 88, clipPath: 'inset(0 0 100% 0)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 1.05, stagger: .16 }, .66)
          }
        }

        if (contactSection) {
          const eyebrow = contactSection.querySelector('.section-eyebrow')
          const title = contactSection.querySelector('.contact-title')
          const lead = contactSection.querySelector('.contact-main > p')
          const invitation = contactSection.querySelector('.contact-invitation')
          const status = contactSection.querySelector('.contact-status')
          const footer = contactSection.querySelector('footer')
          const background = contactSection.querySelector('.contact-background img')

          if (eyebrow && eyebrow.querySelector('span') && title && lead && invitation && status && footer) {
            const timeline = makeSectionTimeline(contactSection, 'top 72%')
            timeline
              .fromTo(eyebrow, { autoAlpha: 0, x: -108 }, { autoAlpha: 1, x: 0, duration: 1.08 }, 0)
              .fromTo(eyebrow.querySelector('span'), { scale: .45, rotate: -56 }, { scale: 1, rotate: 0, duration: .9 }, .1)
              .fromTo(title, { autoAlpha: 0, xPercent: -10, scaleX: .8, transformOrigin: 'left center' }, { autoAlpha: 1, xPercent: 0, scaleX: 1, duration: 1.35 }, .18)
              .fromTo(lead, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: .88 }, .48)
              .fromTo(invitation, { autoAlpha: 0, y: 68, clipPath: 'inset(0 0 100% 0)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 1.08 }, .65)
              .fromTo(status, { autoAlpha: 0, x: 86, clipPath: 'inset(0 0 0 100%)' }, { autoAlpha: 1, x: 0, clipPath: 'inset(0 0 0 0%)', duration: 1.18 }, .56)
              .fromTo(footer, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: .9 }, 1.02)
          }

          if (background) {
            gsap.fromTo(background,
              { scale: 1.12, yPercent: -7 },
              {
                scale: 1.04,
                yPercent: 7,
                ease: 'none',
                scrollTrigger: {
                  trigger: contactSection,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: .8,
                  invalidateOnRefresh: true,
                },
              },
            )
          }
        }
      })

      media.add('(max-width: 860px) and (prefers-reduced-motion: no-preference)', () => {
        const mobileSections = [about, strengthsSection, contactSection].filter(Boolean)
        mobileSections.forEach((section) => {
          const eyebrow = section.querySelector('.section-eyebrow')
          const title = section.querySelector('.split-text')
          const content = section.querySelectorAll('.about-profile, .about-kicker, .about-themes article, .contact-list, .experience, .stats > div, .strengths-heading > p, .strength-list article, .contact-main > p, .contact-invitation, .contact-status, footer')
          if (!eyebrow || !title || !content.length) return

          const timeline = makeSectionTimeline(section, 'top 82%')
          timeline
            .fromTo(eyebrow, { autoAlpha: 0, x: -52 }, { autoAlpha: 1, x: 0, duration: .82 }, 0)
            .fromTo(title, { autoAlpha: 0, xPercent: -5, scaleX: .9, transformOrigin: 'left center' }, { autoAlpha: 1, xPercent: 0, scaleX: 1, duration: .98 }, .12)
            .fromTo(content, { autoAlpha: 0, y: 42 }, { autoAlpha: 1, y: 0, duration: .8, stagger: .08 }, .32)
        })
      })

      return () => media.revert()
    }, page)

    return () => context.revert()
  }, [])

  const copyEmail = async () => {
    const email = '2664687945@qq.com'
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email)
      } else {
        const input = document.createElement('textarea')
        input.value = email
        input.setAttribute('readonly', '')
        input.style.position = 'fixed'
        input.style.opacity = '0'
        document.body.appendChild(input)
        input.select()
        document.execCommand('copy')
        input.remove()
      }
      setCopyState('邮箱已复制')
      window.setTimeout(() => setCopyState('复制邮箱'), 2200)
    } catch {
      setCopyState('复制失败')
      window.setTimeout(() => setCopyState('复制邮箱'), 2200)
    }
  }

  return <div className="page" ref={pageRef}>
    <header className={`site-nav ${isScrolled ? 'is-scrolled' : ''}`}><BrandMark /><nav aria-label="主导航"><a className={activeSection === 'about' ? 'is-active' : ''} href="#about">关于</a><a className={activeSection === 'work' ? 'is-active' : ''} href="#work">项目</a><a className={activeSection === 'strengths' ? 'is-active' : ''} href="#strengths">能力</a></nav><a className="outline-action" href="mailto:2664687945@qq.com">联系我 <ArrowUpRight size={15} strokeWidth={1.5} /></a></header>

    <main id="top">
      <section className="hero" ref={heroRef} aria-labelledby="hero-title">
        <div className="hero-media" aria-hidden="true">
          <picture>
            <source type="image/webp" srcSet="/media/hero-grassland.webp" />
            <img src="/media/hero-grassland.png" width="1376" height="768" alt="" fetchPriority="high" decoding="async" />
          </picture>
          <SideRays
            className="hero-rays"
            speed={1.45}
            rayColor1="#c7dcbf"
            rayColor2="#fff0c8"
            intensity={1.25}
            spread={1.5}
            origin="top-right"
            tilt={-12}
            saturation={.92}
            blend={.68}
            falloff={1.15}
            opacity={.78}
          />
          <div className="hero-overlay" />
        </div>
        <div className="hero-opening-mask" aria-hidden="true" />
        <div className="hero-content shell">
          <div className="hero-status"><i /><p>OPEN TO DATA &amp; USER OPERATIONS<br />2027 GRADUATE · AVAILABLE FOR INTERNSHIP</p></div>
          <div className="hero-heading"><p>DATA ANALYSIS · USER INSIGHT · OPERATIONS</p><SplitText id="hero-title" tag="h1" text="杨薇玄" immediate startDelay={1.08} delay={94} duration={1.15} threshold={1} from={{ opacity: 0, yPercent: 126, scaleX: .56, rotateX: -72 }} to={{ opacity: 1, yPercent: 0, scaleX: 1, rotateX: 0 }} /><strong>从复杂信息中定位问题，<br />把用户洞察转化为行动。</strong><span>在雾里，看见答案。</span><a className="hero-work-link" href="#work">查看项目 <ArrowDown size={16} strokeWidth={1.5} /></a></div>
          <div className="hero-footer"><p>数据定位问题，<br />洞察理解人群，<br />策略推动行动。</p><span>DATA / INSIGHT / OPERATIONS</span></div>
        </div>
      </section>

      <section className="about shell" id="about" ref={aboutRef}>
        <SectionEyebrow index="01">ABOUT / 关于我</SectionEyebrow>
        <div className="about-layout">
          <div className="about-profile"><figure className="portrait"><div className="portrait-media"><picture><source type="image/webp" srcSet="/media/resume-portrait-480w.webp 480w, /media/resume-portrait-720w.webp 720w" sizes="(max-width: 860px) 232px, 222px" /><img src="/media/resume-portrait.png" width="1058" height="1486" alt="杨薇玄个人头像" loading="lazy" decoding="async" /></picture></div><figcaption><strong>YANG WEIXUAN</strong><span>数据分析 · 用户洞察 · 运营策略</span></figcaption></figure><section className="campus"><h3>CAMPUS &amp; ORGANIZATION / 校园与组织</h3>{campusItems.map((item) => <article key={item.period}><time>{item.period}</time><strong>{item.title}</strong><p>{item.detail}</p></article>)}</section></div>
          <div className="about-copy"><p className="about-kicker">DATA ANALYSIS / USER INSIGHT / OPERATIONS</p><SplitText tag="h2" className="about-title" text={'在数据、用户与业务之间，\n找到可落地的答案。'} delay={38} duration={.66} /><div className="about-themes">{workMethods.map((item) => <article key={item.no}><p className="about-theme__meta">{item.no} / {item.en}</p><div><h3>{item.title}</h3><p>{item.description}</p></div></article>)}</div><div className="contact-list"><a className="contact-row" href="mailto:2664687945@qq.com"><span>EMAIL</span><strong>2664687945@qq.com</strong><ArrowUpRight size={15} /></a><a className="contact-row" href="/files/杨薇玄-中文简历.docx" download><span>RESUME</span><strong>下载中文简历</strong><Download size={15} /></a><div className="contact-row"><span>STATUS</span><strong>2027届｜可实习</strong><i className="status-dot" /></div></div></div>
          <aside className="experience" aria-label="教育与经历"><p>EDUCATION &amp; EXPERIENCE / 教育与经历</p>{experiences.map((item) => <article key={`${item.period}-${item.title}`}><time>{item.period}</time><strong>{item.title}</strong><span>{item.role}</span></article>)}</aside>
        </div>
        <div className="stats">{stats.map((item) => <div className={item.kind ? `stats__item--${item.kind}` : ''} key={item.en}><strong>{item.value}</strong><span>{item.label}<small>{item.en}</small></span></div>)}</div>
      </section>

      <ProjectsShowcase />

      <section className="strengths shell" id="strengths" ref={strengthsRef}>
        <SectionEyebrow index="03">WHY ME / 工作方法</SectionEyebrow><div className="strengths-heading"><SplitText tag="h2" className="strengths-title" text={'把信息变清晰，\n把洞察变行动。'} accentStart={8} delay={42} duration={.68} /><p>DATA / INSIGHT / OPERATIONS<br />FOR PRACTICAL DECISIONS</p></div>
        <div className="strength-list">{strengths.map((item) => <article key={item.no}><span className="strength-no">{item.no}</span><h3>{item.title}</h3><p className="strength-meta">{item.meta}</p><p>{item.description}</p><i><MoveRight size={19} strokeWidth={1.4} /></i></article>)}</div>
      </section>

      <section className="contact" id="contact" ref={contactRef}><div className="contact-background" aria-hidden="true"><picture><source type="image/webp" srcSet="/media/hero-grassland.webp" /><img src="/media/hero-grassland.png" width="1376" height="768" alt="" loading="lazy" decoding="async" /></picture><div /></div><div className="contact-content shell"><SectionEyebrow index="04" light>CONTACT / 联系</SectionEyebrow><div className="contact-grid"><div className="contact-main"><p>OPEN TO INTERNSHIP &amp; OPPORTUNITIES</p><SplitText tag="h2" className="contact-title" text={'从理解问题，\n到推动结果。'} accentStart={7} delay={46} duration={.72} /><div className="contact-invitation"><p>我关注数据如何连接业务、用户与决策。<br />正在寻找数据分析、用户研究与运营策略相关的实习及校招机会。</p><a className="contact-primary" href="mailto:2664687945@qq.com">发送邮件 <Mail size={20} strokeWidth={1.4} /></a><div className="contact-secondary"><a href="/files/杨薇玄-中文简历.docx" download>查看简历 <Download size={15} /></a><button type="button" onClick={copyEmail}> {copyState} <Copy size={15} /></button></div><strong className="contact-email">2664687945@qq.com</strong><span className="sr-only" aria-live="polite">{copyState === '邮箱已复制' ? '邮箱已复制' : ''}</span></div></div><aside className="contact-status"><p>AVAILABLE FOR</p><strong><span>01</span> DATA STRATEGY &amp; ANALYSIS<br /><span>02</span> USER RESEARCH &amp; INSIGHT<br /><span>03</span> PRODUCT &amp; USER OPERATIONS</strong><i /><span>2027 GRADUATE<br />AVAILABLE FOR INTERNSHIP</span></aside></div><footer><span className="footer-brand">© 2026 YANG WEIXUAN</span><div><a href="mailto:2664687945@qq.com">EMAIL</a><a href="/files/杨薇玄-中文简历.docx" download>RESUME</a><a href="#top">BACK TO TOP <ArrowUp size={14} /></a></div></footer></div></section>
    </main>
  </div>
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)
