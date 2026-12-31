"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Users, Award, ChevronRight, ArrowLeft, Target, Stethoscope, Briefcase, Activity, CheckCircle2, X, Play, Pause, ChevronLeft, Layers } from 'lucide-react';
import Image from 'next/image';

export default function EventsClientPage({ events = [], pageData }: { events: any[], pageData?: any }) {
  const [galleryState, setGalleryState] = useState<{ images: string[], currentIndex: number } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (isPlaying && galleryState) {
      const timer = setInterval(() => {
        setGalleryState(prev => prev ? { ...prev, currentIndex: (prev.currentIndex + 1) % prev.images.length } : null);
      }, 3000);
      return () => clearInterval(timer);
    }
  }, [isPlaying, galleryState]);


  const parseEventDate = (dateVal: any) => {
    if (!dateVal) return new Date(NaN);
    const str = String(dateVal).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      return new Date(str + "T00:00:00");
    }
    return new Date(str);
  };

  const now = Date.now();
  const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;
  
  const displayedEvents = events.filter((data, index) => {
    if (index === events.length - 1) return true; // Always show the latest event just in case
    const eventDate = parseEventDate(data.date);
    if (!isNaN(eventDate.getTime()) && (now - eventDate.getTime() > THIRTY_DAYS)) {
      return false; // Hide if older than 30 days
    }
    return true;
  });


  if (!events || events.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fafc]">
        <h2 className="text-2xl font-bold text-slate-700">No Events Found</h2>
        <Link href="/" className="mt-4 px-6 py-2 bg-[#005f6b] text-white rounded-lg">Return to Home</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      
      {/* 1. Global Hero Section (News & Events Header) */}
      <div className="w-full bg-[#002b5c] relative overflow-hidden py-4">
        {pageData?.bannerImage ? (
          <div className="absolute inset-0 z-0">
            <img src={pageData.bannerImage} alt="Banner" className="w-full h-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#002b5c] via-[#002b5c]/80 to-transparent"></div>
          </div>
        ) : (
          <div className="absolute inset-0 bg-[url(https://www.transparenttextures.com/patterns/cubes.png)] opacity-10 mix-blend-overlay pointer-events-none" />
        )}
        <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-teal-500/20 to-transparent pointer-events-none" />
        
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <nav className="flex items-center gap-2 text-[#b2dfdb] mb-2 font-medium" style={{ fontSize: '10px' }}>
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white">{pageData?.pageTitle || "Events/News"}</span>
          </nav>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <h1 className="text-[40px] leading-tight font-extrabold text-white tracking-tight">
                {pageData?.pageTitle || "Events / News"}
              </h1>
            </div>
            
            <Link 
              href="/events" 
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-white text-[#005f6b] rounded-xl hover:bg-[#e0f2f1] hover:scale-105 transition-all duration-300 font-bold shadow-lg shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Events</span>
            </Link>
          </div>

        </div>
      </div>

      {/* 2. Main Events List */}
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 md:pb-12 space-y-16">
        {displayedEvents.map((event, index) => {
          const { title, date, overview, objectives, summary, organizers, gallery, agenda, overviewTitle, objectivesTitle, organizersTitle, agendaTitle, galleryTitle, features, featuresTitle, customSections } = event;
          
          return (
            <div key={index} className="space-y-6 pb-16 border-b-2 border-slate-200 last:border-0 last:pb-0">
              
              {/* Event Header (Title & Date moved here) */}
              <div className="flex flex-col gap-4">
                {date && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#005f6b]/10 text-[#005f6b] text-sm font-bold w-fit">
                    <Calendar className="w-4 h-4" />
                    <span>{(() => {
                      const d = parseEventDate(date);
                      return isNaN(d.getTime()) ? date : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
                    })()}</span>
                  </div>
                )}
                {title && (
                  <h2 className="text-[35px] font-black text-slate-800 tracking-tight leading-tight">
                    {title}
                  </h2>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                
                {/* Left Column: Content */}
                <div className={`${organizers && organizers.length > 0 && organizers[0].name !== "" ? "lg:col-span-2" : "lg:col-span-3"} space-y-6`}>
                  
                  {/* Event Overview */}
                  {overview && overview.length > 0 && overview[0] !== "" && (
                    <section className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
                      <div className="absolute top-0 left-0 w-2 h-full bg-[#005f6b]" />
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-[#e0f2f1] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <Activity className="w-6 h-6 text-[#005f6b]" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">{overviewTitle || "Overview"}</h2>
                      </div>
                      <div className="space-y-2 text-slate-600 font-normal leading-[31px] text-base">
                        {overview.map((p: string, idx: number) => (
                          idx === overview.length - 1 && overview.length > 1 ? (
                            <div key={idx} className="bg-amber-50 rounded-2xl p-6 mt-6 border border-amber-100 flex items-start gap-4">
                              <Award className="w-8 h-8 text-amber-500 shrink-0 mt-1" />
                              <div className="text-amber-900 text-base leading-[31px] font-normal" dangerouslySetInnerHTML={{ __html: p }} />
                            </div>
                          ) : (
                            <div key={idx} dangerouslySetInnerHTML={{ __html: p }} />
                          )
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Key Objectives */}
                  {objectives && objectives.length > 0 && objectives[0] !== "" && (
                    <section className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-100 group hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 rounded-xl bg-[#e0f2f1] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <Target className="w-6 h-6 text-[#005f6b]" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">{objectivesTitle || "Key Objectives"}</h2>
                      </div>
                      <ul className="space-y-2">
                        {objectives.map((objective: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors">
                            <CheckCircle2 className="w-6 h-6 text-[#00a69c] shrink-0 mt-0.5" />
                            <div className="text-slate-700 text-base leading-[31px] font-normal" dangerouslySetInnerHTML={{ __html: objective }} />
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Key Features */}
                  {features && features.length > 0 && features[0] !== "" && (
                    <section className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-100 group hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 rounded-xl bg-[#e0f2f1] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <CheckCircle2 className="w-6 h-6 text-[#005f6b]" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">{featuresTitle || "Key Features"}</h2>
                      </div>
                      <ul className="space-y-2">
                        {features.map((feature: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors">
                            <CheckCircle2 className="w-6 h-6 text-[#00a69c] shrink-0 mt-0.5" />
                            <div className="text-slate-700 text-base leading-[31px] font-normal" dangerouslySetInnerHTML={{ __html: feature }} />
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Custom Content Sections */}
                  {customSections && customSections.length > 0 && customSections.map((sec: any, sIdx: number) => {
                    if (!sec || (!sec.title?.trim() && !sec.content?.trim())) return null;
                    return (
                      <section key={sec.id || sIdx} className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-100 group hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-12 h-12 rounded-xl bg-[#e0f2f1] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                            <Layers className="w-6 h-6 text-[#005f6b]" />
                          </div>
                          <h2 className="text-2xl font-bold text-slate-800">{sec.title || "Section"}</h2>
                        </div>
                        <div className="text-slate-600 font-normal leading-[31px] text-base space-y-3" dangerouslySetInnerHTML={{ __html: sec.content || "" }} />
                      </section>
                    );
                  })}

                  {/* Summary */}
                  {summary && (
                    <section className="bg-gradient-to-br from-[#005f6b] to-[#003d45] rounded-3xl p-8 md:p-10 shadow-lg text-white relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[50px] -z-0" />
                      <div className="relative z-10">
                        <h2 className="text-2xl font-bold mb-6 text-[#e0f2f1]">Summary</h2>
                        <div className="text-[#b2dfdb] text-base leading-[31px] font-normal" dangerouslySetInnerHTML={{ __html: summary }} />
                      </div>
                    </section>
                  )}

                </div>

                {/* Right Column: Organizers Sidebar (when present) */}
                {organizers && organizers.length > 0 && organizers[0].name !== "" && (
                  <div className="space-y-8">
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-10 h-10 rounded-lg bg-[#e0f2f1] flex items-center justify-center shrink-0">
                          <Users className="w-5 h-5 text-[#005f6b]" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800">{organizersTitle || "Organizers"}</h3>
                      </div>
                      <div className="space-y-6">
                        {organizers.map((org: any, idx: number) => (
                          <div key={idx} className="border-l-2 border-[#00a69c] pl-4">
                            <p className="font-bold text-slate-800 text-base">{org.name}</p>
                            <p className="text-sm text-slate-500 font-medium">{org.role}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Event Images / Gallery (Full Width Grid) */}
              {gallery && gallery.length > 0 && gallery[0] !== "" && (
                <div className="mt-10 bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                  <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                    <div className="w-2 h-6 bg-[#005f6b] rounded-full" />
                    {galleryTitle || "Event Gallery"}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {gallery.map((img: string, idx: number) => (
                      <div 
                        key={idx} 
                        className="relative rounded-xl overflow-hidden group cursor-pointer aspect-video w-full shadow-sm bg-slate-100"
                        onClick={() => {
                          const images = gallery.map((i: string) => i.startsWith('/') || i.startsWith('http') ? i : `/images/${i}`);
                          setGalleryState({ images, currentIndex: idx });
                        }}
                      >
                        <img 
                          src={img.startsWith('/') || img.startsWith('http') ? img : `/images/${img}`} 
                          alt={`${title} moment ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                        />
                        <div className="absolute inset-0 bg-black/15 group-hover:bg-black/0 transition-colors pointer-events-none" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Agenda / Speakers Table (Full Width) */}
              {agenda && agenda.length > 0 && agenda[0].topic !== "" && (
                <div className="mt-16">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-[#e0f2f1] flex items-center justify-center shrink-0">
                      <Stethoscope className="w-6 h-6 text-[#005f6b]" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-800">{agendaTitle || "Conference Topics & Speakers"}</h2>
                  </div>
                  
                  <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="break-words w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="py-5 px-6 font-bold text-slate-700 text-sm uppercase tracking-wider w-1/3">Topic</th>
                            <th className="py-5 px-6 font-bold text-slate-700 text-sm uppercase tracking-wider w-1/4">Speaker</th>
                            <th className="py-5 px-6 font-bold text-slate-700 text-sm uppercase tracking-wider">Role</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          
                          {agenda.map((row: any, idx: number) => (
                            <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                              <td className="py-6 px-6 text-slate-800 text-base leading-[31px] font-semibold group-hover:text-[#005f6b] transition-colors">
                                {row.topic}
                              </td>
                              <td className="py-6 px-6 text-slate-700 text-base leading-[31px] font-normal">
                                {row.speaker}
                              </td>
                              <td className="py-6 px-6 text-slate-500 text-base leading-[31px] font-normal">
                                {row.role}
                              </td>
                            </tr>
                          ))}
                          
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {galleryState && (
        <div 
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 backdrop-blur-sm animate-fadeIn"
        >
          <div className="relative w-full flex-1 flex items-center justify-center p-4 min-h-0" onClick={() => { setIsPlaying(false); setGalleryState(null); }}>
            <img 
              src={galleryState.images[galleryState.currentIndex]} 
              alt="Zoomed Event Image" 
              className="max-w-full max-h-full object-contain shadow-2xl"
              onClick={(e) => e.stopPropagation()} 
            />
          </div>
          
          <div className="w-full max-w-4xl bg-[#f8f9fa] flex items-center justify-between px-6 py-4 mx-4 mb-6 rounded-md shadow-lg" onClick={(e) => e.stopPropagation()}>
            <div className="text-slate-700 font-bold text-sm tracking-wide w-24">
              {galleryState.currentIndex + 1} / {galleryState.images.length}
            </div>
            
            <div className="flex items-center gap-8">
              <button 
                className="text-[#002b5c] hover:text-[#007a87] transition-colors"
                onClick={() => setGalleryState(prev => prev ? { ...prev, currentIndex: (prev.currentIndex - 1 + prev.images.length) % prev.images.length } : null)}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                className="text-[#002b5c] hover:text-[#007a87] transition-colors"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </button>
              <button 
                className="text-[#002b5c] hover:text-[#007a87] transition-colors"
                onClick={() => setGalleryState(prev => prev ? { ...prev, currentIndex: (prev.currentIndex + 1) % prev.images.length } : null)}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            
            <div className="w-24 flex justify-end">
              <button 
                className="text-slate-500 hover:text-red-500 transition-colors"
                onClick={() => { setIsPlaying(false); setGalleryState(null); }}
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
