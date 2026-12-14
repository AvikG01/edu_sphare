import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/context/AuthProvider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  LogOut, 
  User, 
  BookOpen, 
  LayoutDashboard, 
  Settings,
  Menu,
  Home,
  Award,
  Globe,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

interface NavItem {
  title: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string;
  adminOnly?: boolean;
  studentOnly?: boolean;
  guestOnly?: boolean;
}

const navItems: NavItem[] = [
  {
    title: 'Global Campus',
    href: '/',
    icon: Home,
  },
  {
    title: 'Curriculum & Tracks',
    href: '/courses',
    icon: BookOpen,
  },
  {
    title: 'Verify Credentials',
    href: '/verify-certificate',
    icon: Award,
    badge: 'SDG 4',
  },
  {
    title: 'Student Portal',
    href: '/dashboard/student',
    icon: LayoutDashboard,
    studentOnly: true,
  },
  {
    title: 'UNESCO Admin',
    href: '/dashboard/admin',
    icon: LayoutDashboard,
    adminOnly: true,
  },
];

export function MainNav({ className }: React.HTMLAttributes<HTMLElement>) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();
  
  const isGuest = !user;
  const isStudent = user?.role === 'student';
  const isAdmin = user?.role === 'admin';

  return (
    <header className={cn("glass-nav w-full transition-all duration-300", className)}>
      <div className="container mx-auto flex h-16 sm:h-20 items-center justify-between px-4 sm:px-6">
        
        {/* Brand Logo & UNESCO Identification */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-primary to-accent text-white shadow-neon-blue transition-transform duration-300 group-hover:scale-105">
              <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-white animate-pulse-glow" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
              </span>
            </div>
            
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-foreground">
                  Edu<span className="unesco-gradient-text">Sphere</span>
                </span>
                <span className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold tracking-widest uppercase rounded bg-primary/10 text-primary border border-primary/20">
                  UNESCO
                </span>
              </div>
              <span className="text-[10px] sm:text-xs text-muted-foreground tracking-wider uppercase font-medium">
                Global Learning Initiative
              </span>
            </div>
          </Link>
          
          {/* Desktop Navigation Links */}
          {!isMobile && (
            <nav className="hidden lg:flex items-center gap-1 ml-4" aria-label="Main Navigation">
              {navItems.map((item) => {
                if ((item.adminOnly && !isAdmin) || 
                    (item.studentOnly && !isStudent) || 
                    (item.guestOnly && !isGuest)) {
                  return null;
                }
                
                const isActive = pathname === item.href;
                
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    className={cn(
                      "flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                      isActive 
                        ? "bg-primary/15 text-primary border border-primary/30 shadow-sm font-semibold" 
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    {item.icon && <item.icon className={cn("w-4 h-4", isActive ? "text-primary" : "text-muted-foreground")} />}
                    <span>{item.title}</span>
                    {item.badge && (
                      <span className="ml-1 text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-accent/20 text-accent border border-accent/30">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
        
        {/* Right Section: Theme Toggle & User Auth */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle />
          
          {/* Desktop Guest Auth Actions */}
          {!isMobile && isGuest && (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="font-medium text-sm hover:text-primary">
                <Link to="/signin">Sign In</Link>
              </Button>
              <Button asChild size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-neon-blue">
                <Link to="/signup" className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Join Initiative</span>
                </Link>
              </Button>
            </div>
          )}
          
          {/* Authenticated User Menu */}
          {!isGuest && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-full hover:bg-muted/60 border border-border/50">
                  <Avatar className="h-8 w-8 ring-2 ring-primary/40">
                    <AvatarImage src={user?.photoURL || user?.avatarUrl} alt={user?.name || 'User'} />
                    <AvatarFallback className="bg-primary/20 text-primary font-bold">
                      {user?.name?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:inline-block text-xs font-semibold text-foreground max-w-[100px] truncate">
                    {user?.name}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-60 glass-panel mt-2 animate-scale-in" align="end" forceMount>
                <DropdownMenuLabel className="font-normal p-3">
                  <div className="flex flex-col space-y-1.5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold leading-none text-foreground">{user?.name}</p>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider bg-primary/20 text-primary border border-primary/30">
                        {user?.role}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                </DropdownMenuLabel>
                
                <DropdownMenuSeparator className="bg-border/60" />
                
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link to={`/profile/${user?.role}`} className="flex items-center gap-2.5 py-2">
                    <User className="w-4 h-4 text-primary" />
                    <span>Academic Profile</span>
                  </Link>
                </DropdownMenuItem>

                {user?.role === 'student' && (
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/certificates" className="flex items-center gap-2.5 py-2">
                      <Award className="w-4 h-4 text-accent" />
                      <span>Earned Credentials</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link to="/settings" className="flex items-center gap-2.5 py-2">
                    <Settings className="w-4 h-4 text-muted-foreground" />
                    <span>Settings & Preferences</span>
                  </Link>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator className="bg-border/60" />
                
                <DropdownMenuItem onClick={() => logout()} className="flex items-center gap-2.5 py-2 text-destructive focus:text-destructive cursor-pointer">
                  <LogOut className="w-4 h-4" />
                  <span className="font-medium">Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          
          {/* Mobile Hamburger Drawer Menu */}
          {isMobile && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="h-9 w-9 rounded-lg border-border/80">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[280px] glass-panel p-2 mt-2 space-y-1">
                {navItems.map((item) => {
                  if ((item.adminOnly && !isAdmin) || 
                      (item.studentOnly && !isStudent) || 
                      (item.guestOnly && !isGuest)) {
                    return null;
                  }
                  
                  const isActive = pathname === item.href;
                  
                  return (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link
                        to={item.href}
                        className={cn(
                          "flex items-center justify-between w-full p-2.5 rounded-lg text-sm",
                          isActive ? "bg-primary/20 text-primary font-bold" : "text-muted-foreground"
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          {item.icon && <item.icon className="w-4 h-4" />}
                          <span>{item.title}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-accent/20 text-accent">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
                
                {isGuest && (
                  <>
                    <DropdownMenuSeparator className="my-2 bg-border/60" />
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Button asChild variant="outline" size="sm" className="w-full">
                        <Link to="/signin">Sign In</Link>
                      </Button>
                      <Button asChild size="sm" className="w-full bg-primary text-primary-foreground font-semibold">
                        <Link to="/signup">Join Now</Link>
                      </Button>
                    </div>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

        </div>
      </div>
    </header>
  );
}
