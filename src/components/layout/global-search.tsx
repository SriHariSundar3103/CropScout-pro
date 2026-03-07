
'use client';

import { Search, X, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from '../ui/dialog';
import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { navLinks } from '@/lib/nav-links';
import { Input } from '../ui/input';
import { useDebounce } from '@/hooks/use-debounce';

export function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setIsOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredLinks = useMemo(() => {
    if (!debouncedSearchTerm) {
      return navLinks;
    }
    return navLinks.filter(link =>
      link.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    );
  }, [debouncedSearchTerm]);

  const handleSelect = (href: string) => {
    router.push(href);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Search />
          <span className="sr-only">Search</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Global Search</DialogTitle>
        </DialogHeader>
        <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
                placeholder="Search for a page..."
                className="w-full pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
            {filteredLinks.length > 0 ? (
                filteredLinks.map(link => (
                    <div 
                        key={link.href}
                        onClick={() => handleSelect(link.href)}
                        className="flex items-center gap-3 p-2 rounded-md cursor-pointer hover:bg-muted"
                    >
                        <link.icon className="h-5 w-5 text-muted-foreground"/>
                        <span className="font-medium">{link.name}</span>
                    </div>
                ))
            ) : debouncedSearchTerm ? (
                 <div className="flex items-center gap-3 p-3 text-destructive rounded-md bg-destructive/10">
                    <AlertCircle className="h-5 w-5"/>
                    <span className="font-medium">No pages found for &quot;{debouncedSearchTerm}&quot;</span>
                </div>
            ) : null}
        </div>
        <DialogClose asChild>
          <Button variant="ghost" size="icon" className="absolute top-4 right-4">
            <X/>
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

    