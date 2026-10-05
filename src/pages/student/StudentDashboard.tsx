import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getStudentApplications } from '../../services/firestoreService';
import { downloadMedicalLeavePDF, printMedicalLeavePDF } from '../../services/pdfService';
import { MedicalApplication } from '../../types';
import { formatDoctorName } from '../../utils/formatters';
import { 
  PlusCircle, 
  FileText, 
  Download, 
  Printer, 
  ExternalLink, 
  Calendar, 
  User, 
  Building2, 
  Clock, 
  Info,
  GraduationCap
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const StudentDashboard: React.FC = () => {
  const { userProfile, currentUser } = useAuth();
  const [applications, setApplications] = useState<MedicalApplication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const regNo = userProfile?.registrationNumber || '2026CSE001';
  const studentUid = currentUser?.uid || userProfile?.uid || '';

  useEffect(() => {
    const fetchApps = async () => {
      setLoading(true);
      try {
        if (studentUid) {
          const data = await getStudentApplications(studentUid);
          setApplications(data);
        }
      } catch (err) {
        console.error('Error fetching student applications:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchApps();
  }, [studentUid]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-blue-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-blue-900/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Student Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif tracking-tight text-white">
            Welcome, Reg. No: <span className="text-amber-400 font-mono">{regNo}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            DAV University Medical Leave Portal • Fill out medical leave forms, upload doctor proofs, download formal A4 PDF applications, and print them for physical submission.
          </p>
        </div>

        <Link
          to="/student/medical-leave"
          className="shrink-0 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg hover:shadow-amber-500/20 transition-all flex items-center space-x-2 cursor-pointer"
        >
          <PlusCircle className="w-5 h-5 text-slate-950" />
          <span>Apply For Medical Leave</span>
        </Link>
      </div>

      {/* Notice Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 flex items-start space-x-3">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-amber-900">Offline Approval Notice</p>
          <p className="mt-0.5 text-amber-900/90 leading-relaxed">
            DAV University handles medical leave approval offline. After submitting your application online and downloading the generated PDF, please print it out and physically hand over the hard copy along with original medical receipts/prescriptions to the Academic Affairs Office.
          </p>
        </div>
      </div>

      {/* Applications Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold font-serif text-slate-900">
              Your Submitted Medical Leave Applications
            </h2>
            <p className="text-xs text-slate-500">
              {applications.length} {applications.length === 1 ? 'application' : 'applications'} submitted
            </p>
          </div>

          <Link
            to="/student/medical-leave"
            className="text-xs font-semibold text-blue-900 hover:text-blue-950 underline flex items-center space-x-1"
          >
            <span>+ New Application</span>
          </Link>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-blue-900 border-t-amber-500 rounded-full animate-spin mx-auto"></div>
            <p className="text-xs font-medium text-slate-600">Loading your medical applications...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-xl p-10 border border-slate-200 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <FileText className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-800">No Medical Applications Found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                You have not submitted any medical leave applications yet. Click the button below to start a new application.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/student/medical-leave"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-950 text-white font-semibold text-xs shadow"
              >
                <PlusCircle className="w-4 h-4 text-amber-400" />
                <span>Fill Medical Leave Form</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {applications.map((app) => (
              <div 
                key={app.id} 
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-100">
                        {app.programme} • Sem {app.semester}
                      </span>
                      <h3 className="text-base font-bold font-serif text-slate-900 mt-1.5">
                        {app.diseaseName}
                      </h3>
                    </div>
                    <span className="text-[11px] text-slate-400 flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(app.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <span className="text-[11px] text-slate-400 flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-amber-600" />
                        <span>Leave Period</span>
                      </span>
                      <p className="font-semibold text-slate-800">
                        {app.medicalStartDate} to {app.medicalEndDate}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] text-slate-400 flex items-center space-x-1">
                        <User className="w-3.5 h-3.5 text-blue-600" />
                        <span>Consulting Doctor</span>
                      </span>
                      <p className="font-semibold text-slate-800 truncate" title={formatDoctorName(app.doctorName)}>
                        {formatDoctorName(app.doctorName)}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs space-y-1 pt-1">
                    <span className="text-[11px] text-slate-400 flex items-center space-x-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>Hospital / Clinic</span>
                    </span>
                    <p className="font-medium text-slate-700">
                      {app.hospitalName}
                    </p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {app.medicalProofUrl && (
                    <a
                      href={app.medicalProofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-slate-600 hover:text-blue-900 font-medium bg-slate-100 px-2.5 py-1.5 rounded hover:bg-slate-200 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-amber-600" />
                      <span>View Medical Proof</span>
                    </a>
                  )}

                  <div className="flex items-center space-x-2 ml-auto">
                    <button
                      onClick={() => downloadMedicalLeavePDF(app)}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 rounded bg-blue-900 hover:bg-blue-950 text-white font-medium text-xs cursor-pointer shadow-sm"
                      title="Download PDF"
                    >
                      <Download className="w-3.5 h-3.5 text-amber-400" />
                      <span>PDF</span>
                    </button>

                    <button
                      onClick={() => printMedicalLeavePDF(app)}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer shadow-sm"
                      title="Print PDF"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
