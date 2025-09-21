import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { AlertTriangle, FileText, Home, Shield, Heart, Settings } from 'lucide-react';
import { UserMenu } from './UserMenu';
import { useAuth } from '@/contexts/AuthContext';
import { useSiteInfo } from '@/hooks/useSiteConfig';
import { SEOHead } from '@/components/SEOHead';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const { user } = useAuth();
  const { siteInfo } = useSiteInfo();

  const isAdmin = user?.email?.includes('admin') || 
                 user?.email?.endsWith('@faithwatch.org') ||
                 user?.user_metadata?.role === 'admin';

  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Public Dashboard', href: '/public', icon: FileText },
    { name: 'Submit Report', href: '/submit', icon: AlertTriangle },
    { name: 'Our Standards', href: '/standards', icon: Shield },
    { name: 'Donate', href: '/donate', icon: Heart, highlight: true },
  ];

  // Add admin navigation items if user is admin
  if (isAdmin) {
    navigation.splice(2, 0, 
      { name: 'Admin Dashboard', href: '/dashboard', icon: Shield },
      { name: 'Content Scanner', href: '/admin', icon: Shield },
      { name: 'Configuration', href: '/config', icon: Settings }
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEOHead />
      <header className="border-b bg-card shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between items-center">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <Shield className="h-8 w-8 text-primary" />
                <span className="text-xl font-bold text-foreground">
                  {siteInfo?.name || 'FaithWatch'}
                </span>
              </Link>
            </div>
            
            <div className="flex items-center space-x-4">
              <nav className="hidden md:flex space-x-8">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href;
                  const isHighlight = item.highlight;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`flex items-center space-x-1 px-3 py-2 text-sm font-medium transition-colors rounded-md ${
                        isActive
                          ? 'text-primary border-b-2 border-primary'
                          : isHighlight
                          ? 'text-white bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 shadow-md'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
              <UserMenu />
            </div>

            <Button asChild className="md:hidden">
              <Link to="/submit">Report Content</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t bg-card">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">
                © 2024 FaithWatch. Fighting Islamophobia together.
              </span>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex space-x-4">
                <Link to="/privacy" className="text-sm text-muted-foreground hover:text-foreground">
                  Privacy Policy
                </Link>
                <Link to="/terms" className="text-sm text-muted-foreground hover:text-foreground">
                  Terms of Service
                </Link>
              </div>
              {!user && (
                <div className="flex items-center space-x-2 pl-4 border-l border-gray-200">
                  <span className="text-xs text-muted-foreground">Admin:</span>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/login">Sign In</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}