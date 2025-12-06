import React, { useState } from 'react';
import { Award, Download, X, Calendar, User, Building } from 'lucide-react';
import { certificateService } from '../lib/certificates';
import { jsPDF } from 'jspdf';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  testResult: any;
  userLead: any;
}

const CertificateModal: React.FC<CertificateModalProps> = ({ 
  isOpen, 
  onClose, 
  testResult, 
  userLead 
}) => {
  const [certificate, setCertificate] = useState<any>(null);
  const [generating, setGenerating] = useState(false);

  const handleGenerateCertificate = async () => {
    if (!testResult) return;

    setGenerating(true);
    try {
      const cert = await certificateService.generateCertificate(testResult.id);
      setCertificate(cert);
    } catch (error) {
      console.error('Error generating certificate:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadCertificate = () => {
    if (!certificate || !testResult || !userLead) return;

    const certData = certificateService.generateCertificateData(
      certificate,
      testResult,
      userLead
    );

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.setFillColor(239, 255, 165);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    doc.setDrawColor(10, 23, 26);
    doc.setLineWidth(3);
    doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

    doc.setDrawColor(0, 168, 194);
    doc.setLineWidth(1);
    doc.rect(15, 15, pageWidth - 30, pageHeight - 30);

    doc.setFontSize(10);
    doc.setTextColor(51, 85, 92);
    doc.text(`Certificate #${certData.certificateNumber}`, pageWidth - 20, 22, { align: 'right' });

    doc.setFontSize(32);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(10, 23, 26);
    doc.text('CERTIFICATE', pageWidth / 2, 45, { align: 'center' });

    doc.setFontSize(18);
    doc.setTextColor(0, 168, 194);
    doc.text('OF COMPLETION', pageWidth / 2, 55, { align: 'center' });

    doc.setDrawColor(0, 168, 194);
    doc.setLineWidth(0.5);
    doc.line(40, 60, pageWidth - 40, 60);

    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(51, 85, 92);
    doc.text('This is to certify that', pageWidth / 2, 75, { align: 'center' });

    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(10, 23, 26);
    doc.text(certData.recipientName, pageWidth / 2, 90, { align: 'center' });

    doc.setDrawColor(239, 255, 165);
    doc.setLineWidth(1);
    doc.line(60, 93, pageWidth - 60, 93);

    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(51, 85, 92);
    doc.text('has successfully completed the', pageWidth / 2, 105, { align: 'center' });

    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(10, 23, 26);
    doc.text(certData.testTitle, pageWidth / 2, 115, { align: 'center' });

    if (certData.company) {
      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(51, 85, 92);
      doc.text(`representing ${certData.company}`, pageWidth / 2, 123, { align: 'center' });
    }

    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(0, 168, 194);
    doc.text(`Final Score: ${certData.score}%`, pageWidth / 2, 140, { align: 'center' });

    doc.setDrawColor(239, 255, 165);
    doc.setLineWidth(0.5);
    doc.line(40, 155, pageWidth - 40, 155);

    const detailY = 165;
    const col1X = pageWidth * 0.25;
    const col2X = pageWidth * 0.5;
    const col3X = pageWidth * 0.75;

    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(51, 85, 92);
    doc.text('Completion Date', col1X, detailY, { align: 'center' });
    doc.text('Certificate Issued', col2X, detailY, { align: 'center' });
    doc.text('Certificate ID', col3X, detailY, { align: 'center' });

    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(10, 23, 26);
    doc.text(certData.completionDate, col1X, detailY + 7, { align: 'center' });
    doc.text(certData.issueDate, col2X, detailY + 7, { align: 'center' });
    doc.text(certData.certificateNumber, col3X, detailY + 7, { align: 'center' });

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(51, 85, 92);
    doc.text('Issued by:', pageWidth / 2, detailY + 20, { align: 'center' });

    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(0, 168, 194);
    doc.text('TechAccountingPro', pageWidth / 2, detailY + 28, { align: 'center' });

    doc.save(`certificate-${certData.certificateNumber}.pdf`);
  };

  if (!isOpen) return null;

  const percentage = testResult ? Math.round((testResult.score / testResult.total_questions) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="relative w-full" style={{ maxWidth: '80vw' }}>
        <div className="flex flex-col lg:flex-row">
          {/* Certificate Preview */}
          <div className="flex-1 p-8" style={{ backgroundColor: '#efffa5' }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold" style={{ color: '#0a171a' }}>
                Certificate
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:scale-110 transition-all duration-300"
                style={{ color: '#0a171a' }}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {!certificate ? (
              <div className="text-center py-12">
                <Award className="w-24 h-24 mx-auto mb-6" style={{ color: '#00a8c2' }} />
                <h3 className="text-2xl font-bold mb-4" style={{ color: '#0a171a' }}>
                  Generate Your Certificate
                </h3>
                <p className="text-lg mb-6" style={{ color: '#33555c' }}>
                  Congratulations on completing the test with {percentage}% score!
                  Generate your official certificate of completion.
                </p>
                <button
                  onClick={handleGenerateCertificate}
                  disabled={generating}
                  className="px-8 py-4 text-lg font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50"
                  style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                >
                  {generating ? 'Generating...' : 'Generate Certificate'}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="p-6 border-4 text-center" style={{ borderColor: '#0a171a', backgroundColor: 'white' }}>
                  <div className="mb-4">
                    <Award className="w-16 h-16 mx-auto mb-4" style={{ color: '#00a8c2' }} />
                    <h3 className="text-2xl font-bold" style={{ color: '#0a171a' }}>
                      CERTIFICATE OF COMPLETION
                    </h3>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-center gap-2">
                      <User className="w-5 h-5" style={{ color: '#00a8c2' }} />
                      <span className="text-xl font-semibold" style={{ color: '#0a171a' }}>
                        {userLead?.name}
                      </span>
                    </div>
                    
                    {userLead?.company && (
                      <div className="flex items-center justify-center gap-2">
                        <Building className="w-5 h-5" style={{ color: '#00a8c2' }} />
                        <span style={{ color: '#33555c' }}>{userLead.company}</span>
                      </div>
                    )}
                    
                    <div className="text-lg" style={{ color: '#33555c' }}>
                      has successfully completed the<br />
                      <strong style={{ color: '#0a171a' }}>
                        {testResult?.tests?.title || 'Knowledge Test'}
                      </strong>
                    </div>
                    
                    <div className="text-2xl font-bold" style={{ color: '#00a8c2' }}>
                      Final Score: {percentage}%
                    </div>
                    
                    <div className="flex items-center justify-center gap-2 text-sm" style={{ color: '#33555c' }}>
                      <Calendar className="w-4 h-4" />
                      Certificate #{certificate.certificate_number}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleDownloadCertificate}
                  className="w-full py-4 text-lg font-semibold transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
                  style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                >
                  <Download className="w-5 h-5" />
                  Download Certificate
                </button>
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="flex-1 p-8" style={{ backgroundColor: '#00a8c2' }}>
            <h3 className="text-2xl font-bold mb-6" style={{ color: '#efffa5' }}>
              Certificate Details
            </h3>
            
            <div className="space-y-4 text-lg" style={{ color: '#ffffff' }}>
              <div>
                <strong style={{ color: '#efffa5' }}>Format:</strong> PDF (Uneditable)
              </div>
              <div>
                <strong style={{ color: '#efffa5' }}>Verification:</strong> Unique Certificate Number
              </div>
              <div>
                <strong style={{ color: '#efffa5' }}>Validity:</strong> Permanent Record
              </div>
              <div>
                <strong style={{ color: '#efffa5' }}>Usage:</strong> Professional Portfolio
              </div>
            </div>

            <div className="mt-8 p-4" style={{ backgroundColor: 'rgba(239, 255, 165, 0.1)' }}>
              <p className="text-sm" style={{ color: '#efffa5' }}>
                Your certificate is generated as a secure PDF document with a unique verification number.
                It can be used to demonstrate your knowledge and skills to employers or clients.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateModal;