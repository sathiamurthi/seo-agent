import React, { useState, useEffect } from 'react';
import { 
  dbMock, 
  type User, 
  type Project, 
  type CrawlJob, 
  type CrawledPage, 
  type SeoIssue,
  type GoogleSearchAudit,
  type CompetitorResult
} from '../services/dbMock';
import { 
  Plus, ShieldAlert, AlertTriangle, CheckCircle, Globe, 
  Layers, RefreshCw, LogOut, ArrowRight, User as UserIcon,
  ChevronsUpDown, Cpu, Settings, ExternalLink, Search, Target, ListOrdered
} from 'lucide-react';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [newDomain, setNewDomain] = useState('');
  
  // Tab control
  const [activeTab, setActiveTab] = useState<'sitemap' | 'google'>('sitemap');

  // Sitemap Audit states
  const [jobs, setJobs] = useState<CrawlJob[]>([]);
  const [selectedJob, setSelectedJob] = useState<CrawlJob | null>(null);
  const [pages, setPages] = useState<CrawledPage[]>([]);
  const [selectedPage, setSelectedPage] = useState<CrawledPage | null>(null);
  const [issues, setIssues] = useState<SeoIssue[]>([]);
  
  // Google Search Competitor states
  const [googleAudits, setGoogleAudits] = useState<GoogleSearchAudit[]>([]);
  const [selectedGoogleAudit, setSelectedGoogleAudit] = useState<GoogleSearchAudit | null>(null);
  const [keywordInput, setKeywordInput] = useState('');
  const [selectedCompetitor, setSelectedCompetitor] = useState<CompetitorResult | null>(null);

  // Sitemap filters
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'critical' | 'warning' | 'passed'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  
  // Scan status states
  const [isScanning, setIsScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState('');
  const [scanProgress, setScanProgress] = useState(0);

  const [isGoogleScanning, setIsGoogleScanning] = useState(false);
  const [googleScanStatus, setGoogleScanStatus] = useState('');
  const [googleScanProgress, setGoogleScanProgress] = useState(0);

  const resetProgressStates = () => {
    setIsScanning(false);
    setIsGoogleScanning(false);
  };

  // Load projects on startup
  useEffect(() => {
    const list = dbMock.getProjects();
    setProjects(list);
    if (list.length > 0) {
      setSelectedProject(list[0]);
    }
  }, [user]);

  // Load project items (Crawl jobs & Google Audits) when selected project changes
  useEffect(() => {
    setSelectedCompetitor(null);
    if (selectedProject) {
      // 1. Load Crawls
      const projectJobs = dbMock.getCrawlJobs(selectedProject.id);
      setJobs(projectJobs);
      if (projectJobs.length > 0) {
        setSelectedJob(projectJobs[0]);
      } else {
        setSelectedJob(null);
      }

      // 2. Load Google Audits
      const projectGoogleAudits = dbMock.getGoogleSearchAudits(selectedProject.id);
      setGoogleAudits(projectGoogleAudits);
      if (projectGoogleAudits.length > 0) {
        setSelectedGoogleAudit(projectGoogleAudits[0]);
      } else {
        setSelectedGoogleAudit(null);
      }
    }
  }, [selectedProject]);

  // Load pages and issues when job changes
  useEffect(() => {
    if (selectedJob) {
      const jobPages = dbMock.getCrawledPages(selectedJob.id);
      setPages(jobPages);
      if (jobPages.length > 0) {
        setSelectedPage(jobPages[0]);
      } else {
        setSelectedPage(null);
      }
    } else {
      setPages([]);
      setSelectedPage(null);
    }
  }, [selectedJob]);

  // Load issues when page changes
  useEffect(() => {
    if (selectedPage) {
      const pageIssues = dbMock.getSeoIssues(selectedPage.id);
      setIssues(pageIssues);
    } else {
      setIssues([]);
    }
  }, [selectedPage]);

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;

    try {
      const cleanDomain = newDomain
        .replace(/^(https?:\/\/)?(www\.)?/, '')
        .replace(/\/$/, '')
        .trim();
      
      const proj = dbMock.createProject(cleanDomain);
      const updated = dbMock.getProjects();
      setProjects(updated);
      setSelectedProject(proj);
      setNewDomain('');
    } catch (err) {
      alert('Error creating project');
    }
  };

  const handleTriggerAudit = async () => {
    if (!selectedProject) return;

    setIsScanning(true);
    setScanProgress(0);
    setScanStatus('Initializing scan...');

    try {
      const completedJob = await dbMock.runSimulatedAudit(
        selectedProject.id,
        selectedProject.domain,
        (status, progress) => {
          setScanStatus(status);
          setScanProgress(progress);
        }
      );

      // Refresh sitemap crawls list
      const projectJobs = dbMock.getCrawlJobs(selectedProject.id);
      setJobs(projectJobs);
      setSelectedJob(completedJob);
    } catch (err) {
      console.error("Scan error", err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleTriggerGoogleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !keywordInput.trim()) return;

    setIsGoogleScanning(true);
    setGoogleScanProgress(0);
    setGoogleScanStatus('Initiating query connection...');

    try {
      const audit = await dbMock.runGoogleSearchAudit(
        selectedProject.id,
        keywordInput,
        (status, progress) => {
          setGoogleScanStatus(status);
          setGoogleScanProgress(progress);
        }
      );

      // Refresh audits list
      const projectGoogleAudits = dbMock.getGoogleSearchAudits(selectedProject.id);
      setGoogleAudits(projectGoogleAudits);
      setSelectedGoogleAudit(audit);
      setKeywordInput('');
    } catch (err) {
      console.error("Google audit error", err);
    } finally {
      setIsGoogleScanning(false);
    }
  };

  const categories = ['All', 'Metadata', 'Headings', 'Images', 'Links', 'Performance'];

  const filteredIssues = issues.filter(issue => {
    const sevMatch = filterSeverity === 'all' || issue.severity === filterSeverity;
    const catMatch = filterCategory === 'All' || issue.category === filterCategory;
    return sevMatch && catMatch;
  });

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      
      {/* 1. SIDEBAR Navigation */}
      <aside className="w-full md:w-64 glass-panel border-r border-slate-800 flex flex-col justify-between shrink-0">
        <div>
          {/* Brand header */}
          <div className="p-5 border-b border-slate-800 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-gradient-teal-cyan rounded-lg">
                <Cpu className="h-5 w-5 text-slate-950 font-bold" />
              </span>
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                OptiRank AI
              </span>
            </div>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700">v1.2</span>
          </div>

          {/* User badge */}
          <div className="p-4 border-b border-slate-800 flex items-center gap-3">
            <div className="h-9 w-9 bg-slate-800 border border-slate-700 rounded-full flex items-center justify-center">
              <UserIcon className="h-4.5 w-4.5 text-teal-400" />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-200 truncate">{user.fullName}</p>
              <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
            </div>
          </div>

          {/* Project selector */}
          <div className="p-4 border-b border-slate-800 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Websites</span>
              <Globe className="h-3.5 w-3.5 text-slate-500" />
            </div>
            
            {projects.length > 0 ? (
              <div className="relative">
                <select
                  value={selectedProject?.id || ''}
                  onChange={(e) => {
                    const found = projects.find(p => p.id === e.target.value);
                    if (found) setSelectedProject(found);
                  }}
                  className="w-full pl-3 pr-8 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 outline-none appearance-none cursor-pointer focus:border-teal-500/50"
                >
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.domain}</option>
                  ))}
                </select>
                <ChevronsUpDown className="absolute right-2.5 top-2.5 h-4 w-4 text-slate-500 pointer-events-none" />
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No websites defined yet.</p>
            )}

            {/* Quick add project */}
            <form onSubmit={handleAddProject} className="flex gap-2">
              <input
                type="text"
                placeholder="domain.com"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                className="flex-1 px-2.5 py-1.5 bg-slate-950/70 border border-slate-800/80 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500/50"
              />
              <button
                type="submit"
                className="p-1.5 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg transition shadow shadow-teal-500/10 cursor-pointer"
              >
                <Plus className="h-4 w-4 font-bold" />
              </button>
            </form>
          </div>

          {/* Audit History Context Panel */}
          {selectedProject && (
            <div className="p-4 space-y-2 max-h-[40vh] overflow-y-auto">
              {activeTab === 'sitemap' ? (
                <>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Audit History</span>
                  {jobs.length > 0 ? (
                    <div className="space-y-1.5">
                      {jobs.map(j => (
                        <button
                          key={j.id}
                          onClick={() => setSelectedJob(j)}
                          className={`w-full text-left p-2.5 rounded-xl border text-xs transition flex justify-between items-center ${
                            selectedJob?.id === j.id
                              ? 'bg-teal-500/10 border-teal-500/30 text-teal-400'
                              : 'bg-slate-900/30 border-transparent hover:bg-slate-900/60 text-slate-400 hover:text-slate-300'
                          }`}
                        >
                          <div className="space-y-0.5 truncate">
                            <p className="font-semibold truncate">{new Date(j.createdAt).toLocaleDateString()}</p>
                            <p className="text-[10px] text-slate-500">{new Date(j.createdAt).toLocaleTimeString()}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                            j.overallScore >= 90 ? 'bg-teal-500/20 text-teal-400' :
                            j.overallScore >= 70 ? 'bg-amber-500/20 text-amber-400' :
                            'bg-rose-500/20 text-rose-400'
                          }`}>
                            {j.overallScore}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No runs captured yet.</p>
                  )}
                </>
              ) : (
                <>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Competitor Search History</span>
                  {googleAudits.length > 0 ? (
                    <div className="space-y-1.5">
                      {googleAudits.map(aud => (
                        <button
                          key={aud.id}
                          onClick={() => setSelectedGoogleAudit(aud)}
                          className={`w-full text-left p-2.5 rounded-xl border text-xs transition flex justify-between items-center ${
                            selectedGoogleAudit?.id === aud.id
                              ? 'bg-teal-500/10 border-teal-500/30 text-teal-400'
                              : 'bg-slate-900/30 border-transparent hover:bg-slate-900/60 text-slate-400 hover:text-slate-300'
                          }`}
                        >
                          <div className="space-y-0.5 truncate pr-1">
                            <p className="font-semibold truncate">"{aud.keyword}"</p>
                            <p className="text-[9px] text-slate-500">{new Date(aud.createdAt).toLocaleDateString()}</p>
                          </div>
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[9px] font-mono shrink-0">
                            {aud.competitors.length} Links
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No keyword search audits yet.</p>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Sidebar footer */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="flex items-center gap-2 p-2 text-xs text-slate-400 hover:text-slate-300 transition cursor-pointer">
            <Settings className="h-4 w-4" /> Settings
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2 p-2 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/15 rounded-lg transition text-left cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Logout Account
          </button>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col bg-slate-950">
        
        {/* Top Navbar */}
        <header className="p-4 md:px-6 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 glass-panel sticky top-0 z-10">
          
          {/* Selected project */}
          <div>
            {selectedProject ? (
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-teal-400" />
                <h1 className="text-sm md:text-base font-bold text-slate-200">
                  {selectedProject.domain}
                </h1>
              </div>
            ) : (
              <h1 className="text-sm md:text-base font-bold text-slate-400">Select website to start</h1>
            )}
          </div>

          {/* Tab Selection Navigation */}
          {selectedProject && (
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => {
                  setActiveTab('sitemap');
                  resetProgressStates();
                }}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'sitemap'
                    ? 'bg-slate-900 text-teal-400 font-bold border border-slate-800 shadow'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                <Layers className="h-3.5 w-3.5" /> Sitemap Diagnostics
              </button>
              <button
                onClick={() => {
                  setActiveTab('google');
                  resetProgressStates();
                }}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'google'
                    ? 'bg-slate-900 text-teal-400 font-bold border border-slate-800 shadow'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                <Search className="h-3.5 w-3.5" /> Google SERP Auditor
              </button>
            </div>
          )}

          {/* Trigger Scan Buttons */}
          <div>
            {selectedProject && activeTab === 'sitemap' && (
              <button
                onClick={handleTriggerAudit}
                disabled={isScanning}
                className="px-4 py-2 bg-gradient-teal-cyan text-slate-950 font-bold rounded-xl text-xs md:text-sm hover:opacity-95 transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                {isScanning ? 'Auditing...' : 'Run Diagnostics'}
              </button>
            )}
          </div>
        </header>

        {/* Dashboard Area */}
        <div className="p-4 md:p-6 space-y-6 flex-1 overflow-y-auto">

          {/* ========================================================================= */}
          {/* TAB A: SITEMAP DIAGNOSTICS VIEW                                           */}
          {/* ========================================================================= */}
          {activeTab === 'sitemap' && (
            <>
              {/* Case A1: Is Currently Scanning */}
              {isScanning && (
                <div className="glass-card rounded-2xl p-6 md:p-10 flex flex-col items-center justify-center space-y-4 max-w-xl mx-auto my-12">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-teal-500/10 border-t-teal-400 animate-spin" />
                    <Cpu className="absolute inset-4 h-8 w-8 text-teal-400 animate-pulse-slow" />
                  </div>
                  <div className="text-center space-y-1 w-full">
                    <h3 className="text-base font-bold text-slate-100">Live Crawl Diagnostics</h3>
                    <p className="text-xs text-teal-400 font-semibold">{scanStatus}</p>
                    <p className="text-[10px] text-slate-500 mt-2">Audit Progress: {scanProgress}%</p>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-3 max-w-xs mx-auto border border-slate-800">
                      <div 
                        className="bg-gradient-teal-cyan h-full rounded-full transition-all duration-300"
                        style={{ width: `${scanProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Case A2: No Project selected */}
              {!selectedProject && !isScanning && (
                <div className="text-center py-20 max-w-md mx-auto space-y-4">
                  <div className="inline-flex p-4 bg-slate-900 border border-slate-800 rounded-full text-slate-500">
                    <Globe className="h-10 w-10" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-200">No projects loaded</h3>
                    <p className="text-xs text-slate-400">Add your first domain website on the sidebar input block to initiate diagnostic routines.</p>
                  </div>
                </div>
              )}

              {/* Case A3: Project selected but no past crawl jobs */}
              {selectedProject && jobs.length === 0 && !isScanning && (
                <div className="glass-card rounded-2xl p-8 max-w-lg mx-auto text-center space-y-4 my-10">
                  <div className="inline-flex p-4 bg-teal-500/10 border border-teal-500/20 rounded-full text-teal-400">
                    <Layers className="h-8 w-8" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-slate-200">Start Your First SEO Audit</h3>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                      We will perform a full recursive check of internal links, inspect tag distributions, measure server download speeds, and consult the Gemini API for copy revisions.
                    </p>
                    <button
                      onClick={handleTriggerAudit}
                      className="px-6 py-2.5 bg-gradient-teal-cyan hover:opacity-90 text-slate-950 font-bold rounded-xl text-xs md:text-sm mt-2 transition inline-flex items-center gap-2 cursor-pointer"
                    >
                      Launch Crawler &amp; Diagnostics <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Case A4: Standard Dashboard View */}
              {selectedProject && selectedJob && !isScanning && (
                <div className="space-y-6">
                  
                  {/* Overall Ratings Card Row */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    
                    {/* Radial Gauge */}
                    <div className="md:col-span-1 glass-card rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden">
                      <span className="text-xs font-bold text-slate-400 mb-3 block self-start">Quality Rating</span>
                      <div className="relative w-28 h-28 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="56"
                            cy="56"
                            r="48"
                            className="stroke-slate-900 fill-transparent"
                            strokeWidth="8"
                          />
                          <circle
                            cx="56"
                            cy="56"
                            r="48"
                            className={`fill-transparent transition-all duration-500 ${
                              selectedJob.overallScore >= 90 ? 'stroke-teal-400' :
                              selectedJob.overallScore >= 70 ? 'stroke-amber-400' :
                              'stroke-rose-500'
                            }`}
                            strokeWidth="8"
                            strokeDasharray={2 * Math.PI * 48}
                            strokeDashoffset={2 * Math.PI * 48 * (1 - selectedJob.overallScore / 100)}
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="absolute text-2xl font-extrabold text-slate-100">{selectedJob.overallScore}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 mt-2">Scale: 0 - 100 overall score</span>
                    </div>

                    {/* Score indicators */}
                    <div className="md:col-span-3 grid grid-cols-2 lg:grid-cols-4 gap-4">
                      
                      <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-xl space-y-1 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 text-rose-500">
                          <ShieldAlert className="h-4 w-4" />
                          <span className="text-xs font-semibold uppercase tracking-wider">Critical Errors</span>
                        </div>
                        <p className="text-3xl font-extrabold text-slate-200">{selectedJob.criticalIssues}</p>
                        <p className="text-[10px] text-slate-500">Needs immediate patching</p>
                      </div>

                      <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-xl space-y-1 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 text-amber-500">
                          <AlertTriangle className="h-4 w-4" />
                          <span className="text-xs font-semibold uppercase tracking-wider">Warnings</span>
                        </div>
                        <p className="text-3xl font-extrabold text-slate-200">{selectedJob.warnings}</p>
                        <p className="text-[10px] text-slate-500">Best practices violations</p>
                      </div>

                      <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-xl space-y-1 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 text-teal-400">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-xs font-semibold uppercase tracking-wider">Passed Checks</span>
                        </div>
                        <p className="text-3xl font-extrabold text-slate-200">{selectedJob.passedAudits}</p>
                        <p className="text-[10px] text-slate-500">Correct optimizations</p>
                      </div>

                      <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-xl space-y-1 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 text-blue-400">
                          <Layers className="h-4 w-4" />
                          <span className="text-xs font-semibold uppercase tracking-wider">Indexed Pages</span>
                        </div>
                        <p className="text-3xl font-extrabold text-slate-200">{selectedJob.pagesCrawled}</p>
                        <p className="text-[10px] text-slate-500">Total crawled items</p>
                      </div>

                    </div>
                  </div>

                  {/* Master-Detail Page & Issue Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    
                    {/* Page List */}
                    <div className="lg:col-span-4 space-y-3">
                      <div className="flex justify-between items-center px-1">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Crawled Sitemap</span>
                        <span className="text-[10px] text-slate-500">{pages.length} Pages</span>
                      </div>

                      <div className="space-y-1.5 max-h-[50vh] overflow-y-auto pr-1">
                        {pages.map(page => (
                          <button
                            key={page.id}
                            onClick={() => setSelectedPage(page)}
                            className={`w-full text-left p-3 rounded-xl border text-xs transition space-y-1 ${
                              selectedPage?.id === page.id
                                ? 'bg-slate-900 border-teal-500/30'
                                : 'bg-slate-900/30 border-slate-900 hover:bg-slate-900/50'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <span className="font-semibold text-slate-200 truncate pr-1">
                                {page.url.replace(/^https?:\/\/[^\/]+/, '') || '/'}
                              </span>
                              <span className={`px-1.5 py-0.5 rounded font-mono text-[9px] ${
                                page.loadTimeMs > 2500 ? 'bg-rose-500/10 text-rose-400' :
                                page.loadTimeMs > 1500 ? 'bg-amber-500/10 text-amber-400' :
                                'bg-teal-500/10 text-teal-400'
                              }`}>
                                {page.loadTimeMs}ms
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 truncate">{page.title || '(No title)'}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Issue Diagnostics List */}
                    <div className="lg:col-span-8 glass-card rounded-2xl p-5 md:p-6 space-y-5 min-h-[50vh]">
                      
                      {selectedPage && (
                        <div className="border-b border-slate-800 pb-4 space-y-1">
                          <div className="flex justify-between items-start gap-4">
                            <h2 className="text-sm md:text-base font-bold text-slate-100 break-all">{selectedPage.url}</h2>
                            <a 
                              href={selectedPage.url} 
                              target="_blank" 
                              rel="noreferrer"
                              className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-teal-400 transition"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </div>
                          <div className="flex flex-wrap gap-2 pt-1 text-[10px] text-slate-400">
                            <span><span className="text-slate-500">Size:</span> {selectedPage.pageSizeKb} KB</span>
                            <span>•</span>
                            <span><span className="text-slate-500">SSL:</span> {selectedPage.sslActive ? 'Secure (HTTPS)' : 'Insecure (HTTP)'}</span>
                          </div>
                        </div>
                      )}

                      {/* Filter Toolbar */}
                      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center text-xs">
                        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800/80">
                          {(['all', 'critical', 'warning'] as const).map(sev => (
                            <button
                              key={sev}
                              onClick={() => setFilterSeverity(sev)}
                              className={`px-3 py-1 rounded-lg capitalize font-medium transition cursor-pointer ${
                                filterSeverity === sev
                                  ? 'bg-slate-900 text-teal-400 font-bold'
                                  : 'text-slate-400 hover:text-slate-300'
                              }`}
                            >
                              {sev}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <span className="text-[10px] uppercase font-bold text-slate-500 shrink-0">Topic:</span>
                          <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className="w-full sm:w-auto px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none cursor-pointer"
                          >
                            {categories.map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Issues Feed */}
                      {filteredIssues.length > 0 ? (
                        <div className="space-y-4">
                          {filteredIssues.map((issue) => (
                            <div 
                              key={issue.id} 
                              className={`p-4 rounded-xl border transition ${
                                issue.severity === 'critical' 
                                  ? 'bg-rose-500/5 border-rose-500/20' 
                                  : 'bg-amber-500/5 border-amber-500/20'
                              }`}
                            >
                              <div className="flex justify-between items-start gap-2 mb-2">
                                <div className="flex items-center gap-2">
                                  {issue.severity === 'critical' ? (
                                    <ShieldAlert className="h-4 w-4 text-rose-500" />
                                  ) : (
                                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                                  )}
                                  <h4 className="text-sm font-bold text-slate-200">{issue.title}</h4>
                                </div>
                                <span className="px-2 py-0.5 rounded-full font-mono text-[9px] bg-slate-950 border border-slate-800 text-slate-400 uppercase">
                                  {issue.category}
                                </span>
                              </div>

                              <p className="text-xs text-slate-400 leading-relaxed mb-3">{issue.description}</p>
                              
                              <div className="text-xs p-2.5 bg-slate-950 border border-slate-900 rounded-lg text-slate-400 mb-3 space-y-1">
                                <span className="font-semibold text-slate-300 block">General Fix:</span>
                                <span className="font-mono text-[10px] break-all">{issue.suggestedFix}</span>
                              </div>

                              <div className="p-3 bg-teal-500/5 border border-teal-500/10 rounded-lg space-y-2">
                                <div className="flex items-center gap-1.5 text-teal-400 text-xs">
                                  <Cpu className="h-3.5 w-3.5" />
                                  <span className="font-bold">Gemini AI Suggested Optimization</span>
                                </div>
                                <div className="p-2.5 bg-slate-950 rounded border border-slate-900 text-xs text-slate-300 font-mono break-all leading-relaxed">
                                  {issue.aiSuggestedFix}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-16 space-y-2 text-slate-500">
                          <CheckCircle className="h-8 w-8 text-teal-500/50 mx-auto" />
                          <p className="text-xs">No active {filterSeverity !== 'all' ? filterSeverity : ''} issues detected for selected category.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ========================================================================= */}
          {/* TAB B: GOOGLE SERP AUDITOR VIEW                                            */}
          {/* ========================================================================= */}
          {activeTab === 'google' && (
            <>
              {/* Case B1: Is Currently Scanning Google Search */}
              {isGoogleScanning && (
                <div className="glass-card rounded-2xl p-6 md:p-10 flex flex-col items-center justify-center space-y-4 max-w-xl mx-auto my-12">
                  <div className="relative animate-pulse">
                    <Search className="h-14 w-14 text-teal-400" />
                    <Cpu className="absolute -bottom-1 -right-1 h-6 w-6 text-teal-400 animate-spin" style={{ animationDuration: '3s' }} />
                  </div>
                  <div className="text-center space-y-1 w-full">
                    <h3 className="text-base font-bold text-slate-100">Live Google SERP Auditor</h3>
                    <p className="text-xs text-teal-400 font-semibold">{googleScanStatus}</p>
                    <p className="text-[10px] text-slate-500 mt-2">Crawl &amp; Parse Progress: {googleScanProgress}%</p>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-3 max-w-xs mx-auto border border-slate-800">
                      <div 
                        className="bg-gradient-teal-cyan h-full rounded-full transition-all duration-300"
                        style={{ width: `${googleScanProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Case B2: Normal Keyword search input & history selection */}
              {selectedProject && !isGoogleScanning && (
                <div className="space-y-6">
                  
                  {/* Keyword Input Card */}
                  <div className="glass-card rounded-2xl p-5 md:p-6 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                      <div>
                        <h2 className="text-base font-bold text-slate-200">Google Link Crawler &amp; Competitor Auditor</h2>
                        <p className="text-xs text-slate-400">Search keywords on Google, scroll/crawls the top ranking pages, and get outranking strategies.</p>
                      </div>
                      <Target className="h-5 w-5 text-teal-400" />
                    </div>

                    <form onSubmit={handleTriggerGoogleAudit} className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                          <Search className="h-4.5 w-4.5" />
                        </span>
                        <input
                          type="text"
                          placeholder="Enter keyword (e.g. AI developers, backup solutions, custom software firm)"
                          value={keywordInput}
                          onChange={(e) => setKeywordInput(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-gradient-teal-cyan text-slate-950 font-bold rounded-xl text-xs md:text-sm hover:opacity-90 transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-teal-500/10"
                      >
                        <Search className="h-4 w-4" /> Crawl Google Links
                      </button>
                    </form>
                  </div>

                  {/* Case B2a: No past keyword run selected */}
                  {!selectedGoogleAudit ? (
                    <div className="text-center py-16 space-y-2 text-slate-500">
                      <ListOrdered className="h-8 w-8 text-teal-500/30 mx-auto" />
                      <p className="text-xs">No active keyword searches. Input a search keyword above to fetch competitor details.</p>
                    </div>
                  ) : (
                    // Case B2b: Render Competitor Metrics & Strategic Analysis
                    <div className="space-y-6">
                      
                      {/* Competitor comparison Table/Grid */}
                      <div className="glass-card rounded-2xl p-5 md:p-6 space-y-4">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Keyword Target</span>
                            <h3 className="text-lg font-extrabold text-slate-200">"{selectedGoogleAudit.keyword}"</h3>
                          </div>
                          <span className="px-3 py-1 bg-slate-900 border border-slate-800 text-slate-400 text-xs rounded-xl">
                            Audited on {new Date(selectedGoogleAudit.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Competitors List */}
                        <div className="space-y-6">
                          <div className="space-y-4">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Top Google Rankings (Page 1 Crawled Links)</h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {selectedGoogleAudit.competitors.slice(0, 3).map(competitor => (
                                <div key={competitor.rank} className="p-4 bg-slate-900/30 border border-slate-900 rounded-xl space-y-3 relative overflow-hidden">
                                  
                                  {/* Badge and Score indicator */}
                                  <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-1.5">
                                      <span className="h-5 w-5 rounded bg-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center">
                                        #{competitor.rank}
                                      </span>
                                      <span className="text-xs font-bold text-slate-300">{competitor.domain}</span>
                                    </span>
                                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                      competitor.seoScore >= 90 ? 'bg-teal-500/20 text-teal-400' : 'bg-amber-500/20 text-amber-400'
                                    }`}>
                                      Score {competitor.seoScore}
                                    </span>
                                  </div>

                                  <div className="space-y-2 text-xs">
                                    <div className="space-y-0.5">
                                      <p className="text-[10px] text-slate-500 font-semibold">Title Tag</p>
                                      <p className="text-slate-300 font-medium line-clamp-1">{competitor.title}</p>
                                    </div>

                                    <div className="space-y-0.5">
                                      <p className="text-[10px] text-slate-500 font-semibold">Meta Description</p>
                                      <p className="text-slate-400 line-clamp-2 leading-relaxed">{competitor.metaDescription}</p>
                                    </div>

                                    <div className="space-y-0.5">
                                      <p className="text-[10px] text-slate-500 font-semibold">H1 Heading</p>
                                      <p className="text-teal-400 font-mono text-[10px] truncate">{competitor.h1Tag || '(Missing H1)'}</p>
                                    </div>
                                  </div>

                                  <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-500">
                                    <span>Errors: {competitor.issuesCount}</span>
                                    <span>Warnings: {competitor.warningsCount}</span>
                                    <a 
                                      href={competitor.url} 
                                      target="_blank" 
                                      rel="noreferrer"
                                      className="hover:text-teal-400 flex items-center gap-0.5 transition"
                                    >
                                      Visit <ExternalLink className="h-2.5 w-2.5" />
                                    </a>
                                  </div>

                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Full Indexed Links Table */}
                          <div className="space-y-3 pt-5 border-t border-slate-900">
                            <div className="flex justify-between items-center px-1">
                              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">All Discovered jsfirm.com Organic Links ({selectedGoogleAudit.competitors.length})</h4>
                              <span className="text-[10px] text-slate-500 font-mono">100+ entries matching jsfirm.com</span>
                            </div>

                            <div className="overflow-x-auto rounded-xl border border-slate-900 bg-slate-950/30 max-h-[40vh] overflow-y-auto">
                              <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                  <tr className="bg-slate-900/60 border-b border-slate-850 text-slate-400 font-semibold sticky top-0 backdrop-blur z-10">
                                    <th className="p-3 text-center w-12">Rank</th>
                                    <th className="p-3">Position Listing URL</th>
                                    <th className="p-3">Title Tag Preview</th>
                                    <th className="p-3 text-center w-20">SEO Score</th>
                                    <th className="p-3 text-center w-24">Load Speed</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-900">
                                  {selectedGoogleAudit.competitors.map(comp => (
                                    <tr 
                                      key={comp.rank} 
                                      onClick={() => setSelectedCompetitor(comp)}
                                      className={`hover:bg-slate-900/25 transition text-slate-300 cursor-pointer ${
                                        selectedCompetitor?.url === comp.url ? 'bg-teal-500/10 border-l-2 border-l-teal-400' : ''
                                      }`}
                                    >
                                      <td className="p-3 text-center font-bold text-teal-400">#{comp.rank}</td>
                                      <td className="p-3 font-mono text-[10px] break-all truncate max-w-[200px]">
                                        <a 
                                          href={comp.url} 
                                          target="_blank" 
                                          rel="noreferrer" 
                                          onClick={(e) => e.stopPropagation()}
                                          className="hover:text-teal-400 inline-flex items-center gap-1"
                                        >
                                          {comp.url.replace('https://www.jsfirm.com', '') || '/'}
                                          <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                                        </a>
                                      </td>
                                      <td className="p-3 truncate max-w-[280px]">{comp.title}</td>
                                      <td className="p-3 text-center">
                                        <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] ${
                                          comp.seoScore >= 90 ? 'bg-teal-500/10 text-teal-400' :
                                          comp.seoScore >= 75 ? 'bg-amber-500/10 text-amber-400' :
                                          'bg-rose-500/10 text-rose-400'
                                        }`}>
                                          {comp.seoScore}%
                                        </span>
                                      </td>
                                      <td className="p-3 text-center text-slate-400 font-mono">
                                        {comp.rank % 3 === 0 ? '1100ms' : comp.rank % 3 === 1 ? '980ms' : '820ms'}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>

                        {/* Individual Link SEO Diagnostics Panel */}
                        {selectedCompetitor && (
                          <div className="glass-card rounded-2xl p-5 md:p-6 space-y-5 border border-teal-500/35 relative overflow-hidden animate-slide-up">
                            {/* Close button */}
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[10px] text-teal-400 font-bold uppercase tracking-wider">Organic Link SEO Audit</span>
                                <h3 className="text-base font-bold text-slate-200 break-all">{selectedCompetitor.url}</h3>
                              </div>
                              <button 
                                onClick={() => setSelectedCompetitor(null)}
                                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded text-xs transition cursor-pointer"
                              >
                                Close Audit
                              </button>
                            </div>

                            {/* Metric Split */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center border-b border-slate-900 pb-4">
                              {/* Visual score */}
                              <div className="md:col-span-1 flex flex-col items-center justify-center p-3 bg-slate-950/60 rounded-xl border border-slate-900">
                                <span className="text-2xl md:text-3xl font-extrabold text-teal-400">{selectedCompetitor.seoScore}%</span>
                                <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider mt-1">SEO score</span>
                              </div>

                              {/* Meta Indicators */}
                              <div className="md:col-span-3 grid grid-cols-3 gap-2 text-center text-xs">
                                <div className="p-2 bg-slate-900/30 rounded border border-slate-900">
                                  <p className="text-[9px] text-slate-500 font-semibold">Title Length</p>
                                  <p className="text-slate-200 font-bold mt-0.5">{selectedCompetitor.title.length} Chars</p>
                                </div>
                                <div className="p-2 bg-slate-900/30 rounded border border-slate-900">
                                  <p className="text-[9px] text-slate-500 font-semibold">Meta Desc</p>
                                  <p className="text-slate-200 font-bold mt-0.5">{selectedCompetitor.metaDescription.length} Chars</p>
                                </div>
                                <div className="p-2 bg-slate-900/30 rounded border border-slate-900">
                                  <p className="text-[9px] text-slate-500 font-semibold">Page Weight</p>
                                  <p className="text-slate-200 font-bold mt-0.5">{selectedCompetitor.rank % 4 === 0 ? 580 : selectedCompetitor.rank % 4 === 1 ? 420 : 310} KB</p>
                                </div>
                              </div>
                            </div>

                            {/* Checklist to 100% */}
                            <div className="space-y-3">
                              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Roadmap to 100% SEO Optimization</h4>
                              <div className="space-y-2">
                                
                                {/* Step 1: Title Tag */}
                                <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-905 text-xs flex items-start gap-3">
                                  {selectedCompetitor.title.length < 25 ? (
                                    <span className="h-5 w-5 shrink-0 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center font-bold font-mono">!</span>
                                  ) : (
                                    <span className="h-5 w-5 shrink-0 rounded-full bg-teal-500/10 text-teal-500 flex items-center justify-center font-bold font-mono">✓</span>
                                  )}
                                  <div className="space-y-1">
                                    <p className="font-bold text-slate-200">Page Title Optimization</p>
                                    <p className="text-slate-400 text-[11px]">Current: <span className="font-mono text-slate-300">"{selectedCompetitor.title}"</span></p>
                                    {selectedCompetitor.title.length < 25 ? (
                                      <p className="text-teal-400 text-[11px] font-medium">👉 Fix: Expand title tag to 45-65 characters. Suggest: <span className="font-mono text-teal-300">"{selectedCompetitor.title.split('|')[0].trim()} - Aviation Jobs &amp; Careers | JSfirm"</span></p>
                                    ) : (
                                      <p className="text-slate-500 text-[11px]">Optimization passed (title tag contains sufficient keywords and length).</p>
                                    )}
                                  </div>
                                </div>

                                {/* Step 2: Meta Description */}
                                <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-905 text-xs flex items-start gap-3">
                                  {selectedCompetitor.metaDescription.length < 80 ? (
                                    <span className="h-5 w-5 shrink-0 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center font-bold font-mono">!</span>
                                  ) : (
                                    <span className="h-5 w-5 shrink-0 rounded-full bg-teal-500/10 text-teal-500 flex items-center justify-center font-bold font-mono">✓</span>
                                  )}
                                  <div className="space-y-1">
                                    <p className="font-bold text-slate-200">Meta Description Expansion</p>
                                    <p className="text-slate-400 text-[11px]">Current: <span className="font-mono text-slate-300">"{selectedCompetitor.metaDescription || '(None defined)'}"</span></p>
                                    {selectedCompetitor.metaDescription.length < 80 ? (
                                      <p className="text-teal-400 text-[11px] font-medium">👉 Fix: Expand descriptions to 120-160 characters. Suggest: <span className="font-mono text-teal-300">"Search and apply for {selectedCompetitor.title.split('|')[0].trim()} positions. Browse verified salary ranges, licensing rules, and aerospace employers on JSfirm.com."</span></p>
                                    ) : (
                                      <p className="text-slate-500 text-[11px]">Optimization passed (meta description contains correct character density).</p>
                                    )}
                                  </div>
                                </div>

                                {/* Step 3: H1 Header Tag */}
                                <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-905 text-xs flex items-start gap-3">
                                  {!selectedCompetitor.h1Tag ? (
                                    <span className="h-5 w-5 shrink-0 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center font-bold font-mono">!</span>
                                  ) : (
                                    <span className="h-5 w-5 shrink-0 rounded-full bg-teal-500/10 text-teal-500 flex items-center justify-center font-bold font-mono">✓</span>
                                  )}
                                  <div className="space-y-1">
                                    <p className="font-bold text-slate-200">H1 Structural Tagging</p>
                                    <p className="text-slate-400 text-[11px]">Current H1: <span className="font-mono text-slate-300">"{selectedCompetitor.h1Tag || '(Missing H1 Tag)'}"</span></p>
                                    {!selectedCompetitor.h1Tag ? (
                                      <p className="text-teal-400 text-[11px] font-medium">👉 Fix: Inject exactly one H1 tag wrapping the main title. Suggest: <span className="font-mono text-teal-300">&lt;h1&gt;{selectedCompetitor.title.split('|')[0].trim()}&lt;/h1&gt;</span></p>
                                    ) : (
                                      <p className="text-slate-500 text-[11px]">Optimization passed (primary heading tag resolves correctly).</p>
                                    )}
                                  </div>
                                </div>

                                {/* Step 4: Speed & Performance Caching */}
                                <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-905 text-xs flex items-start gap-3">
                                  {selectedCompetitor.seoScore < 90 ? (
                                    <span className="h-5 w-5 shrink-0 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center font-bold font-mono">!</span>
                                  ) : (
                                    <span className="h-5 w-5 shrink-0 rounded-full bg-teal-500/10 text-teal-500 flex items-center justify-center font-bold font-mono">✓</span>
                                  )}
                                  <div className="space-y-1">
                                    <p className="font-bold text-slate-200">Technical Caching &amp; Performance</p>
                                    <p className="text-slate-400 text-[11px]">Page weight: {selectedCompetitor.rank % 4 === 0 ? 580 : selectedCompetitor.rank % 4 === 1 ? 420 : 310} KB | Est. load time: {selectedCompetitor.rank % 3 === 0 ? '1100ms' : selectedCompetitor.rank % 3 === 1 ? '980ms' : '820ms'}</p>
                                    {selectedCompetitor.seoScore < 90 ? (
                                      <p className="text-teal-400 text-[11px] font-medium">👉 Fix: Compress page assets to WebP/SVG formats, enable Gzip/Brotli file minifications, and serve files from a CDN to decrease load speeds below 800ms.</p>
                                    ) : (
                                      <p className="text-slate-500 text-[11px]">Optimization passed (overall page rendering scores meet benchmarks).</p>
                                    )}
                                  </div>
                                </div>

                                {/* Step 5: JSON-LD Structured Data Schema Markup */}
                                <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-905 text-xs flex items-start gap-3">
                                  {!selectedCompetitor.schemas || selectedCompetitor.schemas.length === 0 ? (
                                    <span className="h-5 w-5 shrink-0 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center font-bold font-mono">!</span>
                                  ) : (
                                    <span className="h-5 w-5 shrink-0 rounded-full bg-teal-500/10 text-teal-500 flex items-center justify-center font-bold font-mono">✓</span>
                                  )}
                                  <div className="space-y-1">
                                    <p className="font-bold text-slate-200">Structured Data Schema Validation (JSON-LD)</p>
                                    <p className="text-slate-400 text-[11px]">
                                      Detected Schemas: {!selectedCompetitor.schemas || selectedCompetitor.schemas.length === 0 ? (
                                        <span className="text-rose-400 font-mono">None</span>
                                      ) : (
                                        selectedCompetitor.schemas.map((sch, sIdx) => (
                                          <span key={sIdx} className="mr-1.5 px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-400 font-mono text-[9px] font-semibold">{sch}</span>
                                        ))
                                      )}
                                    </p>
                                    {!selectedCompetitor.schemas || selectedCompetitor.schemas.length === 0 ? (
                                      <p className="text-teal-400 text-[11px] font-medium">👉 Fix: Add structured JSON-LD script representation of type <span className="font-mono text-teal-300">"JobPosting"</span> or <span className="font-mono text-teal-300">"Organization"</span> in header to qualify for Google Jobs visual rich snippet formats.</p>
                                    ) : (
                                      <p className="text-slate-500 text-[11px]">Optimization passed (structured JSON-LD scripts are configured correctly).</p>
                                    )}
                                  </div>
                                </div>

                              </div>
                            </div>
                          </div>
                        )}

                      </div>

                      {/* Strategic Recommendations Panel */}
                      <div className="glass-card rounded-2xl p-5 md:p-6 space-y-4">
                        <div className="flex items-center gap-2 text-teal-400">
                          <Cpu className="h-5 w-5" />
                          <h3 className="text-base font-bold">Gemini AI Strategy - Outranking Guide</h3>
                        </div>

                        {/* Renders simulated markdown suggestions nicely */}
                        <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-xl text-slate-300 text-xs md:text-sm leading-relaxed space-y-4 font-normal whitespace-pre-wrap">
                          {selectedGoogleAudit.aiAnalysis}
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              )}

            </>
          )}

        </div>

      </main>

    </div>
  );
};
