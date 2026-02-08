


// 'use client';

// import React, { useState, useEffect, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';

// interface Message {
//   id: number;
//   role: 'user' | 'assistant';
//   content: string;
//   timestamp: string;
// }

// interface ChatProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onRefreshTodos?: () => void;
// }

// const ChatWindow: React.FC<ChatProps> = ({ isOpen, onClose, onRefreshTodos }) => {
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [inputValue, setInputValue] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const [conversationId, setConversationId] = useState<string | null>(null); 
//   const messagesEndRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (isOpen && messages.length === 0) {
//       setMessages([
//         {
//           id: 1,
//           role: 'assistant',
//           content: "Hello! I'm your AI assistant. How can I help you with your todos today?",
//           timestamp: new Date().toISOString()
//         }
//       ]);
//     }
//   }, [isOpen]);

//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [messages]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!inputValue.trim() || isLoading) return;

//     const userMessageText = inputValue;
//     const userMsgObj: Message = {
//       id: Date.now(),
//       role: 'user',
//       content: userMessageText,
//       timestamp: new Date().toISOString()
//     };

//     setMessages(prev => [...prev, userMsgObj]);
//     setInputValue('');
//     setIsLoading(true);

//     try {
//       const token = localStorage.getItem('token');
//       if (!token) throw new Error('Please login again.');

//       // --- FIXED LOGIC START ---
//       // Hum sirf tab conversation_id bhejenge jab wo waqai maujood ho
//       const payload: any = { message: userMessageText };
//       if (conversationId) {
//         payload.conversation_id = conversationId;
//       }

//       const response = await fetch("https:// ://mubeshira-ai-todo-backend.hf.space/api/chat", {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`
//         },
//         body: JSON.stringify(payload) 
//       });
//       // --- FIXED LOGIC END ---

//       if (!response.ok) {
//         const errorData = await response.json().catch(() => ({}));
//         throw new Error(errorData.detail || `Server error: ${response.status}`);
//       }

//       const result = await response.json();

//       if (result.success) {
//         if (!conversationId && result.data.conversation_id) {
//           setConversationId(result.data.conversation_id);
//         }

//         const aiMessage: Message = {
//           id: Date.now() + 1,
//           role: 'assistant',
//           content: result.data.response,
//           timestamp: result.data.timestamp
//         };

//         setMessages(prev => [...prev, aiMessage]);

//         // Refresh todos if AI says it did something
//         const lowerRes = result.data.response.toLowerCase();
//         if (['added', 'deleted', 'updated', 'marked', 'created'].some(word => lowerRes.includes(word))) {
//           onRefreshTodos?.();
//         }
//       }
//     } catch (error: any) {
//       console.error('Chat Error:', error);
//       setMessages(prev => [...prev, {
//         id: Date.now(),
//         role: 'assistant',
//         content: `Sorry, I hit a snag: ${error.message}`,
//         timestamp: new Date().toISOString()
//       }]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const formatTime = (timestamp: string) => {
//     try {
//       return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
//     } catch {
//       return "";
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
//     >
//       <motion.div
//         initial={{ scale: 0.9, opacity: 0 }}
//         animate={{ scale: 1, opacity: 1 }}
//         exit={{ scale: 0.9, opacity: 0 }}
//         className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col border border-gray-700 overflow-hidden"
//       >
//         {/* Header */}
//         <div className="flex justify-between items-center p-4 bg-gray-800 border-b border-gray-700">
//           <div className="flex items-center gap-2">
//             <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
//             <h2 className="text-xl font-bold text-white">AI Assistant</h2>
//           </div>
//           <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
//             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//             </svg>
//           </button>
//         </div>

//         {/* Messages */}
//         <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900 scrollbar-thin scrollbar-thumb-gray-700">
//           <AnimatePresence>
//             {messages.map((message) => (
//               <motion.div
//                 key={message.id}
//                 initial={{ opacity: 0, y: 10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
//               >
//                 <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-md ${
//                   message.role === 'user' 
//                     ? 'bg-blue-600 text-white rounded-br-none' 
//                     : 'bg-gray-800 text-gray-100 rounded-bl-none border border-gray-700'
//                 }`}>
//                   <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
//                   <p className="text-[10px] mt-2 opacity-50 text-right">{formatTime(message.timestamp)}</p>
//                 </div>
//               </motion.div>
//             ))}
//           </AnimatePresence>
//           {isLoading && (
//             <div className="flex justify-start">
//               <div className="bg-gray-800 border border-gray-700 text-gray-400 rounded-2xl px-4 py-2 flex gap-2 items-center">
//                 <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
//                 <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
//                 <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
//               </div>
//             </div>
//           )}
//           <div ref={messagesEndRef} />
//         </div>

//         {/* Input */}
//         <form onSubmit={handleSubmit} className="p-4 bg-gray-800 border-t border-gray-700 flex gap-2">
//           <input
//             type="text"
//             value={inputValue}
//             onChange={(e) => setInputValue(e.target.value)}
//             placeholder="Type your message..."
//             className="flex-1 bg-gray-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
//             disabled={isLoading}
//           />
//           <button 
//             type="submit" 
//             disabled={!inputValue.trim() || isLoading} 
//             className="bg-blue-600 hover:bg-blue-500 p-3 rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
//           >
//             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
//               <path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" />
//             </svg>
//           </button>
//         </form>
//       </motion.div>
//     </motion.div>
//   );
// };

// export default ChatWindow;


// 'use client';

// import React, { useState, useEffect, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';

// interface Message {
//   id: number;
//   role: 'user' | 'assistant';
//   content: string;
//   timestamp: string;
// }

// interface ChatProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onRefreshTodos?: () => void;
// }

// const ChatWindow: React.FC<ChatProps> = ({ isOpen, onClose, onRefreshTodos }) => {
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [inputValue, setInputValue] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const [conversationId, setConversationId] = useState<string | null>(null); 
//   const messagesEndRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (isOpen && messages.length === 0) {
//       setMessages([
//         {
//           id: 1,
//           role: 'assistant',
//           content: "Hello! I'm your AI assistant. How can I help you with your todos today?",
//           timestamp: new Date().toISOString()
//         }
//       ]);
//     }
//   }, [isOpen, messages.length]);

//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [messages]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!inputValue.trim() || isLoading) return;

//     const userMessageText = inputValue;
//     const userMsgObj: Message = {
//       id: Date.now(),
//       role: 'user',
//       content: userMessageText,
//       timestamp: new Date().toISOString()
//     };

//     setMessages(prev => [...prev, userMsgObj]);
//     setInputValue('');
//     setIsLoading(true);

//     try {
//       const token = localStorage.getItem('token');
//       if (!token) throw new Error('Please login again.');

//       const payload: any = { message: userMessageText };
//       if (conversationId) {
//         payload.conversation_id = conversationId;
//       }

//       const response = await fetch("https:// ://mubeshira-ai-todo-backend.hf.space/api/chat", {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`
//         },
//         body: JSON.stringify(payload) 
//       });

//       if (!response.ok) {
//         const errorData = await response.json().catch(() => ({}));
//         throw new Error(errorData.detail || `Server error: ${response.status}`);
//       }

//       const result = await response.json();

//       if (result.success) {
//         if (!conversationId && result.data.conversation_id) {
//           setConversationId(result.data.conversation_id);
//         }

//         const aiMessage: Message = {
//           id: Date.now() + 1,
//           role: 'assistant',
//           content: result.data.response,
//           timestamp: result.data.timestamp || new Date().toISOString()
//         };

//         setMessages(prev => [...prev, aiMessage]);

//         // --- AUTO REFRESH LOGIC ---
//         // Jab AI response mein ye words honge, tab onRefreshTodos trigger hoga
//         const lowerRes = result.data.response.toLowerCase();
//         const actionKeywords = ['added', 'deleted', 'updated', 'marked', 'renamed', 'okay', 'done'];
        
//         if (actionKeywords.some(word => lowerRes.includes(word))) {
//           console.log("AI Action detected, refreshing dashboard...");
//           if (onRefreshTodos) {
//             onRefreshTodos(); 
//           }
//         }
//       }
//     } catch (error: any) {
//       console.error('Chat Error:', error);
//       setMessages(prev => [...prev, {
//         id: Date.now(),
//         role: 'assistant',
//         content: `Sorry, I hit a snag: ${error.message}`,
//         timestamp: new Date().toISOString()
//       }]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const formatTime = (timestamp: string) => {
//     try {
//       return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
//     } catch {
//       return "";
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
//     >
//       <motion.div
//         initial={{ scale: 0.9, opacity: 0 }}
//         animate={{ scale: 1, opacity: 1 }}
//         exit={{ scale: 0.9, opacity: 0 }}
//         className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col border border-gray-700 overflow-hidden"
//       >
//         {/* Header */}
//         <div className="flex justify-between items-center p-4 bg-gray-800 border-b border-gray-700">
//           <div className="flex items-center gap-2">
//             <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
//             <h2 className="text-xl font-bold text-white">AI Assistant</h2>
//           </div>
//           <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
//             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//             </svg>
//           </button>
//         </div>

//         {/* Messages Container */}
//         <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900 scrollbar-thin scrollbar-thumb-gray-700">
//           <AnimatePresence>
//             {messages.map((message) => (
//               <motion.div
//                 key={message.id}
//                 initial={{ opacity: 0, y: 10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
//               >
//                 <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-md ${
//                   message.role === 'user' 
//                     ? 'bg-blue-600 text-white rounded-br-none' 
//                     : 'bg-gray-800 text-gray-100 rounded-bl-none border border-gray-700'
//                 }`}>
//                   <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
//                   <p className="text-[10px] mt-2 opacity-50 text-right">{formatTime(message.timestamp)}</p>
//                 </div>
//               </motion.div>
//             ))}
//           </AnimatePresence>
//           {isLoading && (
//             <div className="flex justify-start">
//               <div className="bg-gray-800 border border-gray-700 text-gray-400 rounded-2xl px-4 py-2 flex gap-2 items-center">
//                 <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
//                 <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
//                 <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
//               </div>
//             </div>
//           )}
//           <div ref={messagesEndRef} />
//         </div>

//         {/* Input Form */}
//         <form onSubmit={handleSubmit} className="p-4 bg-gray-800 border-t border-gray-700 flex gap-2">
//           <input
//             type="text"
//             value={inputValue}
//             onChange={(e) => setInputValue(e.target.value)}
//             placeholder="E.g. Rename 'Work' to 'Office'..."
//             className="flex-1 bg-gray-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
//             disabled={isLoading}
//           />
//           <button 
//             type="submit" 
//             disabled={!inputValue.trim() || isLoading} 
//             className="bg-blue-600 hover:bg-blue-500 p-3 rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
//           >
//             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
//               <path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" />
//             </svg>
//           </button>
//         </form>
//       </motion.div>
//     </motion.div>
//   );
// };

// export default ChatWindow;



// 'use client';

// import React, { useState, useEffect, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';

// interface Message {
//   id: number;
//   role: 'user' | 'assistant';
//   content: string;
//   timestamp: string;
// }

// interface ChatProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onRefreshTodos?: () => void;
//   // --- Naye interfaces ---
//   todos: any[];
//   onDeleteTask: (id: string) => Promise<void>;
//   onUpdateTask: (id: string, data: any) => Promise<void>;
//   onAddTask: (title: string) => Promise<void>;
// }

// const ChatWindow: React.FC<ChatProps> = ({ 
//   isOpen, 
//   onClose, 
//   onRefreshTodos, 
//   todos, 
//   onDeleteTask, 
//   onUpdateTask, 
//   onAddTask 
// }) => {
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [inputValue, setInputValue] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const [conversationId, setConversationId] = useState<string | null>(null); 
//   const messagesEndRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (isOpen && messages.length === 0) {
//       setMessages([
//         {
//           id: 1,
//           role: 'assistant',
//           content: "Hello! I'm your AI assistant. How can I help you with your todos today?",
//           timestamp: new Date().toISOString()
//         }
//       ]);
//     }
//   }, [isOpen, messages.length]);

//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [messages]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!inputValue.trim() || isLoading) return;

//     const userMessageText = inputValue;
//     const userMsgObj: Message = {
//       id: Date.now(),
//       role: 'user',
//       content: userMessageText,
//       timestamp: new Date().toISOString()
//     };

//     setMessages(prev => [...prev, userMsgObj]);
//     setInputValue('');
//     setIsLoading(true);

//     try {
//       const token = localStorage.getItem('token');
//       if (!token) throw new Error('Please login again.');

//       const payload: any = { message: userMessageText };
//       if (conversationId) {
//         payload.conversation_id = conversationId;
//       }

//       const response = await fetch("https:// ://mubeshira-ai-todo-backend.hf.space/api/chat", {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`
//         },
//         body: JSON.stringify(payload) 
//       });

//       if (!response.ok) {
//         const errorData = await response.json().catch(() => ({}));
//         throw new Error(errorData.detail || `Server error: ${response.status}`);
//       }

//       const result = await response.json();

//       if (result.success) {
//         if (!conversationId && result.data.conversation_id) {
//           setConversationId(result.data.conversation_id);
//         }

//         const aiResContent = result.data.response;

//         const aiMessage: Message = {
//           id: Date.now() + 1,
//           role: 'assistant',
//           content: aiResContent,
//           timestamp: result.data.timestamp || new Date().toISOString()
//         };

//         setMessages(prev => [...prev, aiMessage]);

//         // --- SMART AI ACTION PARSER ---
        
//         // 1. ADD TASK
//         if (aiResContent.includes("ACTION_ADD_TASK:")) {
//           const title = aiResContent.split("ACTION_ADD_TASK:")[1].trim();
//           await onAddTask(title);
//         } 
        
//         // 2. DELETE TASK
//         else if (aiResContent.includes("ACTION_DELETE_TASK:")) {
//           const titleToDelete = aiResContent.split("ACTION_DELETE_TASK:")[1].trim();
//           const task = todos.find(t => t.title.toLowerCase() === titleToDelete.toLowerCase());
//           if (task) {
//             await onDeleteTask(task.id);
//           }
//         }

//         // 3. UPDATE TASK (Expected format: ACTION_UPDATE_TASK: old | new)
//         else if (aiResContent.includes("ACTION_UPDATE_TASK:")) {
//           const updateData = aiResContent.split("ACTION_UPDATE_TASK:")[1].trim();
//           const [oldTitle, newTitle] = updateData.split("|").map((s: string) => s.trim());
//           const task = todos.find(t => t.title.toLowerCase() === oldTitle.toLowerCase());
//           if (task && newTitle) {
//             await onUpdateTask(task.id, { title: newTitle });
//           }
//         }

//         // Dashboard refresh
//         if (onRefreshTodos) {
//           onRefreshTodos(); 
//         }
//       }
//     } catch (error: any) {
//       console.error('Chat Error:', error);
//       setMessages(prev => [...prev, {
//         id: Date.now(),
//         role: 'assistant',
//         content: `Sorry, I hit a snag: ${error.message}`,
//         timestamp: new Date().toISOString()
//       }]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // ... (baaqi formatTime aur JSX wese hi rahega)
//   const formatTime = (timestamp: string) => {
//     try {
//       return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
//     } catch {
//       return "";
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
//     >
//       <motion.div
//         initial={{ scale: 0.9, opacity: 0 }}
//         animate={{ scale: 1, opacity: 1 }}
//         exit={{ scale: 0.9, opacity: 0 }}
//         className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col border border-gray-700 overflow-hidden"
//       >
//         {/* Header */}
//         <div className="flex justify-between items-center p-4 bg-gray-800 border-b border-gray-700">
//           <div className="flex items-center gap-2">
//             <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
//             <h2 className="text-xl font-bold text-white">AI Assistant</h2>
//           </div>
//           <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
//             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//             </svg>
//           </button>
//         </div>

//         {/* Messages Container */}
//         <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900 scrollbar-thin scrollbar-thumb-gray-700">
//           <AnimatePresence>
//             {messages.map((message) => (
//               <motion.div
//                 key={message.id}
//                 initial={{ opacity: 0, y: 10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
//               >
//                 <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-md ${
//                   message.role === 'user' 
//                     ? 'bg-blue-600 text-white rounded-br-none' 
//                     : 'bg-gray-800 text-gray-100 rounded-bl-none border border-gray-700'
//                 }`}>
//                   <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
//                   <p className="text-[10px] mt-2 opacity-50 text-right">{formatTime(message.timestamp)}</p>
//                 </div>
//               </motion.div>
//             ))}
//           </AnimatePresence>
//           {isLoading && (
//             <div className="flex justify-start">
//               <div className="bg-gray-800 border border-gray-700 text-gray-400 rounded-2xl px-4 py-2 flex gap-2 items-center">
//                 <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
//                 <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
//                 <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
//               </div>
//             </div>
//           )}
//           <div ref={messagesEndRef} />
//         </div>

//         {/* Input Form */}
//         <form onSubmit={handleSubmit} className="p-4 bg-gray-800 border-t border-gray-700 flex gap-2">
//           <input
//             type="text"
//             value={inputValue}
//             onChange={(e) => setInputValue(e.target.value)}
//             placeholder="E.g. Delete baking or Update baking | cooking..."
//             className="flex-1 bg-gray-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
//             disabled={isLoading}
//           />
//           <button 
//             type="submit" 
//             disabled={!inputValue.trim() || isLoading} 
//             className="bg-blue-600 hover:bg-blue-500 p-3 rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
//           >
//             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
//               <path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" />
//             </svg>
//           </button>
//         </form>
//       </motion.div>
//     </motion.div>
//   );
// };

// export default ChatWindow;



'use client';
import React, { useState, useEffect, useRef } from 'react';

interface ChatProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshTodos: () => void;
  todos: any[];
}

const ChatWindow: React.FC<ChatProps> = ({ isOpen, onClose, onRefreshTodos, todos }) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMsg = inputValue;
    setInputValue(''); 
    setIsLoading(true);
    
    // User message screen par dikhayein
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);

    try {
      const token = localStorage.getItem('token');
      
      // Port 8001 is used for Kubernetes port-forwarding to backend
      const res = await fetch("https://mubeshira-ai-todo-backend.hf.space/api/chat", {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ message: userMsg })
      });
      
      const result = await res.json();
      console.log("AI Action Log:", result);

      if (result.success) {
        // AI ka jawab dikhayein
        setMessages(prev => [...prev, { role: 'assistant', content: result.data.response }]);
        
        // --- IMPROVED REFRESH LOGIC ---
        // Agar backend 'refresh: true' kahe, ya message mein 'delete/add' ho
        const msgLower = userMsg.toLowerCase();
        const shouldRefresh = result.data.refresh === true || 
                             msgLower.includes('delete') || 
                             msgLower.includes('add') || 
                             msgLower.includes('remove') ||
                             msgLower.includes('create');

        if (shouldRefresh) {
          console.log("🚀 Action detected. Syncing with Database...");
          
          // 1 second wait taake backend DB write complete kar le
          setTimeout(() => {
            console.log("🔄 Triggering Dashboard Refresh...");
            onRefreshTodos(); 
          }, 1000);
        }
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: "Mafi chahta hoon, kuch masla hua hai." }]);
      }
    } catch (err) {
      console.error("Chat Error:", err);
      setMessages(prev => [...prev, { role: 'assistant', content: "Server se connect nahi ho pa raha. Make sure port-forwarding is running on 8001." }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-slate-900 w-full max-w-lg h-[75vh] rounded-[2rem] border border-slate-800 flex flex-col shadow-2xl overflow-hidden transform transition-all">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.8)]"></div>
            <h3 className="text-white font-bold tracking-tight">AI Assistant</h3>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white transition-colors bg-slate-800 p-2 rounded-full"
          >
            ✕
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-950/20">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center space-y-2 opacity-60">
              <p className="text-2xl">✨</p>
              <p className="text-sm">Main aapke tasks manage kar sakta hoon.<br/>Try: "Delete the run task"</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`p-4 rounded-2xl max-w-[85%] text-sm shadow-lg ${
                m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700/50'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing Loader */}
        {isLoading && (
          <div className="px-5 py-2 text-xs text-indigo-400 animate-pulse">
            AI soch raha hai...
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="p-5 bg-slate-900 border-t border-slate-800">
          <div className="flex gap-3 bg-slate-950 p-2 rounded-2xl border border-slate-800 focus-within:ring-2 focus-within:ring-indigo-500/30 transition-all">
            <input 
              className="flex-1 bg-transparent p-2 text-white outline-none placeholder:text-slate-600 text-sm" 
              value={inputValue} 
              onChange={e => setInputValue(e.target.value)} 
              placeholder="Type your command..."
              disabled={isLoading}
            />
            <button 
              type="submit" 
              disabled={isLoading || !inputValue.trim()}
              className="bg-indigo-600 px-5 py-2 rounded-xl text-white font-bold text-sm hover:bg-indigo-500 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all"
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;