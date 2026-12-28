"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Building2,
  Stethoscope,
  HeartHandshake,
  Microscope,
  GraduationCap,
  Globe,
  Briefcase,
  Phone,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Inbox,
  Calendar,
  Activity,
  Wallet,
  FileText

} from "lucide-react";

const MENU_ITEMS = [
  {
    name: "Overview", icon: <LayoutDashboard size={20} />, href: "/admin", permission: "any"
  },
  {
    name: "User Management", permission: "manage_users",
    icon: <Users size={20} />,
    links: [
      { name: "Roles & Permissions", href: "/admin/roles" },
      { name: "Users", href: "/admin/users" }
    ]
  },
  {
    name: "Online Payments", permission: "manage_payments",
    icon: <Wallet size={20} />,
    links: [
      { name: "Payment Category List", href: "/admin/online-payments/categories" },
      { name: "Conference List", href: "/admin/online-payments/conferences" }
    ]
  },
  {
    name: "Home Settings", permission: "manage_home",
    icon: <Globe size={20} />,
    links: [
      { name: "Home Page Settings", href: "/admin/home-settings" },
      { name: "Home Course", href: "/admin/home-settings/home-course" }
    ]
  },
  {
    name: "Navigation Menu", permission: ["manage_menu_pages", "manage_home"],
    icon: <Menu size={20} />,
    href: "/admin/navigation-menu"
  },
  {
    name: "News & Events", permission: "manage_events",
    icon: <Calendar size={20} />,
    href: "/admin/events"
  },
  {
    name: "Pricing", permission: "manage_pricing",
    icon: <Activity size={20} />,
    links: [
      { name: "Implant Pricing", href: "/admin/pricing/implant" },
      { name: "Cathlab Stent Pricing", href: "/admin/pricing/cathlab" }
    ]
  },
  {
    name: "Form Submissions", permission: "manage_submissions",
    icon: <Inbox size={20} />,
    href: "/admin/submissions"
  },

  {
    name: "Dynamic Pages", permission: "manage_pages",
    icon: <FileText size={20} />,
    href: "/admin/pages"
  },
  {
    name: "About Us", permission: "manage_about",
    icon: <Building2 size={20} />,
    links: [
      { name: "About Hospital", href: "/admin/about/about-hospital" },
      { name: "Associates", href: "/admin/about/associates" },
      { name: "Accreditations", href: "/admin/about/accreditations" },
      { name: "Support / Donations", href: "/admin/about/support-donations" },
      { name: "Unique Features", href: "/admin/about/unique-features" },
      { name: "Foreign Contribution", href: "/admin/about/foreign-contribution" },
      { name: "Charity Details", href: "/admin/about/charity-details" },
      { name: "Disclaimer", href: "/admin/about/disclaimer" },
    ]
  },
  {
    name: "Patient & Visitors", permission: "manage_patient",
    icon: <HeartHandshake size={20} />,
    links: [
      { name: "Out Patient Guide", href: "/admin/patient-visitors/out-patient" },
      { name: "In Patient Guide", href: "/admin/patient-visitors/in-patient" },
      { name: "Health Packages", href: "/admin/patient-visitors/health-packages" },
      { name: "Facilities", href: "/admin/patient-visitors/facilities" },
      { name: "Virtual Tour", href: "/admin/patient-visitors/virtual-tour" },
      { name: "Patient Stories", href: "/admin/patient-visitors/feedbacks" },
      { name: "Patient Rights", href: "/admin/patient-visitors/patient-rights" },
      { name: "Photos", href: "/admin/patient-visitors/gallery-photos" },
      { name: "Videos", href: "/admin/patient-visitors/gallery-videos" },
      { name: "OPD Schedule", href: "/admin/patient-visitors/opd-schedule" },
    ]
  },
  {
    name: "Doctors & Departments", permission: "manage_doctors",
    icon: <Stethoscope size={20} />,
    links: [
      { name: "Doctors Directory", href: "/admin/doctors" },
      { name: "Departments", permission: "manage_specialties", href: "/admin/departments" },
      { name: "Services", permission: "manage_services", href: "/admin/services" },
    ]
  },
  {
    name: "Top Header Pages", permission: "manage_specialties",
    icon: <FileText size={20} />,
    links: [
      { name: "Blood Bank", permission: "manage_specialties", href: "/admin/departments/blood-bank" },
      { name: "Emergency", permission: "manage_specialties", href: "/admin/departments/emergency" },
      { name: "Pharmacy", permission: "manage_specialties", href: "/admin/departments/pharmacy" },
      { name: "Ambulance", permission: "manage_specialties", href: "/admin/departments/ambulance" },
    ]
  },
  {
    name: "Research", permission: "manage_research",
    icon: <Microscope size={20} />,
    links: [
      { name: "About Us", href: "/admin/research/about" },
      { name: "Training And Events", href: "/admin/research/training-events" },
      { name: "Awards", href: "/admin/research/awards" },
      { name: "Newsletter Articles", href: "/admin/research/newsletter-articles" },
      { name: "Publications", href: "/admin/research/publications" },
      { name: "Annual Reports", href: "/admin/research/annual-reports" },
      { name: "Sponsors & CROs", href: "/admin/research/sponsors-cros" },
      { name: "Contact Us", permission: "manage_contact", href: "/admin/research/research-contact" },
      { name: "EC Approval", href: "/admin/research/ec-approval" },
    ]
  },
  {
    name: "Academics", permission: "manage_academics",
    icon: <GraduationCap size={20} />,
    links: [
      { name: "Academics Info", href: "/admin/academics/info" },
      { name: "Simulation Center", href: "/admin/academics/simulation-center" },
      { name: "Sim. Lab 1", href: "/admin/academics/simulation-center/lab-1" },
      { name: "Sim. Lab 2", href: "/admin/academics/simulation-center/lab-2" },
      { name: "Sim. Lab 3", href: "/admin/academics/simulation-center/lab-3" },
      { name: "Sim. Other Facilities", href: "/admin/academics/simulation-center/other-facilities" },
      { name: "NBEMS Courses", href: "/admin/academics/nbems-courses" },
      { name: "Jeevan Rekha", href: "/admin/academics/jeevan-rekha" },
      { name: "Training Programs", href: "/admin/academics/training-programs" },
      { name: "Laryngology Fellowship", href: "/admin/academics/laryngology-fellowship" },
      { name: "Oswal Centre", href: "/admin/academics/vasant-nirmala-oswal-centre" },
    ]
  },
  {
    name: "Online Facilities", permission: "manage_online_facilities",
    icon: <Globe size={20} />,
    links: [
      { name: "E-Mail Login", href: "/admin/online-facilities/email-login" },
      { name: "Online Payment", href: "/admin/online-facilities/online-payment" },
      { name: "Patient Portal", href: "/admin/online-facilities/patient-portal" },
      { name: "Patient Registration", href: "/admin/online-facilities/patient-registration" },
    ]
  },
  {
    name: "Careers", permission: "manage_careers",
    icon: <Briefcase size={20} />,
    links: [
      { name: "Job Postings", href: "/admin/careers" },
    ]
  },

  {
    name: "Contact Us", permission: "manage_contact",
    icon: <Phone size={20} />,
    links: [
      { name: "Contact Submissions", href: "/admin/contact" },
    ]
  },
  {
    name: "Settings", permission: "manage_settings",
    icon: <Globe size={20} />,
    links: [
      { name: "Mail Configuration", href: "/admin/mail-config" }
    ]
  }
];

export default function AdminSidebar({ 
  dynamicPages = [], permissions = ["*"] }: { dynamicPages?: any[], permissions?: string[] }) {
  const pathname = usePathname();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    "Doctors & Departments": true // Keep the primary one open by default
  });
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleSection = (name: string) => {
    setOpenSections(prev => ({
      ...prev,
      [name]: !prev[name]
    }));
  };

  // 1. Build a set of all statically defined names to prevent duplicates
  const staticNames = new Set<string>();
  MENU_ITEMS.forEach(item => {
    staticNames.add(item.name.toLowerCase());
    if (item.links) {
      item.links.forEach(link => staticNames.add(link.name.toLowerCase()));
    }
  });

  // 2. Group dynamic pages by their location, only if they aren't already a static module
  const dynamicMenuGroups = new Map<string, any[]>();
  dynamicPages
    .filter(p => ["Top Header", "Header", "Footer", "Footer Column 2"].includes(p.navbarMenu))
    .filter(p => !staticNames.has(p.title.toLowerCase())) // MUST NOT be in static modules!
    .forEach(p => {
      if (!dynamicMenuGroups.has(p.navbarMenu)) {
        dynamicMenuGroups.set(p.navbarMenu, []);
      }
      dynamicMenuGroups.get(p.navbarMenu)!.push({
        name: p.title,
        href: `/admin/menu-pages/${p.id}`
      });
    });

  // 3. Create sidebar sections for these locations in specific order
  const locationOrder: string[] = [];
  const dynamicSections = locationOrder
    .filter(loc => dynamicMenuGroups.has(loc))
    .map(loc => ({
      name: loc,
      icon: <FileText size={20} />,
      permission: "manage_menu_pages",
      links: dynamicMenuGroups.get(loc)!
    }));

  let allBaseMenus: any[] = [...MENU_ITEMS, ...dynamicSections];
  const seenSections = new Set();
  allBaseMenus = allBaseMenus.filter(section => {
    if (seenSections.has(section.name)) {
      return false;
    }
    seenSections.add(section.name);
    return true;
  });

  // 3. Populate sub-pages into their respective menu categories
  const finalMenuItems = allBaseMenus.filter((section: any) => {
    if (permissions.includes("*") || section.permission === "any") return true;
    if (Array.isArray(section.permission)) {
      return section.permission.some((p: string) => permissions.includes(p));
    }
    return permissions.includes(section.permission);
  });

  return (
    <>
      {/* Mobile Toggle */}
      <button 
        suppressHydrationWarning={true}
        className="md:hidden fixed top-4 right-4 z-50 p-2 bg-white rounded-lg shadow-md"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar Container */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40 w-72 bg-[#111111] text-gray-300 flex flex-col transform transition-transform duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Logo Section */}
        <Link href="/admin" onClick={() => setIsMobileOpen(false)} className="bg-white p-5 shrink-0 flex items-center gap-2 hover:bg-slate-50 transition-colors">
          <div className="relative flex items-center justify-center w-48 h-12 shrink-0">
            <img
              src="/images/Untitled design11.png"
              alt="DMH Logo"
              className="w-full h-full object-contain"
            />
          </div>

        </Link>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-1 mt-4">
          {finalMenuItems.map((section) => {
            const hasChildren = section.links && section.links.length > 0;
            const isOpen = openSections[section.name];
            
            const isActiveSection = hasChildren 
              ? section.links!.some((link: any) => pathname.startsWith(link.href))
              : (section.href === "/admin" ? pathname === "/admin" : pathname.startsWith(section.href!));

            if (!hasChildren) {
              return (
                <Link
                  key={section.name}
                  href={section.href!}
                  onClick={() => setIsMobileOpen(false)}
                  className={`w-full flex items-center gap-4 p-3 rounded-lg transition-colors mb-1 ${
                    isActiveSection 
                      ? 'bg-[#007a87] text-white font-bold shadow-md' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5 font-semibold'
                  }`}
                >
                  <span className={isActiveSection ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}>
                    {section.icon}
                  </span>
                  <span className="text-sm tracking-wide">{section.name}</span>
                </Link>
              );
            }

            return (
              <div key={section.name} className="mb-1">
                <button
                  suppressHydrationWarning={true}
                  onClick={() => toggleSection(section.name)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                    isActiveSection && !isOpen 
                      ? 'bg-[#007a87] text-white font-bold' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5 font-semibold'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className={isActiveSection && !isOpen ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}>
                      {section.icon}
                    </span>
                    <span className="text-sm tracking-wide">{section.name}</span>
                  </div>
                  <div className="text-gray-500">
                    {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </div>
                </button>

                {isOpen && (
                  <div className="mt-1 mb-3 space-y-1 pl-11">
                    {section.links!.map((link: any) => {
                      const isActive = link.href === "/admin" 
                        ? pathname === "/admin" 
                        : (pathname === link.href || pathname.startsWith(link.href + "/"));
                      return (
                        <Link
                          key={link.name}
                          href={link.href}
                          onClick={() => setIsMobileOpen(false)}
                          className={`block py-2.5 px-3.5 rounded-xl text-sm font-semibold transition-all duration-200 break-words ${
                            isActive 
                              ? 'bg-[#007a87] text-white shadow-md' 
                              : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/5'
                          }`}
                        >
                          {link.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Interactions Section (Change Password & Logout) */}
          <div className="p-4 shrink-0 mt-auto space-y-2">
            <div className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-2 px-2">
              Interactions
            </div>
            <Link
              href="/admin/change-password"
              onClick={() => setIsMobileOpen(false)}
              className={`w-full flex items-center gap-3 p-3 text-sm font-semibold rounded-lg transition-colors ${
                pathname === '/admin/change-password'
                  ? 'bg-[#007a87] text-white'
                  : 'text-gray-300 bg-white/5 hover:bg-white/10 hover:text-white'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>
              Change Password
            </Link>
            <button
              onClick={async () => {
                await fetch('/api/admin/auth/logout', { method: 'POST' });
                window.location.href = '/admin/login';
              }}
              className="w-full flex items-center gap-3 p-3 text-sm font-semibold text-[#ff4444] bg-[#ff4444]/10 hover:bg-[#ff4444]/20 rounded-lg transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              Logout
            </button>
          </div>
      </aside>
      
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  );
}
