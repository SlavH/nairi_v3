"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useTranslation } from "@/lib/i18n/context"

export function Header() {
  const t = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  const navItems = [
    { label: t.nav.howItWorks, href: "#how-it-works" },
    { label: t.nav.capabilities, href: "#capabilities" },
    { label: t.nav.marketplace, href: "#marketplace" },
    { label: t.nav.security, href: "#security" },
  ]

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    const target = document.querySelector(href)
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" })
    }
    setIsOpen(false)
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-background/95 backdrop-blur-xl border-b border-border shadow-lg" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <a href="#" className="flex items-center gap-3" onClick={(e) => handleNavClick(e, "#")}>
            <Image
              src="/images/nairi-logo-header.png"
              alt="Nairi Logo"
              width={40}
              height={40}
              className="rounded-full"
              unoptimized
            />
            <span className="text-xl font-semibold gradient-text">Nairi</span>
          </a>

          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <LanguageSwitcher />
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground" asChild>
              <Link href="/auth/login">{t.common.signIn}</Link>
            </Button>
            <Button className="bg-gradient-to-r from-[#e879f9] to-[#22d3ee] text-background hover:opacity-90" asChild>
              <Link href="/auth/sign-up">{t.common.getStarted}</Link>
            </Button>
          </div>

          <button className="md:hidden text-foreground" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-background border-b border-border">
          <nav className="flex flex-col px-4 py-4 gap-4">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                onClick={(e) => handleNavClick(e, item.href)}
              >
                {item.label}
              </a>
            ))}
            <div className="flex flex-col gap-2 pt-4 border-t border-border">
              <div className="flex justify-center mb-2">
                <LanguageSwitcher />
              </div>
              <Button variant="ghost" className="justify-start" asChild>
                <Link href="/auth/login" onClick={() => setIsOpen(false)}>
                  {t.common.signIn}
                </Link>
              </Button>
              <Button className="bg-gradient-to-r from-[#e879f9] to-[#22d3ee] text-background" asChild>
                <Link href="/auth/sign-up" onClick={() => setIsOpen(false)}>
                  {t.common.getStarted}
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
