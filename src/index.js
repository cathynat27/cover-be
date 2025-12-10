'use strict';

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    // Seed claims data
    await seedClaims(strapi);
  },
};

async function seedClaims(strapi) {
  const count = await strapi.entityService.count('api::claims.claim');
  
  // Only seed if there are no claims in the database
  if (count > 0) {
    strapi.log.info('Claims data already exists, skipping seed');
    return;
  }

  strapi.log.info('Seeding claims data...');

  const dummyClaims = [
    {
      claim_number: 'CLM-2024-001',
      policy_id: 'POL-12345',
      member_id: 'MEM-67890',
      customer_id: 'CUST-001',
      provider_id: 'PROV-001',
      submitted_by: 'customer',
      claim_type: 'inpatient',
      incident_date: '2024-11-15',
      incident_description: 'Emergency surgery for appendicitis',
      service_date_start: '2024-11-15',
      service_date_end: '2024-11-18',
      currency: 'UGX',
      claim_status: 'approved',
      priority_level: 'high',
      total_claimed_amount: 5000000,
      eligible_amount: 4500000,
      co_payment_amount: 250000,
      deductible_amount: 100000,
      amount_approved: 4150000,
      amount_paid: 4150000,
      payment_date: '2024-11-25',
      diagnosis_codes: ['K35.8', 'K35.80'],
      procedure_codes: ['CPT-44950', 'CPT-44970'],
      doctor_notes: 'Patient underwent emergency appendectomy. Recovery normal.',
      treatment_type: 'surgical',
      documents: [
        {
          claim_id: 1,
          document_type: 'invoice',
          file_path: '/uploads/claims/CLM-2024-001-invoice.pdf',
          uploaded_at: '2024-11-19T10:30:00Z'
        },
        {
          claim_id: 1,
          document_type: 'medical report',
          file_path: '/uploads/claims/CLM-2024-001-report.pdf',
          uploaded_at: '2024-11-19T10:32:00Z'
        }
      ],
      benefit_limit_before: 10000000,
      benefit_limit_after: 5850000,
      remaining_limit: 5850000,
      is_pre_authorized: true,
      pre_authorization_code: 'AUTH-2024-1115-001',
      reviewed_by: 'reviewer@yocover.com',
      reviewed_at: '2024-11-20T09:00:00Z',
      approved_by: 'approver@yocover.com',
      approved_at: '2024-11-22T14:30:00Z',
      rejected_by: null,
      rejection_reason: null
    },
    {
      claim_number: 'CLM-2024-002',
      policy_id: 'POL-12346',
      member_id: 'MEM-67891',
      customer_id: 'CUST-002',
      provider_id: 'PROV-002',
      submitted_by: 'provider',
      claim_type: 'outpatient',
      incident_date: '2024-11-20',
      incident_description: 'Routine dental checkup and cleaning',
      service_date_start: '2024-11-20',
      service_date_end: '2024-11-20',
      currency: 'KES',
      claim_status: 'paid',
      priority_level: 'normal',
      total_claimed_amount: 15000,
      eligible_amount: 12000,
      co_payment_amount: 2000,
      deductible_amount: 0,
      amount_approved: 10000,
      amount_paid: 10000,
      payment_date: '2024-11-28',
      diagnosis_codes: ['Z01.20'],
      procedure_codes: ['CPT-D0120', 'CPT-D1110'],
      doctor_notes: 'Routine cleaning performed. No cavities found.',
      treatment_type: 'preventive',
      documents: [
        {
          claim_id: 2,
          document_type: 'receipt',
          file_path: '/uploads/claims/CLM-2024-002-receipt.pdf',
          uploaded_at: '2024-11-20T15:00:00Z'
        }
      ],
      benefit_limit_before: 50000,
      benefit_limit_after: 40000,
      remaining_limit: 40000,
      is_pre_authorized: false,
      pre_authorization_code: null,
      reviewed_by: 'reviewer@yocover.com',
      reviewed_at: '2024-11-21T10:00:00Z',
      approved_by: 'approver@yocover.com',
      approved_at: '2024-11-23T11:00:00Z',
      rejected_by: null,
      rejection_reason: null
    },
    {
      claim_number: 'CLM-2024-003',
      policy_id: 'POL-12347',
      member_id: 'MEM-67892',
      customer_id: 'CUST-003',
      provider_id: 'PROV-003',
      submitted_by: 'agent',
      claim_type: 'maternity',
      incident_date: '2024-11-25',
      incident_description: 'Normal delivery',
      service_date_start: '2024-11-25',
      service_date_end: '2024-11-27',
      currency: 'USD',
      claim_status: 'pending review',
      priority_level: 'high',
      total_claimed_amount: 2500,
      eligible_amount: 2200,
      co_payment_amount: 150,
      deductible_amount: 50,
      amount_approved: null,
      amount_paid: null,
      payment_date: null,
      diagnosis_codes: ['O80', 'Z37.0'],
      procedure_codes: ['CPT-59400', 'CPT-59410'],
      doctor_notes: 'Normal vaginal delivery. Mother and baby in good health.',
      treatment_type: 'maternity',
      documents: [
        {
          claim_id: 3,
          document_type: 'claim form',
          file_path: '/uploads/claims/CLM-2024-003-form.pdf',
          uploaded_at: '2024-11-28T09:00:00Z'
        },
        {
          claim_id: 3,
          document_type: 'medical report',
          file_path: '/uploads/claims/CLM-2024-003-report.pdf',
          uploaded_at: '2024-11-28T09:05:00Z'
        }
      ],
      benefit_limit_before: 5000,
      benefit_limit_after: 5000,
      remaining_limit: 5000,
      is_pre_authorized: true,
      pre_authorization_code: 'AUTH-2024-1125-003',
      reviewed_by: null,
      reviewed_at: null,
      approved_by: null,
      approved_at: null,
      rejected_by: null,
      rejection_reason: null
    },
    {
      claim_number: 'CLM-2024-004',
      policy_id: 'POL-12348',
      member_id: 'MEM-67893',
      customer_id: 'CUST-004',
      provider_id: 'PROV-004',
      submitted_by: 'customer',
      claim_type: 'accident',
      incident_date: '2024-11-30',
      incident_description: 'Fracture of left arm due to motorcycle accident',
      service_date_start: '2024-11-30',
      service_date_end: '2024-12-01',
      currency: 'UGX',
      claim_status: 'rejected',
      priority_level: 'high',
      total_claimed_amount: 3500000,
      eligible_amount: 0,
      co_payment_amount: 0,
      deductible_amount: 0,
      amount_approved: 0,
      amount_paid: 0,
      payment_date: null,
      diagnosis_codes: ['S42.301A'],
      procedure_codes: ['CPT-25500', 'CPT-73060'],
      doctor_notes: 'Closed reduction of humerus fracture. Cast applied.',
      treatment_type: 'emergency',
      documents: [
        {
          claim_id: 4,
          document_type: 'invoice',
          file_path: '/uploads/claims/CLM-2024-004-invoice.pdf',
          uploaded_at: '2024-12-02T10:00:00Z'
        }
      ],
      benefit_limit_before: 8000000,
      benefit_limit_after: 8000000,
      remaining_limit: 8000000,
      is_pre_authorized: false,
      pre_authorization_code: null,
      reviewed_by: 'reviewer@yocover.com',
      reviewed_at: '2024-12-03T14:00:00Z',
      approved_by: null,
      approved_at: null,
      rejected_by: 'claims-manager@yocover.com',
      rejection_reason: 'Pre-existing condition not covered under current policy'
    },
    {
      claim_number: 'CLM-2024-005',
      policy_id: 'POL-12349',
      member_id: 'MEM-67894',
      customer_id: 'CUST-005',
      provider_id: 'PROV-005',
      submitted_by: 'provider',
      claim_type: 'vision',
      incident_date: '2024-12-05',
      incident_description: 'Annual eye examination and prescription glasses',
      service_date_start: '2024-12-05',
      service_date_end: '2024-12-05',
      currency: 'KES',
      claim_status: 'on-hold',
      priority_level: 'low',
      total_claimed_amount: 25000,
      eligible_amount: 20000,
      co_payment_amount: 3000,
      deductible_amount: 0,
      amount_approved: null,
      amount_paid: null,
      payment_date: null,
      diagnosis_codes: ['H52.4'],
      procedure_codes: ['CPT-92014', 'CPT-92015'],
      doctor_notes: 'Visual acuity test completed. Prescription updated.',
      treatment_type: 'routine',
      documents: [
        {
          claim_id: 5,
          document_type: 'prescription',
          file_path: '/uploads/claims/CLM-2024-005-prescription.pdf',
          uploaded_at: '2024-12-05T16:00:00Z'
        }
      ],
      benefit_limit_before: 30000,
      benefit_limit_after: 30000,
      remaining_limit: 30000,
      is_pre_authorized: false,
      pre_authorization_code: null,
      reviewed_by: 'reviewer@yocover.com',
      reviewed_at: '2024-12-06T09:00:00Z',
      approved_by: null,
      approved_at: null,
      rejected_by: null,
      rejection_reason: 'Pending additional documentation from provider'
    }
  ];

  try {
    for (const claimData of dummyClaims) {
      await strapi.entityService.create('api::claims.claim', {
        data: claimData
      });
    }
    strapi.log.info(`Successfully seeded ${dummyClaims.length} claims`);
  } catch (error) {
    strapi.log.error('Error seeding claims data:', error);
  }
}
