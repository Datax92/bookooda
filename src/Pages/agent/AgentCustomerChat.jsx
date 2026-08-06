import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
    Send, Paperclip, Image, FileText, Search, User, 
    Check, CheckCheck, Smile, MoreVertical, Phone, Video,
    Circle, AlertCircle, Loader2, ArrowLeft, ArrowUpRight
} from 'lucide-react';

const STORAGE_KEY = 'bookooda_agent_customer_chats';

const INITIAL_AGENT_CHATS = [
    {
        id: 'chat-c1',
        name: 'Imran Shah',
        role: 'customer',
        avatarColor: 'bg-emerald-50 text-emerald-600',
        lastMessage: 'I have uploaded the Malaysia eVisa draft, check it.',
        time: '12:45 PM',
        unread: 1,
        online: true,
        messages: [
            { sender: 'customer', text: 'Hi, I need assistance with my Malaysia eVisa application.', time: '10:00 AM', status: 'read' },
            { sender: 'agent', text: 'Sure! Please provide your passport copy and a white-background photograph.', time: '10:15 AM', status: 'read' },
            { sender: 'customer', text: 'I have uploaded the Malaysia eVisa draft, check it.', time: '12:45 PM', status: 'delivered' }
        ]
    },
    {
        id: 'chat-c2',
        name: 'Sana Malik',
        role: 'customer',
        avatarColor: 'bg-blue-50 text-blue-600',
        lastMessage: 'Got the bank statements verified. What is the next step?',
        time: 'Yesterday',
        unread: 0,
        online: false,
        messages: [
            { sender: 'customer', text: 'Hello, for UAE visa, is the FBR tax copy mandatory?', time: 'Yesterday', status: 'read' },
            { sender: 'agent', text: 'Yes, it highly strengthens your application. Please share it along with bank statements.', time: 'Yesterday', status: 'read' },
            { sender: 'customer', text: 'Got the bank statements verified. What is the next step?', time: 'Yesterday', status: 'read' }
        ]
    },
    {
        id: 'chat-c3',
        name: 'Nadia Bukhari',
        role: 'customer',
        avatarColor: 'bg-purple-50 text-purple-600',
        lastMessage: 'Thank you! The travel itinerary looks perfect.',
        time: '3 days ago',
        unread: 0,
        online: true,
        messages: [
            { sender: 'agent', text: 'Hello Nadia, I have designed your custom Hunza Valley guide outline.', time: '3 days ago', status: 'read' },
            { sender: 'customer', text: 'Thank you! The travel itinerary looks perfect.', time: '3 days ago', status: 'read' }
        ]
    }
];

const INITIAL_CUSTOMER_CHATS = [
    {
        id: 'chat-a1',
        name: 'Sarah Ahmed',
        role: 'agent',
        avatarColor: 'bg-indigo-50 text-indigo-600',
        lastMessage: 'Please submit your FBR tax statements for UAE visa.',
        time: '12:30 PM',
        unread: 2,
        online: true,
        messages: [
            { sender: 'customer', text: 'Hello Sarah, is my Turkey visa filing ready?', time: '11:00 AM', status: 'read' },
            { sender: 'agent', text: 'Yes! It has been finalized. By the way, please submit your FBR tax statements for UAE visa.', time: '12:30 PM', status: 'delivered' }
        ]
    },
    {
        id: 'chat-a2',
        name: 'Kamran Ali',
        role: 'agent',
        avatarColor: 'bg-amber-50 text-amber-600',
        lastMessage: 'I am searching the best flight deals to London right now.',
        time: 'Yesterday',
        unread: 0,
        online: false,
        messages: [
            { sender: 'customer', text: 'Hey Kamran, did you find any cheap direct flights?', time: 'Yesterday', status: 'read' },
            { sender: 'agent', text: 'I am searching the best flight deals to London right now.', time: 'Yesterday', status: 'read' }
        ]
    }
];

const AgentCustomerChat = () => {
    const { user } = useAuth();
    const isAgent = user?.role === 'individual_agent' || user?.role === 'travel_agency';
    const chatPartnerRole = isAgent ? 'customer' : 'agent';

    const [chats, setChats] = useState(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error(e);
            }
        }
        return isAgent ? INITIAL_AGENT_CHATS : INITIAL_CUSTOMER_CHATS;
    });

    const [activeChatId, setActiveChatId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [chatInput, setChatInput] = useState('');
    
    // Typing indicator
    const [isTyping, setIsTyping] = useState(false);
    
    // Attachment simulations
    const [showAttachments, setShowAttachments] = useState(false);
    const [uploadingFile, setUploadingFile] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);

    const messagesEndRef = useRef(null);

    // Sync between tabs in real-time
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === STORAGE_KEY) {
                try {
                    const parsed = JSON.parse(e.newValue);
                    if (Array.isArray(parsed)) {
                        setChats(parsed);
                    }
                } catch (err) {
                    console.error(err);
                }
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chats, activeChatId, isTyping]);

    const activeChat = chats.find(c => c.id === activeChatId);

    // Mark as read when active chat changes
    useEffect(() => {
        if (activeChatId) {
            const updated = chats.map(c => {
                if (c.id === activeChatId) {
                    return { ...c, unread: 0 };
                }
                return c;
            });
            setChats(updated);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
    }, [activeChatId]);

    const handleSendMessage = (e) => {
        if (e) e.preventDefault();
        if (!chatInput.trim() || !activeChatId) return;

        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const text = chatInput;
        setChatInput('');

        const userMsg = {
            sender: isAgent ? 'agent' : 'customer',
            text: text,
            time: timestamp,
            status: 'sent'
        };

        const updated = chats.map(c => {
            if (c.id === activeChatId) {
                return {
                    ...c,
                    lastMessage: text,
                    time: timestamp,
                    messages: [...c.messages, userMsg]
                };
            }
            return c;
        });

        setChats(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

        const msgIndex = updated.find(c => c.id === activeChatId).messages.length - 1;

        // Simulate delivery
        setTimeout(() => {
            setChats(prev => {
                const autoChats = prev.map(c => {
                    if (c.id === activeChatId) {
                        const msgs = [...c.messages];
                        if (msgs[msgIndex]) msgs[msgIndex] = { ...msgs[msgIndex], status: 'delivered' };
                        return { ...c, messages: msgs };
                    }
                    return c;
                });
                localStorage.setItem(STORAGE_KEY, JSON.stringify(autoChats));
                return autoChats;
            });
        }, 500);

        // Simulate typing and auto-reply from contact
        setIsTyping(true);
        setTimeout(() => {
            setIsTyping(false);
            
            const replies = isAgent ? [
                'Perfect! Thank you for the quick response. I will let you know once verified.',
                'Awesome. I have sent over the bank statement draft to the portal.',
                'Perfect. Will the visa processing take more than 5 days?',
                'Thank you so much! Truly appreciate your detailed consultation.'
            ] : [
                'Got your inquiry. I am working on assembling your visa files right now.',
                'Yes, the document checklist looks complete. Let me verify the bank receipts.',
                'Perfect. FBR tax copy is mandatory for UAE filings, I will double check it.',
                'No worries! I am searching the best flight paths for you.'
            ];

            const contactMsg = {
                sender: chatPartnerRole,
                text: replies[Math.floor(Math.random() * replies.length)],
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            setChats(prev => {
                const autoChats = prev.map(c => {
                    if (c.id === activeChatId) {
                        const msgs = [...c.messages];
                        if (msgs[msgIndex]) msgs[msgIndex] = { ...msgs[msgIndex], status: 'read' };
                        return {
                            ...c,
                            lastMessage: contactMsg.text,
                            time: contactMsg.time,
                            messages: [...msgs, contactMsg]
                        };
                    }
                    return c;
                });
                localStorage.setItem(STORAGE_KEY, JSON.stringify(autoChats));
                return autoChats;
            });
        }, 2200);
    };

    const handleUploadAttachment = (fileName, type) => {
        setShowAttachments(false);
        setUploadingFile(fileName);
        setUploadProgress(10);

        const interval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setTimeout(() => {
                        setUploadingFile(null);
                        setUploadProgress(0);

                        // Append file message to chat
                        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        const fileMsg = {
                            sender: isAgent ? 'agent' : 'customer',
                            text: `📄 Document Uploaded: ${fileName}`,
                            time: timestamp,
                            isFile: true,
                            fileName: fileName,
                            fileType: type,
                            status: 'sent'
                        };

                        setChats(prevChats => {
                            const updated = prevChats.map(c => {
                                if (c.id === activeChatId) {
                                    return {
                                        ...c,
                                        lastMessage: `Uploaded document: ${fileName}`,
                                        time: timestamp,
                                        messages: [...c.messages, fileMsg]
                                    };
                                }
                                return c;
                            });
                            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
                            return updated;
                        });
                    }, 500);
                    return 100;
                }
                return prev + 15;
            });
        }, 150);
    };

    const filteredChats = chats.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden h-[calc(100vh-120px)] max-w-7xl mx-auto text-left font-sans animate-fadeIn">
            {/* Sidebar list */}
            <div className={`w-full md:w-80 border-r border-slate-100 flex flex-col ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
                {/* Search Bar */}
                <div className="p-4 border-b border-slate-50 space-y-3">
                    <h2 className="font-black text-slate-800 text-base">Conversations Hub</h2>
                    <div className="relative">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={`Search ${chatPartnerRole}s...`}
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 hover:border-slate-350 transition-colors"
                        />
                        <Search className="absolute left-3 top-2.5 text-slate-400" size={13} />
                    </div>
                </div>

                {/* Channels List */}
                <div className="flex-1 overflow-y-auto divide-y divide-slate-50/50">
                    {filteredChats.map((c) => (
                        <div
                            key={c.id}
                            onClick={() => setActiveChatId(c.id)}
                            className={`p-4 flex gap-3 cursor-pointer hover:bg-slate-50/50 transition-colors relative ${activeChatId === c.id ? 'bg-indigo-50/20' : ''}`}
                        >
                            {/* Avatar */}
                            <div className={`w-10 h-10 rounded-xl ${c.avatarColor} flex items-center justify-center font-bold text-sm shrink-0 select-none relative`}>
                                {c.name.charAt(0)}
                                {c.online && (
                                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
                                )}
                            </div>
                            
                            {/* Metadata */}
                            <div className="flex-1 min-w-0 space-y-0.5">
                                <div className="flex justify-between items-center">
                                    <h4 className="text-xs font-black text-slate-800 truncate">{c.name}</h4>
                                    <span className="text-[9px] font-bold text-slate-400">{c.time}</span>
                                </div>
                                <p className="text-[11px] text-slate-500 truncate font-medium">{c.lastMessage}</p>
                            </div>

                            {/* Unread Badge */}
                            {c.unread > 0 && (
                                <span className="absolute right-4 bottom-4 w-4 h-4 rounded-full bg-indigo-600 text-white font-black text-[9px] flex items-center justify-center select-none animate-pulse">
                                    {c.unread}
                                </span>
                            )}
                        </div>
                    ))}
                    {filteredChats.length === 0 && (
                        <div className="p-8 text-center text-xs text-slate-400 font-medium italic">
                            No active conversations found.
                        </div>
                    )}
                </div>
            </div>

            {/* Chat Body */}
            <div className={`flex-1 flex flex-col h-full bg-slate-50/40 relative ${!activeChatId ? 'hidden md:flex items-center justify-center text-center p-8' : 'flex'}`}>
                {activeChat ? (
                    <>
                        {/* Header */}
                        <div className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-3">
                                <button 
                                    onClick={() => setActiveChatId(null)}
                                    className="md:hidden p-1 rounded-lg hover:bg-slate-100 text-slate-500"
                                >
                                    <ArrowLeft size={16} />
                                </button>
                                <div className={`w-10 h-10 rounded-xl ${activeChat.avatarColor} flex items-center justify-center font-bold text-sm shrink-0 select-none relative`}>
                                    {activeChat.name.charAt(0)}
                                    {activeChat.online && (
                                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
                                    )}
                                </div>
                                <div>
                                    <h4 className="text-xs font-black text-slate-800 leading-none mb-1">{activeChat.name}</h4>
                                    <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1">
                                        <Circle size={5} className={activeChat.online ? 'fill-emerald-500 text-emerald-500' : 'fill-slate-300 text-slate-300'} />
                                        {activeChat.online ? 'Online' : 'Offline'}
                                    </span>
                                </div>
                            </div>

                            {/* Contact actions */}
                            <div className="flex items-center gap-2">
                                <button className="p-2 border border-slate-100 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-650 transition-all cursor-pointer">
                                    <Phone size={14} />
                                </button>
                                <button className="p-2 border border-slate-100 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-650 transition-all cursor-pointer">
                                    <Video size={14} />
                                </button>
                                <button className="p-2 border border-slate-100 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-650 transition-all cursor-pointer">
                                    <MoreVertical size={14} />
                                </button>
                            </div>
                        </div>

                        {/* Messages Viewport */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {activeChat.messages.map((msg, idx) => {
                                const isMe = msg.sender === (isAgent ? 'agent' : 'customer');
                                return (
                                    <div 
                                        key={idx} 
                                        className={`flex flex-col gap-1 text-left ${isMe ? 'items-end' : 'items-start'}`}
                                    >
                                        <div className={`max-w-[70%] px-4 py-3 rounded-2xl text-xs font-medium leading-relaxed
                                            ${isMe 
                                                ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-500/10' 
                                                : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'}`}
                                        >
                                            {/* File representation */}
                                            {msg.isFile ? (
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0
                                                        ${isMe ? 'bg-indigo-700 text-white' : 'bg-slate-50 text-slate-500'}`}>
                                                        <FileText size={16} />
                                                    </div>
                                                    <div className="text-left font-sans">
                                                        <p className={`font-black truncate max-w-[150px] ${isMe ? 'text-white' : 'text-slate-800'}`}>{msg.fileName}</p>
                                                        <span className={`text-[9px] ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>Simulated Attachment</span>
                                                    </div>
                                                </div>
                                            ) : (
                                                msg.text
                                            )}
                                        </div>
                                        
                                        <div className="flex items-center gap-1 px-1 text-[8px] font-bold text-slate-400 uppercase select-none">
                                            <span>{msg.time}</span>
                                            {isMe && (
                                                <span>
                                                    {msg.status === 'sent' && <Check size={10} />}
                                                    {msg.status === 'delivered' && <CheckCheck size={10} />}
                                                    {msg.status === 'read' && <CheckCheck size={10} className="text-indigo-500 stroke-[3]" />}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Typing Indicator */}
                            {isTyping && (
                                <div className="flex flex-col gap-1 items-start">
                                    <div className="px-4 py-3 bg-white text-slate-800 border border-slate-100 rounded-2xl rounded-tl-none flex items-center gap-1.5 shadow-sm">
                                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                                    </div>
                                    <span className="text-[8px] font-bold text-slate-400 uppercase select-none px-1">Typing...</span>
                                </div>
                            )}

                            {/* Scroll anchor */}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* File Uploading overlay banner */}
                        {uploadingFile && (
                            <div className="px-6 py-3 bg-white border-t border-slate-100 flex items-center gap-3 animate-fadeIn shrink-0">
                                <Loader2 className="animate-spin text-indigo-500 shrink-0" size={16} />
                                <div className="flex-1 space-y-1">
                                    <p className="text-xs font-bold text-slate-700">Uploading {uploadingFile}...</p>
                                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-indigo-600 transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                                    </div>
                                </div>
                                <span className="text-[10px] font-mono font-bold text-slate-400">{uploadProgress}%</span>
                            </div>
                        )}

                        {/* Chat input box */}
                        <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 shrink-0 relative flex items-center gap-2">
                            {/* Attachment Button */}
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setShowAttachments(!showAttachments)}
                                    className="p-3 border border-slate-100 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-650 transition-all cursor-pointer select-none"
                                >
                                    <Paperclip size={14} />
                                </button>
                                
                                {/* Attachment Popup choices */}
                                {showAttachments && (
                                    <div className="absolute bottom-16 left-0 bg-white rounded-2xl border border-slate-200 shadow-2xl p-2 w-48 text-xs font-semibold text-slate-600 animate-fadeIn z-50">
                                        <div 
                                            onClick={() => handleUploadAttachment('Passport_Scan.pdf', 'pdf')}
                                            className="p-2 flex items-center gap-2 hover:bg-slate-50 rounded-xl cursor-pointer"
                                        >
                                            <FileText size={13} className="text-blue-500" /> Passport Copy PDF
                                        </div>
                                        <div 
                                            onClick={() => handleUploadAttachment('Bank_Statement.pdf', 'pdf')}
                                            className="p-2 flex items-center gap-2 hover:bg-slate-50 rounded-xl cursor-pointer"
                                        >
                                            <FileText size={13} className="text-emerald-500" /> Bank Statement PDF
                                        </div>
                                        <div 
                                            onClick={() => handleUploadAttachment('Passport_Photo.png', 'image')}
                                            className="p-2 flex items-center gap-2 hover:bg-slate-50 rounded-xl cursor-pointer"
                                        >
                                            <Image size={13} className="text-amber-500" /> White-Bg Photo
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Message input */}
                            <input
                                type="text"
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder="Type your message here..."
                                className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 hover:border-slate-350 transition-all font-medium text-slate-800"
                            />

                            {/* Send Button */}
                            <button
                                type="submit"
                                className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer"
                            >
                                <Send size={14} className="stroke-[2.5]" />
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center text-center p-8 space-y-4">
                        <div className="w-16 h-16 rounded-3xl bg-indigo-50 text-indigo-600 flex items-center justify-center select-none shadow-inner border border-indigo-100/50">
                            <Send size={24} className="stroke-[2]" />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-slate-800">Your Communication Hub</h3>
                            <p className="text-xs text-slate-400 max-w-xs mt-1 font-medium leading-relaxed">
                                Select an active {chatPartnerRole} from the conversations list to begin real-time messaging, document exchanges, and consultation alignments.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AgentCustomerChat;
