"use client";

import React, { useEffect, useRef, useState } from "react";
import DynamicSidebar from "@/components/DynamicSidebar";
import Link from "next/link";
import { ChevronRight, Phone, Heart, ArrowRight, Building2 } from "lucide-react";

export default function SupportDonationsClientPage({ donationsData }: { donationsData: any }) {
  const [activeTab, setActiveTab] = useState('institutional');
  const tabs = [
    { id: 'institutional', label: 'Institutional Donors' },
    { id: 'kind', label: 'Donation in Kind' },
    { id: 'individual', label: 'Individual Donors' }
  ];
  const {
    contactPhone = "+912040151000",
    contactDisplayPhone = "(+91) 20 4015 1000",
    introText = "Deenanath Mangeshkar Hospital and Research Center also relies on philanthropy to provide essential health care services in Pune. Gifts may be made to support efforts to help educate patients and families, provide necessary supplies and state-of-the-art equipment and enhancements for patient care needs for people of the community.",
    countOnUsPoints = [
      "100% dedicated to bringing you specialists who are highly trained at some of the best institutions in the country – Our focus remains solely on hiring and training the most highly skilled, talented professionals, expanding our education and screening programs and continuing to invest in the latest life-saving technology.",
      "100% committed to patient safety and long-term recovery – Deenanath Mangeshkar Hospital and Research Center is nationally recognized not only for their quality of care, but for their advanced and proactive approach toward integrated long-term care and support for patients."
    ],
    donateForms = [
      "Money (As Donation or Deposit)",
      "Real Estate ( Open space or a apartment – on rent / sale )"
    ],
    institutionalDonors = [],
    donationInKind = [],
    individualDonorsMoreThan1Cr = [],
    individualDonors50to1Cr = [],
    individualDonors1to25 = [],
    individualDonorsUpto1 = []
  } = donationsData || {};

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans selection:bg-teal-500/30">
      {/* Premium Page Header */}
      <div className="w-full bg-[#002b5c] relative overflow-hidden">
        <div className="absolute inset-0 bg-[url(https://www.transparenttextures.com/patterns/cubes.png)] opacity-10 mix-blend-overlay pointer-events-none" />
        <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-teal-500/20 to-transparent pointer-events-none" />
        
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-4 relative z-10">
          <div className="flex items-center gap-2 text-blue-200 text-[10px] font-medium tracking-wide mb-1">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/about-hospital" className="hover:text-white transition-colors">About Us</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white">Support Hospital / Donations</span>
          </div>
          <h1 className="text-[40px] leading-tight font-extrabold text-white tracking-tight">Support Hospital / Donations</h1>
        </div>
      </div>

      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-8 md:pt-5 md:pb-12">
        <div className="flex flex-col lg:flex-row gap-8 xl:gap-12 items-start">
          
          {/* Dynamic Sidebar */}
          <DynamicSidebar categoryName="About Us" activeHref="/supportHospitalDonations" />

          {/* Right Main Content */}
          <div className="w-full flex-1">
            <div className="bg-white rounded-3xl shadow-[0_8px_40px_rgb(0,0,0,0.03)] border border-slate-100/60 px-6 pt-3 pb-6 sm:px-10 sm:pt-4 sm:pb-10 md:px-14 md:pt-4 md:pb-8">
              
              {/* Introduction & Contact */}
              <div className="mb-6">
                <div style={{ fontSize: '10px' }} className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-teal-50 border border-teal-100 text-[#007a87] font-bold tracking-wider uppercase mb-4">
                  <Building2 className="w-4 h-4" />
                  <span>Support Hospital / Donations</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-[#002b5c] mb-4 tracking-tight">
                  Support Hospital / Donations
                </h2>
                <div className="w-20 h-1.5 bg-[#007a87] rounded-full mb-6"></div>
                
                <div className="flex items-center gap-3 text-[#007a87] bg-teal-50 border border-teal-100 p-4 rounded-xl mb-8">
                  <Phone className="w-6 h-6 shrink-0" />
                  <p className="text-sm md:text-base font-semibold">
                    Please call Deenanath Mangeshkar Hospital and Research Center at <a href={`tel:${contactPhone}`} className="underline hover:text-teal-700">{contactDisplayPhone}</a> for more information or to make a credit card donation.
                  </p>
                </div>
                
                <div className="text-slate-600 leading-relaxed font-normal mb-6 prose prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: introText || '' }} />

                <p className="text-slate-700 font-medium mb-4">
                  Your contributions will help us, You can count on us to be:
                </p>
                <ul className="space-y-4 mb-8">
                  {countOnUsPoints.map((point: string, idx: number) => {
                    const parts = point.includes(" - ") ? point.split(" - ") : (point.includes(" – ") ? point.split(" – ") : [point]);
                    return (
                      <li key={idx} className="flex items-start gap-3">
                        <ArrowRight className="w-5 h-5 text-teal-600 shrink-0 mt-1.5" />
                        <p className="text-slate-600 font-normal leading-[31px] text-base">
                          {parts.length > 1 ? (
                            <>
                              <strong className="text-slate-700 font-semibold">{parts[0]}</strong> – {parts.slice(1).join(" - ")}
                            </>
                          ) : (
                            <>{point}</>
                          )}
                        </p>
                      </li>
                    );
                  })}
                </ul>

                <h3 className="text-xl font-bold text-[#002b5c] mb-4 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-[#007a87]" />
                  You can donate in form of
                </h3>
                <ul className="space-y-3 mb-10 border-l-2 border-teal-100 pl-4 py-1">
                  {donateForms.map((form: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-2 text-slate-600 text-sm font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                      {form}
                    </li>
                  ))}
                </ul>

                <h2 className="text-2xl font-extrabold text-[#002b5c] border-b pb-4 mb-8">
                  Donations received
                </h2>
              </div>

              {/* Donor Tabs */}
              <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-200 pb-4">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-[#007a87] text-white shadow-md'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Active Tab Content */}
              <div className="border border-slate-200 bg-white flex flex-col h-[600px] rounded-xl overflow-hidden shadow-sm">
                {activeTab === 'institutional' && (
                  <>
                    <div className="bg-[#1eb7a6] text-white shrink-0">
                      <div className="py-2.5 px-4 text-center font-bold text-base tracking-wide">
                        Institutional Donors
                      </div>
                      <div className="flex border-t border-white/20 text-base font-semibold">
                        <div className="w-16 py-2 text-center border-r border-white/20 shrink-0">Sr.No</div>
                        <div className="flex-1 py-2 px-4">Donor Name</div>
                      </div>
                    </div>
                    <div className="overflow-y-auto flex-1 custom-scrollbar">
                      {institutionalDonors.map((donor: string, idx: number) => (
                        <div key={idx} className="flex border-b border-slate-100 text-base leading-[31px] font-normal hover:bg-slate-50 transition-colors">
                          <div className="w-16 py-3 border-r border-slate-100 text-center text-slate-400 shrink-0">{idx + 1}</div>
                          <div className="flex-1 py-3 px-4 text-slate-600">{donor}</div>
                        </div>
                      ))}
                      {institutionalDonors.length === 0 && (
                        <div className="p-4 text-center text-slate-400 text-base">No data available</div>
                      )}
                    </div>
                  </>
                )}

                {activeTab === 'kind' && (
                  <>
                    <div className="bg-[#1eb7a6] text-white shrink-0">
                      <div className="py-2.5 px-4 text-center font-bold text-base tracking-wide">
                        Donation in Kind
                      </div>
                      <div className="flex border-t border-white/20 text-base font-semibold">
                        <div className="w-16 py-2 text-center border-r border-white/20 shrink-0">Sr.No</div>
                        <div className="flex-1 py-2 px-4">Donor Name</div>
                      </div>
                    </div>
                    <div className="overflow-y-auto flex-1 custom-scrollbar">
                      {donationInKind.map((donor: string, idx: number) => (
                        <div key={idx} className="flex border-b border-slate-100 text-base leading-[31px] font-normal hover:bg-slate-50 transition-colors">
                          <div className="w-16 py-3 border-r border-slate-100 text-center text-slate-400 shrink-0">{idx + 1}</div>
                          <div className="flex-1 py-3 px-4 text-slate-600">{donor}</div>
                        </div>
                      ))}
                      {donationInKind.length === 0 && (
                        <div className="p-4 text-center text-slate-400 text-base">No data available</div>
                      )}
                    </div>
                  </>
                )}

                {activeTab === 'individual' && (
                  <>
                    <div className="bg-[#1eb7a6] text-white shrink-0">
                      <div className="py-2.5 px-4 text-center font-bold text-base tracking-wide">
                        Individual Donors
                      </div>
                      <div className="flex border-t border-white/20 text-base font-semibold">
                        <div className="w-16 py-2 text-center border-r border-white/20 shrink-0">Sr.No</div>
                        <div className="flex-1 py-2 px-4">Donor Name</div>
                      </div>
                    </div>
                    
                    <div className="overflow-y-auto flex-1 custom-scrollbar relative">
                      {/* Category 0 */}
                      {individualDonorsMoreThan1Cr.length > 0 && (
                        <>
                          <div className="bg-slate-50 text-slate-500 font-semibold py-3 px-4 text-base text-center border-b border-slate-200 sticky top-0 z-20 shadow-sm">
                            Donation More than Rs. 1 Crore
                          </div>
                          {individualDonorsMoreThan1Cr.map((donor: string, idx: number) => (
                            <div key={idx} className="flex border-b border-slate-100 text-base leading-[31px] font-normal hover:bg-slate-50 transition-colors">
                              <div className="w-16 py-3 border-r border-slate-100 text-center text-slate-400 shrink-0">{idx + 1}</div>
                              <div className="flex-1 py-3 px-4 text-slate-600">{donor}</div>
                            </div>
                          ))}
                        </>
                      )}

                      {/* Category 1 */}
                      {individualDonors50to1Cr.length > 0 && (
                        <>
                          <div className={`bg-slate-50 text-slate-500 font-semibold py-3 px-4 text-base text-center border-slate-200 sticky top-0 z-20 shadow-sm ${individualDonorsMoreThan1Cr.length > 0 ? 'border-y' : 'border-b'}`}>
                            Donation Rs. 50 Lakh to 1 crore
                          </div>
                          {individualDonors50to1Cr.map((donor: string, idx: number) => (
                            <div key={idx} className="flex border-b border-slate-100 text-base leading-[31px] font-normal hover:bg-slate-50 transition-colors">
                              <div className="w-16 py-3 border-r border-slate-100 text-center text-slate-400 shrink-0">{idx + 1}</div>
                              <div className="flex-1 py-3 px-4 text-slate-600">{donor}</div>
                            </div>
                          ))}
                        </>
                      )}

                      {/* Category 3: 1 Lakh to 25 Lakh */}
                      {individualDonors1to25.length > 0 && (
                        <>
                          <div className="bg-slate-50 text-slate-500 font-semibold py-3 px-4 text-base text-center border-y border-slate-200 sticky top-0 z-20 shadow-sm">
                            Donation Rs. 1 Lakh to 25 Lakh
                          </div>
                          {individualDonors1to25.map((donor: string, idx: number) => (
                            <div key={idx} className="flex border-b border-slate-100 text-base leading-[31px] font-normal hover:bg-slate-50 transition-colors">
                              <div className="w-16 py-3 border-r border-slate-100 text-center text-slate-400 shrink-0">{idx + 1}</div>
                              <div className="flex-1 py-3 px-4 text-slate-600">{donor}</div>
                            </div>
                          ))}
                        </>
                      )}

                      {/* Category 4 */}
                      {individualDonorsUpto1.length > 0 && (
                        <>
                          <div className="bg-slate-50 text-slate-500 font-semibold py-3 px-4 text-base text-center border-y border-slate-200 sticky top-0 z-20 shadow-sm">
                            Donation upto Rs.1 Lakh
                          </div>
                          {individualDonorsUpto1.map((donor: string, idx: number) => (
                            <div key={idx} className="flex border-b border-slate-100 text-base leading-[31px] font-normal hover:bg-slate-50 transition-colors">
                              <div className="w-16 py-3 border-r border-slate-100 text-center text-slate-400 shrink-0">{idx + 1}</div>
                              <div className="flex-1 py-3 px-4 text-slate-600">{donor}</div>
                            </div>
                          ))}
                        </>
                      )}
                      
                      {individualDonorsMoreThan1Cr.length === 0 && individualDonors50to1Cr.length === 0 && individualDonors1to25.length === 0 && individualDonorsUpto1.length === 0 && (
                        <div className="p-4 text-center text-slate-400 text-base">No data available</div>
                      )}
                    </div>
                  </>
                )}
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
