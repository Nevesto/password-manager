"use client"

import { useRef } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"

interface ScrambleTextProps {
  text: string
  className?: string
  active?: boolean
}

export function ScrambleText({ text, className, active = true }: ScrambleTextProps) {
  const textRef = useRef<HTMLHeadingElement>(null)
  const chars = "!<>-_\\/[]{}—=+*^?#________"

  useGSAP(
    () => {
      const element = textRef.current
      if (!element) return

      if (!active) {
        element.innerText = text
        return
      }

      const tl = gsap.timeline({
        onComplete: () => {
          if (element) element.innerText = text
        },
      })
      const splitText = text.split("")
      const scrambleObj = { value: 0 }

      tl.to(scrambleObj, {
        duration: 2,
        value: 1,
        ease: "power4.out",
        onUpdate: () => {
          const progress = scrambleObj.value
          const scrambled = splitText
            .map((char, index) => {
              if (char === " ") return " "
              if (progress * splitText.length > index) {
                return char
              }
              return chars[Math.floor(Math.random() * chars.length)]
            })
            .join("")

          if (element) {
            element.innerText = scrambled
          }
        },
      })
    },
    { scope: textRef, dependencies: [text, active] }
  )

  return (
    <h1 ref={textRef} className={className}>
      {text}
    </h1>
  )
}
