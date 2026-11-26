import { jsPDF } from 'jspdf';
import { MedicalApplication } from '../types';
import { formatDoctorName } from '../utils/formatters';

export const getDefaultApplicationLetterText = (app: Partial<MedicalApplication>): string => {
  return `I, ${app.studentName || '[Student Name]'}, bearing Registration Number ${app.registrationNumber || '[Reg No]'}, student of ${app.programme || '[Programme]'}, Semester ${app.semester || '1'}, request medical leave from ${app.medicalStartDate || '[Start Date]'} to ${app.medicalEndDate || '[End Date]'} due to ${app.diseaseName || '[Disease]'}.\n\nI was treated/consulted by ${formatDoctorName(app.doctorName || '[Doctor Name]')} at ${app.hospitalName || '[Hospital Name]'}.\n\nI request you to kindly consider my medical leave for the above-mentioned period.`;
};

export const generateMedicalLeavePDF = (app: MedicalApplication): jsPDF => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);

  // --- HEADER SECTION ---
  // Top Header Banner (DAV University Deep Navy & Gold Accent)
  doc.setFillColor(11, 37, 69); // #0B2545 Deep Navy
  doc.rect(0, 0, pageWidth, 26, 'F');
  
  doc.setFillColor(217, 119, 6); // #D97706 Gold
  doc.rect(0, 26, pageWidth, 2, 'F');

  // University Header Text
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('DAV UNIVERSITY', pageWidth / 2, 12, { align: 'center' });
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Jalandhar - Pathankot National Highway (NH-44), Sarmastpur, Jalandhar, Punjab 144012', pageWidth / 2, 18, { align: 'center' });
  doc.setFontSize(8);
  doc.text('OFFICE OF ACADEMIC AFFAIRS • MEDICAL LEAVE PORTAL', pageWidth / 2, 23, { align: 'center' });

  // Reset text color to default dark slate
  doc.setTextColor(15, 23, 42); // #0F172A

  // --- DOCUMENT REF & DATE ---
  let yPos = 40;
  const formattedAppDate = new Date(app.createdAt || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Ref No: DAVU/MED/${app.registrationNumber}/${new Date().getFullYear()}`, margin, yPos);
  doc.text(`Date: ${formattedAppDate}`, pageWidth - margin, yPos, { align: 'right' });

  yPos += 12;

  // --- ADDRESS BLOCK ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('To', margin, yPos);
  yPos += 6;
  doc.text('The Academic Affairs', margin, yPos);
  yPos += 6;
  doc.text('DAV University', margin, yPos);
  yPos += 10;

  // --- SUBJECT LINE ---
  doc.setFillColor(241, 245, 249); // Soft slate highlight #F1F5F9
  doc.roundedRect(margin, yPos - 4, contentWidth, 10, 1, 1, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(11, 37, 69);
  doc.text(`Subject: Application for Medical Leave (${app.registrationNumber})`, margin + 4, yPos + 2);

  doc.setTextColor(15, 23, 42);
  yPos += 16;

  // --- SALUTATION ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Respected Sir/Madam,', margin, yPos);
  yPos += 10;

  // --- BODY PARAGRAPHS ---
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  
  if (app.applicationLetter && app.applicationLetter.trim()) {
    const paragraphs = app.applicationLetter.trim().split('\n\n');
    paragraphs.forEach((p) => {
      const lines = doc.splitTextToSize(p.trim(), contentWidth);
      doc.text(lines, margin, yPos);
      yPos += (lines.length * 5.5) + 4;
    });
    yPos += 6;
  } else {
    const bodyText1 = `I, ${app.studentName}, bearing Registration Number ${app.registrationNumber}, student of ${app.programme}, Semester ${app.semester}, request medical leave from ${app.medicalStartDate} to ${app.medicalEndDate} due to ${app.diseaseName}.`;
    
    const lines1 = doc.splitTextToSize(bodyText1, contentWidth);
    doc.text(lines1, margin, yPos);
    yPos += (lines1.length * 6) + 4;

    // --- BODY PARAGRAPH 2 ---
    const bodyText2 = `I was treated/consulted by ${formatDoctorName(app.doctorName)} at ${app.hospitalName}.`;
    const lines2 = doc.splitTextToSize(bodyText2, contentWidth);
    doc.text(lines2, margin, yPos);
    yPos += (lines2.length * 6) + 4;

    // --- BODY PARAGRAPH 3 ---
    const bodyText3 = `I request you to kindly consider my medical leave for the above-mentioned period.`;
    doc.text(bodyText3, margin, yPos);
    yPos += 14;
  }

  // --- THANK YOU & SINCERELY ---
  doc.text('Thank you.', margin, yPos);
  yPos += 12;

  doc.text('Yours sincerely,', margin, yPos);
  yPos += 10;

  doc.setFont('helvetica', 'bold');
  doc.text(`${app.studentName}`, margin, yPos);
  yPos += 6;
  doc.setFont('helvetica', 'normal');
  doc.text(`Registration No.: ${app.registrationNumber}`, margin, yPos);
  yPos += 6;
  doc.text(`Programme: ${app.programme}`, margin, yPos);
  yPos += 6;
  doc.text(`Semester: ${app.semester}`, margin, yPos);
  yPos += 16;

  // --- SUMMARY BOX FOR UNIVERSITY OFFICE USE ---
  doc.setDrawColor(203, 213, 225); // #CBD5E1 border
  doc.setFillColor(250, 250, 250);
  doc.roundedRect(margin, yPos, contentWidth, 38, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 37, 69);
  doc.text('SUMMARY OF MEDICAL LEAVE DETAILS', margin + 6, yPos + 7);

  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  
  // Column 1
  doc.setFont('helvetica', 'bold'); doc.text('Student Name:', margin + 6, yPos + 14);
  doc.setFont('helvetica', 'normal'); doc.text(app.studentName, margin + 35, yPos + 14);

  doc.setFont('helvetica', 'bold'); doc.text('Reg. Number:', margin + 6, yPos + 20);
  doc.setFont('helvetica', 'normal'); doc.text(app.registrationNumber, margin + 35, yPos + 20);

  doc.setFont('helvetica', 'bold'); doc.text('Leave Period:', margin + 6, yPos + 26);
  doc.setFont('helvetica', 'normal'); doc.text(`${app.medicalStartDate} to ${app.medicalEndDate}`, margin + 35, yPos + 26);

  doc.setFont('helvetica', 'bold'); doc.text('Disease / Ailment:', margin + 6, yPos + 32);
  doc.setFont('helvetica', 'normal'); doc.text(app.diseaseName, margin + 35, yPos + 32);

  // Column 2
  const col2X = margin + 95;
  doc.setFont('helvetica', 'bold'); doc.text('Doctor Name:', col2X, yPos + 14);
  doc.setFont('helvetica', 'normal'); doc.text(formatDoctorName(app.doctorName), col2X + 28, yPos + 14);

  doc.setFont('helvetica', 'bold'); doc.text('Hospital/Clinic:', col2X, yPos + 20);
  doc.setFont('helvetica', 'normal'); doc.text(app.hospitalName, col2X + 28, yPos + 20);

  doc.setFont('helvetica', 'bold'); doc.text('Proof Status:', col2X, yPos + 26);
  doc.setFont('helvetica', 'normal'); doc.text('Uploaded to Cloudinary', col2X + 28, yPos + 26);

  if (app.deanApproval?.decision === 'approved') {
    const count = (app.deanApproval?.approvedDates || app.approvedDates || []).length;
    doc.setFont('helvetica', 'bold'); doc.text('Dean Approval:', col2X, yPos + 32);
    doc.setFont('helvetica', 'normal'); doc.text(`Granted (${count > 0 ? count + ' Days' : 'Full Period'})`, col2X + 28, yPos + 32);
  }

  yPos += 46;

  // --- INSTRUCTION FOOTER FOR OFFLINE SUBMISSION ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(180, 83, 9); // Amber alert text
  doc.text('IMPORTANT INSTRUCTION FOR PHYSICAL SUBMISSION:', margin, yPos);
  
  yPos += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const instText = 'Student must print this signed application and physically submit it along with original medical certificate / doctor prescription to the DAV University Academic Office for offline verification & approval.';
  const instLines = doc.splitTextToSize(instText, contentWidth);
  doc.text(instLines, margin, yPos);

  // --- SIGNATURE BOXES ---
  yPos += 20;
  
  doc.setLineWidth(0.3);
  doc.setDrawColor(148, 163, 184);

  // Student Sign Box
  doc.line(margin, yPos, margin + 45, yPos);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text("Student's Signature", margin + 5, yPos + 4);

  // Office Sign Box
  doc.line(pageWidth - margin - 45, yPos, pageWidth - margin, yPos);
  doc.text("Academic Office Stamp & Sign", pageWidth - margin - 42, yPos + 4);

  // Page Footer
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('System Generated Official Form - DAV University Medical Leave Portal', pageWidth / 2, 287, { align: 'center' });

  return doc;
};

export const downloadMedicalLeavePDF = (app: MedicalApplication): void => {
  const doc = generateMedicalLeavePDF(app);
  doc.save(`DAVU_Medical_Leave_${app.registrationNumber}_${app.medicalStartDate}.pdf`);
};

export const printMedicalLeavePDF = (app: MedicalApplication): void => {
  const doc = generateMedicalLeavePDF(app);
  const blob = doc.output('blob');
  const blobUrl = URL.createObjectURL(blob);
  const printWindow = window.open(blobUrl, '_blank');
  if (printWindow) {
    printWindow.focus();
  }
};
