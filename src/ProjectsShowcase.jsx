import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, FileText, X } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { projects } from './projects'
import SplitText from './SplitText'
import './projects.css'

gsap.registerPlugin(ScrollTrigger)

const IMAGE_PLACEHOLDER = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='

function DetailPanel({ project, side, isActive }) {
  if (side === 'left') {
    return <div className="project-detail project-detail--left" data-project-panel={project.no} aria-hidden={!isActive}>
      <p className="project-detail__eyebrow">TOOLS &amp; MY ROLE</p>
      <ul className="project-tools">{project.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
      <div className="project-detail__rule" />
      <p className="project-detail__eyebrow">MY WORK</p>
      <ul className="project-work-list">{project.work.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>
  }

  return <div className="project-detail project-detail--right" data-project-panel={project.no} aria-hidden={!isActive}>
    <p className="project-detail__eyebrow">BUSINESS VALUE</p>
    <dl>{project.businessValue.map(([title, description]) => <div key={title}><dt>{title}</dt><dd>{description}</dd></div>)}</dl>
    <p className="project-closing">{project.closingLine}</p>
    {project.reportHref && <a className="project-report-link" href={project.reportHref} target="_blank" rel="noreferrer"><FileText size={14} /> 查看完整研究报告 <ArrowUpRight size={14} /></a>}
  </div>
}

function ProjectImage({ project, loading = 'lazy', shouldLoad = true }) {
  return <picture className="project-image">
    <img className="project-image__asset" src={shouldLoad ? project.image : IMAGE_PLACEHOLDER} srcSet={shouldLoad ? project.srcSet : undefined} sizes="(min-width: 2000px) 1080px, (min-width: 1240px) 54vw, (max-width: 620px) calc(100vw - 32px), calc(100vw - 96px)" width={project.imageWidth} height={project.imageHeight} alt={project.alt} loading={loading} decoding="async" />
  </picture>
}

function MobileProject({ project, onOpen, shouldLoad }) {
  return <article className="mobile-project">
    <div className="mobile-project__meta"><span>{project.no} / {project.category}</span><span>{project.period}</span></div>
    <h3>{project.title}</h3>
    <button className="mobile-project__media" type="button" onClick={(event) => onOpen(project, event.currentTarget)} aria-label={`查看${project.title}大图`}><ProjectImage project={project} shouldLoad={shouldLoad} /><span>VIEW FULL IMAGE <ArrowUpRight size={13} /></span></button>
    <p className="mobile-project__metric">{project.metric}</p>
    <div className="mobile-project__columns">
      <div><p>TOOLS &amp; MY ROLE</p><span>{project.tools.join(' / ')}</span><p>MY WORK</p><ul>{project.work.map((item) => <li key={item}>{item}</li>)}</ul></div>
      <div><p>BUSINESS VALUE</p><dl>{project.businessValue.map(([title, description]) => <div key={title}><dt>{title}</dt><dd>{description}</dd></div>)}</dl></div>
    </div>
    <strong>{project.closingLine}</strong>
    {project.reportHref && <a className="mobile-project__report" href={project.reportHref} target="_blank" rel="noreferrer"><FileText size={15} /> 查看完整研究报告 <ArrowUpRight size={15} /></a>}
    <span className="mobile-project__capability">{project.capabilityTag}</span>
  </article>
}

export default function ProjectsShowcase() {
  const sectionRef = useRef(null)
  const pinRef = useRef(null)
  const closeButtonRef = useRef(null)
  const lastTriggerRef = useRef(null)
  const wasModalOpenRef = useRef(false)
  const activeIndexRef = useRef(0)
  const [activeProject, setActiveProject] = useState(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [projectMediaReady, setProjectMediaReady] = useState(false)

  const openProject = (project, trigger) => {
    lastTriggerRef.current = trigger
    setActiveProject(project)
  }

  const closeProject = () => setActiveProject(null)

  useEffect(() => {
    if (!activeProject) {
      if (wasModalOpenRef.current) {
        window.setTimeout(() => lastTriggerRef.current?.focus(), 0)
        wasModalOpenRef.current = false
      }
      return undefined
    }

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') closeProject()
    }
    wasModalOpenRef.current = true
    document.body.classList.add('is-modal-open')
    window.addEventListener('keydown', closeOnEscape)
    closeButtonRef.current?.focus()
    return () => {
      document.body.classList.remove('is-modal-open')
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [activeProject])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    if (!('IntersectionObserver' in window)) {
      setProjectMediaReady(true)
      return undefined
    }

    // Native lazy loading may still fetch assets thousands of pixels early. Keep the
    // research boards off the network until the visitor is approaching this section.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setProjectMediaReady(true)
      observer.disconnect()
    }, { rootMargin: '360px 0px', threshold: 0 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const section = sectionRef.current
    const pin = pinRef.current
    if (!section || !pin) return undefined

    let media
    const context = gsap.context(() => {
      media = gsap.matchMedia()
      media.add('(min-width: 1240px) and (prefers-reduced-motion: no-preference)', () => {
        const cards = Array.from(pin.querySelectorAll('.project-wheel__item'))
        const leftPanels = Array.from(pin.querySelectorAll('.project-detail--left'))
        const rightPanels = Array.from(pin.querySelectorAll('.project-detail--right'))
        const counters = Array.from(pin.querySelectorAll('.project-counter__value'))
        const cardImages = cards.map((card) => card.querySelector('.project-image__asset'))
        const summary = pin.querySelector('.project-summary')
        const stageContent = pin.querySelector('.project-stage')
        const prompt = pin.querySelector('.project-scroll-prompt')
        const headerEyebrow = pin.querySelector('.project-header .section-eyebrow')
        const headerCopy = pin.querySelector('.project-header > p')
        const progress = pin.querySelector('.project-progress')
        const progressFill = pin.querySelector('.project-progress__fill')
        const summaryTags = Array.from(pin.querySelectorAll('.project-summary__tag'))
        const summaryLines = Array.from(pin.querySelectorAll('.project-summary__line'))
        const summaryFinal = pin.querySelector('.project-summary__final')
        const initialLeftItems = leftPanels[0] ? Array.from(leftPanels[0].children) : []
        const initialRightItems = rightPanels[0] ? Array.from(rightPanels[0].children) : []
        const expectedProjectCount = projects.length
        const hasDesktopTargets = cards.length === expectedProjectCount
          && leftPanels.length === expectedProjectCount
          && rightPanels.length === expectedProjectCount
          && counters.length === expectedProjectCount
          && cardImages.length === expectedProjectCount
          && cardImages.every(Boolean)
          && summary
          && stageContent
          && prompt
          && headerEyebrow
          && headerCopy
          && progress
          && progressFill
          && summaryTags.length
          && summaryLines.length
          && summaryFinal
          && initialLeftItems.length
          && initialRightItems.length

        if (!hasDesktopTargets) return undefined

        const panelTargets = [...leftPanels, ...rightPanels, ...counters, headerEyebrow, headerCopy, progress, prompt, summary]
        const enableMotionSurfaces = () => {
          gsap.set(cards, { willChange: 'transform, opacity, clip-path' })
          gsap.set(cardImages, { willChange: 'transform' })
          gsap.set(panelTargets, { willChange: 'transform, opacity' })
        }
        const releaseMotionSurfaces = () => {
          gsap.set([...cards, ...cardImages, ...panelTargets], { clearProps: 'willChange' })
        }

        const cardStates = {
          previous: { yPercent: -50, rotateX: 0, scale: 1, z: 0, autoAlpha: 0 },
          current: { yPercent: -50, rotateX: 0, scale: 1, z: 80, autoAlpha: 1 },
          next: { yPercent: -50, rotateX: 0, scale: 1, z: 0, autoAlpha: 0 },
          farBelow: { yPercent: -50, rotateX: 0, scale: 1, z: 0, autoAlpha: 0 },
        }

        gsap.set(cards, { xPercent: -50, pointerEvents: 'none' })
        // Keep a deliberate image fragment visible at pin entry. The initial scroll state reads as a composed cover,
        // rather than an empty dark screen, then opens into the full research board as the visitor continues.
        gsap.set(cards[0], { ...cardStates.current, autoAlpha: .94, clipPath: 'inset(0 0 58% 0)', pointerEvents: 'auto' })
        gsap.set(cards[1], { ...cardStates.next, clipPath: 'inset(0 0 100% 0)' })
        gsap.set(cards.slice(2), { ...cardStates.farBelow, clipPath: 'inset(0 0 100% 0)' })
        gsap.set(cardImages, { scale: 1.1, yPercent: 4, transformOrigin: '50% 50%' })
        gsap.set([...leftPanels, ...rightPanels, ...counters], { autoAlpha: 0 })
        gsap.set(leftPanels.slice(1), { x: -24 })
        gsap.set(rightPanels.slice(1), { x: 24 })
        gsap.set(leftPanels[0], { x: -48 })
        gsap.set(rightPanels[0], { x: 48 })
        gsap.set([...initialLeftItems, ...initialRightItems], { y: 16, autoAlpha: 0 })
        gsap.set(summary, { opacity: 0, pointerEvents: 'none' })
        gsap.set([headerEyebrow, headerCopy, progress, prompt], { autoAlpha: 0 })
        gsap.set(headerEyebrow, { y: 44 })
        gsap.set(headerCopy, { x: 72 })
        gsap.set(prompt, { y: 18 })
        gsap.set(progressFill, { scaleY: .08, transformOrigin: 'top' })

        const timeline = gsap.timeline({
          defaults: { ease: 'power3.inOut' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=550%',
            pin,
            scrub: 1.05,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: enableMotionSurfaces,
            onEnterBack: enableMotionSurfaces,
            onLeave: releaseMotionSurfaces,
            onLeaveBack: releaseMotionSurfaces,
            onRefresh: (self) => {
              if (self.isActive) enableMotionSurfaces()
              else releaseMotionSurfaces()
            },
            onUpdate: (self) => {
              const nextIndex = self.progress < .27 ? 0 : self.progress < .48 ? 1 : self.progress < .69 ? 2 : 3
              if (activeIndexRef.current !== nextIndex) {
                activeIndexRef.current = nextIndex
                setActiveIndex(nextIndex)
              }
            },
          },
        })

        timeline
          .to(headerEyebrow, { y: 0, autoAlpha: 1, duration: .58, ease: 'expo.out' }, .02)
          .to(headerCopy, { x: 0, autoAlpha: 1, duration: .7, ease: 'expo.out' }, .1)
          .to(progress, { autoAlpha: 1, duration: .42 }, .16)
          .to(prompt, { y: 0, autoAlpha: 1, duration: .5, ease: 'power3.out' }, .28)
          .to(cards[0], { clipPath: 'inset(0 0 0% 0)', autoAlpha: 1, duration: .82, ease: 'power4.inOut' }, .34)
          .to(cardImages[0], { scale: 1, yPercent: 0, duration: 1.02, ease: 'power3.out' }, .38)
          .to(leftPanels[0], { x: 0, autoAlpha: 1, duration: .68, ease: 'power3.out' }, .72)
          .to(rightPanels[0], { x: 0, autoAlpha: 1, duration: .68, ease: 'power3.out' }, .8)
          .to(initialLeftItems, { y: 0, autoAlpha: 1, stagger: .07, duration: .44, ease: 'power3.out' }, .82)
          .to(initialRightItems, { y: 0, autoAlpha: 1, stagger: .07, duration: .44, ease: 'power3.out' }, .9)
          .to(counters[0], { y: 0, autoAlpha: 1, duration: .46, ease: 'power3.out' }, .9)
          .to(progressFill, { scaleY: 1, duration: 4.6, ease: 'none' }, 0)

        const addTransition = (from, to, at) => {
          const leftItems = leftPanels[to].children
          const rightItems = rightPanels[to].children

          if (!leftItems.length || !rightItems.length) return

          timeline
            .to(leftPanels[from], { x: -40, autoAlpha: 0, duration: .28 }, at)
            .to(rightPanels[from], { x: 40, autoAlpha: 0, duration: .28 }, at)
            .to(counters[from], { y: -12, autoAlpha: 0, duration: .22 }, at)
            // Keep project boards mutually exclusive so one project's content never ghosts over another.
            .to(cards[from], { ...cardStates.previous, pointerEvents: 'none', duration: .24 }, at)
            .to(cards[to], { ...cardStates.current, clipPath: 'inset(0 0 0% 0)', pointerEvents: 'auto', duration: .54, ease: 'power4.inOut' }, at + .2)
            .to(cardImages[to], { scale: 1, yPercent: 0, duration: .7, ease: 'power3.out' }, at + .22)
            .fromTo(leftPanels[to], { x: -34, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .42, ease: 'power3.out' }, at + .34)
            .fromTo(rightPanels[to], { x: 34, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .42, ease: 'power3.out' }, at + .38)
            .fromTo(leftItems, { y: 13, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .055, duration: .3, ease: 'power3.out' }, at + .4)
            .fromTo(rightItems, { y: 13, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .055, duration: .3, ease: 'power3.out' }, at + .44)
            .fromTo(counters[to], { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .34, ease: 'power3.out' }, at + .46)
          if (to + 1 < cards.length) timeline.to(cards[to + 1], { ...cardStates.next, clipPath: 'inset(0 0 100% 0)', duration: .42 }, at)
        }

        addTransition(0, 1, 1.48)
        addTransition(1, 2, 2.55)
        addTransition(2, 3, 3.62)

        timeline
          .to(leftPanels[3], { x: -48, autoAlpha: 0, duration: .32 }, 4.72)
          .to(rightPanels[3], { x: 48, autoAlpha: 0, duration: .32 }, 4.72)
          .to(cards[3], { ...cardStates.previous, pointerEvents: 'none', duration: .36 }, 4.72)
          .to([prompt, progress, headerEyebrow, headerCopy], { autoAlpha: 0, duration: .28 }, 4.72)
          .to(counters[3], { autoAlpha: .35, duration: .26 }, 4.72)
          .to(stageContent, { pointerEvents: 'none', duration: .01 }, 4.96)
          .to(summary, { autoAlpha: 1, pointerEvents: 'auto', duration: .38, ease: 'power3.out' }, 4.88)
          .fromTo(summaryTags, { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .08, duration: .42, ease: 'power3.out' }, 4.9)
          .fromTo(summaryLines, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .07, duration: .38, ease: 'power3.out' }, 5.04)
          .fromTo(summaryFinal, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .48, ease: 'power3.out' }, 5.18)
          .to({}, { duration: .62 }, 5.52)

        return releaseMotionSurfaces
      })

      media.add('(max-width: 1239px) and (prefers-reduced-motion: no-preference)', () => {
        const heading = section.querySelector('.projects-mobile__heading')
        const eyebrow = heading?.querySelector('.section-eyebrow')
        const mobileProjects = Array.from(section.querySelectorAll('.mobile-project'))
        const mobileSummary = section.querySelector('.projects-mobile__summary')
        const mobileMotionTargets = []

        if (heading && eyebrow) {
          gsap.fromTo(eyebrow, { y: 44, autoAlpha: 0 }, {
            y: 0,
            autoAlpha: 1,
            duration: .8,
            ease: 'expo.out',
            scrollTrigger: { trigger: heading, start: 'top 80%', once: true },
          })
        }

        mobileProjects.forEach((project) => {
          const image = project.querySelector('.project-image__asset')
          const mediaElement = project.querySelector('.mobile-project__media')
          const detail = Array.from(project.children).filter((child) => !child.classList.contains('mobile-project__media'))
          if (!mediaElement) return

          const motionTargets = [project, mediaElement, image, ...detail].filter(Boolean)
          mobileMotionTargets.push(...motionTargets)
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: project, start: 'top 82%', once: true, fastScrollEnd: true },
            onStart: () => gsap.set(motionTargets, { willChange: 'transform, opacity, clip-path' }),
            onComplete: () => gsap.set(motionTargets, { clearProps: 'willChange' }),
          })

          timeline
            .fromTo(project, { autoAlpha: 0, y: 72 }, { autoAlpha: 1, y: 0, duration: .82, ease: 'power3.out' })
            .fromTo(mediaElement, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .9, ease: 'power4.inOut' }, .04)
          if (image) timeline.fromTo(image, { scale: 1.08, yPercent: 3 }, { scale: 1, yPercent: 0, duration: 1.1, ease: 'power3.out' }, .08)
          if (detail.length) timeline.fromTo(detail, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .065, duration: .42, ease: 'power3.out' }, .34)
        })

        if (mobileSummary) {
          gsap.fromTo(mobileSummary, { y: 44, autoAlpha: 0 }, {
            y: 0,
            autoAlpha: 1,
            duration: .76,
            ease: 'power3.out',
            scrollTrigger: { trigger: mobileSummary, start: 'top 84%', once: true },
          })
        }

        return () => {
          if (mobileMotionTargets.length) gsap.set(mobileMotionTargets, { clearProps: 'willChange' })
        }
      })
    }, section)

    return () => {
      media?.revert()
      context.revert()
    }
  }, [])

  return <section className="projects-showcase" id="work" ref={sectionRef}>
    <div className="projects-pin" ref={pinRef}>
      <div className="project-header shell">
        <div className="section-eyebrow is-light"><span>02</span><p>SELECTED WORK / 精选项目</p></div>
        <p>FOUR STUDIES · ONE OPERATIONAL LOGIC</p>
      </div>

      <div className="project-progress" aria-hidden="true"><span /><i className="project-progress__fill" /></div>

      <div className="project-stage shell">
        <div className="project-side project-side--left">{projects.map((project, index) => <DetailPanel key={project.id} project={project} side="left" isActive={index === activeIndex} />)}</div>
        <div className="project-wheel" aria-label="精选项目图片">
          <div className="project-wheel__viewport">
            {projects.map((project, index) => <figure className="project-wheel__item" key={project.id} aria-hidden={index !== activeIndex}>
              <ProjectImage project={project} shouldLoad={projectMediaReady} />
              <button className="project-wheel__view" type="button" tabIndex={index === activeIndex ? 0 : -1} onClick={(event) => openProject(project, event.currentTarget)} aria-label={`查看${project.title}大图`}>VIEW FULL IMAGE <ArrowUpRight size={13} /></button>
              <figcaption><span>{project.no} / {project.title}</span><span>{project.metric}</span></figcaption>
            </figure>)}
          </div>
        </div>
        <div className="project-side project-side--right">{projects.map((project, index) => <DetailPanel key={project.id} project={project} side="right" isActive={index === activeIndex} />)}</div>
      </div>

      <div className="project-counter" aria-hidden="true">{projects.map((project) => <span className="project-counter__value" key={project.id}>{project.no} / 04</span>)}</div>
      <p className="sr-only" aria-live="polite">当前项目：{projects[activeIndex].no} / 04，{projects[activeIndex].title}</p>
      <div className="project-scroll-prompt"><span>SCROLL</span><ArrowDown size={15} /></div>

      <div className="project-summary shell">
        <div className="project-summary__tags">{projects.map((project) => <span className="project-summary__tag" key={project.id}>{project.capabilityTag}</span>)}</div>
        <div className="project-summary__copy">
          <p className="project-summary__line">Data tells me <strong>WHAT</strong> happened.</p>
          <p className="project-summary__line">Segmentation tells me <strong>WHO</strong> matters.</p>
          <p className="project-summary__line">Research tells me <strong>WHY</strong> they choose.</p>
        </div>
        <p className="project-summary__final">And operations turns all of them into <strong>ACTION.</strong></p>
      </div>
    </div>

    <div className="projects-mobile shell">
      <div className="projects-mobile__heading"><div className="section-eyebrow is-light"><span>02</span><p>SELECTED WORK / 精选项目</p></div><SplitText tag="h2" className="projects-mobile__title" text={'把研究，变成\n可被感知的作品。'} accentStart={7} delay={42} duration={.68} /></div>
      {projects.map((project) => <MobileProject key={project.id} project={project} onOpen={openProject} shouldLoad={projectMediaReady} />)}
      <div className="projects-mobile__summary">{projects.map((project) => <span key={project.id}>{project.capabilityTag}</span>)}<p>WHAT · WHO · WHY → <strong>ACTION</strong></p></div>
    </div>
    {activeProject && <div className="project-modal" role="dialog" aria-modal="true" aria-label={`${activeProject.title}大图预览`} onMouseDown={closeProject} onKeyDown={(event) => { if (event.key === 'Tab') event.preventDefault() }}>
      <div className="project-modal__content" onMouseDown={(event) => event.stopPropagation()}>
        <button className="project-modal__close" ref={closeButtonRef} type="button" onClick={closeProject} aria-label="关闭大图预览"><X size={22} /></button>
        <img src={activeProject.image} width={activeProject.imageWidth} height={activeProject.imageHeight} alt={activeProject.alt} />
        <p>{activeProject.no} / {activeProject.title}</p>
      </div>
    </div>}
  </section>
}
