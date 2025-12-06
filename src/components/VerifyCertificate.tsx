import React, { useState } from 'react';
import { Search, Award, User, Building, Calendar, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { certificateService } from '../lib/certificates';

interface VerifyCertificateProps {
  onBack: () => void;
}

const VerifyCertificate: React.FC<VerifyCertificateProps> = ({ onBack }) => {
  const [certificateNumber, setCertificateNumber] = useState('');
  const [searching, setSearching] = useState(false);
  const [certificate, setCertificate] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!certificateNumber.trim()) {
      setError('Please enter a certificate number');
      return;
    }

    setSearching(true);
    setError('');
    setNotFound(false);
    setCertificate(null);

    try {
      const result = await certificateService.verifyCertificate(certificateNumber);

      if (result) {
        setCertificate(result);
      } else {
        setNotFound(true);
      }
    } catch (err) {
      console.error('Error verifying certificate:', err);
      setError('An error occurred while verifying the certificate. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  const percentage = certificate?.test_results
    ? Math.round((certificate.test_results.score / certificate.test_results.total_questions) * 100)
    : 0;

  const issueDate = certificate?.issued_at
    ? new Date(certificate.issued_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : '';

  const completionDate = certificate?.test_results?.completed_at
    ? new Date(certificate.test_results.completed_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : '';

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a171a', paddingTop: '120px', paddingBottom: '80px' }}>
      <div className="container mx-auto px-4 max-w-4xl">
        <button
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-lg transition-all duration-300 hover:scale-105"
          style={{ color: '#00a8c2' }}
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Home
        </button>

        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <Award className="w-20 h-20" style={{ color: '#efffa5' }} />
          </div>
          <h1 className="text-5xl font-bold mb-4" style={{ color: '#efffa5' }}>
            Verify Certificate
          </h1>
          <p className="text-xl" style={{ color: '#ffffff' }}>
            Enter a certificate number to verify its authenticity
          </p>
        </div>

        <form onSubmit={handleVerify} className="mb-12">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={certificateNumber}
                onChange={(e) => setCertificateNumber(e.target.value.toUpperCase())}
                placeholder="Enter certificate number (e.g., CERT-2024-XXXXX)"
                className="w-full px-6 py-4 text-lg border-2 transition-all duration-300 focus:outline-none"
                style={{
                  backgroundColor: '#ffffff',
                  color: '#0a171a',
                  borderColor: '#00a8c2'
                }}
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-8 py-4 text-lg font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
            >
              <Search className="w-5 h-5" />
              {searching ? 'Verifying...' : 'Verify'}
            </button>
          </div>
          {error && (
            <p className="mt-4 text-red-400">{error}</p>
          )}
        </form>

        {notFound && (
          <div className="p-8 border-2 text-center" style={{ backgroundColor: '#1a2f35', borderColor: '#ef4444' }}>
            <XCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
            <h2 className="text-2xl font-bold mb-4" style={{ color: '#ffffff' }}>
              Certificate Not Found
            </h2>
            <p className="text-lg" style={{ color: '#ffffff' }}>
              The certificate number you entered could not be found in our system.
              Please check the number and try again.
            </p>
          </div>
        )}

        {certificate && (
          <div className="space-y-6">
            <div className="p-8 border-2 text-center" style={{ backgroundColor: '#efffa5', borderColor: '#00a8c2' }}>
              <CheckCircle className="w-16 h-16 mx-auto mb-4" style={{ color: '#10b981' }} />
              <h2 className="text-3xl font-bold mb-2" style={{ color: '#0a171a' }}>
                Valid Certificate
              </h2>
              <p className="text-lg" style={{ color: '#33555c' }}>
                This certificate has been verified and is authentic
              </p>
            </div>

            <div className="p-8 border-2" style={{ backgroundColor: '#1a2f35', borderColor: '#00a8c2' }}>
              <div className="flex items-center gap-3 mb-6">
                <Award className="w-8 h-8" style={{ color: '#efffa5' }} />
                <h3 className="text-2xl font-bold" style={{ color: '#efffa5' }}>
                  Certificate Details
                </h3>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="flex items-start gap-3">
                  <User className="w-6 h-6 mt-1" style={{ color: '#00a8c2' }} />
                  <div>
                    <p className="text-sm mb-1" style={{ color: '#ffffff' }}>Recipient</p>
                    <p className="text-xl font-semibold" style={{ color: '#efffa5' }}>
                      {certificate.leads?.name}
                    </p>
                  </div>
                </div>

                {certificate.leads?.company && (
                  <div className="flex items-start gap-3">
                    <Building className="w-6 h-6 mt-1" style={{ color: '#00a8c2' }} />
                    <div>
                      <p className="text-sm mb-1" style={{ color: '#ffffff' }}>Company</p>
                      <p className="text-xl font-semibold" style={{ color: '#efffa5' }}>
                        {certificate.leads.company}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Award className="w-6 h-6 mt-1" style={{ color: '#00a8c2' }} />
                  <div>
                    <p className="text-sm mb-1" style={{ color: '#ffffff' }}>Test</p>
                    <p className="text-xl font-semibold" style={{ color: '#efffa5' }}>
                      {certificate.test_results?.tests?.title || 'Knowledge Test'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 mt-1" style={{ color: '#00a8c2' }} />
                  <div>
                    <p className="text-sm mb-1" style={{ color: '#ffffff' }}>Score</p>
                    <p className="text-xl font-semibold" style={{ color: '#efffa5' }}>
                      {percentage}%
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-6 h-6 mt-1" style={{ color: '#00a8c2' }} />
                  <div>
                    <p className="text-sm mb-1" style={{ color: '#ffffff' }}>Completed On</p>
                    <p className="text-xl font-semibold" style={{ color: '#efffa5' }}>
                      {completionDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-6 h-6 mt-1" style={{ color: '#00a8c2' }} />
                  <div>
                    <p className="text-sm mb-1" style={{ color: '#ffffff' }}>Issued On</p>
                    <p className="text-xl font-semibold" style={{ color: '#efffa5' }}>
                      {issueDate}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-2 pt-6 border-t-2" style={{ borderColor: '#00a8c2' }}>
                  <p className="text-sm mb-1" style={{ color: '#ffffff' }}>Certificate Number</p>
                  <p className="text-2xl font-bold font-mono" style={{ color: '#efffa5' }}>
                    {certificate.certificate_number}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-2" style={{ backgroundColor: 'rgba(0, 168, 194, 0.1)', borderColor: '#00a8c2' }}>
              <p className="text-center" style={{ color: '#ffffff' }}>
                This certificate was issued by <strong style={{ color: '#efffa5' }}>TechAccountingPro</strong>
                {' '}and represents successful completion of the test with {percentage}% score.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyCertificate;
