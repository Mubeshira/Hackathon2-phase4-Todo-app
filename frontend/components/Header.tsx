// import Link from 'next/link';

// interface HeaderProps {
//   isAuthenticated?: boolean;
// }

// export default function Header({ isAuthenticated = false }: HeaderProps) {
//   return (
//     <header className="bg-white shadow-sm border-b border-gray-100">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="flex justify-between h-16">
//           <div className="flex items-center">
//             <Link href="/" className="flex-shrink-0 flex items-center">
//               <span className="text-purple-600 text-xl font-bold tracking-tight">TodoApp</span>
//             </Link>
//             <nav className="ml-6 flex space-x-4">
//               <Link 
//                 href="/" 
//                 className="text-gray-600 px-3 py-2 rounded-md text-sm font-medium hover:text-purple-600 hover:bg-pink-50 transition-colors"
//               >
//                 Home
//               </Link>
//               <Link 
//                 href="/dashboard" 
//                 className="text-gray-600 px-3 py-2 rounded-md text-sm font-medium hover:text-purple-600 hover:bg-pink-50 transition-colors"
//               >
//                 Dashboard
//               </Link>
//             </nav>
//           </div>
          
//           <div className="flex items-center">
//             {isAuthenticated ? (
//               <Link 
//                 href="/logout" 
//                 className="text-pink-600 px-3 py-2 rounded-md text-sm font-medium hover:bg-pink-50"
//               >
//                 Logout
//               </Link>
//             ) : (
//               <div className="flex space-x-4">
//                 <Link 
//                   href="/login" 
//                   className="text-purple-600 px-3 py-2 rounded-md text-sm font-medium hover:bg-pink-50 transition-colors"
//                 >
//                   Log in
//                 </Link>
//                 <Link 
//                   href="/signup" 
//                   className="bg-purple-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-purple-700 shadow-md transition-colors"
//                 >
//                   Sign up
//                 </Link>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </header>
//   );
// }

'use client';

import Link from 'next/link';

interface HeaderProps {
  isAuthenticated: boolean;
  onLogout?: () => void; // Ye line prop ko define karti hai
}

export default function Header({ isAuthenticated, onLogout }: HeaderProps) {
  return (
    <header className="border-b border-slate-800 bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="text-2xl font-black text-white tracking-tighter">
          AI<span className="text-indigo-500">TODO</span>
        </Link>

        <nav className="flex items-center gap-6">
          {isAuthenticated ? (
            <>
              <Link href="/dashboard" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
                Dashboard
              </Link>
              <button
                onClick={onLogout} // Dashboard wala logout yahan chale ga
                className="px-5 py-2.5 bg-slate-800 hover:bg-red-500/10 hover:text-red-400 text-slate-200 rounded-xl text-sm font-bold border border-slate-700 hover:border-red-500/50 transition-all"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-bold text-slate-300 hover:text-white">
                Login
              </Link>
              <Link
                href="/signup"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 transition-all"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}