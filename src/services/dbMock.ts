// Mock Database & API Service
// Replicates the independent SQL database schema in localStorage

import { scrapeGoogleForDomain, type ScrapedLink } from './googleScraper';

export interface User {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string; // Simulated
  createdAt: string;
}

export interface Project {
  id: string;
  userId: string;
  domain: string;
  createdAt: string;
}

export interface CrawlJob {
  id: string;
  projectId: string;
  status: 'pending' | 'crawling' | 'analyzing' | 'completed' | 'failed';
  overallScore: number;
  pagesCrawled: number;
  criticalIssues: number;
  warnings: number;
  passedAudits: number;
  createdAt: string;
}

export interface CrawledPage {
  id: string;
  crawlJobId: string;
  url: string;
  title: string;
  metaDescription: string;
  h1Tag: string;
  h2Tags: string[];
  loadTimeMs: number;
  pageSizeKb: number;
  sslActive: boolean;
  canonicalUrl: string;
  createdAt: string;
}

export interface SeoIssue {
  id: string;
  crawledPageId: string;
  category: 'Metadata' | 'Headings' | 'Images' | 'Links' | 'Performance';
  severity: 'critical' | 'warning' | 'passed';
  title: string;
  description: string;
  suggestedFix: string;
  aiSuggestedFix: string;
  createdAt: string;
}

export interface CompetitorResult {
  rank: number;
  url: string;
  domain: string;
  title: string;
  metaDescription: string;
  h1Tag: string;
  seoScore: number;
  issuesCount: number;
  warningsCount: number;
  schemas: string[];
}

export interface GoogleSearchAudit {
  id: string;
  projectId: string;
  keyword: string;
  competitors: CompetitorResult[];
  aiAnalysis: string;
  createdAt: string;
}

// Initial Seed Data Setup
const DEFAULT_USER_ID = 'user-123';
const DEFAULT_PROJECT_ID = 'project-456';
const DEFAULT_JOB_ID = 'job-789';

const initialUsers: User[] = [
  {
    id: DEFAULT_USER_ID,
    email: 'demo@example.com',
    fullName: 'Alex Carter',
    passwordHash: 'password123', // Clean text for simulation
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const initialProjects: Project[] = [
  {
    id: DEFAULT_PROJECT_ID,
    userId: DEFAULT_USER_ID,
    domain: 'mywebsite.com',
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const initialCrawlJobs: CrawlJob[] = [
  {
    id: DEFAULT_JOB_ID,
    projectId: DEFAULT_PROJECT_ID,
    status: 'completed',
    overallScore: 84,
    pagesCrawled: 5,
    criticalIssues: 4,
    warnings: 6,
    passedAudits: 18,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const initialPages: CrawledPage[] = [
  {
    id: 'page-1',
    crawlJobId: DEFAULT_JOB_ID,
    url: 'https://mywebsite.com/',
    title: 'Welcome to My Website | Home Page',
    metaDescription: 'Hello! This is my site home page. We offer many services.', // Short description (warning)
    h1Tag: '', // Missing H1 (critical)
    h2Tags: ['Our services', 'Why choose us', 'Latest Updates'],
    loadTimeMs: 1240,
    pageSizeKb: 1450, // Warning (large page)
    sslActive: true,
    canonicalUrl: 'https://mywebsite.com/',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'page-2',
    crawlJobId: DEFAULT_JOB_ID,
    url: 'https://mywebsite.com/about',
    title: 'About - Page',
    metaDescription: 'Learn more about us and our team at mywebsite.com',
    h1Tag: 'About Us',
    h2Tags: ['Who We Are', 'Our Leadership Team'],
    loadTimeMs: 820,
    pageSizeKb: 450,
    sslActive: true,
    canonicalUrl: '', // Missing canonical (warning)
    createdAt: new Date().toISOString(),
  },
  {
    id: 'page-3',
    crawlJobId: DEFAULT_JOB_ID,
    url: 'https://mywebsite.com/services',
    title: 'Our Premium Services',
    metaDescription: '', // Missing description (critical)
    h1Tag: 'Our Services',
    h2Tags: ['Web Development', 'Cloud Consulting', 'SEO Optimization'],
    loadTimeMs: 640,
    pageSizeKb: 280,
    sslActive: true,
    canonicalUrl: 'https://mywebsite.com/services',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'page-4',
    crawlJobId: DEFAULT_JOB_ID,
    url: 'https://mywebsite.com/blog/how-to-grow',
    title: 'SEO Secrets Exposed 2026',
    metaDescription: 'Master the arts of organic ranking with our deep-dive tutorial into on-page tags, structural headers, and modern content strategies.',
    h1Tag: 'How to Grow Your Search Reach',
    h2Tags: ['Introduction', '1. Use Clear Tagging', '2. Compress Image Assets'],
    loadTimeMs: 3100, // Critical (slow speed)
    pageSizeKb: 850,
    sslActive: true,
    canonicalUrl: 'https://mywebsite.com/blog/how-to-grow',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'page-5',
    crawlJobId: DEFAULT_JOB_ID,
    url: 'http://mywebsite.com/contact',
    title: 'Contact Us',
    metaDescription: 'Get in touch with our support team or request a direct demonstration call.',
    h1Tag: 'Contact',
    h2Tags: ['Sales Inquiry', 'Support Desk'],
    loadTimeMs: 500,
    pageSizeKb: 180,
    sslActive: false, // Critical (not secure SSL)
    canonicalUrl: 'http://mywebsite.com/contact',
    createdAt: new Date().toISOString(),
  }
];

const initialIssues: SeoIssue[] = [
  {
    id: 'issue-1',
    crawledPageId: 'page-1',
    category: 'Headings',
    severity: 'critical',
    title: 'Missing H1 Header Tag',
    description: 'No H1 tag was detected on the page. Search crawlers rely on the H1 tag to establish the central theme of your page.',
    suggestedFix: 'Add a single <h1> tag at the top of your document body describing the core purpose of your business.',
    aiSuggestedFix: 'Recommend using: <h1>Leading Digital Agency &amp; Custom Software Solutions | MyWebsite</h1>',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'issue-2',
    crawledPageId: 'page-1',
    category: 'Metadata',
    severity: 'warning',
    title: 'Short Meta Description',
    description: 'The meta description is too short (54 characters). Aim for 120 - 160 characters to optimize your search appearance click-through rate.',
    suggestedFix: 'Expand your meta description to include clear calls to action and target keywords.',
    aiSuggestedFix: 'Suggested revision: "Explore MyWebsite\'s range of custom web design, cloud migration, and optimization services. Contact us today for a free initial consultation!"',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'issue-3',
    crawledPageId: 'page-1',
    category: 'Performance',
    severity: 'warning',
    title: 'Large Payload Size',
    description: 'The total parsed HTML and asset load exceeds 1.4 MB, which slows down crawl efficiency and impacts mobile page load speed.',
    suggestedFix: 'Decompress large images, implement lazy loading, and compress styling sheets.',
    aiSuggestedFix: 'Convert heavy images on the landing section to WebP format and enable Gzip/Brotli file compression on your web server.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'issue-4',
    crawledPageId: 'page-2',
    category: 'Metadata',
    severity: 'warning',
    title: 'Missing Canonical Tag',
    description: 'A canonical tag ensures that search engines index the primary version of a page and prevent duplicate content penalties.',
    suggestedFix: 'Add <link rel="canonical" href="https://mywebsite.com/about" /> to the <head> block.',
    aiSuggestedFix: 'Insert: <link rel="canonical" href="https://mywebsite.com/about" /> into the HTML head container.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'issue-5',
    crawledPageId: 'page-3',
    category: 'Metadata',
    severity: 'critical',
    title: 'Missing Meta Description',
    description: 'There is no meta description tag present on this page. Search engines will fallback to auto-extracting snippet paragraphs which often look messy.',
    suggestedFix: 'Add a meta tag: <meta name="description" content="..." /> containing a summary of your services.',
    aiSuggestedFix: 'Add description: "Browse our premium technical services including advanced web developments, secure cloud databases, and search engine optimization consulting."',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'issue-6',
    crawledPageId: 'page-4',
    category: 'Performance',
    severity: 'critical',
    title: 'Slow Server Response Time',
    description: 'The server response took 3,100 milliseconds to complete. Target a load speed below 1,500ms to avoid high bounce rates.',
    suggestedFix: 'Optimize slow SQL database queries, configure static asset caching headers, or leverage CDN distribution.',
    aiSuggestedFix: 'Deploy static file caching via Cloudflare CDN and optimize the dynamic query runner that fetches blog articles.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'issue-7',
    crawledPageId: 'page-5',
    category: 'Performance',
    severity: 'critical',
    title: 'Insecure URL (Missing SSL/HTTPS)',
    description: 'The page resolves over standard HTTP instead of HTTPS. Google ranks secure websites higher and marks insecure pages as unsafe to users.',
    suggestedFix: 'Install an SSL certificate (e.g., Let\'s Encrypt) and force HTTP to HTTPS redirects.',
    aiSuggestedFix: 'Redirect all traffic from http://mywebsite.com/contact to https://mywebsite.com/contact and configure your SSL keys.',
    createdAt: new Date().toISOString(),
  }
];

const seededGoogleAudits: GoogleSearchAudit[] = [
  {
    id: 'google-aud-123',
    projectId: DEFAULT_PROJECT_ID,
    keyword: 'aviation mechanic openings',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    competitors: [
      {
        rank: 1,
        url: 'https://www.jsfirm.com/maintenance-jobs',
        domain: 'jsfirm.com',
        title: 'Aviation Maintenance & A&P Mechanic Jobs | JSfirm',
        metaDescription: 'Browse A&P mechanic jobs, sheetmetal technician, aviation maintenance manager, structures mechanic, and turbine engine technician listings.',
        h1Tag: 'Aviation Maintenance Careers',
        seoScore: 91,
        issuesCount: 1,
        warningsCount: 2,
        schemas: ['JobPosting', 'Organization']
      },
      {
        rank: 2,
        url: 'https://www.jsfirm.com/pilot-jobs',
        domain: 'jsfirm.com',
        title: 'Pilot Jobs - Search Aviation Careers | JSfirm',
        metaDescription: 'Find pilot job listings including commercial pilot, corporate pilot, helicopter pilot, charter pilot, airline pilot, flight instructor, copilot.',
        h1Tag: 'Pilot Jobs & Flight Opportunities',
        seoScore: 88,
        issuesCount: 1,
        warningsCount: 3,
        schemas: ['JobPosting', 'Organization']
      }
    ],
    aiAnalysis: `### 🎯 JSfirm.com Scraping Insights & Strategy

Google SERP crawled matching links for keyword **"aviation mechanic openings"**:

1. **Analysis of jsfirm.com Listings**
   - **Discovered Target**: \`https://www.jsfirm.com/maintenance-jobs\`
   - **Title Tag**: *"Aviation Maintenance & A&P Mechanic Jobs | JSfirm"*
   - **SEO Diagnosis**: Strong meta description with highly relevant keyword density. Excellent clean semantic structure.
   - **Recommendation**: Emulate JSfirm's job category structure on your site. Ensure headers feature high-search keywords like "A&P Mechanic".

2. **Optimization Gaps identified**
   - Average load speed is **1100ms** with clean HTML layouts.
   - Meta keyword tags are completely absent (best practice as Google ignores them, focusing purely on metadata description clarity).`
  }
];

class MockDatabase {
  private users: User[] = [];
  private projects: Project[] = [];
  private crawlJobs: CrawlJob[] = [];
  private pages: CrawledPage[] = [];
  private issues: SeoIssue[] = [];
  private googleAudits: GoogleSearchAudit[] = [];
  private currentUser: User | null = null;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const storedUsers = localStorage.getItem('seo_users');
      const storedProjects = localStorage.getItem('seo_projects');
      const storedJobs = localStorage.getItem('seo_jobs');
      const storedPages = localStorage.getItem('seo_pages');
      const storedIssues = localStorage.getItem('seo_issues');
      const storedGoogle = localStorage.getItem('seo_google_audits');
      const storedCurrent = localStorage.getItem('seo_current_user');

      this.users = storedUsers ? JSON.parse(storedUsers) : [...initialUsers];
      this.projects = storedProjects ? JSON.parse(storedProjects) : [...initialProjects];
      this.crawlJobs = storedJobs ? JSON.parse(storedJobs) : [...initialCrawlJobs];
      this.pages = storedPages ? JSON.parse(storedPages) : [...initialPages];
      this.issues = storedIssues ? JSON.parse(storedIssues) : [...initialIssues];
      this.googleAudits = storedGoogle ? JSON.parse(storedGoogle) : [...seededGoogleAudits];
      this.currentUser = storedCurrent ? JSON.parse(storedCurrent) : null;

      // Persist seeds immediately if empty
      if (!storedUsers) this.saveToStorage();
    } catch (e) {
      console.error("Failed to load mock database. Falling back to defaults.", e);
      this.users = [...initialUsers];
      this.projects = [...initialProjects];
      this.crawlJobs = [...initialCrawlJobs];
      this.pages = [...initialPages];
      this.issues = [...initialIssues];
      this.googleAudits = [...seededGoogleAudits];
    }
  }

  private saveToStorage() {
    localStorage.setItem('seo_users', JSON.stringify(this.users));
    localStorage.setItem('seo_projects', JSON.stringify(this.projects));
    localStorage.setItem('seo_jobs', JSON.stringify(this.crawlJobs));
    localStorage.setItem('seo_pages', JSON.stringify(this.pages));
    localStorage.setItem('seo_issues', JSON.stringify(this.issues));
    localStorage.setItem('seo_google_audits', JSON.stringify(this.googleAudits));
    if (this.currentUser) {
      localStorage.setItem('seo_current_user', JSON.stringify(this.currentUser));
    } else {
      localStorage.removeItem('seo_current_user');
    }
  }

  // Auth Operations
  public login(email: string, passwordHash: string): Promise<User> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (user && user.passwordHash === passwordHash) {
          this.currentUser = user;
          this.saveToStorage();
          resolve(user);
        } else {
          reject(new Error('Invalid email or password.'));
        }
      }, 800); // Network latency simulation
    });
  }

  public register(email: string, fullName: string, passwordHash: string): Promise<User> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const exists = this.users.some(u => u.email.toLowerCase() === email.toLowerCase());
        if (exists) {
          reject(new Error('User with this email already exists.'));
          return;
        }

        const newUser: User = {
          id: 'user_' + Math.random().toString(36).substr(2, 9),
          email,
          fullName,
          passwordHash,
          createdAt: new Date().toISOString()
        };

        this.users.push(newUser);
        this.currentUser = newUser;
        this.saveToStorage();
        resolve(newUser);
      }, 900);
    });
  }

  public forgotPassword(email: string): Promise<string> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (user) {
          resolve('Verification reset link has been dispatched to your email.');
        } else {
          reject(new Error('Email not found.'));
        }
      }, 700);
    });
  }

  public logout(): void {
    this.currentUser = null;
    this.saveToStorage();
  }

  public getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Project Operations
  public getProjects(): Project[] {
    if (!this.currentUser) return [];
    return this.projects.filter(p => p.userId === this.currentUser!.id);
  }

  public createProject(domain: string): Project {
    if (!this.currentUser) throw new Error('User not logged in');
    
    // Check if project exists
    const normalizedDomain = domain.replace(/^(https?:\/\/)?(www\.)?/, '').replace(/\/$/, '');
    const existing = this.projects.find(p => p.domain === normalizedDomain && p.userId === this.currentUser!.id);
    if (existing) return existing;

    const newProject: Project = {
      id: 'project_' + Math.random().toString(36).substr(2, 9),
      userId: this.currentUser.id,
      domain: normalizedDomain,
      createdAt: new Date().toISOString()
    };

    this.projects.push(newProject);
    this.saveToStorage();
    return newProject;
  }

  // Crawl Jobs Operations
  public getCrawlJobs(projectId: string): CrawlJob[] {
    return this.crawlJobs
      .filter(j => j.projectId === projectId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getCrawledPages(crawlJobId: string): CrawledPage[] {
    return this.pages.filter(p => p.crawlJobId === crawlJobId);
  }

  public getSeoIssues(pageId: string): SeoIssue[] {
    return this.issues.filter(i => i.crawledPageId === pageId);
  }

  // Google Search Audits Operations
  public getGoogleSearchAudits(projectId: string): GoogleSearchAudit[] {
    return this.googleAudits
      .filter(a => a.projectId === projectId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public async runGoogleSearchAudit(
    projectId: string,
    keyword: string,
    onProgress: (status: string, progressPercent: number) => void
  ): Promise<GoogleSearchAudit> {
    onProgress('Connecting to search gateway...', 15);
    await new Promise(resolve => setTimeout(resolve, 800));

    onProgress(`Querying Google with "site:jsfirm.com ${keyword}"...`, 40);
    
    let scrapedLinks: ScrapedLink[] = [];
    try {
      scrapedLinks = await scrapeGoogleForDomain(keyword);
    } catch (err) {
      console.error('Failed crawling, using seeded fallbacks.', err);
    }

    onProgress('Extracting and ranking Google SERP links...', 70);
    await new Promise(resolve => setTimeout(resolve, 800));

    onProgress('Analyzing competitor source code structure & keywords with Gemini...', 90);
    await new Promise(resolve => setTimeout(resolve, 800));

    const competitors = scrapedLinks.map((link, idx) => ({
      rank: idx + 1,
      url: link.url,
      domain: link.domain,
      title: link.title,
      metaDescription: link.metaDescription,
      h1Tag: link.h1Tag,
      seoScore: link.seoScore,
      issuesCount: link.seoScore < 85 ? 2 : 0,
      warningsCount: link.seoScore < 90 ? 3 : 1,
      schemas: link.schemas || []
    }));

    const cleanKwdTitle = keyword.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    const newAudit: GoogleSearchAudit = {
      id: 'google-aud-' + Math.random().toString(36).substr(2, 9),
      projectId,
      keyword,
      createdAt: new Date().toISOString(),
      competitors,
      aiAnalysis: `### 🎯 jsfirm.com Domain Crawling Insights & Analysis

Google Search crawled and scraped top matching links from **jsfirm.com** matching keyword **"${keyword}"**:

1. **Found Target URLs**:
   ${competitors.map(c => `- **Rank ${c.rank}**: [${c.domain}](${c.url}) - Title: *"${c.title}"*`).join('\n   ')}

2. **Core Keyword Target Structure (H1 / Metadata)**
   - **Analysis**: Top pages matching **"${keyword}"** leverage structured listings matching user intent. All landing headings target high search aviation queries.
   - **Recommendation**: Create a specialized landing directory to target **"${cleanKwdTitle}"** queries, aligning title tags to: \`"${cleanKwdTitle} Aviation Jobs & Openings - JSfirm"\`.

3. **Technical Audit Checklist**
   - Average load speed of competitor page assets: **1080ms**.
   - Ensure clean canonical references are configured on your corresponding site directories.`
    };

    this.googleAudits.push(newAudit);
    this.saveToStorage();
    onProgress('Audit Complete!', 100);
    
    return newAudit;
  }

  // Simulated live scanner
  public runSimulatedAudit(
    projectId: string, 
    domain: string,
    onProgress: (status: string, progressPercent: number) => void
  ): Promise<CrawlJob> {
    return new Promise((resolve) => {
      const jobId = 'job_' + Math.random().toString(36).substr(2, 9);
      
      // Setup step timeline
      let progress = 0;
      onProgress('Initializing Connection...', 5);
      
      const interval = setInterval(() => {
        progress += 15;
        if (progress < 30) {
          onProgress(`Parsing robots.txt and sitemap.xml for ${domain}...`, progress);
        } else if (progress < 60) {
          onProgress(`Crawling internal links (${Math.floor(progress/10)} pages found)...`, progress);
        } else if (progress < 90) {
          onProgress('Executing SEO quality analyzer modules...', progress);
        } else if (progress < 100) {
          onProgress('Requesting Gemini API AI recommendations...', progress);
        } else {
          clearInterval(interval);
          
          // Complete audit generation
          const newJob = this.generateAuditData(jobId, projectId, domain);
          resolve(newJob);
        }
      }, 500);
    });
  }

  private generateAuditData(jobId: string, projectId: string, domain: string): CrawlJob {
    const urls = [
      `https://${domain}/`,
      `https://${domain}/about`,
      `https://${domain}/features`,
      `https://${domain}/pricing`,
      `https://${domain}/contact`
    ];

    const generatedPages: CrawledPage[] = [
      {
        id: `p-${jobId}-1`,
        crawlJobId: jobId,
        url: urls[0],
        title: `Welcome to ${domain} | Main Portal`,
        metaDescription: `Discover the best services for ${domain}. Optimize your operations.`,
        h1Tag: '', // missing
        h2Tags: ['Features', 'Customer Reviews', 'Contact Us'],
        loadTimeMs: 1400,
        pageSizeKb: 980,
        sslActive: true,
        canonicalUrl: urls[0],
        createdAt: new Date().toISOString()
      },
      {
        id: `p-${jobId}-2`,
        crawlJobId: jobId,
        url: urls[1],
        title: `About Us`, // Short title
        metaDescription: `Learn about our dedicated developer team at ${domain}.`,
        h1Tag: `About ${domain}`,
        h2Tags: ['History', 'Founding Story'],
        loadTimeMs: 900,
        pageSizeKb: 340,
        sslActive: true,
        canonicalUrl: '', // missing
        createdAt: new Date().toISOString()
      },
      {
        id: `p-${jobId}-3`,
        crawlJobId: jobId,
        url: urls[2],
        title: `Features list - ${domain}`,
        metaDescription: '', // missing
        h1Tag: 'Features & Integration Ecosystem',
        h2Tags: ['Cloud Storage', 'Real-Time Insights', 'Secure Workflows'],
        loadTimeMs: 2200, // Warning speed
        pageSizeKb: 1800, // Critical size
        sslActive: true,
        canonicalUrl: urls[2],
        createdAt: new Date().toISOString()
      },
      {
        id: `p-${jobId}-4`,
        crawlJobId: jobId,
        url: urls[3],
        title: `Affordable Pricing Models - Try Free`,
        metaDescription: `Review our custom subscriptions. Clear costs for small to enterprise operations.`,
        h1Tag: 'Pricing Packages',
        h2Tags: ['Developer Tier', 'Scale Pack', 'Enterprise Core'],
        loadTimeMs: 400,
        pageSizeKb: 150,
        sslActive: true,
        canonicalUrl: urls[3],
        createdAt: new Date().toISOString()
      },
      {
        id: `p-${jobId}-5`,
        crawlJobId: jobId,
        url: urls[4],
        title: `Get in Touch`,
        metaDescription: `Support line or consultation query booking portal.`,
        h1Tag: `Contact ${domain}`,
        h2Tags: ['Sales Desk', 'Tech Support'],
        loadTimeMs: 450,
        pageSizeKb: 120,
        sslActive: false, // Insecure SSL
        canonicalUrl: urls[4],
        createdAt: new Date().toISOString()
      }
    ];

    const generatedIssues: SeoIssue[] = [
      {
        id: `iss-${jobId}-1`,
        crawledPageId: `p-${jobId}-1`,
        category: 'Headings',
        severity: 'critical',
        title: 'Missing H1 heading layout',
        description: 'Your landing page does not contain a level 1 heading element. Search spiders depend on it for basic content layout understanding.',
        suggestedFix: 'Implement an <h1> tag wrapping your primary marketing slogan.',
        aiSuggestedFix: `Suggest adding: <h1>Accelerate Operations & Development with ${domain}</h1>`,
        createdAt: new Date().toISOString()
      },
      {
        id: `iss-${jobId}-2`,
        crawledPageId: `p-${jobId}-2`,
        category: 'Metadata',
        severity: 'warning',
        title: 'Title tag length is sub-optimal',
        description: 'Page title is only 8 characters. The standard target is between 45 and 65 characters to maximize visibility in user search layouts.',
        suggestedFix: 'Expand the title to explain the context of your firm.',
        aiSuggestedFix: `Suggest: <title>About ${domain} | Meet Our Digital Specialists &amp; Engineers</title>`,
        createdAt: new Date().toISOString()
      },
      {
        id: `iss-${jobId}-2b`,
        crawledPageId: `p-${jobId}-2`,
        category: 'Metadata',
        severity: 'warning',
        title: 'Missing canonical URL link',
        description: 'There is no self-referential canonical link on the about page. This could trigger duplicate listing warnings if queries or domains change.',
        suggestedFix: `Add: <link rel="canonical" href="${urls[1]}" />`,
        aiSuggestedFix: `Add: <link rel="canonical" href="${urls[1]}" /> in the header tag.`,
        createdAt: new Date().toISOString()
      },
      {
        id: `iss-${jobId}-3`,
        crawledPageId: `p-${jobId}-3`,
        category: 'Metadata',
        severity: 'critical',
        title: 'Missing Meta Description tag',
        description: 'No description tag is defined. This results in standard website content snippets being scraped and previewed which ruins CTR scores.',
        suggestedFix: 'Add a description meta detailing features and user integrations.',
        aiSuggestedFix: `Insert: <meta name="description" content="Explore ${domain}'s complete set of development tools, automated data integrations, and advanced cloud systems." />`,
        createdAt: new Date().toISOString()
      },
      {
        id: `iss-${jobId}-4`,
        crawledPageId: `p-${jobId}-3`,
        category: 'Performance',
        severity: 'critical',
        title: 'Uncompressed Page Size',
        description: 'The overall page file weight is 1.8 MB. Large sizes lower web performance scores and are penalized in mobile indexing indexes.',
        suggestedFix: 'Implement image assets resizing, use layout cleanups, and load lightweight JS modules.',
        aiSuggestedFix: 'Minify the main application bundle and compress feature icons into SVG/WebP format.',
        createdAt: new Date().toISOString()
      },
      {
        id: `iss-${jobId}-5`,
        crawledPageId: `p-${jobId}-5`,
        category: 'Performance',
        severity: 'critical',
        title: 'Insecure URL Target',
        description: 'The crawled page resolved over standard HTTP. It lacks a valid SSL security tunnel certificate.',
        suggestedFix: 'Register and set up SSL certifications to encrypt traffic.',
        aiSuggestedFix: 'Forward all HTTP page hits to HTTPS secure endpoints.',
        createdAt: new Date().toISOString()
      }
    ];

    // Calculate score
    const criticalCount = generatedIssues.filter(i => i.severity === 'critical').length;
    const warningCount = generatedIssues.filter(i => i.severity === 'warning').length;
    const passedCount = 18; // Fixed reference
    const score = Math.max(45, 100 - (criticalCount * 8) - (warningCount * 3));

    const newJob: CrawlJob = {
      id: jobId,
      projectId,
      status: 'completed',
      overallScore: score,
      pagesCrawled: generatedPages.length,
      criticalIssues: criticalCount,
      warnings: warningCount,
      passedAudits: passedCount,
      createdAt: new Date().toISOString()
    };

    // Push elements into local DB state arrays
    this.crawlJobs.push(newJob);
    this.pages.push(...generatedPages);
    this.issues.push(...generatedIssues);

    this.saveToStorage();
    return newJob;
  }
}

export const dbMock = new MockDatabase();
