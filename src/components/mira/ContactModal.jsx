import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Mail, X } from 'lucide-react'
import { profile } from '../../data.js'

export default function ContactModal({ open, onClose }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = e => {
      if (e.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const copyMail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = profile.email
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2600)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="mira-modal"
          role="dialog"
          aria-modal="true"
          aria-label="联系计铭一"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="mira-modal__backdrop" onClick={onClose} />
          <motion.div
            className="mira-modal__card"
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            <div className="mira-modal__head">
              <span className="hero-heading mira-modal__title">联系合作</span>
              <button type="button" className="mira-modal__close" onClick={onClose} aria-label="关闭">
                <X size={20} />
              </button>
            </div>
            <p className="mira-modal__desc">
              中国矿业大学（211）设计类在读 · 专注用设计审美与 AI 驱动技术美术（TA）工作流落地，欢迎面试与项目交流。
            </p>

            <button type="button" className="mira-modal__email" onClick={copyMail}>
              <span>{profile.email}</span>
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>

            {copied && <div className="mira-modal__toast">✓ 邮箱已复制到剪贴板！</div>}

            <div className="mira-modal__actions">
              <a
                href={`mailto:${profile.email}?subject=${encodeURIComponent('来自作品集的面试/合作联系')}`}
                className="mira-contact-btn"
              >
                <Mail size={16} />
                <span>直接发送邮件</span>
              </a>
              <a href={import.meta.env.VITE_SINGLE_FILE === '1' ? '#/playlog' : './game-experience.html'} className="mira-live-btn" onClick={onClose}>
                6,660 小时游戏经历 ↗
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
