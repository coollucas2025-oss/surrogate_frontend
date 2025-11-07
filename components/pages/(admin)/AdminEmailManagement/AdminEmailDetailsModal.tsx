'use client';

import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface EmailLog {
  id: number;
  to: string;
  from: string;
  subject: string;
  html: string;
  text: string;
  status: string;
  errorDetails?: string;
  metadata?: any;
  createdAt: string;
}

interface AdminEmailDetailsModalProps {
  email: EmailLog;
  isOpen: boolean;
  onClose: () => void;
}

const AdminEmailDetailsModal: React.FC<AdminEmailDetailsModalProps> = ({
  email,
  isOpen,
  onClose
}) => {
  const [isContentView, setIsContentView] = React.useState(true); // true for HTML, false for Text
  const modalRef = useRef<HTMLDivElement>(null);

  // Function to sanitize sensitive URLs in text content
  const sanitizeTextContent = (text: string): string => {
    // Replace URLs with tokens with masked versions
    return text.replace(
      /(https?:\/\/[^\s]+token=[^\s]+)/g,
      (match) => {
        const url = new URL(match);
        const token = url.searchParams.get('token');
        if (token) {
          // Keep the base URL but mask the token
          url.searchParams.set('token', '[TOKEN_MASKED]');
          return url.toString();
        }
        return match;
      }
    );
  };

  // Handle click outside to close modal
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Handle escape key to close modal
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div ref={modalRef} className="bg-white rounded-xl max-w-4xl w-full max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-3xl font-bold">{email.subject}</h2>
            <button 
              onClick={onClose}
              className=" text-gray-500 hover:text-gray-700"
              aria-label="ui-close-modal"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-4 text-lg">
            <div className='flex items-center gap-2 text-lg'>
              <strong>From:</strong> {email.from}
            </div>
            <div className='flex items-center gap-2 text-lg'>
              <strong>To:</strong> {email.to}
            </div>
            <div className='flex items-center gap-2 text-lg'>
            <strong>Status:</strong>{' '}
              <span
                className={`rounded-md font-medium`}
              >
                {email.status === 'sent' ? 
                  <span className='text-green-600'>Sent</span> :
                  <span className='text-red-600'>Failed</span>
                }
              </span>
            </div>
            <div className='flex items-center gap-2 text-lg'>
            <strong>Sent:</strong>{' '}
              {new Date(email.createdAt).toLocaleString()}
            </div>
          </div>

          <div className="mt-4">
            <div className="flex justify-between mb-2">
              <div className="flex space-x-2">
                <button
                  className={`px-4 py-2 rounded ${isContentView ? 'bg-blue text-white' :
                     'bg-gray-200'}`}
                  onClick={() => setIsContentView(true)}
                  aria-label="ui-view-html"
                >
                  HTML
                </button>
                <button
                  className={`px-4 py-2 rounded ${!isContentView ? 'bg-blue text-white' : 'bg-gray-200'}`}
                  onClick={() => setIsContentView(false)}
                  aria-label="ui-view-text"
                >
                  Text
                </button>
              </div>
            </div>

            <div className="border rounded-md py-16 px-10 bg-white">
              {isContentView ? (
                <div className="email-content" dangerouslySetInnerHTML={{ __html: email.html }} />
              ) : (
                <pre className="whitespace-pre-wrap font-mono text-sm">
                  {sanitizeTextContent(email.text)}
                </pre>
              )}
            </div>

            {email.errorDetails && (
              <div className="mt-4">
                <h3 className="font-semibold text-[#ff0033]">Error Details</h3>
                <pre className="whitespace-pre-wrap font-mono text-sm bg-[#ff0033]/10 p-4 rounded-md border border-red-200 mt-2">
                  {email.errorDetails}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Add CSS to fix the styling of email content */}
      <style jsx global>{`
        .email-content h1,
        .email-content h2 {
          font-size: 1.5rem !important;
          margin-bottom: 0.75rem !important;
        }
        
        .email-content h3 {
          font-size: 1.25rem !important;
          margin-bottom: 0.5rem !important;
        }
        
        .email-content p {
          margin-bottom: 0.75rem !important;
        }
        
        // .email-content a {
        //   color: #3b82f6 !important;
        //   text-decoration: underline !important;
        // }
      `}</style>
    </div>
  );
};

export default AdminEmailDetailsModal; 