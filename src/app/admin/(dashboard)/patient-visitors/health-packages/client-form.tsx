"use client";
import QuillEditor, { formatListToHtml, parseHtmlToList } from "@/components/QuillEditor";

import { useState } from "react";
import { Plus, Trash2, CheckCircle2, Building2, FileText, IndianRupee, Upload } from "lucide-react";
import { useImageUpload, UploadSpinner } from "@/components/UploadOverlay";

export default function HealthPackagesClientForm({ initialData }: { initialData: any }) {
  const { uploading, handleUpload } = useImageUpload();
  const [data, setData] = useState({
    packages: initialData?.packages ? initialData.packages.map((p: any) => ({
      ...p,
      id: p.id || Date.now() + Math.random(),
      testsStr: formatListToHtml(p.tests)
    })) : [
      { id: Date.now() + 1, name: "Basic Package", cost: "3820.00", payable: "3450.00", testsStr: formatListToHtml(["Physician Consultation", "Eye Consultation", "Haemogram", "BSL (F & PP)", "Lipid Profile", "Sr. Creatinine", "Urine Routine/Microscopy", "ECG", "Chest X Ray"]) },
      { id: Date.now() + 2, name: "Senior Citizen", cost: "3890.00", payable: "3400.00", testsStr: formatListToHtml(["Physician Consultation", "Haemogram", "BSL (F &PP)", "Lipid Profile", "Sr. Creatinine", "Sr. TSH (Ultra)", "Urine Routine/Microscopy", "Blood Urea Level", "HbA1C", "ECG", "Chest X Ray"]) },
      { id: Date.now() + 3, name: "Executive - A", cost: "6540.00", payable: "5900.00", testsStr: formatListToHtml(["Physician Consultation", "Eye Consultation", "Haemogram", "BSL (F &PP)", "Lipid Profile", "Sr. Creatinine", "HbA1c", "Sr. TSH (Ultra)", "Urine Routine/Microscopy", "Blood Urea Level", "ECG", "Chest X Ray", "TMT(Stress Test)"]) },
      { id: Date.now() + 4, name: "Executive - B", cost: "8740.00", payable: "7850.00", testsStr: formatListToHtml(["Physician Consultation", "Eye Consultation", "Haemogram", "BSL (F &PP)", "Lipid Profile", "Sr. Creatinine", "Urine Routine/Microscopy", "Blood Urea Level", "SGOT", "SGPT", "HbA1c", "Sr. TSH (Ultra)", "ECG", "Chest X Ray", "TMT(Stress Test)", "Sonography (Abd + Pelvis)"]) },
      { id: Date.now() + 5, name: "Well Woman - I", cost: "5100.00", payable: "4770.00", testsStr: formatListToHtml(["Gynaec Consultation", "HPV-Genotyping (16,18)", "Digital Mammography"]) },
      { id: Date.now() + 6, name: "Well Woman - II", cost: "6900.00", payable: "6390.00", testsStr: formatListToHtml(["Gynaec Consultation", "HPV Genotyping (16,18)", "Digital Mammography", "Sonography (Abd + Pelvis)"]) },
      { id: Date.now() + 7, name: "Well Woman - III", cost: "5100.00", payable: "4590.00", testsStr: formatListToHtml(["Gynaec Consultation", "Digital Mammography", "Sonography (Abd + Pelvis)"]) },
      { id: Date.now() + 8, name: "Well Woman - IV", cost: "4200.00", payable: "3960.00", testsStr: formatListToHtml(["Gynaec Consultation", "HPV Genotyping (16,18)", "Sonography (Abd + Pelvis)"]) },
      { id: Date.now() + 9, name: "Comprehensive Package", cost: "8540.00", payable: "7700.00", testsStr: formatListToHtml(["Physician Consultation", "Haemogram", "BSL (F &PP)", "Lipid Profile", "Liver Function Test (Sr. Bilirubin, SGPT, SGOT, Sr. Alkaline Phosphatase,Sr. Protein)", "Renal Function Test (Blood Urea Level, Sr. Creatinine, Sr. Electrolytes, Sr. Uric Acid, Sr. Calcium, Sr. Phosphorus)", "Urine Routine/Microscopy", "HbA1c", "Sr. TSH (Ultra)", "ECG", "Chest X Ray", "TMT(Stress Test)", "Sonography (Abd + Pelvis)"]) },
      { id: Date.now() + 10, name: "Super Comprehensive Package", cost: "12090.00", payable: "10880.00", testsStr: formatListToHtml(["Physician Consultation", "Eye Consultation", "Haemogram", "BSL (F &PP)", "Lipid Profile", "Liver Function Test (Sr. Bilirubin, SGPT, SGOT, Sr. Alkaline Phosphatase,Sr. Protein)", "Renal Function Test (Blood Urea Level, Sr. Creatinine, Sr. Electrolytes, Sr. Uric Acid, Sr. Calcium, Sr. Phosphorus)", "Urine Routine/Microscopy", "HbA1c", "Sr. Vit B12", "25 OH Vit D", "Thyroid Function Test", "ECG", "Chest X Ray", "TMT(Stress Test)", "Sonography (Abd+Pel)"]) },
      { id: Date.now() + 11, name: "Super Comprehensive For Senior Citizen", cost: "12040.00", payable: "10350.00", testsStr: formatListToHtml(["Physician Consultation", "Eye Consultation", "Haemogram", "BSL (F &PP)", "Lipid Profile", "Liver Function Test (Sr. Bilirubin, SGPT, SGOT, Sr. Alkaline Phosphatase,Sr. Protein)", "Renal Function Test (Blood Urea Level, Sr. Creatinine, Sr. Electrolytes, Sr. Uric Acid, Sr. Calcium, Sr. Phosphorus)", "Urine Routine/Microscopy", "HbA1c", "Sr. Vit B12", "25 OH Vit D", "Thyroid Function Test", "ECG", "Chest X Ray", "2 D Echo + Colour Doppler", "Sonography (Abd+Pel)"]) }
    ],
    companyList: formatListToHtml(initialData?.companyList, [
      "AAM India Manufacturing Corporation Pvt Ltd",
      "ARAI (The Automotive Research Association of India)",
      "Fleetguard Filters Private Limited",
      "Bajaj Finserve Health Ltd",
      "Indian Oil Corporation Ltd ( IOCL)",
      "Jnana Prabodhini Medical Trust (JPMT)",
      "Maharshi Karve Stree Shikshan Sanstha (MKSS)",
      "Media Ocean India Pvt Ltd",
      "Prayas Health Group",
      "Prayas Energey Group",
      "Sheetal Wireless Technologies Pvt Ltd",
      "SVC Co Operative Bank Ltd",
      "Tata Motors Ltd",
      "Thyssen Krupp Industrial Solutions (India) Pvt Ltd",
      "Wai Technologies Pvt Ltd"
    ]),
    instructions: formatListToHtml(initialData?.instructions, [
      "Kindly take prior appointment.",
      "For first time registration please bring a photo id proof such as PAN Card, Aadhaar Card, Passport.",
      "Please ensure you have fasted overnight (8 to 10 hrs) prior to the check-up.",
      "Do not consume any alcoholic beverages in any form for 72 hours prior to check-up.",
      "Please bring all your medical prescriptions and previous medical records with you.",
      "Kindly inform the Health Check reception if you have any history of diabetes or cardiac problem.",
      "We kindly request male participants in the TMT test to consider shaving their chest. Your co-operation is appreciated.",
      "We kindly request all corporate clients to bring company letter, employee ID, or any confirmation letter if credit billing is required.",
      "Please wear minimum jewellery on the day of health check-up.",
      "Access your investigation reports electronically on the patient portal the same day or following day.",
      "Any additional tests suggested by the Doctor during the consultation that are not included in the package will incur extra charge."
    ]),
    womenNote: initialData?.womenNote !== undefined ? initialData.womenNote : "Pregnant woman or those suspecting pregnancy should inform us and are advised to avoid X-rays or similar test. It is advisable to refrain from undergoing any health check up during menstruation.",
    appointmentPhones: initialData?.appointmentPhones ? initialData.appointmentPhones.join('\n') : "020 – 40151011\n020 – 40151015\n9158885173",
    appointmentTimings: initialData?.appointmentTimings !== undefined ? initialData.appointmentTimings : "Mon to Sat, 10 a.m. to 6 p.m.",
    appointmentEmail: initialData?.appointmentEmail !== undefined ? initialData.appointmentEmail : "pr@dmhospital.org",
    qrCodeLabel: initialData?.qrCodeLabel !== undefined ? initialData.qrCodeLabel : "For first time registration please refer to this QR code.",
    qrCodeImage: initialData?.qrCodeImage || ""
  });

  const handleChange = (field: string, value: string) => {
    setData({ ...data, [field]: value });
  };

  const addPackage = () => {
    setData({
      ...data,
      packages: [...data.packages, { id: Date.now(), name: "", cost: "", payable: "", testsStr: "" }]
    });
  };

  const removePackage = (id: number) => {
    if (!window.confirm("Are you sure you want to delete this health package?")) return;
    setData({
      ...data,
      packages: data.packages.filter((p: any) => p.id !== id)
    });
  };

  const updatePackage = (id: number, field: string, value: string) => {
    setData({
      ...data,
      packages: data.packages.map((p: any) => p.id === id ? { ...p, [field]: value } : p)
    });
  };

  const getJsonPayload = () => {
    const payload = {
      packages: data.packages.map((p: any) => ({
        name: p.name,
        cost: p.cost,
        payable: p.payable,
        tests: parseHtmlToList(p.testsStr)
      })),
      companyList: parseHtmlToList(data.companyList),
      instructions: parseHtmlToList(data.instructions),
      womenNote: data.womenNote,
      appointmentPhones: data.appointmentPhones.split('\n').map((s: string) => s.trim()).filter((s: string) => s),
      appointmentTimings: data.appointmentTimings,
      appointmentEmail: data.appointmentEmail,
      qrCodeLabel: data.qrCodeLabel,
      qrCodeImage: data.qrCodeImage
    };
    return JSON.stringify(payload);
  };

  return (
    <>
      <input type="hidden" name="healthPackagesJson" value={getJsonPayload()} />
      
      <div className="space-y-8">
        
        {/* Packages List */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base text-[20px] font-black text-[#002b5c] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#007a87]" />
              Health Packages
            </h3>
            <button 
              type="button"
              onClick={addPackage}
              className="text-xs font-bold text-white bg-[#D9232D] px-3 py-1.5 rounded-lg hover:bg-red-700 flex items-center gap-1 transition-colors shrink-0 "
            >
              <Plus size={14} /> Add Package
            </button>
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {data.packages.map((pkg: any) => (
              <div key={pkg.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative">
                <button 
                  type="button" 
                  onClick={() => removePackage(pkg.id)}
                  className="absolute top-4 right-4 p-1.5 text-rose-500 hover:bg-rose-50 rounded"
                >
                  <Trash2 size={16} color="#D9232D" />
                </button>
                
                <div className="grid grid-cols-1 gap-4 mb-4 pr-8">
                  <div>
                    <label className="block text-[10px] font-[800] text-gray-700 uppercase tracking-widest mb-1">Package Name</label>
                    <input type="text" value={pkg.name} onChange={(e) => updatePackage(pkg.id, 'name', e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#007a87]/30 focus:border-[#007a87] transition-all duration-200 text-slate-700 font-medium text-[20px] font-black text-[#002b5c]" placeholder="e.g. Basic Package" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-[800] text-gray-700 uppercase tracking-widest mb-1">Total Cost</label>
                      <input type="text" value={pkg.cost} onChange={(e) => updatePackage(pkg.id, 'cost', e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#007a87]/30 focus:border-[#007a87] transition-all duration-200 text-slate-700 font-medium text-sm" placeholder="3820.00" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-[800] text-[#007a87] uppercase tracking-widest mb-1">Payable Amount</label>
                      <input type="text" value={pkg.payable} onChange={(e) => updatePackage(pkg.id, 'payable', e.target.value)} className="w-full p-3 bg-teal-50 border border-teal-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#007a87]/30 focus:border-[#007a87] transition-all duration-200 text-slate-700 font-medium text-sm" placeholder="3450.00" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-[800] text-gray-700 uppercase tracking-widest mb-1">Tests Included (One per line)</label>
                    <QuillEditor value={pkg.testsStr} onChange={content => updatePackage(pkg.id, 'testsStr', content)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Instructions and Companies */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
            <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#007a87]" />
              Important Instructions
            </h3>
            <p className="text-sm text-slate-500 mb-4">Enter each instruction on a new line.</p>
            <QuillEditor value={data.instructions} onChange={content => handleChange('instructions', content)} />
            
            <h4 className="font-bold text-slate-700 mb-3">For Women Disclaimer</h4>
            <QuillEditor value={data.womenNote} onChange={content => handleChange('womenNote', content)} />
          </div>

          <div className="space-y-6">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#007a87]" />
                Book Appointment Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-2">Phone Numbers (One per line)</label>
                  <textarea 
                    value={data.appointmentPhones} 
                    onChange={(e) => handleChange('appointmentPhones', e.target.value)}
                    rows={3}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-[#007a87] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-2">Timings</label>
                  <input 
                    type="text" 
                    value={data.appointmentTimings} 
                    onChange={(e) => handleChange('appointmentTimings', e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-[#007a87] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-2">Email</label>
                  <input 
                    type="text" 
                    value={data.appointmentEmail} 
                    onChange={(e) => handleChange('appointmentEmail', e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-[#007a87] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-2">Registration QR Code Label</label>
                  <input 
                    type="text" 
                    value={data.qrCodeLabel} 
                    onChange={(e) => handleChange('qrCodeLabel', e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-[#007a87] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-2">Registration QR Code Image</label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input 
                      type="text" 
                      value={data.qrCodeImage} 
                      onChange={(e) => handleChange('qrCodeImage', e.target.value)}
                      placeholder="https://... or upload image"
                      className="flex-1 p-3 border border-gray-200 rounded-lg focus:ring-[#007a87] focus:outline-none text-sm"
                    />
                    <label className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#007a87] hover:bg-[#00616b] text-white rounded-lg text-sm font-bold cursor-pointer transition-colors shrink-0">
                      <Upload className="w-4 h-4" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await handleUpload(file, "health-packages-qr");
                          if (url) handleChange("qrCodeImage", url);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                  {(data.qrCodeImage || uploading("health-packages-qr")) && (
                    <div className="relative inline-block mt-3">
                      {uploading("health-packages-qr") && <UploadSpinner />}
                      <img src={data.qrCodeImage || undefined} alt="QR Preview" className="w-24 h-24 object-contain border border-slate-200 rounded-lg bg-white p-1" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#007a87]" />
                Corporate Company List
              </h3>
              <p className="text-sm text-slate-500 mb-4">Enter each company name on a new line.</p>
              <QuillEditor value={data.companyList} onChange={content => handleChange('companyList', content)} />
            </div>
          </div>
        </div>

      </div>

      
    </>
  );
}
