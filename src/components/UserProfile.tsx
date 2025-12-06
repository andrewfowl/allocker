import React, { useState, useEffect } from 'react';
import { User, Building, Mail, CreditCard as Edit3, Save, X, Award, Download, Calendar, Trophy } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { certificateService } from '../lib/certificates';
import { jsPDF } from 'jspdf';

interface UserProfileProps {
  isOpen: boolean;
  onClose: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ isOpen, onClose }) => {
  const { user, userLead, updateProfile, signOut } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: userLead?.name || '',
    company: userLead?.company || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testResults, setTestResults] = useState<any[]>([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [generatingCert, setGeneratingCert] = useState<string | null>(null);
  const [loadingTimeout, setLoadingTimeout] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await updateProfile(formData);
      setIsEditing(false);
    } catch (err) {
      // Error handled by useAuth hook
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  const loadTestResults = async () => {
    if (!userLead?.id) return;

    setLoadingResults(true);
    try {
      const { data, error } = await supabase
        .from('test_results')
        .select(`
          *,
          tests(title)
        `)
        .eq('lead_id', userLead.id)
        .order('completed_at', { ascending: false });

      if (error) throw error;
      setTestResults(data || []);
    } catch (error) {
      console.error('Error loading test results:', error);
    } finally {
      setLoadingResults(false);
    }
  };

  const handleDownloadCertificate = async (testResult: any) => {
    if (!testResult || !userLead) return;

    setGeneratingCert(testResult.id);
    try {
      const cert = await certificateService.generateCertificate(testResult.id);

      const certData = certificateService.generateCertificateData(
        cert,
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

      doc.setFontSize(14);
      doc.setTextColor(10, 23, 26);
      doc.text('This certifies that', pageWidth / 2, 75, { align: 'center' });

      doc.setFontSize(24);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(0, 168, 194);
      doc.text(certData.recipientName, pageWidth / 2, 90, { align: 'center' });

      doc.setFontSize(14);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(10, 23, 26);
      doc.text('has successfully completed', pageWidth / 2, 105, { align: 'center' });

      doc.setFontSize(18);
      doc.setFont(undefined, 'bold');
      doc.text(certData.testTitle, pageWidth / 2, 118, { align: 'center' });

      doc.setFontSize(12);
      doc.setFont(undefined, 'normal');
      doc.text(`Score: ${certData.score}%`, pageWidth / 2, 130, { align: 'center' });

      doc.setDrawColor(0, 168, 194);
      doc.setLineWidth(0.5);
      doc.line(40, 140, pageWidth - 40, 140);

      const leftColX = 50;
      const rightColX = pageWidth - 50;
      const bottomY = pageHeight - 35;

      doc.setFontSize(10);
      doc.setTextColor(51, 85, 92);

      doc.text('Issued Date:', leftColX, bottomY, { align: 'left' });
      doc.setFont(undefined, 'bold');
      doc.text(certData.issueDate, leftColX, bottomY + 6, { align: 'left' });

      if (certData.company) {
        doc.setFont(undefined, 'normal');
        doc.text('Company:', rightColX, bottomY, { align: 'right' });
        doc.setFont(undefined, 'bold');
        doc.text(certData.company, rightColX, bottomY + 6, { align: 'right' });
      }

      doc.save(`${certData.testTitle.replace(/\s+/g, '_')}_Certificate.pdf`);
    } catch (error) {
      console.error('Error generating certificate:', error);
      alert('Failed to generate certificate');
    } finally {
      setGeneratingCert(null);
    }
  };

  useEffect(() => {
    if (isOpen && userLead) {
      loadTestResults();
      setFormData({
        name: userLead.name || '',
        company: userLead.company || '',
      });
      setLoadingTimeout(false);
    }
  }, [isOpen, userLead]);

  useEffect(() => {
    if (isOpen && !userLead) {
      const timer = setTimeout(() => {
        setLoadingTimeout(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, userLead]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      {!user || !userLead ? (
        <div className="relative p-12 text-center" style={{ backgroundColor: '#efffa5', borderRadius: '8px', maxWidth: '400px' }}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:scale-110 transition-all duration-300"
            style={{ color: '#0a171a' }}
          >
            <X className="w-6 h-6" />
          </button>
          {!loadingTimeout ? (
            <>
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 mx-auto mb-4" style={{ borderColor: '#0a171a' }}></div>
              <p className="text-lg font-semibold mb-6" style={{ color: '#0a171a' }}>Loading profile...</p>
            </>
          ) : (
            <>
              <div className="text-4xl mb-4" style={{ color: '#0a171a' }}>⚠️</div>
              <p className="text-lg font-semibold mb-2" style={{ color: '#0a171a' }}>Profile Load Failed</p>
              <p className="text-sm mb-6" style={{ color: '#33555c' }}>
                Unable to load your profile. Please try refreshing the page.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="w-full py-3 mb-3 text-lg font-semibold transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
              >
                Refresh Page
              </button>
            </>
          )}
          <button
            onClick={handleSignOut}
            className="w-full py-3 text-lg font-semibold border-2 transition-all duration-300 hover:scale-105"
            style={{
              borderColor: '#0a171a',
              backgroundColor: 'transparent',
              color: '#0a171a'
            }}
          >
            Sign Out
          </button>
        </div>
      ) : (
      <div className="relative w-full mx-4" style={{ maxWidth: '70vw' }}>
        <div className="flex">
          {/* Profile Section */}
          <div className="flex-1 p-8" style={{ backgroundColor: '#efffa5' }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold" style={{ color: '#0a171a' }}>
                Profile
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:scale-110 transition-all duration-300"
                style={{ color: '#0a171a' }}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" 
                          style={{ color: '#33555c' }} />
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-3 border-2 focus:outline-none focus:border-opacity-80"
                      style={{ 
                        borderColor: '#0a171a', 
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>
                    Company
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" 
                              style={{ color: '#33555c' }} />
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-3 border-2 focus:outline-none focus:border-opacity-80"
                      style={{ 
                        borderColor: '#0a171a', 
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-3 text-lg font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50"
                    style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                  >
                    <Save className="w-5 h-5 inline mr-2" />
                    {isSubmitting ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-3 border-2 font-semibold transition-all duration-300 hover:scale-105"
                    style={{ 
                      borderColor: '#0a171a',
                      backgroundColor: 'transparent',
                      color: '#0a171a'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-4" style={{ backgroundColor: 'rgba(10, 23, 26, 0.1)' }}>
                    <User className="w-5 h-5" style={{ color: '#00a8c2' }} />
                    <div>
                      <p className="text-sm" style={{ color: '#33555c' }}>Name</p>
                      <p className="font-semibold" style={{ color: '#0a171a' }}>{userLead.name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-4" style={{ backgroundColor: 'rgba(10, 23, 26, 0.1)' }}>
                    <Mail className="w-5 h-5" style={{ color: '#00a8c2' }} />
                    <div>
                      <p className="text-sm" style={{ color: '#33555c' }}>Email</p>
                      <p className="font-semibold" style={{ color: '#0a171a' }}>{userLead.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-4" style={{ backgroundColor: 'rgba(10, 23, 26, 0.1)' }}>
                    <Building className="w-5 h-5" style={{ color: '#00a8c2' }} />
                    <div>
                      <p className="text-sm" style={{ color: '#33555c' }}>Company</p>
                      <p className="font-semibold" style={{ color: '#0a171a' }}>
                        {userLead.company || 'Not specified'}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full py-3 text-lg font-semibold transition-all duration-300 hover:scale-105"
                  style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                >
                  <Edit3 className="w-5 h-5 inline mr-2" />
                  Edit Profile
                </button>
              </div>
            )}

            <button
              onClick={handleSignOut}
              className="w-full mt-4 py-3 text-lg font-semibold border-2 transition-all duration-300 hover:scale-105"
              style={{ 
                borderColor: '#0a171a',
                backgroundColor: 'transparent',
                color: '#0a171a'
              }}
            >
              Sign Out
            </button>
          </div>

          {/* Test History Section */}
          <div className="flex-1 p-8 overflow-y-auto" style={{ backgroundColor: '#00a8c2', maxHeight: '600px' }}>
            <h3 className="text-2xl font-bold mb-6" style={{ color: '#efffa5' }}>
              Test History
            </h3>

            <div className="space-y-4 mb-6">
              <div className="p-4" style={{ backgroundColor: 'rgba(239, 255, 165, 0.1)' }}>
                <p className="text-sm" style={{ color: '#ffffff' }}>Member Since</p>
                <p className="font-semibold" style={{ color: '#efffa5' }}>
                  {new Date(userLead.created_at).toLocaleDateString()}
                </p>
              </div>

              <div className="p-4" style={{ backgroundColor: 'rgba(239, 255, 165, 0.1)' }}>
                <p className="text-sm" style={{ color: '#ffffff' }}>Tests Completed</p>
                <p className="font-semibold" style={{ color: '#efffa5' }}>{testResults.length}</p>
              </div>
            </div>

            {loadingResults ? (
              <p className="text-sm" style={{ color: '#ffffff' }}>Loading test history...</p>
            ) : testResults.length === 0 ? (
              <p className="text-sm" style={{ color: '#ffffff' }}>
                No tests completed yet. Take a test to see your results here!
              </p>
            ) : (
              <div className="space-y-3">
                {testResults.map((result) => {
                  const percentage = Math.round((result.score / result.total_questions) * 100);
                  const passed = percentage >= 70;

                  return (
                    <div
                      key={result.id}
                      className="p-4 space-y-2"
                      style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', borderLeft: `4px solid ${passed ? '#86efac' : '#fca5a5'}` }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm" style={{ color: '#efffa5' }}>
                            {result.tests?.title || 'Unknown Test'}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Calendar className="w-3 h-3" style={{ color: '#ffffff' }} />
                            <p className="text-xs" style={{ color: '#ffffff' }}>
                              {new Date(result.completed_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1">
                            <Trophy className="w-4 h-4" style={{ color: passed ? '#86efac' : '#fca5a5' }} />
                            <p className="font-bold" style={{ color: passed ? '#86efac' : '#fca5a5' }}>
                              {percentage}%
                            </p>
                          </div>
                          <p className="text-xs" style={{ color: '#ffffff' }}>
                            {result.score}/{result.total_questions}
                          </p>
                        </div>
                      </div>

                      {passed && (
                        <button
                          onClick={() => handleDownloadCertificate(result)}
                          disabled={generatingCert === result.id}
                          className="w-full py-2 text-xs font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2"
                          style={{ backgroundColor: '#efffa5', color: '#0a171a' }}
                        >
                          {generatingCert === result.id ? (
                            <>Generating...</>
                          ) : (
                            <>
                              <Award className="w-4 h-4" />
                              Download Certificate
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      )}
    </div>
  );
};

export default UserProfile;