import React, { useState, useEffect, useRef } from 'react';
import { Upload, FileText, Users, BarChart3, Download, X, Trash2, Edit, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Grid, Table, Save, ArrowUpDown, ArrowUp, ArrowDown, Plus } from 'lucide-react';
import { adminService } from '../lib/admin';
import { useTests } from '../hooks/useTests';
import type { QuestionImport, QuestionWithAnswers } from '../types';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose }) => {
  const { tests, refetch: refetchTests } = useTests();
  const contentRef = useRef<HTMLDivElement>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'stats' | 'questions' | 'createTest' | 'createQuestion'>('upload');
  const [selectedTest, setSelectedTest] = useState('');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStep, setUploadStep] = useState('');
  const [stats, setStats] = useState<any>(null);
  const [testResults, setTestResults] = useState<any[]>([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [deletingResult, setDeletingResult] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuestionWithAnswers[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionTestFilter, setQuestionTestFilter] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [correctAnswerFilter, setCorrectAnswerFilter] = useState<'all' | 'missing' | 'has'>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [filtersExpanded, setFiltersExpanded] = useState(true);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [currentPage, setCurrentPage] = useState(0);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [editingCellId, setEditingCellId] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<QuestionWithAnswers | null>(null);
  const [deletingQuestion, setDeletingQuestion] = useState<string | null>(null);
  const [newTestTitle, setNewTestTitle] = useState('');
  const [newTestDescription, setNewTestDescription] = useState('');
  const [newTestActive, setNewTestActive] = useState(true);
  const [creatingTest, setCreatingTest] = useState(false);
  const [createTestStatus, setCreateTestStatus] = useState('');
  const [newQuestionTest, setNewQuestionTest] = useState('');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionModule, setNewQuestionModule] = useState('');
  const [newQuestionTopic, setNewQuestionTopic] = useState('');
  const [newQuestionTags, setNewQuestionTags] = useState('');
  const [newQuestionDifficulty, setNewQuestionDifficulty] = useState('medium');
  const [newQuestionSourceUrl, setNewQuestionSourceUrl] = useState('');
  const [newQuestionAnswers, setNewQuestionAnswers] = useState([
    { answer_text: '', is_correct: false },
    { answer_text: '', is_correct: false },
    { answer_text: '', is_correct: false },
    { answer_text: '', is_correct: false }
  ]);
  const [creatingQuestion, setCreatingQuestion] = useState(false);
  const [createQuestionStatus, setCreateQuestionStatus] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setCsvFile(file);
      setUploadStatus('');
    } else {
      setUploadStatus('Please select a valid CSV file');
    }
  };

  const parseCSV = (csvText: string): QuestionImport[] => {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data: QuestionImport[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      
      if (values.length >= 11) {
        data.push({
          module: values[0] || '',
          topic: values[1] || '',
          tags: values[2] || '',
          difficulty: values[3] || 'medium',
          question: values[4] || '',
          optionA: values[5] || '',
          optionB: values[6] || '',
          optionC: values[7] || '',
          optionD: values[8] || '',
          correctAnswerLetter: values[9] || 'A',
          sourceUrl: values[10] || ''
        });
      }
    }

    return data;
  };

  const handleUpload = async () => {
    if (!csvFile || !selectedTest) {
      setUploadStatus('Please select a test and CSV file');
      return;
    }

    setUploading(true);
    setUploadStatus('');
    setUploadProgress(0);
    setUploadStep('Reading CSV file...');

    try {
      const csvText = await csvFile.text();
      setUploadProgress(10);

      setUploadStep('Parsing CSV data...');
      const questions = parseCSV(csvText);
      setUploadProgress(20);

      if (questions.length === 0) {
        setUploadStatus('No valid questions found in CSV');
        setUploadStep('');
        return;
      }

      setUploadStep(`Importing ${questions.length} questions...`);

      for (let i = 0; i < questions.length; i++) {
        await adminService.importQuestions([questions[i]], selectedTest);
        const progress = 20 + Math.floor((i + 1) / questions.length * 75);
        setUploadProgress(progress);
        setUploadStep(`Imported ${i + 1} of ${questions.length} questions...`);
      }

      setUploadProgress(100);
      setUploadStep('Upload complete!');
      setUploadStatus(`Successfully imported ${questions.length} questions!`);

      // Refresh stats if on stats tab
      if (activeTab === 'stats') {
        loadStats();
      }

      // Refresh questions if on questions tab and same test selected
      if (activeTab === 'questions' && questionTestFilter === selectedTest) {
        loadQuestions();
      }

      setCsvFile(null);
      setSelectedTest('');

      setTimeout(() => {
        setUploadProgress(0);
        setUploadStep('');
      }, 3000);
    } catch (error) {
      setUploadStatus(`Error: ${error instanceof Error ? error.message : 'Upload failed'}`);
      setUploadStep('');
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const loadStats = async () => {
    try {
      const adminStats = await adminService.getAdminStats();
      setStats(adminStats);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadTestResults = async () => {
    setLoadingResults(true);
    try {
      const results = await adminService.getTestResults();
      setTestResults(results || []);
    } catch (error) {
      console.error('Error loading test results:', error);
    } finally {
      setLoadingResults(false);
    }
  };

  const handleDeleteResult = async (resultId: string) => {
    try {
      await adminService.deleteTestResult(resultId);
      setTestResults(testResults.filter(r => r.id !== resultId));
      setDeletingResult(null);
      await loadStats();
    } catch (error) {
      console.error('Failed to delete test result:', error);
      alert('Failed to delete test result: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setDeletingResult(null);
    }
  };

  useEffect(() => {
    if (activeTab === 'stats') {
      if (!stats) loadStats();
      loadTestResults();
    }
    if (activeTab === 'questions') {
      loadQuestions();
    }
  }, [activeTab, questionTestFilter]);

  useEffect(() => {
    if (!isOpen) return;

    const handleWheel = (e: WheelEvent) => {
      const target = e.target as Node;

      // Check if scroll is happening inside the table container
      if (tableContainerRef.current && tableContainerRef.current.contains(target)) {
        // Allow natural scroll for table container
        return;
      }

      // Otherwise, handle scroll for main content area
      if (contentRef.current) {
        e.preventDefault();
        contentRef.current.scrollTop += e.deltaY;
      }
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('wheel', handleWheel);
    };
  }, [isOpen]);

  const loadQuestions = async () => {
    if (!questionTestFilter) return;

    setLoadingQuestions(true);
    try {
      const data = await adminService.getTestQuestions(questionTestFilter);
      const questionsWithAnswers = (data || []).map(q => ({
        ...q,
        answers: Array.isArray(q.answers) ? q.answers : []
      }));
      setQuestions(questionsWithAnswers);
      setCurrentPage(0);
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingQuestion) return;

    try {
      await adminService.updateQuestion(editingQuestion.id, editingQuestion);

      for (const answer of editingQuestion.answers) {
        await adminService.updateAnswer(answer.id, answer);
      }

      setEditingQuestion(null);
      await loadQuestions();
    } catch (error) {
      console.error('Error updating question:', error);
      setUploadStatus('Error: Failed to update question - ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    try {
      await adminService.deleteQuestion(questionId);
      setQuestions(questions.filter(q => q.id !== questionId));
      setDeletingQuestion(null);
    } catch (error) {
      console.error('Failed to delete question:', error);
      setUploadStatus('Error: Failed to delete question - ' + (error instanceof Error ? error.message : 'Unknown error'));
      setDeletingQuestion(null);
    }
  };

  const handleCreateTest = async () => {
    if (!newTestTitle.trim()) {
      setCreateTestStatus('Error: Test title is required');
      return;
    }

    setCreatingTest(true);
    setCreateTestStatus('');

    try {
      await adminService.createTest(newTestTitle, newTestDescription, newTestActive);
      setCreateTestStatus('Success: Test created successfully!');
      setNewTestTitle('');
      setNewTestDescription('');
      setNewTestActive(true);

      await refetchTests();

      if (activeTab === 'stats') {
        loadStats();
      }

      setTimeout(() => {
        setCreateTestStatus('');
      }, 3000);
    } catch (error) {
      setCreateTestStatus(`Error: ${error instanceof Error ? error.message : 'Failed to create test'}`);
    } finally {
      setCreatingTest(false);
    }
  };

  const handleCreateQuestion = async () => {
    if (!newQuestionTest) {
      setCreateQuestionStatus('Error: Please select a test');
      return;
    }
    if (!newQuestionText.trim()) {
      setCreateQuestionStatus('Error: Question text is required');
      return;
    }

    const correctAnswers = newQuestionAnswers.filter(a => a.is_correct);
    if (correctAnswers.length === 0) {
      setCreateQuestionStatus('Error: At least one answer must be marked as correct');
      return;
    }

    const filledAnswers = newQuestionAnswers.filter(a => a.answer_text.trim() !== '');
    if (filledAnswers.length < 2) {
      setCreateQuestionStatus('Error: At least 2 answers are required');
      return;
    }

    setCreatingQuestion(true);
    setCreateQuestionStatus('');

    try {
      const tags = newQuestionTags.split(',').map(t => t.trim()).filter(t => t !== '');

      await adminService.createQuestion(
        newQuestionTest,
        newQuestionText,
        newQuestionModule,
        newQuestionTopic,
        tags,
        newQuestionDifficulty,
        newQuestionSourceUrl,
        filledAnswers
      );

      setCreateQuestionStatus('Success: Question created successfully!');

      setNewQuestionTest('');
      setNewQuestionText('');
      setNewQuestionModule('');
      setNewQuestionTopic('');
      setNewQuestionTags('');
      setNewQuestionDifficulty('medium');
      setNewQuestionSourceUrl('');
      setNewQuestionAnswers([
        { answer_text: '', is_correct: false },
        { answer_text: '', is_correct: false },
        { answer_text: '', is_correct: false },
        { answer_text: '', is_correct: false }
      ]);

      if (activeTab === 'stats') {
        loadStats();
      }

      setTimeout(() => {
        setCreateQuestionStatus('');
      }, 3000);
    } catch (error) {
      setCreateQuestionStatus(`Error: ${error instanceof Error ? error.message : 'Failed to create question'}`);
    } finally {
      setCreatingQuestion(false);
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const filteredQuestions = questions.filter((question) => {
    if (topicFilter && question.topic !== topicFilter) return false;
    if (tagFilter && (!question.tags || !question.tags.includes(tagFilter))) return false;
    if (correctAnswerFilter !== 'all') {
      const hasCorrectAnswer = question.answers?.some(a => a.is_correct);
      if (correctAnswerFilter === 'missing' && hasCorrectAnswer) return false;
      if (correctAnswerFilter === 'has' && !hasCorrectAnswer) return false;
    }
    if (searchFilter && !question.question_text.toLowerCase().includes(searchFilter.toLowerCase())) {
      return false;
    }
    return true;
  });

  const sortedQuestions = sortColumn ? [...filteredQuestions].sort((a, b) => {
    let aVal: any = a[sortColumn as keyof QuestionWithAnswers];
    let bVal: any = b[sortColumn as keyof QuestionWithAnswers];

    if (sortColumn === 'correct_answer') {
      aVal = a.answers?.find(ans => ans.is_correct)?.answer_text || '';
      bVal = b.answers?.find(ans => ans.is_correct)?.answer_text || '';
    }

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirection === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  }) : filteredQuestions;

  const questionsPerPage = viewMode === 'table' ? 100 : 10;
  const paginatedQuestions = sortedQuestions.slice(
    currentPage * questionsPerPage,
    (currentPage + 1) * questionsPerPage
  );
  const totalPages = Math.ceil(sortedQuestions.length / questionsPerPage);

  const uniqueTopics = Array.from(new Set(questions.map(q => q.topic).filter(Boolean)));
  const uniqueTags = Array.from(new Set(questions.flatMap(q => q.tags || []))).sort();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="relative w-[90vw] max-h-[90vh] flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar */}
        <div className="w-full lg:w-80 p-6 flex-shrink-0" style={{ backgroundColor: '#0a171a' }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold" style={{ color: '#efffa5' }}>
                Admin Panel
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:scale-110 transition-all duration-300"
                style={{ color: '#ffffff' }}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="space-y-2">
              <button
                onClick={() => setActiveTab('upload')}
                className={`w-full flex items-center gap-3 p-3 text-left transition-all duration-300 ${
                  activeTab === 'upload' ? 'scale-105' : 'hover:scale-102'
                }`}
                style={{
                  backgroundColor: activeTab === 'upload' ? '#efffa5' : '#00a8c2',
                  color: activeTab === 'upload' ? '#0a171a' : '#ffffff'
                }}
              >
                <Upload className="w-5 h-5" />
                Upload Questions
              </button>
              <button
                onClick={() => setActiveTab('stats')}
                className={`w-full flex items-center gap-3 p-3 text-left transition-all duration-300 ${
                  activeTab === 'stats' ? 'scale-105' : 'hover:scale-102'
                }`}
                style={{
                  backgroundColor: activeTab === 'stats' ? '#efffa5' : '#00a8c2',
                  color: activeTab === 'stats' ? '#0a171a' : '#ffffff'
                }}
              >
                <BarChart3 className="w-5 h-5" />
                Statistics
              </button>
              <button
                onClick={() => setActiveTab('questions')}
                className={`w-full flex items-center gap-3 p-3 text-left transition-all duration-300 ${
                  activeTab === 'questions' ? 'scale-105' : 'hover:scale-102'
                }`}
                style={{
                  backgroundColor: activeTab === 'questions' ? '#efffa5' : '#00a8c2',
                  color: activeTab === 'questions' ? '#0a171a' : '#ffffff'
                }}
              >
                <FileText className="w-5 h-5" />
                Manage Questions
              </button>
              <button
                onClick={() => setActiveTab('createTest')}
                className={`w-full flex items-center gap-3 p-3 text-left transition-all duration-300 ${
                  activeTab === 'createTest' ? 'scale-105' : 'hover:scale-102'
                }`}
                style={{
                  backgroundColor: activeTab === 'createTest' ? '#efffa5' : '#00a8c2',
                  color: activeTab === 'createTest' ? '#0a171a' : '#ffffff'
                }}
              >
                <Plus className="w-5 h-5" />
                Create Test
              </button>
              <button
                onClick={() => setActiveTab('createQuestion')}
                className={`w-full flex items-center gap-3 p-3 text-left transition-all duration-300 ${
                  activeTab === 'createQuestion' ? 'scale-105' : 'hover:scale-102'
                }`}
                style={{
                  backgroundColor: activeTab === 'createQuestion' ? '#efffa5' : '#00a8c2',
                  color: activeTab === 'createQuestion' ? '#0a171a' : '#ffffff'
                }}
              >
                <Plus className="w-5 h-5" />
                Add Question
              </button>
            </nav>
        </div>

        {/* Main Content */}
        <div ref={contentRef} className="flex-1 p-6 overflow-y-auto" style={{ backgroundColor: '#efffa5' }}>
            {activeTab === 'upload' && (
              <div>
                <h3 className="text-3xl font-bold mb-6" style={{ color: '#0a171a' }}>
                  Upload Questions
                </h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                      Select Test
                    </label>
                    <select
                      value={selectedTest}
                      onChange={(e) => setSelectedTest(e.target.value)}
                      className="w-full p-4 border-2 text-lg"
                      style={{ 
                        borderColor: '#0a171a',
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                    >
                      <option value="">Choose a test...</option>
                      {tests.map(test => (
                        <option key={test.id} value={test.id}>
                          {test.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                      CSV File
                    </label>
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleFileChange}
                      className="w-full p-4 border-2 text-lg"
                      style={{ 
                        borderColor: '#0a171a',
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                    />
                  </div>

                  <div className="p-4" style={{ backgroundColor: 'rgba(10, 23, 26, 0.1)' }}>
                    <h4 className="font-semibold mb-2" style={{ color: '#0a171a' }}>
                      CSV Format Required:
                    </h4>
                    <p className="text-sm" style={{ color: '#33555c' }}>
                      Module, Topic, Tags, Difficulty, Question, OptionA, OptionB, OptionC, OptionD, Correct Answer Letter (A/B/C/D), Source URL
                    </p>
                  </div>

                  {(uploading || uploadStatus) && (
                    <div className="space-y-3">
                      {uploadStep && (
                        <div>
                          <div className="flex justify-between mb-2">
                            <p className="text-sm font-medium" style={{ color: '#0a171a' }}>
                              {uploadStep}
                            </p>
                            <p className="text-sm font-medium" style={{ color: '#0a171a' }}>
                              {uploadProgress}%
                            </p>
                          </div>
                          <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: '#d5f6fb' }}>
                            <div
                              className="h-full transition-all duration-300"
                              style={{
                                backgroundColor: '#00a8c2',
                                width: `${uploadProgress}%`
                              }}
                            />
                          </div>
                        </div>
                      )}
                      {uploadStatus && (
                        <div className={`p-4 border-2 ${uploadStatus.includes('Error') ? 'border-red-500 bg-red-50' : 'border-green-500 bg-green-50'}`}>
                          <p style={{ color: uploadStatus.includes('Error') ? '#dc2626' : '#059669' }}>
                            {uploadStatus}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    onClick={handleUpload}
                    disabled={uploading || !csvFile || !selectedTest}
                    className="w-full py-4 text-xl font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                  >
                    {uploading ? 'Uploading...' : 'Upload Questions'}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'stats' && (
              <div>
                <h3 className="text-3xl font-bold mb-6" style={{ color: '#0a171a' }}>
                  Platform Statistics
                </h3>
                
                {stats && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6" style={{ backgroundColor: '#00a8c2' }}>
                      <div className="flex items-center gap-4 mb-4">
                        <FileText className="w-8 h-8" style={{ color: '#efffa5' }} />
                        <h4 className="text-2xl font-bold" style={{ color: '#ffffff' }}>Tests</h4>
                      </div>
                      <p className="text-4xl font-bold" style={{ color: '#efffa5' }}>
                        {stats.totalTests}
                      </p>
                    </div>

                    <div className="p-6" style={{ backgroundColor: '#0a171a' }}>
                      <div className="flex items-center gap-4 mb-4">
                        <FileText className="w-8 h-8" style={{ color: '#efffa5' }} />
                        <h4 className="text-2xl font-bold" style={{ color: '#ffffff' }}>Questions</h4>
                      </div>
                      <p className="text-4xl font-bold" style={{ color: '#efffa5' }}>
                        {stats.totalQuestions}
                      </p>
                    </div>

                    <div className="p-6" style={{ backgroundColor: '#d5f6fb' }}>
                      <div className="flex items-center gap-4 mb-4">
                        <Users className="w-8 h-8" style={{ color: '#00a8c2' }} />
                        <h4 className="text-2xl font-bold" style={{ color: '#0a171a' }}>Users</h4>
                      </div>
                      <p className="text-4xl font-bold" style={{ color: '#00a8c2' }}>
                        {stats.totalUsers}
                      </p>
                    </div>

                    <div className="p-6" style={{ backgroundColor: '#00a8c2' }}>
                      <div className="flex items-center gap-4 mb-4">
                        <BarChart3 className="w-8 h-8" style={{ color: '#efffa5' }} />
                        <h4 className="text-2xl font-bold" style={{ color: '#ffffff' }}>Test Results</h4>
                      </div>
                      <p className="text-4xl font-bold" style={{ color: '#efffa5' }}>
                        {stats.totalResults}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-8">
                  <h3 className="text-3xl font-bold mb-6" style={{ color: '#0a171a' }}>
                    Test Results History
                  </h3>

                  {loadingResults ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: '#0a171a' }}></div>
                      <p className="mt-4" style={{ color: '#0a171a' }}>Loading test results...</p>
                    </div>
                  ) : testResults.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full border-2" style={{ borderColor: '#0a171a', backgroundColor: 'white' }}>
                        <thead style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}>
                          <tr>
                            <th className="p-3 text-left text-sm font-semibold border" style={{ borderColor: '#0a171a' }}>Date</th>
                            <th className="p-3 text-left text-sm font-semibold border" style={{ borderColor: '#0a171a' }}>Test</th>
                            <th className="p-3 text-left text-sm font-semibold border" style={{ borderColor: '#0a171a' }}>User</th>
                            <th className="p-3 text-left text-sm font-semibold border" style={{ borderColor: '#0a171a' }}>Email</th>
                            <th className="p-3 text-left text-sm font-semibold border" style={{ borderColor: '#0a171a' }}>Score</th>
                            <th className="p-3 text-left text-sm font-semibold border" style={{ borderColor: '#0a171a' }}>Percentage</th>
                            <th className="p-3 text-left text-sm font-semibold border" style={{ borderColor: '#0a171a' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {testResults.map((result) => (
                            <tr key={result.id} style={{ borderBottom: '1px solid #0a171a' }}>
                              <td className="p-3 text-sm border" style={{ borderColor: '#0a171a' }}>
                                {new Date(result.completed_at).toLocaleDateString()} {new Date(result.completed_at).toLocaleTimeString()}
                              </td>
                              <td className="p-3 text-sm border" style={{ borderColor: '#0a171a' }}>
                                {result.tests?.title || 'N/A'}
                              </td>
                              <td className="p-3 text-sm border" style={{ borderColor: '#0a171a' }}>
                                {result.leads?.name || 'N/A'}
                              </td>
                              <td className="p-3 text-sm border" style={{ borderColor: '#0a171a' }}>
                                {result.leads?.email || 'N/A'}
                              </td>
                              <td className="p-3 text-sm border font-semibold" style={{ borderColor: '#0a171a' }}>
                                {result.score} / {result.total_questions}
                              </td>
                              <td className="p-3 text-sm border" style={{ borderColor: '#0a171a' }}>
                                <span className="px-2 py-1 text-xs font-semibold" style={{
                                  backgroundColor: result.percentage >= 70 ? '#86efac' :
                                                   result.percentage >= 50 ? '#fde68a' : '#fca5a5',
                                  color: '#0a171a'
                                }}>
                                  {result.percentage}%
                                </span>
                              </td>
                              <td className="p-3 text-sm border" style={{ borderColor: '#0a171a' }}>
                                <button
                                  onClick={() => setDeletingResult(result.id)}
                                  className="p-2 hover:scale-110 transition-all duration-300"
                                  style={{ color: '#dc2626' }}
                                  title="Delete Result"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-center py-8" style={{ color: '#33555c' }}>
                      No test results found.
                    </p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'createTest' && (
              <div>
                <h3 className="text-3xl font-bold mb-6" style={{ color: '#0a171a' }}>
                  Create New Test
                </h3>

                <div className="space-y-6">
                  <div>
                    <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                      Test Title *
                    </label>
                    <input
                      type="text"
                      value={newTestTitle}
                      onChange={(e) => setNewTestTitle(e.target.value)}
                      placeholder="Enter test title..."
                      className="w-full p-4 border-2 text-lg"
                      style={{
                        borderColor: '#0a171a',
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                      Description
                    </label>
                    <textarea
                      value={newTestDescription}
                      onChange={(e) => setNewTestDescription(e.target.value)}
                      placeholder="Enter test description..."
                      rows={4}
                      className="w-full p-4 border-2 text-lg"
                      style={{
                        borderColor: '#0a171a',
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newTestActive}
                        onChange={(e) => setNewTestActive(e.target.checked)}
                        className="w-6 h-6"
                        style={{ accentColor: '#00a8c2' }}
                      />
                      <span className="text-lg font-medium" style={{ color: '#0a171a' }}>
                        Active (test will be visible to users)
                      </span>
                    </label>
                  </div>

                  {createTestStatus && (
                    <div className={`p-4 border-2 ${createTestStatus.includes('Error') ? 'border-red-500 bg-red-50' : 'border-green-500 bg-green-50'}`}>
                      <p style={{ color: createTestStatus.includes('Error') ? '#dc2626' : '#059669' }}>
                        {createTestStatus}
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handleCreateTest}
                    disabled={creatingTest || !newTestTitle.trim()}
                    className="w-full py-4 text-xl font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                  >
                    <Plus className="w-6 h-6" />
                    {creatingTest ? 'Creating Test...' : 'Create Test'}
                  </button>

                  <div className="p-4 mt-6" style={{ backgroundColor: 'rgba(10, 23, 26, 0.1)' }}>
                    <h4 className="font-semibold mb-2" style={{ color: '#0a171a' }}>
                      Next Steps:
                    </h4>
                    <ol className="text-sm space-y-1 list-decimal list-inside" style={{ color: '#33555c' }}>
                      <li>Create the test using this form</li>
                      <li>Switch to the "Upload Questions" tab</li>
                      <li>Select your newly created test</li>
                      <li>Upload a CSV file with questions</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'createQuestion' && (
              <div>
                <h3 className="text-3xl font-bold mb-6" style={{ color: '#0a171a' }}>
                  Add New Question
                </h3>

                <div className="space-y-6">
                  <div>
                    <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                      Select Test *
                    </label>
                    <select
                      value={newQuestionTest}
                      onChange={(e) => setNewQuestionTest(e.target.value)}
                      className="w-full p-4 border-2 text-lg"
                      style={{
                        borderColor: '#0a171a',
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                    >
                      <option value="">Choose a test...</option>
                      {tests.map(test => (
                        <option key={test.id} value={test.id}>
                          {test.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                      Question Text *
                    </label>
                    <textarea
                      value={newQuestionText}
                      onChange={(e) => setNewQuestionText(e.target.value)}
                      placeholder="Enter the question..."
                      rows={3}
                      className="w-full p-4 border-2 text-lg"
                      style={{
                        borderColor: '#0a171a',
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                        Module
                      </label>
                      <input
                        type="text"
                        value={newQuestionModule}
                        onChange={(e) => setNewQuestionModule(e.target.value)}
                        placeholder="e.g., Module 1"
                        className="w-full p-4 border-2 text-lg"
                        style={{
                          borderColor: '#0a171a',
                          backgroundColor: 'white',
                          color: '#0a171a'
                        }}
                      />
                    </div>

                    <div>
                      <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                        Topic
                      </label>
                      <input
                        type="text"
                        value={newQuestionTopic}
                        onChange={(e) => setNewQuestionTopic(e.target.value)}
                        placeholder="e.g., React Basics"
                        className="w-full p-4 border-2 text-lg"
                        style={{
                          borderColor: '#0a171a',
                          backgroundColor: 'white',
                          color: '#0a171a'
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                        Tags (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={newQuestionTags}
                        onChange={(e) => setNewQuestionTags(e.target.value)}
                        placeholder="e.g., hooks, state, props"
                        className="w-full p-4 border-2 text-lg"
                        style={{
                          borderColor: '#0a171a',
                          backgroundColor: 'white',
                          color: '#0a171a'
                        }}
                      />
                    </div>

                    <div>
                      <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                        Difficulty
                      </label>
                      <select
                        value={newQuestionDifficulty}
                        onChange={(e) => setNewQuestionDifficulty(e.target.value)}
                        className="w-full p-4 border-2 text-lg"
                        style={{
                          borderColor: '#0a171a',
                          backgroundColor: 'white',
                          color: '#0a171a'
                        }}
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                      Source URL
                    </label>
                    <input
                      type="url"
                      value={newQuestionSourceUrl}
                      onChange={(e) => setNewQuestionSourceUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full p-4 border-2 text-lg"
                      style={{
                        borderColor: '#0a171a',
                        backgroundColor: 'white',
                        color: '#0a171a'
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                      Answers * (at least 2 required, mark one as correct)
                    </label>
                    <div className="space-y-3">
                      {newQuestionAnswers.map((answer, index) => (
                        <div key={index} className="flex gap-3">
                          <input
                            type="text"
                            value={answer.answer_text}
                            onChange={(e) => {
                              const updated = [...newQuestionAnswers];
                              updated[index].answer_text = e.target.value;
                              setNewQuestionAnswers(updated);
                            }}
                            placeholder={`Answer ${index + 1}`}
                            className="flex-1 p-3 border-2"
                            style={{
                              borderColor: '#0a171a',
                              backgroundColor: 'white',
                              color: '#0a171a'
                            }}
                          />
                          <label className="flex items-center gap-2 px-4 border-2" style={{ borderColor: '#0a171a', backgroundColor: 'white' }}>
                            <input
                              type="checkbox"
                              checked={answer.is_correct}
                              onChange={(e) => {
                                const updated = [...newQuestionAnswers];
                                updated[index].is_correct = e.target.checked;
                                setNewQuestionAnswers(updated);
                              }}
                              className="w-5 h-5"
                              style={{ accentColor: '#00a8c2' }}
                            />
                            <span style={{ color: '#0a171a' }}>Correct</span>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {createQuestionStatus && (
                    <div className={`p-4 border-2 ${createQuestionStatus.includes('Error') ? 'border-red-500 bg-red-50' : 'border-green-500 bg-green-50'}`}>
                      <p style={{ color: createQuestionStatus.includes('Error') ? '#dc2626' : '#059669' }}>
                        {createQuestionStatus}
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handleCreateQuestion}
                    disabled={creatingQuestion || !newQuestionTest || !newQuestionText.trim()}
                    className="w-full py-4 text-xl font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                  >
                    <Plus className="w-6 h-6" />
                    {creatingQuestion ? 'Creating Question...' : 'Create Question'}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'questions' && (
              <div>
                <h3 className="text-3xl font-bold mb-6" style={{ color: '#0a171a' }}>
                  Manage Questions
                </h3>

                <div className="mb-6">
                  <label className="block text-lg font-medium mb-3" style={{ color: '#0a171a' }}>
                    Select Test
                  </label>
                  <select
                    value={questionTestFilter}
                    onChange={(e) => {
                      setQuestionTestFilter(e.target.value);
                      setCurrentPage(0);
                    }}
                    className="w-full p-4 border-2 text-lg"
                    style={{
                      borderColor: '#0a171a',
                      backgroundColor: 'white',
                      color: '#0a171a'
                    }}
                  >
                    <option value="">Choose a test...</option>
                    {tests.map(test => (
                      <option key={test.id} value={test.id}>
                        {test.title}
                      </option>
                    ))}
                  </select>
                </div>

                {questions.length > 0 && (
                  <div className="mb-6 border-2" style={{ borderColor: '#0a171a', backgroundColor: '#f0f9ff' }}>
                    <button
                      onClick={() => setFiltersExpanded(!filtersExpanded)}
                      className="w-full p-4 flex items-center justify-between hover:opacity-80 transition-opacity"
                    >
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-lg" style={{ color: '#0a171a' }}>Filters</h4>
                        {(searchFilter || topicFilter || tagFilter || correctAnswerFilter !== 'all') && (
                          <span className="px-2 py-1 text-xs font-medium rounded-full" style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}>
                            Active
                          </span>
                        )}
                      </div>
                      {filtersExpanded ? (
                        <ChevronUp className="w-5 h-5" style={{ color: '#0a171a' }} />
                      ) : (
                        <ChevronDown className="w-5 h-5" style={{ color: '#0a171a' }} />
                      )}
                    </button>

                    {filtersExpanded && (
                      <div className="p-4 pt-0 space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>
                            Search Question Text
                          </label>
                          <input
                            type="text"
                            value={searchFilter}
                            onChange={(e) => {
                              setSearchFilter(e.target.value);
                              setCurrentPage(0);
                            }}
                            placeholder="Search in questions..."
                            className="w-full p-3 border-2"
                            style={{
                              borderColor: '#0a171a',
                              backgroundColor: 'white',
                              color: '#0a171a'
                            }}
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>
                            Filter by Topic
                          </label>
                          <select
                            value={topicFilter}
                            onChange={(e) => {
                              setTopicFilter(e.target.value);
                              setCurrentPage(0);
                            }}
                            className="w-full p-3 border-2"
                            style={{
                              borderColor: '#0a171a',
                              backgroundColor: 'white',
                              color: '#0a171a'
                            }}
                          >
                            <option value="">All Topics</option>
                            {uniqueTopics.map(topic => (
                              <option key={topic} value={topic}>
                                {topic}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>
                            Filter by Tag
                          </label>
                          <select
                            value={tagFilter}
                            onChange={(e) => {
                              setTagFilter(e.target.value);
                              setCurrentPage(0);
                            }}
                            className="w-full p-3 border-2"
                            style={{
                              borderColor: '#0a171a',
                              backgroundColor: 'white',
                              color: '#0a171a'
                            }}
                          >
                            <option value="">All Tags</option>
                            {uniqueTags.map(tag => (
                              <option key={tag} value={tag}>
                                {tag}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>
                            Filter by Correct Answer
                          </label>
                          <select
                            value={correctAnswerFilter}
                            onChange={(e) => {
                              setCorrectAnswerFilter(e.target.value as 'all' | 'missing' | 'has');
                              setCurrentPage(0);
                            }}
                            className="w-full p-3 border-2"
                            style={{
                              borderColor: '#0a171a',
                              backgroundColor: 'white',
                              color: '#0a171a'
                            }}
                          >
                            <option value="all">All Questions</option>
                            <option value="missing">Missing Correct Answer</option>
                            <option value="has">Has Correct Answer</option>
                          </select>
                        </div>

                        {(searchFilter || topicFilter || tagFilter || correctAnswerFilter !== 'all') && (
                          <button
                            onClick={() => {
                              setSearchFilter('');
                              setTopicFilter('');
                              setTagFilter('');
                              setCorrectAnswerFilter('all');
                              setCurrentPage(0);
                            }}
                            className="w-full py-2 text-sm font-medium transition-all duration-300 hover:scale-105"
                            style={{ backgroundColor: '#33555c', color: '#ffffff' }}
                          >
                            Clear All Filters
                          </button>
                        )}

                        <div className="text-sm" style={{ color: '#33555c' }}>
                          Showing {filteredQuestions.length} of {questions.length} questions
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {questions.length > 0 && (
                  <div className="mb-4 flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setViewMode('cards');
                        setCurrentPage(0);
                      }}
                      className="px-4 py-2 flex items-center gap-2 transition-all duration-300"
                      style={{
                        backgroundColor: viewMode === 'cards' ? '#00a8c2' : 'white',
                        color: viewMode === 'cards' ? 'white' : '#0a171a',
                        border: '2px solid #0a171a'
                      }}
                    >
                      <Grid className="w-4 h-4" />
                      Card View
                    </button>
                    <button
                      onClick={() => {
                        setViewMode('table');
                        setCurrentPage(0);
                      }}
                      className="px-4 py-2 flex items-center gap-2 transition-all duration-300"
                      style={{
                        backgroundColor: viewMode === 'table' ? '#00a8c2' : 'white',
                        color: viewMode === 'table' ? 'white' : '#0a171a',
                        border: '2px solid #0a171a'
                      }}
                    >
                      <Table className="w-4 h-4" />
                      Table View
                    </button>
                  </div>
                )}

                {loadingQuestions ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: '#0a171a' }}></div>
                    <p className="mt-4" style={{ color: '#0a171a' }}>Loading questions...</p>
                  </div>
                ) : questions.length > 0 ? (
                  <>
                    {viewMode === 'cards' ? (
                      <div className="space-y-4 mb-6">
                      {paginatedQuestions.map((question) => (
                        <div key={question.id} className="p-4 border-2" style={{ borderColor: '#0a171a', backgroundColor: 'white' }}>
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <p className="font-semibold text-lg mb-2" style={{ color: '#0a171a' }}>
                                {question.question_text}
                              </p>
                              <div className="flex gap-2 flex-wrap mb-2">
                                {question.module && (
                                  <span className="px-2 py-1 text-xs" style={{ backgroundColor: '#d5f6fb', color: '#0a171a' }}>
                                    {question.module}
                                  </span>
                                )}
                                {question.topic && (
                                  <span className="px-2 py-1 text-xs" style={{ backgroundColor: '#efffa5', color: '#0a171a' }}>
                                    {question.topic}
                                  </span>
                                )}
                                {question.difficulty && (
                                  <span className="px-2 py-1 text-xs" style={{
                                    backgroundColor: question.difficulty === 'easy' ? '#86efac' :
                                                     question.difficulty === 'hard' ? '#fca5a5' : '#fde68a',
                                    color: '#0a171a'
                                  }}>
                                    {question.difficulty}
                                  </span>
                                )}
                              </div>
                              {question.source_url && (
                                <div className="text-xs mt-1" style={{ color: '#33555c' }}>
                                  Source: <a href={question.source_url} target="_blank" rel="noopener noreferrer" className="underline hover:opacity-70" style={{ color: '#00a8c2' }}>
                                    {question.source_url}
                                  </a>
                                </div>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setEditingQuestion(question)}
                                className="p-2 hover:scale-110 transition-all duration-300"
                                style={{ color: '#00a8c2' }}
                              >
                                <Edit className="w-5 h-5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeletingQuestion(question.id);
                                }}
                                className="p-2 hover:scale-110 transition-all duration-300"
                                style={{ color: '#dc2626' }}
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </div>
                          <div className="space-y-1">
                            {question.answers && question.answers.length > 0 ? (
                              question.answers.map((answer) => (
                                <div
                                  key={answer.id}
                                  className="p-2 text-sm flex items-center gap-2"
                                  style={{
                                    backgroundColor: answer.is_correct ? '#dcfce7' : '#f3f4f6',
                                    color: '#0a171a'
                                  }}
                                >
                                  {answer.is_correct && <span className="font-bold">✓</span>}
                                  {answer.answer_text}
                                </div>
                              ))
                            ) : (
                              <div className="p-2 text-sm italic" style={{ color: '#dc2626' }}>
                                No answers found for this question
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    ) : (
                      <div ref={tableContainerRef} className="mb-6 overflow-auto" style={{ maxHeight: 'calc(90vh - 400px)' }}>
                        <table className="w-full border-2" style={{ borderColor: '#0a171a', fontSize: '0.75rem' }}>
                          <thead style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}>
                            <tr>
                              <th className="p-3 text-left font-semibold border cursor-pointer hover:bg-opacity-80" style={{ borderColor: '#0a171a', width: '25%' }} onClick={() => handleSort('question_text')}>
                                <div className="flex items-center gap-1">
                                  Question
                                  {sortColumn === 'question_text' ? (
                                    sortDirection === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />
                                  ) : <ArrowUpDown className="w-4 h-4 opacity-50" />}
                                </div>
                              </th>
                              <th className="p-3 text-left font-semibold border cursor-pointer hover:bg-opacity-80" style={{ borderColor: '#0a171a', width: '8%' }} onClick={() => handleSort('module')}>
                                <div className="flex items-center gap-1">
                                  Module
                                  {sortColumn === 'module' ? (
                                    sortDirection === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />
                                  ) : <ArrowUpDown className="w-4 h-4 opacity-50" />}
                                </div>
                              </th>
                              <th className="p-3 text-left font-semibold border cursor-pointer hover:bg-opacity-80" style={{ borderColor: '#0a171a', width: '8%' }} onClick={() => handleSort('topic')}>
                                <div className="flex items-center gap-1">
                                  Topic
                                  {sortColumn === 'topic' ? (
                                    sortDirection === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />
                                  ) : <ArrowUpDown className="w-4 h-4 opacity-50" />}
                                </div>
                              </th>
                              <th className="p-3 text-left font-semibold border cursor-pointer hover:bg-opacity-80" style={{ borderColor: '#0a171a', width: '7%' }} onClick={() => handleSort('difficulty')}>
                                <div className="flex items-center gap-1">
                                  Difficulty
                                  {sortColumn === 'difficulty' ? (
                                    sortDirection === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />
                                  ) : <ArrowUpDown className="w-4 h-4 opacity-50" />}
                                </div>
                              </th>
                              <th className="p-3 text-left font-semibold border cursor-pointer hover:bg-opacity-80" style={{ borderColor: '#0a171a', width: '12%' }} onClick={() => handleSort('correct_answer')}>
                                <div className="flex items-center gap-1">
                                  Correct Answer
                                  {sortColumn === 'correct_answer' ? (
                                    sortDirection === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />
                                  ) : <ArrowUpDown className="w-4 h-4 opacity-50" />}
                                </div>
                              </th>
                              <th className="p-3 text-left font-semibold border" style={{ borderColor: '#0a171a', width: '15%' }}>Incorrect Answers</th>
                              <th className="p-3 text-left font-semibold border cursor-pointer hover:bg-opacity-80" style={{ borderColor: '#0a171a', width: '12%' }} onClick={() => handleSort('source_url')}>
                                <div className="flex items-center gap-1">
                                  Source
                                  {sortColumn === 'source_url' ? (
                                    sortDirection === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />
                                  ) : <ArrowUpDown className="w-4 h-4 opacity-50" />}
                                </div>
                              </th>
                              <th className="p-3 text-left font-semibold border" style={{ borderColor: '#0a171a', width: '8%' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedQuestions.map((question) => {
                              const correctAnswer = question.answers?.find(a => a.is_correct);
                              return (
                                <tr key={question.id} style={{ backgroundColor: 'white' }}>
                                  <td className="p-2 border" style={{ borderColor: '#0a171a' }}>
                                    {editingCellId === `${question.id}-question` ? (
                                      <textarea
                                        value={question.question_text}
                                        onChange={(e) => {
                                          const updated = questions.map(q =>
                                            q.id === question.id ? { ...q, question_text: e.target.value } : q
                                          );
                                          setQuestions(updated);
                                        }}
                                        className="w-full p-2 border"
                                        rows={3}
                                        style={{ borderColor: '#0a171a', fontSize: '0.75rem' }}
                                      />
                                    ) : (
                                      <div
                                        onClick={() => setEditingCellId(`${question.id}-question`)}
                                        className="cursor-pointer hover:bg-gray-50 p-1 rounded"
                                      >
                                        {question.question_text}
                                      </div>
                                    )}
                                  </td>
                                  <td className="p-2 border" style={{ borderColor: '#0a171a' }}>
                                    {editingCellId === `${question.id}-module` ? (
                                      <input
                                        type="text"
                                        value={question.module || ''}
                                        onChange={(e) => {
                                          const updated = questions.map(q =>
                                            q.id === question.id ? { ...q, module: e.target.value } : q
                                          );
                                          setQuestions(updated);
                                        }}
                                        className="w-full p-1 border"
                                        style={{ borderColor: '#0a171a', fontSize: '0.75rem' }}
                                      />
                                    ) : (
                                      <div
                                        onClick={() => setEditingCellId(`${question.id}-module`)}
                                        className="cursor-pointer hover:bg-gray-50 p-1 rounded"
                                      >
                                        {question.module || '-'}
                                      </div>
                                    )}
                                  </td>
                                  <td className="p-2 border" style={{ borderColor: '#0a171a' }}>
                                    {editingCellId === `${question.id}-topic` ? (
                                      <input
                                        type="text"
                                        value={question.topic || ''}
                                        onChange={(e) => {
                                          const updated = questions.map(q =>
                                            q.id === question.id ? { ...q, topic: e.target.value } : q
                                          );
                                          setQuestions(updated);
                                        }}
                                        className="w-full p-1 border"
                                        style={{ borderColor: '#0a171a', fontSize: '0.75rem' }}
                                      />
                                    ) : (
                                      <div
                                        onClick={() => setEditingCellId(`${question.id}-topic`)}
                                        className="cursor-pointer hover:bg-gray-50 p-1 rounded"
                                      >
                                        {question.topic || '-'}
                                      </div>
                                    )}
                                  </td>
                                  <td className="p-2 border" style={{ borderColor: '#0a171a' }}>
                                    {editingCellId === `${question.id}-difficulty` ? (
                                      <select
                                        value={question.difficulty || 'medium'}
                                        onChange={(e) => {
                                          const updated = questions.map(q =>
                                            q.id === question.id ? { ...q, difficulty: e.target.value } : q
                                          );
                                          setQuestions(updated);
                                        }}
                                        className="w-full p-1 border"
                                        style={{ borderColor: '#0a171a', fontSize: '0.75rem' }}
                                      >
                                        <option value="easy">Easy</option>
                                        <option value="medium">Medium</option>
                                        <option value="hard">Hard</option>
                                      </select>
                                    ) : (
                                      <div
                                        onClick={() => setEditingCellId(`${question.id}-difficulty`)}
                                        className="cursor-pointer hover:bg-gray-50 p-1 rounded"
                                      >
                                        <span className="px-2 py-1" style={{
                                          backgroundColor: question.difficulty === 'easy' ? '#86efac' :
                                                           question.difficulty === 'hard' ? '#fca5a5' : '#fde68a',
                                          color: '#0a171a'
                                        }}>
                                          {question.difficulty || 'medium'}
                                        </span>
                                      </div>
                                    )}
                                  </td>
                                  <td className="p-2 border" style={{ borderColor: '#0a171a' }}>
                                    {correctAnswer ? (
                                      <div className="flex items-center gap-1">
                                        <span className="font-bold text-green-600">✓</span>
                                        {correctAnswer.answer_text}
                                      </div>
                                    ) : (
                                      <span className="text-red-600 italic">No correct answer</span>
                                    )}
                                  </td>
                                  <td className="p-2 border" style={{ borderColor: '#0a171a' }}>
                                    <div className="space-y-1">
                                      {question.answers?.filter(a => !a.is_correct).map((answer, idx) => (
                                        <div key={answer.id} className="flex items-center gap-1">
                                          <span className="text-red-600">✗</span>
                                          {answer.answer_text}
                                        </div>
                                      ))}
                                      {(!question.answers || question.answers.filter(a => !a.is_correct).length === 0) && (
                                        <span className="text-gray-400 italic">No incorrect answers</span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="p-2 border" style={{ borderColor: '#0a171a' }}>
                                    {editingCellId === `${question.id}-source` ? (
                                      <input
                                        type="text"
                                        value={question.source_url || ''}
                                        onChange={(e) => {
                                          const updated = questions.map(q =>
                                            q.id === question.id ? { ...q, source_url: e.target.value } : q
                                          );
                                          setQuestions(updated);
                                        }}
                                        className="w-full p-1 border"
                                        style={{ borderColor: '#0a171a', fontSize: '0.75rem' }}
                                        placeholder="https://..."
                                      />
                                    ) : (
                                      <div
                                        onClick={() => setEditingCellId(`${question.id}-source`)}
                                        className="cursor-pointer hover:bg-gray-50 p-1 rounded"
                                      >
                                        {question.source_url ? (
                                          <a
                                            href={question.source_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="underline hover:opacity-70"
                                            style={{ color: '#00a8c2' }}
                                            onClick={(e) => e.stopPropagation()}
                                          >
                                            {question.source_url.length > 30 ? `${question.source_url.substring(0, 30)}...` : question.source_url}
                                          </a>
                                        ) : (
                                          <span className="text-gray-400 italic">No source</span>
                                        )}
                                      </div>
                                    )}
                                  </td>
                                  <td className="p-2 border" style={{ borderColor: '#0a171a' }}>
                                    <div className="flex gap-1">
                                      {editingCellId?.startsWith(question.id) && (
                                        <button
                                          onClick={async () => {
                                            try {
                                              await adminService.updateQuestion(question.id, question);
                                              setEditingCellId(null);
                                              await loadQuestions();
                                            } catch (error) {
                                              alert('Failed to save changes: ' + (error instanceof Error ? error.message : 'Unknown error'));
                                            }
                                          }}
                                          className="p-1 hover:scale-110 transition-all"
                                          style={{ color: '#00a8c2' }}
                                          title="Save"
                                        >
                                          <Save className="w-4 h-4" />
                                        </button>
                                      )}
                                      <button
                                        onClick={() => setEditingQuestion(question)}
                                        className="p-1 hover:scale-110 transition-all"
                                        style={{ color: '#00a8c2' }}
                                        title="Edit Full"
                                      >
                                        <Edit className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => setDeletingQuestion(question.id)}
                                        className="p-1 hover:scale-110 transition-all"
                                        style={{ color: '#dc2626' }}
                                        title="Delete"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {totalPages > 1 && (
                      <div className="flex justify-between items-center">
                        <button
                          onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                          disabled={currentPage === 0}
                          className="flex items-center gap-2 px-4 py-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
                          style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                        >
                          <ChevronLeft className="w-5 h-5" />
                          Previous
                        </button>
                        <span style={{ color: '#0a171a' }}>
                          Page {currentPage + 1} of {totalPages}
                        </span>
                        <button
                          onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                          disabled={currentPage === totalPages - 1}
                          className="flex items-center gap-2 px-4 py-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
                          style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                        >
                          Next
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </>
                ) : questionTestFilter ? (
                  <p className="text-center py-8" style={{ color: '#33555c' }}>
                    No questions found for this test.
                  </p>
                ) : null}
              </div>
            )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setDeletingQuestion(null)} />
          <div className="relative w-full p-8" style={{ backgroundColor: '#efffa5', maxWidth: '70vw' }}>
            <h3 className="text-2xl font-bold mb-4" style={{ color: '#0a171a' }}>
              Delete Question
            </h3>
            <p className="mb-6" style={{ color: '#33555c' }}>
              Are you sure you want to delete this question? This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setDeletingQuestion(null)}
                className="flex-1 py-3 text-lg font-semibold transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: '#33555c', color: '#ffffff' }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteQuestion(deletingQuestion)}
                className="flex-1 py-3 text-lg font-semibold transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: '#dc2626', color: '#ffffff' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Test Result Confirmation Modal */}
      {deletingResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setDeletingResult(null)} />
          <div className="relative w-full p-8" style={{ backgroundColor: '#efffa5', maxWidth: '70vw' }}>
            <h3 className="text-2xl font-bold mb-4" style={{ color: '#0a171a' }}>
              Delete Test Result
            </h3>
            <p className="mb-6" style={{ color: '#33555c' }}>
              Are you sure you want to delete this test result? This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setDeletingResult(null)}
                className="flex-1 py-3 text-lg font-semibold transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: '#33555c', color: '#ffffff' }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteResult(deletingResult)}
                className="flex-1 py-3 text-lg font-semibold transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: '#dc2626', color: '#ffffff' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Question Modal */}
      {editingQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setEditingQuestion(null)} />
          <div className="relative w-full max-h-[90vh] overflow-y-auto p-8" style={{ backgroundColor: '#efffa5', maxWidth: '90vw' }}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold" style={{ color: '#0a171a' }}>Edit Question</h3>
              <button onClick={() => setEditingQuestion(null)}>
                <X className="w-6 h-6" style={{ color: '#0a171a' }} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>Question Text</label>
                <textarea
                  value={editingQuestion.question_text}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, question_text: e.target.value })}
                  className="w-full p-3 border-2 text-sm"
                  rows={3}
                  style={{ borderColor: '#0a171a', backgroundColor: 'white', color: '#0a171a' }}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>Module</label>
                  <input
                    type="text"
                    value={editingQuestion.module || ''}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, module: e.target.value })}
                    className="w-full p-3 border-2 text-sm"
                    style={{ borderColor: '#0a171a', backgroundColor: 'white', color: '#0a171a' }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>Topic</label>
                  <input
                    type="text"
                    value={editingQuestion.topic || ''}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, topic: e.target.value })}
                    className="w-full p-3 border-2 text-sm"
                    style={{ borderColor: '#0a171a', backgroundColor: 'white', color: '#0a171a' }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>Difficulty</label>
                  <select
                    value={editingQuestion.difficulty || 'medium'}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, difficulty: e.target.value })}
                    className="w-full p-3 border-2 text-sm"
                    style={{ borderColor: '#0a171a', backgroundColor: 'white', color: '#0a171a' }}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>Source URL</label>
                <input
                  type="text"
                  value={editingQuestion.source_url || ''}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, source_url: e.target.value })}
                  placeholder="https://example.com/reference"
                  className="w-full p-3 border-2 text-sm"
                  style={{ borderColor: '#0a171a', backgroundColor: 'white', color: '#0a171a' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#0a171a' }}>Answers</label>
                <div className="space-y-3">
                  {editingQuestion.answers.map((answer, idx) => (
                    <div key={answer.id} className="flex gap-2 items-center">
                      <input
                        type="radio"
                        checked={answer.is_correct}
                        onChange={() => {
                          const updatedAnswers = editingQuestion.answers.map((a, i) => ({
                            ...a,
                            is_correct: i === idx
                          }));
                          setEditingQuestion({ ...editingQuestion, answers: updatedAnswers });
                        }}
                        className="w-5 h-5"
                      />
                      <input
                        type="text"
                        value={answer.answer_text}
                        onChange={(e) => {
                          const updatedAnswers = [...editingQuestion.answers];
                          updatedAnswers[idx] = { ...answer, answer_text: e.target.value };
                          setEditingQuestion({ ...editingQuestion, answers: updatedAnswers });
                        }}
                        className="flex-1 p-3 border-2 text-sm"
                        style={{ borderColor: '#0a171a', backgroundColor: 'white', color: '#0a171a' }}
                      />
                    </div>
                  ))}
                </div>
                <p className="text-xs mt-2" style={{ color: '#33555c' }}>Select the radio button for the correct answer</p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleSaveEdit}
                  className="flex-1 py-3 font-semibold hover:scale-105 transition-all duration-300"
                  style={{ backgroundColor: '#00a8c2', color: '#ffffff' }}
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setEditingQuestion(null)}
                  className="flex-1 py-3 font-semibold hover:scale-105 transition-all duration-300"
                  style={{ backgroundColor: '#0a171a', color: '#ffffff' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;