import { useState, useRef, useEffect } from 'react';
import { Info, Settings, MoreHorizontal, Edit, Copy, Trash2, Share } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface TooltipProps {
  content: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

function Tooltip({ content, children, position = 'top' }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const arrowClasses = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-gray-900 border-x-transparent border-b-transparent',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-gray-900 border-x-transparent border-t-transparent',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-gray-900 border-y-transparent border-r-transparent',
    right: 'right-full top-1/2 -translate-y-1/2 border-r-gray-900 border-y-transparent border-l-transparent',
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          className={`absolute z-50 px-2 py-1 text-xs text-white bg-gray-900 rounded whitespace-nowrap ${positionClasses[position]}`}
        >
          {content}
          <div className={`absolute border-4 ${arrowClasses[position]}`} />
        </div>
      )}
    </div>
  );
}

interface PopoverProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'start' | 'center' | 'end';
}

function Popover({ trigger, children, align = 'center' }: PopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const alignClasses = {
    start: 'left-0',
    center: 'left-1/2 -translate-x-1/2',
    end: 'right-0',
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block" ref={popoverRef}>
      <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>
      {isOpen && (
        <div
          className={`absolute z-50 mt-2 min-w-[200px] bg-background border rounded-md shadow-lg ${alignClasses[align]}`}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function TooltipsPopoversExample() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Tooltips & Popovers</CardTitle>
          <CardDescription>Hover tooltips and click-triggered popover menus</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Tooltips Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Tooltips</h3>
            <p className="text-xs text-muted-foreground">
              Hover over elements to see tooltips in different positions
            </p>

            <div className="flex flex-wrap items-center justify-center gap-8 p-8 border rounded-md">
              <Tooltip content="Tooltip on top" position="top">
                <Button variant="outline">Top</Button>
              </Tooltip>

              <Tooltip content="Tooltip on bottom" position="bottom">
                <Button variant="outline">Bottom</Button>
              </Tooltip>

              <Tooltip content="Tooltip on left" position="left">
                <Button variant="outline">Left</Button>
              </Tooltip>

              <Tooltip content="Tooltip on right" position="right">
                <Button variant="outline">Right</Button>
              </Tooltip>
            </div>

            {/* Icon with tooltip example */}
            <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-md">
              <Tooltip content="This field is required">
                <span className="flex items-center gap-2 text-sm">
                  Email Address
                  <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                </span>
              </Tooltip>

              <Tooltip content="Open settings">
                <Button variant="ghost" size="icon">
                  <Settings className="h-4 w-4" />
                </Button>
              </Tooltip>
            </div>
          </div>

          {/* Popovers Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Popovers</h3>
            <p className="text-xs text-muted-foreground">
              Click to open popover menus with actions
            </p>

            <div className="flex flex-wrap items-center gap-4">
              {/* Actions Menu */}
              <Popover
                trigger={
                  <Button variant="outline">
                    <MoreHorizontal className="h-4 w-4 mr-2" />
                    Actions
                  </Button>
                }
                align="start"
              >
                <div className="py-1">
                  <button className="w-full px-4 py-2 text-sm text-left hover:bg-muted flex items-center gap-2">
                    <Edit className="h-4 w-4" /> Edit
                  </button>
                  <button
                    className="w-full px-4 py-2 text-sm text-left hover:bg-muted flex items-center gap-2"
                    onClick={handleCopy}
                  >
                    <Copy className="h-4 w-4" /> {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button className="w-full px-4 py-2 text-sm text-left hover:bg-muted flex items-center gap-2">
                    <Share className="h-4 w-4" /> Share
                  </button>
                  <div className="border-t my-1" />
                  <button className="w-full px-4 py-2 text-sm text-left hover:bg-muted flex items-center gap-2 text-destructive">
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              </Popover>

              {/* User Menu */}
              <Popover
                trigger={
                  <button className="flex items-center gap-2 px-3 py-2 rounded-md border hover:bg-muted">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                      JD
                    </div>
                    <span className="text-sm">John Doe</span>
                  </button>
                }
                align="end"
              >
                <div className="p-4 border-b">
                  <p className="font-medium">John Doe</p>
                  <p className="text-sm text-muted-foreground">john@example.com</p>
                </div>
                <div className="py-1">
                  <button className="w-full px-4 py-2 text-sm text-left hover:bg-muted">
                    Profile
                  </button>
                  <button className="w-full px-4 py-2 text-sm text-left hover:bg-muted">
                    Settings
                  </button>
                  <div className="border-t my-1" />
                  <button className="w-full px-4 py-2 text-sm text-left hover:bg-muted text-destructive">
                    Sign out
                  </button>
                </div>
              </Popover>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Tooltip & Popover</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Simple Tooltip component
function Tooltip({ content, children, position = 'top' }) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div className="absolute z-50 px-2 py-1 text-xs bg-gray-900 text-white rounded">
          {content}
        </div>
      )}
    </div>
  );
}

// Popover with click-outside detection
function Popover({ trigger, children }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>
      {isOpen && <div className="absolute mt-2 ...">{children}</div>}
    </div>
  );
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
