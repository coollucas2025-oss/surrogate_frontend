'use client'

import React, { useState, useEffect } from 'react'
import { FaTimes, FaUser, FaSpinner, FaCheck } from 'react-icons/fa'
import Image from 'next/image'
import moment from 'moment'
import { getUserChatHistory, getUserChatPartners } from '@/api/admin'

interface User {
  id: number
  email: string
  firstName?: string
  lastName?: string
  country?: string
  membership?: string
  isVerified?: boolean
  isBlocked?: boolean
  registrationDate?: string
  lastLogin?: string
  role?: string
}

interface ChatPartner {
  id: number
  name: string
  role: string
  email: string
  photo?: string
  lastMessage?: {
    content: string
    createdAt: string
  }
}

interface Message {
  id: number
  senderId: number
  receiverId: number
  content: string
  createdAt: string
  read: boolean
}

interface ChatHistoryModalProps {
  user: User
  onClose: () => void
}

const ChatHistoryModal: React.FC<ChatHistoryModalProps> = ({ user, onClose }) => {
  const [partners, setPartners] = useState<ChatPartner[]>([])
  const [selectedPartner, setSelectedPartner] = useState<ChatPartner | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loadingPartners, setLoadingPartners] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch chat partners when the modal opens
  useEffect(() => {
    const fetchPartners = async () => {
      try {
        setLoadingPartners(true)
        setError(null)
        const response = await getUserChatPartners(user.id)
        setPartners(response.partners || [])
      } catch (err) {
        console.error('Error fetching chat partners:', err)
        setError('Failed to load chat partners')
      } finally {
        setLoadingPartners(false)
      }
    }

    fetchPartners()
  }, [user.id])

  // Fetch messages when a partner is selected
  useEffect(() => {
    if (!selectedPartner) return

    const fetchMessages = async () => {
      try {
        setLoadingMessages(true)
        setError(null)
        const response = await getUserChatHistory(user.id, selectedPartner.id)
        setMessages(response.messages || [])
      } catch (err) {
        console.error('Error fetching messages:', err)
        setError('Failed to load messages')
      } finally {
        setLoadingMessages(false)
      }
    }

    fetchMessages()
  }, [user.id, selectedPartner])

  // Handle selecting a chat partner
  const handleSelectPartner = (partner: ChatPartner) => {
    setSelectedPartner(partner)
  }

  // Format full name for user
  const getUserFullName = () => {
    return `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b bg-gray-50">
          <h2 className="text-xl font-semibold">Chat History for {getUserFullName()}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" aria-label="Close chat history modal">
            <FaTimes size={20} />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex flex-1 overflow-hidden">
          {/* Partners List */}
          <div className="w-1/3 border-r overflow-y-auto p-4 bg-gray-50">
            <h3 className="font-medium text-lg mb-4 px-2 text-primary">Conversations</h3>
            
            {loadingPartners ? (
              <div className="flex flex-col justify-center items-center h-64">
                <FaSpinner className="animate-spin text-primary mb-4" size={32} />
                <p className="text-gray-600">Loading conversations...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-600 p-4 rounded-md flex items-center justify-center h-64">
                <div className="text-center">
                  <FaTimes className="mx-auto mb-2" size={24} />
                  <p>{error}</p>
                </div>
              </div>
            ) : partners.length === 0 ? (
              <div className="bg-gray-50 p-6 rounded-md flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="text-gray-400 mb-3">
                    <FaUser size={32} className="mx-auto" />
                  </div>
                  <p className="text-gray-600 font-medium">No conversations found</p>
                  <p className="text-gray-500 text-sm mt-2">This user hasn&apos;t chatted with anyone yet.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {partners.map(partner => (
                  <button 
                    key={partner.id} 
                    className={`flex items-center gap-3 p-3 rounded-md cursor-pointer hover:bg-white transition-colors border w-full text-left ${
                      selectedPartner?.id === partner.id ? 'bg-white border-primary shadow-sm' : 'border-gray-200'
                    }`}
                    onClick={() => handleSelectPartner(partner)}
                    aria-label={`Select conversation with ${partner.name}`}
                  >
                    <div className="h-12 w-12 rounded-full bg-gray-200 flex-shrink-0 relative overflow-hidden">
                      {partner.photo ? (
                        <Image src={partner.photo} alt={partner.name} width={48} height={48} className="image-fill-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-primary text-white">
                          {partner.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate text-lg">{partner.name}</h4>
                      <p className="text-xs text-gray-500 capitalize">{partner.role.toLowerCase()}</p>
                      {partner.lastMessage && (
                        <p className="text-xs text-gray-500 truncate mt-1">
                          {partner.lastMessage.content}
                        </p>
                      )}
                    </div>
                    {partner.lastMessage && (
                      <span className="text-xs text-gray-400 whitespace-nowrap">
                        {moment(partner.lastMessage.createdAt).format('MMM D')}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Chat Messages */}
          <div className="flex-1 flex flex-col overflow-hidden bg-white">
            {selectedPartner ? (
              <>
                {/* Selected Partner Header */}
                <div className="p-4 border-b bg-white sticky top-0 z-10 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex-shrink-0 relative overflow-hidden">
                      {selectedPartner.photo ? (
                        <Image src={selectedPartner.photo} alt={selectedPartner.name} width={40} height={40} className="image-fill-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-primary text-white">
                          {selectedPartner.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium text-lg">{selectedPartner.name}</h4>
                      <p className="text-xs text-gray-500 capitalize">{selectedPartner.role.toLowerCase()}</p>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6">
                  {loadingMessages ? (
                    <div className="flex flex-col justify-center items-center h-64">
                      <FaSpinner className="animate-spin text-primary mb-4" size={32} />
                      <p className="text-gray-600">Loading messages...</p>
                    </div>
                  ) : error ? (
                    <div className="bg-red-50 text-red-600 p-4 rounded-md flex items-center justify-center h-64">
                      <div className="text-center">
                        <FaTimes className="mx-auto mb-2" size={24} />
                        <p>{error}</p>
                      </div>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 p-8 bg-gray-50 rounded-lg">
                      <div className="text-center">
                        <div className="text-gray-400 mb-4">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        </div>
                        <h3 className="text-xl font-medium text-gray-700 mb-2">No messages yet</h3>
                        <p className="text-gray-500">There are no messages between these users.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {messages.map(message => {
                        // Determine if this message was sent by the user we're viewing
                        const isFromMainUser = message.senderId === user.id;
                        
                        return (
                          <div 
                            key={message.id} 
                            className={`flex gap-3 ${isFromMainUser ? 'justify-end' : 'justify-start'}`}
                          >
                            {!isFromMainUser && (
                              <div className="h-10 w-10 rounded-full bg-gray-200 flex-shrink-0 relative overflow-hidden">
                                {selectedPartner.photo ? (
                                  <Image src={selectedPartner.photo} alt={selectedPartner.name} width={40} height={40} className="image-fill-cover" />
                                ) : (
                                  <div className="h-full w-full flex items-center justify-center bg-gray-300 text-gray-600">
                                    {selectedPartner.name.charAt(0).toUpperCase()}
                                  </div>
                                )}
                              </div>
                            )}
                            
                            <div className={`max-w-[70%] flex flex-col ${isFromMainUser ? 'items-end' : 'items-start'}`}>
                              <div 
                                className={`rounded-lg px-4 py-3 ${
                                  isFromMainUser ? 'bg-primary text-white' : 'bg-gray-100'
                                }`}
                              >
                                <p className="whitespace-pre-wrap break-words">{message.content}</p>
                              </div>
                              <div className="text-xs text-gray-400 mt-2 flex items-center">
                                {moment(message.createdAt).format('MMM D, YYYY h:mm A')}
                                {isFromMainUser && (
                                  <span className="ml-2 flex items-center">
                                    {message.read ? (
                                      <FaCheck className="ml-1 text-green-500" title="Read" />
                                    ) : (
                                      <FaCheck className="ml-1 text-gray-400" title="Sent" />
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            {isFromMainUser && (
                              <div className="h-10 w-10 rounded-full bg-gray-200 flex-shrink-0 relative overflow-hidden">
                                {user.firstName ? (
                                  <div className="h-full w-full flex items-center justify-center bg-primary text-white">
                                    {user.firstName.charAt(0).toUpperCase()}
                                  </div>
                                ) : (
                                  <div className="h-full w-full flex items-center justify-center bg-gray-300 text-gray-600">
                                    <FaUser className="text-gray-500" />
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center h-full bg-gray-50">
                <div className="text-center p-8 max-w-md">
                  <div className="mb-6 text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-medium text-gray-700 mb-2">Select a conversation</h3>
                  <p className="text-gray-500">Choose a conversation from the list to view the chat history.</p>
                  {partners.length === 0 && !loadingPartners && (
                    <p className="mt-4 text-gray-500 italic">This user doesn&apos;t have any conversations yet.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatHistoryModal 