"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Calendar, Clock, BookOpen, Briefcase, GraduationCap,
  Stethoscope, Phone, UserRound, FileText, ExternalLink, Eye, Download
} from "lucide-react";
import { getDoctorPublicationDetails } from "@/lib/doctorPublicationUtils";

const DoctorImage = ({ doc, className, iconClassName }: { doc: any, className?: string, iconClassName?: string }) => {
  const [error, setError] = useState(false);

  if (!doc?.image || error) {
    return <UserRound className={iconClassName} />;
  }

  return (
    <img
      src={doc.image}
      alt={doc.name}
      className={className}
      onError={() => setError(true)}
    />
  );
};

const renderListItem = (item: any) => {
  if (typeof item === 'string') return item;
  if (typeof item === 'object' && item !== null) {
    // Education: Degree from College in Year
    if ('degree' in item || 'collegeName' in item || 'year' in item) {
      const parts = [];
      if (item.degree) parts.push(item.degree);
      if (item.collegeName) parts.push(`from ${item.collegeName}`);
      if (item.year) parts.push(`in ${item.year}`);
      return parts.join(' ');
    }
    // Experience: Specialist at Organization for Duration (Check experience before training to avoid overlap if only duration exists)
    if ('specialist' in item || 'organization' in item || ('duration' in item && !('trainingName' in item) && !('institute' in item) && !('institute' in item))) {
      const parts = [];
      if (item.specialist) parts.push(item.specialist);
      if (item.organization) parts.push(`at ${item.organization}`);
      if (item.duration) parts.push(`for ${item.duration}`);
      return parts.join(' ');
    }
    // Training: TrainingName at Institute for Duratio
    if ('trainingName' in item || 'institute' in item || 'duration' in item || 'completionYear' in item) {
      const parts = [];
      if (item.trainingName) parts.push(item.trainingName);
      if (item.institute) parts.push(`at ${item.institute}`);
      if (item.duration) parts.push(`for ${item.duration}`);
      if (item.completionYear && !item.duration) parts.push(`in ${item.completionYear}`);
      return parts.join(' ');
    }
    return Object.values(item).filter(Boolean).join(' - ');
  }
  return String(item || '');
};


export default function DoctorProfileClient({ initialDoctor }: { initialDoctor: any }) {
  const additionalOpdList = (() => {
    const raw = initialDoctor?.additionalOpd;
    if (Array.isArray(raw)) return raw.filter((x: any) => x && (x.branch || x.day || x.time));
    if (typeof raw === 'string' && raw.trim().startsWith('[')) {
      try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter((x: any) => x && (x.branch || x.day || x.time)) : [];
      } catch {
        return [];
      }
    }
    return [];
  })();
  const [doctor, setDoctor] = useState(initialDoctor);
  const [dynamicTimings, setDynamicTimings] = useState<any[]>([]);
  const [isLoadingTimings, setIsLoadingTimings] = useState(true);

  useEffect(() => {
    if (!doctor?.dmhDoctorId || !doctor?.dmhSpecialityId) {
      setIsLoadingTimings(false);
      return;
    }

    const fetchAppStatus = async () => {
      setIsLoadingTimings(true);
      try {
        const specNames = doctor.specialty ? String(doctor.specialty).split(/\s*&\s*|\s*,\s*/).map(s => s.trim()) : [];
        const specIds = doctor.dmhSpecialityId ? String(doctor.dmhSpecialityId).split(',').map(s => s.trim()) : [];

        const branchAppStatus: Record<string, { isApp: boolean, speciality_id: string }> = {};
        const apiParsedTimings: any[] = [];
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const dayNames: Record<string, string> = {
          Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday'
        };

        const formatOpdTime = (text: string) => {
          if (!text) return '';
          const match = text.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
          if (match) {
            const formatH = (t: string) => {
              const [h, m] = t.split(':');
              let hour = parseInt(h, 10);
              const ampm = hour >= 12 ? 'PM' : 'AM';
              hour = hour % 12 || 12;
              return `${hour}:${m} ${ampm}`;
            };
            return `${formatH(match[1])} - ${formatH(match[2])}`;
          }
          return text.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '').trim();
        };

        const promises = specIds.map(async (specId, index) => {
          const specName = specNames[index] || '';
          if (!specId) return;

          const res = await fetch('/api/dmh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'opd_day_time',
              doctor_id: String(doctor.dmhDoctorId),
              speciality_id: specId
            }),
          });
          if (res.ok) {
            const data = await res.json();
            const list = data?.opdDayTimeJSON || (Array.isArray(data) ? data : []);
            let isApp = false;
            if (Array.isArray(list) && list.length > 0) {
              isApp = list.some((slot: any) => slot.isApp === 'Y' || slot.isApp === 'true' || slot.isApp === true);

              list.forEach((slot: any) => {
                days.forEach(d => {
                  const rawVal = slot[d];
                  if (rawVal && rawVal !== '-' && !String(rawVal).toLowerCase().includes('no opd')) {
                    const cleanTime = formatOpdTime(String(rawVal));
                    const isSlotApp = slot.isApp === 'Y' || slot.isApp === 'true' || slot.isApp === true;
                    apiParsedTimings.push({
                      branch: specName || doctor.specialty || slot.opd_type || 'General OPD',
                      day: dayNames[d] || d,
                      time: cleanTime,
                      isApp: isSlotApp ? 'Y' : 'N',
                      speciality_id: specId,
                      _speciality_id: specId || doctor.dmhSpecialityId || '',
                      opdtyp: slot.opd_type || 'General',
                    });
                  }
                });
              });
            }
            if (specName) {
              branchAppStatus[specName.toUpperCase()] = { isApp, speciality_id: specId };
            }
            branchAppStatus[specId] = { isApp, speciality_id: specId };
          }
        });

        await Promise.all(promises);

        const enhancedTimings = (doctor.timings || []).map((t: any) => {
          const branchKey = (t.branch || '').toUpperCase();
          const specId = t.speciality_id || '';

          let isApp = false;
          let mappedSpecId = specId;

          // If we have an exact match by speciality_id from the DB
          if (specId && branchAppStatus[specId]) {
            isApp = branchAppStatus[specId].isApp;
          } else {
            // Fallback for older database formats
            let status = branchAppStatus[branchKey];
            if (status) {
              isApp = status.isApp;
              mappedSpecId = status.speciality_id;
            } else if (specIds.length === 1) {
              status = branchAppStatus[specIds[0]];
              if (status) {
                isApp = status.isApp;
                mappedSpecId = status.speciality_id;
              }
            } else {
              for (let i = 0; i < specNames.length; i++) {
                if (branchKey.includes(specNames[i].toUpperCase()) || specNames[i].toUpperCase().includes(branchKey)) {
                  status = branchAppStatus[specIds[i]];
                  if (status) {
                    isApp = status.isApp;
                    mappedSpecId = status.speciality_id;
                    break;
                  }
                }
              }
            }
          }

          return {
            ...t,
            isApp: isApp ? 'Y' : 'N',
            _speciality_id: mappedSpecId || doctor.dmhSpecialityId || ''
          };
        });

        // If doctor was NOT customized by admin and API has OPD timings, use API parsed timings
        if (!doctor.isCustomizedByAdmin && apiParsedTimings.length > 0) {
          setDynamicTimings(apiParsedTimings);
        } else {
          setDynamicTimings(enhancedTimings.length > 0 ? enhancedTimings : (apiParsedTimings.length > 0 ? apiParsedTimings : doctor.timings || []));
        }
      } catch (err) {
        console.error('Failed to fetch opd_day_time', err);
        setDynamicTimings(doctor.timings || []);
      } finally {
        setIsLoadingTimings(false);
      }
    };
    fetchAppStatus();
  }, [doctor?.dmhDoctorId, doctor?.dmhSpecialityId]);

  return (
    <div className="bg-white rounded-[2rem] shadow-[0_8px_40px_rgb(0,0,0,0.03)] border border-slate-100/60 overflow-hidden">

      {/* Header Profile Section */}
      <div className="relative p-6 sm:p-10 border-b border-slate-100 bg-white">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12 w-full">
          <div className="w-[180px] h-[240px] md:w-[240px] md:h-[300px] rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 shadow-sm overflow-hidden text-slate-400 mx-auto md:mx-0">
            <DoctorImage
              doc={doctor}
              className="w-full h-full object-cover bg-white"
              iconClassName="w-20 h-20 text-slate-300"
            />
          </div>
          <div className="flex-1 w-full text-center md:text-left flex flex-col justify-center min-h-[240px] md:min-h-[300px]">
            <div className="w-full">
              <h2 className={`font-[900] text-[#002b5c] leading-tight mb-4 uppercase tracking-tight ${doctor?.name?.length > 20 ? 'text-xl sm:text-2xl md:text-3xl' : 'text-2xl sm:text-3xl md:text-[32px]'}`}>{doctor.name}</h2>
              <p className="text-base leading-relaxed font-medium text-slate-500 mb-6">{doctor.qualifications}</p>
              <div className="inline-flex items-center justify-center md:justify-start flex-wrap gap-2 px-4 py-2 bg-teal-50 border border-teal-100 text-[#007a87] rounded-xl text-sm font-bold uppercase tracking-wider mb-8 w-full md:w-auto h-auto text-center md:text-left">
                <Stethoscope className="w-4 h-4 shrink-0" />
                <span>{doctor.specialty}</span>
              </div>
            </div>

            <div className="mt-auto flex flex-col gap-5">
              {/* Timings Table */}
              {isLoadingTimings ? (
                <div className="w-full sm:w-fit sm:min-w-[500px] max-w-full p-6 border border-dashed border-slate-300 rounded-xl bg-slate-50 text-slate-500 font-medium text-sm flex flex-col items-center justify-center gap-3">
                  <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                  Loading OPD Schedule...
                </div>
              ) : dynamicTimings.length > 0 ? (
                <div className="w-full sm:w-fit sm:min-w-[500px] max-w-full">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Calendar className="w-4 h-4 text-[#007a87]" />
                    <span className="text-xs font-black text-[#002b5c] uppercase tracking-widest">OPD Timings</span>
                  </div>
                  <div className="overflow-x-auto rounded-t-2xl border border-slate-200 shadow-sm w-full max-w-full bg-white">
                    <table className="w-full text-[11px] sm:text-sm">
                      <thead>
                        <tr className="bg-[#002b5c] text-white">
                          <th className="text-left py-2.5 px-3 sm:py-3.5 sm:px-5 font-bold uppercase tracking-wider text-[9px] sm:text-xs whitespace-nowrap">Branch</th>
                          <th className="text-center py-2.5 px-3 sm:py-3.5 sm:px-4 font-bold uppercase tracking-wider text-[9px] sm:text-xs whitespace-nowrap">Day</th>
                          <th className="text-center py-2.5 px-4 sm:py-3.5 sm:px-6 font-bold uppercase tracking-wider text-[9px] sm:text-xs whitespace-nowrap">Time</th>
                          <th className="text-center py-2.5 px-3 sm:py-3.5 sm:px-5 font-bold uppercase tracking-wider text-[9px] sm:text-xs whitespace-nowrap">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {(() => {
                          const grouped: any[] = [];
                          let currentGroup: any = null;
                          for (const t of dynamicTimings) {
                            if (!currentGroup || currentGroup.branch !== t.branch) {
                              currentGroup = { branch: t.branch, isApp: t.isApp, _speciality_id: t._speciality_id, slots: [] };
                              grouped.push(currentGroup);
                            }
                            currentGroup.slots.push(t);
                          }

                          return grouped.map((group: any, gIdx: number) => {
                            return group.slots.map((slot: any, sIdx: number) => (
                              <tr key={`${gIdx}-${sIdx}`} className="hover:bg-teal-50/30 transition-colors even:bg-slate-50/50">
                                {sIdx === 0 && (
                                  <td rowSpan={group.slots.length} className="py-3 px-3 sm:py-4 sm:px-5 font-bold text-slate-700 uppercase tracking-wide whitespace-nowrap sm:whitespace-normal leading-snug align-middle border-r border-slate-100/50 bg-white">
                                    {group.branch}
                                  </td>
                                )}
                                <td className={`py-3 px-3 sm:py-4 sm:px-4 font-medium text-slate-600 text-center whitespace-nowrap ${sIdx !== 0 ? 'border-t border-slate-100/50' : ''}`}>{slot.day}</td>
                                <td className={`py-3 px-4 sm:py-4 sm:px-6 text-slate-600 font-medium whitespace-nowrap text-center leading-snug ${sIdx !== 0 ? 'border-t border-slate-100/50' : ''}`}>{slot.time}</td>
                                {sIdx === 0 && (
                                  <td rowSpan={group.slots.length} className="py-3 px-3 sm:py-4 sm:px-5 text-center align-middle border-l border-slate-100/50 bg-white whitespace-nowrap">
                                    {group.isApp === 'Y' && (
                                      <Link
                                        href={`/Appointment?doctor_id=${doctor.dmhDoctorId || doctor.id || ''}&speciality_id=${group._speciality_id || doctor.dmhSpecialityId || ''}&service_point_id=${doctor.dmhServicePointId || ''}`}
                                        className="inline-flex items-center justify-center px-3 py-1.5 sm:px-5 sm:py-2.5 bg-gradient-to-r from-[#007a87] to-[#006a75] hover:from-[#005f69] hover:to-[#004f58] text-white font-extrabold text-[10px] sm:text-xs uppercase tracking-wider transition-all duration-300 rounded-lg shadow-sm hover:shadow-md whitespace-nowrap"
                                      >
                                        Book
                                      </Link>
                                    )}
                                  </td>
                                )}
                              </tr>
                            ));
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>
                  <div className={`mt-0 ${additionalOpdList.length > 0 ? '' : 'rounded-b-xl'} border border-t-0 border-slate-200 bg-slate-50 py-2.5 px-4`}>
                    <p className="text-[#d9232d] text-xs font-bold text-center flex items-center justify-center gap-1.5 whitespace-nowrap">
                      <Phone className="w-3.5 h-3.5" />
                      For Appointment, please call <a href="tel:02040151100" className="hover:underline">020 4015 1100</a>
                    </p>
                  </div>
                  {additionalOpdList.length > 0 && (
                    <div className="rounded-b-xl border border-t-0 border-slate-200 bg-white overflow-x-auto">
                      <div className="px-4 py-2 bg-[#007a87]/10 border-b border-slate-200 flex items-center gap-2">
                        <span className="text-[11px] font-black text-[#002b5c] uppercase tracking-wider">Additional OPD Availability</span>
                      </div>
                      <table className="w-full text-[11px] sm:text-sm">
                        <tbody className="divide-y divide-slate-100">
                          {additionalOpdList.map((item: any, idx: number) => (
                            <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                              <td className="py-3 px-3 sm:px-5 font-bold text-[#002b5c] uppercase whitespace-nowrap border-r border-slate-100 w-[28%]">{item.branch}</td>
                              <td className="py-3 px-3 sm:px-4 text-slate-700 font-medium text-center whitespace-nowrap border-r border-slate-100 w-[22%]">{item.day}</td>
                              <td className="py-3 px-4 sm:px-6 text-slate-600 text-center">{item.time}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : doctor.timings && doctor.timings.length > 0 ? (
                <div className="w-full sm:w-fit sm:min-w-[480px] max-w-full">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Calendar className="w-4 h-4 text-[#007a87]" />
                    <span className="text-xs font-black text-[#002b5c] uppercase tracking-widest">OPD Timings</span>
                  </div>
                  <div className="overflow-x-auto rounded-t-2xl border border-slate-200 shadow-sm w-full max-w-full bg-white">
                    <table className="w-full text-[11px] sm:text-sm">
                      <thead>
                        <tr className="bg-[#002b5c] text-white">
                          <th className="text-left py-2.5 px-3 sm:py-3.5 sm:px-5 font-bold uppercase tracking-wider text-[9px] sm:text-xs whitespace-nowrap">Branch</th>
                          <th className="text-center py-2.5 px-3 sm:py-3.5 sm:px-4 font-bold uppercase tracking-wider text-[9px] sm:text-xs whitespace-nowrap">Day</th>
                          <th className="text-center py-2.5 px-4 sm:py-3.5 sm:px-6 font-bold uppercase tracking-wider text-[9px] sm:text-xs whitespace-nowrap">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {(() => {
                          const grouped: any[] = [];
                          let currentGroup: any = null;
                          for (const t of doctor.timings) {
                            if (!currentGroup || currentGroup.branch !== t.branch) {
                              currentGroup = { branch: t.branch, slots: [] };
                              grouped.push(currentGroup);
                            }
                            currentGroup.slots.push(t);
                          }

                          return grouped.map((group: any, gIdx: number) => {
                            return group.slots.map((slot: any, sIdx: number) => (
                              <tr key={`${gIdx}-${sIdx}`} className="hover:bg-teal-50/30 transition-colors even:bg-slate-50/50">
                                {sIdx === 0 && (
                                  <td rowSpan={group.slots.length} className="py-3 px-3 sm:py-4 sm:px-5 font-bold text-slate-700 uppercase tracking-wide whitespace-nowrap sm:whitespace-normal leading-snug align-middle border-r border-slate-100/50 bg-white">
                                    {group.branch}
                                  </td>
                                )}
                                <td className={`py-3 px-3 sm:py-4 sm:px-4 font-medium text-slate-600 text-center whitespace-nowrap ${sIdx !== 0 ? 'border-t border-slate-100/50' : ''}`}>{slot.day}</td>
                                <td className={`py-3 px-4 sm:py-4 sm:px-6 text-slate-600 font-medium whitespace-nowrap text-center leading-snug ${sIdx !== 0 ? 'border-t border-slate-100/50' : ''}`}>{slot.time}</td>
                              </tr>
                            ));
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>
                  <div className={`mt-0 ${additionalOpdList.length > 0 ? '' : 'rounded-b-xl'} border border-t-0 border-slate-200 bg-slate-50 py-2.5 px-4`}>
                    <p className="text-[#d9232d] text-xs font-bold text-center flex items-center justify-center gap-1.5 whitespace-nowrap">
                      <Phone className="w-3.5 h-3.5" />
                      For Appointment, please call <a href="tel:02040151100" className="hover:underline">020 4015 1100</a>
                    </p>
                  </div>
                  {additionalOpdList.length > 0 && (
                    <div className="rounded-b-xl border border-t-0 border-slate-200 bg-white overflow-x-auto">
                      <div className="px-4 py-2 bg-[#007a87]/10 border-b border-slate-200 flex items-center gap-2">
                        <span className="text-[11px] font-black text-[#002b5c] uppercase tracking-wider">Additional OPD Availability</span>
                      </div>
                      <table className="w-full text-[11px] sm:text-sm">
                        <tbody className="divide-y divide-slate-100">
                          {additionalOpdList.map((item: any, idx: number) => (
                            <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                              <td className="py-3 px-3 sm:px-5 font-bold text-[#002b5c] uppercase whitespace-nowrap border-r border-slate-100 w-[28%]">{item.branch}</td>
                              <td className="py-3 px-3 sm:px-4 text-slate-700 font-medium text-center whitespace-nowrap border-r border-slate-100 w-[22%]">{item.day}</td>
                              <td className="py-3 px-4 sm:px-6 text-slate-600 text-center">{item.time}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full sm:w-fit sm:min-w-[480px] max-w-full p-4 border border-dashed border-slate-300 rounded-xl bg-slate-50 text-slate-500 font-medium text-sm flex flex-col items-center justify-center gap-2">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  No OPD schedule available
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Body Details Section */}
      <div className="p-6 sm:p-10 bg-slate-50/30">
        <div className="space-y-8">
          {/* Full-width details — OPD timings now shown in header above */}
          <div className="space-y-8">

            {doctor.education && doctor.education.length > 0 && (
              <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
                <h3 className="text-xl font-extrabold text-[#002b5c] mb-6 flex items-center gap-3">
                  <GraduationCap className="w-6 h-6 text-[#007a87]" /> Education
                </h3>
                <ul className="space-y-4">
                  {doctor.education.map((item: any, i: number) => (
                    <li key={i} className="flex gap-4 text-slate-600 font-medium text-base leading-relaxed">
                      <div className="w-2 h-2 rounded-full bg-teal-400 shrink-0 mt-2.5 shadow-sm shadow-teal-200"></div>
                      {renderListItem(item)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {doctor.training && doctor.training.length > 0 && (
              <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
                <h3 className="text-xl font-extrabold text-[#002b5c] mb-6 flex items-center gap-3">
                  <BookOpen className="w-6 h-6 text-[#007a87]" /> Training
                </h3>
                <ul className="space-y-4">
                  {doctor.training.map((item: any, i: number) => (
                    <li key={i} className="flex gap-4 text-slate-600 font-medium text-base leading-relaxed">
                      <div className="w-2 h-2 rounded-full bg-amber-400 shrink-0 mt-2.5 shadow-sm shadow-amber-200"></div>
                      {renderListItem(item)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {doctor.experience && doctor.experience.length > 0 && (
              <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
                <h3 className="text-xl font-extrabold text-[#002b5c] mb-6 flex items-center gap-3">
                  <Briefcase className="w-6 h-6 text-[#007a87]" /> Experience
                </h3>
                <ul className="space-y-4">
                  {doctor.experience.map((item: any, i: number) => (
                    <li key={i} className="flex gap-4 text-slate-600 font-medium text-base leading-relaxed">
                      <div className="w-2 h-2 rounded-full bg-blue-400 shrink-0 mt-2.5 shadow-sm shadow-blue-200"></div>
                      {renderListItem(item)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {doctor.publications && doctor.publications.length > 0 && (
              <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100 flex-wrap gap-2">
                  <h3 className="text-xl font-extrabold text-[#002b5c] flex items-center gap-3">
                    <BookOpen className="w-6 h-6 text-[#007a87]" /> Publications
                  </h3>
                  <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                    {doctor.publications.length} {doctor.publications.length === 1 ? 'Publication' : 'Publications'}
                  </span>
                </div>
                <div className="space-y-3">
                  {doctor.publications.map((item: any, i: number) => {
                    const { displayTitle, showBadge, link, fileName, downloadUrl, viewUrl } = getDoctorPublicationDetails(doctor, item, i);

                    return (
                      <div
                        key={i}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50/70 border border-slate-100 hover:border-teal-200 hover:bg-teal-50/30 transition-all duration-200"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          {showBadge && (
                            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0 mt-0.5 border border-purple-100 font-bold text-xs">
                              #{i + 1}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-slate-800 font-semibold text-sm sm:text-base leading-snug break-words">
                              {displayTitle}
                            </p>
                          </div>
                        </div>

                        {link && (
                          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                            <a
                              href={viewUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#007a87] hover:border-teal-300 font-bold text-xs sm:text-sm tracking-wide transition-all shadow-xs"
                              title="View PDF"
                            >
                              <Eye className="w-4 h-4" />
                              <span>View</span>
                            </a>
                            <a
                              href={downloadUrl}
                              download={fileName}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#007a87] text-white hover:bg-[#005f6b] font-bold text-xs sm:text-sm tracking-wide transition-all shadow-xs"
                              title={`Download PDF as ${fileName}`}
                            >
                              <Download className="w-4 h-4" />
                              <span>Download PDF</span>
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
