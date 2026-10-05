import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { uploadToCloudinary, validateMedicalProofFile } from '../../config/cloudinary';
import { createMedicalApplication } from '../../services/firestoreService';
import { downloadMedicalLeavePDF, printMedicalLeavePDF } from '../../services/pdfService';
import { MedicalApplication } from '../../types';
import { formatDoctorName } from '../../utils/formatters';
import { 
  FileText, 
  Upload, 
  User, 
  Calendar, 
  Stethoscope, 
  Building, 
  AlertCircle, 
  CheckCircle2, 
  Download, 
  Printer, 
  ArrowLeft,
  FileCheck,
  Info
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const MedicalLeaveForm: React.FC = () => {
  const { userProfile, currentUser } = useAuth();
  const navigate = useNavigate();

  // Form Fields
  const [studentName, setStudentName] = useState('');
  const [programme, setProgramme] = useState('');
  const [semester, setSemester] = useState('1');
  const [medicalStartDate, setMedicalStartDate] = useState('');
  const [medicalEndDate, setMedicalEndDate] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [diseaseName, setDiseaseName] = useState('');
  const [medicalProofFile, setMedicalProofFile] = useState<File | null>(null);

  // Status & Success state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<MedicalApplication | null>(null);

  const registrationNumber = userProfile?.registrationNumber || '2026CSE001';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      const val = validateMedicalProofFile(selected);
      if (!val.isValid) {
        setError(val.error || 'Invalid file');
        setMedicalProofFile(null);
        e.target.value = '';
        return;
      }
      setMedicalProofFile(selected);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Form Validations
    if (!studentName.trim()) {
      setError('Student Name is required.');
      return;
    }
    if (!programme.trim()) {
      setError('Programme is required.');
      return;
    }
    if (!semester) {
      setError('Semester selection is required.');
      return;
    }
    if (!medicalStartDate) {
      setError('Medical Leave Start Date is required.');
      return;
    }
    if (!medicalEndDate) {
      setError('Medical Leave End Date is required.');
      return;
    }

    if (new Date(medicalEndDate) < new Date(medicalStartDate)) {
      setError('Medical Leave End Date cannot be earlier than Start Date.');
      return;
    }

    if (!doctorName.trim()) {
      setError('MBBS Doctor Name is required.');
      return;
    }
    if (!hospitalName.trim()) {
      setError('Hospital or Clinic Name is required.');
      return;
    }
    if (!diseaseName.trim()) {
      setError('Disease or Medical Cause Name is required.');
      return;
    }
    if (!medicalProofFile) {
      setError('Medical Proof file upload is required.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Step 1: Upload to Cloudinary
      setSubmitStep('Uploading medical proof certificate to Cloudinary...');
      const cloudinaryResult = await uploadToCloudinary(medicalProofFile);

      // Step 2: Save to Firestore
      setSubmitStep('Saving medical leave application to Firestore...');
      const uid = currentUser?.uid || userProfile?.uid || 'student_demo_uid';

      const appData: Omit<MedicalApplication, 'id' | 'createdAt'> = {
        studentUid: uid,
        registrationNumber: registrationNumber.toUpperCase(),
        studentName: studentName.trim(),
        programme: programme.trim(),
        semester,
        medicalStartDate,
        medicalEndDate,
        doctorName: formatDoctorName(doctorName),
        hospitalName: hospitalName.trim(),
        diseaseName: diseaseName.trim(),
        medicalProofUrl: cloudinaryResult.url,
        cloudinaryPublicId: cloudinaryResult.publicId
      };

      const createdApp = await createMedicalApplication(appData);

      // Step 3: Success state
      setSubmitStep('Generating official DAV University PDF application...');
      setSubmittedApp(createdApp);
    } catch (err: any) {
      console.error('Submission error:', err);
      setError(err.message || 'Failed to submit medical leave application. Please try again.');
    } finally {
      setIsSubmitting(false);
      setSubmitStep('');
    }
  };

  if (submittedApp) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-emerald-100 text-emerald-700">
            <FileCheck className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold font-serif text-slate-900">
            Medical Leave Application Saved Successfully!
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Your application data has been recorded in Firestore and medical proof uploaded to Cloudinary. 
            Download or print your formal A4 application letter below to physically submit to the University Academic Office.
          </p>

          {/* Action Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => downloadMedicalLeavePDF(submittedApp)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-950 text-white font-semibold text-sm shadow flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-amber-400" />
              <span>Download A4 PDF Application</span>
            </button>

            <button
              onClick={() => printMedicalLeavePDF(submittedApp)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-sm shadow flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Application Directly</span>
            </button>
          </div>
        </div>

        {/* Offline Submission Notice */}
        <div className="bg-slate-900 text-slate-200 rounded-xl p-6 border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-amber-400 font-semibold text-sm">
            <Info className="w-4 h-4 shrink-0" />
            <span>Next Step: University Offline Submission</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Please print the downloaded PDF form, sign it, attach your original doctor certificate / clinic bill, and submit the hard copy to the <strong>DAV University Office of Academic Affairs</strong>. Approval will be done offline by the university office.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate('/student/dashboard')}
              className="inline-flex items-center space-x-1.5 text-xs text-blue-300 hover:text-white underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Student Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200">
        <div>
          <button
            onClick={() => navigate('/student/dashboard')}
            className="inline-flex items-center space-x-1 text-xs font-semibold text-slate-600 hover:text-blue-900 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="text-2xl font-bold font-serif text-slate-900">
            Medical Leave Application Form
          </h1>
          <p className="text-xs text-slate-500">
            DAV University Academic Affairs • All required fields must be filled accurately
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-lg bg-blue-900/10 border border-blue-900/20 text-blue-950 text-xs font-mono font-bold">
          Reg No: {registrationNumber}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Form Validation Error</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden divide-y divide-slate-100">
        
        {/* SECTION 1: STUDENT INFORMATION */}
        <div className="p-6 space-y-4">
          <div className="flex items-center space-x-2 text-blue-950 font-serif font-bold text-base pb-2 border-b border-slate-100">
            <User className="w-5 h-5 text-amber-600" />
            <span>1. Student Information</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Student Full Name *
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                University Registration Number (Auto-filled)
              </label>
              <input
                type="text"
                disabled
                value={registrationNumber}
                className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-lg text-sm text-slate-600 font-mono font-semibold cursor-not-allowed uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Programme / Course *
              </label>
              <input
                type="text"
                required
                value={programme}
                onChange={(e) => setProgramme(e.target.value)}
                placeholder="e.g. B.Tech Computer Science & Engineering"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Semester *
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900"
              >
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* SECTION 2: MEDICAL LEAVE INFORMATION */}
        <div className="p-6 space-y-4">
          <div className="flex items-center space-x-2 text-blue-950 font-serif font-bold text-base pb-2 border-b border-slate-100">
            <Stethoscope className="w-5 h-5 text-amber-600" />
            <span>2. Medical Leave Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Medical Leave Start Date *
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={medicalStartDate}
                  onChange={(e) => setMedicalStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Medical Leave End Date *
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={medicalEndDate}
                  onChange={(e) => setMedicalEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                MBBS Doctor Name *
              </label>
              <input
                type="text"
                required
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="e.g. Dr. Rajesh Kumar (MBBS, MD)"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Hospital / Clinic Name *
              </label>
              <input
                type="text"
                required
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                placeholder="e.g. Civil Hospital Jalandhar"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Disease / Medical Cause Name *
              </label>
              <input
                type="text"
                required
                value={diseaseName}
                onChange={(e) => setDiseaseName(e.target.value)}
                placeholder="e.g. Viral Typhoid Fever with Severe Dehydration"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: MEDICAL PROOF UPLOAD */}
        <div className="p-6 space-y-4 bg-slate-50/50">
          <div className="flex items-center space-x-2 text-blue-950 font-serif font-bold text-base pb-2 border-b border-slate-200">
            <Upload className="w-5 h-5 text-amber-600" />
            <span>3. Upload Medical Proof Certificate</span>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Medical Certificate / Doctor Prescription File *
            </label>

            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-blue-900 transition-colors bg-white">
              <input
                type="file"
                id="medicalProofInput"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="medicalProofInput"
                className="cursor-pointer flex flex-col items-center justify-center space-y-2"
              >
                <div className="p-3 rounded-full bg-blue-50 text-blue-900">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {medicalProofFile ? medicalProofFile.name : 'Click to select or drop medical proof certificate'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Allowed formats: JPG, PNG, WEBP, PDF (Max size: 10MB)
                  </p>
                </div>
                {medicalProofFile && (
                  <span className="inline-flex items-center space-x-1 text-xs text-emerald-700 font-medium bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>File Selected ({(medicalProofFile.size / (1024 * 1024)).toFixed(2)} MB)</span>
                  </span>
                )}
              </label>
            </div>
            
            <p className="text-[11px] text-slate-500">
              * The uploaded document will be stored securely in Cloudinary preset <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-800">dav_medical_proof</code>.
            </p>
          </div>
        </div>

        {/* SUBMIT BUTTON BAR */}
        <div className="p-6 bg-white flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            Please ensure all details are verified before clicking submit.
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-8 py-3 rounded-lg bg-blue-900 hover:bg-blue-950 text-white font-semibold text-sm shadow hover:shadow-md transition-all flex items-center justify-center space-x-2 disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{submitStep || 'Processing Application...'}</span>
              </>
            ) : (
              <>
                <FileText className="w-4 h-4 text-amber-400" />
                <span>Submit & Generate PDF Application</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
