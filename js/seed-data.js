/* =====================================================================
   St. Jude Cloud Medical Center — Single-Hospital Seed Dataset
   1 Primary Hospital · 6 In-House Doctors · 1 Admin · 15 Patients
   Every patient contains BOTH In-House records AND Imported external
   hospital histories (tagged with sourceHospital + importDate).
   ===================================================================== */
(function () {
  window.MedCloud = window.MedCloud || {};

  const HOSPITAL_NAME = 'St. Jude Cloud Medical Center';

  function buildSeedData() {
    const hospital = {
      name: HOSPITAL_NAME,
      city: 'Bengaluru',
      address: '140 Residency Road, Bengaluru 560025',
      phone: '+91 80 4800 1080',
      email: 'care@stjudecloud.org',
      beds: 480,
      departments: ['Cardiology', 'Neurology', 'Orthopedics', 'General Medicine', 'Pulmonology', 'General Surgery']
    };

    const admin = {
      id: 'ADM-001',
      password: 'Admin@001',
      name: 'Dr. Kavita Kulkarni',
      role: 'Admin',
      title: 'Chief Health IT Officer',
      email: 'admin@stjudecloud.org'
    };

    const doctors = [
      { id: 'DOC-101', password: 'Doc@101', name: 'Dr. Rahul Menon', specialty: 'Interventional Cardiology', department: 'Cardiology', status: 'Active', phone: '+91 98451 20101', email: 'rahul.menon@stjudecloud.org' },
      { id: 'DOC-102', password: 'Doc@102', name: 'Dr. Meenakshi Iyer', specialty: 'Clinical Neurology', department: 'Neurology', status: 'Active', phone: '+91 98451 20102', email: 'meenakshi.iyer@stjudecloud.org' },
      { id: 'DOC-103', password: 'Doc@103', name: 'Dr. Sanjay Deshmukh', specialty: 'Joint & Spine Surgery', department: 'Orthopedics', status: 'Active', phone: '+91 98451 20103', email: 'sanjay.deshmukh@stjudecloud.org' },
      { id: 'DOC-104', password: 'Doc@104', name: 'Dr. Aditi Shah', specialty: 'Internal Medicine', department: 'General Medicine', status: 'Active', phone: '+91 98451 20104', email: 'aditi.shah@stjudecloud.org' },
      { id: 'DOC-105', password: 'Doc@105', name: 'Dr. Priya Sharma', specialty: 'Pulmonary Medicine', department: 'Pulmonology', status: 'Active', phone: '+91 98451 20105', email: 'priya.sharma@stjudecloud.org' },
      { id: 'DOC-106', password: 'Doc@106', name: 'Dr. Arvind Krishnan', specialty: 'Laparoscopic Surgery', department: 'General Surgery', status: 'Active', phone: '+91 98451 20106', email: 'arvind.krishnan@stjudecloud.org' }
    ];

    const ih = (date) => ({ source: 'In-House', sourceHospital: HOSPITAL_NAME, importDate: null, date });
    const imp = (ext, importDate, date) => ({ source: 'Imported', sourceHospital: ext, importDate, date });

    const rawPatients = [
      {
        id: 'PAT-1001', name: 'Asha Rao', age: 34, dob: '1992-04-12', gender: 'Female', bloodGroup: 'O+', allergies: 'Penicillin',
        address: '42 Indiranagar 2nd Stage, Bengaluru 560038', phone: '+91 98450 11001', email: 'asha.rao@example.org',
        emergency: 'Ramesh Rao (Spouse) · +91 98450 22001', registeredAt: '2025-11-12', status: 'Under Treatment', vitals: 'BP 118/76 · HR 74 · SpO2 98%',
        diseases: [
          { id: 'D1', name: 'Persistent Mild Asthma', cause: 'Dust-mite exposure & seasonal pollen', severity: 'Moderate', status: 'Under Treatment', ...ih('2026-03-10') },
          { id: 'D2', name: 'Childhood Bronchitis (History)', cause: 'Recurrent viral respiratory infection', severity: 'Mild', status: 'Resolved', ...imp('Manipal Hospital Bengaluru', '2025-11-14', '2021-08-19') }
        ],
        medications: [
          { id: 'M1', name: 'Budesonide-Formoterol Inhaler', dosage: '200/6 mcg', frequency: 'Twice daily', duration: 'Ongoing', doctor: 'Dr. Priya Sharma', status: 'Active', source: 'In-House', sourceHospital: HOSPITAL_NAME },
          { id: 'M2', name: 'Montelukast', dosage: '10 mg', frequency: 'Nightly', duration: '90 days', doctor: 'Dr. Vivek Bhat (External)', status: 'Completed', source: 'Imported', sourceHospital: 'Manipal Hospital Bengaluru', importDate: '2025-11-14' }
        ],
        doctorIds: ['DOC-105', 'DOC-104'],
        externalDoctors: [{ name: 'Dr. Vivek Bhat', specialty: 'Pulmonology', hospital: 'Manipal Hospital Bengaluru', contact: '+91 80 2502 4444' }],
        treatments: [
          { id: 'T1', type: 'Pulmonology OPD Follow-up', doctor: 'Dr. Priya Sharma', note: 'Peak flow 430 L/min; controller inhaler maintained.', ...ih('2026-10-18') },
          { id: 'T2', type: 'Prior Spirometry Review', doctor: 'Dr. Vivek Bhat', note: 'Imported baseline FEV1/FVC 0.78.', ...imp('Manipal Hospital Bengaluru', '2025-11-14', '2023-07-08') }
        ],
        scans: [
          { id: 'S1', type: 'IgE Allergy Panel', findings: 'Elevated total IgE (240 IU/mL); house dust mite positive.', ...ih('2026-10-15') },
          { id: 'S2', type: 'Chest X-Ray (PA)', findings: 'Clear lung fields, normal cardiothoracic ratio.', ...imp('Manipal Hospital Bengaluru', '2025-11-14', '2023-07-05') }
        ],
        operations: [],
        bills: [
          { id: 'INV-1001A', date: '2026-10-18', category: 'Consultation', description: 'Pulmonology OPD Review', amount: 850, status: 'Paid' },
          { id: 'INV-1001B', date: '2026-10-15', category: 'Labs', description: 'IgE Allergy Panel', amount: 2400, status: 'Pending' }
        ]
      },
      {
        id: 'PAT-1002', name: 'Rohan Mehta', age: 58, dob: '1968-09-21', gender: 'Male', bloodGroup: 'B+', allergies: 'Sulfa drugs',
        address: '19 Jayanagar 4th Block, Bengaluru 560011', phone: '+91 98450 11002', email: 'rohan.mehta@example.org',
        emergency: 'Sunita Mehta (Spouse) · +91 98450 22002', registeredAt: '2025-09-02', status: 'Under Treatment', vitals: 'BP 134/86 · HR 78 · SpO2 97%',
        diseases: [
          { id: 'D1', name: 'Type 2 Diabetes Mellitus', cause: 'Insulin resistance & sedentary lifestyle', severity: 'Moderate', status: 'Under Treatment', ...ih('2025-09-10') },
          { id: 'D2', name: 'Dyslipidemia (Prior)', cause: 'Metabolic syndrome', severity: 'Mild', status: 'Active', ...imp('Narayana Health City', '2025-09-03', '2022-04-14') }
        ],
        medications: [
          { id: 'M1', name: 'Metformin ER', dosage: '1000 mg', frequency: 'Once with dinner', duration: 'Ongoing', doctor: 'Dr. Aditi Shah', status: 'Active', source: 'In-House', sourceHospital: HOSPITAL_NAME },
          { id: 'M2', name: 'Atorvastatin', dosage: '20 mg', frequency: 'Nightly', duration: 'Ongoing', doctor: 'Dr. Kiran Shetty (External)', status: 'Active', source: 'Imported', sourceHospital: 'Narayana Health City', importDate: '2025-09-03' }
        ],
        doctorIds: ['DOC-104', 'DOC-101'],
        externalDoctors: [{ name: 'Dr. Kiran Shetty', specialty: 'Endocrinology', hospital: 'Narayana Health City', contact: '+91 80 6750 6800' }],
        treatments: [
          { id: 'T1', type: 'Glycemic Control Review', doctor: 'Dr. Aditi Shah', note: 'HbA1c improved to 7.1% from 7.8%.', ...ih('2026-11-02') },
          { id: 'T2', type: 'Baseline Lipid & Diet Consult', doctor: 'Dr. Kiran Shetty', note: 'Started low-glycemic meal plan and statin.', ...imp('Narayana Health City', '2025-09-03', '2022-04-14') }
        ],
        scans: [
          { id: 'S1', type: 'HbA1c & Lipid Panel', findings: 'HbA1c 7.1%, LDL 96 mg/dL, HDL 44 mg/dL.', ...ih('2026-11-01') },
          { id: 'S2', type: 'ECG (12-Lead)', findings: 'Normal sinus rhythm, rate 76 bpm.', ...imp('Narayana Health City', '2025-09-03', '2024-02-18') }
        ],
        operations: [],
        bills: [
          { id: 'INV-1002A', date: '2026-11-01', category: 'Labs', description: 'Comprehensive Diabetic Panel', amount: 1850, status: 'Paid' },
          { id: 'INV-1002B', date: '2026-11-02', category: 'Consultation', description: 'Internal Medicine Follow-up', amount: 800, status: 'Paid' }
        ]
      },
      {
        id: 'PAT-1003', name: 'Meera Nair', age: 46, dob: '1980-01-30', gender: 'Female', bloodGroup: 'A+', allergies: 'None known',
        address: '88 Lavelle Road, Bengaluru 560001', phone: '+91 98450 11003', email: 'meera.nair@example.org',
        emergency: 'Arvind Nair (Brother) · +91 98450 22003', registeredAt: '2026-01-14', status: 'Active', vitals: 'BP 126/82 · HR 72 · SpO2 99%',
        diseases: [
          { id: 'D1', name: 'Essential Hypertension', cause: 'Familial predisposition & dietary sodium', severity: 'Moderate', status: 'Under Treatment', ...imp('Fortis Hospital Bannerghatta', '2026-01-15', '2022-05-18') }
        ],
        medications: [
          { id: 'M1', name: 'Telmisartan', dosage: '40 mg', frequency: 'Once every morning', duration: 'Ongoing', doctor: 'Dr. Rahul Menon', status: 'Active', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-101'],
        externalDoctors: [{ name: 'Dr. Snehal Joshi', specialty: 'Cardiology', hospital: 'Fortis Hospital Bannerghatta', contact: '+91 80 6621 4444' }],
        treatments: [
          { id: 'T1', type: 'Cardiology BP Review', doctor: 'Dr. Rahul Menon', note: 'Home BP <130/85; kidney panel normal.', ...ih('2026-10-09') },
          { id: 'T2', type: 'Initial Hypertension Diagnosis', doctor: 'Dr. Snehal Joshi', note: 'Initiated ARB therapy.', ...imp('Fortis Hospital Bannerghatta', '2026-01-15', '2022-05-18') }
        ],
        scans: [
          { id: 'S1', type: '2D Echocardiogram', findings: 'LVEF 62%, normal chamber dimensions.', ...imp('Fortis Hospital Bannerghatta', '2026-01-15', '2025-05-20') }
        ],
        operations: [],
        bills: [
          { id: 'INV-1003A', date: '2026-10-09', category: 'Consultation', description: 'Cardiology Follow-up', amount: 1100, status: 'Paid' }
        ]
      },
      {
        id: 'PAT-1004', name: 'Vikram Kulkarni', age: 67, dob: '1959-03-14', gender: 'Male', bloodGroup: 'O-', allergies: 'Contrast dye (mild rash)',
        address: '104 Koramangala 3rd Block, Bengaluru 560034', phone: '+91 98450 11004', email: 'vikram.kulkarni@example.org',
        emergency: 'Neha Kulkarni (Daughter) · +91 98450 22004', registeredAt: '2026-02-01', status: 'Critical', vitals: 'BP 142/90 · HR 86 · SpO2 95%',
        diseases: [
          { id: 'D1', name: 'Coronary Artery Disease (LAD)', cause: 'Atherosclerosis & long-standing HTN', severity: 'Severe', status: 'Under Treatment', ...imp('Narayana Health City', '2026-02-02', '2025-11-28') }
        ],
        medications: [
          { id: 'M1', name: 'Aspirin + Clopidogrel', dosage: '75/75 mg', frequency: 'Once daily', duration: '12 months', doctor: 'Dr. Rahul Menon', status: 'Active', source: 'In-House', sourceHospital: HOSPITAL_NAME },
          { id: 'M2', name: 'Metoprolol Succinate', dosage: '50 mg', frequency: 'Once daily', duration: 'Ongoing', doctor: 'Dr. Rahul Menon', status: 'Active', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-101', 'DOC-104'],
        externalDoctors: [{ name: 'Dr. Anand Kumar', specialty: 'Interventional Cardiology', hospital: 'Narayana Health City', contact: '+91 80 6750 6800' }],
        treatments: [
          { id: 'T1', type: 'Post-PTCA Cardiology Review', doctor: 'Dr. Rahul Menon', note: 'Stent clinically patent; cardiac rehab ongoing.', ...ih('2026-11-11') },
          { id: 'T2', type: 'Emergency Angioplasty Admission', doctor: 'Dr. Anand Kumar', note: 'Drug-eluting stent placed in proximal LAD.', ...imp('Narayana Health City', '2026-02-02', '2025-12-01') }
        ],
        scans: [
          { id: 'S1', type: 'CT Brain (Plain)', findings: 'No acute infarct or hemorrhage.', ...ih('2026-08-14') },
          { id: 'S2', type: 'Coronary Angiogram', findings: '85% proximal LAD stenosis stented (TIMI-3 flow).', ...imp('Narayana Health City', '2026-02-02', '2025-12-01') }
        ],
        operations: [
          { id: 'O1', name: 'PCI with Drug-Eluting Stent (LAD)', surgeon: 'Dr. Anand Kumar', outcome: 'Successful revascularization.', ...imp('Narayana Health City', '2026-02-02', '2025-12-01') }
        ],
        bills: [
          { id: 'INV-1004A', date: '2026-11-11', category: 'Consultation', description: 'Post-PTCA Review', amount: 1500, status: 'Pending' },
          { id: 'INV-1004B', date: '2026-08-14', category: 'Scans', description: 'CT Brain (Plain)', amount: 4200, status: 'Paid' }
        ]
      },
      {
        id: 'PAT-1005', name: 'Ananya Hegde', age: 29, dob: '1997-07-08', gender: 'Female', bloodGroup: 'A+', allergies: 'Peanuts',
        address: '15 Malleswaram, Bengaluru 560003', phone: '+91 98450 11005', email: 'ananya.hegde@example.org',
        emergency: 'Deepak Hegde (Father) · +91 98450 22005', registeredAt: '2026-03-11', status: 'Under Treatment', vitals: 'BP 112/72 · HR 70 · SpO2 99%',
        diseases: [
          { id: 'D1', name: 'Chronic Migraine with Aura', cause: 'Trigeminal vascular sensitivity & sleep stress', severity: 'Moderate', status: 'Under Treatment', ...ih('2026-04-02') },
          { id: 'D2', name: 'Viral Sinusitis (Past)', cause: 'Upper respiratory infection', severity: 'Mild', status: 'Resolved', ...imp('Columbia Asia Yeshwanthpur', '2026-03-12', '2024-09-10') }
        ],
        medications: [
          { id: 'M1', name: 'Propranolol LA', dosage: '40 mg', frequency: 'Once daily', duration: 'Ongoing', doctor: 'Dr. Meenakshi Iyer', status: 'Active', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-102'],
        externalDoctors: [{ name: 'Dr. Asha Kamath', specialty: 'ENT', hospital: 'Columbia Asia Yeshwanthpur', contact: '+91 80 6165 6666' }],
        treatments: [
          { id: 'T1', type: 'Neurology Review', doctor: 'Dr. Meenakshi Iyer', note: 'Migraine frequency dropped from 8 to 2 days/month.', ...ih('2026-10-30') },
          { id: 'T2', type: 'Prior Sinusitis Treatment', doctor: 'Dr. Asha Kamath', note: 'Resolved cleanly with conservative care.', ...imp('Columbia Asia Yeshwanthpur', '2026-03-12', '2024-09-15') }
        ],
        scans: [
          { id: 'S1', type: 'MRI Brain (Plain)', findings: 'Normal brain parenchyma; no mass or lesion.', ...ih('2026-04-05') }
        ],
        operations: [],
        bills: [
          { id: 'INV-1005A', date: '2026-04-05', category: 'Scans', description: 'MRI Brain (1.5T)', amount: 7200, status: 'Paid' },
          { id: 'INV-1005B', date: '2026-10-30', category: 'Consultation', description: 'Neurology Follow-up', amount: 1200, status: 'Paid' }
        ]
      },
      {
        id: 'PAT-1006', name: 'Karthik Gowda', age: 41, dob: '1985-12-03', gender: 'Male', bloodGroup: 'B-', allergies: 'None known',
        address: '71 HSR Layout Sector 1, Bengaluru 560102', phone: '+91 98450 11006', email: 'karthik.gowda@example.org',
        emergency: 'Divya Gowda (Spouse) · +91 98450 22006', registeredAt: '2026-04-01', status: 'Under Treatment', vitals: 'BP 122/80 · HR 76 · SpO2 98%',
        diseases: [
          { id: 'D1', name: 'Right ACL Complete Tear', cause: 'Sports pivot injury', severity: 'Severe', status: 'Under Treatment', ...ih('2026-04-02') },
          { id: 'D2', name: 'Left Ankle Sprain (History)', cause: 'Athletic ligament strain', severity: 'Mild', status: 'Resolved', ...imp('Apollo Hospitals Jayanagar', '2026-04-01', '2022-11-11') }
        ],
        medications: [
          { id: 'M1', name: 'Calcium + Vitamin D3', dosage: '500 mg / 1000 IU', frequency: 'Once daily', duration: '90 days', doctor: 'Dr. Sanjay Deshmukh', status: 'Active', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-103'],
        externalDoctors: [{ name: 'Dr. Mohan Das', specialty: 'Orthopedics', hospital: 'Apollo Hospitals Jayanagar', contact: '+91 80 2630 4050' }],
        treatments: [
          { id: 'T1', type: 'Post-Op Rehab Review', doctor: 'Dr. Sanjay Deshmukh', note: 'ROM 0–130 deg; light jogging cleared.', ...ih('2026-10-22') },
          { id: 'T2', type: 'Prior Ankle Bracing', doctor: 'Dr. Mohan Das', note: 'Full ligament recovery.', ...imp('Apollo Hospitals Jayanagar', '2026-04-01', '2022-11-18') }
        ],
        scans: [
          { id: 'S1', type: 'MRI Right Knee', findings: 'Complete mid-substance ACL tear; menisci intact.', ...ih('2026-04-04') }
        ],
        operations: [
          { id: 'O1', name: 'Arthroscopic ACL Reconstruction', surgeon: 'Dr. Sanjay Deshmukh', outcome: 'Hamstring autograft stable; clean recovery.', ...ih('2026-04-20') }
        ],
        bills: [
          { id: 'INV-1006A', date: '2026-04-23', category: 'Surgery', description: 'ACL Reconstruction Package', amount: 88500, status: 'Paid' }
        ]
      },
      {
        id: 'PAT-1007', name: 'Sneha Patil', age: 31, dob: '1995-06-19', gender: 'Female', bloodGroup: 'A-', allergies: 'NSAIDs (gastric irritation)',
        address: '23 Whitefield, Bengaluru 560066', phone: '+91 98450 11007', email: 'sneha.patil@example.org',
        emergency: 'Vinay Patil (Father) · +91 98450 22007', registeredAt: '2026-05-03', status: 'Resolved', vitals: 'BP 110/70 · HR 74 · SpO2 99%',
        diseases: [
          { id: 'D1', name: 'Iron Deficiency Anemia', cause: 'Low dietary iron intake', severity: 'Mild', status: 'Resolved', ...imp('Manipal Hospital Bengaluru', '2026-05-04', '2025-09-12') }
        ],
        medications: [
          { id: 'M1', name: 'Ferrous Ascorbate + Folic Acid', dosage: '100 mg', frequency: 'Once daily', duration: '90 days', doctor: 'Dr. Aditi Shah', status: 'Completed', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-104'],
        externalDoctors: [{ name: 'Dr. Kavya Rao', specialty: 'Hematology', hospital: 'Manipal Hospital Bengaluru', contact: '+91 80 2502 4444' }],
        treatments: [
          { id: 'T1', type: 'CBC Recovery Check', doctor: 'Dr. Aditi Shah', note: 'Hemoglobin normalized to 12.6 g/dL.', ...ih('2026-08-19') },
          { id: 'T2', type: 'Initial Anemia Workup', doctor: 'Dr. Kavya Rao', note: 'Baseline Hb 9.4 g/dL.', ...imp('Manipal Hospital Bengaluru', '2026-05-04', '2025-09-12') }
        ],
        scans: [
          { id: 'S1', type: 'CBC & Ferritin Panel', findings: 'Hb 12.6 g/dL, Ferritin 48 ng/mL (normal).', ...ih('2026-08-18') }
        ],
        operations: [],
        bills: [
          { id: 'INV-1007A', date: '2026-08-18', category: 'Labs', description: 'CBC & Ferritin Panel', amount: 1150, status: 'Paid' }
        ]
      },
      {
        id: 'PAT-1008', name: 'Suresh Iyer', age: 72, dob: '1954-02-27', gender: 'Male', bloodGroup: 'A+', allergies: 'Aspirin',
        address: '54 Sadashivanagar, Bengaluru 560080', phone: '+91 98450 11008', email: 'suresh.iyer@example.org',
        emergency: 'Lakshmi Iyer (Spouse) · +91 98450 22008', registeredAt: '2025-10-08', status: 'Critical', vitals: 'BP 138/84 · HR 88 · SpO2 93%',
        diseases: [
          { id: 'D1', name: 'COPD (GOLD Stage III)', cause: 'Long-term biomass & historical smoke exposure', severity: 'Severe', status: 'Active', ...imp('Fortis Hospital Bannerghatta', '2025-10-09', '2019-10-05') }
        ],
        medications: [
          { id: 'M1', name: 'Tiotropium DPI', dosage: '18 mcg', frequency: 'Once daily', duration: 'Ongoing', doctor: 'Dr. Priya Sharma', status: 'Active', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-105', 'DOC-101'],
        externalDoctors: [{ name: 'Dr. Sudhir Nair', specialty: 'Pulmonology', hospital: 'Fortis Hospital Bannerghatta', contact: '+91 80 6621 4444' }],
        treatments: [
          { id: 'T1', type: 'Inpatient Pulmonary Monitoring', doctor: 'Dr. Priya Sharma', note: 'Nebulization active; tapering O2 support.', ...ih('2026-11-19') }
        ],
        scans: [
          { id: 'S1', type: 'HRCT Thorax', findings: 'Centrilobular emphysema bilaterally; no pneumothorax.', ...ih('2026-11-18') }
        ],
        operations: [],
        bills: [
          { id: 'INV-1008A', date: '2026-11-18', category: 'Scans', description: 'HRCT Thorax', amount: 5400, status: 'Pending' }
        ]
      },
      {
        id: 'PAT-1009', name: 'Divya Shetty', age: 36, dob: '1990-10-11', gender: 'Female', bloodGroup: 'B+', allergies: 'None known',
        address: '8 Richmond Town, Bengaluru 560025', phone: '+91 98450 11009', email: 'divya.shetty@example.org',
        emergency: 'Prashanth Shetty (Spouse) · +91 98450 22009', registeredAt: '2026-03-01', status: 'Resolved', vitals: 'BP 116/74 · HR 71 · SpO2 99%',
        diseases: [
          { id: 'D1', name: 'Symptomatic Cholelithiasis', cause: 'Cholesterol gallstones', severity: 'Moderate', status: 'Resolved', ...ih('2026-03-08') }
        ],
        medications: [
          { id: 'M1', name: 'Pantoprazole', dosage: '40 mg', frequency: 'Before breakfast', duration: '14 days', doctor: 'Dr. Arvind Krishnan', status: 'Completed', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-106'],
        externalDoctors: [{ name: 'Dr. Leela Nair', specialty: 'Gastroenterology', hospital: 'Apollo Hospitals Jayanagar', contact: '+91 80 2630 4050' }],
        treatments: [
          { id: 'T1', type: 'Post-Op Check', doctor: 'Dr. Arvind Krishnan', note: 'Laparoscopic port sites healed nicely.', ...ih('2026-04-01') }
        ],
        scans: [
          { id: 'S1', type: 'Ultrasound Abdomen', findings: 'Multiple mobile gallstones up to 11 mm.', ...imp('Apollo Hospitals Jayanagar', '2026-03-02', '2026-02-25') }
        ],
        operations: [
          { id: 'O1', name: 'Laparoscopic Cholecystectomy', surgeon: 'Dr. Arvind Krishnan', outcome: 'Uneventful recovery; discharged in 24h.', ...ih('2026-03-19') }
        ],
        bills: [
          { id: 'INV-1009A', date: '2026-03-20', category: 'Surgery', description: 'Laparoscopic Cholecystectomy', amount: 52000, status: 'Paid' }
        ]
      },
      {
        id: 'PAT-1010', name: 'Arjun Das', age: 22, dob: '2004-08-25', gender: 'Male', bloodGroup: 'AB+', allergies: 'Shellfish',
        address: '62 BTM Layout, Bengaluru 560076', phone: '+91 98450 11010', email: 'arjun.das@example.org',
        emergency: 'Soumya Das (Mother) · +91 98450 22010', registeredAt: '2026-10-10', status: 'Active', vitals: 'BP 116/72 · HR 78 · SpO2 99%',
        diseases: [
          { id: 'D1', name: 'Left Distal Radius Fracture', cause: 'Cycling fall injury', severity: 'Moderate', status: 'Under Treatment', ...ih('2026-10-12') }
        ],
        medications: [
          { id: 'M1', name: 'Ibuprofen', dosage: '200 mg', frequency: 'PRN pain', duration: '5 days', doctor: 'Dr. Sanjay Deshmukh', status: 'Completed', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-103'],
        externalDoctors: [{ name: 'Dr. R. Subramanian', specialty: 'General Medicine', hospital: 'Columbia Asia Yeshwanthpur', contact: '+91 80 6165 6666' }],
        treatments: [
          { id: 'T1', type: 'Cast Removal & X-Ray', doctor: 'Dr. Sanjay Deshmukh', note: 'Good callus formation; wrist rehab begun.', ...ih('2026-11-05') }
        ],
        scans: [
          { id: 'S1', type: 'X-Ray Left Wrist (AP/Lat)', findings: 'Healing non-displaced distal radius fracture.', ...ih('2026-11-05') },
          { id: 'S2', type: 'Vitamin D Baseline', findings: 'Serum 25(OH)D 29 ng/mL.', ...imp('Columbia Asia Yeshwanthpur', '2026-10-11', '2025-06-14') }
        ],
        operations: [],
        bills: [
          { id: 'INV-1010A', date: '2026-10-12', category: 'Scans', description: 'Wrist X-Ray & Casting', amount: 3100, status: 'Paid' }
        ]
      },
      {
        id: 'PAT-1011', name: 'Farida Begum', age: 53, dob: '1973-05-04', gender: 'Female', bloodGroup: 'O+', allergies: 'None known',
        address: '30 Frazer Town, Bengaluru 560005', phone: '+91 98450 11011', email: 'farida.begum@example.org',
        emergency: 'Imran Khan (Son) · +91 98450 22011', registeredAt: '2026-01-20', status: 'Under Treatment', vitals: 'BP 128/80 · HR 75 · SpO2 98%',
        diseases: [
          { id: 'D1', name: 'Hypothyroidism (Hashimoto)', cause: 'Autoimmune thyroiditis', severity: 'Mild', status: 'Under Treatment', ...imp('Manipal Hospital Bengaluru', '2026-01-21', '2020-07-15') }
        ],
        medications: [
          { id: 'M1', name: 'Levothyroxine', dosage: '75 mcg', frequency: 'Empty stomach morning', duration: 'Ongoing', doctor: 'Dr. Aditi Shah', status: 'Active', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-104'],
        externalDoctors: [{ name: 'Dr. Shalini Rao', specialty: 'Endocrinology', hospital: 'Manipal Hospital Bengaluru', contact: '+91 80 2502 4444' }],
        treatments: [
          { id: 'T1', type: 'Thyroid Follow-up', doctor: 'Dr. Aditi Shah', note: 'TSH stable at 2.4 mIU/L.', ...ih('2026-09-29') }
        ],
        scans: [
          { id: 'S1', type: 'TSH & Free T4 Panel', findings: 'TSH 2.4 mIU/L, Free T4 1.3 ng/dL (normal).', ...ih('2026-09-28') }
        ],
        operations: [],
        bills: [
          { id: 'INV-1011A', date: '2026-09-28', category: 'Labs', description: 'Thyroid Profile', amount: 880, status: 'Paid' }
        ]
      },
      {
        id: 'PAT-1012', name: 'Prakash Joshi', age: 62, dob: '1964-11-17', gender: 'Male', bloodGroup: 'B+', allergies: 'Codeine',
        address: '101 Basavanagudi, Bengaluru 560004', phone: '+91 98450 11012', email: 'prakash.joshi@example.org',
        emergency: 'Rekha Joshi (Spouse) · +91 98450 22012', registeredAt: '2026-02-22', status: 'Under Treatment', vitals: 'BP 132/84 · HR 73 · SpO2 98%',
        diseases: [
          { id: 'D1', name: 'Lumbar Spondylosis (L4-L5)', cause: 'Age-related disc degeneration', severity: 'Moderate', status: 'Under Treatment', ...ih('2026-03-01') }
        ],
        medications: [
          { id: 'M1', name: 'Pregabalin', dosage: '75 mg', frequency: 'Once at night', duration: '60 days', doctor: 'Dr. Meenakshi Iyer', status: 'Active', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-103', 'DOC-102'],
        externalDoctors: [{ name: 'Dr. Harsha Rao', specialty: 'Neurosurgery', hospital: 'Fortis Hospital Bannerghatta', contact: '+91 80 6621 4444' }],
        treatments: [
          { id: 'T1', type: 'Spine Clinic Review', doctor: 'Dr. Sanjay Deshmukh', note: 'Physiotherapy reduced radiculopathy.', ...ih('2026-10-14') }
        ],
        scans: [
          { id: 'S1', type: 'MRI Lumbar Spine', findings: 'Mild L4–L5 disc bulge; no severe stenosis.', ...imp('Fortis Hospital Bannerghatta', '2026-02-23', '2026-02-19') }
        ],
        operations: [],
        bills: [
          { id: 'INV-1012A', date: '2026-10-14', category: 'Consultation', description: 'Spine Clinic Review', amount: 950, status: 'Pending' }
        ]
      },
      {
        id: 'PAT-1013', name: 'Nandini Verma', age: 30, dob: '1996-03-02', gender: 'Female', bloodGroup: 'AB-', allergies: 'Latex',
        address: '44 JP Nagar 2nd Phase, Bengaluru 560078', phone: '+91 98450 11013', email: 'nandini.verma@example.org',
        emergency: 'Karan Verma (Spouse) · +91 98450 22013', registeredAt: '2026-05-12', status: 'Resolved', vitals: 'BP 112/72 · HR 76 · SpO2 99%',
        diseases: [
          { id: 'D1', name: 'Acute Appendicitis (History)', cause: 'Luminal obstruction & inflammation', severity: 'Moderate', status: 'Resolved', ...imp('Apollo Hospitals Jayanagar', '2026-05-13', '2023-01-08') }
        ],
        medications: [
          { id: 'M1', name: 'Probiotic Capsule', dosage: '1 cap', frequency: 'Once daily', duration: '14 days', doctor: 'Dr. Aditi Shah', status: 'Completed', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-106', 'DOC-104'],
        externalDoctors: [{ name: 'Dr. Raghu Prasad', specialty: 'General Surgery', hospital: 'Apollo Hospitals Jayanagar', contact: '+91 80 2630 4050' }],
        treatments: [
          { id: 'T1', type: 'Annual Preventive Check', doctor: 'Dr. Aditi Shah', note: 'All vitals and abdominal exam normal.', ...ih('2026-09-10') }
        ],
        scans: [
          { id: 'S1', type: 'Ultrasound Abdomen', findings: 'Normal postoperative status.', ...ih('2026-09-09') }
        ],
        operations: [
          { id: 'O1', name: 'Laparoscopic Appendectomy', surgeon: 'Dr. Raghu Prasad', outcome: 'Full uncomplicated recovery.', ...imp('Apollo Hospitals Jayanagar', '2026-05-13', '2023-01-08') }
        ],
        bills: [
          { id: 'INV-1013A', date: '2026-09-09', category: 'Scans', description: 'Ultrasound Abdomen', amount: 1800, status: 'Paid' }
        ]
      },
      {
        id: 'PAT-1014', name: 'Harish Bhat', age: 49, dob: '1977-01-16', gender: 'Male', bloodGroup: 'O+', allergies: 'None known',
        address: '12 Hebbal Ring Road, Bengaluru 560024', phone: '+91 98450 11014', email: 'harish.bhat@example.org',
        emergency: 'Usha Bhat (Spouse) · +91 98450 22014', registeredAt: '2026-06-29', status: 'Active', vitals: 'BP 129/82 · HR 74 · SpO2 98%',
        diseases: [
          { id: 'D1', name: 'Left Renal Calculus (8 mm)', cause: 'Low fluid intake & high oxalate diet', severity: 'Moderate', status: 'Resolved', ...ih('2026-07-02') }
        ],
        medications: [
          { id: 'M1', name: 'Tamsulosin', dosage: '0.4 mg', frequency: 'Once at night', duration: '14 days', doctor: 'Dr. Arvind Krishnan', status: 'Completed', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-106'],
        externalDoctors: [{ name: 'Dr. Girish Rao', specialty: 'Urology', hospital: 'Columbia Asia Yeshwanthpur', contact: '+91 80 6165 6666' }],
        treatments: [
          { id: 'T1', type: 'Post-ESWL Follow-up', doctor: 'Dr. Arvind Krishnan', note: 'Complete stone clearance confirmed.', ...ih('2026-07-24') }
        ],
        scans: [
          { id: 'S1', type: 'Ultrasound KUB', findings: 'No residual calculus; normal bilateral kidneys.', ...ih('2026-07-24') },
          { id: 'S2', type: 'CT KUB (Prior)', findings: '8 mm left proximal ureteric stone.', ...imp('Columbia Asia Yeshwanthpur', '2026-06-30', '2026-06-22') }
        ],
        operations: [
          { id: 'O1', name: 'ESWL Lithotripsy', surgeon: 'Dr. Arvind Krishnan', outcome: 'Complete fragmentation achieved.', ...ih('2026-07-08') }
        ],
        bills: [
          { id: 'INV-1014A', date: '2026-07-08', category: 'Surgery', description: 'ESWL Day Care Package', amount: 24500, status: 'Paid' }
        ]
      },
      {
        id: 'PAT-1015', name: 'Kavya Reddy', age: 25, dob: '2001-07-29', gender: 'Female', bloodGroup: 'O-', allergies: 'None known',
        address: '7 Electronic City Phase 1, Bengaluru 560100', phone: '+91 98450 11015', email: 'kavya.reddy@example.org',
        emergency: 'Venkat Reddy (Father) · +91 98450 22015', registeredAt: '2026-09-25', status: 'Under Treatment', vitals: 'BP 114/74 · HR 78 · SpO2 99%',
        diseases: [
          { id: 'D1', name: 'Vitamin B12 Deficiency Neuropathy', cause: 'Strict vegetarian diet without supplementation', severity: 'Mild', status: 'Under Treatment', ...ih('2026-10-01') }
        ],
        medications: [
          { id: 'M1', name: 'Methylcobalamin', dosage: '1500 mcg', frequency: 'Once daily', duration: '90 days', doctor: 'Dr. Meenakshi Iyer', status: 'Active', source: 'In-House', sourceHospital: HOSPITAL_NAME }
        ],
        doctorIds: ['DOC-102'],
        externalDoctors: [{ name: 'Dr. Nandini Rao', specialty: 'General Medicine', hospital: 'Narayana Health City', contact: '+91 80 6750 6800' }],
        treatments: [
          { id: 'T1', type: 'Neurology Review', doctor: 'Dr. Meenakshi Iyer', note: 'Paresthesia significantly improved after 5 weeks.', ...ih('2026-11-10') }
        ],
        scans: [
          { id: 'S1', type: 'Nerve Conduction Study', findings: 'Mild reversible sensory slowing.', ...ih('2026-10-02') },
          { id: 'S2', type: 'Vitamin B12 Baseline Lab', findings: 'Low serum B12 (138 pg/mL).', ...imp('Narayana Health City', '2026-09-26', '2026-09-20') }
        ],
        operations: [],
        bills: [
          { id: 'INV-1015A', date: '2026-10-02', category: 'Labs', description: 'Nerve Conduction Study', amount: 3800, status: 'Paid' },
          { id: 'INV-1015B', date: '2026-11-10', category: 'Consultation', description: 'Neurology Review', amount: 1100, status: 'Pending' }
        ]
      }
    ];

    const patients = rawPatients.map((p) => ({
      ...p,
      password: `Pat@${p.id.slice(4)}`
    }));

    return {
      hospital,
      admin,
      doctors,
      patients,
      auditLogs: [
        { id: 'AUD-1', at: new Date().toISOString(), actor: 'SYSTEM', role: 'System', event: 'SEED_INIT', status: 200, detail: 'Loaded 15 patients (with In-House & Imported external records), 6 doctors, and 1 admin.' },
        { id: 'AUD-2', at: new Date().toISOString(), actor: 'HL7-FHIR', role: 'Bridge', event: 'EXTERNAL_SYNC_OK', status: 200, detail: 'Historical records imported from 5 external hospitals into St. Jude Cloud DB.' },
        { id: 'AUD-3', at: new Date().toISOString(), actor: 'ADM-001', role: 'Admin', event: 'RBAC_AND_3RPM', status: 200, detail: 'Strict role isolation and 3 RPM rate limiter enabled.' }
      ],
      telemetry: {
        totalRequests: 29,
        rateLimitHits: 0,
        rbacBlocks: 0,
        importedRecordsSynced: 22,
        uptimePct: 99.98,
        avgLatencyMs: 32,
        latencyHistory: [31, 35, 33, 29, 34, 32, 30, 34, 31, 32]
      }
    };
  }

  window.MedCloud.HOSPITAL_NAME = HOSPITAL_NAME;
  window.MedCloud.buildSeedData = buildSeedData;
})();
