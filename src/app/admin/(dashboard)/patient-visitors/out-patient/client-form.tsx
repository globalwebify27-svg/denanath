"use client";

import { useImageUpload, UploadSpinner } from "@/components/UploadOverlay";
import QuillEditor, { formatListToHtml, parseHtmlToList } from "@/components/QuillEditor";

import { useState } from "react";
import {  Plus, Trash2, Edit2, List, Activity, Settings, Info } from "lucide-react";

export default function OutPatientClientForm({ initialData }: { initialData: any }) {
  const [data, setData] = useState({
    instructions: formatListToHtml(initialData?.instructions, [
      "For availing services provided by Deenanath Mangeshkar Hospital and Research Center, registration of patient is necessary.",
      "Registration is one-time activity whereby a unique MRD number is provided to every patient and patient’s medical information is linked to this number.",
      "To make Registration Procedure hassle-free please make sure that you have either of these documents ready with you - Passport, PAN card, Adhaar card, Voter ID, Driving Licence."
    ]),
    additionalSteps: formatListToHtml(initialData?.additionalSteps, [
      "2. After registration, the patient goes to the respective OPD billing counter.",
      "3. Make the receipt for respective consultant and visit to the respective OPD reception for further guidance regarding the consultation."
    ]),
    appointmentInfo: formatListToHtml(initialData?.appointmentInfo, [
      "Some of the Outpatient Departments (OPDs) operate on an appointment system. To schedule an appointment, you can call 020-40151100.",
      "Walk-in patients will be accommodated alongside appointment patients; however, priority is given to those with appointments.",
      "In addition, some consultants offer private OPD services in the hospital, which are available by appointment only.",
      "Please note that OPDs are closed on Sundays and national holidays"
    ]),
    opConsultationImage: initialData?.opConsultationImage || "",
    generalOpds: formatListToHtml(initialData?.generalOpds, [
      "General Surgery",
      "Medicine",
      "Orthopaedics"
    ]),
    superOpds: formatListToHtml(initialData?.superOpds, [
      "Oncology",
      "Neurosurgery",
      "Cardiology"
    ]),
    chargesTable: initialData?.chargesTable || [
      { id: 1, label: "Broad Speciality Interventional", v1: "600/-", v2: "350/-", v3: "400/-", v4: "300/-", v5: "450/-", v6: "300/-" }
    ],
    rules: formatListToHtml(initialData?.rules, [
      "Re-registration charges are applicable consultant wise, after a gap of 90 days-1st visit consultation charges are applicable.",
      "Continuum visit charges are applicable to same consultant every after 10 days."
    ]),
    privateOpdText: initialData?.privateOpdText || "Private OPD : Few consultants also run Private OPD in the hospital wherein consultation will be available with prior appointment. 1st Visit Consultation charges are Rs.1000. Continumm Visit chares are Rs.500.",
    exceptionalOpdHeading: initialData?.exceptionalOpdHeading || "Exceptional OPD consultation charges:",
    exceptionalOpdText: initialData?.exceptionalOpdText || "Exceptional specialities consultation charges are up to Rs. 1500."
  });

  const handleChange = (field: string, value: string) => {
    setData({ ...data, [field]: value });
  };

  const addTableRow = () => {
    setData({
      ...data,
      chargesTable: [...data.chargesTable, { id: Date.now(), label: "", v1: "", v2: "", v3: "", v4: "", v5: "", v6: "" }]
    });
  };

  const removeTableRow = (id: number) => {
    if (!window.confirm("Are you sure you want to delete this table row?")) return;
    setData({
      ...data,
      chargesTable: data.chargesTable.filter((row: any) => row.id !== id)
    });
  };

  const updateTableRow = (id: number, field: string, value: string) => {
    setData({
      ...data,
      chargesTable: data.chargesTable.map((row: any) => row.id === id ? { ...row, [field]: value } : row)
    });
  };

  const getJsonPayload = () => {
    return JSON.stringify({
      instructions: parseHtmlToList(data.instructions),
      additionalSteps: parseHtmlToList(data.additionalSteps),
      appointmentInfo: parseHtmlToList(data.appointmentInfo),
      opConsultationImage: data.opConsultationImage,
      generalOpds: parseHtmlToList(data.generalOpds),
      superOpds: parseHtmlToList(data.superOpds),
      chargesTable: data.chargesTable,
      rules: parseHtmlToList(data.rules),
      privateOpdText: data.privateOpdText,
      exceptionalOpdText: data.exceptionalOpdText
    });
  };

  return (
    <>
      <input type="hidden" name="outPatientJson" value={getJsonPayload()} />
      
      <div className="space-y-8">
        
        {/* Guidelines */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-4 flex items-center gap-2">
            <List className="w-5 h-5 text-[#007a87]" />
            1. Registration Instructions
          </h3>
          <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Part 1 Instructions (One per line)</label>
          <QuillEditor value={data.instructions} onChange={content => handleChange('instructions', content)} />

          <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Additional Steps (One per line)</label>
          <QuillEditor value={data.additionalSteps} onChange={content => handleChange('additionalSteps', content)} />

          <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Appointment & Walk-in Info (One per line)</label>
          <QuillEditor value={data.appointmentInfo} onChange={content => handleChange('appointmentInfo', content)} />

          <div className="border-t border-slate-200 pt-6 mt-6">
            <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">OP Consultation Room Image</label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {data.opConsultationImage && (
                <div className="shrink-0">
                  <img src={data.opConsultationImage} alt="Preview" className="w-16 h-16 object-cover rounded-lg border border-gray-200" />
                </div>
              )}
              <div className="flex-1 w-full min-w-0">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const formData = new FormData();
      formData.append('file', file);
      fetch('/api/upload', {
        method: 'POST',
        body: formData
      })
      .then(res => res.json())
      .then(data => {
        if (data.url) {
                        handleChange('opConsultationImage', data.url);
                      } else { alert('Upload failed'); }
      })
      .catch(err => {
        console.error('Upload error:', err);
        alert('Upload error');
      });
                    }
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#007a87] text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#007a87]/10 file:text-[#007a87] hover:file:bg-[#007a87]/20 cursor-pointer"
                />
              </div>
              {data.opConsultationImage && (
                <button
                  type="button"
                  onClick={() => handleChange('opConsultationImage', "")}
                  className="text-white hover:text-white text-sm font-bold px-4 py-2 bg-[#003360] rounded-lg hover:bg-[#002b5c] transition-colors w-full sm:w-auto text-center shrink-0 self-start sm:self-auto"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        {/* OPD Lists */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#007a87]" />
            OPD Categories
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">General OPDs (One per line)</label>
              <QuillEditor value={data.generalOpds} onChange={content => handleChange('generalOpds', content)} />
            </div>
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Superspeciality OPDs (One per line)</label>
              <QuillEditor value={data.superOpds} onChange={content => handleChange('superOpds', content)} />
            </div>
          </div>
        </div>

        {/* Charges Table */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex justify-between items-center gap-4 mb-6">
            <h3 className="text-base text-[20px] font-black text-[#002b5c] flex items-center gap-2 min-w-0">
              <Settings className="w-5 h-5 text-[#007a87] shrink-0" />
              <span>Charges Table</span>
            </h3>
            <button 
              type="button"
              onClick={addTableRow}
              className="text-xs font-bold text-white bg-[#D9232D] px-3 py-1.5 rounded-lg hover:bg-red-700 flex items-center gap-1 transition-colors shrink-0 "
            >
              <Plus size={14} /> Add Row
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="break-words w-full text-left ">
              <thead>
                <tr className="bg-slate-200 text-slate-700 text-[11px] font-bold uppercase tracking-wider">
                  <th className="p-2 ">Category</th>
                  <th className="p-2 ">1st Visit</th>
                  <th className="p-2 ">Continuum</th>
                  <th className="p-2 ">Sr Citizen 1st</th>
                  <th className="p-2 ">Sr Cit Continuum</th>
                  <th className="p-2 ">Cross Ref</th>
                  <th className="p-2 ">Cross Ref Sr Cit</th>
                  <th className="p-2 text-center ">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.chargesTable.map((row: any) => (
                  <tr key={row.id} className="border-b border-slate-200 bg-white hover:bg-slate-50">
                    <td className="p-2">
                      <input type="text" value={row.label} onChange={(e) => updateTableRow(row.id, 'label', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Category" />
                    </td>
                    <td className="p-2">
                      <input type="text" value={row.v1} onChange={(e) => updateTableRow(row.id, 'v1', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" />
                    </td>
                    <td className="p-2">
                      <input type="text" value={row.v2} onChange={(e) => updateTableRow(row.id, 'v2', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" />
                    </td>
                    <td className="p-2">
                      <input type="text" value={row.v3} onChange={(e) => updateTableRow(row.id, 'v3', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" />
                    </td>
                    <td className="p-2">
                      <input type="text" value={row.v4} onChange={(e) => updateTableRow(row.id, 'v4', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" />
                    </td>
                    <td className="p-2">
                      <input type="text" value={row.v5} onChange={(e) => updateTableRow(row.id, 'v5', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" />
                    </td>
                    <td className="p-2">
                      <input type="text" value={row.v6} onChange={(e) => updateTableRow(row.id, 'v6', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" />
                    </td>
                    <td className="p-2 text-center">
                      <button type="button" onClick={() => removeTableRow(row.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded">
                        <Trash2 size={16} color="#D9232D" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Other Information */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-[#007a87]" />
            Additional Information
          </h3>
          
          <div className="space-y-6">
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">General Rules (One per line)</label>
              <QuillEditor value={data.rules} onChange={content => handleChange('rules', content)} />
            </div>
            
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Private OPD Text</label>
              <QuillEditor value={data.privateOpdText} onChange={content => handleChange('privateOpdText', content)} />
            </div>

            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-2">Exceptional OPD Heading</label>
              <input
                type="text"
                value={data.exceptionalOpdHeading || ""}
                onChange={e => handleChange('exceptionalOpdHeading', e.target.value)}
                placeholder="Exceptional OPD consultation charges:"
                className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 mb-3 focus:outline-none focus:ring-2 focus:ring-[#007a87]/30 focus:border-[#007a87]"
              />
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Exceptional OPD Text</label>
              <input 
                type="text" 
                value={data.exceptionalOpdText} 
                onChange={(e) => handleChange('exceptionalOpdText', e.target.value)}
                className="w-full p-4 border border-gray-200 rounded-xl focus:ring-[#007a87] focus:outline-none text-sm"
              />
            </div>
          </div>
        </div>

      </div>

      
    </>
  );
}
