import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  getAllMedicalApplicationsForAdmin, 
  updateMedicalApplicationInFirestore, 
  deleteMedicalApplicationFromFirestore 
} from '../../services/firestoreService';
import { downloadMedicalLeavePDF, printMedicalLeavePDF, getDefaultApplicationLetterText } from '../../services/pdfService';
import { MedicalApplication } from '../../types';
import { formatDoctorName } from '../../utils/formatters';
import { 
  Shield, 
  FileText, 
  Search, 
  Eye, 
  Edit3, 
  Trash2, 
  ExternalLink, 
  Download, 
  Printer, 
  X, 
  Check, 
  AlertTriangle,
  RefreshCw,
  Building2,
  Calendar,
  User,
  Stethoscope,
  FileEdit,
  RotateCcw,
  Sparkles
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { userProfile } = useAuth();
  const [applications, setApplications] = useState<MedicalApplication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modal States
  const [viewApp, setViewApp] = useState<MedicalApplication | null>(null);
  const [editApp, setEditApp] = useState<MedicalApplication | null>(null);
  const [deleteApp, setDeleteApp] = useState<MedicalApplication | null>(null);

  // Edit Form State
  const [editForm, setEditForm] = useState<Partial<MedicalApplication>>({});
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const data = await getAllMedicalApplicationsForAdmin();
      setApplications(data);
    } catch (err) {
      console.error('Error fetching admin applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Filter applications by search term
  const filteredApps = applications.filter((app) => {
    const term = searchTerm.toLowerCase();
    return (
      app.registrationNumber.toLowerCase().includes(term) ||
      app.studentName.toLowerCase().includes(term) ||
      app.programme.toLowerCase().includes(term) ||
      app.diseaseName.toLowerCase().includes(term) ||
      app.doctorName.toLowerCase().includes(term) ||
      formatDoctorName(app.doctorName).toLowerCase().includes(term)
    );
  });

  // Open Edit Modal
  const handleOpenEdit = (app: MedicalApplication) => {
    setActionError(null);
    setEditApp(app);
    const initialForm: Partial<MedicalApplication> = {
      studentName: app.studentName,
      registrationNumber: app.registrationNumber,
      programme: app.programme,
      semester: app.semester,
      medicalStartDate: app.medicalStartDate,
      medicalEndDate: app.medicalEndDate,
      doctorName: app.doctorName,
      hospitalName: app.hospitalName,
      diseaseName: app.diseaseName,
      applicationLetter: app.applicationLetter || getDefaultApplicationLetterText(app),
    };
    setEditForm(initialForm);
  };

  // Submit Edit Form
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editApp || !editApp.id) return;
    setActionError(null);

    if (!editForm.studentName?.trim() || !editForm.registrationNumber?.trim()) {
      setActionError('Student Name and Registration Number cannot be empty.');
      return;
    }

    setIsUpdating(true);
    try {
      const updatedForm = {
        ...editForm,
        doctorName: editForm.doctorName ? formatDoctorName(editForm.doctorName) : editForm.doctorName
      };
      await updateMedicalApplicationInFirestore(editApp.id, updatedForm);
      setEditApp(null);
      await fetchApplications();
    } catch (err: any) {
      setActionError(err.message || 'Failed to update medical application record.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Confirm Delete Action
  const handleConfirmDelete = async () => {
    if (!deleteApp || !deleteApp.id) return;
    setActionError(null);
    setIsDeleting(true);
    try {
      await deleteMedicalApplicationFromFirestore(deleteApp.id);
      setDeleteApp(null);
      await fetchApplications();
    } catch (err: any) {
      setActionError(err.message || 'Failed to delete medical application record.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 text-white p-6 rounded-2xl shadow-lg border border-slate-800">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            <Shield className="w-3.5 h-3.5" />
            <span>Administrator Control Panel</span>
          </div>
          <h1 className="text-2xl font-bold font-serif text-white">
            DAV University Medical Leave Records
          </h1>
          <p className="text-xs text-slate-400">
            Authenticated Administrator: <span className="text-slate-200 font-semibold">{userProfile?.email}</span>
          </p>
        </div>

        <button
          onClick={fetchApplications}
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* REQUIRED METRIC STAT CARD */}
      <div className="bg-gradient-to-br from-blue-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md border border-blue-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-amber-400 uppercase tracking-widest">
            OFFICIAL RECORD SUMMARY
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight">
            Total Medical Leave Applications: <span className="text-amber-400 font-mono">{applications.length}</span>
          </h2>
          <p className="text-xs text-slate-300">
            Total count of student medical leave submissions
          </p>
        </div>

        <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0">
          <FileText className="w-8 h-8 text-amber-400" />
        </div>
      </div>

      {/* Search & Applications Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold font-serif text-slate-900">
              Submitted Applications Registry
            </h3>
            <p className="text-xs text-slate-500">
              View student details, access proof links, edit records, or delete entries
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Reg No, Name, Doctor..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900"
            />
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-blue-900 border-t-amber-500 rounded-full animate-spin mx-auto"></div>
            <p className="text-xs font-medium text-slate-600">Loading applications registry...</p>
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">No applications match your query.</p>
            <p className="text-xs text-slate-500">Try adjusting your search criteria or refresh the records.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-200">
                  <th className="py-3 px-3">Student Name</th>
                  <th className="py-3 px-3">Reg. Number</th>
                  <th className="py-3 px-3">Programme</th>
                  <th className="py-3 px-3">Semester</th>
                  <th className="py-3 px-3">Leave Dates</th>
                  <th className="py-3 px-3">Doctor Name</th>
                  <th className="py-3 px-3">Hospital / Clinic</th>
                  <th className="py-3 px-3">Disease Name</th>
                  <th className="py-3 px-3">Medical Proof</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-3 font-bold text-slate-900">{app.studentName}</td>
                    <td className="py-3.5 px-3 font-mono font-semibold text-blue-950">{app.registrationNumber}</td>
                    <td className="py-3.5 px-3 text-slate-700 font-medium max-w-[140px] truncate" title={app.programme}>{app.programme}</td>
                    <td className="py-3.5 px-3 text-slate-700 font-semibold">Sem {app.semester}</td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="font-semibold text-slate-800">{app.medicalStartDate}</span>
                      <span className="text-slate-400 px-1">to</span>
                      <span className="font-semibold text-slate-800">{app.medicalEndDate}</span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-700">{formatDoctorName(app.doctorName)}</td>
                    <td className="py-3.5 px-3 text-slate-700 max-w-[130px] truncate" title={app.hospitalName}>{app.hospitalName}</td>
                    <td className="py-3.5 px-3 text-slate-800 font-medium max-w-[130px] truncate" title={app.diseaseName}>{app.diseaseName}</td>
                    <td className="py-3.5 px-3">
                      {app.medicalProofUrl ? (
                        <a
                          href={app.medicalProofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 text-blue-900 hover:text-amber-600 font-semibold bg-blue-50 hover:bg-amber-50 px-2 py-1 rounded border border-blue-200/60 transition-colors text-[11px]"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>View Proof</span>
                        </a>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">No Proof</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center space-x-1.5">
                        <button
                          onClick={() => setViewApp(app)}
                          className="p-1.5 rounded bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-900 transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleOpenEdit(app)}
                          className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-900 border border-amber-400/40 text-[11px] font-bold transition-colors cursor-pointer"
                          title="Edit Application & Letter Body"
                        >
                          <FileEdit className="w-3.5 h-3.5 text-amber-700" />
                          <span>Edit Letter</span>
                        </button>

                        <button
                          onClick={() => setDeleteApp(app)}
                          className="p-1.5 rounded bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-700 transition-colors cursor-pointer"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* --- VIEW MODAL --- */}
      {viewApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2 text-blue-950 font-serif font-bold text-lg">
                <Eye className="w-5 h-5 text-amber-600" />
                <span>Medical Leave Application Details</span>
              </div>
              <button
                onClick={() => setViewApp(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Student Name</span>
                <p className="text-sm font-bold text-slate-900">{viewApp.studentName}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Registration Number</span>
                <p className="text-sm font-bold font-mono text-blue-950">{viewApp.registrationNumber}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Programme / Course</span>
                <p className="font-semibold text-slate-800">{viewApp.programme}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Semester</span>
                <p className="font-semibold text-slate-800">Semester {viewApp.semester}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Leave Start Date</span>
                <p className="font-semibold text-slate-800">{viewApp.medicalStartDate}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Leave End Date</span>
                <p className="font-semibold text-slate-800">{viewApp.medicalEndDate}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Consulting MBBS Doctor</span>
                <p className="font-semibold text-slate-800">{formatDoctorName(viewApp.doctorName)}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Hospital / Clinic</span>
                <p className="font-semibold text-slate-800">{viewApp.hospitalName}</p>
              </div>

              <div className="sm:col-span-2 p-3.5 bg-amber-50/60 rounded-lg border border-amber-200/60 space-y-1">
                <span className="text-[11px] text-amber-900 uppercase font-semibold">Disease / Medical Cause</span>
                <p className="text-sm font-bold text-amber-950">{viewApp.diseaseName}</p>
              </div>
            </div>

            {/* Proof Section */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-800">Cloudinary Medical Proof Certificate:</span>
                {viewApp.medicalProofUrl && (
                  <a
                    href={viewApp.medicalProofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-blue-900 hover:text-amber-600 font-semibold"
                  >
                    <span>Open Full Size</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {viewApp.medicalProofUrl ? (
                <div className="mt-2 rounded-lg overflow-hidden border border-slate-200 bg-white p-2 text-center">
                  {viewApp.medicalProofUrl.toLowerCase().endsWith('.pdf') ? (
                    <div className="p-4 text-xs text-slate-600">
                      <span>PDF Document Attached • </span>
                      <a href={viewApp.medicalProofUrl} target="_blank" rel="noreferrer" className="text-blue-900 font-bold underline">
                        View PDF File in New Tab
                      </a>
                    </div>
                  ) : (
                    <img 
                      src={viewApp.medicalProofUrl} 
                      alt="Medical Proof Certificate" 
                      className="max-h-60 mx-auto object-contain rounded"
                    />
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No medical proof uploaded.</p>
              )}
            </div>

            <div className="flex justify-between items-center pt-2">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => downloadMedicalLeavePDF(viewApp)}
                  className="px-3 py-1.5 rounded bg-blue-900 hover:bg-blue-950 text-white font-medium text-xs flex items-center space-x-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span>Download PDF</span>
                </button>
                <button
                  onClick={() => printMedicalLeavePDF(viewApp)}
                  className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center space-x-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
              </div>

              <button
                onClick={() => setViewApp(null)}
                className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT APPLICATION & LETTER MODAL --- */}
      {editApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-4xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2 text-blue-950 font-serif font-bold text-lg">
                <FileEdit className="w-5 h-5 text-amber-600" />
                <span>Edit Application & Custom Letter Body</span>
              </div>
              <button
                onClick={() => setEditApp(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                {actionError}
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-6 text-xs">
              {/* Field Grid */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-900 font-serif text-sm flex items-center space-x-2">
                  <User className="w-4 h-4 text-blue-900" />
                  <span>1. Student & Application Metadata</span>
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">Student Name</label>
                    <input
                      type="text"
                      required
                      value={editForm.studentName || ''}
                      onChange={(e) => setEditForm({ ...editForm, studentName: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">Registration Number</label>
                    <input
                      type="text"
                      required
                      value={editForm.registrationNumber || ''}
                      onChange={(e) => setEditForm({ ...editForm, registrationNumber: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">Programme</label>
                    <input
                      type="text"
                      required
                      value={editForm.programme || ''}
                      onChange={(e) => setEditForm({ ...editForm, programme: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">Semester</label>
                    <select
                      value={editForm.semester || '1'}
                      onChange={(e) => setEditForm({ ...editForm, semester: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900"
                    >
                      {['1','2','3','4','5','6','7','8','9','10'].map((s) => (
                        <option key={s} value={s}>Semester {s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">Start Date</label>
                    <input
                      type="date"
                      required
                      value={editForm.medicalStartDate || ''}
                      onChange={(e) => setEditForm({ ...editForm, medicalStartDate: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">End Date</label>
                    <input
                      type="date"
                      required
                      value={editForm.medicalEndDate || ''}
                      onChange={(e) => setEditForm({ ...editForm, medicalEndDate: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">Doctor Name</label>
                    <input
                      type="text"
                      required
                      value={editForm.doctorName || ''}
                      onChange={(e) => setEditForm({ ...editForm, doctorName: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">Hospital / Clinic</label>
                    <input
                      type="text"
                      required
                      value={editForm.hospitalName || ''}
                      onChange={(e) => setEditForm({ ...editForm, hospitalName: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">Disease Name</label>
                    <input
                      type="text"
                      required
                      value={editForm.diseaseName || ''}
                      onChange={(e) => setEditForm({ ...editForm, diseaseName: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* APPLICATION LETTER EDITOR & PREVIEW */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h4 className="font-bold text-slate-900 font-serif text-sm flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>2. Customize Application Letter Body Text</span>
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      As an admin, you can modify the text content of the application letter that appears in official PDF downloads & printouts.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditForm({
                        ...editForm,
                        applicationLetter: getDefaultApplicationLetterText(editForm)
                      });
                    }}
                    className="inline-flex items-center space-x-1 px-3 py-1.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-blue-700" />
                    <span>Auto-fill Standard Text</span>
                  </button>
                </div>

                <textarea
                  rows={6}
                  value={editForm.applicationLetter || ''}
                  onChange={(e) => setEditForm({ ...editForm, applicationLetter: e.target.value })}
                  placeholder="Enter custom application letter text..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 font-sans leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900"
                />

                {/* Real-time Letter Preview Card */}
                <div className="p-4 bg-slate-900 text-slate-200 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                    <span className="font-bold text-amber-400 uppercase tracking-widest text-[10px] flex items-center space-x-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Live PDF Application Letter Preview</span>
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">DAV UNIVERSITY OFFICIAL TEMPLATE</span>
                  </div>

                  <div className="bg-white text-slate-900 p-4 rounded-lg shadow font-serif text-[11px] space-y-3 border border-slate-200">
                    <div className="text-center border-b pb-2">
                      <h5 className="font-bold text-blue-950 text-sm">DAV UNIVERSITY</h5>
                      <p className="text-[9px] text-slate-500 font-sans">Jalandhar - Pathankot National Highway (NH-44), Sarmastpur, Jalandhar</p>
                      <p className="text-[9px] font-bold text-amber-700 uppercase tracking-wider font-sans">Office of Academic Affairs • Medical Leave Portal</p>
                    </div>

                    <div className="flex justify-between font-sans text-[10px] text-slate-600">
                      <span>Ref No: DAVU/MED/{editForm.registrationNumber || 'REG'}/{new Date().getFullYear()}</span>
                      <span>Date: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                    </div>

                    <div>
                      <p className="font-bold">To,</p>
                      <p className="font-bold">The Academic Affairs</p>
                      <p className="font-bold">DAV University</p>
                    </div>

                    <div className="bg-slate-100 p-1.5 rounded font-bold text-blue-950 font-sans text-[10.5px]">
                      Subject: Application for Medical Leave ({editForm.registrationNumber || 'REG'})
                    </div>

                    <p className="font-bold">Respected Sir/Madam,</p>

                    <div className="whitespace-pre-wrap font-sans text-slate-800 leading-relaxed text-[11px]">
                      {editForm.applicationLetter || getDefaultApplicationLetterText(editForm)}
                    </div>

                    <p className="pt-2 font-sans text-slate-700">Thank you.</p>
                    <p className="font-sans text-slate-700">Yours sincerely,</p>
                    <p className="font-bold font-sans text-slate-900">{editForm.studentName || 'Student Name'}</p>
                  </div>
                </div>
              </div>

              {/* ACTION BAR */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-3 border-t border-slate-200">
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      const sampleApp: MedicalApplication = {
                        ...editApp,
                        ...(editForm as any)
                      };
                      downloadMedicalLeavePDF(sampleApp);
                    }}
                    className="px-3 py-1.5 rounded bg-blue-900 hover:bg-blue-950 text-white font-semibold text-xs flex items-center space-x-1.5 cursor-pointer shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    <span>Download Updated PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const sampleApp: MedicalApplication = {
                        ...editApp,
                        ...(editForm as any)
                      };
                      printMedicalLeavePDF(sampleApp);
                    }}
                    className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center space-x-1.5 cursor-pointer shadow-sm"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print PDF</span>
                  </button>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setEditApp(null)}
                    className="px-4 py-2 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="px-5 py-2 rounded bg-blue-900 hover:bg-blue-950 text-white font-semibold text-xs flex items-center space-x-1.5 disabled:opacity-60 cursor-pointer shadow-md"
                  >
                    {isUpdating ? (
                      <span>Saving Application...</span>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5 text-amber-400" />
                        <span>Save & Update Record</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {deleteApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="p-3 bg-rose-100 rounded-full">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold font-serif text-slate-900">Delete Medical Application</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              Are you sure you want to permanently delete the medical leave application for student{' '}
              <strong className="text-slate-900 font-semibold">{deleteApp.studentName}</strong> (Reg No:{' '}
              <span className="font-mono font-bold text-blue-900">{deleteApp.registrationNumber}</span>)?
            </p>

            {actionError && (
              <div className="p-2.5 bg-rose-50 text-rose-800 rounded text-xs">
                {actionError}
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 text-xs">
              <button
                onClick={() => setDeleteApp(null)}
                className="px-4 py-2 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-5 py-2 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center space-x-1.5 disabled:opacity-60 cursor-pointer"
              >
                {isDeleting ? (
                  <span>Deleting...</span>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
