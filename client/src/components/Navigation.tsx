import { Link, useLocation } from "wouter";
import { Home, ListCheck, BookHeart, UserRound, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const links = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/habits", label: "Habits", icon: ListCheck },
    { href: "/mood", label: "Journal", icon: BookHeart },
  ];

  if (!user) return null;

  return (
    <>
      {/* Desktop Sidebar */}
      <nav className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-slate-100 p-6 z-50">
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-white font-bold text-lg">Z</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-slate-800">ZenPath</h1>
        </div>

        <div className="space-y-2 flex-1">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
              location === link.href 
                ? "bg-primary/10 text-primary font-medium shadow-sm" 
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            )}>
              <link.icon className={cn(
                "w-5 h-5 transition-transform group-hover:scale-110",
                location === link.href ? "text-primary" : "text-slate-400 group-hover:text-slate-600"
              )} />
              {link.label}
            </Link>
          ))}
        </div>

        <div className="pt-6 border-t border-slate-100">
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-start px-2 hover:bg-slate-50 rounded-xl h-auto py-3">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10 border-2 border-white shadow-sm">
                    {"profileImageUrl" in user && (user as any).profileImageUrl && (
                      <AvatarImage src={(user as any).profileImageUrl} />
                    )}
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {user.username?.[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start text-sm">
                    <span className="font-medium text-slate-700">{user.username}</span>
                    <span className="text-xs text-slate-400">{user.email}</span>
                  </div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl p-2">
              <DropdownMenuItem 
                onClick={() => logout()}
                className="text-destructive focus:text-destructive cursor-pointer rounded-lg p-3"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>

      {/* Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-4 z-50 flex justify-between items-center shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.05)]">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={cn(
            "flex flex-col items-center gap-1 min-w-[64px]",
            location === link.href ? "text-primary" : "text-slate-400"
          )}>
            <div className={cn(
              "p-2 rounded-full transition-all duration-300",
              location === link.href ? "bg-primary/10 -translate-y-2" : "bg-transparent"
            )}>
              <link.icon className="w-6 h-6" />
            </div>
            <span className={cn(
              "text-[10px] font-medium transition-opacity duration-300",
              location === link.href ? "opacity-100" : "opacity-0 absolute"
            )}>
              {link.label}
            </span>
          </Link>
        ))}
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex flex-col items-center gap-1 min-w-[64px] text-slate-400">
                <div className="p-2">
                  <UserRound className="w-6 h-6" />
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="mb-4">
              <DropdownMenuItem onClick={() => logout()} className="text-destructive">
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
      </nav>
    </>
  );
}
