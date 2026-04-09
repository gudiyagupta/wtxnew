'use client'
import React, { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import './searchBar.css'
import Cookies from 'js-cookie'
import { GetAiHistory } from 'apps/seller/utils'

const ChatWindow = dynamic(() => import('./ChatWindow'), { ssr: false })

interface SearchBarProps {
  id?: string
}

const SearchBar: React.FC<SearchBarProps> = ({ id }) => {
  const CHAT_OPEN_EVENT = 'seller-ai-open-chat'
  const CHAT_HISTORY_FLAG = 'seller_ai_has_conversation'
  const pathname = usePathname() || '/'
  const isHome = pathname === '/'
  // collapsible on all pages except home
  const isCollapsible = !isHome

  const [searchQuery, setSearchQuery] = useState('')
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(!isCollapsible)
  const [hasHistory, setHasHistory] = useState(false)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const getLoggedUser = () =>
    typeof window !== 'undefined' ? Cookies.get('accessToken') || '' : ''

  const openChatDirectly = (historyOnly = true) => {
    setSearchQuery('')
    setHasHistory(historyOnly)
    setIsChatOpen(true)
    if (isCollapsible) {
      setIsExpanded(false)
    }
  }

  useEffect(() => {
    setIsExpanded(!isCollapsible)
  }, [pathname])

  useEffect(() => {
    if (isExpanded) {
      setTimeout(() => inputRef.current?.focus(), 60)
    }
  }, [isExpanded])

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!containerRef.current) return
      if (containerRef.current.contains(e.target as Node)) return
      if (!isCollapsible) return
      if (isChatOpen) return
      if (!searchQuery) setIsExpanded(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [searchQuery, isChatOpen, isCollapsible])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCollapsible) {
        setIsExpanded(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isCollapsible])

  useEffect(() => {
    const handleOpenChat = (_event: Event) => {
      openChatDirectly(true)
    }

    window.addEventListener(CHAT_OPEN_EVENT, handleOpenChat)
    return () => {
      window.removeEventListener(CHAT_OPEN_EVENT, handleOpenChat)
    }
  }, [isCollapsible])

  useEffect(() => {
    const authToken = getLoggedUser()
    const hasConversation =
      typeof window !== 'undefined' &&
      localStorage.getItem(CHAT_HISTORY_FLAG) === '1'

    if (!authToken || hasConversation) return

    GetAiHistory()
      .then((history) => {
        if (history?.length && typeof window !== 'undefined') {
          localStorage.setItem(CHAT_HISTORY_FLAG, '1')
        }
      })
      .catch((error) => {
        console.error('Error preloading chat history:', error)
      })
  }, [])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    const q = searchQuery.trim()

    if (!q) {
      const hasConversation =
        typeof window !== 'undefined' &&
        localStorage.getItem(CHAT_HISTORY_FLAG) === '1'

      if (hasConversation) {
        openChatDirectly(true)
        return
      }

      const authToken = getLoggedUser()
      if (authToken) {
        try {
          const history = await GetAiHistory()
          if (history && history.length > 0) {
            if (typeof window !== 'undefined') {
              localStorage.setItem(CHAT_HISTORY_FLAG, '1')
            }
            openChatDirectly(true)
            return
          }
        } catch (error) {
          console.error('Error fetching chat history:', error)
        }
      }

      setIsExpanded(true)
      inputRef.current?.focus()
      return
    }

    setHasHistory(false)
    if (isCollapsible) {
      setIsExpanded(false)
    }
    setIsChatOpen(true)
  }

  const handleContainerClick = () => {
    if (!isCollapsible) {
      setIsExpanded(true)
      return
    }
    if (!isChatOpen) setIsExpanded(true)
  }

  const handleCloseChatWindow = () => {
    setIsChatOpen(false)
    setSearchQuery('')
    setHasHistory(false)
    if (isCollapsible) setIsExpanded(false)
    else setIsExpanded(true) 
  }

  return (
    <>
      <div
        id={id}
        ref={containerRef}
        className={`search-container-2 bg-white ${isExpanded ? 'expanded' : ''}`}
        onClick={handleContainerClick}
        role="search"
        aria-label="Ask AI search"
      >
        <form
          onSubmit={handleSearch}
          style={{ display: 'flex', alignItems: 'center', width: '100%' }}
          onClick={(e) => e.stopPropagation()} 
        >
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            className="search-input-2"
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ask AI..."
            aria-label="Search"
            translate="no"
            disabled={isChatOpen}
          />
          <button
            type="submit"
            className="search-btn"
            aria-label="Send query"
          >
            <Send size={16} />
          </button>
        </form>
      </div>

      {isChatOpen && (
        <ChatWindow
          initialMessage={hasHistory ? '' : searchQuery}
          onClose={handleCloseChatWindow}
          setsearchQuery={setSearchQuery}
          showHistoryOnly={hasHistory}
        />
      )}
    </>
  )
}

export default SearchBar

