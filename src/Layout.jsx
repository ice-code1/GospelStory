import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';

// import { base44 } from '@/api/base44Client';
import { createPageUrl } from './utils';
import { 
  BookOpen, 
  Home, 
  Search, 
  User, 
  PenTool, 
  LogOut,
  Menu,
  X,
  Coins,
  Shield,
  BookMarked,
  Library
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function Layout({ children, currentPageName }) {
  const { user, loading, signInWithGoogle, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

 

  const handleLogout = async () => {
  await signOut();
  navigate('/');
};


  const isReader = currentPageName === 'ChapterReader';
  const isAuthorSection = currentPageName?.startsWith('Author');
  const isAdminSection = currentPageName?.startsWith('Admin');

  // Minimal reader layout
  if (isReader) {
    return <>{children}</>;
  }

  const navItems = [
    { label: 'Discover', href: createPageUrl('Home'), icon: Home },
    { label: 'Library', href: createPageUrl('Library'), icon: Library },
    { label: 'Browse', href: createPageUrl('Browse'), icon: Search },
  ];

  const authorNavItems = [
    { label: 'Dashboard', href: createPageUrl('AuthorDashboard'), icon: PenTool },
    { label: 'My Books', href: createPageUrl('AuthorBooks'), icon: BookMarked },
  ];

  return (
    <div className="min-h-screen bg-stone-50">
      <style>{`
        :root {
          --color-primary: #78716c;
          --color-primary-dark: #57534e;
          --color-accent: #d6d3d1;
          --color-warm: #faf7f5;
          --color-text: #292524;
          --color-text-muted: #78716c;
        }
      `}</style>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to={createPageUrl('Home')} className="flex items-center gap-2">
              <BookOpen className="w-7 h-7 text-stone-700" />
              <span className="text-xl font-serif font-medium text-stone-800">FaithReads</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  className="px-4 py-2 text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Right Section */}
            <div className="flex items-center gap-3">
              {!loading && (
                <>
                  {user ? (
                    <>
                      {/* Coins Button */}
                      <Link to={createPageUrl('Wallet')}>
                        <Button variant="ghost" size="sm" className="hidden sm:flex items-center gap-2 text-amber-700">
                          <Coins className="w-4 h-4" />
                          <span className="font-medium">Coins</span>
                        </Button>
                      </Link>

                      {/* User Menu */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center">
                              <User className="w-4 h-4 text-stone-600" />
                            </div>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                          <div className="px-3 py-2 border-b">
                            <p className="text-sm font-medium text-stone-900">{user.full_name || 'Reader'}</p>
                            <p className="text-xs text-stone-500">{user.email}</p>
                          </div>
                          <DropdownMenuItem asChild>
                            <Link to={createPageUrl('Library')} className="flex items-center gap-2">
                              <Library className="w-4 h-4" />
                              My Library
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to={createPageUrl('Wallet')} className="flex items-center gap-2">
                              <Coins className="w-4 h-4" />
                              Wallet & Coins
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {user.is_author && (
                            <>
                              <DropdownMenuItem asChild>
                                <Link to={createPageUrl('AuthorDashboard')} className="flex items-center gap-2">
                                  <PenTool className="w-4 h-4" />
                                  Author Dashboard
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                            </>
                          )}
                          {!user.is_author && (
                            <>
                              <DropdownMenuItem asChild>
                                <Link to={createPageUrl('BecomeAuthor')} className="flex items-center gap-2">
                                  <PenTool className="w-4 h-4" />
                                  Become an Author
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                            </>
                          )}
                          {user.role === 'admin' && (
                            <>
                              <DropdownMenuItem asChild>
                                <Link to={createPageUrl('AdminDashboard')} className="flex items-center gap-2">
                                  <Shield className="w-4 h-4" />
                                  Admin Panel
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                            </>
                          )}
                          <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                            <LogOut className="w-4 h-4 mr-2" />
                            Sign Out
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </>
                  ) : (
                    <Button
                    onClick={signInWithGoogle}
                    disabled={loading}
                    variant="default"
                    size="sm"
                    className="bg-stone-800 hover:bg-stone-900"
                  >
                    {loading ? 'Signing in…' : 'Sign In'}
                  </Button>

                  )}
                </>
              )}

              {/* Mobile Menu */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild className="md:hidden">
                  <Button variant="ghost" size="icon">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80">
                  <nav className="flex flex-col gap-2 mt-8">
                    {navItems.map((item) => (
                      <Link
                        key={item.label}
                        to={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
                      >
                        <item.icon className="w-5 h-5" />
                        {item.label}
                      </Link>
                    ))}
                    {user?.is_author && (
                      <>
                        <div className="border-t my-2" />
                        {authorNavItems.map((item) => (
                          <Link
                            key={item.label}
                            to={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-3 text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
                          >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                          </Link>
                        ))}
                      </>
                    )}
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-4rem)]">
        {children}
      </main>

      {/* Footer */}
      {!isAuthorSection && !isAdminSection && (
        <footer className="bg-white border-t border-stone-200 py-12 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <h4 className="font-serif font-medium text-stone-800 mb-4">Discover</h4>
                <ul className="space-y-2 text-sm text-stone-600">
                  <li><Link to={createPageUrl('Browse')} className="hover:text-stone-900">Browse Books</Link></li>
                  <li><Link to={createPageUrl('Home')} className="hover:text-stone-900">Featured</Link></li>
                  <li><Link to={createPageUrl('Browse') + '?category=fiction'} className="hover:text-stone-900">Fiction</Link></li>
                  <li><Link to={createPageUrl('Browse') + '?category=devotional'} className="hover:text-stone-900">Devotional</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-serif font-medium text-stone-800 mb-4">Authors</h4>
                <ul className="space-y-2 text-sm text-stone-600">
                  <li><Link to={createPageUrl('BecomeAuthor')} className="hover:text-stone-900">Become an Author</Link></li>
                  <li><Link to={createPageUrl('AuthorGuidelines')} className="hover:text-stone-900">Guidelines</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-serif font-medium text-stone-800 mb-4">Support</h4>
                <ul className="space-y-2 text-sm text-stone-600">
                  <li><Link to={createPageUrl('Help')} className="hover:text-stone-900">Help Center</Link></li>
                  <li><Link to={createPageUrl('Contact')} className="hover:text-stone-900">Contact Us</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-serif font-medium text-stone-800 mb-4">Legal</h4>
                <ul className="space-y-2 text-sm text-stone-600">
                  <li><Link to={createPageUrl('Terms')} className="hover:text-stone-900">Terms of Service</Link></li>
                  <li><Link to={createPageUrl('Privacy')} className="hover:text-stone-900">Privacy Policy</Link></li>
                  <li><Link to={createPageUrl('Copyright')} className="hover:text-stone-900">Copyright & DMCA</Link></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-stone-200 mt-8 pt-8 text-center text-sm text-stone-500">
              <p>© 2024 FaithReads. Nourishing souls through stories.</p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}