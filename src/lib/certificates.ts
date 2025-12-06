import { supabase } from './supabase';
import type { TestResult, Lead } from '../types';

export const certificateService = {
  // Generate certificate for test result
  async generateCertificate(testResultId: string) {
    const { data: result, error: resultError } = await supabase
      .from('test_results')
      .select(`
        *,
        leads(*),
        tests(*)
      `)
      .eq('id', testResultId)
      .single();

    if (resultError) throw resultError;

    // Check if certificate already exists
    const { data: existingCert } = await supabase
      .from('certificates')
      .select('*')
      .eq('test_result_id', testResultId)
      .maybeSingle();

    if (existingCert) {
      return existingCert;
    }

    // Create new certificate
    const { data: certificate, error: certError } = await supabase
      .rpc('create_certificate', {
        p_lead_id: result.lead_id,
        p_test_result_id: testResultId
      });

    if (certError) throw certError;

    // Get the created certificate
    const { data: newCert, error: fetchError } = await supabase
      .from('certificates')
      .select('*')
      .eq('id', certificate)
      .single();

    if (fetchError) throw fetchError;
    return newCert;
  },

  // Get user certificates
  async getUserCertificates() {
    const { data, error } = await supabase
      .from('certificates')
      .select(`
        *,
        test_results(
          score,
          total_questions,
          completed_at,
          tests(title)
        ),
        leads(name, company)
      `)
      .order('issued_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Generate certificate PDF data
  generateCertificateData(certificate: any, testResult: any, lead: any) {
    const percentage = Math.round((testResult.score / testResult.total_questions) * 100);
    const completionDate = new Date(testResult.completed_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    return {
      certificateNumber: certificate.certificate_number,
      recipientName: lead.name,
      company: lead.company,
      testTitle: testResult.tests?.title || 'Knowledge Test',
      score: percentage,
      completionDate,
      issueDate: new Date(certificate.issued_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    };
  },

  // Verify certificate by certificate number (public - no authentication required)
  async verifyCertificate(certificateNumber: string) {
    const { data, error } = await supabase
      .from('certificates')
      .select(`
        *,
        test_results(
          score,
          total_questions,
          completed_at,
          tests(title, description)
        ),
        leads(name, company)
      `)
      .eq('certificate_number', certificateNumber.trim().toUpperCase())
      .maybeSingle();

    if (error) throw error;
    return data;
  }
};