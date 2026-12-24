"use client";

import React, { useEffect, useRef } from "react";
import DynamicSidebar from "@/components/DynamicSidebar";
import Link from "next/link";
import { ChevronRight, UserCircle2 } from "lucide-react";

export default function OutPatientClientPage({ pageData }: { pageData: any }) {
  const {
    instructions = [],
    generalOpds = [],
    superOpds = [],
    chargesTable = [],
    rules = [],
    privateOpdText = "",
    exceptionalOpdText = "",
    additionalSteps = [
      "2. After registration, the patient goes to the respective OPD billing counter.",
      "3. Make the receipt for respective consultant and visit to the respective OPD reception for further guidance regarding the consultation."
    ],
    appointmentInfo = [
      "Some of the Outpatient Departments (OPDs) operate on an appointment system. To schedule an appointment, you can call 020-40151100.",
      "Walk-in patients will be accommodated alongside appointment patients; however, priority is given to those with appointments.",
      "In addition, some consultants offer private OPD services in the hospital, which are available by appointment only.",
      "Please note that OPDs are closed on Sundays and national holidays"
    ],
    opConsultationImage = "/images/op-consultation.jpg"
  } = pageData || {};

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans selection:bg-teal-500/30">
      {/* Premium Page Header */}
      <div className="w-full bg-[#002b5c] relative overflow-hidden">
        {pageData.bannerImage ? (
          <div className="absolute inset-0 z-0">
            <img src={pageData.bannerImage} alt="Banner" className="w-full h-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#002b5c] via-[#002b5c]/80 to-transparent"></div>
          </div>
        ) : (
          <div className="absolute inset-0 bg-[url(https://www.transparenttextures.com/patterns/cubes.png)] opacity-10 mix-blend-overlay pointer-events-none" />
        )}
        <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-teal-500/20 to-transparent pointer-events-none" />
        
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-4 relative z-10">
          <div className="flex items-center gap-2 text-blue-200 text-[10px] font-medium tracking-wide mb-1">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="hover:text-white transition-colors cursor-pointer">Patient & Visitors</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white">Out Patient Guide</span>
          </div>
          <h1 className="text-[40px] leading-tight font-extrabold text-white tracking-tight flex items-center gap-4">
            {pageData.pageTitle || "Out Patient Guide"}
          </h1>
        </div>
      </div>

      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-8 md:pt-5 md:pb-12">
        <div className="flex flex-col lg:flex-row gap-8 xl:gap-12 items-start">
          
          {/* Dynamic Sidebar */}
          <DynamicSidebar categoryName="Patient & Visitors" activeHref="/out-patient" />

          {/* Right Main Content */}
          <div className="w-full flex-1 min-w-0">
            <div className="bg-white rounded-3xl shadow-[0_8px_40px_rgb(0,0,0,0.03)] border border-slate-100/60 px-5 pt-3 pb-4 sm:px-8 sm:pt-4 sm:pb-6 md:px-14 md:pt-4 md:pb-8">
              
              <div className="mb-4">
                <div style={{ fontSize: '10px' }} className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-teal-50 border border-teal-100 text-[#007a87] font-bold tracking-wider uppercase mb-4">
                  <UserCircle2 className="w-4 h-4" />
                  <span>Patient Guide</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-[#002b5c] mb-4 tracking-tight">
                  {pageData.pageTitle || "Out Patient Guide"}
                </h2>
                <div className="w-20 h-1.5 bg-[#007a87] rounded-full"></div>
              </div>

              <div className="space-y-10">
                
                {/* Guidelines Section */}
                <section>
                  <h3 className="text-2xl font-bold text-[#002b5c] mb-6">Guidelines for OPD Patients :</h3>
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 sm:p-6 md:p-8">
                    <p className="text-[#002b5c] font-semibold text-base mb-4">Out Patient Department (OPD) works as follows :</p>
                    
                    <div className="mb-6">
                      <h4 className="font-bold text-[#007a87] mb-4">1. Registration.</h4>
                      <p className="text-slate-700 font-medium mb-4">Information About Patient Registration</p>
                      <ul className="list-none space-y-3 pl-2 md:pl-4">
                        {instructions.map((inst: string, i: number) => (
                          <li key={i} className="flex items-start gap-3 text-slate-600 leading-[31px] font-normal text-base">
                            <ChevronRight className="w-5 h-5 text-[#007a87] shrink-0 mt-[8px]" />
                            <span className="flex-1">{inst}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <ul className="list-none space-y-4 font-medium text-[#002b5c]">
                      {additionalSteps.map((step: string, i: number) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ul>

                    <ul className="list-none space-y-3 mt-6 pl-2 md:pl-4 border-t border-slate-200 pt-6">
                      {appointmentInfo.map((info: string, i: number) => {
                        const isRed = info.toLowerCase().includes("closed on sundays") || info.toLowerCase().includes("national holidays");
                        const bgClass = isRed ? "bg-red-500" : "bg-[#007a87]";
                        const textClass = isRed ? "font-semibold" : "";
                        
                        return (
                          <li key={i} className={`flex items-start gap-3 text-slate-600 leading-[31px] font-normal text-base ${textClass}`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${bgClass} shrink-0 mt-[13px]`} />
                            {info.includes("020-40151100") ? (
                              <span className="flex-1">
                                {info.split("020-40151100")[0]}
                                <strong>020-40151100</strong>
                                {info.split("020-40151100")[1]}
                              </span>
                            ) : (
                              <span className="flex-1">{info}</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </section>

                {/* Consultation Room */}
                <section>
                  <h3 className="text-2xl font-bold text-[#002b5c] mb-6">OP Consultation Room :</h3>
                  <img 
                    src={opConsultationImage} 
                    alt="OP Consultation Room" 
                    className="w-full h-auto object-cover rounded-2xl shadow-md border border-slate-200 mb-8"
                  />
                  
                  <p className="text-[#002b5c] font-semibold text-base mb-6">Following are General OPDs and Superspeciality OPDs :</p>
                  
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-stretch">
                    {/* General OPDs */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full">
                      <h4 className="text-base font-bold text-[#002b5c] mb-4 pb-4 border-b border-slate-100">General OPDs: Main Building :</h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6">
                        {generalOpds.map((opd: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 text-base leading-[31px] font-normal text-slate-600">
                            <ChevronRight className="w-4 h-4 text-teal-600 shrink-0 mt-[7px]" />
                            <span className="flex-1">{opd}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Superspeciality OPDs */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full">
                      <h4 className="text-base font-bold text-[#002b5c] mb-4 pb-4 border-b border-slate-100">Superspeciality OPDs : SS Building / Annexe Building :</h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6">
                        {superOpds.map((opd: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 text-base leading-[31px] font-normal text-slate-600">
                            <ChevronRight className="w-4 h-4 text-teal-600 shrink-0 mt-[7px]" />
                            <span className="flex-1">{opd}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>

                {/* Charges Table */}
                <section>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm mb-8">
                    <table className="break-words w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#1eb2a6] text-white text-sm leading-snug font-medium">
                          <th className="p-2 font-semibold">Charges</th>
                          <th className="p-2 font-semibold border-l border-white/20">1st Visit (Rs)</th>
                          <th className="p-2 font-semibold border-l border-white/20">Continuum Visit (Rs)</th>
                          <th className="p-2 font-semibold border-l border-white/20">Senior citizen<br/>1st Visit (Rs)</th>
                          <th className="p-2 font-semibold border-l border-white/20">Senior citizen<br/>Continuum Visit (Rs)</th>
                          <th className="p-2 font-semibold border-l border-white/20">Cross reference (Rs)</th>
                          <th className="p-2 font-semibold border-l border-white/20">Cross reference<br/>Senior citizen (Rs)</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm text-slate-600 bg-white">
                        {chargesTable.map((row: any, i: number) => (
                          <tr key={i} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                            <td className="p-2 font-medium text-slate-700">{row.label}</td>
                            <td className="p-2 border-l border-slate-100">{row.v1}</td>
                            <td className="p-2 border-l border-slate-100">{row.v2}</td>
                            <td className="p-2 border-l border-slate-100">{row.v3}</td>
                            <td className="p-2 border-l border-slate-100">{row.v4}</td>
                            <td className="p-2 border-l border-slate-100">{row.v5}</td>
                            <td className="p-2 border-l border-slate-100">{row.v6}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h4 className="text-base font-bold text-[#002b5c] mb-3">Some General Rules:</h4>
                      <ul className="list-disc list-inside space-y-2 text-base leading-[31px] font-normal text-slate-600">
                        {rules.map((rule: string, i: number) => (
                          <li key={i}>{rule}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-[#002b5c] mb-3">Private OPD:</h4>
                      <p className="text-base leading-[31px] font-normal text-slate-600 max-w-4xl">
                        {privateOpdText}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-[#002b5c] mb-3">{initialData?.exceptionalOpdHeading || "Exceptional OPD consultation charges:"}</h4>
                      <p className="text-base leading-[31px] font-normal text-slate-600">
                        {exceptionalOpdText}
                      </p>
                    </div>
                  </div>
                </section>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
