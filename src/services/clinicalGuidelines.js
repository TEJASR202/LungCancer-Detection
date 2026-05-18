// Clinical guidelines and stage details based on TNM staging for Non-Small Cell Lung Cancer (NSCLC)
export const STAGE_GUIDELINE = {
  Normal: {
    stage: 'No Tumor',
    class: 'Normal / Healthy Lungs',
    risk: 'Low Risk',
    guidance: 'No evidence of pulmonary nodules or malignant lesions. Standard periodic health check-ups recommended. Maintain active lifestyle and avoid tobacco exposure.',
    actions: [
      'Routine annual health checkups',
      'Standard wellness guidance',
      'No immediate radiological follow-up required'
    ]
  },
  Benign: {
    stage: 'Benign Nodule',
    class: 'Benign / Non-Malignant Nodule',
    risk: 'Low-to-Moderate Risk',
    guidance: 'Small, well-circumscribed, calcified or slow-growing pulmonary nodule detected. Typically non-cancerous, but requires monitoring to verify stability.',
    actions: [
      'Radiological surveillance CT scan in 6–12 months',
      'Comparison with historical chest films',
      'Referral to pulmonologist if symptoms develop'
    ]
  },
  Malignant_Stage1: {
    stage: 'Stage I (Early-stage)',
    class: 'Malignant (Non-Small Cell Lung Cancer)',
    risk: 'High Risk (Early Stage)',
    guidance: 'Pulmonary nodule is suspicious for early-stage malignancy (typically < 3cm, confined to lung parenchyma without lymph node involvement). High rate of cure with timely surgical resection.',
    actions: [
      'Urgent consult with Thoracic Oncologist',
      'PET-CT scan for systemic staging evaluation',
      'Evaluation for surgical resection (lobectomy/segmentectomy) or stereotactic body radiotherapy (SBRT)',
      'Tissue biopsy confirmation'
    ]
  },
  Malignant_Stage2: {
    stage: 'Stage II (Localized)',
    class: 'Malignant (Non-Small Cell Lung Cancer)',
    risk: 'High Risk (Localized Staged)',
    guidance: 'Pulmonary nodule suspicious for malignancy, measuring > 3cm or with local hilar lymph node involvement. Prompt medical evaluation is critical to prevent regional progression.',
    actions: [
      'Urgent referral to multidisciplinary tumor board',
      'PET-CT and endobronchial ultrasound (EBUS) for nodal staging',
      'Surgical consultation for potential resection followed by adjuvant chemotherapy',
      'Brain MRI to rule out silent metastasis'
    ]
  },
  Malignant_Stage3: {
    stage: 'Stage III (Locally Advanced)',
    class: 'Malignant (Non-Small Cell Lung Cancer)',
    risk: 'Critical / High Risk',
    guidance: 'Suspicious mass with extensive mediastinal lymph node involvement or invasion of local mediastinal structures. Requires aggressive combined-modality therapy.',
    actions: [
      'Immediate referral to Medical and Radiation Oncologists',
      'Core needle biopsy or EBUS-guided biopsy for histopathological confirmation',
      'PD-L1 expression level and molecular genotyping (EGFR, ALK, ROS1)',
      'Concurrent chemoradiotherapy followed by immunotherapy'
    ]
  }
};
