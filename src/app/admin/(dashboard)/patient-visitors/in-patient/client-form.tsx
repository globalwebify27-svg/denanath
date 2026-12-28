"use client";
import NavigationMenuToggle from "@/components/NavigationMenuToggle";
import QuillEditor from "@/components/QuillEditor";


import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, HeartPulse, List, Bed, ShieldCheck, Phone, CheckCircle2, Search } from "lucide-react";

function cleanItem(str: string): string {
  if (!str) return '';
  return str
    .replace(/&nbsp;/g, ' ')
    .replace(/^<p[^>]*>/i, '')
    .replace(/<\/p>$/i, '')
    .replace(/^<li[^>]*>/i, '')
    .replace(/<\/li>$/i, '')
    .trim();
}

function parseHtmlToList(html: any): string[] {
  if (!html) return [];
  if (Array.isArray(html)) {
    return html.map(s => (typeof s === 'string' ? cleanItem(s) : String(s))).filter(Boolean);
  }
  if (typeof html !== 'string') return [];

  const trimmed = html.trim();
  if (!trimmed) return [];

  const liMatches = trimmed.match(/<li[^>]*>([\s\S]*?)<\/li>/gi);
  if (liMatches && liMatches.length > 0) {
    return liMatches
      .map(li => {
        const inner = li.replace(/^<li[^>]*>/i, '').replace(/<\/li>$/i, '');
        return cleanItem(inner);
      })
      .filter(Boolean);
  }

  const pMatches = trimmed.match(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  if (pMatches && pMatches.length > 0) {
    return pMatches
      .map(p => {
        const inner = p.replace(/^<p[^>]*>/i, '').replace(/<\/p>$/i, '');
        return cleanItem(inner);
      })
      .filter(Boolean);
  }

  return trimmed
    .replace(/<br\s*\/?>/gi, '\n')
    .split('\n')
    .map(s => cleanItem(s))
    .filter(Boolean);
}

function formatListToHtml(input: any, defaultItems: string[] = []): string {
  const items = parseHtmlToList(input);
  const finalItems = items.length > 0 ? items : defaultItems;
  return `<ul>\n${finalItems.map(it => `  <li>${it}</li>`).join('\n')}\n</ul>`;
}

function formatOrderedListToHtml(input: any, defaultItems: string[] = []): string {
  const items = parseHtmlToList(input);
  const finalItems = items.length > 0 ? items : defaultItems;
  return `<ol>\n${finalItems.map(it => `  <li>${it}</li>`).join('\n')}\n</ol>`;
}

const defaultGuidelines = [
  "Patient should be physically present in the hospital premises at the time of admission.",
  "To facilitate the process of Registration/Admission/Charity/Mediclaim, please ensure to carry patients ID proof (Adhar card, Pan card, Voting card, Driving license, Passport).",
  "Patients are advised not to keep any valuables, jewellery or other costly items with them during their stay at the Hospital.",
  "You can ask for room service for: a. Pharmacy, b. Diet, c. WiFi.",
  "Please do not Smoke or Spit in the Hospital premises.",
  "Please remember that the total cost of Treatment/Procedure will vary as per your ward/room.",
  "No room booking service: rooms and hospital can not be booked in advance as exact discharge time of admitted patients can not be predicted and admission can not be denied to any patients needing treatment."
];

const defaultTpa = ["Ericson Tpa Healthcare Pvt Ltd", "Family Health Plan Insurance Tpa Ltd", "Genins India Tpa Ltd"];
const defaultInsurance = ["Acko General Insurance Company", "Aditya Birla Health Insurance Co.Ltd", "Bajaj Alliance General Insurance Co. Ltd."];
const defaultCorporate = ["Bharat Electronic Ltd", "Cummins India Ltd", "TATA Motors"];
const defaultIcu = ["High Dependency Unit (HDU)", "General Bed", "Private Room w/o AC", "Private Room with AC", "Deluxe Room"];
const defaultNicu = ["Nursery Care", "Intermidiate Care", "High Dependancy"];
const defaultPicu = ["Step Down Bed", "Non Ventilated Bed", "Ventilated Bed"];
const defaultMealNotes = ["Tea-Coffee vending machines on each floor.", "Coffee shop is open for 24 hours.", "The hospital diet is optional."];
const defaultAdmissionProcedure = [
  "Confirm the room type which you will be staying in. All charges are based on a standard room, so please note your total bill may change in accordance to this.",
  "You will be asked to complete an 'Admission Form' and verify who will be responsible for your medical expenses.",
  "After admission, the patient will be guided to the allotted room. Porter assistance will be arranged upon request, based on the patient's condition and requirements.",
  "Once you arrive, a nurse or coordinator will explain about the facilities in your room and you will be asked to make a preference for your meals (meals are not compulsory in the hospital, you can bring meals from outside).",
  "The nurse will ask you to change your clothes into the hospital pyjamas and your temperature and blood pressure will be checked.",
  "Additionally, if you need to undergo any minor or major surgery, you will be asked to sign Consent form in order to give permission to the Hospital to proceed.",
  "If you have any questions at this point, please do not hesitate to ask our nurse or request for a coordinator."
];
const defaultPreAuthRequirements = [
  "Health Insurance Policy copy, must for individual policy holders. Photo ID card if issued by TPA, Employee ID card (corporate policy holder)",
  "Patient and Policy holder Aadhar Card, PAN card.",
  "Passport size photo only for (Max Bhupa, Applo Munich, SBI General Ins., Manipal and Cigna TTK)",
  "Admission note given by your treating doctor.",
  "All necessary investigations reports.",
  "Address proof (electricity bill) telephone bill / Rental agreement copy / bank statement.",
  "Our liaison officer will guide you for filling pre-authorization."
];

export default function InPatientClientForm({ initialData }: { initialData: any }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    guidelines: formatListToHtml(initialData?.guidelines, defaultGuidelines),
    roomNote: initialData?.roomNote ?? "* All the rooms have central oxygen & suction connection, attendant bed, bed-side locker.",
    mainBuildingRooms: initialData?.mainBuildingRooms ? initialData.mainBuildingRooms : [
      { id: 1, name: "GS Special Room A (Patient & Relative Room)", rate: "15000/-", fac: "One Attendant Bed, Attached Toilet- Attendant Bathroom, A/C As Well As Windows, Fan, Tv, Telephone, Sofaset, Refrigerator, Ward Robe" },
      { id: 3, name: "GS Special Room B", rate: "9000/-", fac: "One Attendant Bed, Attached Toilet- Attendant Bathroom, A/C As Well As Windows, Fan, Tv, Telephone, Sofaset, Refrigerator, Ward Robe," },
      { id: 4, name: "GS Private A", rate: "4500/-", fac: "One Attendant Bed, Attached Toilet-Bathroom, A/C As Well As Windows, Tv, Telephone, Sofaset, Refrigerator, Ward Robe, Fan" },
      { id: 5, name: "GS Private B", rate: "4000/-", fac: "One Attendant Bed, Attached Toilet-Bathroom, A/C As Well As Windows, Tv, Telephone, Sofaset, Ward Robe, Fan" },
      { id: 6, name: "GS Private C", rate: "3000/-", fac: "One Attendant Bed, Attached Toilet-Bathroom, Ventilated Room, Tv, Telephone, Ward Robe, Fan,Non A/C" },
      { id: 7, name: "GS Private D", rate: "2500/-", fac: "One Attendant Bed, Attached Toilet-Bathroom, A/C, Ventilation through A/C And Fan, Tv, Telephone, Ward Robe, No Window" },
      { id: 8, name: "GS Semi Private", rate: "1700/-", fac: "Only One Patient In A Room, One Attendant Bed, Shared Toilet For 4 Rooms, Telephone, No Tv" },
      { id: 9, name: "General Ward", rate: "600/-", fac: "Telephone" },
      { id: 10, name: "GS Day Care (Non AC)", rate: "1100/-", fac: "Common Ward For Male And Female" }
    ],
    superSpecialityRooms: initialData?.superSpecialityRooms ? initialData.superSpecialityRooms : [
      { id: 1, name: "SS Super Deluxe A (Patient & Relative Room)", rate: "9000/-", fac: "Patient Room: One attendant bed, Attached toilet-bathroom, A/C as well as windows, Tv, Telephone, Sofaset, Refrigerator, Ward Robe. Relative Room: No window, One bed, One sofa, TV, AC" },
      { id: 3, name: "SS Super Deluxe B (Window room)", rate: "6700/-", fac: "One attendant bed, Attached toilet-bathroom, A/C, Tv, Telephone, Sofaset, Refrigerator, Ward robe" },
      { id: 4, name: "SS Super Deluxe B (Non Window room)", rate: "6700/-", fac: "One attendant bed, Attached toilet-bathroom, A/C, Tv, Telephone, Sofaset, Refrigerator, Ward robe" },
      { id: 5, name: "SS Super Deluxe C", rate: "6200/-", fac: "One attendant bed, A/C, Tv, Telephone, Sofaset, Refrigerator, Ward robe" },
      { id: 6, name: "SS Private AC", rate: "4500/-", fac: "One Attendant Bed, Attached Toilet-Bathroom, A/C, Windows, Fan, Tv, Telephone, Sofaset, Refrigerator, WardRobe" },
      { id: 7, name: "SS Private Non-AC", rate: "4000/-", fac: "One Attendant Bed, Attached Toilet-Bathroom, Ventilated Room, Fan, Tv, Telephone, Wardrobe, Non-AC" },
      { id: 8, name: "SS Semi Private A (Obs-Gyn)", rate: "2200/-", fac: "One Attendant Bed, Separate Toilet-Bathroom, A/C, Telephone, No TV" },
      { id: 9, name: "SS Semi Private B", rate: "1700/-", fac: "Only One Patient In A Room, One Attendant Bed, Shared Toilet For 4 Rooms, Telephone, No Tv" },
      { id: 10, name: "SS Day Care (AC)", rate: "1300/-", fac: "Common Ward For Male And Female" }
    ],
    tpaCompanies: formatListToHtml(initialData?.tpaCompanies, defaultTpa),
    insuranceCompanies: formatListToHtml(initialData?.insuranceCompanies, defaultInsurance),
    corporateCompanies: formatListToHtml(initialData?.corporateCompanies, defaultCorporate),
    admissionDetails: initialData?.admissionDetails || {
      gsBuilding: { location: "Ground floor B wing", time: "24/7", contact: "020 40151019" },
      ssBuilding: { location: "Behind Reception", time: "7am to 10pm (Sunday closed)", contact: "020 49153024" }
    },
    mainBuildingPhones: initialData?.mainBuildingPhones || [
      { id: 1, label: "Operator Assistance", number: "40151000" },
      { id: 2, label: "Emergency", number: "40151024 / 27 / 65" },
      { id: 3, label: "ICU", number: "40151155 / 40151152" },
      { id: 4, label: "PICU", number: "40151297 / 40151217" },
      { id: 5, label: "Public Relation", number: "40151011 / 40151015" },
      { id: 6, label: "Pharmacy", number: "40151041 / 40151040" }
    ],
    superSpecialityPhones: initialData?.superSpecialityPhones || [
      { id: 1, label: "Operator Assistance", number: "020 49153000" },
      { id: 2, label: "ICU", number: "49153483 / 49153484" },
      { id: 3, label: "NICU", number: "49153380 / 49153381" },
      { id: 4, label: "Pharmacy", number: "49153009" },
      { id: 5, label: "Blood Bank", number: "49153081 / 49153089" }
    ],
    icuList: formatListToHtml(initialData?.icuList, defaultIcu),
    nicuList: formatListToHtml(initialData?.nicuList, defaultNicu),
    picuList: formatListToHtml(initialData?.picuList, defaultPicu),
    mealTimings: initialData?.mealTimings || [
      { id: 1, name: "Morning Tea", time: "07.00am - 07.30am" },
      { id: 2, name: "Breakfast & Milk", time: "08.30am - 09.00am" },
      { id: 3, name: "Lunch", time: "12.30pm - 01.30pm" },
      { id: 4, name: "Afternoon Tea", time: "03.30pm - 04.00pm" },
      { id: 5, name: "Dinner", time: "07.00pm - 08.00pm" }
    ],
    mealNotes: formatListToHtml(initialData?.mealNotes, defaultMealNotes),
    admissionProcedure: formatOrderedListToHtml(initialData?.admissionProcedure, defaultAdmissionProcedure),
    cashlessDescription: formatListToHtml(initialData?.cashlessDescription, [
      "All Health Insurance Companies offer cashless hospitalization facility to their policy Holders. Most Insurance companies, particularly Public Sector Insurance companies provide cashless facility through TPA (Third Party Administrator). The insurance company, TPA and network hospital have entered into an agreement to ensure smooth cashless facility for all eligible policy holders.",
      "As a policy holder one should be familiar with the terms TPA, cashless process, Network Hospital and Non-Network Hospital.",
      "Name and Address of your TPA is usually mentioned on Policy document. In case of hospitalization, when you get admitted to a Network Hospital you will be eligible for cashless hospitalization, subject to the other terms and condition mentioned in your policy being fulfilled. If you are admitted to a Non-Network Hospital, you will have to settle the bill directly to the hospital and then seek re-imbursement through your TPA.",
      "NOTE: One must understand that cashless treatment does not mean free treatment. We as a network hospital have volunteered to provide this facility as a value added service to help you as our out-patient in this process.",
      "In short, Cashless hospitalization is a facility provided by health insurance Company that enables an insured customer to obtain admission and undergo the required treatment without a direct payment. The assigned TPA will mediate between the network hospital (DMH) and the insurance company to settle the bills on behalf of the insured customer.",
      "For planned admissions (where your surgery is already decided) you must get your initial approval prior to your admission date by visiting our Mediclaim help desk. However, for emergency and walk-in admission you can contact the Mediclaim help desk immediately on admission."
    ]),
    cashlessContacts: initialData?.cashlessContacts || {
      gsBuilding: { location: "2nd floor 'C' wing", phone: "020 40151258, 020 40151259,\n020 - 40151254", email: "mediclaim@dmhospital.org" },
      ssBuilding: { location: "Ground Floor, R. No 28\nFor all patients: 8th Floor – 3877 / 3861", phone: "020 49153070, 020 49153071\n020 49153038", email: "mediclaim@dmhospital.org" }
    },
    preAuthDetails: {
      timing: initialData?.preAuthDetails?.timing || "For pre-authorization\n10.00 a.m. to 1.30 p.m. & 3 p.m. to 6 p.m. Mon. to Sat. & Sun. 10 a.m. to 2 p.m.",
      requirementsHeading: initialData?.preAuthDetails?.requirementsHeading || "At the Mediclaim Department, you need to bring:",
      requirements: formatListToHtml(initialData?.preAuthDetails?.requirements, defaultPreAuthRequirements)
    },
    seoMetaTitle: initialData?.seoMetaTitle || "",
    seoMetaDescription: initialData?.seoMetaDescription || "",
    seoKeywords: initialData?.seoKeywords || ""
  });

  const handleChange = (field: string, value: string) => {
    setData({ ...data, [field]: value });
  };

  const updateMainRoom = (id: number, field: string, value: any) => {
    setData({
      ...data,
      mainBuildingRooms: data.mainBuildingRooms.map((r: any) => r.id === id ? { ...r, [field]: value } : r)
    });
  };

  const updateSuperRoom = (id: number, field: string, value: any) => {
    setData({
      ...data,
      superSpecialityRooms: data.superSpecialityRooms.map((r: any) => r.id === id ? { ...r, [field]: value } : r)
    });
  };

  const [newRoomIds, setNewRoomIds] = useState<number[]>([]);

  const addMainRoom = () => {
    const id = Date.now();
    setNewRoomIds(prev => [id, ...prev]);
    setData({ ...data, mainBuildingRooms: [...data.mainBuildingRooms, { id, name: "", rate: "", fac: "", images: ["/images/hospital.webp"] }] });
  };

  const addSuperRoom = () => {
    const id = Date.now();
    setNewRoomIds(prev => [id, ...prev]);
    setData({ ...data, superSpecialityRooms: [...data.superSpecialityRooms, { id, name: "", rate: "", fac: "", images: ["/images/hospital1.webp"] }] });
  };

  const removeMainRoom = (id: number) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;
    setData({ ...data, mainBuildingRooms: data.mainBuildingRooms.filter((r: any) => r.id !== id) });
  };

  const removeSuperRoom = (id: number) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;
    setData({ ...data, superSpecialityRooms: data.superSpecialityRooms.filter((r: any) => r.id !== id) });
  };

  const updateAdmission = (building: 'gsBuilding' | 'ssBuilding', field: string, value: string) => {
    setData({
      ...data,
      admissionDetails: {
        ...data.admissionDetails,
        [building]: {
          ...data.admissionDetails[building],
          [field]: value
        }
      }
    });
  };

  const updatePhone = (type: 'mainBuildingPhones' | 'superSpecialityPhones', id: number, field: string, value: string) => {
    setData({
      ...data,
      [type]: data[type].map((p: any) => p.id === id ? { ...p, [field]: value } : p)
    });
  };

  const addPhone = (type: 'mainBuildingPhones' | 'superSpecialityPhones') => {
    setData({ ...data, [type]: [...data[type], { id: Date.now(), label: "", number: "" }] });
  };

  const removePhone = (type: 'mainBuildingPhones' | 'superSpecialityPhones', id: number) => {
    if (!window.confirm("Are you sure you want to delete this phone contact?")) return;
    setData({ ...data, [type]: data[type].filter((p: any) => p.id !== id) });
  };

  const getJsonPayload = () => {
    const d: any = data;
    return JSON.stringify({
      guidelines: parseHtmlToList(d.guidelines),
      mainBuildingRooms: d.mainBuildingRooms,
      superSpecialityRooms: d.superSpecialityRooms,
      tpaCompanies: parseHtmlToList(d.tpaCompanies),
      insuranceCompanies: parseHtmlToList(d.insuranceCompanies),
      corporateCompanies: parseHtmlToList(d.corporateCompanies),
      admissionDetails: d.admissionDetails,
      mainBuildingPhones: d.mainBuildingPhones,
      superSpecialityPhones: d.superSpecialityPhones,
      icuList: parseHtmlToList(d.icuList),
      nicuList: parseHtmlToList(d.nicuList),
      picuList: parseHtmlToList(d.picuList),
      mealTimings: d.mealTimings,
      mealNotes: parseHtmlToList(d.mealNotes),
      admissionProcedure: parseHtmlToList(d.admissionProcedure),
      cashlessProcedure: d.cashlessProcedure,
      cashlessDescription: parseHtmlToList(d.cashlessDescription),
      cashlessContacts: d.cashlessContacts,
      preAuthDetails: {
        timing: d.preAuthDetails.timing,
        requirementsHeading: d.preAuthDetails.requirementsHeading,
        requirements: parseHtmlToList(d.preAuthDetails.requirements)
      },
      seoMetaTitle: d.seoMetaTitle,
      seoMetaDescription: d.seoMetaDescription,
      seoKeywords: d.seoKeywords
    });
  };

  const updatePreAuthDetails = (field: string, value: string) => {
    setData({
      ...data,
      preAuthDetails: { ...data.preAuthDetails, [field]: value }
    });
  };

  const updateMealTiming = (id: number, field: string, value: string) => {
    setData({
      ...data,
      mealTimings: data.mealTimings.map((m: any) => m.id === id ? { ...m, [field]: value } : m)
    });
  };

  const updateCashlessContact = (building: 'gsBuilding' | 'ssBuilding', field: string, value: string) => {
    setData({
      ...data,
      cashlessContacts: {
        ...data.cashlessContacts,
        [building]: {
          ...data.cashlessContacts[building],
          [field]: value
        }
      }
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = getJsonPayload();
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          key: 'page_in_patient', 
          value: payload,
          pathsToRevalidate: ["/admin/patient-visitors/in-patient", "/in-patient"]
        })
      });
      if (!res.ok) throw new Error("Failed to save");
      alert("Saved successfully!");
      router.refresh();
    } catch (e) {
      console.error(e);
      alert("Failed to save. Payload might be too large.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      
      {/* Header */}
      <div className="mb-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-[#002b5c] to-[#007a87]"></div>
        <div className="z-10 relative">
          <h1 className="text-[32px] md:text-[40px] font-black text-[#002b5c] tracking-tight leading-tight mb-2 flex items-center gap-3">
            Patient & Visitors: In Patient Guide
          </h1>
          <p className="text-[15px] font-medium text-slate-500 max-w-xl leading-relaxed">
            Manage the information displayed on the In Patient Guide page.
          </p>
            <NavigationMenuToggle href="/in-patient" />
        </div>
        <div className="z-10 shrink-0 mt-4 lg:mt-0 flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-[#007a87] text-white px-6 py-3 rounded-xl hover:bg-[#006570] hover:shadow-lg transition-all duration-300 font-bold text-sm shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <Save size={18} />
            )}
            <span>{loading ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
        {/* subtle background decoration */}
        <div className="absolute right-0 top-0 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-700">
           <HeartPulse size={200} className="text-[#007a87] -mt-10 -mr-10" />
        </div>
      </div>

      <div className="space-y-8">

        {/* Admission Details */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-6 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#007a87]" />
            Admission Details
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-bold text-slate-700 mb-4">GS / Old Building</h4>
              <div className="space-y-3">
                <input type="text" value={data.admissionDetails.gsBuilding.location} onChange={(e) => updateAdmission('gsBuilding', 'location', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Location" />
                <input type="text" value={data.admissionDetails.gsBuilding.time} onChange={(e) => updateAdmission('gsBuilding', 'time', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Time" />
                <input type="text" value={data.admissionDetails.gsBuilding.contact} onChange={(e) => updateAdmission('gsBuilding', 'contact', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Contact" />
              </div>
            </div>
            <div>
              <h4 className="font-bold text-slate-700 mb-4">SS / New Building</h4>
              <div className="space-y-3">
                <input type="text" value={data.admissionDetails.ssBuilding.location} onChange={(e) => updateAdmission('ssBuilding', 'location', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Location" />
                <input type="text" value={data.admissionDetails.ssBuilding.time} onChange={(e) => updateAdmission('ssBuilding', 'time', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Time" />
                <input type="text" value={data.admissionDetails.ssBuilding.contact} onChange={(e) => updateAdmission('ssBuilding', 'contact', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Contact" />
              </div>
            </div>
          </div>
        </div>

        {/* Important Phone Numbers */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-6 flex items-center gap-2">
            <Phone className="w-5 h-5 text-[#007a87]" />
            Important Phone Numbers
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <div className="flex justify-between items-center mb-4 gap-4">
                <h4 className="font-bold text-slate-700 min-w-0">Main Building</h4>
                <button type="button" onClick={() => addPhone('mainBuildingPhones')} className="text-xs font-bold text-white bg-[#003360] px-3 py-1.5 rounded-lg hover:bg-[#002b5c] shrink-0 ">Add Phone</button>
              </div>
              <div className="space-y-3">
                {data.mainBuildingPhones.map((p: any) => (
                  <div key={p.id} className="flex gap-2">
                    <input type="text" value={p.label} onChange={(e) => updatePhone('mainBuildingPhones', p.id, 'label', e.target.value)} className="w-1/2 p-2 border border-slate-200 rounded text-sm" placeholder="Label" />
                    <input type="text" value={p.number} onChange={(e) => updatePhone('mainBuildingPhones', p.id, 'number', e.target.value)} className="w-1/2 p-2 border border-slate-200 rounded text-sm" placeholder="Number" />
                    <button type="button" onClick={() => removePhone('mainBuildingPhones', p.id)} className="w-8 h-8 flex items-center justify-center text-white bg-[#D9232D] rounded-lg hover:bg-red-700 transition-colors font-bold shrink-0">x</button>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-4 gap-4">
                <h4 className="font-bold text-slate-700 min-w-0">Super Speciality Building</h4>
                <button type="button" onClick={() => addPhone('superSpecialityPhones')} className="text-xs font-bold text-white bg-[#003360] px-3 py-1.5 rounded-lg hover:bg-[#002b5c] shrink-0 ">Add Phone</button>
              </div>
              <div className="space-y-3">
                {data.superSpecialityPhones.map((p: any) => (
                  <div key={p.id} className="flex gap-2">
                    <input type="text" value={p.label} onChange={(e) => updatePhone('superSpecialityPhones', p.id, 'label', e.target.value)} className="w-1/2 p-2 border border-slate-200 rounded text-sm" placeholder="Label" />
                    <input type="text" value={p.number} onChange={(e) => updatePhone('superSpecialityPhones', p.id, 'number', e.target.value)} className="w-1/2 p-2 border border-slate-200 rounded text-sm" placeholder="Number" />
                    <button type="button" onClick={() => removePhone('superSpecialityPhones', p.id)} className="w-8 h-8 flex items-center justify-center text-white bg-[#D9232D] rounded-lg hover:bg-red-700 transition-colors font-bold shrink-0">x</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        
        {/* Guidelines */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#007a87]" />
            Important Guidelines
          </h3>
          <p className="text-sm text-slate-500 mb-4">Each guideline will appear as a bullet point. Press Enter in the editor to add a new guideline.</p>
          <QuillEditor value={data.guidelines} onChange={content => handleChange('guidelines', content)} />
        </div>

        {/* Room Details */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-6 flex items-center gap-2">
            <Bed className="w-5 h-5 text-[#007a87]" />
            Room Details & Tariffs
          </h3>
          
          <div className="space-y-8">
            {/* Main Building Rooms */}
            <div>
              <div className="flex justify-between items-center mb-4 gap-4">
                <h4 className="font-bold text-slate-700 min-w-0">Main Building Rooms</h4>
                <button type="button" onClick={addMainRoom} className="text-xs font-bold text-white bg-[#003360] px-3 py-1.5 rounded-lg hover:bg-[#002b5c] shrink-0 ">Add Room</button>
              </div>
              <div className="space-y-3">
                {[...data.mainBuildingRooms.filter((r: any) => newRoomIds.includes(r.id)).reverse(), ...data.mainBuildingRooms.filter((r: any) => !newRoomIds.includes(r.id))].map((r: any) => {
                  const isNew = newRoomIds.includes(r.id);
                  return (
                  <div key={r.id} className={`grid grid-cols-12 gap-3 p-3 rounded-xl border ${isNew ? "bg-teal-50/50 border-[#007a87] ring-2 ring-[#007a87]/20" : "bg-white border-slate-200"}`}>
                    {isNew && <div className="col-span-12"><span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#007a87] text-white">New</span></div>}
                    <div className="col-span-4">
                      <input type="text" value={r.name} onChange={(e) => updateMainRoom(r.id, 'name', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Room Name" />
                    </div>
                    <div className="col-span-2">
                      <input type="text" value={r.rate} onChange={(e) => updateMainRoom(r.id, 'rate', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Rate (e.g. 1500/-)" />
                    </div>
                    <div className="col-span-5">
                      <input type="text" value={r.fac} onChange={(e) => updateMainRoom(r.id, 'fac', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Facilities..." />
                    </div>
                    <div className="col-span-1 flex items-center justify-center">
                      <button type="button" onClick={() => removeMainRoom(r.id)} className="w-8 h-8 flex items-center justify-center text-white bg-[#D9232D] rounded-lg hover:bg-red-700 transition-colors font-bold shrink-0">
                        x
                      </button>
                    </div>
                    <div className="col-span-12 flex flex-col gap-3 bg-slate-50 p-3 rounded border border-slate-200 mt-2">
                      <div className="flex flex-wrap gap-2">
                        {(r.images || (r.image ? [r.image] : [])).map((imgUrl: string, imgIdx: number) => (
                          <div key={imgIdx} className="relative group shrink-0">
                            <img src={imgUrl} alt="Preview" className="w-16 h-16 object-cover rounded border border-gray-200 bg-white" />
                            <button
                              type="button"
                              onClick={() => {
                                if (!window.confirm("Are you sure you want to delete this room picture?")) return;
                                updateMainRoom(r.id, 'images', (r.images || (r.image ? [r.image] : [])).filter((_: any, i: number) => i !== imgIdx));
                              }}
                              className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              x
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex-1 min-w-0">
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={async (e) => {
                            const files = Array.from(e.target.files || []);
                            if (files.length > 0) {
                              const uploadedUrls = [];
                              for (const file of files) {
                                const formData = new FormData();
                                formData.append('file', file);
                                try {
                                  const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                  const data = await res.json();
                                  if (data.url) uploadedUrls.push(data.url);
                                } catch (err) {
                                  console.error('Upload error:', err);
                                }
                              }
                              const currentImages = r.images || (r.image ? [r.image] : []);
                              updateMainRoom(r.id, 'images', [...currentImages, ...uploadedUrls]);
                            }
                          }}
                          className="w-full text-sm file:mr-4 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#007a87]/10 file:text-[#007a87] hover:file:bg-[#007a87]/20 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>

            {/* Super Speciality Rooms */}
            <div>
              <div className="flex justify-between items-center mb-4 gap-4">
                <h4 className="font-bold text-slate-700 min-w-0">Super Speciality Building Rooms</h4>
                <button type="button" onClick={addSuperRoom} className="text-xs font-bold text-white bg-[#003360] px-3 py-1.5 rounded-lg hover:bg-[#002b5c] shrink-0 ">Add Room</button>
              </div>
              <div className="space-y-3">
                {[...data.superSpecialityRooms.filter((r: any) => newRoomIds.includes(r.id)).reverse(), ...data.superSpecialityRooms.filter((r: any) => !newRoomIds.includes(r.id))].map((r: any) => {
                  const isNew = newRoomIds.includes(r.id);
                  return (
                  <div key={r.id} className={`grid grid-cols-12 gap-3 p-3 rounded-xl border ${isNew ? "bg-teal-50/50 border-[#007a87] ring-2 ring-[#007a87]/20" : "bg-white border-slate-200"}`}>
                    {isNew && <div className="col-span-12"><span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#007a87] text-white">New</span></div>}
                    <div className="col-span-4">
                      <input type="text" value={r.name} onChange={(e) => updateSuperRoom(r.id, 'name', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Room Name" />
                    </div>
                    <div className="col-span-2">
                      <input type="text" value={r.rate} onChange={(e) => updateSuperRoom(r.id, 'rate', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Rate (e.g. 1500/-)" />
                    </div>
                    <div className="col-span-5">
                      <input type="text" value={r.fac} onChange={(e) => updateSuperRoom(r.id, 'fac', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Facilities..." />
                    </div>
                    <div className="col-span-1 flex items-center justify-center">
                      <button type="button" onClick={() => removeSuperRoom(r.id)} className="w-8 h-8 flex items-center justify-center text-white bg-[#D9232D] rounded-lg hover:bg-red-700 transition-colors font-bold shrink-0">
                        x
                      </button>
                    </div>
                    <div className="col-span-12 flex flex-col gap-3 bg-slate-50 p-3 rounded border border-slate-200 mt-2">
                      <div className="flex flex-wrap gap-2">
                        {(r.images || (r.image ? [r.image] : [])).map((imgUrl: string, imgIdx: number) => (
                          <div key={imgIdx} className="relative group shrink-0">
                            <img src={imgUrl} alt="Preview" className="w-16 h-16 object-cover rounded border border-gray-200 bg-white" />
                            <button
                              type="button"
                              onClick={() => {
                                if (!window.confirm("Are you sure you want to delete this room picture?")) return;
                                updateSuperRoom(r.id, 'images', (r.images || (r.image ? [r.image] : [])).filter((_: any, i: number) => i !== imgIdx));
                              }}
                              className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              x
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex-1 min-w-0">
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={async (e) => {
                            const files = Array.from(e.target.files || []);
                            if (files.length > 0) {
                              const uploadedUrls = [];
                              for (const file of files) {
                                const formData = new FormData();
                                formData.append('file', file);
                                try {
                                  const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                  const data = await res.json();
                                  if (data.url) uploadedUrls.push(data.url);
                                } catch (err) {
                                  console.error('Upload error:', err);
                                }
                              }
                              const currentImages = r.images || (r.image ? [r.image] : []);
                              updateSuperRoom(r.id, 'images', [...currentImages, ...uploadedUrls]);
                            }
                          }}
                          className="w-full text-sm file:mr-4 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#007a87]/10 file:text-[#007a87] hover:file:bg-[#007a87]/20 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200">
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-2">Room Facilities Note</label>
              <input
                type="text"
                value={data.roomNote ?? ""}
                onChange={e => handleChange('roomNote', e.target.value)}
                placeholder="* All the rooms have central oxygen & suction connection, attendant bed, bed-side locker."
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#007a87]/30 focus:border-[#007a87]"
              />
            </div>
          </div>
        </div>

        {/* Intensive Care Units */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-6 flex items-center gap-2">
            <Bed className="w-5 h-5 text-[#007a87]" />
            Intensive Care Units
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">ICU (One per line)</label>
              <QuillEditor value={data.icuList} onChange={content => handleChange('icuList', content)} />
            </div>
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">NICU (One per line)</label>
              <QuillEditor value={data.nicuList} onChange={content => handleChange('nicuList', content)} />
            </div>
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">PICU (One per line)</label>
              <QuillEditor value={data.picuList} onChange={content => handleChange('picuList', content)} />
            </div>
          </div>
        </div>

        {/* Meal Timings & Notes */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-6 flex items-center gap-2">
            <List className="w-5 h-5 text-[#007a87]" />
            Meal Timings
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
              {data.mealTimings.map((m: any) => (
                <div key={m.id} className="flex gap-2">
                  <input type="text" value={m.name} onChange={(e) => updateMealTiming(m.id, 'name', e.target.value)} className="w-1/2 p-2 border border-slate-200 rounded text-sm font-semibold" placeholder="Meal Name" />
                  <input type="text" value={m.time} onChange={(e) => updateMealTiming(m.id, 'time', e.target.value)} className="w-1/2 p-2 border border-slate-200 rounded text-sm text-slate-600" placeholder="Time" />
                </div>
              ))}
            </div>
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Meal Notes (One per line)</label>
              <QuillEditor value={data.mealNotes} onChange={content => handleChange('mealNotes', content)} />
            </div>
          </div>
        </div>

        {/* Admission Procedure */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#007a87]" />
            Admission Procedure
          </h3>
          <p className="text-sm text-slate-500 mb-4">Enter each step on a new line. They will be numbered automatically.</p>
          <QuillEditor value={data.admissionProcedure} onChange={content => handleChange('admissionProcedure', content)} />
        </div>

        {/* Cashless Hospitalization */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#007a87]" />
            Cashless Hospitalization
          </h3>
          
          <div className="mb-6">
            <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Description Paragraphs (One per line. 'NOTE: ' will be styled specially)</label>
            <QuillEditor value={data.cashlessDescription} onChange={content => handleChange('cashlessDescription', content)} />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-bold text-slate-700 mb-4">GS Building Mediclaim Desk</h4>
              <div className="space-y-3">
                <input type="text" value={data.cashlessContacts.gsBuilding.location} onChange={(e) => updateCashlessContact('gsBuilding', 'location', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Location" />
                <textarea value={data.cashlessContacts.gsBuilding.phone} onChange={(e) => updateCashlessContact('gsBuilding', 'phone', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Phones" rows={2} />
                <input type="text" value={data.cashlessContacts.gsBuilding.email} onChange={(e) => updateCashlessContact('gsBuilding', 'email', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Email" />
              </div>
            </div>
            <div>
              <h4 className="font-bold text-slate-700 mb-4">SS Building Mediclaim Desk</h4>
              <div className="space-y-3">
                <input type="text" value={data.cashlessContacts.ssBuilding.location} onChange={(e) => updateCashlessContact('ssBuilding', 'location', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Location" />
                <textarea value={data.cashlessContacts.ssBuilding.phone} onChange={(e) => updateCashlessContact('ssBuilding', 'phone', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Phones" rows={2} />
                <input type="text" value={data.cashlessContacts.ssBuilding.email} onChange={(e) => updateCashlessContact('ssBuilding', 'email', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm" placeholder="Email" />
              </div>
            </div>
          </div>
        </div>

        {/* Pre-Authorization Details */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#007a87]" />
            Timing & Requirements for Pre-authorization
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Timing</label>
              <QuillEditor value={data.preAuthDetails.timing} onChange={content => updatePreAuthDetails('timing', content)} />
            </div>
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Requirements (One per line)</label>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-2">Requirements Heading</label>
              <input
                type="text"
                value={data.preAuthDetails.requirementsHeading || ""}
                onChange={e => updatePreAuthDetails('requirementsHeading', e.target.value)}
                placeholder="At the Mediclaim Department, you need to bring:"
                className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 mb-3 focus:outline-none focus:ring-2 focus:ring-[#007a87]/30 focus:border-[#007a87]"
              />
              <QuillEditor value={data.preAuthDetails.requirements} onChange={content => updatePreAuthDetails('requirements', content)} />
            </div>
          </div>
        </div>

        {/* TPA and Corporate Lists */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="text-base text-[20px] font-black text-[#002b5c] mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#007a87]" />
            TPA & Corporate Empanelments
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Insurance Companies (One per line)</label>
              <QuillEditor value={data.insuranceCompanies} onChange={content => handleChange('insuranceCompanies', content)} />
            </div>
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">TPAs (One per line)</label>
              <QuillEditor value={data.tpaCompanies} onChange={content => handleChange('tpaCompanies', content)} />
            </div>
            <div>
              <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Corporate Companies (One per line)</label>
              <QuillEditor value={data.corporateCompanies} onChange={content => handleChange('corporateCompanies', content)} />
            </div>
          </div>
        </div>

      </div>

      {/* Card: SEO Settings */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden group hover:shadow-md transition-shadow duration-300">
        <div className="bg-slate-50/50 border-b border-slate-100 p-5 md:p-6 flex items-center gap-4">
          <div className="bg-indigo-500/10 p-3 rounded-2xl text-indigo-600">
            <Search size={24} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-[20px] font-black text-[#002b5c]">SEO Settings</h2>
            <p className="text-[13px] text-slate-500 font-medium">Manage search engine optimization meta tags.</p>
          </div>
        </div>
        <div className="p-6 md:p-8 space-y-6">
          <div>
            <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Meta Title</label>
            <input type="text" name="seoMetaTitle" value={data.seoMetaTitle} onChange={(e) => handleChange('seoMetaTitle', e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all duration-200 text-slate-700 font-medium leading-relaxed" placeholder="Enter SEO Meta Title..." />
          </div>
          <div>
            <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Meta Description</label>
            <textarea name="seoMetaDescription" value={data.seoMetaDescription} onChange={(e) => handleChange('seoMetaDescription', e.target.value)} rows={3} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all duration-200 text-slate-700 font-medium leading-relaxed resize-none" placeholder="Enter SEO Meta Description..." />
          </div>
          <div>
            <label className="block text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3">Keywords</label>
            <textarea name="seoKeywords" value={data.seoKeywords} onChange={(e) => handleChange('seoKeywords', e.target.value)} rows={2} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all duration-200 text-slate-700 font-medium leading-relaxed resize-none text-sm" placeholder="hospital, care, pune, best hospital..." />
          </div>
        </div>
      </div>

    </form>
  );
}
