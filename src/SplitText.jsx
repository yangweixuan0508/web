import { useMemo, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import './SplitText.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const segmentText = (text) => Array.from(text).map((character, index) => ({
  character,
  key: `${character}-${index}`,
  index,
}))

export default function SplitText({
  text,
  className = '',
  id,
  tag = 'h2',
  delay = 42,
  duration = .72,
  ease = 'power3.out',
  from = { opacity: 0, yPercent: 105, rotateX: -62 },
  to = { opacity: 1, yPercent: 0, rotateX: 0 },
  threshold = .18,
  start,
  startDelay = 0,
  textAlign,
  immediate = false,
  accentStart = -1,
}) {
  const elementRef = useRef(null)
  const characters = useMemo(() => segmentText(text), [text])
  const Tag = tag

  useGSAP(() => {
    const element = elementRef.current
    if (!element) return undefined

    const pieces = element.querySelectorAll('[data-split-character]')
    if (!pieces.length) return undefined

    const media = gsap.matchMedia()
    const animationDelay = Number.isFinite(Number(startDelay))
      ? Math.max(0, Number(startDelay))
      : 0
    const { onStart: onTargetStart, onComplete: onTargetComplete, onInterrupt: onTargetInterrupt, ...target } = to
    const setWillChange = () => gsap.set(pieces, { willChange: 'transform, opacity' })
    const clearWillChange = () => gsap.set(pieces, { clearProps: 'willChange' })
    const resetToStatic = () => gsap.set(pieces, { clearProps: 'transform,opacity,willChange' })

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const animation = gsap.fromTo(pieces, from, {
        ...target,
        duration,
        delay: animationDelay,
        ease,
        stagger: delay / 1000,
        overwrite: 'auto',
        onStart(...args) {
          setWillChange()
          onTargetStart?.apply(this, args)
        },
        onComplete(...args) {
          clearWillChange()
          onTargetComplete?.apply(this, args)
        },
        onInterrupt(...args) {
          clearWillChange()
          onTargetInterrupt?.apply(this, args)
        },
        scrollTrigger: immediate ? undefined : {
          trigger: element,
          start: start ?? `top ${Math.round((1 - threshold) * 100)}%`,
          once: true,
          fastScrollEnd: true,
        },
      })

      return () => {
        animation.kill()
        clearWillChange()
      }
    })

    media.add('(prefers-reduced-motion: reduce)', () => {
      resetToStatic()
      return resetToStatic
    })

    return () => {
      media.revert()
      resetToStatic()
    }

  }, {
    scope: elementRef,
    dependencies: [text, delay, duration, ease, JSON.stringify(from), JSON.stringify(to), threshold, start, startDelay, immediate],
    revertOnUpdate: true,
  })

  return <Tag id={id} ref={elementRef} className={`split-text ${className}`.trim()} style={{ textAlign }} aria-label={text.replace(/\n/g, ' ')}>
    {characters.map(({ character, key, index }) => (
      character === '\n'
        ? <br key={key} aria-hidden="true" />
        : <span className="split-text__clip" aria-hidden="true" key={key}>
          <span data-split-character className={`split-text__character ${index >= accentStart ? 'is-accent' : ''}`.trim()}>{character === ' ' ? '\u00a0' : character}</span>
        </span>
    ))}
  </Tag>
}
