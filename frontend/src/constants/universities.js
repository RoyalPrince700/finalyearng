// University data structure for scalability
// This file contains all university, faculty, and department information
//
// To add a new university:
// 1. Add a new key with the university name
// 2. Add faculties object with faculty names as keys
// 3. Add departments arrays for each faculty
//
// Example:
// 'New University': {
//   faculties: {
//     'Faculty of Science': ['Computer Science', 'Mathematics'],
//     'Faculty of Arts': ['English', 'History']
//   }
// }

export const UNIVERSITY_DATA = {
  'Abia State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Farm Management',
        'Agricultural Extension and Rural Development',
        'Agronomy',
        'Animal Production',
        'Crop Protection',
        'Forestry and wildlife management',
        'Home Economics and Food Science',
        'Soil Science',
        'Aquaculture and Fishery'
      ],
      'Faculty of Arts': [
        'Arabic',
        'English',
        'French',
        'History and International Studies',
        'Linguistics',
        'Performing Arts',
        'Philosophy',
        'Religious Studies',
        'Yoruba'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Nursing Science',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Behavioural Sciences',
        'Epidemiology and Community Health',
        'Medicine',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Otolaryngology',
        'Paediatrics and Child Health',
        'Pathology',
        'Psychiatry',
        'Radiology',
        'Surgery',
        'Nursing'
      ],
      'Faculty of Communication and Information Sciences': [
        'Computer Science',
        'Information and Communication Science',
        'Library and Information Science',
        'Mass Communication',
        'Telecommunication Science'
      ],
      'Faculty of Education': [
        'Adult and Primary Education',
        'Arts Education',
        'Counsellor Education',
        'Educational Management',
        'Educational Technology',
        'Human Kinetics Education',
        'Health promotion and environmental health education',
        'Science Education',
        'Social Sciences Education',
        'Special Education'
      ],
      'Faculty of Engineering and Technology': [
        'Agricultural and Biosystems Engineering',
        'Biomedical Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical and Electronics Engineering',
        'Food Engineering',
        'Materials and Metallurgical Engineering',
        'Mechanical Engineering',
        'Water Resources and Environmental Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Estate Management',
        'Quantity Surveying',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Business Law',
        'Islamic Law',
        'Jurisprudence and International Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Life Sciences': [
        'Biotechnology',
        'Microbiology',
        'Optometry and Vision Science',
        'Plant Biology',
        'Zoology'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Business Administration',
        'Finance',
        'Industrial Relations and Personnel Management',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Pharmaceutical Sciences': [
        'Clinical Pharmacy and Pharmacy Practice',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutical Microbiology and Biotechnology',
        'Pharmaceutics and Industrial Pharmacy',
        'Pharmacognosy and Drug Development',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Physical Sciences': [
        'Chemistry',
        'Computer Science',
        'Geology',
        'Industrial Chemistry',
        'Mathematics',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Criminology and Security Studies',
        'Economics',
        'Geography and Environmental Management',
        'Political Science',
        'Psychology',
        'Social Work',
        'Sociology'
      ],
      'Faculty of Veterinary Medicine': [
        'Veterinary Anatomy',
        'Veterinary Medicine',
        'Veterinary Microbiology',
        'Veterinary Parasitology and Entomology',
        'Veterinary Pathology',
        'Veterinary Pharmacology and Toxicology',
        'Veterinary Physiology and Biochemistry',
        'Veterinary Public Health and Preventive Medicine',
        'Veterinary Surgery and Radiology'
      ]
    }
  },

  // FEDERAL UNIVERSITIES
  'Abubakar Tafawa Balewa University': {
    faculties: {
      'Faculty of Agriculture and Agricultural Technology': [
        'Agricultural Economics and Extension',
        'Animal Production',
        'Crop Production',
        'Soil Science'
      ],
      'Faculty of Engineering and Engineering Technology': [
        'Agricultural Engineering',
        'Automotive Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Computer and Communication Engineering',
        'Electrical Engineering',
        'Mechanical Engineering',
        'Mechatronics and System Engineering',
        'Petroleum Engineering'
      ],
      'Faculty of Environmental Technology': [
        'Architecture',
        'Building',
        'Environmental Management Technology',
        'Estate Management and Valuation',
        'Industrial Design',
        'Quantity Surveying',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'Faculty of Science': [
        'Applied Geology',
        'Applied Geophysics',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'Faculty of Technology Education': [
        'Agricultural Science and Education',
        'Business Education',
        'Electrical/Electronics Technology Education',
        'Mechanical Technology Education',
        'Metal Work Technology Education',
        'Wood Work Technology Education'
      ]
    }
  },

  'Ahmadu Bello University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics',
        'Agronomy',
        'Animal Science',
        'Crop Protection',
        'Plant Science',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'African Languages and Cultures',
        'Arabic',
        'Drama',
        'English',
        'French',
        'Hausa',
        'History',
        'Literature-in-English'
      ],
      'Faculty of Education': [
        'Arts and Social Science Education',
        'Educational Foundation and Curriculum',
        'Physical and Health Education',
        'Science Education',
        'Vocational and Technical Education'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Electrical Engineering',
        'Mechanical Engineering',
        'Metallurgical Engineering',
        'Water Resources and Environmental Engineering'
      ],
      'Faculty of Environmental Design': [
        'Architecture',
        'Building',
        'Fine Arts',
        'Industrial Design',
        'Quantity Surveying',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Commercial Law',
        'Islamic Law',
        'Private Law',
        'Public Law'
      ],
      'Faculty of Life Sciences': [
        'Biochemistry',
        'Biological Sciences',
        'Microbiology',
        'Plant Science and Biotechnology'
      ],
      'Faculty of Physical Sciences': [
        'Chemistry',
        'Computer Science',
        'Geology',
        'Mathematics',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography',
        'Local Government and Development Studies',
        'Political Science',
        'Sociology'
      ],
      'Faculty of Veterinary Medicine': [
        'Veterinary Anatomy',
        'Veterinary Medicine',
        'Veterinary Microbiology',
        'Veterinary Parasitology and Entomology',
        'Veterinary Pathology',
        'Veterinary Pharmacology and Toxicology',
        'Veterinary Physiology',
        'Veterinary Public Health and Preventive Medicine',
        'Veterinary Surgery and Radiology'
      ]
    }
  },

  'Bayero University Kano': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Agronomy',
        'Animal Science',
        'Crop Protection',
        'Forestry and Wildlife Management',
        'Soil Science'
      ],
      'Faculty of Allied Health Sciences': [
        'Medical Laboratory Science',
        'Nursing Science',
        'Physiotherapy',
        'Radiography'
      ],
      'Faculty of Arts and Islamic Studies': [
        'Arabic',
        'English',
        'French',
        'Hausa',
        'History',
        'Islamic Studies',
        'Linguistics',
        'Nigerian Languages'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Community Medicine',
        'Medicine',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Otolaryngology',
        'Paediatrics',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Computer Science and Information Technology': [
        'Computer Science',
        'Information Technology',
        'Software Engineering'
      ],
      'Faculty of Dentistry': [
        'Child Dental Health',
        'Oral and Maxillofacial Surgery',
        'Oral Diagnostic Sciences',
        'Preventive Dentistry',
        'Restorative Dentistry'
      ],
      'Faculty of Earth and Environmental Sciences': [
        'Architecture',
        'Environmental Management',
        'Geography',
        'Geology',
        'Urban and Regional Planning'
      ],
      'Faculty of Education': [
        'Adult Education and Community Services',
        'Arts and Social Sciences Education',
        'Educational Foundation',
        'Library and Information Science',
        'Physical and Health Education',
        'Science Education',
        'Special Education'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Electrical Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Law': [
        'Islamic Law',
        'Private Law',
        'Public Law'
      ],
      'Faculty of Pharmaceutical Sciences': [
        'Clinical Pharmacy and Pharmacy Practice',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutics and Pharmaceutical Technology',
        'Pharmacognosy',
        'Pharmacology and Therapeutics'
      ],
      'Faculty of Physical Sciences': [
        'Chemistry',
        'Mathematics',
        'Physics'
      ],
      'Faculty of Social Sciences': [
        'Criminology',
        'Economics',
        'Mass Communication',
        'Political Science',
        'Sociology'
      ]
    }
  },

  'Federal University of Technology Akure': {
    faculties: {
      'School of Agriculture and Agricultural Technology': [
        'Agricultural Economics',
        'Agricultural Extension and Communication Technology',
        'Animal Production and Health',
        'Crop, Soil and Pest Management',
        'Ecotourism and Wildlife Management',
        'Fisheries and Aquaculture Technology',
        'Food Science and Technology',
        'Forestry and Wood Technology'
      ],
      'School of Earth and Mineral Sciences': [
        'Applied Geology',
        'Applied Geophysics',
        'Marine Science and Technology',
        'Meteorology',
        'Mining Engineering',
        'Remote Sensing and Geosciences Information System'
      ],
      'School of Engineering and Engineering Technology': [
        'Agricultural Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical and Electronics Engineering',
        'Materials and Metallurgical Engineering',
        'Mechanical Engineering',
        'Mining Engineering'
      ],
      'School of Environmental Technology': [
        'Architecture',
        'Building Technology',
        'Estate Management',
        'Industrial Design',
        'Quantity Surveying',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'School of Health and Health Technology': [
        'Biomedical Technology',
        'Human Anatomy',
        'Human Physiology',
        'Medical Biochemistry',
        'Medical Microbiology',
        'Medical Rehabilitation',
        'Nursing Science',
        'Public Health'
      ],
      'School of Management Technology': [
        'Accounting',
        'Business Administration',
        'Entrepreneurship Management Technology',
        'Information Technology',
        'Library and Information Technology',
        'Project Management Technology',
        'Transport Management Technology'
      ],
      'School of Sciences': [
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'General Studies',
        'Mathematical Sciences',
        'Microbiology',
        'Physics',
        'Statistics'
      ]
    }
  },

  'Federal University of Technology Minna': {
    faculties: {
      'School of Agriculture and Agricultural Technology': [
        'Agricultural Economics and Extension Technology',
        'Animal Production',
        'Crop Production',
        'Food Science and Technology',
        'Horticulture and Landscape Architecture',
        'Soil Science and Land Management',
        'Water Resources, Aquaculture and Fisheries Technology'
      ],
      'School of Engineering and Engineering Technology': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical/Electronic Engineering',
        'Mechanical Engineering',
        'Mechatronics Engineering',
        'Telecommunication Engineering'
      ],
      'School of Environmental Technology': [
        'Architecture',
        'Building',
        'Estate Management and Valuation',
        'Quantity Surveying',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'School of Information and Communication Technology': [
        'Computer Science',
        'Cyber Security Science',
        'Information and Media Technology',
        'Information Technology'
      ],
      'School of Infrastructure, Process Engineering and Technology': [
        'Logistics and Transport Management',
        'Project Management Technology',
        'Transport Management Technology'
      ],
      'School of Life Sciences': [
        'Biological Sciences',
        'Chemistry',
        'Geography',
        'Geology',
        'Mathematics/Statistics',
        'Physics',
        'Science Education'
      ],
      'School of Physical Sciences': [
        'Applied Geophysics',
        'Chemistry',
        'Geography',
        'Geology',
        'Mathematics',
        'Physics'
      ],
      'School of Science and Technology Education': [
        'Education Technology',
        'Industrial and Technology Education',
        'Library Information Technology',
        'Science Education'
      ]
    }
  },

  'National Open University of Nigeria': {
    faculties: {
      'Faculty of Agricultural Sciences': [
        'Agricultural Economics and Agro Business',
        'Agricultural Extension and Rural Development',
        'Animal Science and Fisheries',
        'Aquaculture and Fisheries Management',
        'Crop Production and Protection',
        'Soil and Land Resources Management'
      ],
      'Faculty of Arts': [
        'Christian Religious Studies',
        'English',
        'French',
        'Islamic Studies',
        'Philosophy'
      ],
      'Faculty of Education': [
        'Arts and Social Science Education',
        'Educational Foundations',
        'Educational Technology',
        'Science Education',
        'Vocational Teacher Education'
      ],
      'Faculty of Health Sciences': [
        'Environmental Health Science',
        'Nursing Science',
        'Public Health'
      ],
      'Faculty of Law': [
        'Commercial and Industrial Law',
        'Jurisprudence and International Law',
        'Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Cooperative and Rural Development',
        'Entrepreneurship',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Sciences': [
        'Biology',
        'Chemistry',
        'Computer Science',
        'Data Management',
        'Environmental Science and Resource Management',
        'Information Technology',
        'Mathematics',
        'Physics',
        'Pure and Applied Chemistry'
      ],
      'Faculty of Social Sciences': [
        'Criminology and Security Studies',
        'Economics',
        'Mass Communication',
        'Peace Studies and Conflict Resolution',
        'Political Science',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'Nnamdi Azikiwe University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Animal Science and Technology',
        'Crop Science and Horticulture',
        'Fisheries and Aquaculture',
        'Food Science and Technology',
        'Forestry and Wildlife Management',
        'Soil Science and Land Resources Management'
      ],
      'Faculty of Arts': [
        'African and Asian Studies',
        'Chinese Studies',
        'English Language and Literature',
        'History and International Studies',
        'Igbo, African and Asian Studies',
        'Linguistics',
        'Modern European Languages',
        'Music',
        'Philosophy',
        'Religious and Human Relations',
        'Theatre Arts'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Medical Biochemistry',
        'Medical Laboratory Science',
        'Medical Rehabilitation',
        'Nursing Science',
        'Physiology',
        'Radiography'
      ],
      'Faculty of Biosciences': [
        'Applied Biochemistry',
        'Applied Microbiology and Brewing',
        'Botany',
        'Parasitology and Entomology',
        'Zoology'
      ],
      'Faculty of Education': [
        'Adult Education',
        'Early Childhood and Primary Education',
        'Educational Foundations',
        'Educational Management and Policy',
        'Guidance and Counselling',
        'Human Kinetics and Health Education',
        'Library and Information Science',
        'Science Education',
        'Technical and Vocational Education'
      ],
      'Faculty of Engineering': [
        'Agricultural and Bioresources Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Electrical Engineering',
        'Electronic and Computer Engineering',
        'Industrial Production Engineering',
        'Mechanical Engineering',
        'Metallurgical and Materials Engineering',
        'Polymer and Textile Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Building',
        'Environmental Management',
        'Estate Management',
        'Fine and Applied Arts',
        'Geography and Meteorology',
        'Quantity Surveying',
        'Surveying and Geoinformatics'
      ],
      'Faculty of Health Sciences and Technology': [
        'Environmental Health Science',
        'Medical Laboratory Science',
        'Nursing Science',
        'Radiography and Radiological Science'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public and Private Law'
      ],
      'Faculty of Management Sciences': [
        'Accountancy',
        'Banking and Finance',
        'Business Administration',
        'Cooperative Economics and Management',
        'Entrepreneurship',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Medicine': [
        'Anaesthesiology',
        'Chemical Pathology',
        'Community Medicine',
        'Dermatology',
        'Family Medicine',
        'Haematology and Immunology',
        'Internal Medicine',
        'Medical Microbiology and Parasitology',
        'Morbid Anatomy',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Orthopaedic Surgery',
        'Otolaryngology',
        'Paediatrics',
        'Pharmacology and Therapeutics',
        'Physiological Medicine',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Pharmaceutical Sciences': [
        'Clinical Pharmacy and Management',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutical Microbiology and Biotechnology',
        'Pharmaceutics and Pharmaceutical Technology',
        'Pharmacognosy and Traditional Medicine',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Physical Sciences': [
        'Computer Science',
        'Geological Sciences',
        'Mathematics',
        'Physics and Industrial Physics',
        'Pure and Industrial Chemistry',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Sociology/Anthropology'
      ]
    }
  },

  'Obafemi Awolowo University': {
    faculties: {
      'Faculty of Administration': [
        'International Relations',
        'Local Government Studies',
        'Public Administration'
      ],
      'Faculty of Agriculture': [
        'Agricultural Economics',
        'Agricultural Extension and Rural Sociology',
        'Animal Science',
        'Crop Production and Protection',
        'Family, Nutrition and Consumer Sciences',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'Classics',
        'Dramatic Arts',
        'English',
        'European Languages and Integration Studies',
        'History',
        'Linguistics and African Languages',
        'Literature-in-English',
        'Music',
        'Philosophy',
        'Religious Studies',
        'Yoruba'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy and Cell Biology',
        'Biochemistry',
        'Medical Pharmacology and Therapeutics',
        'Medical Physiology',
        'Morbid Anatomy and Forensic Medicine',
        'Nursing Science'
      ],
      'Faculty of Clinical Sciences': [
        'Anaesthesia and Intensive Care',
        'Community Health',
        'Dermatology and Venerology',
        'Family Medicine',
        'Medicine',
        'Mental Health',
        'Obstetrics, Gynaecology and Perinatology',
        'Ophthalmology',
        'Orthopaedics and Trauma',
        'Otolaryngology',
        'Paediatrics and Child Health',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Dentistry': [
        'Child Dental Health',
        'Oral and Maxillofacial Surgery and Oral Pathology',
        'Oral Medicine and Radiology',
        'Preventive and Community Dentistry',
        'Restorative Dentistry'
      ],
      'Faculty of Education': [
        'Adult Education and Lifelong Learning',
        'Arts Education',
        'Educational Foundations and Counselling',
        'Educational Technology',
        'Human Kinetics and Health Education',
        'Institute of Education',
        'Science Education',
        'Social Sciences Education'
      ],
      'Faculty of Environmental Design and Management': [
        'Architecture',
        'Building',
        'Estate Management',
        'Fine Arts',
        'Quantity Surveying',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law',
        'Jurisprudence and Private Law',
        'Public Law'
      ],
      'Faculty of Pharmacy': [
        'Clinical Pharmacy and Pharmacy Administration',
        'Pharmaceutical Chemistry',
        'Pharmaceutics',
        'Pharmacognosy',
        'Pharmacology'
      ],
      'Faculty of Science': [
        'Botany',
        'Chemistry',
        'Computer Science with Economics',
        'Computer Science with Mathematics',
        'Geology',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Social Sciences': [
        'Demography and Social Statistics',
        'Economics',
        'Geography',
        'Political Science',
        'Psychology',
        'Sociology and Anthropology'
      ],
      'Faculty of Technology': [
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering with Economics',
        'Computer Engineering with Mathematics',
        'Electrical and Electronics Engineering',
        'Food Engineering',
        'Materials Science and Engineering',
        'Mechanical Engineering'
      ]
    }
  },

  'University of Abuja': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Animal Science',
        'Crop Protection',
        'Crop Science',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'Arabic Studies',
        'Christian Religious Studies',
        'English and Literary Studies',
        'French',
        'Hausa',
        'History and Diplomatic Studies',
        'Islamic Studies',
        'Linguistics and African Languages',
        'Philosophy',
        'Theatre Arts'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Counsellor Education',
        'Curriculum Studies',
        'Educational Administration and Planning',
        'Educational Psychology',
        'Guidance and Counselling',
        'Measurement and Evaluation',
        'Physical and Health Education',
        'Science Education',
        'Social Science Education',
        'Vocational and Technical Education'
      ],
      'Faculty of Engineering': [
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical/Electronic Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Law': [
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Public Administration'
      ],
      'Faculty of Science': [
        'Biological Sciences',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography',
        'Political Science and International Relations',
        'Sociology'
      ],
      'Faculty of Veterinary Medicine': [
        'Veterinary Anatomy',
        'Veterinary Medicine',
        'Veterinary Microbiology',
        'Veterinary Parasitology and Entomology',
        'Veterinary Pathology',
        'Veterinary Pharmacology and Toxicology',
        'Veterinary Physiology and Biochemistry',
        'Veterinary Public Health and Preventive Medicine',
        'Veterinary Surgery and Radiology'
      ]
    }
  },

  'University of Benin': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics',
        'Agricultural Extension',
        'Animal Science',
        'Crop Science',
        'Fisheries',
        'Food Science and Technology',
        'Forestry and Wildlife',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'Drama/Dramatic/Performing Arts',
        'English and Literature',
        'Fine and Applied Arts',
        'French',
        'History',
        'Linguistics and African Language',
        'Philosophy',
        'Religious Studies'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Nursing Science',
        'Optometry',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Child Health',
        'Community Health',
        'Internal Medicine',
        'Mental Health',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Otolaryngology',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Dentistry': [
        'Child Dental Health',
        'Oral and Maxillofacial Surgery',
        'Oral Pathology and Oral Medicine',
        'Preventive Dentistry',
        'Restorative Dentistry'
      ],
      'Faculty of Education': [
        'Adult and Non-Formal Education',
        'Arts Education',
        'Business Education',
        'Computer Education',
        'Curriculum and Instructional Technology',
        'Educational Administration',
        'Educational Evaluation and Counselling Psychology',
        'Educational Foundations',
        'Environmental Education',
        'Health and Safety Education',
        'Human Kinetics and Sports Science',
        'Industrial Technical Education',
        'Library and Information Science',
        'Mathematics Education',
        'Physics Education',
        'Science Education',
        'Social Studies Education',
        'Technical Education'
      ],
      'Faculty of Engineering': [
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical/Electronics Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering',
        'Production Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Building',
        'Estate Management',
        'Fine Arts',
        'Geography and Regional Planning',
        'Quantity Surveying',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Business Law',
        'Jurisprudence and International Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Life Sciences': [
        'Animal and Environmental Biology',
        'Ecology and Environmental Biology',
        'Microbiology',
        'Optometry',
        'Plant Biology and Biotechnology'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Insurance',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Pharmacy': [
        'Clinical Pharmacy and Pharmacy Practice',
        'Pharmaceutical Chemistry',
        'Pharmaceutical Microbiology',
        'Pharmaceutics',
        'Pharmacognosy',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Physical Sciences': [
        'Chemistry',
        'Computer Science',
        'Geology',
        'Industrial Chemistry',
        'Industrial Mathematics',
        'Industrial Physics',
        'Mathematics',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics and Statistics',
        'Geography and Regional Planning',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Social Work',
        'Sociology and Anthropology'
      ]
    }
  },

  'University of Calabar': {
    faculties: {
      'Faculty of Agriculture, Forestry and Wildlife Resources Management': [
        'Agricultural Economics and Extension',
        'Agricultural Science and Education',
        'Animal Science',
        'Crop Science',
        'Fisheries',
        'Food Science and Technology',
        'Forestry and Wildlife Resource Management',
        'Soil Science'
      ],
      'Faculty of Allied Medical Sciences': [
        'Medical Laboratory Science',
        'Nursing Science',
        'Public Health',
        'Radiography and Radiological Science'
      ],
      'Faculty of Arts': [
        'English and Literary Studies',
        'French',
        'History and International Studies',
        'Linguistics and Communication Studies',
        'Modern Languages and Translation Studies',
        'Music',
        'Philosophy',
        'Religious and Cultural Studies',
        'Theatre and Media Studies'
      ],
      'Faculty of Basic Clinical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Physiology'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Nursing Science',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Anaesthesia',
        'Chemical Pathology',
        'Community Medicine',
        'Dermatology',
        'Family Medicine',
        'Haematology',
        'Internal Medicine',
        'Medical Microbiology and Parasitology',
        'Morbid Anatomy',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Orthopaedics and Traumatology',
        'Otolaryngology',
        'Paediatrics',
        'Pharmacology',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Education': [
        'Adult Education',
        'Arts Education',
        'Business Education',
        'Continuing Education and Development Studies',
        'Curriculum and Teaching',
        'Educational Administration and Planning',
        'Educational Foundations',
        'Educational Technology',
        'Elementary Education',
        'Environmental Education',
        'Guidance and Counselling',
        'Human Kinetics and Health Education',
        'Library and Information Science',
        'Science Education',
        'Social Science Education',
        'Special Education',
        'Vocational and Technical Education'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical and Electronics Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering'
      ],
      'Faculty of Law': [
        'Commercial and Industrial Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Management',
        'Marketing'
      ],
      'Faculty of Medicine': [
        'Anaesthesia',
        'Chemical Pathology',
        'Community Medicine',
        'Dermatology',
        'Family Medicine',
        'Haematology',
        'Internal Medicine',
        'Medical Microbiology and Parasitology',
        'Morbid Anatomy',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Orthopaedics and Traumatology',
        'Otolaryngology',
        'Paediatrics',
        'Pharmacology',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Oceanography': [
        'Biological Oceanography',
        'Chemical Oceanography',
        'Fisheries',
        'Physical Oceanography'
      ],
      'Faculty of Physical Sciences': [
        'Applied Chemistry',
        'Applied Geophysics',
        'Computer Science',
        'Geology',
        'Mathematics',
        'Physics',
        'Pure Chemistry',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Criminology',
        'Economics',
        'Geography and Environmental Science',
        'History and International Studies',
        'Mass Communication',
        'Peace Studies and Conflict Resolution',
        'Political Science',
        'Psychology',
        'Public Administration',
        'Religious and Cultural Studies',
        'Social Work',
        'Sociology'
      ]
    }
  },

  'University of Ibadan': {
    faculties: {
      'Faculty of Agriculture and Forestry': [
        'Agricultural Economics',
        'Agricultural Extension and Rural Development',
        'Agronomy',
        'Animal Science',
        'Aquaculture and Fisheries Management',
        'Crop Protection and Environmental Biology',
        'Family, Nutrition and Consumer Sciences',
        'Forest Resources Management',
        'Wildlife and Ecotourism Management'
      ],
      'Faculty of Arts': [
        'Archaeology and Anthropology',
        'Classics',
        'Communication and Language Arts',
        'English',
        'European Studies',
        'History',
        'Islamic Studies',
        'Linguistics and African Languages',
        'Music',
        'Philosophy',
        'Religious Studies',
        'Theatre Arts'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Chemical Pathology',
        'Haematology',
        'Medical Microbiology and Parasitology',
        'Morbid Anatomy and Forensic Medicine',
        'Nursing',
        'Physiology',
        'Physiotherapy'
      ],
      'Faculty of Clinical Sciences': [
        'Anaesthesia',
        'Community Medicine',
        'Dermatology/Venereology',
        'Medicine',
        'Mental Health',
        'Neurology',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Orthopaedics and Traumatology',
        'Otolaryngology',
        'Paediatrics',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Dentistry': [
        'Child Dental Health',
        'Oral and Maxillofacial Surgery',
        'Oral Pathology',
        'Preventive Dentistry',
        'Restorative Dentistry'
      ],
      'Faculty of Education': [
        'Adult Education',
        'Arts Education',
        'Centre for Educational Media Resource Studies',
        'Educational Management',
        'Guidance and Counselling',
        'Health Education',
        'Human Kinetics',
        'Institute of Education',
        'Library Studies',
        'Science Education',
        'Social Work',
        'Special Education',
        'Teacher Education'
      ],
      'Faculty of Law': [
        'Commercial Law',
        'Jurisprudence and International Law',
        'Private Law',
        'Public Law'
      ],
      'Faculty of Pharmacy': [
        'Clinical Pharmacy and Pharmacy Administration',
        'Pharmaceutical Chemistry',
        'Pharmaceutics',
        'Pharmacognosy',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Public Health': [
        'Environmental Health Sciences',
        'Epidemiology and Medical Statistics',
        'Health Policy and Management',
        'Health Promotion and Education',
        'Human Nutrition',
        'Population and Reproductive Health Sciences'
      ],
      'Faculty of Renewable Natural Resources': [
        'Aquaculture and Fisheries Management',
        'Forest Resources Management',
        'Social and Environmental Forestry',
        'Wildlife and Ecotourism Management'
      ],
      'Faculty of Science': [
        'Archaeology and Anthropology',
        'Botany',
        'Chemistry',
        'Computer Science',
        'Geology',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography',
        'Political Science',
        'Psychology',
        'Sociology'
      ],
      'Faculty of Technology': [
        'Agricultural and Environmental Engineering',
        'Civil Engineering',
        'Electrical and Electronics Engineering',
        'Food Technology',
        'Industrial and Production Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering',
        'Wood Products Engineering'
      ],
      'Faculty of Veterinary Medicine': [
        'Veterinary Anatomy',
        'Veterinary Medicine',
        'Veterinary Microbiology',
        'Veterinary Parasitology and Entomology',
        'Veterinary Pathology',
        'Veterinary Pharmacology and Toxicology',
        'Veterinary Physiology and Biochemistry',
        'Veterinary Public Health and Preventive Medicine',
        'Veterinary Surgery and Radiology'
      ]
    }
  },

  'University of Ilorin': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Farm Management',
        'Agricultural Extension and Rural Development',
        'Agronomy',
        'Animal Production',
        'Crop Protection',
        'Forestry and wildlife management',
        'Home Economics and Food Science',
        'Soil Science',
        'Aquaculture and Fishery'
      ],
      'Faculty of Arts': [
        'Arabic',
        'English',
        'French',
        'History and International Studies',
        'Linguistics',
        'Performing Arts',
        'Philosophy',
        'Religious Studies',
        'Yoruba'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Nursing Science',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Behavioural Sciences',
        'Epidemiology and Community Health',
        'Medicine',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Otolaryngology',
        'Paediatrics and Child Health',
        'Pathology',
        'Psychiatry',
        'Radiology',
        'Surgery',
        'Nursing'
      ],
      'Faculty of Communication and Information Sciences': [
        'Computer Science',
        'Information and Communication Science',
        'Library and Information Science',
        'Mass Communication',
        'Telecommunication Science'
      ],
      'Faculty of Education': [
        'Adult and Primary Education',
        'Arts Education',
        'Counsellor Education',
        'Educational Management',
        'Educational Technology',
        'Human Kinetics Education',
        'Health promotion and environmental health education',
        'Science Education',
        'Social Sciences Education',
        'Special Education'
      ],
      'Faculty of Engineering and Technology': [
        'Agricultural and Biosystems Engineering',
        'Biomedical Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical and Electronics Engineering',
        'Food Engineering',
        'Materials and Metallurgical Engineering',
        'Mechanical Engineering',
        'Water Resources and Environmental Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Estate Management',
        'Quantity Surveying',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Business Law',
        'Islamic Law',
        'Jurisprudence and International Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Life Sciences': [
        'Biotechnology',
        'Microbiology',
        'Optometry and Vision Science',
        'Plant Biology',
        'Zoology'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Business Administration',
        'Finance',
        'Industrial Relations and Personnel Management',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Pharmaceutical Sciences': [
        'Clinical Pharmacy and Pharmacy Practice',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutical Microbiology and Biotechnology',
        'Pharmaceutics and Industrial Pharmacy',
        'Pharmacognosy and Drug Development',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Physical Sciences': [
        'Chemistry',
        'Computer Science',
        'Geology',
        'Industrial Chemistry',
        'Mathematics',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Criminology and Security Studies',
        'Economics',
        'Geography and Environmental Management',
        'Political Science',
        'Psychology',
        'Social Work',
        'Sociology'
      ],
      'Faculty of Veterinary Medicine': [
        'Veterinary Anatomy',
        'Veterinary Medicine',
        'Veterinary Microbiology',
        'Veterinary Parasitology and Entomology',
        'Veterinary Pathology',
        'Veterinary Pharmacology and Toxicology',
        'Veterinary Physiology and Biochemistry',
        'Veterinary Public Health and Preventive Medicine',
        'Veterinary Surgery and Radiology'
      ]
    }
  },

  'University of Jos': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Agronomy',
        'Animal Production',
        'Crop Protection',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'English',
        'Foreign Languages',
        'History and International Studies',
        'Linguistics and Nigerian Languages',
        'Mass Communication',
        'Music',
        'Religious Studies',
        'Theatre and Film Arts'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Nursing Science',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Anaesthesia',
        'Chemical Pathology',
        'Community Medicine',
        'Ear, Nose and Throat Surgery',
        'Family Medicine',
        'Haematology and Blood Transfusion',
        'Internal Medicine',
        'Medical Microbiology',
        'Morbid Anatomy and Forensic Medicine',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Orthopaedic Surgery',
        'Paediatrics',
        'Pharmacology',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Dental Sciences': [
        'Child Dental Health',
        'Oral and Maxillofacial Surgery',
        'Oral Pathology and Oral Biology',
        'Preventive Dentistry',
        'Restorative Dentistry'
      ],
      'Faculty of Education': [
        'Arts and Social Science Education',
        'Educational Foundation',
        'Science and Technology Education',
        'Special Education and Rehabilitation Sciences'
      ],
      'Faculty of Engineering': [
        'Civil Engineering',
        'Electrical/Electronics Engineering',
        'Mechanical Engineering',
        'Mining Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Building',
        'Estate Management',
        'Geography and Planning',
        'Quantity Surveying',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Commercial Law',
        'Islamic Law',
        'Private Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Business Administration',
        'Management Studies'
      ],
      'Faculty of Natural Sciences': [
        'Chemistry',
        'Computer Science',
        'Geology and Mining',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Plant Science and Biotechnology',
        'Zoology'
      ],
      'Faculty of Pharmaceutical Sciences': [
        'Clinical Pharmacy and Pharmacy Practice',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutical Microbiology',
        'Pharmaceutics',
        'Pharmacognosy',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Social Sciences': [
        'Criminology',
        'Economics',
        'Political Science',
        'Psychology',
        'Sociology'
      ],
      'Faculty of Veterinary Medicine': [
        'Veterinary Anatomy',
        'Veterinary Medicine',
        'Veterinary Microbiology',
        'Veterinary Parasitology and Entomology',
        'Veterinary Pathology',
        'Veterinary Pharmacology and Toxicology',
        'Veterinary Physiology and Biochemistry',
        'Veterinary Public Health and Preventive Medicine',
        'Veterinary Surgery and Radiology'
      ]
    }
  },

  'University of Lagos': {
    faculties: {
      'Faculty of Arts': [
        'Creative Arts',
        'English',
        'European Languages and Integration Studies',
        'History and Strategic Studies',
        'Linguistics, African and Asian Studies',
        'Philosophy',
        'Yoruba'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Morbid Anatomy and Forensic Medicine',
        'Nursing',
        'Pharmacology, Therapeutics and Toxicology',
        'Physiology'
      ],
      'Faculty of Business Administration': [
        'Accounting',
        'Actuarial Science and Insurance',
        'Banking and Finance',
        'Business Administration',
        'Industrial Relations and Personnel Management'
      ],
      'Faculty of Clinical Sciences': [
        'Anaesthesia',
        'Clinical Pathology',
        'Community Health and Primary Care',
        'Haematology and Blood Transfusion',
        'Internal Medicine',
        'Medical Microbiology and Parasitology',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Orthopaedic Surgery',
        'Otolaryngology',
        'Paediatrics',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Dental Sciences': [
        'Child Dental Health',
        'Oral and Maxillofacial Surgery and Oral Pathology',
        'Oral Medicine and Radiology',
        'Preventive Dentistry',
        'Restorative Dentistry'
      ],
      'Faculty of Education': [
        'Adult Education',
        'Arts and Social Sciences Education',
        'Educational Administration',
        'Educational Foundations',
        'Human Kinetics and Health Education',
        'Science and Technology Education'
      ],
      'Faculty of Engineering': [
        'Chemical and Petroleum Engineering',
        'Civil and Environmental Engineering',
        'Computer Sciences and Engineering',
        'Electrical and Electronics Engineering',
        'Mechanical Engineering',
        'Metallurgical and Materials Engineering',
        'Petroleum and Gas Engineering',
        'Systems Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Building',
        'Estate Management',
        'Quantity Surveying',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Commercial and Industrial Law',
        'Jurisprudence and International Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Pharmacy': [
        'Clinical Pharmacy and Biopharmacy',
        'Pharmaceutical Chemistry',
        'Pharmaceutical Microbiology',
        'Pharmaceutics and Pharmaceutical Technology',
        'Pharmacognosy',
        'Pharmacology, Therapeutics and Toxicology'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Botany',
        'Cell Biology and Genetics',
        'Chemistry',
        'Computer Science',
        'Geology',
        'Geophysics',
        'Marine Biology',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Social Work',
        'Sociology'
      ]
    }
  },

  'University of Maiduguri': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics',
        'Agricultural Extension',
        'Animal Science',
        'Crop Production',
        'Crop Protection',
        'Fisheries',
        'Forestry and Wildlife',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'Arabic',
        'English',
        'French',
        'Fulfulde',
        'Hausa',
        'History',
        'Islamic Studies',
        'Kanuri',
        'Literature',
        'Linguistics'
      ],
      'Faculty of Dentistry': [
        'Child Dental Health',
        'Oral and Maxillofacial Surgery',
        'Oral Pathology and Oral Medicine',
        'Preventive Dentistry',
        'Restorative Dentistry'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Continuing Education',
        'Curriculum Studies',
        'Education',
        'Educational Foundation',
        'Library Science',
        'Physical and Health Education',
        'Science Education',
        'Social Science Education',
        'Vocational Education'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical Engineering',
        'Environmental Engineering',
        'Food Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Law': [
        'Islamic Law',
        'Private Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Medicine': [
        'Anatomy',
        'Biochemistry',
        'Chemical Pathology',
        'Community Medicine',
        'Dermatology',
        'Family Medicine',
        'Haematology',
        'Internal Medicine',
        'Medical Microbiology',
        'Morbid Anatomy',
        'Neurology',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Orthopaedics',
        'Paediatrics',
        'Pharmacology',
        'Physiology',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Pharmacy': [
        'Clinical Pharmacy and Pharmacy Practice',
        'Pharmaceutical Chemistry',
        'Pharmaceutics',
        'Pharmacognosy',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Environmental Biology',
        'Geology',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Social Sciences': [
        'Criminology and Security Studies',
        'Economics',
        'Geography',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Sociology'
      ],
      'Faculty of Veterinary Medicine': [
        'Veterinary Anatomy',
        'Veterinary Medicine',
        'Veterinary Microbiology',
        'Veterinary Parasitology and Entomology',
        'Veterinary Pathology',
        'Veterinary Pharmacology and Toxicology',
        'Veterinary Physiology and Biochemistry',
        'Veterinary Public Health and Preventive Medicine',
        'Veterinary Surgery and Radiology'
      ]
    }
  },

  'University of Nigeria, Nsukka': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics',
        'Agricultural Extension',
        'Animal Science',
        'Crop Science',
        'Food Science and Technology',
        'Home Science',
        'Nutrition and Dietetics',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'Archaeology and Tourism',
        'English and Literary Studies',
        'Fine and Applied Arts',
        'Foreign Languages and Literature',
        'History and International Studies',
        'Linguistics, Igbo and other Nigerian Languages',
        'Mass Communication',
        'Music',
        'Theatre and Film Studies'
      ],
      'Faculty of Biological Sciences': [
        'Biochemistry',
        'Botany',
        'Combined Biological Sciences',
        'Microbiology',
        'Zoology and Environmental Biology'
      ],
      'Faculty of Business Administration': [
        'Accountancy',
        'Banking and Finance',
        'Business Management',
        'Marketing'
      ],
      'Faculty of Dentistry': [
        'Child Dental Health',
        'Oral and Maxillofacial Surgery',
        'Oral Pathology and Oral Biology',
        'Preventive Dentistry',
        'Restorative Dentistry'
      ],
      'Faculty of Education': [
        'Adult Education and Extra-Mural Studies',
        'Arts Education',
        'Educational Foundations',
        'Health and Physical Education',
        'Library and Information Science',
        'Science Education',
        'Social Science Education',
        'Technology and Vocational Education'
      ],
      'Faculty of Engineering': [
        'Agricultural and Bioresources Engineering',
        'Civil Engineering',
        'Electrical Engineering',
        'Electronic Engineering',
        'Mechanical Engineering',
        'Metallurgical and Materials Engineering'
      ],
      'Faculty of Environmental Studies': [
        'Architecture',
        'Estate Management',
        'Geography',
        'Urban and Regional Planning'
      ],
      'Faculty of Health Sciences and Technology': [
        'Medical Laboratory Science',
        'Medical Radiography and Radiological Sciences',
        'Medical Rehabilitation',
        'Nursing Sciences',
        'Nutrition and Dietetics'
      ],
      'Faculty of Law': [
        'Commercial and Property Law',
        'International Law and Jurisprudence',
        'Private and Public Law',
        'Public and Private Law'
      ],
      'Faculty of Medical Sciences': [
        'Anatomy',
        'Medical Biochemistry',
        'Medical Laboratory Science',
        'Medical Microbiology',
        'Medical Rehabilitation',
        'Nursing Sciences',
        'Physiology',
        'Radiography'
      ],
      'Faculty of Pharmaceutical Sciences': [
        'Clinical Pharmacy and Pharmacy Management',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutical Microbiology and Biotechnology',
        'Pharmaceutics',
        'Pharmacognosy and Environmental Studies',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Physical Sciences': [
        'Computer Science',
        'Geology',
        'Mathematics',
        'Physics and Astronomy',
        'Pure and Industrial Chemistry',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography',
        'Philosophy',
        'Political Science',
        'Psychology',
        'Public Administration and Local Government',
        'Religion and Cultural Studies',
        'Social Work',
        'Sociology/Anthropology'
      ],
      'Faculty of Veterinary Medicine': [
        'Veterinary Anatomy',
        'Veterinary Medicine',
        'Veterinary Microbiology',
        'Veterinary Parasitology and Entomology',
        'Veterinary Pathology',
        'Veterinary Pharmacology and Toxicology',
        'Veterinary Physiology and Biochemistry',
        'Veterinary Public Health and Preventive Medicine',
        'Veterinary Surgery and Radiology'
      ]
    }
  },

  'University of Port Harcourt': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Animal Science',
        'Crop and Soil Science',
        'Fisheries',
        'Forestry and Wildlife Management'
      ],
      'Faculty of Basic Clinical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Microbiology and Parasitology',
        'Pharmacology'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Nursing',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Anaesthesiology',
        'Chemical Pathology',
        'Community Medicine',
        'Internal Medicine',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Orthopaedics and Traumatology',
        'Otolaryngology',
        'Paediatrics',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Dentistry': [
        'Child Dental Health',
        'Oral and Maxillofacial Surgery',
        'Oral Pathology and Oral Biology',
        'Preventive Dentistry',
        'Restorative Dentistry'
      ],
      'Faculty of Education': [
        'Adult and Non-Formal Education',
        'Arts Education',
        'Curriculum Studies and Educational Technology',
        'Educational Foundations',
        'Educational Management',
        'Educational Psychology, Guidance and Counselling',
        'Human Kinetics and Health Education',
        'Library and Information Science',
        'Science Education',
        'Social Sciences Education'
      ],
      'Faculty of Engineering': [
        'Chemical Engineering',
        'Civil Engineering',
        'Electrical/Electronic Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering'
      ],
      'Faculty of Humanities': [
        'English Studies',
        'Fine Arts and Design',
        'Foreign Languages and Literatures',
        'History and Diplomatic Studies',
        'Linguistics and Communication Studies',
        'Music',
        'Philosophy',
        'Religious and Cultural Studies',
        'Theatre and Film Studies'
      ],
      'Faculty of Law': [
        'Commercial and Industrial Law',
        'Jurisprudence and International Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Management',
        'Marketing'
      ],
      'Faculty of Natural and Applied Sciences': [
        'Animal and Environmental Biology',
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Geology',
        'Mathematics',
        'Mathematics and Statistics',
        'Microbiology',
        'Physics',
        'Plant Science and Biotechnology',
        'Pure and Industrial Chemistry'
      ],
      'Faculty of Pharmacy': [
        'Clinical Pharmacy and Management',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutical Microbiology and Biotechnology',
        'Pharmaceutics and Pharmaceutical Technology',
        'Pharmacognosy',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Science': [
        'Animal and Environmental Biology',
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Geology',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Plant Science and Biotechnology',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography and Environmental Management',
        'Political and Administrative Studies',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'University of Uyo': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Animal Science',
        'Crop Science',
        'Fisheries and Aquaculture',
        'Food Science and Technology',
        'Forestry and Natural Environmental Management',
        'Home Economics',
        'Nutrition and Dietetics',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'Communication Arts',
        'English',
        'Efik-Ibibio',
        'French',
        'History and International Studies',
        'Linguistics',
        'Music',
        'Philosophy',
        'Religious and Cultural Studies',
        'Theatre Arts'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Physiology'
      ],
      'Faculty of Business Administration': [
        'Accounting',
        'Banking and Finance',
        'Business Management',
        'Insurance',
        'Marketing'
      ],
      'Faculty of Clinical Sciences': [
        'Community Medicine',
        'Family Medicine',
        'Internal Medicine',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Otolaryngology',
        'Paediatrics',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Education': [
        'Accounting Education',
        'Agricultural Education',
        'Biology Education',
        'Chemistry Education',
        'Computer Science Education',
        'Economics Education',
        'Education and Social Science',
        'Educational Technology and Library Science',
        'English Education',
        'Efik-Ibibio Education',
        'French Education',
        'Geography Education',
        'Guidance and Counselling',
        'Health Education',
        'History Education',
        'Home Economics Education',
        'Mathematics Education',
        'Physics Education',
        'Physical Education',
        'Political Science Education',
        'Pre-Primary and Primary Education',
        'Religious Studies Education',
        'Social Studies Education',
        'Special Education',
        'Technical Education',
        'Vocational Education'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical/Electronics Engineering',
        'Food Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering'
      ],
      'Faculty of Environmental Studies': [
        'Architecture',
        'Building',
        'Estate Management',
        'Fine Arts',
        'Geography and Natural Resources Management',
        'Quantity Surveying',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Natural and Applied Sciences': [
        'Botany and Ecological Studies',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Pharmacy': [
        'Clinical Pharmacy and Biopharmacy',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutical Microbiology',
        'Pharmaceutics and Pharmaceutical Technology',
        'Pharmacognosy and Natural Medicine',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Science': [
        'Botany and Ecological Studies',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography and Regional Planning',
        'Political Science and Public Administration',
        'Psychology',
        'Social Work',
        'Sociology and Anthropology'
      ]
    }
  },

  // STATE UNIVERSITIES
  'Abia State University': {
    faculties: {
      'Faculty of Agriculture and Veterinary Medicine': [
        'Agricultural Economics and Extension',
        'Animal Science and Fisheries',
        'Crop Production and Protection',
        'Food Science and Technology',
        'Soil Science',
        'Veterinary Medicine'
      ],
      'Faculty of Biological and Physical Sciences': [
        'Biochemistry',
        'Botany',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Business Administration': [
        'Accountancy',
        'Banking and Finance',
        'Economics',
        'Management',
        'Marketing'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Business Education',
        'Curriculum and Teacher Education',
        'Educational Administration and Planning',
        'Educational Foundations',
        'Guidance and Counselling',
        'Library and Information Science',
        'Science Education',
        'Social Science Education',
        'Vocational Education'
      ],
      'Faculty of Engineering': [
        'Computer Engineering',
        'Electrical/Electronics Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Building Technology',
        'Environmental Resource Management',
        'Estate Management',
        'Fine Arts',
        'Geography and Planning',
        'Urban and Regional Planning'
      ],
      'Faculty of Humanities and Social Sciences': [
        'English Language and Literature',
        'French',
        'History and International Relations',
        'Linguistics and Communication Studies',
        'Mass Communication',
        'Political Science',
        'Public Administration',
        'Religious Studies',
        'Sociology'
      ],
      'Faculty of Law': [
        'Commercial Law',
        'International Law and Jurisprudence',
        'Private Law',
        'Public Law'
      ],
      'Faculty of Medicine and Health Sciences': [
        'Anatomy',
        'Medical Laboratory Science',
        'Medicine and Surgery',
        'Nursing Science',
        'Optometry',
        'Physiology',
        'Public Health'
      ]
    }
  },

  'Adamawa State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Agronomy',
        'Animal Production',
        'Crop Protection',
        'Fisheries and Aquaculture',
        'Forestry and Wildlife Management',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'English Language',
        'History',
        'Mass Communication'
      ],
      'Faculty of Education': [
        'Arts and Social Science Education',
        'Continuing Education and Extension Services',
        'Science Education'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Business Administration',
        'Economics',
        'Geography',
        'Political Science',
        'Public Administration'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Geography',
        'Industrial Chemistry',
        'Mathematics',
        'Physics',
        'Pure Chemistry'
      ]
    }
  },

  'Adekunle Ajasin University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics',
        'Agricultural Extension and Rural Development',
        'Agronomy',
        'Animal Science',
        'Fisheries and Aquaculture',
        'Food Science and Technology',
        'Forestry and Wildlife Management'
      ],
      'Faculty of Arts': [
        'English Studies',
        'History and International Studies',
        'Linguistics and Languages',
        'Mass Communication',
        'Performing Arts',
        'Philosophy',
        'Religious Studies',
        'Yoruba'
      ],
      'Faculty of Education': [
        'Adult Education',
        'Arts Education',
        'Educational Management',
        'Guidance and Counselling',
        'Human Kinetics',
        'Library and Information Science',
        'Science Education',
        'Social Science Education',
        'Technical Education'
      ],
      'Faculty of Law': [
        'Business Law',
        'Jurisprudence and International Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Environmental Biology and Fisheries',
        'Geology',
        'Industrial Chemistry',
        'Industrial Mathematics',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Plant Science and Biotechnology',
        'Statistics'
      ],
      'Faculty of Social and Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Criminology and Security Studies',
        'Economics',
        'Geography and Planning Sciences',
        'Political Science and Public Administration',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'Akwa Ibom State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Agricultural Engineering',
        'Animal Science',
        'Crop Science',
        'Fisheries and Aquaculture',
        'Food Science and Technology',
        'Forestry and Wildlife',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'English',
        'History and International Studies',
        'Linguistics',
        'Mass Communication',
        'Music',
        'Performing Arts',
        'Philosophy',
        'Religious and Cultural Studies',
        'Theatre Arts'
      ],
      'Faculty of Biological Sciences': [
        'Biochemistry',
        'Biology',
        'Botany',
        'Genetics and Biotechnology',
        'Microbiology',
        'Zoology'
      ],
      'Faculty of Business Administration': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Business Education',
        'Curriculum Studies',
        'Education Foundations',
        'Educational Technology',
        'Guidance and Counselling',
        'Integrated Science Education',
        'Library Science',
        'Science Education',
        'Social Science Education',
        'Vocational Education'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Chemical/Petrochemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical/Electronic Engineering',
        'Marine Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Environmental Studies': [
        'Architecture',
        'Building',
        'Estate Management',
        'Fine Arts',
        'Geography and Regional Planning',
        'Quantity Surveying',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Natural and Applied Sciences': [
        'Chemistry',
        'Computer Science',
        'Geology',
        'Mathematics',
        'Physics',
        'Statistics'
      ],
      'Faculty of Physical Sciences': [
        'Chemistry',
        'Computer Science',
        'Geology',
        'Mathematics',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Mass Communication',
        'Political Science',
        'Public Administration',
        'Sociology and Anthropology'
      ]
    }
  },

  'Ambrose Alli University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Animal Science',
        'Crop Science',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'English',
        'History and International Studies',
        'Modern Languages',
        'Philosophy',
        'Religious Management and Cultural Studies',
        'Theatre and Media Arts'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Community Medicine and Primary Health Care',
        'Internal Medicine',
        'Obstetrics and Gynaecology',
        'Paediatrics',
        'Pathology',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Education': [
        'Curriculum and Instruction',
        'Educational Foundations and Management',
        'Guidance and Counselling',
        'Physical and Health Education',
        'Technical Education',
        'Vocational and Technical Education'
      ],
      'Faculty of Engineering and Technology': [
        'Civil Engineering',
        'Electrical/Electronics Engineering',
        'Industrial and Production Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Building',
        'Fine and Applied Arts',
        'Geography and Environmental Management'
      ],
      'Faculty of Law': [
        'Business Law',
        'Jurisprudence and International Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Life Sciences': [
        'Botany',
        'Microbiology',
        'Zoology'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Public Administration'
      ],
      'Faculty of Natural Sciences': [
        'Chemistry',
        'Computer Science',
        'Industrial Chemistry',
        'Mathematics',
        'Physics'
      ],
      'Faculty of Physical Sciences': [
        'Chemistry',
        'Computer Science',
        'Industrial Chemistry',
        'Mathematics',
        'Physics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography and Environmental Management',
        'Political Science',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'Anambra State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Agronomy',
        'Animal Science',
        'Crop Science',
        'Fisheries and Aquaculture',
        'Food Science and Technology',
        'Forestry and Wildlife Management',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'English Language and Literature',
        'Fine and Applied Arts',
        'History and International Studies',
        'Igbo Language and Linguistics',
        'Music',
        'Philosophy',
        'Religious Studies',
        'Theatre Arts'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Physiology'
      ],
      'Faculty of Biosciences': [
        'Applied Biochemistry',
        'Applied Microbiology and Brewing',
        'Botany',
        'Parasitology and Entomology',
        'Zoology'
      ],
      'Faculty of Education': [
        'Adult Education',
        'Arts Education',
        'Educational Foundations',
        'Guidance and Counselling',
        'Human Kinetics and Health Education',
        'Library and Information Science',
        'Science Education',
        'Social Science Education',
        'Vocational and Technical Education'
      ],
      'Faculty of Engineering': [
        'Agricultural and Bioresources Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Electrical and Electronic Engineering',
        'Mechanical Engineering',
        'Metallurgical and Materials Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Building',
        'Environmental Management',
        'Estate Management',
        'Fine and Applied Arts',
        'Geography and Meteorology',
        'Quantity Surveying',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accountancy',
        'Banking and Finance',
        'Business Administration',
        'Cooperative Economics and Management',
        'Entrepreneurship',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Medicine': [
        'Anaesthesiology',
        'Chemical Pathology',
        'Community Medicine',
        'Dermatology',
        'Family Medicine',
        'Haematology and Immunology',
        'Internal Medicine',
        'Medical Microbiology and Parasitology',
        'Morbid Anatomy',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Orthopaedic Surgery',
        'Otolaryngology',
        'Paediatrics',
        'Pharmacology and Therapeutics',
        'Physiological Medicine',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Pharmaceutical Sciences': [
        'Clinical Pharmacy and Pharmacy Management',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutical Microbiology and Biotechnology',
        'Pharmaceutics',
        'Pharmacognosy and Traditional Medicine',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Physical Sciences': [
        'Computer Science',
        'Geological Sciences',
        'Mathematics',
        'Physics and Industrial Physics',
        'Pure and Industrial Chemistry',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Criminology and Security Studies',
        'Economics',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Public Administration',
        'Sociology/Anthropology'
      ]
    }
  },

  'Bauchi State University': {
    faculties: {
      'Faculty of Arts and Education': [
        'Arabic',
        'English',
        'Hausa',
        'Islamic Studies',
        'Literature'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Zoology'
      ],
      'Faculty of Social and Management Sciences': [
        'Accounting',
        'Business Administration',
        'Economics',
        'Political Science',
        'Public Administration',
        'Sociology'
      ]
    }
  },

  'Benue State University': {
    faculties: {
      'Faculty of Arts': [
        'English',
        'French',
        'History',
        'Linguistics',
        'Philosophy',
        'Religious Studies',
        'Theatre Arts'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Business Education',
        'Curriculum and Teaching',
        'Educational Foundation',
        'Guidance and Counselling',
        'Human Kinetics',
        'Library and Information Science',
        'Science Education',
        'Social Science Education',
        'Vocational and Technical Education'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Civil Engineering',
        'Electrical Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Geography',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Commercial Law',
        'Private Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Business Management',
        'Public Administration'
      ],
      'Faculty of Science': [
        'Biology',
        'Chemistry',
        'Computer Science',
        'Industrial Chemistry',
        'Mathematics',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'Borno State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Agronomy',
        'Animal Science',
        'Fisheries',
        'Forestry and Wildlife Management',
        'Soil Science'
      ],
      'Faculty of Arts, Social and Management Sciences': [
        'Accounting',
        'Business Administration',
        'Economics',
        'English',
        'Geography',
        'History',
        'Islamic Studies',
        'Mass Communication',
        'Political Science',
        'Public Administration',
        'Sociology'
      ],
      'Faculty of Education': [
        'Arts and Social Science Education',
        'Science Education'
      ],
      'Faculty of Law': [
        'Public Law',
        'Private Law'
      ],
      'Faculty of Science': [
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Physics',
        'Statistics'
      ]
    }
  },

  'Cross River State University of Science & Technology': {
    faculties: {
      'Faculty of Agriculture and Forestry': [
        'Agricultural Economics and Extension',
        'Agricultural Engineering',
        'Animal Science',
        'Crop Science',
        'Fisheries and Aquaculture',
        'Food Science and Technology',
        'Forestry and Wildlife Management',
        'Soil Science'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Physiology'
      ],
      'Faculty of Communication Technology': [
        'Computer Science',
        'Information Technology',
        'Mass Communication'
      ],
      'Faculty of Education': [
        'Business Education',
        'Curriculum Studies',
        'Educational Administration and Planning',
        'Educational Foundation',
        'Guidance and Counselling',
        'Library Science',
        'Science Education',
        'Technical Education',
        'Vocational Education'
      ],
      'Faculty of Engineering': [
        'Chemical Engineering',
        'Civil Engineering',
        'Electrical/Electronics Engineering',
        'Mechanical Engineering',
        'Wood Technology Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Estate Management',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'Faculty of Humanities': [
        'English',
        'History and International Studies',
        'Linguistics',
        'Philosophy',
        'Religious Studies'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Natural Sciences': [
        'Biological Sciences',
        'Chemistry',
        'Mathematics',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography and Environmental Science',
        'Political Science',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'Delta State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics',
        'Agricultural Extension',
        'Animal Science',
        'Crop Science',
        'Fisheries',
        'Food Science and Technology',
        'Forestry and Wildlife',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'English and Literary Studies',
        'Fine and Applied Arts',
        'French',
        'History and International Studies',
        'Linguistics',
        'Music',
        'Philosophy',
        'Religious Studies',
        'Theatre Arts'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Nursing Science',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Community Medicine',
        'Internal Medicine',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Otolaryngology',
        'Paediatrics',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Business Education',
        'Educational Administration and Policy Studies',
        'Educational Foundations',
        'Guidance and Counselling',
        'Health and Safety Education',
        'Human Kinetics and Sports Science',
        'Library and Information Science',
        'Science Education',
        'Social Science Education',
        'Technical Education',
        'Vocational Education'
      ],
      'Faculty of Engineering': [
        'Chemical Engineering',
        'Civil Engineering',
        'Electrical and Electronic Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Estate Management',
        'Fine Arts',
        'Quantity Surveying',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Business Law',
        'Commercial and Industrial Law',
        'Jurisprudence and International Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Pharmacy': [
        'Clinical Pharmacy and Pharmacy Practice',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutical Microbiology',
        'Pharmaceutics and Pharmaceutical Technology',
        'Pharmacognosy',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Physical Sciences': [
        'Chemistry',
        'Computer Science',
        'Geology',
        'Industrial Chemistry',
        'Industrial Mathematics',
        'Mathematics',
        'Physics',
        'Statistics'
      ],
      'Faculty of Science': [
        'Animal and Environmental Biology',
        'Biochemistry',
        'Botany',
        'Chemistry',
        'Computer Science',
        'Geology',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Plant Science and Biotechnology',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography and Regional Planning',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Social Work',
        'Sociology'
      ]
    }
  },

  'Ebonyi State University': {
    faculties: {
      'Faculty of Agriculture and Natural Resources Management': [
        'Agricultural Economics and Extension',
        'Animal Science',
        'Crop and Landscape Management',
        'Fisheries and Aquaculture',
        'Food Science and Technology',
        'Soil and Environmental Management'
      ],
      'Faculty of Arts': [
        'English Language and Literature',
        'History and International Relations',
        'Linguistics and Nigerian Languages',
        'Philosophy',
        'Religious Studies'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Physiology'
      ],
      'Faculty of Biological Sciences': [
        'Applied Biology',
        'Applied Microbiology',
        'Biotechnology'
      ],
      'Faculty of Clinical Medicine': [
        'Community Medicine',
        'Internal Medicine',
        'Obstetrics and Gynaecology',
        'Paediatrics',
        'Surgery'
      ],
      'Faculty of Education': [
        'Arts and Social Sciences Education',
        'Business Education',
        'Educational Administration',
        'Educational Foundations',
        'Guidance and Counselling',
        'Human Kinetics and Health Education',
        'Science Education',
        'Vocational and Technical Education'
      ],
      'Faculty of Health Sciences and Technology': [
        'Medical Laboratory Science',
        'Nursing Science',
        'Public Health'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accountancy',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Physical Sciences': [
        'Computer Science',
        'Geology and Exploration Geophysics',
        'Industrial Chemistry',
        'Industrial Mathematics',
        'Industrial Physics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Sociology and Anthropology'
      ]
    }
  },

  'Ekiti State University': {
    faculties: {
      'Faculty of Agricultural Sciences': [
        'Agricultural Economics and Extension Services',
        'Animal Production and Health Sciences',
        'Crop, Soil and Environmental Science',
        'Fisheries and Aquaculture Management',
        'Food Science and Technology',
        'Forestry, Wildlife and Fisheries Management'
      ],
      'Faculty of Arts': [
        'English',
        'French',
        'History and International Studies',
        'Linguistics and Nigerian Languages',
        'Philosophy',
        'Religious Studies',
        'Theatre and Media Arts'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Nursing Science',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Community Medicine',
        'Internal Medicine',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Otolaryngology',
        'Paediatrics',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Educational Technology and Library Science',
        'Human Kinetics and Health Education',
        'Science Education',
        'Social Science Education',
        'Vocational and Technical Education'
      ],
      'Faculty of Engineering': [
        'Civil Engineering',
        'Computer Engineering',
        'Electrical and Electronics Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Law': [
        'Business Law',
        'Jurisprudence and International Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Insurance',
        'Marketing'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Geology',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Plant Science and Biotechnology',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography and Planning Sciences',
        'Political Science',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'Enugu State University of Science and Technology': {
    faculties: {
      'Faculty of Agricultural and Natural Resources Management': [
        'Agricultural Economics and Extension',
        'Agronomy and Ecological Management',
        'Animal Science and Fisheries Management',
        'Food Science and Technology'
      ],
      'Faculty of Applied and Natural Sciences': [
        'Applied Biochemistry',
        'Applied Biology and Biotechnology',
        'Applied Microbiology and Brewing',
        'Computer and Information Science',
        'Industrial Chemistry',
        'Industrial Mathematics/Statistics',
        'Industrial Physics'
      ],
      'Faculty of Education': [
        'Agricultural Education',
        'Business Education',
        'Computer Education',
        'Education Administration and Supervision',
        'Educational Foundation',
        'Guidance and Counselling',
        'Health and Physical Education',
        'Home Economics and Hospitality Management Education',
        'Industrial Technical Education',
        'Library and Information Science',
        'Science Education',
        'Technology and Vocational Education'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical and Electronic Engineering',
        'Mechanical and Aerospace Engineering',
        'Metallurgical and Materials Engineering',
        'Polymer and Textile Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Building Technology',
        'Estate Management',
        'Geography and Meteorology',
        'Quantity Surveying',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accountancy',
        'Banking and Finance',
        'Business Administration',
        'Cooperative and Rural Development',
        'Economics',
        'Entrepreneurship',
        'Marketing',
        'Mass Communication',
        'Public Administration'
      ],
      'Faculty of Medicine': [
        'Anaesthesiology',
        'Chemical Pathology',
        'Community Medicine',
        'Dermatology',
        'Family Medicine',
        'Haematology and Immunology',
        'Internal Medicine',
        'Medical Microbiology and Parasitology',
        'Morbid Anatomy',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Orthopaedic Surgery',
        'Otolaryngology',
        'Paediatrics',
        'Pharmacology and Therapeutics',
        'Physiological Medicine',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Pharmaceutical Sciences': [
        'Clinical Pharmacy and Pharmacy Management',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutical Microbiology and Biotechnology',
        'Pharmaceutics',
        'Pharmacognosy and Traditional Medicine',
        'Pharmacology and Toxicology'
      ]
    }
  },

  'Gombe State University': {
    faculties: {
      'Faculty of Arts': [
        'English',
        'Hausa',
        'History',
        'Islamic Studies'
      ],
      'Faculty of Education': [
        'Arts and Social Science Education',
        'Science Education'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social and Management Sciences': [
        'Accounting',
        'Business Administration',
        'Economics',
        'Political Science',
        'Public Administration',
        'Sociology'
      ]
    }
  },

  'Imo State University': {
    faculties: {
      'Faculty of Agriculture and Veterinary Medicine': [
        'Agricultural Economics',
        'Agricultural Extension and Rural Development',
        'Animal Science and Fisheries',
        'Crop Science and Biotechnology',
        'Food Science and Technology',
        'Soil Science and Environment',
        'Veterinary Medicine'
      ],
      'Faculty of Business Administration': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Insurance and Actuarial Science',
        'Management',
        'Marketing'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Curriculum Studies',
        'Educational Foundations',
        'Educational Technology',
        'Guidance and Counselling',
        'Library and Information Science',
        'Science Education',
        'Social Science Education'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Electrical and Electronic Engineering',
        'Food Processing Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Building',
        'Estate Management',
        'Fine and Applied Arts',
        'Geography and Environmental Management',
        'Quantity Surveying',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'Faculty of Health Sciences': [
        'Medical Laboratory Science',
        'Nursing Science',
        'Nutrition and Dietetics',
        'Public Health'
      ],
      'Faculty of Humanities': [
        'English and Literary Studies',
        'French',
        'History and International Studies',
        'Igbo',
        'Linguistics',
        'Philosophy',
        'Religious Studies',
        'Theatre Arts'
      ],
      'Faculty of Law': [
        'Commercial and Industrial Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Medicine': [
        'Anaesthesia',
        'Anatomy',
        'Biochemistry',
        'Chemical Pathology',
        'Community Medicine',
        'Dermatology',
        'Haematology',
        'Internal Medicine',
        'Medical Microbiology',
        'Morbid Anatomy',
        'Neurology',
        'Obstetrics and Gynaecology',
        'Ophthalmology',
        'Orthopaedics',
        'Otolaryngology',
        'Paediatrics',
        'Pathology',
        'Pharmacology',
        'Physiology',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Physical Sciences': [
        'Chemistry',
        'Computer Science',
        'Geology',
        'Industrial Chemistry',
        'Mathematics',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography and Environmental Management',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'Kaduna State University': {
    faculties: {
      'Faculty of Arts': [
        'Arabic',
        'English and Drama',
        'French',
        'Hausa',
        'History',
        'Islamic Studies',
        'Nigerian Languages and Linguistics'
      ],
      'Faculty of Education': [
        'Education',
        'Library and Information Science'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Biological Sciences',
        'Chemistry',
        'Computer Science',
        'Geography',
        'Geology',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Accounting',
        'Business Administration',
        'Economics',
        'Geography',
        'Mass Communication',
        'Political Science',
        'Sociology'
      ]
    }
  },

  'Kano State University of Science and Technology': {
    faculties: {
      'Faculty of Agriculture and Agricultural Technology': [
        'Agricultural Economics and Extension',
        'Agronomy',
        'Animal Science',
        'Crop Protection',
        'Food Science and Technology',
        'Forestry and Wildlife Management',
        'Soil Science'
      ],
      'Faculty of Computing and Mathematical Sciences': [
        'Computer Science',
        'Information and Communication Technology',
        'Mathematics'
      ],
      'Faculty of Earth and Environmental Sciences': [
        'Architecture',
        'Building',
        'Environmental Management',
        'Estate Management',
        'Geography',
        'Geology',
        'Quantity Surveying',
        'Urban and Regional Planning'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Electrical Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Science': [
        'Applied Biology',
        'Applied Chemistry',
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Microbiology',
        'Physics'
      ]
    }
  },

  'Kogi State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Animal Production',
        'Crop Production',
        'Fisheries and Aquaculture',
        'Food Science and Technology',
        'Forestry',
        'Home Science'
      ],
      'Faculty of Arts and Humanities': [
        'Arabic Language and Literature',
        'English Language and Literature',
        'History and International Studies',
        'Islamic Studies',
        'Philosophy',
        'Theatre Arts'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Curriculum and Instruction',
        'Educational Foundations',
        'Human Kinetics and Health Education',
        'Library and Information Science',
        'Science Education',
        'Social Science Education'
      ],
      'Faculty of Law': [
        'Commercial Law',
        'Islamic Law',
        'Private Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Public Administration'
      ],
      'Faculty of Natural Sciences': [
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Geography and Planning',
        'Geology',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Plant Sciences',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Mass Communication',
        'Political Science',
        'Sociology'
      ]
    }
  },

  'Kwara State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Rural Sociology',
        'Animal Production',
        'Biosystems and Agricultural Engineering',
        'Crop Production',
        'Food Science and Technology',
        'Home Economics and Food Science',
        'Plant Biology'
      ],
      'Faculty of Education': [
        'Business Education',
        'Early Childhood and Primary Education',
        'Human Kinetics',
        'Library and Information Science',
        'Special Education'
      ],
      'Faculty of Engineering and Technology': [
        'Aerospace Engineering',
        'Agricultural Engineering',
        'Biomedical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical/Electronics Engineering',
        'Food Engineering',
        'Materials Science and Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Humanities, Management and Social Sciences': [
        'Accounting',
        'Arabic',
        'Banking and Finance',
        'Business Administration',
        'Christian Religious Studies',
        'Economics',
        'English and Literary Studies',
        'French',
        'Geography',
        'History and International Relations',
        'Islamic Studies',
        'Mass Communication',
        'Performing Arts',
        'Political Science',
        'Psychology',
        'Public Administration',
        'Sociology',
        'Tourism and Hospitality Management',
        'Visual and Performing Arts',
        'Yoruba'
      ],
      'Faculty of Information and Communication Technology': [
        'Computer Science',
        'Cyber Security',
        'Information and Communication Science',
        'Library and Information Science'
      ],
      'Faculty of Pure and Applied Sciences': [
        'Biochemistry',
        'Chemistry',
        'Geology and Mineral Sciences',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Plant and Environmental Biology',
        'Statistics',
        'Zoology'
      ]
    }
  },

  'Lagos State University': {
    faculties: {
      'Faculty of Arts': [
        'African Languages, Literature and Communication Arts',
        'English',
        'European Languages and Integration Studies',
        'History and International Studies',
        'Islamic Studies',
        'Philosophy',
        'Yoruba'
      ],
      'Faculty of Education': [
        'Arabic Education',
        'Biology Education',
        'Business Education',
        'Chemistry Education',
        'Christian Religious Studies Education',
        'Computer Science Education',
        'Economics Education',
        'English Education',
        'French Education',
        'Geography Education',
        'Guidance and Counselling',
        'Health Education',
        'History Education',
        'Home Economics Education',
        'Islamic Studies Education',
        'Mathematics Education',
        'Measurement and Evaluation',
        'Music Education',
        'Physics Education',
        'Political Science Education',
        'Social Studies Education',
        'Technical Education',
        'Yoruba Education'
      ],
      'Faculty of Engineering': [
        'Aerospace Engineering',
        'Chemical and Polymer Engineering',
        'Civil and Construction Engineering',
        'Computer Engineering',
        'Electronic and Computer Engineering',
        'Mechanical Engineering',
        'Petroleum and Gas Engineering'
      ],
      'Faculty of Law': [
        'Islamic Law',
        'Jurisprudence and International Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Industrial Relations and Personnel Management',
        'Insurance',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Botany',
        'Chemistry',
        'Computer Science',
        'Fisheries',
        'Geology',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Zoology'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography and Planning',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'Nasarawa State University': {
    faculties: {
      'Faculty of Administration': [
        'Accounting',
        'Business Administration',
        'Public Administration'
      ],
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Agronomy',
        'Animal Science',
        'Fisheries',
        'Forestry and Wildlife Management',
        'Home Science and Management',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'Arabic Studies',
        'English',
        'French',
        'Hausa',
        'History',
        'Islamic Studies',
        'Theatre and Cultural Studies'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Educational Foundations',
        'Science Education'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Estate Management',
        'Geography',
        'Quantity Surveying',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'Private Law',
        'Public Law'
      ],
      'Faculty of Natural and Applied Sciences': [
        'Biochemistry',
        'Biological Sciences',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Mass Communication',
        'Political Science',
        'Sociology'
      ]
    }
  },

  'Niger Delta University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Rural Sociology',
        'Agricultural Extension and Rural Development',
        'Animal Science',
        'Crop and Soil Science',
        'Fisheries and Aquatic Studies',
        'Food Science and Technology',
        'Forestry and Wildlife'
      ],
      'Faculty of Arts': [
        'English and Literary Studies',
        'Fine and Applied Arts',
        'History and Diplomacy',
        'Philosophy',
        'Religious Studies',
        'Theatre Arts'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Nursing Science',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Clinical Sciences',
        'Community Medicine',
        'Internal Medicine',
        'Obstetrics and Gynaecology',
        'Paediatrics',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Educational Foundations',
        'Science Education',
        'Social Science Education',
        'Vocational and Industrial Education'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Electrical/Electronic Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering'
      ],
      'Faculty of Law': [
        'Business Law',
        'Jurisprudence and International Law',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accountancy',
        'Banking and Finance',
        'Business Administration',
        'Insurance',
        'Marketing'
      ],
      'Faculty of Nursing': [
        'Mental Health/Psychiatric Nursing',
        'Maternal and Child Health Nursing',
        'Medical/Surgical Nursing',
        'Community Health Nursing'
      ],
      'Faculty of Pharmacy': [
        'Clinical Pharmacy and Pharmacy Practice',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutical Microbiology and Biotechnology',
        'Pharmaceutics and Pharmaceutical Technology',
        'Pharmacognosy and Herbal Medicine',
        'Pharmacology and Toxicology'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Biological Sciences',
        'Chemistry',
        'Computer Science',
        'Environmental Management and Toxicology',
        'Geology',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography and Environmental Management',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Sociology and Anthropology'
      ]
    }
  },

  'Ogun State University': {
    faculties: {
      'Faculty of Science': [
        'Biochemistry',
        'Botany',
        'Chemistry',
        'Computer Science',
        'Geology',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Social Sciences': [
        'Accounting',
        'Business Administration',
        'Economics',
        'Geography and Regional Planning',
        'Political Science',
        'Sociology'
      ],
      'Faculty of Education': [
        'Counselling and Human Development Studies',
        'Educational Foundations and Management',
        'Educational Technology',
        'Health and Safety Education',
        'Human Kinetics and Health Education',
        'Science and Technology Education',
        'Social Science Education'
      ],
      'Faculty of Engineering': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical and Electronics Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering'
      ],
      'Faculty of Environmental Design and Management': [
        'Architecture',
        'Estate Management',
        'Quantity Surveying',
        'Urban and Regional Planning'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Nursing Science',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Community Medicine and Primary Care',
        'Medicine',
        'Obstetrics and Gynaecology',
        'Paediatrics',
        'Psychiatry',
        'Surgery'
      ],
      'Faculty of Pharmacy': [
        'Clinical Pharmacy and Pharmacy Practice',
        'Pharmaceutical Chemistry',
        'Pharmaceutics',
        'Pharmacognosy',
        'Pharmacology'
      ],
      'Faculty of Arts': [
        'English',
        'French',
        'History and Diplomatic Studies',
        'Linguistics and Nigerian Languages',
        'Philosophy',
        'Religious Studies',
        'Theatre Arts',
        'Yoruba'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Agricultural Sciences': [
        'Animal Production and Health',
        'Crop Production',
        'Fisheries and Wildlife Management',
        'Food Science and Technology',
        'Home Science and Management'
      ]
    }
  },

  'Ondo State University of Science and Technology': {
    faculties: {
      'Faculty of Agriculture, Engineering and Science': [
        'Agricultural Economics',
        'Agricultural Extension and Rural Sociology',
        'Animal Production and Health',
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Crop Production and Soil Science',
        'Electrical/Electronics Engineering',
        'Fisheries and Aquaculture',
        'Food Science and Technology',
        'Forestry and Wildlife Management',
        'Mathematics',
        'Mechanical Engineering',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'Faculty of Arts': [
        'English',
        'History',
        'Philosophy',
        'Religious Studies'
      ],
      'Faculty of Education': [
        'Biology Education',
        'Chemistry Education',
        'Computer Science Education',
        'Economics Education',
        'English Education',
        'Geography Education',
        'Guidance and Counselling',
        'History Education',
        'Library and Information Science',
        'Mathematics Education',
        'Physics Education',
        'Political Science Education'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Public Administration'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'Osun State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Animal Science',
        'Agronomy',
        'Fisheries and Wildlife Management',
        'Food Science and Technology'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Counsellor Education',
        'Educational Management',
        'Human Kinetics and Health Education',
        'Science Education',
        'Social Sciences Education'
      ],
      'Faculty of Engineering': [
        'Civil Engineering',
        'Electrical/Electronics Engineering',
        'Mechanical Engineering'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography',
        'Political Science',
        'Sociology'
      ],
      'Faculty of Basic and Applied Sciences': [
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Plant Biology',
        'Statistics',
        'Zoology'
      ],
      'Faculty of Humanities and Culture': [
        'English and International Studies',
        'French and International Studies',
        'History and International Studies',
        'Linguistics and Communication Studies',
        'Philosophy',
        'Religious Studies',
        'Yoruba'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Entrepreneurship',
        'Marketing'
      ]
    }
  },

  'Plateau State University': {
    faculties: {
      'Faculty of Arts': [
        'English',
        'History and International Studies',
        'Theatre Arts'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Business Management',
        'Economics'
      ],
      'Faculty of Natural Sciences': [
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics'
      ],
      'Faculty of Social Sciences': [
        'Geography',
        'Mass Communication',
        'Political Science',
        'Sociology'
      ]
    }
  },

  'Rivers State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural and Applied Economics',
        'Agricultural Extension and Rural Development',
        'Animal Science',
        'Crop/Soil Science',
        'Fisheries and Aquatic Environment',
        'Food Science and Technology',
        'Forestry and Environment'
      ],
      'Faculty of Basic Clinical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Nursing Science',
        'Physiology'
      ],
      'Faculty of Basic Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Physiology'
      ],
      'Faculty of Clinical Sciences': [
        'Community Medicine',
        'Internal Medicine',
        'Obstetrics and Gynaecology',
        'Paediatrics',
        'Psychiatry',
        'Radiology',
        'Surgery'
      ],
      'Faculty of Education': [
        'Adult Education',
        'Agricultural Education',
        'Business Education',
        'Educational Foundations',
        'Educational Management',
        'Guidance and Counselling',
        'Health and Safety Education',
        'Home Economics and Hospitality Management Education',
        'Human Kinetics and Health Education',
        'Science Education',
        'Technical and Science Education',
        'Vocational and Technical Education'
      ],
      'Faculty of Engineering': [
        'Agricultural and Environmental Engineering',
        'Chemical/Petrochemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical Engineering',
        'Marine Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Estate Management',
        'Quantity Surveying',
        'Surveying and Geomatics',
        'Urban and Regional Planning'
      ],
      'Faculty of Humanities': [
        'English and Literature in English',
        'French',
        'History and International Diplomacy',
        'Philosophy',
        'Religious Studies',
        'Theatre Arts'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management Sciences': [
        'Accountancy',
        'Banking and Finance',
        'Business Administration',
        'Hospitality Management and Tourism',
        'Marketing',
        'Office and Information Management'
      ],
      'Faculty of Science': [
        'Applied and Environmental Biology',
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Geology',
        'Mathematics',
        'Medical Laboratory Science',
        'Microbiology',
        'Physics',
        'Plant Science and Biotechnology',
        'Statistics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Geography and Environmental Management',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'Sokoto State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics',
        'Agricultural Extension and Rural Sociology',
        'Agronomy',
        'Animal Science',
        'Crop Protection',
        'Fisheries and Aquaculture',
        'Forestry and Wildlife Management',
        'Home Economics and Management',
        'Soil Science'
      ],
      'Faculty of Arts and Social Sciences': [
        'Arabic',
        'English',
        'Geography',
        'Hausa',
        'History',
        'Islamic Studies',
        'Political Science',
        'Sociology'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Curriculum Studies',
        'Educational Foundations',
        'Science Education',
        'Vocational Education'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ]
    }
  },

  'Taraba State University': {
    faculties: {
      'Faculty of Agriculture': [
        'Agricultural Economics and Extension',
        'Agronomy',
        'Animal Science',
        'Fisheries and Aquaculture',
        'Forestry and Wildlife Management',
        'Soil Science'
      ],
      'Faculty of Arts': [
        'English Language',
        'History'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Science Education'
      ],
      'Faculty of Science': [
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Physics'
      ],
      'Faculty of Social and Management Sciences': [
        'Accounting',
        'Business Administration',
        'Economics',
        'Political Science',
        'Sociology'
      ]
    }
  },

  'Yobe State University': {
    faculties: {
      'Faculty of Arts and Education': [
        'Arabic',
        'Education',
        'English',
        'Hausa',
        'Islamic Studies'
      ],
      'Faculty of Science': [
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Physics'
      ],
      'Faculty of Social and Management Sciences': [
        'Accounting',
        'Business Administration',
        'Economics',
        'Geography',
        'Political Science',
        'Sociology'
      ]
    }
  },

  'Zamfara State University': {
    faculties: {
      'Faculty of Arts': [
        'Arabic',
        'English',
        'Hausa',
        'History',
        'Islamic Studies'
      ],
      'Faculty of Education': [
        'Arts Education',
        'Science Education'
      ],
      'Faculty of Science': [
        'Applied Chemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Physics'
      ],
      'Faculty of Social Sciences': [
        'Accounting',
        'Economics',
        'Political Science',
        'Sociology'
      ]
    }
  },

  // PRIVATE UNIVERSITIES
  'Afe Babalola University': {
    faculties: {
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Sciences': [
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Geology',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'Faculty of Social and Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'International Relations',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Public Administration',
        'Sociology'
      ],
      'Faculty of Engineering': [
        'Aerospace Engineering',
        'Agricultural Engineering',
        'Biomedical Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical/Electronics Engineering',
        'Information and Communication Technology',
        'Mechanical Engineering',
        'Mechatronics Engineering',
        'Petroleum Engineering'
      ],
      'Faculty of Medicine and Health Sciences': [
        'Anatomy',
        'Medicine and Surgery',
        'Nursing Science',
        'Physiology',
        'Public Health'
      ]
    }
  },

  'American University of Nigeria': {
    faculties: {
      'School of Arts and Sciences': [
        'Communication and Multimedia Design',
        'Computer Science',
        'English',
        'Information Systems',
        'Natural and Environmental Sciences',
        'Politics and International Studies',
        'Software Engineering'
      ],
      'School of Business and Entrepreneurship': [
        'Accounting',
        'Business Administration',
        'Finance',
        'Management',
        'Marketing'
      ],
      'School of Information Technology and Communications': [
        'Computer Science',
        'Information Systems',
        'Software Engineering',
        'Telecommunications and Wireless Technology'
      ]
    }
  },

  'Babcock University': {
    faculties: {
      'Babcock Business School': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Information Resources Management',
        'International Law and Diplomacy',
        'Marketing',
        'Mass Communication',
        'Political Science',
        'Public Administration'
      ],
      'College of Health and Medical Sciences': [
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Medicine and Surgery',
        'Nursing Science',
        'Nutrition and Dietetics',
        'Physiology',
        'Public Health'
      ],
      'School of Agriculture and Industrial Technology': [
        'Agricultural Economics',
        'Agricultural Extension and Rural Sociology',
        'Agronomy',
        'Animal Science',
        'Food Science and Technology'
      ],
      'School of Basic and Applied Sciences': [
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'School of Education and Humanities': [
        'Christian Religious Studies',
        'Education',
        'English and Literary Studies',
        'French',
        'Guidance and Counselling',
        'History and International Studies',
        'Library and Information Science',
        'Music',
        'Philosophy',
        'Religious Studies'
      ],
      'School of Engineering and Technology': [
        'Agricultural Engineering',
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical/Electronics Engineering',
        'Information Technology',
        'Mechanical Engineering',
        'Software Engineering'
      ],
      'School of Law and Security Studies': [
        'Business Law',
        'International Law and Diplomacy',
        'Law',
        'Private and Property Law',
        'Public Law',
        'Security Studies'
      ],
      'School of Nursing': [
        'Nursing Science'
      ],
      'School of Public and Allied Health': [
        'Medical Laboratory Science',
        'Nursing Science',
        'Public Health'
      ]
    }
  },

  'Baze University': {
    faculties: {
      'Faculty of Basic Medical Health Science': [
        'Biochemistry',
        'Human Anatomy',
        'Human Physiology',
        'Medical Laboratory Science'
      ],
      'Faculty of Computing and Applied Sciences': [
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Physics',
        'Software Engineering'
      ],
      'Faculty of Engineering': [
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical and Electronics Engineering',
        'Mechanical Engineering',
        'Petroleum and Gas Engineering',
        'Telecommunication Engineering'
      ],
      'Faculty of Environmental Sciences': [
        'Architecture',
        'Building',
        'Estate Management',
        'Quantity Surveying',
        'Surveying and Geoinformatics',
        'Urban and Regional Planning'
      ],
      'Faculty of Law': [
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management and Social Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Government and Public Administration',
        'International Relations and Diplomacy',
        'Mass Communication',
        'Marketing',
        'Psychology',
        'Sociology and Anthropology'
      ],
      'Faculty of Medicine': [
        'Medicine and Surgery'
      ]
    }
  },

  'Bowen University': {
    faculties: {
      'Faculty of Agriculture, Engineering and Science': [
        'Agricultural Economics and Farm Management',
        'Agricultural Extension and Rural Development',
        'Agronomy',
        'Animal Science and Fisheries Management',
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Electrical and Electronics Engineering',
        'Food Science and Technology',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'Faculty of Humanities': [
        'English',
        'History and International Studies',
        'Mass Communication',
        'Music',
        'Philosophy'
      ],
      'Faculty of Law': [
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management and Social Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Industrial Relations and Personnel Management',
        'International Relations',
        'Mass Communication',
        'Political Science and Diplomatic Studies',
        'Sociology'
      ],
      'Faculty of Medicine': [
        'Anatomy',
        'Medicine and Surgery',
        'Nursing Science',
        'Physiology'
      ]
    }
  },

  'Caleb University': {
    faculties: {
      'College of Pure and Applied Sciences': [
        'Architecture',
        'Biochemistry',
        'Building',
        'Chemistry',
        'Computer Science',
        'Estate Management',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Quantity Surveying',
        'Statistics'
      ],
      'College of Social and Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Criminology and Security Studies',
        'Economics',
        'International Relations',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Public Administration'
      ]
    }
  },

  'Covenant University': {
    faculties: {
      'College of Business and Social Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Demography and Social Statistics',
        'Economics',
        'Industrial Relations and Human Resource Management',
        'International Relations',
        'Marketing',
        'Mass Communication',
        'Policy and Strategic Studies',
        'Political Science',
        'Psychology',
        'Sociology'
      ],
      'College of Engineering': [
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical and Electronics Engineering',
        'Information and Communication Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering'
      ],
      'College of Leadership and Development Studies': [
        'Leadership Studies'
      ],
      'College of Science and Technology': [
        'Architecture',
        'Biochemistry',
        'Biology',
        'Building Technology',
        'Chemistry',
        'Computer Science',
        'Estate Management',
        'Industrial Chemistry',
        'Industrial Mathematics',
        'Industrial Physics',
        'Management Information System',
        'Microbiology',
        'Physics'
      ]
    }
  },

  'Crawford University': {
    faculties: {
      'College of Business and Social Sciences': [
        'Accounting',
        'Actuarial Science',
        'Banking and Finance',
        'Business Administration',
        'Criminology and Security Studies',
        'Economics',
        'Industrial Relations and Personnel Management',
        'Marketing',
        'Mass Communication',
        'Political Science and International Relations',
        'Public Administration',
        'Sociology'
      ],
      'College of Natural and Applied Sciences': [
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Industrial Chemistry',
        'Information and Communication Technology',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ]
    }
  },

  'Elizade University': {
    faculties: {
      'Faculty of Basic and Applied Sciences': [
        'Applied Geophysics',
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics'
      ],
      'Faculty of Engineering': [
        'Automotive Engineering',
        'Civil Engineering',
        'Electrical and Electronics Engineering',
        'Industrial and Production Engineering',
        'Information and Communication Technology',
        'Mechanical Engineering'
      ],
      'Faculty of Humanities, Management and Social Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'English',
        'History and Diplomatic Studies',
        'Hotel Management and Tourism',
        'Human Resources Management',
        'International Relations',
        'Performing Arts',
        'Political Science'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ]
    }
  },

  'Fountain University': {
    faculties: {
      'Faculty of Education and Arts': [
        'Arabic Studies',
        'Education',
        'English Language',
        'Islamic Studies',
        'Library and Information Science'
      ],
      'Faculty of Management Sciences': [
        'Accounting',
        'Business Administration',
        'Economics',
        'Political Science'
      ],
      'Faculty of Science': [
        'Biochemistry and Nutrition',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Microbiology',
        'Physics'
      ]
    }
  },

  'Igbinedion University': {
    faculties: {
      'College of Engineering': [
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical/Electronics Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering'
      ],
      'College of Health Sciences': [
        'Anaesthesia',
        'Anatomy',
        'Biochemistry',
        'Medical Laboratory Science',
        'Medicine and Surgery',
        'Nursing Science',
        'Physiology'
      ],
      'College of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'College of Natural and Applied Sciences': [
        'Biochemistry',
        'Chemistry',
        'Computer Science and Information Technology',
        'Geology and Petroleum Studies',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics'
      ],
      'College of Pharmacy': [
        'Clinical Pharmacy and Pharmacy Practice',
        'Pharmaceutical and Medicinal Chemistry',
        'Pharmaceutics and Pharmaceutical Technology',
        'Pharmacognosy',
        'Pharmacology and Toxicology'
      ],
      'College of Arts and Social Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'English',
        'International Relations and Strategic Studies',
        'Mass Communication',
        'Political Science',
        'Sociology and Anthropology',
        'Theatre Arts'
      ]
    }
  },

  'Joseph Ayo Babalola University': {
    faculties: {
      'College of Agricultural Sciences': [
        'Agricultural Economics',
        'Agricultural Extension and Rural Development',
        'Agronomy',
        'Animal Science and Livestock Production',
        'Food Science and Technology'
      ],
      'College of Environmental Sciences': [
        'Architecture',
        'Building',
        'Estate Management',
        'Quantity Surveying',
        'Urban and Regional Planning'
      ],
      'College of Humanities': [
        'English',
        'History and International Studies',
        'Mass Communication',
        'Philosophy'
      ],
      'College of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'College of Natural Sciences': [
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'College of Social Sciences': [
        'Accounting',
        'Business Administration',
        'Economics',
        'International Relations',
        'Political Science',
        'Public Administration'
      ]
    }
  },

  'Landmark University': {
    faculties: {
      'College of Agricultural Sciences': [
        'Agricultural Economics',
        'Agricultural Extension and Rural Development',
        'Agronomy',
        'Animal Science',
        'Crop Science',
        'Soil Science'
      ],
      'College of Business and Social Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'International Relations',
        'Political Science',
        'Sociology'
      ],
      'College of Pure and Applied Sciences': [
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics'
      ]
    }
  },

  'Lead City University': {
    faculties: {
      'Faculty of Arts': [
        'English and Literary Studies',
        'Performing Arts and Cultural Studies'
      ],
      'Faculty of Information Technology and Engineering': [
        'Computer Science',
        'Cyber Security',
        'Information Systems',
        'Software Engineering'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Social and Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Entrepreneurship',
        'International Relations',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Public Administration',
        'Sociology'
      ]
    }
  },

  'Madonna University': {
    faculties: {
      'Faculty of Education and Arts': [
        'Business Education',
        'Computer Science Education',
        'English Language',
        'Library and Information Science',
        'Philosophy'
      ],
      'Faculty of Engineering': [
        'Chemical Engineering',
        'Civil Engineering',
        'Computer Engineering',
        'Electrical/Electronics Engineering',
        'Mechanical Engineering',
        'Petroleum Engineering'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Entrepreneurship',
        'International Relations',
        'Marketing',
        'Public Administration'
      ],
      'Faculty of Medicine and Health Sciences': [
        'Anatomy',
        'Medical Laboratory Science',
        'Medicine and Surgery',
        'Nursing Science',
        'Optometry',
        'Pharmacy',
        'Physiology',
        'Public Health'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Food Science and Technology',
        'Industrial Chemistry',
        'Microbiology',
        'Petroleum Chemistry'
      ]
    }
  },

  'Redeemer\'s University': {
    faculties: {
      'College of Humanities': [
        'English',
        'History and International Studies',
        'Theatre Arts'
      ],
      'College of Management Sciences': [
        'Accounting',
        'Actuarial Science',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Insurance',
        'Marketing',
        'Transport and Logistics Management'
      ],
      'College of Natural Sciences': [
        'Applied Geophysics',
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Industrial Chemistry',
        'Industrial Mathematics',
        'Mathematics',
        'Microbiology',
        'Physics',
        'Statistics'
      ],
      'College of Social Sciences': [
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Sociology',
        'Tourism Studies'
      ]
    }
  },

  'Renaissance University': {
    faculties: {
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Management and Social Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Criminology and Security Studies',
        'Economics',
        'International Relations',
        'Mass Communication',
        'Political Science',
        'Psychology',
        'Public Administration',
        'Sociology'
      ],
      'Faculty of Natural and Applied Sciences': [
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics'
      ]
    }
  },

  'Salem University': {
    faculties: {
      'Faculty of Arts': [
        'Arabic Studies',
        'English Studies',
        'Islamic Studies'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Biology',
        'Chemistry',
        'Computer Science',
        'Mathematics',
        'Physics'
      ],
      'Faculty of Social Sciences': [
        'Accounting',
        'Business Administration',
        'Economics',
        'Political Science'
      ]
    }
  },

  'Veritas University': {
    faculties: {
      'Faculty of Arts': [
        'English and Literary Studies',
        'History and International Relations',
        'Philosophy'
      ],
      'Faculty of Education': [
        'Education'
      ],
      'Faculty of Humanities': [
        'English and Literary Studies',
        'History and International Relations',
        'Philosophy'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Natural Sciences': [
        'Chemistry',
        'Computer Science',
        'Physics'
      ],
      'Faculty of Social Sciences': [
        'Economics',
        'Mass Communication',
        'Political Science and Administration',
        'Psychology',
        'Sociology'
      ]
    }
  },

  'Wesley University': {
    faculties: {
      'Faculty of Agriculture, Food Science and Technology': [
        'Agricultural Economics',
        'Agronomy',
        'Animal Science',
        'Food Science and Technology'
      ],
      'Faculty of Environmental Design and Management': [
        'Architecture',
        'Estate Management',
        'Urban and Regional Planning'
      ],
      'Faculty of Humanities': [
        'English Language',
        'History and International Studies',
        'Mass Communication'
      ],
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Natural and Applied Sciences': [
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics'
      ],
      'Faculty of Social Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Political Science'
      ]
    }
  },

  'Western Delta University': {
    faculties: {
      'Faculty of Law': [
        'Business Law',
        'International Law and Jurisprudence',
        'Private and Property Law',
        'Public Law'
      ],
      'Faculty of Science': [
        'Biochemistry',
        'Chemistry',
        'Computer Science',
        'Industrial Chemistry',
        'Mathematics',
        'Microbiology',
        'Physics'
      ],
      'Faculty of Social and Management Sciences': [
        'Accounting',
        'Banking and Finance',
        'Business Administration',
        'Economics',
        'Mass Communication',
        'Political Science and Public Administration'
      ]
    }
  }
};

// Official name for the former Ogun State University (same faculty tree).
UNIVERSITY_DATA['Olabisi Onabanjo University'] = UNIVERSITY_DATA['Ogun State University'];

// Helper functions for working with university data
export const getUniversities = () => Object.keys(UNIVERSITY_DATA);

export const getFaculties = (university) => {
  return university && UNIVERSITY_DATA[university]
    ? Object.keys(UNIVERSITY_DATA[university].faculties)
    : [];
};

export const getDepartments = (university, faculty) => {
  return university && faculty && UNIVERSITY_DATA[university]?.faculties[faculty]
    ? UNIVERSITY_DATA[university].faculties[faculty]
    : [];
};
