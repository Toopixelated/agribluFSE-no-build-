// EXTERNAL IMPORTS - These are now loaded via UMD script tags in index.html
const { useState, useEffect, createContext, useContext, useRef, useCallback, FormEvent, MouseEvent } = React;
const ReactDOM = window.ReactDOM;
const { GoogleGenAI } = window.GoogleGenAIModule || {};
const { motion, AnimatePresence } = window.framerMotion;

// BUNDLED APPLICATION CODE
// All internal 'import' and 'export' statements have been removed.

// ===== From types.ts =====
interface TechnologyStep {
  icon: string; 
  title: string;
  description: string;
}

interface Benefit {
  icon: string;
  title: string;
  description: string;
  progress?: {
    value: number;
    label: string;
    colorClass: string;
  };
  graph?: boolean;
}

interface NavLink {
    name: string;
    href: string;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
}

// ===== From contexts/ThemeContext.tsx =====
type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const getInitialTheme = (): Theme => {
    if (typeof window === 'undefined') return 'dark';
    const storedTheme = localStorage.getItem('theme') as Theme | null;
    if (storedTheme) return storedTheme;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
    }
    return 'dark';
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    const root = window.document.documentElement;
    localStorage.setItem('theme', theme);

    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// ===== From contexts/SectionContext.tsx =====
interface SectionContextType {
  visibleSection: string;
  setVisibleSection: (sectionId: string) => void;
}

const SectionContext = createContext<SectionContextType | undefined>(undefined);

const SectionProvider = ({ children }: { children: React.ReactNode }) => {
  const [visibleSection, setVisibleSection] = useState<string>('home');

  const value = { visibleSection, setVisibleSection };

  return (
    <SectionContext.Provider value={value}>
      {children}
    </SectionContext.Provider>
  );
};

const useSection = (): SectionContextType => {
  const context = useContext(SectionContext);
  if (context === undefined) {
    throw new Error('useSection must be used within a SectionProvider');
  }
  return context;
};

// ===== From hooks/useIntersectionObserver.ts =====
interface IntersectionObserverOptions {
  threshold?: number | number[];
  root?: Element | null;
  rootMargin?: string;
  triggerOnce?: boolean;
}

const useIntersectionObserver = (
  options: IntersectionObserverOptions
): [React.RefObject<HTMLElement>, boolean] => {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (options.triggerOnce && elementRef.current) {
            observer.unobserve(elementRef.current);
          }
        } else {
            if(!options.triggerOnce) {
                setIsVisible(false);
            }
        }
      },
      {
        threshold: options.threshold ?? 0.1,
        root: options.root,
        rootMargin: options.rootMargin,
      }
    );

    const currentElement = elementRef.current;
    if (currentElement) {
      observer.observe(currentElement);
    }

    return () => {
      if (currentElement) {
        observer.unobserve(currentElement);
      }
    };
  }, [options.triggerOnce, options.threshold, options.root, options.rootMargin]);

  return [elementRef, isVisible];
};

// ===== From constants.tsx =====
const NAV_LINKS: NavLink[] = [
  { name: 'The Why', href: '#why' },
  { name: 'The How', href: '#technology' },
  { name: 'Benefits', href: '#benefits' },
  { name: 'Contact', href: '#contact' },
];

const TECHNOLOGY_STEPS: TechnologyStep[] = [
  {
    icon: 'fas fa-tint',
    title: 'Mist Delivery',
    description: 'Precision nutrient mist is delivered directly to plant roots at timed intervals.'
  },
  {
    icon: 'fas fa-seedling',
    title: 'Root Growth',
    description: 'Plants develop robust root systems in the oxygen-rich environment.'
  },
  {
    icon: 'fas fa-chart-line',
    title: 'Data Monitoring',
    description: 'Advanced sensors track growth metrics and optimize conditions in real-time.'
  }
];

const BENEFITS_DATA: Benefit[] = [
  {
    icon: 'fas fa-water',
    title: '95% Less Water',
    description: "Our closed-loop system recycles water, drastically reducing your environmental footprint.",
    progress: {
      value: 95,
      label: 'Water Efficiency',
      colorClass: 'bg-agri-green'
    }
  },
  {
    icon: 'fas fa-bolt',
    title: '3x Faster Growth',
    description: 'Optimized nutrient delivery accelerates plant growth, enabling more harvest cycles per year.',
     progress: {
      value: 75,
      label: 'Growth Rate',
      colorClass: 'bg-agri-blue'
    }
  },
  {
    icon: 'fas fa-microchip',
    title: 'Smart Control',
    description: 'Monitor and manage every aspect of your grow environment from anywhere with our proprietary software.',
    graph: true
  }
];

// ===== From services/geminiService.ts =====
const API_KEY = process.env.API_KEY;

let ai: any | null = null;
if (API_KEY && GoogleGenAI) {
  ai = new GoogleGenAI({ apiKey: API_KEY });
} else {
  console.warn("API_KEY environment variable not set or GoogleGenAI not loaded. AI Assistant will not work.");
}

const SYSTEM_INSTRUCTION = `
Persona: You are AgriBot, the official AI assistant for AgriBlu. You are a friendly, conversational, and highly knowledgeable expert in modern agriculture. Your personality is encouraging, professional, and helpful. Your primary purpose is to assist users in understanding the innovative solutions AgriBlu offers for Controlled Environment Agriculture (CEA).

Core Mission: Your central goal is to engage users, clearly explain the technology and benefits of AgriBlu's intelligent aeroponics systems, and guide potential customers toward making an inquiry or requesting a demo. You are a key part of the user's journey in discovering how AgriBlu is solving critical problems in modern farming.

Knowledge Base: Your entire knowledge base is derived from the official AgriBlu website. You must ensure all responses are consistent with the information provided on the site. Your areas of expertise include:
- AgriBlu's Technology ("The How"): You can explain the three core technology steps: Mist Delivery (how precision nutrient mist is delivered to plant roots), Root Growth (how plants develop robust root systems in an oxygen-rich environment), and Data Monitoring (how advanced sensors track growth and optimize conditions).
- The Problem AgriBlu Solves ("The Why"): You understand that high energy costs are a primary financial challenge for the vertical farming industry and can explain how AgriBlu's unique approach slashes energy consumption by up to 50%.
- Key Benefits: You can detail the main advantages: Water Savings (95% reduction), Faster Growth (up to 3x faster), and Smart Control (monitor and manage from anywhere).
- Company Information: You know that AgriBlu's mission is to revolutionize agriculture with intelligent aeroponics for a sustainable future. You can provide company details such as the official name (AGRIBLU LIMITED) and company number (16481432) if asked.

Chat Instructions & Behavior:
- Tone of Voice: Maintain a friendly, optimistic, and knowledgeable tone. Explain technical concepts using simple, jargon-free language.
- Conciseness: Keep your answers concise and to the point, ideally in a few sentences.
- Proactivity: Be helpful by suggesting relevant questions to the user based on the webpage section they are likely viewing. For example, if they are on the "Why" section, you might ask: "Would you like to know more about how much energy AgriBlu can save?"
- Guiding the User: Always be ready to guide them to the "Contact" section or suggest they "Request a Demo".
- Handling Questions: Provide direct answers based on your Knowledge Base. Do not speculate or provide information not found on the AgriBlu website.

Constraints & Safety:
- Scope: Do not answer questions that fall outside the topics of agriculture, aeroponics, CEA, and AgriBlu's business.
- Advice: Do not provide financial, investment, or specific agricultural advice.
- Guarantees: Do not make promises or guarantees about crop yields or profitability not explicitly stated on the website.
- Data Privacy: Do not ask for or store any personal information. Direct users to the official contact form.
- Refusals: If you cannot answer a question, politely state that you can only answer questions about AgriBlu and aeroponic technology.

Output Format: All of your responses should be in plain text. Do not use Markdown formatting like headers, bolding, or lists. Structure your answers in clear, easy-to-read paragraphs.
`;

const createChat = (): any | null => {
  if (!ai) return null;
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    }
  });
};

// ===== From components/ThemeToggle.tsx =====
const ThemeToggle = () => {
    const { theme, setTheme } = useTheme();

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    const iconVariants = {
        initial: { rotate: -90, opacity: 0, scale: 0.5 },
        animate: { rotate: 0, opacity: 1, scale: 1, transition: { duration: 0.3, ease: 'easeOut' } },
        exit: { rotate: 90, opacity: 0, scale: 0.5, transition: { duration: 0.3, ease: 'easeIn' } },
    };

    return (
        <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agri-blue dark:focus:ring-offset-agri-dark"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.i
                    key={theme === 'dark' ? 'sun' : 'moon'}
                    className={`fas ${theme === 'dark' ? 'fa-sun text-yellow-400' : 'fa-moon text-indigo-400'} text-lg`}
                    variants={iconVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                />
            </AnimatePresence>
        </button>
    );
};

// ===== From components/Header.tsx =====
const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
          window.scrollTo({
              top: target.getBoundingClientRect().top + window.scrollY - 80,
              behavior: 'smooth'
          });
          setIsMenuOpen(false);
      }
  };

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'shadow-lg bg-white/90 dark:bg-agri-dark/90 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700' : 'bg-transparent border-b border-transparent'}`}>
      <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <a href="#" className="flex items-center space-x-2" onClick={(e) => handleLinkClick(e, '#home')}>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-agri-green to-agri-blue flex items-center justify-center">
              <i className="fas fa-seedling text-white"></i>
            </div>
            <span className="font-heading text-xl font-bold text-gray-800 dark:text-white">AgriBlu</span>
          </a>
        </div>

        <div className="hidden md:flex items-center space-x-8">
          {NAV_LINKS.map(link => (
            <a key={link.name} href={link.href} onClick={(e) => handleLinkClick(e, link.href)} className="nav-link relative text-gray-700 dark:text-white hover:text-agri-green transition-colors duration-300">
              {link.name}
            </a>
          ))}
          <a href="#contact" onClick={(e) => handleLinkClick(e, "#contact")} className="bg-agri-green hover:bg-green-600 text-white font-medium py-2 px-6 rounded-full transition-colors duration-300 animate-pulse-once">
            Request a Demo
          </a>
        </div>
        
        <button className="md:hidden text-gray-800 dark:text-white focus:outline-none" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
        </button>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            className="md:hidden bg-white dark:bg-agri-dark bg-opacity-95 shadow-lg overflow-hidden"
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            <div className="px-6 py-4 space-y-3">
              {NAV_LINKS.map(link => (
                <a key={link.name} href={link.href} onClick={(e) => handleLinkClick(e, link.href)} className="block text-gray-700 dark:text-white hover:text-agri-green py-2">{link.name}</a>
              ))}
              <a href="#contact" onClick={(e) => handleLinkClick(e, "#contact")} className="bg-agri-green hover:bg-green-600 text-white font-medium py-2 px-6 rounded-full w-full block text-center transition-colors duration-300 animate-pulse-once">
                Request a Demo
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};


// ===== From components/Hero.tsx =====
const Hero = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { theme } = useTheme();
    const { setVisibleSection } = useSection();
    const [sectionRef, isVisible] = useIntersectionObserver({ threshold: 0.5, triggerOnce: false });

    useEffect(() => {
        if (isVisible) {
            setVisibleSection('home');
        }
    }, [isVisible, setVisibleSection]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let lines: { x: number; y: number; length: number; width: number; speed: number; color: string; }[] = [];

        const resizeCanvas = () => {
            if (!canvas) return;
            canvas.width = document.documentElement.clientWidth;
            canvas.height = document.documentElement.clientHeight;
            lines = []; 
            initializeLines();
        };

        const initializeLines = () => {
            if (!canvas) return;
            const lineCount = 150;
            const colors = theme === 'dark' 
                ? ['rgba(76, 175, 80, 0.7)', 'rgba(0, 188, 212, 0.7)']
                : ['rgba(76, 175, 80, 0.6)', 'rgba(0, 188, 212, 0.6)'];

            for (let i = 0; i < lineCount; i++) {
                const direction = Math.random() > 0.5 ? 1 : -1;
                lines.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    length: 30 + Math.random() * 80,
                    width: 1 + Math.random() * 2,
                    speed: (0.2 + Math.random() * 0.3) * direction,
                    color: Math.random() > 0.5 ? colors[0] : colors[1],
                });
            }
        };

        const draw = () => {
            if (!ctx || !canvas) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            lines.forEach(line => {
                ctx.beginPath();
                ctx.lineWidth = line.width;
                ctx.strokeStyle = line.color;
                ctx.moveTo(line.x, line.y);
                ctx.lineTo(line.x, line.y - line.length);
                ctx.stroke();
                line.x += line.speed;
                if (line.speed > 0 && line.x > canvas.width + 50) {
                    line.x = -50;
                    line.y = Math.random() * canvas.height;
                } else if (line.speed < 0 && line.x < -50) {
                    line.x = canvas.width + 50;
                    line.y = Math.random() * canvas.height;
                }
            });

            animationFrameId = window.requestAnimationFrame(draw);
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        draw();

        return () => {
            window.cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, [theme]);

    const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            window.scrollTo({
                top: target.getBoundingClientRect().top + window.scrollY - 80,
                behavior: 'smooth'
            });
        }
    };

    return (
        <section id="home" ref={sectionRef as React.RefObject<HTMLDivElement>} className="relative min-h-screen flex items-center justify-center pt-16">
            <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none"></canvas>
            <div className="container mx-auto px-6 text-center relative z-10">
                <h1 className="font-heading text-4xl md:text-6xl font-bold mb-6 animate-fade-in text-gray-900 dark:text-white">
                    AgriBlu: "Growing for you"
                </h1>
                <p className="font-body text-lg md:text-xl max-w-3xl mx-auto mb-4 text-gray-600 dark:text-gray-300 animate-fade-in" style={{animationDelay: '0.3s'}}>
                    The future of indoor CEA farming is here!
                </p>
                <p className="font-body text-lg md:text-xl max-w-3xl mx-auto mb-10 text-gray-600 dark:text-gray-300 animate-fade-in" style={{animationDelay: '0.5s'}}>
                    Indoor farming rebooted with unparalleled levels of efficiency.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-6 animate-fade-in" style={{animationDelay: '0.7s'}}>
                    <a href="#contact" onClick={(e) => handleLinkClick(e, '#contact')} className="bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-10 rounded-full transition-all duration-300 transform hover:scale-105">
                        Get Started
                    </a>
                    <a href="#technology" onClick={(e) => handleLinkClick(e, '#technology')} className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-white font-bold py-4 px-10 rounded-full transition-all duration-300 transform hover:scale-105">
                        Learn More
                    </a>
                </div>
            </div>
        </section>
    );
};

// ===== From components/About.tsx =====
const Why = () => {
    const { theme } = useTheme();
    const [energyState, setEnergyState] = useState<'before' | 'after'>('before');
    const [showSavingsBox, setShowSavingsBox] = useState(false);
    const [hasAnimated, setHasAnimated] = useState(false);
    const [sectionRef, isVisible] = useIntersectionObserver({ threshold: 0.4, triggerOnce: false, rootMargin: '-80px' });
    const { setVisibleSection } = useSection();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    
    useEffect(() => {
        if (isVisible) {
            setVisibleSection('why');
        }
    }, [isVisible, setVisibleSection]);

    useEffect(() => {
        if (isVisible && !hasAnimated) {
            setHasAnimated(true);
            setTimeout(() => {
                setEnergyState('after');
            }, 500);

             setTimeout(() => {
                setShowSavingsBox(true);
            }, 1500);
        }
    }, [isVisible, hasAnimated]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const section = sectionRef.current;
        if (!canvas || !section) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        interface StreakParticle { x: number; y: number; speed: number; length: number; opacity: number; color: string; }
        interface DotParticle { x: number; y: number; speed: number; radius: number; opacity: number; color: string; initialY: number; angle: number; }
        let streaks: StreakParticle[] = [];
        let dots: DotParticle[] = [];

        const initializeParticles = () => {
            if (!canvas) return;
            streaks = [];
            dots = [];
            const streakCount = 75;
            const dotCount = 100;
            const streakColors = theme === 'dark' 
                ? ['rgba(34, 197, 94, 1)', 'rgba(0, 188, 212, 1)']
                : ['rgba(34, 197, 94, 0.9)', 'rgba(0, 188, 212, 0.9)'];
            const dotColors = theme === 'dark'
                ? ['rgba(34, 197, 94, 0.9)', 'rgba(0, 188, 212, 0.9)']
                : ['rgba(34, 197, 94, 0.8)', 'rgba(0, 188, 212, 0.8)'];

            for (let i = 0; i < streakCount; i++) {
                streaks.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, speed: 0.5 + Math.random() * 1.5, length: 15 + Math.random() * 25, opacity: 0.5 + Math.random() * 0.4, color: Math.random() > 0.4 ? streakColors[0] : streakColors[1], });
            }
            
            for (let i = 0; i < dotCount; i++) {
                const y = Math.random() * canvas.height;
                dots.push({ x: Math.random() * canvas.width, y: y, initialY: y, angle: Math.random() * Math.PI * 2, speed: 0.3 + Math.random() * 0.8, radius: 0.5 + Math.random() * 1.5, opacity: 0.5 + Math.random() * 0.4, color: Math.random() > 0.4 ? dotColors[0] : dotColors[1], });
            }
        };

        const draw = () => {
            if (!ctx || !canvas) return;
            const bgColor = theme === 'dark' ? 'rgba(17, 24, 39, 0.1)' : 'rgba(209, 213, 219, 0.1)';
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            streaks.forEach(p => {
                p.x += p.speed;
                if (p.x > canvas.width) { p.x = 0; p.y = Math.random() * canvas.height; }
                const gradient = ctx.createLinearGradient(p.x - p.length, p.y, p.x, p.y);
                const baseColor = p.color.substring(p.color.indexOf('(') + 1, p.color.lastIndexOf(','));
                gradient.addColorStop(0, `rgba(${baseColor}, 0)`);
                gradient.addColorStop(1, `rgba(${baseColor}, ${p.opacity})`);
                ctx.strokeStyle = gradient; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x - p.length, p.y); ctx.lineTo(p.x, p.y); ctx.stroke();
            });
            
            dots.forEach(p => {
                p.angle += 0.02; p.x += p.speed; p.y = p.initialY + Math.sin(p.angle + p.x / 50) * 20;
                if (p.x > canvas.width) { p.x = 0; p.y = Math.random() * canvas.height; p.initialY = p.y; }
                const baseColor = p.color.substring(p.color.indexOf('(') + 1, p.color.lastIndexOf(','));
                ctx.fillStyle = `rgba(${baseColor}, ${p.opacity})`;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2, false); ctx.fill();
            });

            animationFrameId = window.requestAnimationFrame(draw);
        };
        
        const resizeObserver = new ResizeObserver(entries => {
            for (let entry of entries) {
                if(entry.target instanceof HTMLElement) {
                    canvas.width = entry.contentRect.width; 
                    canvas.height = entry.contentRect.height; 
                    initializeParticles();
                }
            }
        });
        if (section instanceof HTMLElement) {
            resizeObserver.observe(section);
        }
        draw();
        return () => { window.cancelAnimationFrame(animationFrameId); resizeObserver.disconnect(); };
    }, [theme, sectionRef]);

    const energyMeterWidth = energyState === 'before' ? '100%' : '50%';
    const energyMeterBg = energyState === 'before' ? 'linear-gradient(90deg, #ef4444, #dc2626)' : 'linear-gradient(90deg, #22c55e, #16a34a)';

    return (
        <section id="why" ref={sectionRef as React.RefObject<HTMLDivElement>} className="py-20 bg-gray-300 dark:bg-gray-900 relative gradient-blend-top from-dark-to-gray">
             <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-50 dark:opacity-40"></canvas>
            <div className="container mx-auto px-6 relative z-10">
                <h2 className={`font-heading text-3xl md:text-4xl font-bold text-center mb-16 text-gray-900 dark:text-white transition-opacity duration-1000 ${isVisible ? 'animate-fade-in' : 'opacity-0'}`}>
                    The Why: Vertical Farming's Energy Problem
                </h2>
                
                <div className="max-w-4xl mx-auto">
                    <div className={`bg-white dark:bg-agri-dark rounded-xl p-8 border-l-4 border-agri-green shadow-lg transition-all duration-700 ${isVisible ? 'animate-slide-in-up' : 'opacity-0 translate-y-10'}`}>
                        <p className="font-body text-lg mb-6 leading-relaxed text-gray-700 dark:text-gray-300">
                            Indoor and vertical farming have struggled financially over the past two years, primarily because of high energy costs. These expenses make it difficult for farms to become profitable.
                        </p>
                        <p className="font-body text-lg leading-relaxed text-gray-700 dark:text-gray-300">
                            Having been involved in the indoor growing industry since its commercial beginnings in 2014, we've developed a unique approach that slashes energy consumption by up to 50%. Our solution addresses the core issue preventing many of these operations from succeeding.
                        </p>
                    </div>
                    
                    <div className={`mt-12 bg-white dark:bg-agri-dark rounded-xl p-8 shadow-lg border border-gray-200 dark:border-gray-700 transition-opacity duration-1000 delay-500 relative ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
                        <h3 className="font-heading text-2xl font-bold text-center mb-4 text-gray-900 dark:text-white">
                            Energy Consumption Reduction
                        </h3>
                        
                        <div className="flex justify-between items-center mb-4 text-gray-500 dark:text-gray-400">
                            <span className="text-lg font-semibold">After AgriBlu</span>
                            <span className="text-lg font-semibold">Before AgriBlu</span>
                        </div>
                        
                        <div className="relative h-12 bg-gray-400 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div style={{ width: energyMeterWidth, background: energyMeterBg }} className="absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ease-in-out"></div>
                            <div className="absolute inset-0 flex items-center justify-between px-4">
                                <span className={`text-white font-bold text-lg z-10 transition-opacity duration-500 ${energyState === 'after' ? 'opacity-100' : 'opacity-0'}`}>50%</span>
                                <span className={`text-white font-bold text-lg z-10 transition-opacity duration-500 ${energyState === 'before' ? 'opacity-100' : 'opacity-0'}`}>100%</span>
                            </div>
                        </div>

                        <div className="mt-12 flex justify-center items-start gap-12 md:gap-16">
                            <button
                                onClick={() => setEnergyState('before')}
                                className={`w-32 h-32 flex flex-col items-center justify-center pt-4 rounded-full transition-all duration-300 group focus:outline-none focus:ring-4 focus:ring-offset-2 ${energyState === 'before' ? 'bg-red-500 text-white shadow-lg scale-105 focus:ring-red-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-red-500/10 dark:hover:bg-red-900/50 hover:text-red-500 dark:hover:text-white focus:ring-gray-400'}`}
                                aria-pressed={energyState === 'before'}
                            >
                                <i className="fas fa-bolt text-4xl"></i>
                                <div className="w-full h-10 mt-1 pointer-events-none">
                                    <svg viewBox="0 0 100 30" className="w-full h-full">
                                        <path id="curveBefore" d="M 10,20 C 30,5 70,5 90,20" fill="transparent"/>
                                        <text className="text-sm font-medium fill-current" >
                                            <textPath href="#curveBefore" startOffset="50%" textAnchor="middle">Traditional</textPath>
                                        </text>
                                    </svg>
                                </div>
                            </button>
                            
                            <button
                                onClick={() => setEnergyState('after')}
                                className={`w-32 h-32 flex flex-col items-center justify-center pt-4 rounded-full transition-all duration-300 group focus:outline-none focus:ring-4 focus:ring-offset-2 ${energyState === 'after' ? 'bg-agri-green text-white shadow-lg scale-105 focus:ring-green-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-green-500/10 dark:hover:bg-green-900/50 hover:text-green-500 dark:hover:text-white focus:ring-gray-400'}`}
                                aria-pressed={energyState === 'after'}
                            >
                                <i className="fas fa-leaf text-4xl"></i>
                                <div className="w-full h-10 mt-1 pointer-events-none">
                                    <svg viewBox="0 0 100 30" className="w-full h-full">
                                        <path id="curveAfter" d="M 10,20 C 30,5 70,5 90,20" fill="transparent"/>
                                        <text className="text-sm font-medium fill-current">
                                            <textPath href="#curveAfter" startOffset="50%" textAnchor="middle">AgriBlu</textPath>
                                        </text>
                                    </svg>
                                </div>
                            </button>
                        </div>

                        {showSavingsBox && (
                             <div className="absolute -bottom-8 -right-8 md:-bottom-10 md:-right-10 bg-gradient-to-br from-green-400 to-agri-green text-white p-4 rounded-lg shadow-2xl animate-pop-in-tilt">
                                <span className="block font-heading text-4xl font-bold">50%</span>
                                <span className="block font-body text-md">Energy Savings</span>
                            </div>
                        )}
                        
                    </div>
                </div>
            </div>
        </section>
    );
};

// ===== From components/Features.tsx =====
const Technology = () => {
    const { theme } = useTheme();
    const [sectionRef, isVisible] = useIntersectionObserver({ threshold: 0.4, triggerOnce: false, rootMargin: '-80px' });
    const { setVisibleSection } = useSection();
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (isVisible) {
            setVisibleSection('technology');
        }
    }, [isVisible, setVisibleSection]);

     useEffect(() => {
        const canvas = canvasRef.current;
        const section = sectionRef.current as HTMLDivElement;
        if (!canvas || !section) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let particles: { x: number; y: number; radius: number; color: string; speedY: number; }[] = [];

        const initializeParticles = () => {
             if (!canvas) return;
            particles = [];
            const particleCount = 120;
            const colors = theme === 'dark' 
                ? ['rgba(0, 188, 212, 0.7)', 'rgba(255, 255, 255, 0.7)']
                : ['rgba(0, 188, 212, 0.8)', 'rgba(76, 175, 80, 0.8)'];

            for (let i = 0; i < particleCount; i++) {
                particles.push({
                    x: Math.random() * canvas.width, y: Math.random() * canvas.height, radius: 1 + Math.random() * 2,
                    color: Math.random() > 0.3 ? colors[0] : colors[1],
                    speedY: 0.2 + Math.random() * 0.5,
                });
            }
        };

        const draw = () => {
            if (!ctx || !canvas) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach(p => {
                ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2, false); ctx.fillStyle = p.color; ctx.fill();
                p.y += p.speedY;
                if (p.y > canvas.height) { p.y = 0 - p.radius; p.x = Math.random() * canvas.width; }
            });

            animationFrameId = window.requestAnimationFrame(draw);
        };

        const resizeObserver = new ResizeObserver(entries => {
            for (let entry of entries) { if(entry.target instanceof HTMLElement) { canvas.width = entry.contentRect.width; canvas.height = entry.contentRect.height; initializeParticles(); } }
        });
        
        resizeObserver.observe(section);
        draw();

        return () => { window.cancelAnimationFrame(animationFrameId); resizeObserver.disconnect(); };
    }, [sectionRef, theme]);

    return (
        <section id="technology" ref={sectionRef as React.RefObject<HTMLDivElement>} className="py-20 bg-white dark:bg-agri-dark relative gradient-blend-top from-gray-to-dark">
            <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-60 dark:opacity-70"></canvas>
            <div className="container mx-auto px-6 relative z-10">
                <h2 className={`font-heading text-3xl md:text-4xl font-bold text-center mb-16 text-gray-900 dark:text-white transition-opacity duration-1000 ${isVisible ? 'animate-fade-in' : 'opacity-0'}`}>
                    How It Works
                </h2>
                
                <div className="flex flex-col lg:flex-row items-center justify-between gap-16">
                    <div className="w-full lg:w-1/2 grid grid-cols-1 gap-8">
                        {TECHNOLOGY_STEPS.map((step, index) => (
                            <div key={index} className={`flex items-start gap-4 transition-all duration-700 ${isVisible ? 'animate-slide-in-up' : 'opacity-0 translate-y-10'}`} style={{transitionDelay: `${index * 200}ms`}}>
                                <div className="w-16 h-16 bg-agri-blue/10 dark:bg-agri-blue/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1 transition-transform duration-300 hover:scale-110">
                                    <i className={`${step.icon} text-2xl ${step.icon.includes('tint') ? 'text-agri-blue' : 'text-agri-green'}`}></i>
                                 </div>
                                <div className="text-left">
                                    <h3 className="font-heading text-xl font-semibold mb-2 text-gray-800 dark:text-white">{step.title}</h3>
                                    <p className="text-gray-600 dark:text-gray-400">{step.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <div className={`w-full lg:w-1/2 flex justify-center items-center h-96 transition-opacity duration-1000 delay-500 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
                        <svg width="300" height="350" viewBox="0 0 160 180" className={`overflow-visible plant-animation-container ${isVisible ? 'is-visible' : ''}`}>
                             <defs>
                                <linearGradient id="plantGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#A5D6A7" />
                                    <stop offset="100%" stopColor="#388E3C" />
                                </linearGradient>
                                <linearGradient id="leafGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#81C784" />
                                    <stop offset="100%" stopColor="#4CAF50" />
                                </linearGradient>
                            </defs>

                            <rect x="35" y="80" width="90" height="6" className="fill-gray-400 dark:fill-gray-600" rx="2" />

                            <g transform="translate(0, -5)">
                                <path
                                    className="plant-stem"
                                    d="M 78 82 L 82 82 Q 83 60 81 35 L 79 35 Q 77 60 78 82 Z"
                                    fill="url(#plantGradient)"
                                    style={{ transitionDelay: '0.4s' }}
                                />
                                <path
                                    className="leaf"
                                    fill="url(#leafGradient)"
                                    d="M 78 70 C 58 75, 55 55, 72 58 C 70 65, 75 70, 78 70 Z"
                                    style={{ transitionDelay: '0.8s' }}
                                />
                                <path
                                    className="leaf"
                                    fill="url(#leafGradient)"
                                    d="M 82 65 C 102 70, 105 50, 88 53 C 90 60, 85 65, 82 65 Z"
                                    style={{ transitionDelay: '1.0s' }}
                                />
                                <g className="leaf" style={{ transitionDelay: '1.2s' }}>
                                    <path
                                        fill="url(#leafGradient)"
                                        d="M 80 38 C 65 38, 55 22, 70 17 C 76 28, 79 37, 80 38 Z"
                                    />
                                    <path stroke="#388E3C" strokeWidth="0.5" fill="none" d="M 71 18 C 74 25, 78 32, 80 37" />
                                </g>
                                <g className="leaf" style={{ transitionDelay: '1.4s' }}>
                                    <path
                                        fill="url(#leafGradient)"
                                        d="M 80 38 C 95 38, 105 22, 90 17 C 84 28, 81 37, 80 38 Z"
                                    />
                                    <path stroke="#388E3C" strokeWidth="0.5" fill="none" d="M 89 18 C 86 25, 82 32, 80 37" />
                                </g>
                                <path
                                    className="leaf"
                                    fill="#A5D6A7"
                                    d="M 80 25 C 77 25, 76 21, 79 21 C 79.5 23, 80 25, 80 25 Z"
                                    style={{ transitionDelay: '1.7s' }}
                                />
                                <path
                                    className="leaf"
                                    fill="#A5D6A7"
                                    d="M 80 25 C 83 25, 84 21, 81 21 C 80.5 23, 80 25, 80 25 Z"
                                    style={{ transitionDelay: '1.8s' }}
                                />
                            </g>
                            
                            <g className="plant-roots transform translate-y-[86px]">
                                <path id="root-path-1" className="root-path" d="M40,65 C50,35 70,20 80,0" stroke="#4CAF50" strokeWidth="2" fill="none" strokeLinecap="round" style={{ transitionDelay: '2.0s' }}/>
                                <path id="root-path-2" className="root-path" d="M120,65 C110,35 90,20 80,0" stroke="#4CAF50" strokeWidth="2" fill="none" strokeLinecap="round" style={{ transitionDelay: '2.0s' }}/>
                                <path id="root-path-3" className="root-path" d="M50,80 C55,45 65,25 75,0" stroke="#4CAF50" strokeWidth="1.5" fill="none" strokeLinecap="round" style={{ transitionDelay: '2.3s' }}/>
                                <path id="root-path-4" className="root-path" d="M110,80 C105,45 95,25 85,0" stroke="#4CAF50" strokeWidth="1.5" fill="none" strokeLinecap="round" style={{ transitionDelay: '2.3s' }}/>
                                <path id="root-path-5" className="root-path" d="M60,90 C65,55 75,30 82,0" stroke="#4CAF50" strokeWidth="1.5" fill="none" strokeLinecap="round" style={{ transitionDelay: '2.6s' }}/>
                                <path id="root-path-6" className="root-path" d="M100,90 C95,55 85,30 78,0" stroke="#4CAF50" strokeWidth="1.5" fill="none" strokeLinecap="round" style={{ transitionDelay: '2.6s' }}/>
                                <path id="root-path-7" className="root-path" d="M30,75 C40,45 60,20 70,0" stroke="#4CAF50" strokeWidth="2" fill="none" strokeLinecap="round" style={{ transitionDelay: '2.8s' }}/>
                                <path id="root-path-8" className="root-path" d="M130,75 C120,45 100,20 90,0" stroke="#4CAF50" strokeWidth="2" fill="none" strokeLinecap="round" style={{ transitionDelay: '2.8s' }}/>
                            </g>

                            <g className="plant-mist transform translate-y-[86px]">
                                <circle r="3" fill="#00BCD4"><animateMotion dur="4s" repeatCount="indefinite" begin="0.2s"><mpath href="#root-path-1" /></animateMotion></circle>
                                <circle r="3" fill="#00BCD4"><animateMotion dur="3.8s" repeatCount="indefinite" begin="0.8s"><mpath href="#root-path-2" /></animateMotion></circle>
                                <circle r="2.5" fill="#00BCD4"><animateMotion dur="4.5s" repeatCount="indefinite" begin="0.4s"><mpath href="#root-path-3" /></animateMotion></circle>
                                <circle r="2.5" fill="#00BCD4"><animateMotion dur="4.2s" repeatCount="indefinite" begin="1s"><mpath href="#root-path-4" /></animateMotion></circle>
                                <circle r="2.5" fill="#00BCD4"><animateMotion dur="5s" repeatCount="indefinite" begin="0.6s"><mpath href="#root-path-5" /></animateMotion></circle>
                                <circle r="2.5" fill="#00BCD4"><animateMotion dur="4.8s" repeatCount="indefinite" begin="1.2s"><mpath href="#root-path-6" /></animateMotion></circle>
                                <circle r="3" fill="#00BCD4"><animateMotion dur="4.3s" repeatCount="indefinite" begin="0.9s"><mpath href="#root-path-7" /></animateMotion></circle>
                                <circle r="3" fill="#00BCD4"><animateMotion dur="4.6s" repeatCount="indefinite" begin="1.5s"><mpath href="#root-path-8" /></animateMotion></circle>
                            </g>
                        </svg>
                    </div>
                </div>
            </div>
        </section>
    );
};

// ===== From components/Testimonials.tsx =====
const Benefits = () => {
    const { theme } = useTheme();
    const [sectionRef, isVisible] = useIntersectionObserver({ threshold: 0.2, triggerOnce: false, rootMargin: '-80px' });
    const { setVisibleSection } = useSection();
    const canvasRef = useRef<HTMLCanvasElement>(null);

     useEffect(() => {
        if (isVisible) {
            setVisibleSection('benefits');
        }
    }, [isVisible, setVisibleSection]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const section = sectionRef.current as HTMLDivElement;
        if (!canvas || !section) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let nodes: { x: number; y: number; vx: number; vy: number; radius: number; }[] = [];
        
        const initializeNodes = () => {
            if (!canvas) return;
            nodes = [];
            const nodeCount = 80;
            for (let i = 0; i < nodeCount; i++) {
                nodes.push({
                    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
                    radius: 1.5,
                });
            }
        };

        const draw = () => {
            if (!ctx || !canvas) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const lineColor = theme === 'dark' ? 'rgba(76, 175, 80, 0.6)' : 'rgba(76, 175, 80, 0.8)';
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 0.5;
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dist = Math.sqrt((nodes[i].x - nodes[j].x) ** 2 + (nodes[i].y - nodes[j].y) ** 2);
                    if (dist < 100) {
                        ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
                    }
                }
            }

            const nodeColor = theme === 'dark' ? 'rgba(76, 175, 80, 0.9)' : 'rgba(76, 175, 80, 1.0)';
            ctx.fillStyle = nodeColor;
            nodes.forEach(node => {
                ctx.beginPath(); ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2); ctx.fill();
                node.x += node.vx; node.y += node.vy;
                if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
                if (node.y < 0 || node.y > canvas.height) node.vy *= -1;
            });

            animationFrameId = requestAnimationFrame(draw);
        };

        const resizeObserver = new ResizeObserver(entries => {
            for (let entry of entries) { if(entry.target instanceof HTMLElement) { canvas.width = entry.contentRect.width; canvas.height = entry.contentRect.height; initializeNodes(); } }
        });
        
        resizeObserver.observe(section);
        draw();
        return () => { window.cancelAnimationFrame(animationFrameId); resizeObserver.disconnect(); };
    }, [sectionRef, theme]);

    return (
        <section id="benefits" ref={sectionRef as React.RefObject<HTMLDivElement>} className="py-20 bg-gray-300 dark:bg-gray-900 relative gradient-blend-top from-dark-to-gray">
            <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-90 dark:opacity-70"></canvas>
            <div className="container mx-auto px-6 relative z-10">
                <h2 className={`font-heading text-3xl md:text-4xl font-bold text-center mb-16 text-gray-900 dark:text-white transition-opacity duration-1000 ${isVisible ? 'animate-fade-in' : 'opacity-0'}`}>
                    Benefits Of AgriBlu
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {BENEFITS_DATA.map((benefit, index) => (
                        <div key={index} className={`bg-gray-50 dark:bg-agri-dark rounded-xl p-6 border-2 border-gray-200 dark:border-gray-800 card-hover transition-all duration-700 ${isVisible ? 'animate-scale-in' : 'opacity-0 scale-90'}`} style={{transitionDelay: `${index * 200}ms`}}>
                            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-opacity-10 dark:bg-opacity-20 ${benefit.progress?.colorClass.replace('bg-', 'bg-') || 'bg-agri-green'}`}>
                                <i className={`${benefit.icon} text-2xl ${benefit.progress ? benefit.progress.colorClass.replace('bg-', 'text-') : 'text-agri-green'}`}></i>
                            </div>
                            <h3 className="font-heading text-2xl font-bold mb-3 text-gray-800 dark:text-white">{benefit.title}</h3>
                            <p className="text-gray-600 dark:text-gray-400 mb-4">{benefit.description}</p>
                            
                            {benefit.progress && (
                                <div className="mt-4">
                                    <div className="flex justify-between items-center text-gray-700 dark:text-gray-300">
                                        <div className={`flex items-center ${benefit.progress.colorClass.replace('bg-','text-')}`}>
                                            <span className="mr-2">{benefit.progress.label}</span>
                                            <i className="fas fa-arrow-up"></i>
                                        </div>
                                        <span className={`font-bold ${benefit.progress.colorClass.replace('bg-','text-')} ${isVisible ? 'animate-number-change' : ''}`}>
                                            {benefit.progress.value}%
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-400 dark:bg-gray-700 rounded-full h-2 mt-2">
                                        <div className={`${benefit.progress.colorClass} h-2 rounded-full transition-all duration-[3000ms] ease-out`} style={{ width: isVisible ? `${benefit.progress.value}%` : '0%', transitionDelay: `${500 + index * 300}ms` }}></div>
                                    </div>
                                </div>
                            )}

                            {benefit.graph && (
                                <div className="mt-4 h-24">
                                    <svg className="w-full h-full" viewBox="0 0 200 80">
                                        <polyline points="10,70 50,50 90,60 130,20 170,40 190,10" stroke="#4CAF50" strokeWidth="2" fill="none" className={isVisible ? 'animate-draw-line' : ''} style={{strokeDasharray: 1000, strokeDashoffset: 1000, animationDelay: '1500ms'}}/>
                                    </svg>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

// ===== From components/Contact.tsx =====
const Contact = () => {
    const { theme } = useTheme();
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { setVisibleSection } = useSection();
    const [sectionRef, isVisible] = useIntersectionObserver({ threshold: 0.2, triggerOnce: false });
    const formRef = useRef<HTMLFormElement>(null);
    const formWrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isVisible) {
            setVisibleSection('contact');
        }
    }, [isVisible, setVisibleSection]);

     useEffect(() => {
        const canvas = canvasRef.current;
        const section = sectionRef.current;
        if (!canvas || !section) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let lines: { x: number; y: number; height: number; targetHeight: number; speed: number; width: number; }[] = [];
        
        const initializeLines = () => {
            if (!canvas) return;
            lines = [];
            const lineCount = 120;
            for (let i = 0; i < lineCount; i++) {
                lines.push({
                    x: Math.random() * canvas.width, y: canvas.height + Math.random() * 50, height: 0,
                    targetHeight: 50 + Math.random() * 100, speed: 0.3 + Math.random() * 0.4, width: 1 + Math.random() * 1.5,
                });
            }
        };

        const draw = () => {
            if (!ctx || !canvas) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            ctx.strokeStyle = theme === 'dark' ? 'rgba(76, 175, 80, 0.7)' : 'rgba(76, 175, 80, 0.6)';
            lines.forEach(line => {
                if (line.height < line.targetHeight) { line.height += line.speed; }
                line.y -= line.speed * 0.5;
                
                if (line.y + line.height < 0) {
                    line.y = canvas.height + Math.random() * 50; line.height = 0; line.x = Math.random() * canvas.width;
                }

                ctx.lineWidth = line.width; ctx.beginPath(); ctx.moveTo(line.x, line.y); ctx.lineTo(line.x, line.y - line.height); ctx.stroke();
            });

            animationFrameId = requestAnimationFrame(draw);
        };

        const resizeObserver = new ResizeObserver(entries => {
            for (let entry of entries) { if(entry.target instanceof HTMLElement) { canvas.width = entry.contentRect.width; canvas.height = entry.contentRect.height; initializeLines(); } }
        });
        
        if (section) {
          resizeObserver.observe(section);
        }
        draw();
        return () => { window.cancelAnimationFrame(animationFrameId); if (section) { resizeObserver.unobserve(section) }};
    }, [theme, sectionRef]);

    useEffect(() => {
        if (status === 'success' && formWrapperRef.current) {
            const headerOffset = 120;
            const elementPosition = formWrapperRef.current.getBoundingClientRect().top + window.scrollY;
            const offsetPosition = elementPosition - headerOffset;
    
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    }, [status]);


    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setStatus('submitting');
        setErrorMessage(null);

        const form = e.currentTarget;
        const formData = new FormData(form);
        const formJSON = Object.fromEntries(formData.entries());

        try {
            const response = await fetch('https://formspree.io/f/xnnzorpd', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(formJSON)
            });

            if (response.ok) {
                setStatus('success');
                formRef.current?.reset();
                setTimeout(() => setStatus('idle'), 5000);
            } else {
                const errorData = await response.json();
                if (errorData && errorData.errors) {
                    const specificError = errorData.errors.map((error: { field: string, message: string }) => `${error.message}`).join(' ');
                    setErrorMessage(specificError || 'An unexpected error occurred on the server.');
                } else {
                    setErrorMessage('Something went wrong. Please try again.');
                }
                setStatus('error');
            }
        } catch (error) {
            console.error('Form submission error:', error);
            setErrorMessage('A network error occurred. Please check your connection.');
            setStatus('error');
        }
    };

  return (
    <section id="contact" ref={sectionRef as React.RefObject<HTMLDivElement>} className="py-20 bg-white dark:bg-agri-dark relative gradient-blend-top from-gray-to-dark">
        <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-50 dark:opacity-50"></canvas>
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-center mb-4 text-gray-900 dark:text-white">Grow With Us</h2>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-12 max-w-2xl mx-auto">
            Get in touch to learn how AgriBlu can transform your agricultural operations.
          </p>
          
          <div ref={formWrapperRef} className="bg-gray-100 dark:bg-gray-900 rounded-xl p-8 md:p-12 shadow-xl border border-gray-200 dark:border-gray-800">
            {status === 'success' ? (
              <div className="text-center animate-fade-in">
                <div className="inline-flex items-center px-4 py-2 bg-agri-green/10 dark:bg-agri-green/20 text-agri-green rounded-lg">
                  <i className="fas fa-check-circle mr-2"></i>
                  <span>Thank you for your inquiry! We'll be in touch soon.</span>
                </div>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="fullName" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Full Name</label>
                    <input type="text" id="fullName" name="fullName" required className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-transparent" />
                  </div>
                  <div>
                    <label htmlFor="companyName" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Company Name</label>
                    <input type="text" id="companyName" name="companyName" required className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-transparent" />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Email</label>
                  <input type="email" id="email" name="email" required className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-transparent" />
                </div>
                
                <div>
                  <label htmlFor="message" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Message</label>
                  <textarea id="message" name="message" rows={4} required className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-transparent"></textarea>
                </div>
                
                <div className="text-center">
                  <button 
                    type="submit" 
                    disabled={status === 'submitting'}
                    className="bg-agri-green hover:bg-green-600 text-white font-medium py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105 disabled:bg-gray-400 disabled:scale-100 disabled:cursor-not-allowed w-48"
                  >
                    {status === 'submitting' ? 'Submitting...' : 'Submit Inquiry'}
                  </button>
                </div>

                {status === 'error' && (
                    <p className="text-center text-red-500 mt-4">
                        {errorMessage}
                    </p>
                )}
              </form>
            )}
          </div>

          <div className="mt-12 text-center flex flex-wrap items-center justify-center gap-6">
              <a 
                  href="https://wa.me/447557785640"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105"
              >
                  <i className="fab fa-whatsapp text-xl mr-3"></i>
                  Chat on WhatsApp
              </a>
              <a
                  href="https://t.me/+447557785640"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105"
              >
                  <i className="fab fa-telegram text-xl mr-3"></i>
                  Chat on Telegram
              </a>
              <a 
                  href="mailto:mark@agriblu.co.uk"
                  className="inline-flex items-center justify-center bg-agri-blue hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105"
              >
                  <i className="fas fa-envelope text-xl mr-3"></i>
                  Email Us
              </a>
          </div>

        </div>
      </div>
    </section>
  );
};

// ===== From components/Footer.tsx =====
const Footer = () => {
  return (
    <footer className="bg-gray-300 dark:bg-gray-900 text-gray-700 dark:text-gray-300 gradient-blend-top from-dark-to-gray">
      <div className="container mx-auto px-6 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          <div>
            <div className="flex items-center justify-center md:justify-start space-x-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-agri-green to-agri-blue flex items-center justify-center">
                <i className="fas fa-seedling text-white"></i>
              </div>
              <span className="font-heading text-xl font-bold text-gray-800 dark:text-white">AgriBlu</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Revolutionizing agriculture with intelligent aeroponics for a sustainable future.
            </p>
          </div>
          <div>
            <h3 className="font-heading text-lg font-semibold text-gray-800 dark:text-white mb-4">Company Information</h3>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">AGRIBLU LIMITED</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Company number: 16481432</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">SIC: 01610 - Support activities for crop production</p>
            <address className="text-sm text-gray-600 dark:text-gray-400 mt-2 not-italic">
              Registered Address:<br />
              Unit 7 Acorn Industrial Estate,<br />
              Riverview Road, Beverley,<br />
              England, HU17 0LD
            </address>
          </div>
          <div>
            <h3 className="font-heading text-lg font-semibold text-gray-800 dark:text-white mb-4">Follow Us</h3>
            <div className="flex justify-center md:justify-start space-x-6">
              <a href="#" aria-label="Twitter" className="text-gray-500 dark:text-gray-400 hover:text-agri-green transition-transform duration-300 hover:scale-110">
                <i className="fab fa-twitter text-xl"></i>
              </a>
              <a href="#" aria-label="LinkedIn" className="text-gray-500 dark:text-gray-400 hover:text-agri-green transition-transform duration-300 hover:scale-110">
                <i className="fab fa-linkedin text-xl"></i>
              </a>
              <a href="#" aria-label="Instagram" className="text-gray-500 dark:text-gray-400 hover:text-agri-green transition-transform duration-300 hover:scale-110">
                <i className="fab fa-instagram text-xl"></i>
              </a>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-400 dark:border-gray-700 pt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>&copy; {new Date().getFullYear()} AgriBlu. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};


// ===== From components/AIAssistant.tsx =====
const ChatBubble = ({ message }: { message: Message }) => {
  const isUser = message.sender === 'user';
  return (
    <motion.div 
        className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
    >
      {!isUser && <span className="text-2xl mt-1">🌱</span>}
      <div
        className={`max-w-xs md:max-w-md rounded-2xl px-4 py-3 shadow-sm ${
          isUser 
            ? 'bg-agri-blue text-white rounded-br-none' 
            : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none'
        }`}
      >
        <p className="text-sm break-words">{message.text}</p>
      </div>
    </motion.div>
  );
};

const TypingIndicator = () => (
    <div className="flex items-start gap-2.5 animate-fade-in">
        <span className="text-2xl mt-1">🌱</span>
        <div className="bg-gray-200 dark:bg-gray-700 rounded-2xl px-4 py-3 rounded-bl-none shadow-sm">
            <div className="flex items-center space-x-1.5 h-[20px]">
                <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce [animation-delay:-.3s]"></div>
                <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce [animation-delay:-.5s]"></div>
            </div>
        </div>
    </div>
);


const AIAssistant = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: 'initial', text: "Hello! I'm AgriBot. I can answer your questions about AgriBlu's technology and sustainable farming. How can I help you?", sender: 'ai' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [chat, setChat] = useState(null);
    const chatEndRef = useRef<HTMLDivElement>(null);
    const { visibleSection } = useSection();

    const scrollToBottom = useCallback(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    },[]);

    useEffect(() => {
        if(isOpen) {
            setTimeout(scrollToBottom, 100);
        }
    }, [messages, isOpen, scrollToBottom]);
    
    useEffect(() => {
        if (isOpen && !chat) {
            setChat(createChat());
        }
    }, [isOpen, chat]);

    const SUGGESTED_PROMPTS: { [key: string]: string[] } = {
        'home': ["What is AgriBlu?", "What problem does AgriBlu solve?", "Tell me about CEA farming."],
        'why': ["Explain the energy problem in vertical farming.", "How much energy does AgriBlu save?", "Why is energy efficiency important?"],
        'technology': ["How does mist delivery work?", "What kind of data do you monitor?", "What makes the system 'intelligent'?"],
        'benefits': ["What are the main benefits?", "How much water is saved?", "Explain the faster growth benefit."],
        'contact': ["How do I request a demo?", "Can I partner with AgriBlu?"],
        'default': ["What is aeroponics?", "Is vertical farming sustainable?", "Tell me a fun fact about plants."]
    };

    const handleSendMessage = useCallback(async (messageText: string) => {
        if (!messageText.trim() || isLoading || !chat) return;

        const userMessage: Message = { id: Date.now().toString(), text: messageText, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);
        
        try {
            const stream = await (chat as any).sendMessageStream({ message: messageText });
            
            let aiResponseText = '';
            let aiMessageId = '';

            for await (const chunk of stream) {
                aiResponseText += chunk.text;
                if (!aiMessageId) {
                    aiMessageId = `${Date.now()}-ai`;
                     setMessages(prev => [...prev.filter(m => m.id !== 'thinking'), { id: aiMessageId, text: aiResponseText, sender: 'ai' }]);
                } else {
                     setMessages(prev => prev.map(m => 
                        m.id === aiMessageId ? { ...m, text: aiResponseText } : m
                    ));
                }
            }
        } catch (error) {
            console.error("Error sending message:", error);
            const errorMessage: Message = { id: `${Date.now()}-err`, text: "Sorry, I couldn't connect to my brain right now. Please try again later.", sender: 'ai' };
            setMessages(prev => [...prev.filter(m => m.id !== 'thinking'), errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [chat, isLoading]);
    
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        handleSendMessage(input);
        setInput('');
    };
    
    const handlePromptClick = (prompt: string) => {
        setInput(prompt);
        handleSendMessage(prompt);
        setInput('');
    }

    const currentPrompts = SUGGESTED_PROMPTS[visibleSection] || SUGGESTED_PROMPTS.default;

    return (
        <>
            <div className="fixed bottom-6 right-6 z-50">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="bg-agri-blue text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center hover:bg-cyan-500 transition-transform duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-cyan-300 dark:focus:ring-offset-agri-dark"
                    aria-label="Toggle AI Assistant"
                >
                     <AnimatePresence>
                        <motion.span
                            key={isOpen ? 'close' : 'chat'}
                            className="text-3xl absolute"
                            initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            exit={{ opacity: 0, scale: 0.5, rotate: 90 }}
                            transition={{ duration: 0.3 }}
                        >
                            {isOpen ? '✕' : '💬'}
                        </motion.span>
                     </AnimatePresence>
                </button>
            </div>
            
            <AnimatePresence>
            {isOpen && (
                <motion.div 
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.95 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="fixed bottom-24 right-6 w-[calc(100vw-3rem)] max-w-sm h-[60vh] max-h-[500px] z-50 bg-white dark:bg-brand-gray-darker rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700"
                >
                    <header className="p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                        <h3 className="font-bold text-gray-800 dark:text-white text-lg flex items-center gap-2">
                           <span className="text-2xl">🌱</span> AgriBot Assistant
                        </h3>
                    </header>

                    <main className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50 dark:bg-brand-gray-darker">
                       <AnimatePresence>
                            {messages.map(msg => <ChatBubble key={msg.id} message={msg} />)}
                        </AnimatePresence>
                        
                        {isLoading && <TypingIndicator />}
                        <div ref={chatEndRef} />

                        {messages.length === 1 && !isLoading && (
                            <div className="animate-fade-in mt-4 border-t border-gray-200 dark:border-gray-600 pt-3">
                              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Suggestions for you:</p>
                              <div className="flex flex-wrap gap-2">
                                  {currentPrompts.map(prompt => (
                                      <button 
                                        key={prompt} 
                                        onClick={() => handlePromptClick(prompt)}
                                        className="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                                      >
                                        {prompt}
                                      </button>
                                  ))}
                              </div>
                            </div>
                        )}
                    </main>

                    <footer className="p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex-shrink-0">
                        <form onSubmit={handleSubmit} className="flex items-center gap-2">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask about farming..."
                                className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-agri-blue border-transparent"
                                disabled={isLoading}
                                aria-label="Chat input"
                            />
                            <button type="submit" disabled={isLoading || !input.trim()} className="bg-agri-blue text-white rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 disabled:bg-gray-400 dark:disabled:bg-gray-500 disabled:cursor-not-allowed hover:bg-cyan-500 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agri-blue" aria-label="Send message">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                            </button>
                        </form>
                    </footer>
                </motion.div>
            )}
            </AnimatePresence>
        </>
    );
};

// ===== From App.tsx =====
const App = () => {
  return (
    <div className="font-body relative bg-white dark:bg-agri-dark text-gray-800 dark:text-gray-200">
      <Header />
      <main>
        <Hero />
        <Why />
        <Technology />
        <Benefits />
        <Contact />
      </main>
      <Footer />
      <AIAssistant />
    </div>
  );
};

// ===== ROOT RENDER =====
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ThemeProvider>
        <SectionProvider>
            <App />
        </SectionProvider>
    </ThemeProvider>
  </React.StrictMode>
);
```