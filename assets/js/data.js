/* =========================================================
   MedOne · data layer (English)
   - categories / products / default payment channels / store settings
   Everything below is editable from admin.html at runtime
   ========================================================= */
window.MED = window.MED || {};

/* ---------------- Icon set ---------------- */
const I = {};
I.grid = '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>';
I.search = '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>';
I.cart = '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>';
I.chevron = '<path d="M6 9l6 6 6-6"/>';
I.arrow = '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>';
I.check = '<path d="M20 6L9 17l-5-5"/>';
I.shield = '<path d="M12 3l7 3v6c0 4.4-2.9 7.7-7 9-4.1-1.3-7-4.6-7-9V6z"/><path d="M9 12l2 2 4-4"/>';
I.truck = '<path d="M3 7h10v9H3z"/><path d="M13 11h4l3 3v2h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/>';
I.tools = '<path d="M14.5 4.5a3.5 3.5 0 0 0 4.7 4.7L21 8l-3-3z"/><path d="M12 7L4 15l3 3 8-8"/><path d="M4 20l3-3"/>';
I.headset = '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v5H5.5A1.5 1.5 0 0 1 4 17.5z"/><path d="M20 14h-3v5h1.5A1.5 1.5 0 0 0 20 17.5z"/>';
I.phone = '<path d="M6 3h3l2 4-2 2a12 12 0 0 0 6 6l2-2 4 2v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.2A2 2 0 0 1 6 3z"/>';
I.mail = '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>';
I.clock = '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>';
I.copy = '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 6.5A2.5 2.5 0 0 0 12.5 4H6.5A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15"/>';
I.trash = '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>';
I.plus = '<path d="M12 5v14M5 12h14"/>';
I.minus = '<path d="M5 12h14"/>';
I.close = '<path d="M6 6l12 12M18 6L6 18"/>';
I.card = '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/><path d="M6.5 15h3"/>';
I.bank = '<path d="M3 10l9-5 9 5"/><path d="M5 10v9h14v-9"/><path d="M9.5 13v3.5M14.5 13v3.5"/><path d="M3 21h18"/>';
I.qr = '<rect x="4" y="4" width="6" height="6" rx="1.4"/><rect x="14" y="4" width="6" height="6" rx="1.4"/><rect x="4" y="14" width="6" height="6" rx="1.4"/><path d="M14 14h3v3h-3zM20 14v2M14 20h6"/>';
I.wallet = '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a2 2 0 0 1 2 2v1"/><rect x="3" y="8" width="18" height="11" rx="2.5"/><circle cx="16.5" cy="13.5" r="1.1"/>';
I.invoice = '<path d="M6 3h9l3 3v15l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>';
I.crypto = '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10"/><path d="M9.5 9.5h4a2 2 0 0 1 0 4H9.5h4.5a2 2 0 0 1 0 4H9.5"/>';
I.split = '<path d="M3 6h5l4 6 4-6h5"/><path d="M12 12v8"/><path d="M6 21h12"/>';
I.cod = '<path d="M4 7h11v10H4z"/><path d="M15 10h3.5l2.5 3v4h-6"/><circle cx="8" cy="18.5" r="1.6"/><circle cx="17" cy="18.5" r="1.6"/>';
I.link = '<path d="M9.5 14.5l5-5"/><path d="M11 6.5l1.5-1.5a4 4 0 0 1 5.5 5.5L16.5 12"/><path d="M13 17.5L11.5 19A4 4 0 0 1 6 13.5L7.5 12"/>';
I.chart = '<path d="M4 20V6"/><path d="M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/>';
I.file = '<path d="M6 3h7l5 5v13H6z"/><path d="M13 3v5h5"/><path d="M9 13h6M9 17h4"/>';
I.download = '<path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/>';
I.upload = '<path d="M12 15V5"/><path d="M8 8l4-4 4 4"/><path d="M5 19h14"/>';
I.refresh = '<path d="M4 11a8 8 0 0 1 13.7-5.3L20 8"/><path d="M20 4v4h-4"/><path d="M20 13a8 8 0 0 1-13.7 5.3L4 16"/><path d="M4 20v-4h4"/>';
I.sliders = '<path d="M4 7h10M18 7h2"/><path d="M4 12h4M12 12h8"/><path d="M4 17h12"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="17" r="2"/>';
I.layers = '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>';
I.star = '<path d="M12 4l2.5 5.2 5.5.8-4 3.9 1 5.6-5-2.8-5 2.8 1-5.6-4-3.9 5.5-.8z"/>';
I.zap = '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>';
I.lock = '<rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10"/>';
I.building = '<path d="M4 21V5l8-2v18"/><path d="M12 9h8v12"/><path d="M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>';
I.users = '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.4 6-5.4s6 2.1 6 5.4"/><path d="M16 5.5a3 3 0 0 1 0 5.8"/><path d="M18 20c0-2.4-.9-4-2.4-5"/>';
I.thermo = '<path d="M12 4a2.4 2.4 0 0 1 2.4 2.4v7a4 4 0 1 1-4.8 0v-7A2.4 2.4 0 0 1 12 4z"/><path d="M12 9v6"/>';
I.globe = '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.5 2.6 2.5 14.4 0 17-2.5-2.6-2.5-14.4 0-17z"/>';
I.award = '<circle cx="12" cy="9" r="5"/><path d="M9 13.5L7.5 21l4.5-2.5L16.5 21 15 13.5"/>';
I.wrench = I.tools;
I.box = '<path d="M3 8l9-4 9 4-9 4z"/><path d="M3 8v8l9 4 9-4V8"/><path d="M12 12v8"/>';
I.external = '<path d="M14 4h6v6"/><path d="M20 4l-8 8"/><path d="M18 13v5.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H11"/>';

/* Category icons */
I.imaging = '<rect x="3" y="4" width="18" height="16" rx="3.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1.1"/>';
I.monitor = '<rect x="2.5" y="6.5" width="19" height="12.5" rx="2.5"/><path d="M6 13l2.3-2.6L11 14l2-4 2.4 3.4H18"/>';
I.surgery = '<path d="M14 3.5l6.5 6.5-4 4-6.5-6.5z"/><path d="M10.5 10.5L4 17v3h3l6.5-6.5"/>';
I.ivd = '<path d="M9.5 3h5"/><path d="M10.5 3v12.5a1.8 1.8 0 0 0 3.6 0V3"/><path d="M10.5 11h3.6"/><path d="M5 21h14"/>';
I.dental = '<path d="M12 4c-1.9 0-2.9-1-4.7-1C5.4 3 4.2 4.3 4.2 6.6c0 2 .8 3.3 1.4 5.2.5 1.8.6 3.9 1.6 5.5.6.9 1.9.8 2.4-.2.5-1 .6-3.1 2.4-3.1s1.9 2.1 2.4 3.1c.5 1 1.8 1.1 2.4.2 1-1.6 1.1-3.7 1.6-5.5.6-1.9 1.4-3.2 1.4-5.2C19.8 4.3 18.6 3 16.7 3 14.9 3 13.9 4 12 4z"/>';
I.ophthal = '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.7"/>';
I.rehab = '<path d="M3 9c3-4 6 4 9 0s6 4 9 0"/><path d="M3 15c3-4 6 4 9 0s6 4 9 0"/>';
I.lab = '<path d="M9 3h6"/><path d="M10 3v6.4L5.6 17A2.5 2.5 0 0 0 7.8 21h8.4a2.5 2.5 0 0 0 2.2-4L14 9.4V3"/><path d="M7.6 15.5h8.8"/>';
I.home = '<path d="M12 20.5S4.5 16 4.5 10.4A4.2 4.2 0 0 1 12 7.7a4.2 4.2 0 0 1 7.5 2.7c0 5.6-7.5 10.1-7.5 10.1z"/>';
I.consumable = I.box;

/* ---------------- Categories ---------------- */
MED.categories = [
  { id:'imaging',    name:'Medical Imaging',            icon:'imaging',    desc:'CT / MRI / DR / Ultrasound',        intro:'Scanners, tubes, detectors and imaging workstations' },
  { id:'monitor',    name:'Monitoring & Life Support',  icon:'monitor',    desc:'Monitors / Ventilators / Infusion', intro:'ICU, ER and OR life-support equipment' },
  { id:'surgery',    name:'Surgical & Endoscopy',       icon:'surgery',    desc:'Endoscopy / Electrosurgery / OR',   intro:'Turnkey operating suites and surgical instruments' },
  { id:'ivd',        name:'IVD & Diagnostics',          icon:'ivd',        desc:'Chemistry / Immunoassay / Haematology', intro:'Laboratory lines and matching reagents' },
  { id:'dental',     name:'Dental',                     icon:'dental',     desc:'CBCT / Chairs / Implants',          intro:'Dental clinics and hospital dental departments' },
  { id:'ophthal',    name:'Ophthalmic & Optometry',     icon:'ophthal',    desc:'OCT / Fundus / Refraction',         intro:'Eye examination and optometry centre equipment' },
  { id:'rehab',      name:'Rehabilitation',             icon:'rehab',      desc:'Therapy / Traction / Robotics',     intro:'Rehabilitation, TCM and sports medicine' },
  { id:'lab',        name:'Laboratory & Pathology',     icon:'lab',        desc:'Centrifuges / Incubators / Microscopes', intro:'Research laboratories and pathology basics' },
  { id:'home',       name:'Home Health',                icon:'home',       desc:'BP / Glucose / Oxygen',             intro:'Home monitoring and chronic care management' },
  { id:'consumable', name:'Consumables & Accessories',  icon:'consumable', desc:'Masks / Gloves / Syringes',         intro:'High-volume clinical consumables, direct from factory' }
];

/* ---------------- Catalogue ---------------- */
const P = (o) => Object.assign({ certs:[], badge:'', stock:'In stock', sold:0, moq:1, specs:[] }, o);

MED.products = [
  /* Imaging */
  P({ id:'uct-760', name:'uCT 760 64-slice CT scanner', brand:'United Imaging', cat:'imaging', price:null, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'Turnkey', stock:'Lead time 45–60 days', sold:36,
     spec:'0.5 mm slice · 0.3 s/rotation · low-dose imaging', specs:[['Detector rows','64-slice / 128-section'],['Rotation speed','0.3 s per rotation'],['Spatial resolution','0.24 mm'],['Tube heat capacity','8 MHU'],['Gantry aperture','78 cm'],['Site requirement','≥ 45 m², floor load ≥ 800 kg/m²']] }),
  P({ id:'mri-vida', name:'MAGNETOM Vida 3.0T MRI', brand:'Siemens Healthineers', cat:'imaging', price:null, unit:'unit', moq:1, certs:['NMPA','FDA','CE'], badge:'Premium imaging', stock:'Lead time 90 days', sold:12,
     spec:'3.0T superconducting · BioMatrix · 70 cm bore', specs:[['Field strength','3.0 T'],['Bore diameter','70 cm'],['Gradient strength','80 mT/m'],['RF channels','204'],['Helium','Zero boil-off'],['Shielding','≥ 60 m² RF cabin required']] }),
  P({ id:'dr-mobile', name:'Mobile digital radiography system', brand:'Wandong', cat:'imaging', price:268000, unit:'unit', moq:1, certs:['NMPA'], badge:'In stock', stock:'In stock · 3 units', sold:88,
     spec:'32 kW HF generator · wireless panel · bedside / ICU', specs:[['Output power','32 kW'],['Flat panel','17×17 wireless'],['Battery','≥ 200 exposures'],['Mobility','Powered drive, 10° slope'],['Applications','Bedside chest / ER / screening']] }),
  P({ id:'us-s9', name:'S9 colour Doppler ultrasound', brand:'SonoScape', cat:'imaging', price:186000, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'Best seller', stock:'In stock', sold:142,
     spec:'Whole-body · 4 probe ports · elastography', specs:[['Display','21.5" medical IPS'],['Probe ports','4 (expandable)'],['Modes','B / M / CFM / PW / elastography'],['Storage','1 TB SSD'],['Departments','Ultrasound / OB-GYN / ER']] }),
  P({ id:'us-r9', name:'Resona R9 premium cart ultrasound', brand:'Mindray', cat:'imaging', price:null, unit:'unit', moq:1, certs:['NMPA','FDA','CE'], badge:'Turnkey', stock:'Lead time 30 days', sold:54,
     spec:'Zone Sonography · shear-wave elastography · CEUS', specs:[['Platform','ZST+ zone sonography'],['Elastography','Shear-wave and strain'],['Contrast','CEUS imaging'],['Probe ports','5'],['Display','23.8" dual-screen optional']] }),

  /* Monitoring & life support */
  P({ id:'umec-12', name:'uMEC12 patient monitor 12.1"', brand:'Mindray', cat:'monitor', price:12800, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'Top seller', stock:'In stock · 200+', sold:1860,
     spec:'ECG / SpO₂ / NIBP / Resp / Temp — 5 parameters', specs:[['Display','12.1" touchscreen'],['Parameters','ECG / RESP / SpO₂ / NIBP / TEMP'],['Battery','≥ 4 hours'],['Connectivity','Central station / HL7'],['Protection','IPX1']] }),
  P({ id:'sv300', name:'SV300 invasive ventilator', brand:'Mindray', cat:'monitor', price:168000, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'ICU standard', stock:'In stock', sold:320,
     spec:'Turbine driven · invasive and non-invasive · 12" touch', specs:[['Modes','VCV / PCV / SIMV / PSV / CPAP'],['Tidal volume','20–2000 mL'],['Turbine','Maintenance free, no wall air needed'],['Battery','≥ 2 hours'],['Use','ICU / ER / transport']] }),
  P({ id:'infusion-double', name:'Dual-channel syringe pump', brand:'Kelun', cat:'monitor', price:4600, unit:'unit', moq:2, certs:['NMPA'], badge:'', stock:'In stock', sold:960,
     spec:'Two independent channels · 0.1 mL/h accuracy · occlusion alarm', specs:[['Channels','Dual'],['Flow range','0.1–1500 mL/h'],['Accuracy','±2%'],['Alarms','Occlusion / air / battery / complete'],['Volume limit','0.1–9999 mL']] }),
  P({ id:'beneheart-d3', name:'BeneHeart D3 defibrillator / monitor', brand:'Mindray', cat:'monitor', price:46800, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'Emergency', stock:'In stock', sold:210,
     spec:'Biphasic · AED mode · 7" display', specs:[['Energy','1–360 J biphasic'],['Modes','Manual / AED / monitor'],['Charge time','≤ 5 s to 200 J'],['Battery','≥ 100 discharges at 200 J'],['Protection','IP55']] }),
  P({ id:'se-1200', name:'SE-1200 12-lead ECG machine', brand:'Edan', cat:'monitor', price:9800, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock', sold:640,
     spec:'Simultaneous 12-lead · auto interpretation · thermal printer', specs:[['Leads','12 simultaneous'],['Sampling rate','1000 Hz'],['Printer','210 mm thermal'],['Storage','≥ 1000 records'],['Interfaces','LAN / USB / SD']] }),

  /* Surgical & endoscopy */
  P({ id:'hyled-7600', name:'HyLED 7600 surgical light', brand:'Mindray', cat:'surgery', price:38000, unit:'set', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock', sold:180,
     spec:'Dual-head LED · 160,000 lux · adjustable colour temperature', specs:[['Illuminance','40,000–160,000 lux'],['Colour temperature','3,500–5,000 K'],['Light field','150–300 mm'],['CRI','Ra ≥ 95'],['Mounting','Pendant or ceiling']] }),
  P({ id:'visera-4k', name:'VISERA 4K laparoscopic system', brand:'Olympus', cat:'surgery', price:null, unit:'set', moq:1, certs:['NMPA','FDA','CE'], badge:'Flagship', stock:'Lead time 30 days', sold:26,
     spec:'4K UHD · NBI narrow-band imaging · all-in-one camera', specs:[['Resolution','3840×2160'],['Imaging','4K CMOS, 3-chip'],['Special light','NBI / AFI'],['Light source','300 W xenon or LED'],['Specialties','General / urology / gynaecology']] }),
  P({ id:'esu-400', name:'400 W high-frequency electrosurgical unit', brand:'HUTONG', cat:'surgery', price:16800, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock', sold:410,
     spec:'Cut / coag · monopolar and bipolar · return electrode monitoring', specs:[['Output power','400 W'],['Modes','Pure cut / blend / spray / bipolar'],['Safety','REM return electrode monitoring'],['Display','LCD parameters'],['Use','General / endoscopy / outpatient']] }),
  P({ id:'hybase-6300', name:'HyBase 6300 electric operating table', brand:'Mindray', cat:'surgery', price:52000, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock', sold:96,
     spec:'Five-motor · 250 kg capacity · radiolucent top option', specs:[['Load capacity','250 kg'],['Movements','Height / trend / tilt / lateral'],['Lowest height','580 mm'],['Table top','Radiolucent'],['Accessories','Head rest / leg supports / straps']] }),
  P({ id:'stapler-electric', name:'Powered endoscopic stapler', brand:'MicroPort', cat:'surgery', price:3280, unit:'pc', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock', sold:1280,
     spec:'Single use · 60 mm reload · motorised firing', specs:[['Reload length','60 mm'],['Staple height','2.0 / 2.5 mm'],['Firing','Motorised, constant speed'],['Compatibility','5 / 12 mm trocars'],['Sterilisation','EO, single use']] }),

  /* IVD */
  P({ id:'bs-2000m', name:'BS-2000M automated chemistry analyser', brand:'Mindray', cat:'ivd', price:null, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'Line-ready', stock:'Lead time 30 days', sold:74,
     spec:'2,000 tests/hour · modular · track connection', specs:[['Throughput','2,000 tests/hour'],['Sample positions','120'],['Reagent positions','2 discs, 90'],['Principles','Photometry / turbidimetry / ISE'],['Expansion','Immunoassay module ready']] }),
  P({ id:'autolumo-a2000', name:'AutoLumo A2000 chemiluminescence immunoassay analyser', brand:'Autobio', cat:'ivd', price:null, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'', stock:'Lead time 20 days', sold:48,
     spec:'200 tests/hour · magnetic particle CLIA', specs:[['Throughput','200 tests/hour'],['Method','Magnetic particle CLIA'],['Reagent positions','25 refrigerated'],['Menu','Thyroid / tumour / infection / hormone'],['Calibration','Two-point']] }),
  P({ id:'nap-32', name:'Automated nucleic acid extractor, 32-channel', brand:'ZJ Bio-Tech', cat:'ivd', price:98000, unit:'unit', moq:1, certs:['NMPA'], badge:'', stock:'In stock', sold:132,
     spec:'Magnetic bead method · 32 samples per run · 15 minutes', specs:[['Throughput','32 samples/run'],['Run time','≈ 15 min'],['Method','Magnetic beads'],['Programs','Custom, USB import'],['Use','CDC / clinical lab / blood centre']] }),
  P({ id:'bc-6800', name:'BC-6800 5-part haematology analyser', brand:'Mindray', cat:'ivd', price:118000, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'Best seller', stock:'In stock', sold:260,
     spec:'80 samples/hour · 5-part + reticulocyte · micro-sampling', specs:[['Throughput','80 samples/hour'],['Parameters','29 + research parameters'],['Sampling','Auto loader, 50 positions'],['Sample volume','20 μL micro-sample'],['LIS','Bi-directional']] }),
  P({ id:'reagent-alt', name:'ALT reagent kit (R1/R2)', brand:'Mindray consumables', cat:'ivd', price:860, unit:'box', moq:5, certs:['NMPA'], badge:'Cold chain', stock:'In stock · 800 boxes', sold:3400,
     spec:'IFCC rate method · store at 2–8 °C, protected from light · 12-month shelf life', specs:[['Method','IFCC rate method'],['Pack size','R1 60 mL×4 / R2 15 mL×4'],['Storage','2–8 °C, dark'],['Shelf life','12 months'],['Analysers','BS series chemistry']] }),

  /* Dental */
  P({ id:'kavo-op3d', name:'KaVo OP 3D dental CBCT', brand:'KaVo', cat:'dental', price:null, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'Implant ready', stock:'Lead time 30 days', sold:58,
     spec:'Large 17×13.5 field of view · low dose · 3-in-1', specs:[['Field of view','17×13.5 cm'],['Voxel size','75–400 μm'],['Imaging','CBCT / panoramic / cephalometric'],['Exposure','≤ 4 s'],['Use','Implant / orthodontics / maxillofacial']] }),
  P({ id:'dental-chair', name:'Sirona dental treatment unit', brand:'Dentsply Sirona', cat:'dental', price:48600, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock', sold:120,
     spec:'Four-handed dentistry · LED operating light · rotating spittoon', specs:[['Configuration','Continental delivery, hanging arms'],['Light','LED shadow-free'],['Chair memory','3 positions'],['Water','Automatic line disinfection'],['Options','Built-in scaler / curing light']] }),
  P({ id:'implant-motor', name:'Implant motor (brushless)', brand:'KaVo', cat:'dental', price:26800, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock', sold:96,
     spec:'20:1 reduction · adjustable torque · quiet brushless motor', specs:[['Speed','0–40,000 rpm'],['Torque','5–70 N·cm'],['Programs','Implant / extraction / endodontics'],['Cooling','Dual independent pumps'],['Noise','< 60 dB']] }),
  P({ id:'autoclave-23', name:'Class B steam steriliser, 23 L', brand:'SHINVA', cat:'dental', price:6400, unit:'unit', moq:1, certs:['NMPA'], badge:'', stock:'In stock', sold:520,
     spec:'Triple pre-vacuum · 134 °C · cycle printer', specs:[['Chamber volume','23 L'],['Programs','121 / 134 °C, Class B'],['Cycle time','≈ 18 min'],['Records','Built-in printer / USB'],['Certification','Pressure vessel certified']] }),

  /* Ophthalmic */
  P({ id:'zeiss-oct', name:'CIRRUS OCT 5000 optical coherence tomographer', brand:'ZEISS', cat:'ophthal', price:null, unit:'unit', moq:1, certs:['NMPA','FDA','CE'], badge:'', stock:'Lead time 45 days', sold:34,
     spec:'50,000 A-scans/s · optional angiography', specs:[['Scan speed','50,000 A-scans/s'],['Axial resolution','5 μm'],['Scan area','6×6 mm'],['Functions','Macula / disc / anterior segment'],['Analysis','Glaucoma progression reports']] }),
  P({ id:'fundus-cam', name:'TRC-NW400 non-mydriatic fundus camera', brand:'Topcon', cat:'ophthal', price:138000, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock', sold:70,
     spec:'45° non-mydriatic · auto focus · both eyes in sequence', specs:[['Field of view','45°'],['Minimum pupil','3.3 mm'],['Focus','Fully automatic'],['Sensor','24 megapixels'],['Use','Diabetic retinopathy screening / check-ups']] }),
  P({ id:'slit-lamp', name:'Slit-lamp microscope (5-step magnification)', brand:'66Vision', cat:'ophthal', price:12600, unit:'unit', moq:1, certs:['NMPA'], badge:'', stock:'In stock', sold:410,
     spec:'Five magnifications · LED illumination · adjustable table', specs:[['Magnification','6×–40×'],['Light source','Adjustable LED'],['Slit width','0–14 mm'],['Filters','Cobalt blue / red-free'],['Accessories','Teaching tube optional']] }),
  P({ id:'phoropter', name:'Automated phoropter', brand:'Topcon', cat:'ophthal', price:36000, unit:'set', moq:1, certs:['NMPA'], badge:'', stock:'In stock', sold:150,
     spec:'Automatic lens switching · links to autorefractor', specs:[['Sphere','-20.00 to +20.00 D'],['Cylinder','0 to -8.00 D'],['Axis','0–180°'],['Interface','RS-232 / Bluetooth'],['Use','Optometry centres / eye clinics']] }),
  P({ id:'ok-lens', name:'Ortho-K contact lens (trial set)', brand:'Euclid', cat:'ophthal', price:1280, unit:'lens', moq:2, certs:['NMPA','FDA'], badge:'Made to order', stock:'Custom · 7 days', sold:2200,
     spec:'Overnight wear · high oxygen permeability · one lens per eye', specs:[['Material','Boston XO2'],['Oxygen permeability','DK 100+'],['Wearing schedule','8 h overnight'],['Replacement','12–18 months'],['Delivery','Fitting parameters required']] }),

  /* Rehabilitation */
  P({ id:'interferential', name:'Interferential therapy unit (4-channel)', brand:'Xiangyu', cat:'rehab', price:18600, unit:'unit', moq:1, certs:['NMPA'], badge:'', stock:'In stock', sold:260,
     spec:'Four channels · 10 preset programs · independent intensity', specs:[['Channels','4 outputs'],['Frequency','1–10 kHz'],['Programs','10 built-in'],['Timer','5–30 min'],['Use','Pain management / orthopaedics']] }),
  P({ id:'traction-chair', name:'Electric cervical traction chair', brand:'Longest', cat:'rehab', price:9200, unit:'unit', moq:1, certs:['NMPA'], badge:'', stock:'In stock', sold:340,
     spec:'Motorised traction · adjustable angle · safety harness', specs:[['Traction force','0–300 N'],['Modes','Continuous / intermittent'],['Seat','Rotating'],['Timer','0–60 min'],['Use','Conservative cervical disc treatment']] }),
  P({ id:'exo-lower', name:'Lower-limb rehabilitation exoskeleton', brand:'RoboCT', cat:'rehab', price:null, unit:'set', moq:1, certs:['NMPA'], badge:'Smart rehab', stock:'Lead time 60 days', sold:18,
     spec:'Active assistance · gait training · body-weight support', specs:[['Indication','Paraplegia / hemiplegia gait training'],['Actuation','4 servo motors'],['Gait','Adjustable stride and cadence'],['Assessment','Real-time gait data'],['Accessories','Unloading frame / parallel bars']] }),
  P({ id:'rtms', name:'Repetitive TMS system (rTMS)', brand:'YRD', cat:'rehab', price:168000, unit:'unit', moq:1, certs:['NMPA'], badge:'', stock:'In stock', sold:64,
     spec:'Magnetic stimulation · neuromodulation · psychiatry and rehab', specs:[['Max output','2.5 T'],['Frequency','0.1–100 Hz'],['Coils','Figure-8 and circular'],['Neuronavigation','Optional'],['Use','Depression / post-stroke rehab']] }),

  /* Laboratory & pathology */
  P({ id:'centrifuge-frozen', name:'Refrigerated high-speed centrifuge (24-place)', brand:'Xiangyi', cat:'lab', price:26800, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock', sold:210,
     spec:'16,000 rpm · -20 °C · 24 × 1.5 mL', specs:[['Max speed','16,000 rpm'],['Max RCF','21,000 ×g'],['Temperature','-20 to 40 °C'],['Capacity','24 × 1.5/2.0 mL'],['Noise','≤ 58 dB']] }),
  P({ id:'cx43', name:'CX43 biological microscope (trinocular)', brand:'Olympus', cat:'lab', price:13600, unit:'unit', moq:1, certs:['CE'], badge:'', stock:'In stock', sold:380,
     spec:'40×–1000× · LED illumination · camera port', specs:[['Magnification','40×–1000×'],['Objectives','4 × plan achromat'],['Illumination','LED transmitted'],['Stage','Mechanical stage'],['Port','C-mount camera port']] }),
  P({ id:'co2-incubator', name:'CO₂ cell culture incubator, 160 L', brand:'Heal Force', cat:'lab', price:32000, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock', sold:150,
     spec:'IR sensor · 90 °C moist heat sterilisation · air jacket', specs:[['Volume','160 L'],['Temperature','RT+5 to 55 °C, ±0.1'],['CO₂','0–20%, IR sensor'],['Sterilisation','90 °C moist heat'],['Shelves','3 × stainless steel']] }),
  P({ id:'freezer-86', name:'-86 °C ultra-low freezer, 580 L', brand:'Haier', cat:'lab', price:58000, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock', sold:190,
     spec:'Dual compressors · holdover on power failure · remote alarm', specs:[['Temperature','-86 °C'],['Volume','580 L'],['Refrigeration','Cascade, dual compressor'],['Alarms','Power / over-temp / door'],['Monitoring','Cloud platform optional']] }),

  /* Home health */
  P({ id:'bp-hem7136', name:'Upper-arm blood pressure monitor HEM-7136', brand:'OMRON', cat:'home', price:399, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'Best seller', stock:'In stock · 2,000+', sold:12800,
     spec:'Clinical accuracy · dual-user memory · irregular heartbeat detection', specs:[['Method','Oscillometric, upper arm'],['Memory','2 users × 60 readings'],['Accuracy','±3 mmHg'],['Cuff','22–42 cm'],['Power','Battery or adapter']] }),
  P({ id:'glucose-safe', name:'Blood glucose meter with 50 strips', brand:'Sinocare', cat:'home', price:168, unit:'set', moq:1, certs:['NMPA'], badge:'', stock:'In stock · 3,000+', sold:24600,
     spec:'0.6 μL sample · 5-second result · no coding', specs:[['Sample','0.6 μL'],['Test time','5 s'],['Range','1.1–33.3 mmol/L'],['Memory','500 readings'],['In the box','Lancing device + 50 strips']] }),
  P({ id:'oximeter', name:'Fingertip pulse oximeter', brand:'Yuwell', cat:'home', price:129, unit:'unit', moq:1, certs:['NMPA','CE'], badge:'', stock:'In stock · 5,000+', sold:31200,
     spec:'SpO₂ and pulse rate · dual-colour OLED · low-battery alert', specs:[['Display','Dual-colour OLED'],['SpO₂ range','70–100%'],['Pulse range','30–250 bpm'],['Auto power-off','8 s'],['Power','2 × AAA']] }),
  P({ id:'nebulizer', name:'Compressor nebuliser 403M', brand:'Yuwell', cat:'home', price:299, unit:'unit', moq:1, certs:['NMPA'], badge:'', stock:'In stock · 1,200+', sold:9800,
     spec:'Particle size ≤ 5 μm · low noise · adult and child masks', specs:[['Nebulisation rate','≥ 0.2 mL/min'],['Particle size','≤ 5 μm'],['Noise','≤ 60 dB'],['Accessories','Mouthpiece / adult / child mask'],['Use','Asthma / bronchitis']] }),
  P({ id:'wheelchair-al', name:'Aluminium folding wheelchair', brand:'Yuwell', cat:'home', price:1180, unit:'unit', moq:1, certs:['NMPA'], badge:'', stock:'In stock · 400+', sold:2600,
     spec:'11 kg lightweight · folds flat · 100 kg capacity', specs:[['Frame','Aluminium'],['Net weight','11 kg'],['Load capacity','100 kg'],['Tyres','Puncture-proof solid'],['Folding','One-touch fold']] }),

  /* Consumables */
  P({ id:'mask-surgical', name:'Surgical face mask (50 pcs/box)', brand:'MedOne Select', cat:'consumable', price:28, unit:'box', moq:10, certs:['NMPA','YY0469'], badge:'Bulk supply', stock:'In stock · 50k boxes', sold:68000,
     spec:'Three-ply melt-blown · BFE ≥ 95% · individually wrapped option', specs:[['Standard','YY 0469-2011'],['Filtration','BFE ≥ 95%'],['Construction','3-ply non-woven + melt-blown'],['Size','17.5 × 9.5 cm'],['Packaging','50 pcs/box, 40 boxes/carton']] }),
  P({ id:'gloves-nitrile', name:'Nitrile examination gloves (100 pcs/box)', brand:'MedOne Select', cat:'consumable', price:45, unit:'box', moq:10, certs:['NMPA','CE'], badge:'', stock:'In stock · 20k boxes', sold:42000,
     spec:'Powder-free · food grade · puncture resistant · S/M/L', specs:[['Material','Nitrile butadiene rubber'],['Sizes','S / M / L / XL'],['Packaging','100 pcs/box'],['Sterility','Non-sterile'],['Standard','GB 10213']] }),
  P({ id:'syringe-5ml', name:'Disposable sterile syringe 5 mL (100 pcs/box)', brand:'WEGO', cat:'consumable', price:36, unit:'box', moq:20, certs:['NMPA','CE'], badge:'', stock:'In stock · 10k boxes', sold:56000,
     spec:'Three-part · with needle · EO sterile · individually packed', specs:[['Size','5 mL, 0.7 × 32 mm'],['Construction','Three-part, with needle'],['Sterilisation','EO'],['Packaging','100 pcs/box'],['Standard','GB 15810']] }),
  P({ id:'gauze-sterile', name:'Sterile gauze swabs (10 pcs/pack)', brand:'Winner', cat:'consumable', price:22, unit:'pack', moq:20, certs:['NMPA'], badge:'', stock:'In stock · 30k packs', sold:38000,
     spec:'8 × 8 cm · 8-ply · individually sterile packed', specs:[['Size','8 × 8 cm, 8-ply'],['Sterilisation','Ethylene oxide'],['Packaging','10 pcs/pack'],['Material','100% cotton'],['Standard','YY 0331']] }),
  P({ id:'catheter-24g', name:'IV cannula 24G (50 pcs/box)', brand:'BD', cat:'consumable', price:3.8, unit:'pc', moq:100, certs:['NMPA','FDA'], badge:'', stock:'In stock · 80k pcs', sold:92000,
     spec:'Closed system · needlestick protection · 24G yellow', specs:[['Gauge','24 G / 0.7 mm'],['Type','Closed IV catheter'],['Safety','Needle-stick protection'],['Packaging','50 pcs/box'],['Dwell time','≤ 72 hours']] })
];

/* ---------------- Default payment channels ----------------
   type: offline | qr | redirect | crypto | installment | cod | invoice
   Every field below is editable from admin.html
----------------------------------------------------------- */
MED.defaultPayments = [
  {
    id:'bank_transfer', enabled:true, name:'DBS Hong Kong · Multi-currency TT', type:'offline',
    icon:'bank', desc:'TT / SWIFT wire transfer, HKD / CNY / USD accounts, 1–3 business days',
    feePercent:0, feeFixed:0, minAmount:0, maxAmount:0,
    badge:'Official account', badgeTone:'brand',
    note:'Wire and intermediary bank charges are borne by the payer (SHA). Always quote the order number in the remittance field, otherwise finance cannot reconcile the payment.',
    instructions:'Send the transfer to the account below (USD or HKD clears fastest). Quote the last 6 characters of your order number in the remittance information, then email the receipt to laughing_0616@qq.com or send it to your sales contact. Orders ship within 1 business day of funds clearing.',
    account:{
      'Beneficiary':'SURPRISE TALENT LIMITED',
      'Beneficiary (Chinese)':'勐鴻有限公司',
      'Account No.':'002780163',
      'Bank':'DBS Bank (Hong Kong) Limited',
      'Bank Code':'016',
      'SWIFT / BIC':'DHBKHKHHXXX',
      'Account currencies':'HKD / CNY / USD (multi-currency)',
      'Branch address':'G/F, Central Centre, 99 Queen\'s Road Central, Central, Hong Kong'
    },
    fields:[
      { key:'currency', label:'Remittance currency', type:'select', required:true, options:['HKD','CNY','USD'] },
      { key:'po', label:'Purchase order / PO number', type:'text', required:true, placeholder:'e.g. PO-2026-0417' },
      { key:'payer', label:'Paying entity', type:'text', required:true, placeholder:'Must match the contract / invoice party' },
      { key:'swift_ref', label:'SWIFT reference (optional)', type:'text', required:false, placeholder:'As shown on your bank receipt' }
    ]
  },
  {
    id:'dbs_fps', enabled:true, name:'FPS — Faster Payment System (HKD)', type:'offline',
    icon:'wallet', desc:'Local Hong Kong transfer, instant 24/7, no fee',
    feePercent:0, feeFixed:0, minAmount:0, maxAmount:1000000,
    badge:'Instant HKD', badgeTone:'ok',
    note:'Hong Kong bank accounts only. Settled in HKD at the DBS rate on the payment date; per-transfer limit depends on your bank (HK$1,000,000 default).',
    instructions:'In your banking app choose FPS / local transfer, enter FPS ID 133254789 or search SURPRISE TALENT LIMITED, send the HKD amount and quote your order number in the message.',
    account:{
      'FPS ID':'133254789',
      'Beneficiary':'SURPRISE TALENT LIMITED',
      'Account':'002780163 (HKD)',
      'Bank':'DBS Bank (Hong Kong) Limited (016)'
    },
    fields:[
      { key:'fps_ref', label:'FPS transaction reference (optional)', type:'text', required:false, placeholder:'Helps finance match your payment' },
      { key:'fps_bank', label:'Paying bank', type:'text', required:false, placeholder:'e.g. HSBC / Bank of China (HK)' }
    ]
  },
  {
    id:'alipay_qr', enabled:false, name:'Alipay QR', type:'qr',
    icon:'qr', desc:'Requires a mainland acquiring entity — not enabled yet',
    feePercent:0, feeFixed:0, minAmount:0, maxAmount:50000,
    badge:'Coming soon', badgeTone:'',
    note:'The Hong Kong entity has no mainland acquiring account yet. Replace the QR payload with your own merchant code and enable it in the admin panel.',
    instructions:'Scan the QR code with Alipay to complete payment. The order status updates within 10 seconds of success.',
    qrText:'ALIPAY:medone@example.com',
    fields:[
      { key:'alipay_account', label:'Paying Alipay account (optional)', type:'text', required:false, placeholder:'For reconciliation' }
    ]
  },
  {
    id:'wechat_qr', enabled:false, name:'WeChat Pay', type:'qr',
    icon:'qr', desc:'Requires a mainland acquiring entity — not enabled yet',
    feePercent:0, feeFixed:0, minAmount:0, maxAmount:50000,
    badge:'Coming soon', badgeTone:'',
    note:'Not connected for the Hong Kong entity. Replace the QR payload in the admin panel to enable.',
    instructions:'Scan with WeChat and quote your order number in the payment note.',
    qrText:'WECHAT:medone-pay',
    fields:[]
  },
  {
    id:'unionpay_link', enabled:false, name:'UnionPay card / hosted checkout', type:'redirect',
    icon:'card', desc:'Requires a licensed acquirer — not enabled yet',
    feePercent:0.6, feeFixed:0, minAmount:0, maxAmount:0,
    badge:'Not connected', badgeTone:'',
    note:'A 0.6% processing fee applies and is included in the total.',
    instructions:'Click "Proceed to payment" to open the secure checkout page; you will be returned here after 3-D Secure verification.',
    redirectUrl:'https://pay.example-gateway.com/checkout?order={ORDER_NO}&amount={AMOUNT}&currency=CNY',
    fields:[
      { key:'billing_email', label:'Email for the e-receipt', type:'email', required:true, placeholder:'finance@your-hospital.com' }
    ]
  },
  {
    id:'usdt_trc20', enabled:true, name:'USDT (TRC20)', type:'crypto',
    icon:'crypto', desc:'Cross-border settlement at the rate of the payment date',
    feePercent:0, feeFixed:0, minAmount:0, maxAmount:0,
    badge:'Cross-border', badgeTone:'gold',
    note:'TRC20 network only. Do not send via ERC20 or any other network — funds cannot be recovered.',
    instructions:'Transfer the equivalent USDT to the address below. Orders are released after 20 confirmations.',
    account:{ Network:'TRON (TRC20)', 'Receiving address':'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE', 'Reference rate':'1 USDT ≈ 7.20 CNY' },
    fields:[
      { key:'txid', label:'Transaction hash (optional)', type:'text', required:false, placeholder:'Speeds up manual verification' }
    ]
  },
  {
    id:'installment', enabled:true, name:'Instalments (6 / 12 months)', type:'installment',
    icon:'split', desc:'30% down payment, balance monthly, subject to credit review',
    feePercent:3.5, feeFixed:0, minAmount:5000, maxAmount:0,
    badge:'From ¥5,000', badgeTone:'',
    note:'A 3.5% instalment service fee is charged once. Business licence and 6 months of bank statements required.',
    instructions:'Risk control will contact you within 1 business day to complete the credit review; the instalment agreement is signed after approval.',
    installments:[6,12],
    fields:[
      { key:'installment_term', label:'Term', type:'select', required:true, options:['6 months','12 months'] },
      { key:'company', label:'Applicant company', type:'text', required:true, placeholder:'As per business licence' },
      { key:'license_no', label:'Business registration number', type:'text', required:true, placeholder:'18 characters' }
    ]
  },
  {
    id:'cod', enabled:true, name:'Cash on delivery', type:'cod',
    icon:'cod', desc:'Inspect on arrival, pay the courier — selected regions only',
    feePercent:0, feeFixed:80, minAmount:0, maxAmount:200000,
    badge:'+¥80 service fee', badgeTone:'',
    note:'Available in selected metro areas only; single order ≤ ¥200,000; ID verification required on delivery.',
    instructions:'Inspect the goods with the courier and pay on the spot. Card payment and bank QR are both accepted.',
    fields:[
      { key:'delivery_window', label:'Preferred delivery window', type:'select', required:true, options:['Morning 09:00–12:00','Afternoon 13:00–18:00','Any time on a weekday'] }
    ]
  },
  {
    id:'net30', enabled:true, name:'Net 30 account terms', type:'invoice',
    icon:'invoice', desc:'Ship first, settle within 30 days — contracted customers',
    feePercent:0, feeFixed:0, minAmount:10000, maxAmount:0,
    badge:'Contract customers', badgeTone:'brand',
    note:'Requires a signed annual framework agreement and completed corporate verification. Credit limit subject to review.',
    instructions:'The order enters credit review; once approved it is released for shipment and the 30-day term starts from delivery.',
    fields:[
      { key:'contract_no', label:'Framework agreement number', type:'text', required:true, placeholder:'e.g. FW-2026-0088' },
      { key:'credit_code', label:'Business registration number', type:'text', required:true, placeholder:'18 characters' }
    ]
  },
  {
    id:'gov_invoice', enabled:true, name:'Public tender / hospital settlement', type:'invoice',
    icon:'building', desc:'Settle against the tender award and contract, direct treasury payment supported',
    feePercent:0, feeFixed:0, minAmount:0, maxAmount:0,
    badge:'Tenders', badgeTone:'gold',
    note:'For public hospitals, CDC and government procurement. Tender number and contract scan required.',
    instructions:'A tender specialist will contact you, issue the commercial invoice against the contract milestones and follow up on collection.',
    fields:[
      { key:'hospital', label:'Purchasing organisation', type:'text', required:true, placeholder:'e.g. XX Municipal First People\'s Hospital' },
      { key:'tender_no', label:'Tender / contract number', type:'text', required:true, placeholder:'e.g. ZFCG-2026-1187' },
      { key:'delivery_note', label:'Delivery and acceptance requirements', type:'textarea', required:false, placeholder:'Phased delivery, installation training, acceptance criteria…' }
    ]
  },
  {
    id:'custom_channel', enabled:false, name:'Custom channel (example)', type:'redirect',
    icon:'link', desc:'Any channel you add in the admin panel — link, fields and fee are configurable',
    feePercent:0, feeFixed:0, minAmount:0, maxAmount:0,
    badge:'Extensible', badgeTone:'',
    note:'Disabled by default. Enable it and replace the URL with your own gateway.',
    instructions:'You will be redirected to the custom payment page.',
    redirectUrl:'https://your-gateway.example.com/pay?order={ORDER_NO}&amount={AMOUNT}',
    fields:[
      { key:'note', label:'Note', type:'text', required:false, placeholder:'Example custom field' }
    ]
  }
];

/* ---------------- Store settings ---------------- */
MED.defaultSettings = {
  storeName:'MedOne Medical Supply',
  storeSub:'MEDICAL SUPPLY',
  hotline:'+852 5233 6542',
  email:'laughing_0616@qq.com',
  address:'ROOM 705, 7/F, KWONG KIN TRADE CENTRE, 5 KIN FAT STREET, TUEN MUN, HK',
  companyEn:'SURPRISE TALENT LIMITED',
  companyCn:'勐鴻有限公司',
  brNo:'65969045-000-04-26-9',
  crNo:'2357841',
  currency:'CNY',
  usdRate:7.2,
  hkdRate:1.085,
  shippingFee:0,
  freeShipOver:0,
  taxRate:0,
  quoteNote:'Quotation-only items need a confirmed configuration and price before a contract is issued; they are not paid online.',
  deliveryNote:'Capital equipment ships in 3–7 business days; installation and commissioning are scheduled with our engineers.'
};

MED.keys = { cart:'medone.cart.v1', payments:'medone.payments.v1', settings:'medone.settings.v1', orders:'medone.orders.v1' };

/* Icon export (used by MED.icon in store.js) */
window.MED_ICONS = I;
MED.icons = I;
